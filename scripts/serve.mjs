// Servidor local que imita o GitHub Pages: subpasta, 404 própria e Range para vídeo.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const base = JSON.parse(fs.readFileSync('src/data/site.json', 'utf8')).basePath, port = +process.argv[2] || 4173, root = path.resolve(process.argv[3] === '.teste' ? '.teste' : 'docs');
const T = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', mp4: 'video/mp4', xml: 'application/xml', txt: 'text/plain' };
http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (!u.startsWith(base)) { r.writeHead(302, { location: base }); return r.end(); }
  let f = path.join(root, u.slice(base.length)), code = 200;
  if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) {
    if (!u.endsWith('/')) { r.writeHead(301, { location: u + '/' }); return r.end(); }
    f = path.join(f, 'index.html');
  }
  if (!fs.existsSync(f)) { f = path.join(root, '404.html'); code = 404; }
  const size = fs.statSync(f).size, h = { 'content-type': T[path.extname(f).slice(1)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  if (m && code === 200) {
    const s = +m[1], e = m[2] ? Math.min(+m[2], size - 1) : size - 1;
    r.writeHead(206, { ...h, 'content-range': `bytes ${s}-${e}/${size}`, 'content-length': e - s + 1 });
    return fs.createReadStream(f, { start: s, end: e }).pipe(r);
  }
  r.writeHead(code, { ...h, 'content-length': size });
  fs.createReadStream(f).pipe(r);
}).listen(port, () => console.log(`http://localhost:${port}${base}`));
