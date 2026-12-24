---
title: Troubleshooting
date: 2026-12-20
order: 9
tags: [guide]
description: What the messages mean, and what to check when a page is missing.
---

Messages appear in the terminal where you ran the command. While `npm run dev` is running, a mistake does not take the site down: it keeps serving the last good version until you fix it.

## Messages

| Message | What to do |
| --- | --- |
| `broken link  a.md → [[b]]` | `a.md` links to something that does not exist. Fix the name, or leave it if you plan to write that note. The build still succeeds. |
| `cannot read the date` | Write the date as `2026-12-23`. |
| `"order" must be a number` | Write it without quotes or words: `order: 2`. |
| `Two things want to be published at …` | Two files would get the same address, or a file uses one the site needs, such as `map` or `tags`. Rename one. |
| `Feeds and canonical links point at localhost` | Set your address before you publish. See [[publishing]]. |
| `there is no theme called …` | Check the spelling of `theme` in `jotdown.config.ts`. The message lists the names. |
| `there is no nav style called …` | Set `nav` to `sidebar` or `menu`. |
| `Nothing to preview` | Run `npm run build` first. |

An error that starts with a file name and points at a line such as `title: Lisbon: day one` is about that file's front matter. The usual cause is a colon in a title. Put the title in quotes: `title: "Lisbon: day one"`.

## A page is missing

Check, in this order:

1. Does its name, or the name of a folder it is in, start with `_` or `.`?
2. Does its front matter say `draft: true`?
3. Is the file inside `content/`?
4. Did the last build fail? Look in the terminal.

## The site is online but has no styling

The address it was built for is not the one it is served from. Set `SITE_URL` or `url` to the full address, including any path such as `/notes`, and build again.

## Mathematics appears where I wanted dollar signs

Two dollar signs in a paragraph can be read as mathematics. Put a backslash before each: `\$5`.

## The wrong note opens from a wikilink

Two notes share a name, and the one in the shallower folder wins. Give the path instead: `[[travel/lisbon]]`.

## Port 4321 is in use

The next free port is used, so go by the address in the terminal. To choose one yourself, run `PORT=5000 npm run dev`.
