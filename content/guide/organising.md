---
title: Organising your notes
date: 2026-12-22
order: 3
tags: [guide]
description: Folders, front pages, tags, drafts, and how addresses are made.
---

Arrange `content/` however you like. The sidebar follows your folders.

```text
content/
  index.md            the front page
  about.md            /about/
  travel/
    index.md          /travel/
    Lisbon 2026.md    /travel/lisbon-2026/
    tram.jpg          /travel/tram.jpg
  _ideas/             left out
```

## Addresses

The address of a page comes from its folder and file name, in lower case with hyphens. Its title does not matter, so you can reword a title without breaking links from elsewhere. Renaming or moving the file does change the address.

## Folder pages

Every folder gets a page that lists what is in it. Add an `index.md` to give it a title and an introduction. A note with the same name as a folder, such as `travel.md` beside `travel/`, does the same job.

## Order

Lists show the newest first, by `date`, except in [[#Docs|docs folders]]. A note without a date takes the date of its last commit, or of the file itself if it has never been committed. Give posts a date if the order matters. A date in the future does not delay a post: it is published straight away.

The sidebar is in alphabetical order, again except for docs. The front page shows the newest 48 notes and links to the rest.

## Docs

Some folders are meant to be read from start to finish, like a manual. Tag the folder's `index.md` with `docs`:

```md title="content/manual/index.md"
---
title: Manual
tags: [docs]
---
```

Every page in the folder then ends with Previous and Next buttons, starting from the folder's own page. Folders inside it join the same run, so you only tag the top one. This guide is a docs folder.

To set the order, number the pages:

```md title="content/manual/install.md"
---
title: Install
order: 1
---
```

Lower numbers come first. Pages without a number follow in alphabetical order. To place a folder, put `order` in its `index.md`. The sidebar and the folder's page use this order too. Outside a docs folder, `order` does nothing.

## Tags

```yaml
tags: [travel, food]
```

Each tag gets a page, and the Tags link at the foot of every page lists them all. `Food` and `food` count as the same tag.

## Drafts and private files

| To leave out | Do this |
| --- | --- |
| one note | add `draft: true` to its front matter |
| a file or folder | start its name with `_` or `.` |

A draft is missing from the site while you write as well, so take the line out to see the page. Images beside a draft are still published. Put them in a `_` folder until the draft is ready.

## Linking notes together

Links between notes are worth the effort. Each one gives the other page a "Linked from" entry and adds an arc to the Map. [[writing#Links]] shows how to write them.

## Using Obsidian

Open `content/` as a vault. Wikilinks, image embeds, callouts, highlights and aliases work in both, and Obsidian's own settings folder is ignored. Embedding one note inside another becomes a plain link, and Mermaid diagrams are shown as code.
