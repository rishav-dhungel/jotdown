---
title: Getting started
date: 2026-12-23
order: 1
tags: [guide]
description: From an empty folder to your own site with a first post, in five steps.
---

You write files in a folder called `content/`. jotdown turns them into a website. There is no database and no admin page.

If Git and the command line are new to you, follow the [[beginners/index|beginner's guide]] instead. It needs only a web browser.

You need [Node.js](https://nodejs.org) 22 or later, Git, and a text editor.

## 1. Get your own copy

Fork the repository on GitHub, then download your fork. Replace the address with your own:

```sh
git clone https://github.com/YOUR-NAME/jotdown.git
cd jotdown
npm install
```

> [!warning] A fork of a public repository is public
> Anyone can read its files, drafts included. If your drafts must stay private, copy the files into a new private repository instead of forking.

## 2. Start it

```sh
npm run dev
```

Open the address it prints, normally http://localhost:4321. Leave it running: the page reloads each time you save. Press Ctrl+C to stop.

## 3. Name your site

Open `jotdown.config.ts` and change the title, description and author. See [[customising#The settings file]] for each setting.

## 4. Write a post

Create `content/hello.md`:

```md title="content/hello.md"
---
title: Hello
date: 2026-12-23
tags: [news]
---

My first post.
```

Save it, and it is on the front page. [[writing]] shows what else a post can hold.

## 5. Clear out the samples

Everything in `content/` is there as an example. Delete `content/examples/` and `content/beginners/`, and change `content/index.md`, which is the text at the top of the front page.

To keep this guide at hand without publishing it, rename `content/guide/` to `content/_guide/`. Names that start with `_` are left out of the site. Remove links to the guide from `content/index.md` too.

When you are ready for others to see it, go to [[publishing]].

## Finding your way around the site

- **Search** is the shaded box in the sidebar. It also opens with `/` or Ctrl+K (Cmd+K on a Mac).
- **Folders** in the sidebar open a page listing what is inside. The + beside a name unfolds it in place.
- **List or grid**: the two icons above a list of notes switch between them. Your choice is remembered.
- **Previews** open when you rest the pointer on a link to another page in the main column. Move into the preview to scroll it.
- **Tags** appear beside the date when you point at the title. On touch screens they are always shown.
- **Contents** sit faintly on the right, with the section you are reading picked out.
- **Linked from**, the list of pages that link to this one, appears when you move the pointer to the right side of the window. On touch screens and narrow windows it is always shown.
- **Zen mode** clears away everything but the page. It has two levels:
  - *By itself:* scroll with the pointer over the text, and the sidebar and contents fade out, leaving the name of the section you are in. Move the pointer to either side, or reach the top or bottom of the page, and they return.
  - *By hand:* press `Z`, or the frame icon by the search box, to clear the rest too. It stays on as you move between pages. Move the pointer to a side for a quick look at what is there; press `Z` or Esc to leave.

  Phones and touch screens do not have it, as nothing there sits beside the text.
- **The line to the right of the text** darkens as you read down the page, in browsers that support it.
