---
title: Hosting on Cloudflare Pages
date: 2026-12-21
order: 8
tags: [guide, hosting]
description: Connect your repository, or upload the site from your own machine.
aliases: [Cloudflare Pages]
---

There are two ways in. Connecting a repository publishes every push. Uploading from your machine needs no GitHub account. Choose with care: a project made by uploading cannot be connected to a repository later.

> [!note] Pages or Workers
> Cloudflare now suggests Workers for new projects. Pages still works, and is the simpler choice for a site like this.

## Connect a repository

1. In the Cloudflare dashboard, open **Workers & Pages** and select **Create application**.
2. At the bottom of the page, follow the link to continue to **Pages**, then select **Import an existing Git repository**.
3. Choose GitHub or GitLab, pick your repository, and select **Begin setup**.
4. Fill in the build settings:

   | Field | Value |
   | --- | --- |
   | Project name | your choice; it becomes `PROJECT.pages.dev` |
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

5. Under **Environment variables**, add `SITE_URL` with the value `https://PROJECT.pages.dev`.
6. Select **Save and Deploy**.

Every push to `main` now updates the site, and pushes to other branches get a preview address.

Cloudflare's default Node.js version works. To choose another, add a variable called `NODE_VERSION`; version 22 is the oldest that will do.

Give every post a `date`. The build may not have your full history to work dates out from.

## Upload from your machine

Create the project once:

```sh
npx wrangler pages project create
```

Then build and upload each time you want to publish:

```sh
SITE_URL=https://PROJECT.pages.dev npm run build
npx wrangler pages deploy dist
```

The first run asks you to log in to Cloudflare. A site can hold up to 20,000 files of 25 MiB each this way, so keep large videos and data sets elsewhere.

## Use your own domain

1. Open your project in **Workers & Pages** and select **Custom domains**, then **Set up a custom domain**.
2. Enter the domain and select **Continue**.
3. Sort out the DNS:
   - **The domain is already on Cloudflare:** the record is added for you.
   - **A subdomain managed elsewhere**, such as `blog.example.com`: add a CNAME record pointing to `PROJECT.pages.dev`. Do this after step 2, or visitors get a 522 error.
   - **A bare domain**, such as `example.com`: it has to be on Cloudflare. Add it to your account and switch its nameservers.
4. Change `SITE_URL` to the new address and deploy again, so the feed and sitemap use it.

## If something goes wrong

- **The build says a Node.js feature is missing.** Set `NODE_VERSION` to 22 or later.
- **Pages load but links in the feed are wrong.** `SITE_URL` is missing or still has the old address.
- **Pages have no styling.** `SITE_URL` should have no path after the domain.

See [[troubleshooting]] for errors from the build itself.
