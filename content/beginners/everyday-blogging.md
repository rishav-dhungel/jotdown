---
title: Everyday blogging
date: 2026-12-24
order: 6
tags: [beginners]
description: New posts, corrections, drafts, folders and an address of your own.
---

Your blog is set up, and you never have to do that part again. This page covers what comes after.

## Each new post

1. Open `content` on your repository page.
2. Select **Add file**, then **Create new file**.
3. Name it `something.md`, and paste this in:

   ```md
   ---
   title: 
   date: 2026-12-24
   tags: []
   description: 
   ---

   ```
4. Fill it in, write, and commit.

Keep those lines in a note on your computer, so they are ready to paste. Remember to change the date.

## Correct or delete a post

To correct one, open its file, select the pencil, make the change and commit it. To delete one, open its file, select the **…** button at the top right, then **Delete file**, and commit.

A deleted post leaves your site, but GitHub keeps old versions, and people can look them up.

## Keep a post back until it is ready

Add `draft: true` between the `---` lines. The post stays off your site until you delete that line. It can still be read on GitHub, so it is unfinished, not secret. Write private drafts somewhere else.

A date in the future does not hold a post back.

## Sort posts into folders

When you create a file, type a folder name and a slash before its name: `recipes/onion-soup.md`. GitHub makes the folder for you, and it appears in your sidebar. Put pictures in the same folder as the post that uses them.

## Link one post to another

Put the file's name, without `.md`, in double square brackets:

```md
This is better than [[first-soup]].
```

## Pages in a set order

For something people read from start to finish, such as a course or a long story, you can number the pages and get Previous and Next buttons. [[organising#Docs]] shows how.

## Use a name of your own

You can rent a name such as `maya-writes.com` from a domain seller, usually by the year, and point it at your blog. Follow [[hosting-github#Use your own domain]]. This is the most technical job in the guide, and your blog works just as well without it.

## Get improvements to jotdown

When your repository page says that your copy is behind, select **Sync fork**, then **Update branch**. If GitHub mentions a conflict, both you and jotdown have changed the same file. Do not choose to discard your commits: that would delete your posts. You can leave the update alone, and your blog will go on working.
