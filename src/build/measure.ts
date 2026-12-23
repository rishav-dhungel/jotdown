import type { Element, Root, RootContent } from 'hast';
import { toString } from 'hast-util-to-string';
import type { Rendered, TocEntry } from '../types';

const classes = (el: Element) => (el.properties.className as string[] | undefined) ?? [];
const isMath = (el: Element) => classes(el).some((c) => c.startsWith('math-') || c === 'language-math');

/** Reads the contents, search text and length off a page. Runs before highlighting and KaTeX, while the tree is plain. */
export function measure(tree: Root): Omit<Rendered, 'html'> {
  const toc: TocEntry[] = [];
  const text: string[] = [];
  let words = 0;

  for (const node of tree.children) {
    if (node.type !== 'element' || 'dataFootnotes' in node.properties) continue;
    const level = /^h([1-3])$/.exec(node.tagName);
    if (level) toc.push({ id: String(node.properties.id ?? ''), title: toString(node).trim(), depth: Number(level[1]) });
    text.push(readable(node));
    words += countWords(node);
  }

  return { toc, words, text: text.join(' ').replace(/\s+/g, ' ').trim(), hasMath: hasMath(tree) };
}

function countWords(node: RootContent): number {
  if (node.type === 'text') return node.value.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  if (node.type !== 'element' || /^(pre|script|style)$/.test(node.tagName) || isMath(node)) return 0;
  return node.children.reduce((n, c) => n + countWords(c as RootContent), 0);
}

/** Text for the search index, without inline scripts and styles from notebook output. */
function readable(node: RootContent): string {
  if (node.type === 'text') return node.value;
  if (node.type !== 'element' || node.tagName === 'script' || node.tagName === 'style') return '';
  const inner = node.children.map((c) => readable(c as RootContent)).join('');
  return /^(p|li|td|th|tr|div|pre|h\d)$/.test(node.tagName) ? inner + ' ' : inner;
}

function hasMath(node: Root | RootContent): boolean {
  if (node.type === 'element' && isMath(node)) return true;
  return 'children' in node && node.children.some((c) => hasMath(c as RootContent));
}
