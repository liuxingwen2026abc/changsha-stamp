#!/usr/bin/env node
/**
 * 渲染回归（真 Chrome + CDP，零 npm 依赖）。
 *
 * 静态自检能看结构，看不到「真的渲染出来是什么样」。这个脚本补上那一半：
 *   · 6 个页面 × 5 个断点（320 / 390 / 768 / 1024 / 1440）
 *   · 横向溢出（移动端最常见的翻车点）
 *   · 控制台报错、裂图
 *   · 首屏关键块是否有真实高度（防「白屏但 200」）
 *   · 加载耗时（DCL / load / LCP）
 *
 * 需要本机有 Chrome。找不到就用环境变量指定：
 *   CHROME_PATH="C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" node scripts/check-render.mjs
 *
 * 用法：node scripts/check-render.mjs [--widths 390,1024] [--pages index,spots]
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const pick = (name, def) => { const i = argv.indexOf(name); return i > -1 && argv[i + 1] ? argv[i + 1] : def; };

const WIDTHS = pick('--widths', '320,390,768,1024,1440').split(',').map(Number);
const PAGES = pick('--pages', 'index,spots,routes,passport,join,login').split(',').map(p => p.trim());
const PORT_DBG = Number(pick('--port', 9444));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);
const CHROME = CANDIDATES.find(p => { try { return fs.existsSync(p); } catch { return false; } });
if (!CHROME) {
  console.error('找不到 Chrome/Edge，请用 CHROME_PATH 指定浏览器可执行文件。');
  process.exit(2);
}

const userDir = path.join(os.tmpdir(), 'cs-render-' + Date.now());
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--hide-scrollbars', '--mute-audio',
  `--remote-debugging-port=${PORT_DBG}`, `--user-data-dir=${userDir}`, '--window-size=1440,900', 'about:blank'
], { stdio: 'ignore' });

let wsUrl = null;
for (let i = 0; i < 100; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${PORT_DBG}/json/list`)).json();
    const page = list.find(t => t.type === 'page');
    if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
  } catch {}
  await sleep(200);
}
if (!wsUrl) { console.error('Chrome 没能起来'); chrome.kill(); process.exit(2); }

const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));

let seq = 0;
const pending = new Map();
let events = [];
let logErrors = [];

ws.addEventListener('message', ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
  } else if (msg.method) {
    events.push(msg.method);
    if (msg.method === 'Runtime.exceptionThrown') logErrors.push(msg.params.exceptionDetails.text);
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error')
      logErrors.push(msg.params.args.map(a => a.value ?? a.description ?? '').join(' '));
  }
});
const send = (method, params = {}) => new Promise((res, rej) => {
  const id = ++seq;
  pending.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  return r.exceptionDetails ? { __err: r.exceptionDetails.text } : r.result.value;
};

await send('Page.enable');
await send('Runtime.enable');
// 门禁：每个新文档执行前先把「已登录」写进 localStorage，否则内容页会被弹回登录页
const USER = JSON.stringify({ name: '渲染回归', phone: '13800000000', time: new Date().toISOString(), via: 'password' });
await send('Page.addScriptToEvaluateOnNewDocument', {
  source: `try{localStorage.setItem('cs_user_v1', ${JSON.stringify(USER)})}catch(e){}
    try{new PerformanceObserver(function(l){var e=l.getEntries().pop();if(e)window.__lcp=Math.round(e.startTime)}).observe({type:'largest-contentful-paint',buffered:true})}catch(e){}`
});

const base = 'file:///' + ROOT.replace(/\\/g, '/') + '/';
const rows = [];
const fails = [];

for (const w of WIDTHS) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w <= 480 });
  for (const name of PAGES) {
    const page = name.endsWith('.html') ? name : name + '.html';
    if (!fs.existsSync(path.join(ROOT, page))) { fails.push(`${page} 不存在`); continue; }
    logErrors = [];
    events = [];
    await send('Page.navigate', { url: base + page });
    for (let i = 0; i < 100; i++) {
      if (events.includes('Page.loadEventFired')) break;
      await sleep(80);
    }
    // 等入场动画跑完再量：动画中途 scale 会短暂撑大 bounding box，
    // 那是「视觉溢出」不是「布局溢出」，不该算回归失败
    for (let i = 0; i < 20; i++) {
      const running = await evaluate(`document.getAnimations ? document.getAnimations().filter(a=>a.playState==='running').length : 0`);
      if (!running) break;
      await sleep(150);
    }
    await sleep(180);

    const probe = await evaluate(`(()=>{
      const de = document.documentElement;
      const imgs = [...document.images];
      const broken = imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src).slice(0,4);
      const nav = performance.getEntriesByType('navigation')[0] || {};
      
      const key = document.querySelector('header, .hd, .login-panel, main');
      const r = key ? key.getBoundingClientRect() : null;
      return {
        file: location.pathname.split('/').pop(),
        overflow: Math.max(0, Math.round(de.scrollWidth - de.clientWidth)),
        broken,
        imgs: imgs.length,
        keyH: r ? Math.round(r.height) : 0,
        dcl: Math.round(nav.domContentLoadedEventEnd || 0),
        load: Math.round(nav.loadEventEnd || 0),
        lcp: window.__lcp || null
      };
    })()`);

    const bad = [];
    if (probe.__err) bad.push('probe 失败: ' + probe.__err);
    else {
      if (probe.overflow > 1) bad.push(`横向溢出 ${probe.overflow}px`);
      if (probe.broken.length) bad.push(`裂图 ${probe.broken.length} 张`);
      if (probe.keyH === 0) bad.push('首屏主块高度 0');
      if (logErrors.length) bad.push(`控制台报错: ${logErrors[0].slice(0, 60)}`);
    }
    rows.push({ w, page, ...probe, bad });
    if (bad.length) fails.push(`${page} @${w}px → ${bad.join('；')}`);
  }
}

ws.close();
chrome.kill();
await sleep(200);
try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}

console.log('\n星城暮朝集印 · 渲染回归\n' + '─'.repeat(64));
console.log('宽度   页面            溢出  图数  首屏块   DCL    load   LCP   状态');
for (const r of rows) {
  const st = r.bad.length ? '✗' : '✓';
  console.log(
    String(r.w).padEnd(6) +
    r.page.padEnd(16) +
    String(r.overflow ?? '-').padEnd(6) +
    String(r.imgs ?? '-').padEnd(6) +
    String(r.keyH ?? '-').padEnd(8) +
    String(r.dcl ?? '-').padEnd(6) +
    String(r.load ?? '-').padEnd(7) +
    String(r.lcp ?? '-').padEnd(7) + st
  );
}
const total = rows.length;
const ok = rows.filter(r => r.bad.length === 0).length;
console.log(`\n${PAGES.length} 页 × ${WIDTHS.length} 断点 = ${total} 组，通过 ${ok}/${total}`);
if (fails.length) {
  console.log('\n未通过：');
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(1);
}
console.log('全部通过 · 无横向溢出 / 无裂图 / 无控制台报错');
