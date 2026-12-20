#!/usr/bin/env node
/**
 * 本地静态服务器（零依赖）。
 *
 * 为什么不用 `python -m http.server`：它不认 .webp 的正确缓存头，也不能把 404
 * 落到自定义页；而这个项目要演示「纯静态 + 无构建也能跑」，所以自己写 90 行。
 *
 * 用法：
 *   node scripts/serve.mjs              # http://127.0.0.1:5173
 *   node scripts/serve.mjs --port 8080
 *   node scripts/serve.mjs --root dist  # 预览构建产物
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf(name);
  return i > -1 && argv[i + 1] ? argv[i + 1] : fallback;
};

const PORT = Number(arg('--port', 5173));
const ROOT = path.resolve(HERE, '..', arg('--root', '.'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  let file = path.join(ROOT, url);

  // 目录穿越防护：解析后必须仍在 ROOT 内
  if (!path.resolve(file).startsWith(path.resolve(ROOT))) {
    res.writeHead(403).end('403 Forbidden');
    return;
  }
  if (url.endsWith('/')) file = path.join(file, 'index.html');

  fs.stat(file, (err, stat) => {
    if (err || !stat.isFile()) {
      const notFound = path.join(ROOT, '404.html');
      res.writeHead(404, { 'content-type': MIME['.html'] });
      res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : '404 Not Found');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'content-length': stat.size,
      // 课程作品：图片长缓存，HTML 不缓存，改完刷新即见
      'cache-control': ext === '.html' ? 'no-cache' : 'public, max-age=604800',
      'x-content-type-options': 'nosniff'
    });
    fs.createReadStream(file).pipe(res);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`星城暮朝集印 · dev server`);
  console.log(`  root: ${ROOT}`);
  console.log(`  url : http://127.0.0.1:${PORT}/index.html`);
  console.log(`  停: Ctrl+C`);
});
