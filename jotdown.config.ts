import type { Config } from './src/types';

const config: Config = {
  title: 'jotdown',
  description: 'Notes, notebooks and code, kept in plain files.',
  author: 'johnneyreilly',
  lang: 'en',
  // paper, ultramarine, celadon, riso, lilac or oxblood. Each has a light and a dark side.
  theme: 'paper',
  // Replace any colour in the theme, as [light, dark]. For example:
  // colors: { accent: ['#0a7d4f', '#6fe0ae'] },
  colors: {},
  // How readers find your notes: sidebar (a list down the left) or menu (a Notes link at the top).
  nav: 'sidebar',
  // Your own line at the foot of every page. Links take a full address or a path in this site:
  // links: { About: 'about/', Mastodon: 'https://mastodon.social/@me' },
  footer: { text: 'Made with jotdown.', links: {} },
  // Where the site will live. A path here (https://me.github.io/notes) becomes the base path.
  url: process.env.SITE_URL || 'http://localhost:4321',
};

export default config;
