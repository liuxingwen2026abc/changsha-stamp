#!/usr/bin/env node
/**
 * 静态自检（零依赖）。
 *
 * 这个项目的「构建」就是浏览器，所以质量闸门只能靠这里：
 *  1. 语法：node --check 过一遍所有 js
 *  2. 结构：每页 doctype / lang / 唯一 h1 / main / 跳转链接 / id 不重复
 *  3. 资源：src、href 指到的本地文件必须真的存在（防改名后裂图）
 *  4. 门禁：5 个内容页必须挂 js/gate.js，login.html 必须不挂（否则自己弹自己）
 *  5. 预算：单文件与总体积、外链清单（离线可用的底线）
 *
 * 用法：node scripts/check.mjs [--quiet]
 * 退出码：0 全过；1 有 FAIL。
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const quiet = process.argv.includes('--quiet');

const PAGES = ['index.html', 'spots.html', 'routes.html', 'passport.html', 'join.html', 'login.html'];
const CONTENT_PAGES = PAGES.filter(p => p !== 'login.html');

const rows = [];
const fails = [];
const warns = [];
const check = (name, ok, detail = '') => {
  rows.push({ name, ok, detail });
  if (!ok) fails.push(name + (detail ? ' — ' + detail : ''));
};
const warn = (name, detail) => warns.push(name + ' — ' + detail);
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p.split('?')[0].split('#')[0]));

/* ---------- 1. JS 语法 ---------- */
const jsFiles = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).sort();
for (const f of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', path.join(ROOT, 'js', f)], { stdio: 'pipe' });
    check(`syntax  js/${f}`, true);
  } catch (e) {
    check(`syntax  js/${f}`, false, String(e.stderr || e).slice(0, 200));
  }
}

/* ---------- 2/3/4. 逐页结构、资源、门禁 ---------- */
for (const page of PAGES) {
  if (!exists(page)) { check(`page    ${page}`, false, '文件不存在'); continue; }
  const html = read(page);

  check(`doctype ${page}`, /^\s*<!doctype html>/i.test(html));
  check(`lang    ${page}`, /<html[^>]+lang="zh-CN"/i.test(html));
  check(`title   ${page}`, /<title>[^<]{4,}<\/title>/i.test(html));
  check(`main    ${page}`, /<main[\s>]/i.test(html));
  check(`skip    ${page}`, /class="skip"/.test(html));

  const h1 = html.match(/<h1[\s>]/gi) || [];
  check(`h1×1    ${page}`, h1.length === 1, `实际 ${h1.length} 个`);

  // 图片必须有 alt（空 alt 允许，但属性要在）
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter(t => !/\balt\s*=/.test(t));
  check(`img alt ${page}`, noAlt.length === 0, noAlt.length ? `${noAlt.length} 张缺 alt` : `${imgs.length} 张全带 alt`);

  // id 不重复
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  check(`id唯一  ${page}`, dup.length === 0, dup.length ? [...new Set(dup)].join(',') : `${ids.length} 个 id`);

  // 本地资源存在性
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1])
    .filter(u => !/^(https?:|mailto:|tel:|#|data:)/i.test(u) && !u.startsWith('javascript:'));
  const missing = [...new Set(refs)].filter(u => !exists(u) && !u.startsWith('?'));
  check(`assets  ${page}`, missing.length === 0, missing.length ? missing.join(', ') : `${new Set(refs).size} 个本地引用`);

  // 门禁挂载
  const hasGate = /src="js\/gate\.js"/.test(html);
  if (page === 'login.html') check(`gate    ${page}`, !hasGate, '登录页不能挂门禁，会自锁');
  else check(`gate    ${page}`, hasGate, '内容页必须挂 js/gate.js');

  // 主题脚本要在 head 里（防闪白）
  const head = (html.match(/<head[\s\S]*?<\/head>/i) || [''])[0];
  check(`theme   ${page}`, /js\/theme\.js/.test(head));
}

/* ---------- 5. 预算与外链 ---------- */
const walk = (dir, out = []) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === 'dist' || ent.name === '.git') continue;
    const p = path.join(dir, ent.name);
    ent.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
};
const all = walk(ROOT).filter(p => !/README\.md$/.test(p));
const totalBytes = all.reduce((s, p) => s + fs.statSync(p).size, 0);
const k = n => (n / 1024).toFixed(1) + ' KB';

const code = all.filter(p => /\.(html|css|js)$/.test(p));
for (const p of code) {
  const size = fs.statSync(p).size;
  const rel = path.relative(ROOT, p).replace(/\\/g, '/');
  if (size > 120 * 1024) warn('预算', `${rel} = ${k(size)}（超过 120 KB，考虑拆分）`);
}
check('budget  代码总量', code.reduce((s, p) => s + fs.statSync(p).size, 0) < 420 * 1024,
  `${k(code.reduce((s, p) => s + fs.statSync(p).size, 0))} / 全站 ${(totalBytes / 1048576).toFixed(2)} MB`);

const externals = new Set();
for (const p of code) {
  const txt = fs.readFileSync(p, 'utf8');
  for (const m of txt.matchAll(/https?:\/\/(?!www\.w3\.org)[^\s"'`)<>]+/g)) externals.add(m[0]);
}
const insecure = [...externals].filter(u => u.startsWith('http://'));
check('外部资源 http', insecure.length === 0, insecure.join(', '));
const fonts = [...externals].filter(u => /font|css2/.test(u));
if (fonts.length) warn('离线', `字体走 CDN：${fonts.length} 条（<link> 已带 display=swap，断网降级系统衬线）`);

/* ---------- 输出 ---------- */
const pad = s => s + ' '.repeat(Math.max(0, 26 - [...s].reduce((n, c) => n + (c.charCodeAt(0) > 127 ? 2 : 1), 0)));
if (!quiet) {
  console.log('\n星城暮朝集印 · 静态自检\n' + '─'.repeat(52));
  for (const r of rows) {
    const mark = r.ok ? '✓' : '✗';
    const line = `${mark} ${pad(r.name)}${r.detail}`;
    if (!r.ok || process.argv.includes('-v')) console.log(line);
  }
}
const okCount = rows.filter(r => r.ok).length;
console.log(`\n通过 ${okCount}/${rows.length} 项检查`);
if (warns.length) {
  console.log('\n提醒：');
  warns.forEach(w => console.log('  · ' + w));
}
if (fails.length) {
  console.log('\n未通过：');
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(1);
}
console.log('全部通过 · 可交付');
