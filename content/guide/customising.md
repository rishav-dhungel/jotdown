---
title: Making it yours
date: 2026-12-22
order: 5
tags: [guide]
description: Themes, colours, fonts, line art, icon and footer.
---

Most sites only need the settings file. The rest is there when you want it, and `npm run dev` shows each change as you save.

## The settings file

`jotdown.config.ts` is at the top of the project.

| Setting | What it does |
| --- | --- |
| `title` | the site's name, in the sidebar, browser tabs and feed |
| `description` | one sentence for search engines and the feed |
| `author` | your name, in each page's metadata |
| `lang` | the language you write in, such as `en`, `fr` or `pt-BR`; also sets how dates look |
| `theme` | the colours of the site; see [[#Themes]] |
| `colors` | single colours to change in the theme |
| `nav` | how readers find your notes; see [[#Navigation]] |
| `footer` | your own line at the foot of every page; see [[#Footer]] |
| `url` | the site's full address, used in the feed, the sitemap and links |

Buttons and labels such as "Search" stay in English. They are in `src/components/` if you want to translate them.

## Front page

The text comes from `content/index.md`. The list of notes under it is automatic.

## Icon

Add `content/favicon.svg` and it replaces the default.

## Themes

Set `theme` in `jotdown.config.ts`:

```ts
theme: 'celadon',
```

| Theme | After | Light | Dark |
| --- | --- | --- | --- |
| `paper` | ink and coloured pencils (the default) | white, with blue | near-black, with pale blue |
| `ultramarine` | Yves Klein's blue, rose and gold | pale blue, with rose | deep blue, with gold |
| `celadon` | Song dynasty glazed pottery | grey-green, with iron red | dark green, with copper |
| `riso` | two-colour Risograph prints | cool white and teal, with hot pink | blue-black, with pink |
| `lilac` | Hilma af Klint's *The Ten Largest* | lilac, with burnt orange | deep violet, with orange |
| `oxblood` | Rothko's Seagram murals | pale rose, with rust | dark maroon, with orange |

Every theme has both sides. Visitors see the one their device prefers, and can switch with the icon beside the search box. The theme itself is your choice, not theirs.

## Navigation

Set `nav` in `jotdown.config.ts` to choose how readers find their way around:

```ts
nav: 'menu',
```

| Style | What readers see | Good for |
| --- | --- | --- |
| `sidebar` | every folder and note, down the left (the default) | notes and manuals with many pages |
| `menu` | one link, Notes, at the top | a site that is mostly front page and posts |

With `menu` there is no list at the side. **Notes** opens a page with your folders and any notes outside them. Choosing a folder shows what is in it, and a line above each title, such as "Notes / Travel", leads back up. Add a `description` to a folder's `index.md` to say what it holds.

On phones, `sidebar` becomes a Menu button, and `menu` keeps its Notes link.

The Notes page lives at `/all/`, so do not call a folder or note of your own `all` in this style.

## Changing single colours

Use `colors` to replace any part of the theme. Give two values, for light and then dark:

```ts
theme: 'celadon',
colors: {
  accent: ['#0a7d4f', '#6fe0ae'],
  paper: ['#ffffff', '#101010'],
},
```

| Name | Where it shows |
| --- | --- |
| `paper` | the background |
| `wash` | behind code and callouts |
| `fill` | the search box |
| `ink` | text and the heavy strokes |
| `soft` | dates, descriptions and other quiet text |
| `line` | the thin rules |
| `accent` | links under the pointer, and keywords in code |
| `alert` | warnings, errors, and numbers in code |
| `tint` | strings in code |
| `mark` | highlighted text |

The grid's line art takes its coloured strokes from `accent`, `alert` and `tint`.

If you change `paper` or `ink`, check that text is still easy to read in both modes. A contrast of at least 4.5 to 1 is a good rule; [WebAIM's checker](https://webaim.org/resources/contrastchecker/) will measure it.

To add a whole theme, copy one in `src/themes.ts` and give it a new name.

## Fonts

To use a font from [Fontsource](https://fontsource.org), install it:

```sh
npm install @fontsource/literata
```

Then import it at the top of `src/styles/main.css` and name it in `--sans`:

```css
@import '@fontsource/literata/400.css';
@import '@fontsource/literata/600.css';

:root {
  --sans: 'Literata', serif;
}
```

Keep the other lines in `:root` as they are. The fonts are served from your own site, so readers' browsers do not contact anyone else.

## Grid thumbnails

In the grid, each note gets a piece of line art. It is generated from the note's address, so it looks random but stays the same from build to build. Moving or renaming the file gives it a new one.

The styles are in `src/components/LineArt.tsx`. Each is a small function that returns a list of strokes. Add one to `STYLES`, or remove one you do not like; either will reshuffle the existing pictures.

To show the grid to new visitors first, add `data-view="grid"` to the `<html>` tag in `src/components/Layout.tsx`.

## Lines

The thin rules around the text are under "Rules" in `src/styles/main.css`. Set the `line` colour to make them stronger or fainter, or delete that block to do without them.

## Zen mode

The sidebar and contents fade while someone reads. To keep them in view, remove the line that sets `reading = true` in `src/client/main.ts`. The `Z` key and the icon go on working.

## Footer

The foot of every page has two lines. The second is yours. Set it in `jotdown.config.ts`:

```ts
footer: {
  text: '© 2026 Your Name',
  links: { About: 'about/', Mastodon: 'https://mastodon.social/@you' },
},
```

A link is either a full address or the path of a page in your site. You can leave out `text` or `links`, or remove `footer` altogether to drop the line.

The first line holds Map, Tags, RSS and a GitHub link to the jotdown project. To change it, edit `Footer` in `src/components/Layout.tsx`.

## Staying up to date

If you forked on GitHub, *Sync fork* brings in new versions. Files you have not touched update by themselves. Changes in `content/` and `jotdown.config.ts` rarely conflict; the more you edit in `src/`, the more you may have to merge by hand.
