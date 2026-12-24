---
title: Make it yours
date: 2026-12-24
order: 3
tags: [beginners]
description: Change the name, choose colours and clear out the samples.
---

Here you learn the one thing you will do again and again: change a file and save it. Start from your repository page, on the **Code** tab.

## Change the name

1. Select the file `jotdown.config.ts`.
2. Select the pencil at the top right of the file. Now you can type in it.
3. Find these lines, and change only the words between the quote marks:

   ```ts
   title: 'jotdown',
   description: 'Notes, notebooks and code, kept in plain files.',
   author: 'johnneyreilly',
   ```

   For example:

   ```ts
   title: 'Maya Writes',
   description: 'Stories from a small kitchen.',
   author: 'Maya',
   ```
4. Select **Commit changes…**, then **Commit changes** in the box that opens. If it asks where to put the change, keep `main`.

*Commit* is GitHub's word for save. A minute or two later, your site shows the new name.

> [!warning] Leave the punctuation alone
> Every quote mark and comma has a job. If your text has an apostrophe, put double quotes around it: `title: "Maya's Kitchen",`

You cannot break your site for good. If a change has a mistake in it, the last working version stays online until you fix it.

## Choose the colours

In the same file, look for `theme: 'paper',`. Replace `paper` with `ultramarine`, `celadon`, `riso`, `lilac` or `oxblood`, then commit.

## Choose how people find your posts

Your site starts with a list down the left side. If you would rather not have it, look for `nav: 'sidebar',` in the same file and replace `sidebar` with `menu`. The list gives way to a single link, Notes, at the top.

Notes opens a page that lists everything you have written. Commit the change to see it.

## Write your own last line

The words at the foot of every page are in that file too, after `footer:`. Change `Made with jotdown.` to anything you like.

## Change the front page

1. On the **Code** tab, open the folder `content`, then the file `index.md`.
2. Select the pencil and replace everything with your own words:

   ```md
   ---
   title: Hello
   description: Stories from a small kitchen.
   ---

   I am Maya. I write about cooking for one.
   ```
3. Commit the change.

The list of your newest posts appears under this text by itself.

## Clear out the samples

Three folders inside `content` are samples: `examples`, `guide` and `beginners`. The last is this guide, so make sure you have [the online copy](https://rishav-dhungel.github.io/jotdown/beginners/) open first.

For each one:

1. Open the folder.
2. Select the **…** button at the top right, then **Delete directory**.
3. Commit the change.

Delete only those three. Everything outside `content` is what makes the site work.
