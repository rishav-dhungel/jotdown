import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import type { Output } from '../types';

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json',
  ipynb: 'application/json',
  xml: 'application/xml',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  woff2: 'font/woff2',
  woff: 'font/woff',
  pdf: 'application/pdf',
  mp4: 'video/mp4',
};

const RELOAD = `<script>{let up=false;const s=new EventSource('/__reload');s.onopen=()=>{if(up)location.reload();up=true};s.onmessage=()=>location.reload()}</script>`;

export interface Server {
  url: string;
  reload(): void;
}

/** Serves a set of finished files. `files` is called per request, so it can change between builds. */
export async function serve(
  files: () => Map<string, Output>,
  { base, port, live }: { base: string; port: number; live: boolean },
): Promise<Server> {
  const clients = new Set<http.ServerResponse>();

  const server = http.createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
      if (live && pathname === '/__reload') {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
        res.write(':\n\n');
        clients.add(res);
        req.on('close', () => clients.delete(res));
        return;
      }
      const all = files();
      if (!pathname.startsWith(base)) {
        res.writeHead(302, { location: base }).end();
        return;
      }
      let file = pathname.slice(base.length);
      if (file === '' || file.endsWith('/')) file += 'index.html';
      else if (!all.has(file) && all.has(file + '/index.html')) {
        res.writeHead(302, { location: encodeURI(pathname) + '/' }).end();
        return;
      }
      const found = all.has(file);
      if (!found) file = '404.html';
      const output = all.get(file) ?? 'Not found';
      let body = typeof output === 'object' && 'from' in output ? await fs.readFile(output.from) : output;
      const ext = path.extname(file).slice(1).toLowerCase();
      if (live && ext === 'html' && typeof body === 'string') body += RELOAD;
      res.writeHead(found ? 200 : 404, {
        'content-type': TYPES[ext] ?? 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
      });
      res.end(body);
    } catch (err) {
      res.writeHead(err instanceof URIError ? 400 : 500).end();
    }
  });

  // Local only; take the next free port if this one is busy.
  const bound = await new Promise<number>((resolve, reject) => {
    let p = port;
    server.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE' && p < port + 20) server.listen(++p, 'localhost');
      else reject(err);
    });
    server.on('listening', () => resolve(p));
    server.listen(p, 'localhost');
  });

  return {
    url: `http://localhost:${bound}${base}`,
    reload: () => clients.forEach((c) => c.write('data: reload\n\n')),
  };
}
