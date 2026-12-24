---
title: Write on your own computer
date: 2026-12-24
order: 7
tags: [beginners]
description: Optional. See your changes at once, and work without the internet.
---

You can skip this page. Writing on GitHub's website is enough, and many people never need more.

Working on your own computer lets you see a post as you write it, before anyone else can. Setting it up takes about half an hour.

## Install three free programs

| Program | What it is for |
| --- | --- |
| [GitHub Desktop](https://desktop.github.com) | copies your blog between your computer and GitHub |
| [Visual Studio Code](https://code.visualstudio.com) | a text editor for writing |
| [Node.js](https://nodejs.org) | runs jotdown; take the version marked LTS |

Accept the suggested choices as you install them.

## Copy your blog to your computer

1. Open GitHub Desktop and sign in.
2. In the **File** menu, choose **Clone repository**, and pick your blog.
3. Select **Clone**. If it asks how you plan to use the fork, choose **For my own purposes**.
4. In the **Repository** menu, choose to open it in Visual Studio Code.

## Start your site

1. In Visual Studio Code, open the **Terminal** menu and choose **New Terminal**. A panel opens where you type commands.
2. The first time only, type this and press Enter. It fetches the parts jotdown needs and can take a few minutes:

   ```sh
   npm install
   ```
3. Type this and press Enter:

   ```sh
   npm run dev
   ```
4. Open http://localhost:4321 in your browser.

That address works only on your own computer. Nobody else can see it. Each time you save a file, the page updates by itself.

To stop, click in the panel and press Ctrl+C. Next time, begin at `npm run dev`.

> [!note]- On Windows, it says that running scripts is disabled
> Select the small arrow beside the **+** in the terminal panel, choose **Command Prompt**, and type the command again there.

## Publish what you wrote

1. Open GitHub Desktop. It lists the files you changed.
2. Type a few words in the **Summary** box, such as "New soup post".
3. Select the button that starts with **Commit**.
4. Select **Push origin** at the top. *Push* means send to GitHub.

Your site updates a minute or two later, as before.

If you also write on GitHub's website, select **Fetch origin** and then **Pull origin** in GitHub Desktop before you start. That brings those changes to your computer.
