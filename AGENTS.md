# AGENTS.md

Notes for AI agents and language models working on this project. People may find them useful too.

## What this is

jotdown is a static site generator for blogs and notes, in the spirit of Quartz. It reads Markdown, Jupyter notebooks and source files from `content/` and writes a finished website to `dist/`. It is meant to be forked by many people, so favour simple defaults, few settings and clear errors.

TypeScript and React. React renders pages to HTML at build time. In the browser there is a small plain script; React loads only when search is opened.

## Commands

```sh
npm install
npm run dev         # http://localhost:4321, rebuilds and reloads on change
npm run build       # writes dist/
npm run preview     # serves dist/
npm run typecheck   # must pass
```

Node 22 or later. `PORT` changes the port. `SITE_URL` overrides `url` in the settings.

There is no test suite. After a change, run `typecheck` and `build`, then look at the pages in a browser: light and dark, wide and phone width. Test once with a path, because links are easy to break there: `SITE_URL=http://localhost:4321/notes npm run build`, then `npm run preview` with the same variable.

The build should report exactly one broken link, `[[a note for later]]` in `content/guide/writing.md`. It is a deliberate example.

## Writing content for a user

If you are asked to add or edit posts, work in `content/` only.

```md
---
title: Optional; else the first "# heading", else the file name
date: 2026-12-23
tags: [one, two]
description: One line shown in lists
aliases: [another name]
draft: true
order: 1
---

Text. [[file-name]], [[file-name|label]], [[file-name#Heading]], ![[image.png|300]], ![[script.py]]
```

- `content/index.md` is the front page. `index.md` in a folder introduces that folder.
- Tagging a folder's index `docs` makes the folder, and those inside it, docs: read in `order`, then by title, with Previous and Next buttons. `order` does nothing elsewhere.
- Names starting with `_` or `.` are skipped.
- Addresses come from the path, not the title. Renaming a file breaks links from outside.
- Not supported: Mermaid, embedding one note in another (it becomes a link), scheduled posts.
- Full syntax: `content/guide/writing.md`.

## How a build works

`src/cli.ts` calls `buildSite` in `src/build/site.tsx`, which returns every output file in a `Map`. `build` writes the map to disk; `dev` serves it from memory.

1. `scan.ts` walks `content/`, reads front matter and gives each page a slug. Files that are not notes are attachments, copied unchanged.
2. `links.ts` resolves wikilinks and relative links, and records which page links to which.
3. `markdown.ts` runs each page through one unified pipeline: Markdown tree, Obsidian syntax, HTML tree, link resolution, `measure.ts`, KaTeX, `highlight.ts`.
4. `notebook.ts` turns a notebook into a Markdown tree first, so notebooks and source files use that same pipeline.
5. `site.tsx` renders the pages in `src/components/`, then adds the search index, feed (`feeds.ts`), sitemap and assets.

| Path | Holds |
| --- | --- |
| `src/types.ts` | `Page`, `Folder`, `Site`, `Config`; read this first |
| `src/components/Layout.tsx` | the frame: sidebar, search box, theme toggle, footer |
| `src/components/pages.tsx` | one component per kind of page, and the note listing |
| `src/components/LineArt.tsx` | seeded line art for the grid view |
| `src/client/main.ts` | theme, list or grid, zen mode, copy buttons, contents highlight, previews |
| `src/client/search.tsx` | the search dialog |
| `src/themes.ts` | the colour themes, and the check on the owner's colours |
| `src/styles/main.css` | all styles except colours; fonts at the top |
| `jotdown.config.ts` | the site owner's settings |

## Rules that are easy to break

- **Base path.** The site may live under a path such as `/notes/`. Start every internal address with `site.base` or use `page.url`. Never write `href="/..."`.
- **Order in the pipeline.** `measure` must run before KaTeX and highlighting, while the tree still holds plain text.
- **Page addresses end in a slash.** The preview code relies on it to tell pages from files.
- **One file per address.** `emit` throws when two things claim the same address. Keep it that way, so nothing is overwritten silently.
- **No randomness or clock in output.** Line art is seeded by the slug, so builds repeat.
- **Colours** live in `src/themes.ts` and reach the CSS as variables such as `--accent`, each a `light-dark(light, dark)` pair. Do not hard-code one. A new theme needs every colour in both modes, with a contrast of 7 for `ink` and 4.5 for `soft`, `accent`, `alert` and `tint` on `paper` and `wash`.
- **Notebook and note HTML is trusted** and published as written. Do not feed the site content from strangers.
- **Client code** stays small. Do not import React into `main.ts`.

## Design decisions to keep

The owner chose these. Do not undo them unless asked.

- `paper` is the default theme and stays as it is. The site owner picks a theme in the settings; visitors only switch light and dark.
- Quiet and minimal: thin rules and one typeface. Generated art appears only as grid thumbnails, never on note pages.
- Previews open only for links in the main column, not from the Previous and Next buttons, the site name, sidebar, right column or footer.
- The table of contents is faint, with the current section picked out. "Linked from" is hidden until the pointer reaches the right side.
- Date and reading time are always visible. Tags appear on hover over the title area.
- The theme toggle is an icon beside the shaded search box. Map, Tags, RSS and the link to the jotdown repository live in the footer, above the owner's own line from `footer` in the settings.
- Zen mode has two levels. Scrolling with the pointer in the main column fades everything but the current section's name; `Z` or the icon hides that too. The layout never shifts, and anything hidden returns on pointer or keyboard focus.
- `nav` in the settings is `sidebar` (the default, which stays as it is) or `menu`, which has no list and no dropdown, by the owner's choice: a plain Notes link opens `NotesPage` at `/all/`, readers go down through folder pages, and a line above the title leads back up. It sets `data-nav` on `<html>`. A row of folders across the top was tried and dropped.
- Clicking a folder in the sidebar opens its page. Listings default to the plain list.
- Whatever appears on hover must also work by keyboard, and always show on touch screens.

## When you change something

- Update the matching page in `content/guide/`; it is the user documentation. Update this file if the structure or a rule changes.
- `content/beginners/` is a separate walkthrough for people with no technical background, done entirely in the browser on GitHub. Keep it free of jargon, and in step with the settings file and `deploy.yml`.
- Write the guide in plain words for someone who may be new to the command line.
- Keep dependencies few. Say why a new one is needed.
- Comments explain why, not what.
