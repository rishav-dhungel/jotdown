---
title: Hosting on GitHub Pages
date: 2026-12-21
order: 7
tags: [guide, hosting]
description: Publish with the included workflow, then add your own domain if you have one.
aliases: [GitHub Pages]
---

The project includes a workflow, `.github/workflows/deploy.yml`, that builds and publishes the site. You turn it on once.

## Before you start

You need the project in a repository of your own on GitHub, with your work on the `main` branch. [[getting-started]] covers that. For a private repository, check that your GitHub plan includes Pages.

## Turn it on

1. Open your repository on GitHub. On a fork, open the **Actions** tab and enable workflows if it asks you to.
2. Go to **Settings**, then **Pages** in the sidebar.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**. Ignore the suggested templates.

## Publish

Push to `main`:

```sh
git add .
git commit -m "My first post"
git push
```

Follow the run in the **Actions** tab. When it is done, the address is on the **Pages** settings screen. From then on, every push to `main` updates the site.

## Your address

| Repository name | Address |
| --- | --- |
| `YOUR-NAME.github.io` | `https://YOUR-NAME.github.io/` |
| anything else, such as `notes` | `https://YOUR-NAME.github.io/notes/` |

The workflow passes the address to the build, so leave `url` in `jotdown.config.ts` as it is.

## Use your own domain

1. In **Settings → Pages**, enter the domain under **Custom domain** and select **Save**.
2. At your DNS provider, add the records:

   | For | Type | Name | Value |
   | --- | --- | --- | --- |
   | `blog.example.com` | CNAME | `blog` | `YOUR-NAME.github.io` |
   | `example.com` | A | `@` | `185.199.108.153` |
   | | A | `@` | `185.199.109.153` |
   | | A | `@` | `185.199.110.153` |
   | | A | `@` | `185.199.111.153` |

   Leave the repository name out of the CNAME value.
3. In the **Actions** tab, open **Deploy** and choose **Run workflow**. The address has changed, so the site has to be built again.
4. Tick **Enforce HTTPS** in the Pages settings. It can take up to 24 hours to become available.

You do not need a `CNAME` file; GitHub ignores it for sites published by a workflow.

## If something goes wrong

- **No run appears after a push.** Check that workflows are enabled in the **Actions** tab, and that you pushed to `main`. If your branch has another name, change it in `deploy.yml`.
- **The run fails at the Pages step.** The source is probably not set to **GitHub Actions** yet.
- **The site has no styling after a domain change.** Run the workflow again, as in step 3 above.

See [[troubleshooting]] for errors from the build itself.
