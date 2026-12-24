import path from 'node:path';
import { build as bundle } from 'esbuild';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FolderPage, Home, MapPage, NotFound, Note, NotesPage, TagPage, Tags, byDate, tagUrl } from '../components/pages';
import { notesUrl } from '../components/Layout';
import { themeColours, toCss, type Pair } from '../themes';
import type { Assets, Config, Folder, NavStyle, Output, Page, Site } from '../types';
import { rss, sitemap } from './feeds';
import { Links } from './links';
import { render } from './markdown';
import { contentDir, slugify } from './paths';
import { buildTree, findNeighbours, scan } from './scan';

export const basePath = (config: Config) => new URL(config.url).pathname.replace(/\/*$/, '/');

/** A page in the theme's ink, for light and dark browser tabs. */
const favicon = ([light, dark]: Pair) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><style>path{fill:${light}}@media(prefers-color-scheme:dark){path{fill:${dark}}}</style><path d="M3 1h7l3 3v11H3z"/></svg>`;

async function bundleAssets(base: string, minify: boolean): Promise<{ assets: Assets; files: Map<string, Uint8Array> }> {
  const outdir = path.resolve('_');
  const result = await bundle({
    entryPoints: {
      main: 'src/client/main.ts',
      style: 'src/styles/main.css',
      math: 'node_modules/katex/dist/katex.css',
    },
    outdir,
    write: false,
    bundle: true,
    splitting: true,
    format: 'esm',
    target: 'es2022',
    supported: { nesting: true },
    minify,
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
    entryNames: '[name]-[hash]',
    chunkNames: '[name]-[hash]',
    assetNames: 'fonts/[name]-[hash]',
  });
  const files = new Map(result.outputFiles.map((f) => ['_/' + path.relative(outdir, f.path), f.contents]));
  const find = (re: RegExp) => base + [...files.keys()].find((f) => re.test(f))!;
  return {
    files,
    assets: { js: find(/^_\/main-.*\.js$/), css: find(/^_\/style-.*\.css$/), mathCss: find(/^_\/math-.*\.css$/) },
  };
}

const NAV_STYLES: NavStyle[] = ['sidebar', 'menu'];

export interface Built {
  files: Map<string, Output>;
  site: Site;
  broken: string[];
}

export async function buildSite(config: Config, { minify = true } = {}): Promise<Built> {
  const base = basePath(config);
  if (config.nav && !NAV_STYLES.includes(config.nav)) {
    throw new Error(`jotdown.config.ts: there is no nav style called "${config.nav}". Choose from ${NAV_STYLES.join(', ')}.`);
  }
  const palette = themeColours(config.theme, config.colors);
  const [{ pages, attachments }, bundled] = await Promise.all([scan(base), bundleAssets(base, minify)]);

  const links = new Links(pages, attachments, base);
  for (const page of pages) {
    try {
      page.rendered = await render(page, links);
    } catch (err) {
      throw new Error(`${page.file}: ${(err as Error).message}`, { cause: err });
    }
  }

  const notes = pages.filter((p) => !p.isIndex).sort(byDate);
  const backlinks = new Map<Page, Page[]>();
  for (const from of pages) for (const to of from.links) backlinks.set(to, [...(backlinks.get(to) ?? []), from]);
  const tags = new Map<string, Page[]>();
  // Tags that differ only in case or punctuation share a page, under the first spelling found.
  const spelling = new Map<string, string>();
  for (const p of notes) {
    p.tags = [...new Set(p.tags.map((t) => spelling.get(slugify(t)) ?? (spelling.set(slugify(t), t), t)))];
    for (const t of p.tags) tags.set(t, [...(tags.get(t) ?? []), p]);
  }

  const root = buildTree(pages, base);
  const site: Site = {
    config,
    base,
    root,
    notes,
    pages,
    tags,
    backlinks,
    neighbours: findNeighbours(root),
    assets: bundled.assets,
    colours: toCss(palette),
  };

  const files = new Map<string, Output>();
  const emit = (file: string, output: Output) => {
    if (files.has(file)) throw new Error(`Two things want to be published at /${file}. Rename one of them.`);
    files.set(file, output);
  };
  const html = (url: string, el: ReactElement) =>
    emit(decodeURIComponent(url.slice(base.length)) + 'index.html', '<!doctype html>' + renderToStaticMarkup(el));

  html(base, <Home site={site} />);
  if (config.nav === 'menu') html(notesUrl(site), <NotesPage site={site} />);
  html(`${base}map/`, <MapPage site={site} />);
  html(`${base}tags/`, <Tags site={site} />);
  for (const [tag, tagged] of tags) html(tagUrl(site, tag), <TagPage site={site} tag={tag} pages={tagged} />);
  for (const page of notes) html(page.url, <Note site={site} page={page} />);
  const folders = (f: Folder): void => {
    for (const sub of f.folders) {
      html(sub.url, <FolderPage site={site} folder={sub} />);
      folders(sub);
    }
  };
  folders(site.root);
  emit('404.html', '<!doctype html>' + renderToStaticMarkup(<NotFound site={site} />));

  emit(
    'search.json',
    JSON.stringify(
      pages
        .filter((p) => p.slug)
        .map((p) => ({ id: p.url, title: p.title, tags: p.tags.join(' '), path: p.file, text: p.rendered.text })),
    ),
  );
  emit('rss.xml', rss(site));
  emit('sitemap.xml', sitemap(site, [...files.keys()]));
  if (!attachments.includes('favicon.svg')) emit('favicon.svg', favicon(palette.ink));
  for (const [file, data] of bundled.files) emit(file, data);
  for (const file of attachments) emit(file, { from: path.join(contentDir, file) });

  return { files, site, broken: links.broken };
}
