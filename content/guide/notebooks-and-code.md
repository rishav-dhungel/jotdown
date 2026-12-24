---
title: Notebooks and code
date: 2026-12-22
order: 4
tags: [guide, python]
description: Publish Jupyter notebooks with their outputs, and source files with highlighting.
---

Put `.ipynb` files and source files in `content/` like any other note. [[prime-gaps]] and [[sieve.py]] are examples.

## Notebooks

Run the notebook and save it first. jotdown shows the outputs saved in the file; it does not run any code.

Text, tables, images, plots, LaTeX and error messages are shown. Markdown cells can use everything in [[writing]], wikilinks included. Readers get a link to download the original.

The first `# heading` becomes the title. To set a date, tags or a description, make the first cell a raw cell holding front matter:

```yaml
---
title: Gaps between primes
date: 2026-12-20
tags: [mathematics, python]
---
```

> [!warning] Check outputs before you publish
> Saved outputs can hold file paths, keys or private data, and the whole notebook can be downloaded. HTML and scripts in outputs run on your site as they are.

## Source files

Files in the languages the highlighter knows, such as `.py`, `.ts`, `.rs`, `.go`, `.sql`, `.css` and `.sh`, get their own page with a download link. Data and web files (`.json`, `.csv`, `.tsv`, `.html`, `.svg`, `.xml`, `.txt`, `.log`) do not. They are copied as they are, and you can link to them.

To show a source file inside a note, put this on a line of its own:

```md
![[sieve.py]]
```

The note then always shows the current version of the file. [[counting-the-work]] does this.
