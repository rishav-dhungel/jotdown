import type { Palette, ThemeName } from './themes';

/** A list down the left, or one link to the page of notes. */
export type NavStyle = 'sidebar' | 'menu';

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
  /** How readers find their way to the notes. */
  nav?: NavStyle;
  /** The owner's own line at the foot of every page. */
  footer?: {
    text?: string;
    /** Label, then a full address or a path within the site. */
    links?: Record<string, string>;
  };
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
  /** Place in a docs folder; pages without one come last. */
  order?: number;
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
  /** Tagged `docs` in its index, or inside a folder that is. */
  docs: boolean;
  /** Folders and pages together, in the order the sidebar shows them. */
  entries: (Folder | Page)[];
}

/** The pages either side of one in a docs folder. */
export interface Neighbours {
  prev?: { title: string; url: string };
  next?: { title: string; url: string };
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
  /** By address, for every page in a docs folder. */
  neighbours: Map<string, Neighbours>;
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
