# jotdown

A minimal static site for notes. Markdown, Jupyter notebooks and source files go in `content/`; a website comes out in `dist/`.

## Make it yours

1. Fork this repository and run `npm install` (Node 22 or later).
2. Set the title, description, author and address in `jotdown.config.ts`.
3. Replace the sample files in `content/` with your own. `content/index.md` is the front page.
4. Run `npm run dev` and open http://localhost:4321. The page reloads as you write.
5. Push to `main`. With *GitHub Actions* chosen under Settings → Pages, the included workflow publishes the site.

To change the look, set `theme` in `jotdown.config.ts` to `paper`, `ultramarine`, `celadon`, `riso`, `lilac` or `oxblood`. Single colours can be changed there too. To change the icon, add `content/favicon.svg`.

## Documentation

New to all of this? The [beginner's guide](content/beginners/index.md) needs only a web browser. It is easiest to read [on the site](https://rishav-dhungel.github.io/jotdown/beginners/).

1. [Getting started](content/guide/getting-started.md): a copy of your own and a first post
2. [Writing a note](content/guide/writing.md): the Markdown you can use
3. [Organising your notes](content/guide/organising.md): folders, tags, drafts and addresses
4. [Notebooks and code](content/guide/notebooks-and-code.md): Jupyter notebooks and source files
5. [Making it yours](content/guide/customising.md): settings, colours, fonts and icon
6. [Putting it online](content/guide/publishing.md): choosing a host
   - [GitHub Pages](content/guide/hosting-github.md)
   - [Cloudflare Pages](content/guide/hosting-cloudflare.md)
7. [Troubleshooting](content/guide/troubleshooting.md): messages and missing pages

For AI coding agents, and anyone changing the code: [AGENTS.md](AGENTS.md).

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | serves the site and reloads on every change |
| `npm run build` | writes the finished site to `dist/` |
| `npm run preview` | serves `dist/` |
| `npm run typecheck` | checks the types |

## How it fits together

| Path | Does |
| --- | --- |
| `src/build/scan.ts` | finds files, reads front matter, decides addresses |
| `src/build/notebook.ts` | turns a notebook into a Markdown tree |
| `src/build/markdown.ts` | wikilinks, callouts, mathematics, highlighting |
| `src/build/measure.ts` | collects the contents, search text and reading time |
| `src/build/site.tsx` | renders every page with React |
| `src/components/` | the pages, and the line art for the grid |
| `src/client/` | what runs in the browser; search is React, loaded on first use |
| `src/themes.ts` | the colour themes |
| `src/styles/main.css` | the rest of the design |
