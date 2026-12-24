import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { bundledLanguagesInfo } from 'shiki';
import type { Folder, Kind, Neighbours, Page } from '../types';
import { parseNotebook, type Notebook } from './notebook';
import { contentDir, pageUrl, slugify, stripExt } from './paths';

// Data and web assets that Shiki could highlight but that are attachments, not notes.
const ATTACHMENT = new Set(['json', 'csv', 'tsv', 'html', 'svg', 'xml', 'txt', 'log']);

const LANGS = new Map<string, string>();
for (const lang of bundledLanguagesInfo) {
  for (const name of [lang.id, ...(lang.aliases ?? [])]) LANGS.set(name, lang.id);
}

export function languageOf(file: string): string | undefined {
  const name = path.basename(file).toLowerCase();
  if (name === 'dockerfile' || name === 'makefile') return LANGS.get(name);
  const ext = path.extname(name).slice(1);
  return ext && !ATTACHMENT.has(ext) ? LANGS.get(ext) : undefined;
}

function kindOf(file: string): Kind | undefined {
  if (/\.(md|markdown)$/i.test(file)) return 'note';
  if (/\.ipynb$/i.test(file)) return 'notebook';
  return languageOf(file) ? 'code' : undefined;
}

async function walk(dir: string, prefix = ''): Promise<string[]> {
  const out: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (/^[._]/.test(e.name) || e.name === 'node_modules') continue;
    const rel = prefix + e.name;
    if (e.isDirectory()) out.push(...(await walk(path.join(dir, e.name), rel + '/')));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}

const toList = (v: unknown): string[] =>
  (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [])
    .map((s) => String(s).trim().replace(/^#/, ''))
    .filter(Boolean);

function toDate(value: unknown, file: string): Date | undefined {
  if (value == null || value === '') return undefined;
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(+d)) throw new Error(`${file}: cannot read the date "${String(value)}"`);
  return d;
}

function toOrder(value: unknown, file: string): number | undefined {
  if (value == null || value === '') return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`${file}: "order" must be a number, not "${String(value)}"`);
  return value;
}

/** Undated files take the date of their last commit, or failing that their modification time. */
async function fallbackDate(file: string): Promise<Date> {
  const abs = path.join(contentDir, file);
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', abs], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (iso) return new Date(iso);
  } catch {
    // Not a repository, or git is not installed.
  }
  return (await fs.stat(abs)).mtime;
}

/** Takes a leading "# Title" off a Markdown string. */
function takeTitle(md: string): { title?: string; body: string } {
  const m = /^\s*#[ \t]+(.+?)[ \t]*#*[ \t]*(?:\r?\n|$)/.exec(md);
  if (!m) return { body: md };
  return { title: m[1]!.replace(/[*`]/g, ''), body: md.slice(m[0].length) };
}

const humanise = (file: string) => {
  const s = stripExt(path.posix.basename(file)).replace(/[-_]+/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

type Front = Record<string, unknown>;

async function read(file: string, kind: Kind): Promise<{ front: Front; title?: string; source: string }> {
  const raw = await fs.readFile(path.join(contentDir, file), 'utf8');
  if (kind === 'code') return { front: {}, title: path.posix.basename(file), source: raw };
  try {
    if (kind === 'note') {
      const { data, content } = matter(raw);
      const { title, body } = takeTitle(content);
      return { front: data, title, source: body };
    }
    const nb: Notebook = parseNotebook(raw);
    let front: Front = {};
    // Same convention as Quarto: the first cell may hold YAML front matter.
    const first = nb.cells[0];
    if (first && first.cell_type !== 'code' && first.source.trimStart().startsWith('---')) {
      const m = matter(first.source.trimStart());
      front = m.data;
      first.source = m.content;
      if (!first.source.trim()) nb.cells.shift();
    }
    let title: string | undefined;
    const head = nb.cells[0];
    if (head?.cell_type === 'markdown') {
      const taken = takeTitle(head.source);
      title = taken.title;
      head.source = taken.body;
    }
    return { front, title, source: JSON.stringify(nb) };
  } catch (err) {
    throw new Error(`${file}: ${(err as Error).message}`);
  }
}

export interface Scan {
  pages: Page[];
  /** Files copied to the site untouched. */
  attachments: string[];
}

export async function scan(base: string): Promise<Scan> {
  const files = await walk(contentDir);
  const dirs = new Set<string>();
  for (const f of files) {
    for (let d = path.posix.dirname(f); d !== '.'; d = path.posix.dirname(d)) dirs.add(slugDir(d));
  }

  const pages: Page[] = [];
  const attachments: string[] = [];
  const used = new Set<string>();

  // Indexes claim their folder first; then a note gets the plain address over a notebook of the same name.
  const isIndexFile = (f: string) => /(^|\/)(index|readme)\.(md|markdown)$/i.test(f);
  const rank = (f: string) => (isIndexFile(f) ? 0 : kindOf(f) === 'note' ? 1 : 2);
  files.sort((a, b) => rank(a) - rank(b));

  for (const file of files) {
    const kind = kindOf(file);
    if (!kind) {
      attachments.push(file);
      continue;
    }
    const { front, title, source } = await read(file, kind);
    if (front.draft === true) continue;
    if (kind !== 'note') attachments.push(file);

    const dir = path.posix.dirname(file);
    const dirSlug = dir === '.' ? '' : slugDir(dir);
    const name = path.posix.basename(file);
    const join = (s: string) => (dirSlug ? `${dirSlug}/${s}` : s);

    let slug: string;
    let isIndex = false;
    if (isIndexFile(file) && !used.has(dirSlug)) {
      slug = dirSlug;
      isIndex = true;
    } else {
      slug = join(slugify(kind === 'code' ? name : stripExt(name)));
      if (kind === 'note' && dirs.has(slug) && !used.has(slug)) isIndex = true;
      else if (used.has(slug) || dirs.has(slug)) slug = join(slugify(name));
      for (let n = 2, s = slug; used.has(slug); n++) slug = `${s}-${n}`;
    }
    used.add(slug);

    pages.push({
      kind,
      file,
      slug,
      url: pageUrl(base, slug),
      isIndex,
      title: String(front.title ?? title ?? (isIndex && dir !== '.' ? humanise(dir) : humanise(file))),
      date: toDate(front.date, file) ?? (isIndex ? undefined : await fallbackDate(file)),
      order: toOrder(front.order, file),
      tags: [...new Set(toList(front.tags))],
      aliases: toList(front.aliases),
      description: front.description ? String(front.description) : '',
      source,
      links: new Set(),
      rendered: { html: '', toc: [], words: 0, text: '', hasMath: false },
    });
  }
  return { pages, attachments };
}

const slugDir = (d: string) => d.split('/').map(slugify).join('/');

/** Arranges pages into the folder tree used by the sidebar and folder pages. */
export function buildTree(pages: Page[], base: string): Folder {
  const root: Folder = { name: '', slug: '', url: base, folders: [], pages: [], docs: false, entries: [] };
  const byslug = new Map([['', root]]);

  const folder = (dir: string): Folder => {
    if (dir === '.' || dir === '') return root;
    const slug = slugDir(dir);
    const found = byslug.get(slug);
    if (found) return found;
    const made: Folder = {
      name: humanise(dir),
      slug,
      url: pageUrl(base, slug),
      folders: [],
      pages: [],
      docs: false,
      entries: [],
    };
    byslug.set(slug, made);
    folder(path.posix.dirname(dir)).folders.push(made);
    return made;
  };

  for (const p of pages) if (!p.isIndex) folder(path.posix.dirname(p.file)).pages.push(p);
  for (const p of pages) {
    if (!p.isIndex) continue;
    const dir = path.posix.dirname(p.file);
    const own = slugDir(dir) === p.slug || p.slug === '' ? dir : stripExt(p.file);
    const f = folder(own);
    f.index = p;
    if (f !== root) f.name = p.title;
  }

  const name = (e: Folder | Page) => ('entries' in e ? e.name : e.title);
  const order = (e: Folder | Page) => ('entries' in e ? e.index?.order : e.order) ?? Number.MAX_VALUE;
  const byName = (a: Folder | Page, b: Folder | Page) => name(a).localeCompare(name(b));
  const byOrder = (a: Folder | Page, b: Folder | Page) => order(a) - order(b) || byName(a, b);
  const sort = (f: Folder, inDocs: boolean) => {
    f.docs = inDocs || (f.index?.tags.some((t) => t.toLowerCase() === 'docs') ?? false);
    f.folders.sort(f.docs ? byOrder : byName);
    f.pages.sort(f.docs ? byOrder : byName);
    f.entries = [...f.folders, ...f.pages];
    if (f.docs) f.entries.sort(byOrder);
    for (const sub of f.folders) sort(sub, f.docs);
  };
  sort(root, false);
  return root;
}

/** Previous and next for each page in a docs folder. Folders inside it are part of the same run. */
export function findNeighbours(root: Folder): Map<string, Neighbours> {
  const out = new Map<string, Neighbours>();
  const run = (f: Folder): { title: string; url: string }[] => [
    { title: f.index?.title ?? f.name, url: f.url },
    ...f.entries.flatMap((e) => ('entries' in e ? run(e) : [{ title: e.title, url: e.url }])),
  ];
  const visit = (f: Folder): void => {
    if (!f.docs) return f.folders.forEach(visit);
    const pages = run(f);
    pages.forEach((p, i) => out.set(p.url, { prev: pages[i - 1], next: pages[i + 1] }));
  };
  visit(root);
  return out;
}
