import path from 'node:path';
import { slug as headingSlug } from 'github-slugger';
import type { Page } from '../types';
import { encodePath, stripExt } from './paths';

export interface Target {
  url: string;
  page?: Page;
}

/** Finds what a link in one page points at, by path, file name, title or alias. */
export class Links {
  private names = new Map<string, Page>();
  private files = new Map<string, Page>();
  private attachments: Set<string>;
  private attachmentNames = new Map<string, string>();
  readonly broken: string[] = [];

  constructor(
    pages: Page[],
    attachments: string[],
    private base: string,
  ) {
    this.attachments = new Set(attachments);
    for (const p of pages) this.files.set(p.file, p);

    // Shallow files win when a bare name is ambiguous, and paths win over names.
    const ordered = [...pages].sort((a, b) => a.file.split('/').length - b.file.split('/').length);
    const add = (key: string, p: Page) => {
      const k = key.toLowerCase();
      if (k && !this.names.has(k)) this.names.set(k, p);
    };
    for (const p of ordered) add(p.file, p);
    for (const p of ordered) add(p.isIndex ? p.slug : stripExt(p.file), p);
    for (const p of ordered) add(stripExt(p.file), p);
    for (const p of ordered) add(path.posix.basename(p.file), p);
    for (const p of ordered) add(stripExt(path.posix.basename(p.file)), p);
    for (const p of ordered) add(p.title, p);
    for (const p of ordered) for (const a of p.aliases) add(a, p);
    for (const f of attachments) {
      const k = path.posix.basename(f).toLowerCase();
      if (!this.attachmentNames.has(k)) this.attachmentNames.set(k, f);
    }
  }

  private toPage(from: Page, page: Page, hash: string): Target {
    if (page !== from) from.links.add(page);
    return { url: page.url + (hash && '#' + hash), page };
  }

  private file(from: Page, rel: string, hash = ''): Target | undefined {
    const page = this.files.get(rel);
    if (page) return this.toPage(from, page, hash);
    if (this.attachments.has(rel)) return { url: this.base + encodePath(rel) };
    return undefined;
  }

  private miss(from: Page, target: string): undefined {
    this.broken.push(`${from.file} → ${target}`);
    return undefined;
  }

  /** [[target#heading]] */
  wiki(from: Page, raw: string): Target | undefined {
    const [name = '', heading = ''] = raw.split('#', 2).map((s) => s.trim());
    const hash = heading && headingSlug(heading);
    if (!name) return { url: '#' + hash };
    const near = path.posix.join(path.posix.dirname(from.file), name).toLowerCase();
    const key = name.replace(/^\//, '').toLowerCase();
    const page = this.names.get(near) ?? this.names.get(key);
    if (page) return this.toPage(from, page, hash);
    const rel = path.posix.join(path.posix.dirname(from.file), name);
    const attachment = this.attachments.has(rel) ? rel : this.attachmentNames.get(path.posix.basename(key));
    return attachment ? this.file(from, attachment) : this.miss(from, `[[${raw}]]`);
  }

  /** [text](target), relative to the page's file, or to content/ when it starts with a slash. */
  href(from: Page, raw: string, download = false): Target | undefined {
    if (/^([a-z][a-z\d+.-]*:|\/\/|#|$)/i.test(raw)) return { url: raw };
    const [, p = '', hash = ''] = /^([^?#]*)(?:\?[^#]*)?(?:#(.*))?$/.exec(raw) ?? [];
    let decoded = p;
    try {
      decoded = decodeURIComponent(p);
    } catch {
      // A stray % in a file name: use it as written.
    }
    const rel = decoded.startsWith('/')
      ? decoded.slice(1)
      : path.posix.join(path.posix.dirname(from.file), decoded);
    const clean = rel.replace(/\/$/, '');
    if (download && this.attachments.has(clean)) return { url: this.base + encodePath(clean) };
    const found =
      this.file(from, clean, hash) ??
      this.file(from, clean + '.md', hash) ??
      this.file(from, path.posix.join(clean, 'index.md'), hash);
    return found ?? this.miss(from, raw);
  }
}
