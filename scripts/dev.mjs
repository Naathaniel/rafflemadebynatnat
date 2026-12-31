/* Runs the site on this computer only. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), port = +process.env.PORT || 5500;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, '') || 'index.html';
  try {
    if (/^(private|scripts|\.)/.test(p)) throw 0;
    const body = await readFile(join(root, p));
    r.writeHead(200, { 'Content-Type': types[extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body);
  } catch { r.writeHead(404).end('Wala nito'); }
}).listen(port, '127.0.0.1', () => console.log(`Buksan: http://localhost:${port}`));
