#!/usr/bin/env node
/**
 * 构建（零依赖）。
 *
 * 这个项目是纯静态站点，「构建」不做打包压缩，做三件真正有用的事：
 *   1. 把只有交付才需要的文件挑出来（html / css / js / assets），排除 README、脚本、测试
 *   2. 为文本资源生成 .gz 预压缩副本 —— Nginx / CDN 打开 gzip_static 就能直接吐，省掉每次现压
 *   3. 出 build-manifest.json：文件清单 + 字节数 + gzip 后大小 + sha256 前 8 位，交付可校验
 *
 * 用法：node scripts/build.mjs [--out dist]
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const argv = process.argv.slice(2);
const outArg = argv.indexOf('--out');
const OUT = path.resolve(ROOT, outArg > -1 ? argv[outArg + 1] : 'dist');

const TEXT = /\.(html|css|js|mjs|json|svg|md|txt)$/i;
const INCLUDE_DIRS = ['assets'];
const INCLUDE_FILES = [
  'index.html', 'spots.html', 'routes.html', 'passport.html', 'join.html', 'login.html',
  'css/style.css', 'css/login.css'
];
const SKIP = new Set(['node_modules', 'dist', '.git', 'scripts', 'docs']);

const t0 = Date.now();
if (fs.existsSync(OUT)) fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const walk = (dir, out = []) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    ent.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
};

const files = [];
for (const f of INCLUDE_FILES) {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p)) files.push(p);
}
for (const d of INCLUDE_DIRS) {
  const p = path.join(ROOT, d);
  if (fs.existsSync(p)) walk(p, files);
}
const jsDir = path.join(ROOT, 'js');
for (const f of fs.readdirSync(jsDir)) if (f.endsWith('.js')) files.push(path.join(jsDir, f));

const manifest = { name: 'changsha-stamp-trail', version: '1.0.0', generatedAt: new Date().toISOString(), files: [] };
let rawTotal = 0, gzTotal = 0, textCount = 0;

for (const src of files) {
  const rel = path.relative(ROOT, src).replace(/\\/g, '/');
  const dest = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const buf = fs.readFileSync(src);
  fs.writeFileSync(dest, buf);

  const entry = {
    path: rel,
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8)
  };
  let gz = buf.length;
  if (TEXT.test(rel)) {
    const zipped = zlib.gzipSync(buf, { level: 9 });
    fs.writeFileSync(dest + '.gz', zipped);
    entry.gzip = zipped.length;
    gz = zipped.length;
    textCount++;
  } else {
    entry.gzip = null; // 图片已是压缩格式，不再套 gzip
  }
  rawTotal += buf.length;
  gzTotal += gz;
  manifest.files.push(entry);
}

manifest.totals = {
  files: manifest.files.length,
  bytes: rawTotal,
  gzipBytes: gzTotal,
  textFilesWithGzip: textCount
};
fs.writeFileSync(path.join(OUT, 'build-manifest.json'), JSON.stringify(manifest, null, 2));

const kb = n => (n / 1024).toFixed(1) + ' KB';
console.log('\n星城暮朝集印 · build\n' + '─'.repeat(52));
console.log(`产物目录   ${path.relative(ROOT, OUT)}/`);
console.log(`文件数     ${manifest.files.length}（其中 ${textCount} 个文本文件附 .gz 预压缩）`);
console.log(`原始体积   ${(rawTotal / 1048576).toFixed(2)} MB`);
console.log(`传输体积   ${(gzTotal / 1048576).toFixed(2)} MB（约省 ${(100 - gzTotal / rawTotal * 100).toFixed(0)}%）`);
console.log(`清单       build-manifest.json`);
console.log(`耗时       ${Date.now() - t0} ms`);
const big = [...manifest.files].sort((a, b) => b.bytes - a.bytes).slice(0, 3);
console.log('\n最大的三个文件：');
big.forEach(f => console.log(`  ${f.path.padEnd(34)} ${kb(f.bytes)}${f.gzip ? ` → gz ${kb(f.gzip)}` : ''}`));
console.log('');
