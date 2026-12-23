import { stripVTControlCharacters } from 'node:util';
import { fromHtml } from 'hast-util-from-html';
import type { ElementContent, Properties } from 'hast';
import type { Root, RootContent } from 'mdast';

type Multiline = string | string[];
type Bundle = Record<string, unknown>;

interface CellOutput {
  output_type: string;
  name?: string;
  text?: Multiline;
  data?: Bundle;
  ename?: string;
  evalue?: string;
  traceback?: string[];
}

interface Cell {
  cell_type: 'markdown' | 'code' | 'raw';
  source: string;
  execution_count?: number | null;
  outputs?: CellOutput[];
  attachments?: Record<string, Record<string, Multiline>>;
}

export interface Notebook {
  language: string;
  cells: Cell[];
}

const text = (v: unknown): string => (Array.isArray(v) ? v.join('') : typeof v === 'string' ? v : '');

export function parseNotebook(raw: string): Notebook {
  const nb = JSON.parse(raw);
  if (!Array.isArray(nb.cells)) throw new Error('not an nbformat 4 notebook (it has no top-level "cells")');
  return {
    language: nb.metadata?.language_info?.name ?? nb.metadata?.kernelspec?.language ?? 'python',
    cells: nb.cells.map((c: Cell) => ({ ...c, source: text(c.source) })),
  };
}

/** A Markdown node that remark-rehype turns into the given element. */
const element = (hName: string, hProperties: Properties, hChildren?: ElementContent[], children: RootContent[] = []) =>
  ({ type: 'jotdown', children, data: { hName, hProperties, ...(hChildren && { hChildren }) } }) as unknown as RootContent;

const pre = (value: string, className: string) =>
  element('pre', { className: [className] }, [{ type: 'text', value: stripVTControlCharacters(value) }]);

const image = (src: string) => element('img', { src, alt: 'Cell output' }, []);

function bundle(data: Bundle, parse: (md: string) => Root): RootContent[] {
  const has = (mime: string) => text(data[mime]);

  const html = has('text/html');
  if (html) return [element('div', { className: ['html'] }, fromHtml(html, { fragment: true }).children as ElementContent[])];

  // As an image, an SVG cannot clash with the ids or styles of the page around it.
  const svg = has('image/svg+xml');
  if (svg) return [image(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`)];
  for (const mime of ['image/png', 'image/jpeg', 'image/gif', 'image/webp']) {
    const b64 = has(mime);
    if (b64) return [image(`data:${mime};base64,${b64.replace(/\s/g, '')}`)];
  }

  const md = has('text/markdown') || has('text/latex');
  if (md) return parse(md).children;
  const plain = has('text/plain');
  return plain ? [pre(plain, 'plain')] : [];
}

function output(out: CellOutput, parse: (md: string) => Root): RootContent[] {
  switch (out.output_type) {
    case 'stream':
      return [pre(text(out.text), out.name === 'stderr' ? 'stderr' : 'plain')];
    case 'error':
      return [pre(out.traceback?.join('\n') || `${out.ename}: ${out.evalue}`, 'error')];
    default:
      return bundle(out.data ?? {}, parse);
  }
}

/** Turns a notebook into one Markdown tree, so it goes through the same pipeline as any note. */
export function notebookToMdast(nb: Notebook, parse: (md: string) => Root): Root {
  const children: RootContent[] = [];
  for (const cell of nb.cells) {
    if (cell.cell_type === 'markdown') {
      const source = cell.source.replace(/attachment:([^)\s"']+)/g, (whole, name: string) => {
        const found = Object.entries(cell.attachments?.[decodeURIComponent(name)] ?? {})[0];
        return found ? `data:${found[0]};base64,${text(found[1]).replace(/\s/g, '')}` : whole;
      });
      children.push(...parse(source).children);
    } else if (cell.cell_type === 'code' && (cell.source.trim() || cell.outputs?.length)) {
      const inner: RootContent[] = [];
      if (cell.source.trim()) inner.push({ type: 'code', lang: nb.language, value: cell.source });
      const outs = (cell.outputs ?? []).flatMap((o) => output(o, parse));
      if (outs.length) inner.push(element('div', { className: ['output'] }, undefined, outs));
      const n = cell.execution_count;
      children.push(element('div', { className: ['cell'], ...(n != null && { dataCount: String(n) }) }, undefined, inner));
    }
  }
  return { type: 'root', children };
}
