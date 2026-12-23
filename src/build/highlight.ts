import type { Element, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { bundledLanguages, createCssVariablesTheme, createHighlighter, type BundledLanguage } from 'shiki';
import { SKIP, visit } from 'unist-util-visit';

// Colours come from CSS variables, so code follows the site palette in light and dark.
const theme = createCssVariablesTheme({ name: 'jotdown', variablePrefix: '--code-', fontStyle: true });
let highlighter: ReturnType<typeof createHighlighter> | undefined;

function parseMeta(meta: string) {
  const title = /title=(?:"([^"]*)"|(\S+))/.exec(meta);
  const lines = new Set<number>();
  for (const part of (/\{([\d,\s-]+)\}/.exec(meta)?.[1] ?? '').split(',')) {
    const [a, b = a] = part.split('-').map(Number);
    if (a && b) for (let i = a; i <= b; i++) lines.add(i);
  }
  return { title: title?.[1] ?? title?.[2], lines };
}

async function highlight(code: string, lang: string, marked: Set<number>): Promise<Element> {
  highlighter ??= createHighlighter({ themes: [theme], langs: [] });
  const hl = await highlighter;
  const known = lang in bundledLanguages;
  if (known) await hl.loadLanguage(lang as BundledLanguage);
  const root = hl.codeToHast(code, {
    lang: known ? lang : 'text',
    theme: 'jotdown',
    transformers: [
      {
        line(node, n) {
          if (marked.has(n)) this.addClassToHast(node, 'marked');
        },
      },
    ],
  });
  const pre = root.children[0] as Element;
  pre.properties = { tabindex: '0', className: ['shiki'] };
  return pre;
}

export function rehypeHighlight() {
  return async (tree: Root) => {
    const jobs: Promise<void>[] = [];
    visit(tree, 'element', (node, index, parent) => {
      const code = node.children[0];
      if (node.tagName !== 'pre' || !parent || index == null) return;
      if (code?.type !== 'element' || code.tagName !== 'code') return;
      const classes = (code.properties.className as string[] | undefined) ?? [];
      const lang = classes.find((c) => c.startsWith('language-'))?.slice(9).toLowerCase() ?? '';
      const { title, lines } = parseMeta(String(code.properties.dataMeta ?? ''));
      const label = title ?? lang;
      const figure: Element = { type: 'element', tagName: 'figure', properties: { className: ['code'] }, children: [] };
      parent.children[index] = figure;
      jobs.push(
        highlight(toString(code).replace(/\n$/, ''), lang, lines).then((pre) => {
          if (label && label !== 'text') {
            figure.children.push({
              type: 'element',
              tagName: 'figcaption',
              properties: {},
              children: [{ type: 'text', value: label }],
            });
          }
          figure.children.push(pre);
        }),
      );
      return SKIP;
    });
    await Promise.all(jobs);
  };
}
