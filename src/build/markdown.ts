import type { Element, Root as Hast } from 'hast';
import { toHtml } from 'hast-util-to-html';
import type { Blockquote, Paragraph, PhrasingContent, Root } from 'mdast';
import { findAndReplace } from 'mdast-util-find-and-replace';
import { toString } from 'mdast-util-to-string';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
import type { Page, Rendered } from '../types';
import { rehypeHighlight } from './highlight';
import type { Links } from './links';
import { measure } from './measure';
import { notebookToMdast, type Notebook } from './notebook';
import { languageOf } from './scan';

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath).freeze();
const parse = (md: string): Root => parser.parse(md);

const splitAlias = (inner: string): [string, string | undefined] => {
  const i = inner.indexOf('|');
  return i < 0 ? [inner, undefined] : [inner.slice(0, i), inner.slice(i + 1).trim()];
};

/** Obsidian-flavoured syntax: [[links]], ![[embeds]], ==marks== and > [!callouts]. */
function obsidian(tree: Root, page: Page, links: Links): void {
  // A source file embedded on a line of its own becomes a code block.
  visit(tree, 'paragraph', (node, index, parent) => {
    const only = node.children.length === 1 ? node.children[0] : undefined;
    const m = only?.type === 'text' ? /^!\[\[([^\]]+)\]\]$/.exec(only.value.trim()) : null;
    if (!m || !parent || index == null) return;
    const target = links.wiki(page, splitAlias(m[1]!)[0]);
    if (target?.page?.kind !== 'code') return;
    const { file, source, title } = target.page;
    parent.children[index] = { type: 'code', lang: languageOf(file), meta: `title="${title}"`, value: source.trimEnd() };
    return SKIP;
  });

  findAndReplace(
    tree,
    [
      [
        /(!?)\[\[([^\[\]]+)\]\]/g,
        (_: string, bang: string, inner: string): PhrasingContent => {
          const [name, alias] = splitAlias(inner);
          const target = links.wiki(page, name);
          const label = alias ?? (target?.page ? [target.page.title, name.split('#')[1]?.trim()].filter(Boolean).join(' › ') : name.replace(/^#/, ''));
          if (!target) {
            return {
              type: 'emphasis',
              children: [{ type: 'text', value: label }],
              data: { hName: 'span', hProperties: { className: ['missing'], title: 'This note does not exist yet' } },
            };
          }
          if (bang && !target.page && /\.(png|jpe?g|gif|svg|webp|avif)$/i.test(name)) {
            const width = alias && /^\d+$/.test(alias) ? alias : undefined;
            return {
              type: 'image',
              url: target.url,
              alt: width ? '' : (alias ?? ''),
              data: { hProperties: { dataResolved: '', ...(width && { width }) } },
            };
          }
          return {
            type: 'link',
            url: target.url,
            children: [{ type: 'text', value: label }],
            data: { hProperties: { dataResolved: '', ...(target.page && { className: ['internal'] }) } },
          };
        },
      ],
      [
        /==(?=\S)([^=]+?)(?<=\S)==/g,
        (_: string, inner: string): PhrasingContent => ({
          type: 'emphasis',
          children: [{ type: 'text', value: inner }],
          data: { hName: 'mark' },
        }),
      ],
    ],
    { ignore: ['link', 'linkReference'] },
  );

  visit(tree, 'blockquote', (node: Blockquote) => {
    const first = node.children[0];
    const lead = first?.type === 'paragraph' ? first.children[0] : undefined;
    if (first?.type !== 'paragraph' || lead?.type !== 'text') return;
    const m = /^\[!([\w-]+)\]([+-]?)[ \t]*/.exec(lead.value);
    if (!m) return;
    lead.value = lead.value.slice(m[0].length);

    // The rest of the first line is the title, whatever inline markup it holds.
    const title: PhrasingContent[] = [];
    const rest: PhrasingContent[] = [];
    let into = title;
    for (const child of first.children) {
      const nl = into === title && child.type === 'text' ? child.value.indexOf('\n') : -1;
      if (nl < 0 || child.type !== 'text') into.push(child);
      else {
        title.push({ type: 'text', value: child.value.slice(0, nl) });
        into = rest;
        into.push({ type: 'text', value: child.value.slice(nl + 1) });
      }
    }
    const kind = m[1]!.toLowerCase();
    const named = title.some((t) => toString(t).trim());
    const folds = Boolean(m[2]);
    const heading: Paragraph = {
      type: 'paragraph',
      children: named ? title : [{ type: 'text', value: kind.charAt(0).toUpperCase() + kind.slice(1) }],
      data: { hName: folds ? 'summary' : 'p', hProperties: { className: ['callout-title'] } },
    };
    node.children = [heading, ...(rest.length ? [{ ...first, children: rest }] : []), ...node.children.slice(1)];
    node.data = {
      hName: folds ? 'details' : 'aside',
      hProperties: { className: ['callout'], dataKind: kind, ...(m[2] === '+' && { open: true }) },
    };
  });

  // Code fence options (title="…" {1,3-5}) would otherwise be lost when raw HTML is parsed.
  visit(tree, 'code', (node) => {
    if (node.meta) node.data = { ...node.data, hProperties: { dataMeta: node.meta } };
  });
}

/** Points links and media at their place in the finished site. */
function resolveUrls(tree: Hast, page: Page, links: Links): void {
  visit(tree, 'element', (node: Element) => {
    const attr = node.tagName === 'a' ? 'href' : /^(img|video|audio|source)$/.test(node.tagName) ? 'src' : undefined;
    if (!attr || typeof node.properties[attr] !== 'string') return;
    // Inline images are already here, so deferring them only delays the layout.
    if (node.tagName === 'img' && !String(node.properties.src).startsWith('data:')) node.properties.loading = 'lazy';
    if ('dataResolved' in node.properties) {
      delete node.properties.dataResolved;
      return;
    }
    const raw = node.properties[attr];
    const target = links.href(page, raw, attr === 'src' || 'download' in node.properties);
    if (!target) return;
    node.properties[attr] = target.url;
    if (target.page) node.properties.className = ['internal'];
  });
}

function finish(tree: Hast): void {
  visit(tree, 'element', (node, index, parent) => {
    if (/^h[1-6]$/.test(node.tagName) && node.properties.id) {
      node.children.push({
        type: 'element',
        tagName: 'a',
        properties: { className: ['anchor'], href: `#${node.properties.id}`, ariaLabel: 'Link to this section' },
        children: [{ type: 'text', value: '#' }],
      });
      return SKIP;
    }
    // Wide tables scroll on their own instead of stretching the page.
    if (node.tagName === 'table' && parent && index != null) {
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['scroll'], tabIndex: 0 },
        children: [node],
      };
      return SKIP;
    }
    return undefined;
  });
}

function toMdast(page: Page): Root {
  if (page.kind === 'note') return parse(page.source);
  if (page.kind === 'notebook') return notebookToMdast(JSON.parse(page.source) as Notebook, parse);
  return { type: 'root', children: [{ type: 'code', lang: languageOf(page.file), value: page.source.trimEnd() }] };
}

export async function render(page: Page, links: Links): Promise<Rendered> {
  const mdast = toMdast(page);
  obsidian(mdast, page, links);

  let measured: Omit<Rendered, 'html'> | undefined;
  const processor = unified()
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug)
    .use(() => (tree: Hast) => {
      resolveUrls(tree, page, links);
      measured = measure(tree);
    })
    .use(rehypeKatex)
    .use(rehypeHighlight)
    .use(() => finish);

  const hast = (await processor.run(mdast)) as Hast;
  if (!page.description) {
    const first = mdast.children.find((n) => n.type === 'paragraph');
    const s = first ? toString(first).replace(/\s+/g, ' ').trim() : '';
    page.description = s.length > 180 ? s.slice(0, 180).replace(/\s+\S*$/, '') + '…' : s;
  }
  return { html: toHtml(hast, { allowDangerousHtml: true }), ...measured! };
}
