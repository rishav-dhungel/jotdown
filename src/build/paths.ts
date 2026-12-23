import path from 'node:path';

export const contentDir = path.resolve('content');
export const distDir = path.resolve('dist');

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'untitled';

export const encodePath = (p: string) => p.split('/').map(encodeURIComponent).join('/');

export const pageUrl = (base: string, slug: string) => base + (slug ? encodePath(slug) + '/' : '');

export const stripExt = (p: string) => p.replace(/\.[^./]+$/, '');
