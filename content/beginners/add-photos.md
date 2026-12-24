---
title: Add photos
date: 2026-12-24
order: 5
tags: [beginners]
description: Upload a picture and place it in a post.
---

Adding a photo takes two steps: put the picture beside your posts, then say where it goes.

> [!warning] Photos can give away where you live
> Phones often store the place inside the picture, and jotdown publishes pictures exactly as you upload them. Turn off location when you share the photo from your phone, or upload a screenshot of it instead.

## Upload the picture

1. Give the picture a simple name on your computer first, such as `soup.jpg`.
2. On your repository page, open the folder that holds your post. For most people that is `content`.
3. Select **Add file**, then **Upload files**.
4. Drag the picture into the box, then commit the change.

Use JPG or PNG pictures. Many browsers cannot show the HEIC pictures that iPhones take, so save those as JPG. Large pictures make a page slow; about 1600 pixels wide is plenty. GitHub accepts files of up to 25 MB here.

## Put it in the post

Open the post, select the pencil, and add this on a line of its own:

```md
![A bowl of onion soup on a wooden table](soup.jpg)
```

The words in square brackets describe the picture for people who cannot see it. The name in round brackets must match the file exactly, capital letters included: `Soup.JPG` and `soup.jpg` are different names.

If the picture is too large on the page, use this instead. The number is the width:

```md
![[soup.jpg|300]]
```

Commit the change, wait a minute or two, and reload your post.
