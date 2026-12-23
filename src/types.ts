import type { Palette, ThemeName } from './themes';

export interface Config {
  title: string;
  description: string;
  author: string;
  lang: string;
  url: string;
  /** One of the names in themes.ts. */
  theme?: ThemeName;
  /** Colours to replace in that theme. */
  colors?: Partial<Palette>;
}

export type Kind = 'note' | 'notebook' | 'code';

export interface TocEntry {
  id: string;
  title: string;
  depth: number;
}

export interface Rendered {
  html: string;
  toc: TocEntry[];
  /** Words of prose, for the reading time. Code and mathematics are not counted. */
  words: number;
  text: string;
  hasMath: boolean;
}

export interface Page {
  kind: Kind;
  /** Path relative to content/, with forward slashes. */
  file: string;
  slug: string;
  url: string;
  /** index.md, README.md, or a note that shares its name with a sibling folder. */
  isIndex: boolean;
  title: string;
  date?: Date;
  tags: string[];
  aliases: string[];
  description: string;
  /** Markdown body, notebook JSON, or source text. */
  source: string;
  links: Set<Page>;
  rendered: Rendered;
}

export interface Folder {
  name: string;
  slug: string;
  url: string;
  index?: Page;
  folders: Folder[];
  pages: Page[];
}

export interface Site {
  config: Config;
  base: string;
  root: Folder;
  /** Every page except folder indexes, newest first. */
  notes: Page[];
  pages: Page[];
  tags: Map<string, Page[]>;
  backlinks: Map<Page, Page[]>;
  assets: Assets;
  /** The theme's colours, ready to go in a style element. */
  colours: string;
}

export interface Assets {
  js: string;
  css: string;
  mathCss: string;
}

/** A file in the finished site: its contents, or a file to copy. */
export type Output = string | Uint8Array | { from: string };
