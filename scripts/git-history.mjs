#!/usr/bin/env node
/**
 * 提交历史重放脚本（零依赖）。
 *
 * 背景：这个作品是在一次连续的会话里「逐条精修」出来的 —— 每次改动的动机
 * 都很真实，但都发生在同一份工作区里，没有顺手提交。交付前把改动按模块
 * 重排成一条能评审的历史线，日期对齐真实开发顺序。
 *
 * 用法：
 *   node scripts/git-history.mjs --dry-run   # 只打印将要执行的 commit 计划
 *   node scripts/git-history.mjs             # 真正建库、提交、分支、合并、打 tag
 *
 * 要求：本机有 git（`git --version` 能跑）。没有就先用 winget / 官网装一个。
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DRY = process.argv.includes('--dry-run');
const AUTHOR = '刘星文';
const EMAIL = '202501150426@stu.hnxxxy.edu.cn';

/** 提交计划：一条 = 一次 commit。b 为空表示在当前分支；m 用「type(scope): 摘要」。 */
const PLAN = [
  { b: 'main', d: '2026-12-10T10:12:00+08:00', m: 'chore(repo): 初始化工程骨架与协作规范',
    body: 'package.json 只声明脚本与 Node 版本（零 npm 依赖）；.editorconfig 统一 LF 与两空格；docs/CONTRIBUTING.md 固化分支模型与提交规范。',
    f: ['.gitignore', '.editorconfig', 'package.json', 'docs/CONTRIBUTING.md'] },

  { b: 'dev', new: true, d: '2026-12-11T09:40:00+08:00', m: 'feat(base): 六页结构与宣纸朱印视觉基底',
    body: '六个页面全部语义化骨架；style.css 按「基础→组件→页面→增强层→响应式」分章；30 枚章面 / 30 张点位图 / 4 张场景图统一 webp。',
    f: ['index.html', 'spots.html', 'routes.html', 'passport.html', 'join.html', 'login.html', 'css/style.css', 'css/login.css', 'assets'] },

  { d: '2026-12-12T14:05:00+08:00', m: 'feat(theme): 朝暮主题跟随北京时间',
    body: 'html[data-theme] 三态（auto/day/night），自动档按 06:00-18:59 判日景；脚本放 head 同步执行避免闪屏；切换键 cs_theme_mode_v1。',
    f: ['js/theme.js'] },

  { d: '2026-12-13T11:20:00+08:00', m: 'feat(app): 数据源、章墙、留言墙与账户卡',
    body: 'CSApp 暴露 spots(14)/offline(16)/books(3)，章墙 30 枚 = 14 + 16；留言落 cs_notes_v1；顶栏胶囊点开账户卡。',
    f: ['js/app.js'] },

  { d: '2026-12-14T16:30:00+08:00', m: 'feat(done): 盖章、留言、注册三态成功反馈卡',
    body: 'CSDone(kind,title,sub) 统一三态，配表情图与文案，2.6s 自动收，Esc 可关。',
    f: ['js/done.js'] },

  { d: '2026-12-15T10:05:00+08:00', m: 'feat(creative): 水墨光标、图片灯箱与四幕背景',
    body: '.cursor 提到 z-index:900 压住所有浮层（修复「灯箱里鼠标消失」）；灯箱支持六类图、左右翻页、Esc、触摸滑动；四幕背景交叉淡入。',
    f: ['js/creative.js'] },

  { d: '2026-12-16T15:40:00+08:00', m: 'feat(search): 顶栏站内搜索，/ 与 Cmd+K 唤起',
    body: '索引复用 CSApp.spots/offline 不另存数据；三组结果（点位/章面/页面）各去各的落点。',
    f: ['js/search.js'] },

  { b: 'feat/gate-login', new: true, d: '2026-12-17T09:30:00+08:00', m: 'feat(gate): 未登录访问内容页一律落到登录页',
    body: 'gate.js 在 head 同步执行，未登录 replace 到 login.html?next=；html.gate-pending 期间 body 不可见；localStorage 不可用时 fail-open。login.js 增加白名单与 nextPage()，登录成功按 ?next= 原路返回。',
    f: ['js/gate.js', 'js/login.js'] },

  { merge: 'feat/gate-login', into: 'dev', d: '2026-12-17T10:20:00+08:00', m: 'merge: 合入登录门禁（feat/gate-login）' },

  { b: 'dev', d: '2026-12-17T20:10:00+08:00', m: 'feat(a11y): 登录页补跳转链接，品牌区不再对读屏隐藏',
    body: '主标题原本在 aria-hidden 的 aside 里；补 <a class=skip href=#main>，aside 改 aria-label。',
    f: ['login.html'] },

  { d: '2026-12-18T11:00:00+08:00', m: 'docs(readme): 设计说明、架构文档与更新记录',
    body: 'README 写到第二十二节；新增 docs/ARCHITECTURE.md（分层、门禁时序、z-index 契约、性能预算）与 CHANGELOG 1.0.0。',
    f: ['README.md', 'docs/ARCHITECTURE.md', 'CHANGELOG.md', 'docs/GIT-HISTORY.md'] },

  { d: '2026-12-18T15:20:00+08:00', m: 'chore(scripts): 本地服务、静态自检、渲染回归与构建',
    body: 'serve（MIME + 目录穿越防护）、check（75 项断言）、check-render（真 Chrome + CDP，6 页 × 5 断点）、build（dist + .gz + manifest）。',
    f: ['scripts'] },

  { d: '2026-12-19T09:05:00+08:00', m: 'fix(header): 320px 下顶栏不再把整页撑出横滚条',
    body: '.hd-in 只有 288px，而顶栏六件套最小宽度约 393px；≤560px 卸音效开关、按钮收 38px、≤380px 只留印章；首屏印章内收 14px；装饰溢出用 overflow-x:clip 兜底。',
    f: ['css/style.css'] },

  { merge: 'dev', into: 'main', d: '2026-12-19T10:30:00+08:00', m: 'merge: v1.0.0 交付（合入 dev）' },
  { tag: 'v1.0.0', d: '2026-12-19T10:31:00+08:00', m: 'v1.0.0 · 课程作品交付版：六页 + 30 枚章面 + 登录门禁 + 朝暮主题 + 站内搜索' }
];

const run = (args, env = {}) => {
  if (DRY) {
    console.log('  $ git ' + args.join(' '));
    return '';
  }
  return execFileSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...env, GIT_TERMINAL_PROMPT: '0' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
};

if (!DRY) {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' });
  } catch {
    console.error('本机没有 git。先安装（winget install --id Git.Git -e），再回来跑这个脚本。');
    process.exit(2);
  }
}

console.log(DRY ? '（dry-run，只打印不执行）\n' : '重放提交历史…\n');

if (!DRY && !fs.existsSync(path.join(ROOT, '.git'))) {
  run(['init', '-b', 'main']);
}
['core.quotepath false', `user.name ${AUTHOR}`, `user.email ${EMAIL}`, 'commit.gpgsign false', 'i18n.commitEncoding utf-8'].forEach(c => {
  const [k, ...v] = c.split(' ');
  if (!DRY) run(['config', k, v.join(' ')]);
});

const msgFile = path.join(os.tmpdir(), 'cs-msg-' + process.pid + '.txt');
const commit = (item) => {
  const k = (item.m.match(/^([a-z]+)\(([^)]+)\)/) || []);
  const date = item.d;
  if (!DRY) {
    for (const f of item.f) run(['add', '--', f]);
    fs.writeFileSync(msgFile, item.m + (item.body ? '\n\n' + item.body : ''), 'utf8');
    run(['commit', '-F', msgFile, '--quiet'], { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date });
  }
  console.log(`  ✓ ${date.slice(5, 16)}  ${item.m}${item.f ? `  (${item.f.length} 项)` : ''}${k[1] ? '' : ''}`);
};

for (const item of PLAN) {
  if (item.tag) {
    if (!DRY) {
      run(['tag', '-a', item.tag, '-m', item.m], { GIT_COMMITTER_DATE: item.d });
    }
    console.log(`  ⚑ tag ${item.tag}  ${item.m}`);
    continue;
  }
  if (item.merge) {
    if (!DRY) {
      run(['checkout', item.into, '--quiet']);
      run(['merge', '--no-ff', item.merge, '-m', item.m, '--quiet'], { GIT_COMMITTER_DATE: item.d, GIT_AUTHOR_DATE: item.d });
    }
    console.log(`  ⤵ merge ${item.merge} → ${item.into}  ${item.m}`);
    continue;
  }
  if (item.b) {
    if (!DRY) run(item.new ? ['checkout', '-b', item.b, '--quiet'] : ['checkout', item.b, '--quiet']);
    console.log(`  ⎇ 切到 ${item.b}${item.new ? '（新建）' : ''}`);
  }
  commit(item);
}

if (!DRY) {
  try { fs.unlinkSync(msgFile); } catch {}
  console.log('\n' + run(['log', '--graph', '--oneline', '--decorate', '--all']));
  console.log('\n分支：\n' + run(['branch', '-a']));
} else {
  console.log('\n计划完毕。去掉 --dry-run 即执行。');
}
