---
title: Write your first post
date: 2026-12-24
order: 4
tags: [beginners]
description: Create a file, write in it, and publish it.
---

## Create the file

1. On your repository page, open the folder `content`.
2. Select **Add file**, then **Create new file**.
3. Give it a name, such as `first-soup.md`. Use small letters, with hyphens in place of spaces, and end it with `.md`.

The name becomes part of the post's address, so choose one you can keep. The title is separate, and you can change that whenever you like.

## Write it

Copy this into the large box, then change the words:

```md
---
title: My first soup
date: 2026-12-24
tags: [soup, winter]
description: What I learned from burning the onions.
---

I had never made soup before last Sunday.

## What went wrong

The onions burned while I was looking for the salt.
```

The part between the two `---` lines describes the post:

| Line | What it is |
| --- | --- |
| `title` | the heading of the post |
| `date` | the year, month and day, in that order; the newest post is listed first |
| `tags` | subjects, so readers can find related posts |
| `description` | one line shown under the title in lists |

Your post starts below the second `---`. Leave an empty line between paragraphs.

> [!warning] A colon in the title
> Put quotes around a title that contains a colon: `title: "Soup: a beginning"`

## Dress it up

These marks are called Markdown. You need only a few:

| To get | Type |
| --- | --- |
| **bold** | `**bold**` |
| *italics* | `*italics*` |
| a heading | `## What went wrong` |
| a list | `- onions`, one item to a line |
| a quotation | `> Salt is the cook.` |
| a [link](https://example.com) | `[a link](https://example.com)` |

The **Preview** button above the box gives you a rough idea of how it will look.

## Publish it

Select **Commit changes…**, then **Commit changes**.

Wait a minute or two, then open your site and reload it. Your post is at the top of the front page. You have a blog.
