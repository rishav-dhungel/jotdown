---
title: When you get stuck
date: 2026-12-24
order: 8
tags: [beginners]
description: Common problems, what to do about them, and what the words mean.
---

Nothing you do here can break your site for good. The last working version stays online while you put things right.

## My change is not on the site

1. Wait two minutes, then reload the page.
2. Look at the **Actions** tab. Yellow means it is still working. For a red cross, see the next section.
3. If there is nothing new in the list, the change was not saved. Open the file and check that you committed it.
4. If a post is missing, check that it is inside `content`, that its name ends in `.md`, and that it does not say `draft: true`.

## A red cross in Actions

Select the line with the red cross, then the box marked **deploy**, then the step with the red cross. The last few lines say what went wrong.

| What it says | What to do |
| --- | --- |
| a file name ending in `.md` | look between the `---` lines of that file. A title with a colon needs quotes around it. |
| `cannot read the date` | write the date like this: `2026-12-24` |
| `jotdown.config.ts` | a quote mark or comma is missing in the settings. Compare it with [the original](https://github.com/rishav-dhungel/jotdown/blob/main/jotdown.config.ts). |
| something about Pages, or `Not Found` | go through step 2 of [[go-live]] again |

Correct the file and commit it. GitHub tries again by itself. If you only changed a setting on GitHub, run it again yourself, as in [[go-live#3. Publish it for the first time|publishing for the first time]].

[[troubleshooting]] lists more messages.

## A picture does not show

Check that the name in the post matches the file exactly, including capital letters and the ending. Check too that the picture is in the same folder as the post.

## I want an earlier version back

Open the file on GitHub and select **History**. Pick an earlier version, open the file from there, and copy the text you want back into the current one.

## Ask someone

You can ask at [github.com/rishav-dhungel/jotdown/issues](https://github.com/rishav-dhungel/jotdown/issues). Say what you did, what you expected and what happened, and include the address of your repository page.

## What the words mean

| Word | Meaning |
| --- | --- |
| repository | the folder on GitHub that holds your blog |
| fork | your own copy of someone else's repository |
| commit | save a change |
| push | send changes from your computer to GitHub |
| `main` | the version of your files that becomes the site |
| workflow | chores that GitHub does for you, such as publishing |
| deploy | put the site on the internet |
| Markdown | plain text with a few marks for headings, bold and links |
| terminal | a panel where you type commands |
| domain | a website's name, such as `example.com` |
