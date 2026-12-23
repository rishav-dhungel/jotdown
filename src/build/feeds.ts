import type { Site } from '../types';
import { encodePath } from './paths';

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function rss(site: Site): string {
  const { config } = site;
  const abs = (url: string) => new URL(url, config.url).href;
  const items = site.notes.slice(0, 30).map(
    (p) => `<item><title>${esc(p.title)}</title><link>${esc(abs(p.url))}</link><guid>${esc(abs(p.url))}</guid>${
      p.date ? `<pubDate>${p.date.toUTCString()}</pubDate>` : ''
    }<description>${esc(p.description)}</description></item>`,
  );
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${esc(config.title)}</title><link>${esc(abs(site.base))}</link><description>${esc(config.description)}</description>
<atom:link href="${esc(abs(site.base + 'rss.xml'))}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel></rss>`;
}

export function sitemap(site: Site, files: string[]): string {
  const urls = files
    .filter((f) => f.endsWith('index.html'))
    .map((f) => new URL(site.base + encodePath(f.slice(0, -'index.html'.length)), site.config.url).href);
  return `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${esc(u)}</loc></url>`).join('')}</urlset>`;
}
