---
title: Putting it online
date: 2026-12-21
order: 6
tags: [guide, hosting]
description: Pick a host, check the site first, and what every host needs to know.
---

The finished site is a folder of plain files, so any static host will do. Two have a guide of their own:

- [[hosting-github]]: the least setup, because the project already includes a workflow for it.
- [[hosting-cloudflare]]: builds each push, and gives every branch a preview address.

## Check it first

```sh
npm run build
npm run preview
```

This serves the finished site on your own machine. The build lists any broken links.

> [!warning] Notebook output runs as written
> HTML inside notes and notebooks is published unchanged, scripts included. That is what makes interactive plots work, so only publish notebooks you trust.

## Other hosts

Netlify, Vercel and similar services connect to your repository. Enter:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output folder | `dist` |
| Node version | 22 or later |
| Environment variable `SITE_URL` | your address, such as `https://notes.example.com` |

You can set `url` in `jotdown.config.ts` instead of `SITE_URL`.

## Your own server

```sh
SITE_URL=https://example.com/notes npm run build
```

Upload what is inside `dist/`. If the address has a path, as here, the files belong in that folder on the server and every link is adjusted to match. Have the server use `404.html` for missing pages.

## Give posts a date

Many hosts download only the latest commit when they build. Notes without a `date` then all take the date of that commit, and lose their order.
