---
title: Writing a note
date: 2026-12-23
order: 2
tags: [guide, markdown]
description: Everything a Markdown file can hold, with the source for each.
---

Put a Markdown file anywhere in `content/`. It becomes a page, its folder becomes a section of the sidebar, and the page appears on the front page and in search.

```md title="content/garden/first-note.md"
---
title: First note
date: 2026-12-23
tags: [garden]
---

The text starts here.
```

The part between the `---` lines is called front matter. All of it is optional:

| Field | What it does | If you leave it out |
| --- | --- | --- |
| `title` | names the page | the first `# heading`, then the file name |
| `date` | sets its place in lists, as `2026-12-23` | the date of its last commit |
| `tags` | groups it with other notes | no tags |
| `description` | the line under its title in lists | the first paragraph |
| `aliases` | other names it can be linked by | none |
| `draft` | `true` keeps it out of the site | it is published |

## Links

Link to a note by its file name, title or alias: [[publishing]], or [[publishing|with other words]], or to one section, [[publishing#Check it first]]. Ordinary relative links work too, such as [the notebook](../examples/prime-gaps.ipynb). Point at any of them for a preview.

```md
[[publishing]]
[[publishing|with other words]]
[[publishing#Check it first]]
[the notebook](../examples/prime-gaps.ipynb)
```

A link to something you have not written yet, like [[a note for later]], is shown with a dotted line and reported when the site is built.

## Code

Name the language after the fence. A title and highlighted lines are optional.

````md
```ts title="mean.ts" {2}
export function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}
```
````

```ts title="mean.ts" {2}
export function mean(values: number[]): number {
  return values.reduce((a, b) => a + b, 0) / values.length;
}
```

Source files in `content/` get pages of their own. To show one inside a note, embed it with `![[sieve.py]]` on its own line, as [[counting-the-work]] does.

## Mathematics

Inline with single dollars, $e^{i\pi} + 1 = 0$, or on its own with double:

$$
\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

## Callouts

> [!tip] A title, if you want one
> Any text, list or code can go inside.

> [!warning]
> Warnings have a colour of their own.

> [!note]- Folded until opened
> Add `-` after the type to fold a callout, or `+` to let it fold but start open.

```md
> [!tip] A title, if you want one
> Any text, list or code can go inside.
```

## Everything else

Tables, task lists, footnotes[^1] and ==highlights== work as they do on GitHub and in Obsidian.

| Extension | Becomes |
| --- | --- |
| `.md` | a note |
| `.ipynb` | a notebook, with its saved outputs |
| `.py`, `.ts`, `.rs` and so on | a highlighted source page |
| anything else | a file you can link to or embed |

- [x] Write something
- [ ] Link it to something else

## Images

Keep an image next to the note and embed it in either style. A number sets the width in pixels:

```md
![A floor plan](plan.png)
![[plan.png]]
![[plan.png|300]]
```

Use the first style when you can: its description is read aloud to people who cannot see the picture.

[^1]: Like this one.
