import type { Folder, Page, Site } from '../types';
import { slugify, encodePath } from '../build/paths';
import { Layout, notesUrl } from './Layout';
import { LineArt } from './LineArt';

const HOME_LIMIT = 48;

export const tagUrl = (site: Site, tag: string) => `${site.base}tags/${encodePath(slugify(tag))}/`;

const Html = ({ html }: { html: string }) => <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;

function Day({ page, lang }: { page: Page; lang: string }) {
  if (!page.date) return null;
  const label = page.date.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return <time dateTime={page.date.toISOString().slice(0, 10)}>{label}</time>;
}

const KIND = { note: '', notebook: 'notebook', code: 'source' } as const;

const count = (f: Folder): number => f.pages.length + f.folders.reduce((n, sub) => n + count(sub), 0);

/** Notes as a plain list or a grid with thumbnails. Both share this markup; the stylesheet does the rest. */
function NoteList({ site, pages, folders = [] }: { site: Site; pages: Page[]; folders?: Folder[] }) {
  if (!pages.length && !folders.length) return null;
  return (
    <div className="listing">
      <div className="views" role="group" aria-label="Show notes as">
        <button type="button" data-view-as="list" aria-label="List" title="List">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M3 5h14M3 10h14M3 15h14" />
          </svg>
        </button>
        <button type="button" data-view-as="grid" aria-label="Grid" title="Grid">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z" />
          </svg>
        </button>
      </div>
      <ol className="notes">
      {folders.map((f) => (
        <li key={f.url}>
          <a href={f.url}>
            <LineArt seed={f.slug} />
            <span className="title">{f.name}</span>
            {f.index?.description && <span className="description">{f.index.description}</span>}
          </a>
          <span className="count">
            {count(f)} {count(f) === 1 ? 'note' : 'notes'}
          </span>
        </li>
      ))}
      {pages.map((p) => (
        <li key={p.slug}>
          <a href={p.url}>
            <LineArt seed={p.slug} />
            <span className="title">
              {p.title}
              {KIND[p.kind] && <span className="kind"> {KIND[p.kind]}</span>}
            </span>
            {p.kind !== 'code' && p.description && <span className="description">{p.description}</span>}
          </a>
          <Day page={p} lang={site.config.lang} />
        </li>
      ))}
      </ol>
    </div>
  );
}

/** Previous and next buttons, on pages in a docs folder. */
function Pager({ site, url }: { site: Site; url: string }) {
  const { prev, next } = site.neighbours.get(url) ?? {};
  if (!prev && !next) return null;
  return (
    <nav className="pager" aria-label="Previous and next page">
      {prev && (
        <a className="prev" rel="prev" href={prev.url}>
          <span>Previous</span> {prev.title}
        </a>
      )}
      {next && (
        <a className="next" rel="next" href={next.url}>
          <span>Next</span> {next.title}
        </a>
      )}
    </nav>
  );
}

export function Home({ site }: { site: Site }) {
  const index = site.root.index;
  const recent = site.notes.slice(0, HOME_LIMIT);
  return (
    <Layout site={site} url={site.base} page={index} hasMath={index?.rendered.hasMath}>
      <h1 className={index ? undefined : 'sr-only'}>{index?.title ?? site.config.title}</h1>
      {index && <Html html={index.rendered.html} />}
      <section aria-label="Recent notes">
        <NoteList site={site} pages={recent} />
      </section>
      {site.notes.length > recent.length && (
        <p>
          <a href={`${site.base}map/`}>All {site.notes.length} notes</a>
        </p>
      )}
      <Pager site={site} url={site.base} />
    </Layout>
  );
}

export function Note({ site, page }: { site: Site; page: Page }) {
  const { rendered } = page;
  const back = site.backlinks.get(page) ?? [];
  const aside = (rendered.toc.length > 1 || back.length > 0) && (
    <>
      {rendered.toc.length > 1 && (
        <nav className="toc" aria-label="On this page">
          <h2>On this page</h2>
          <ul>
            {rendered.toc.map((t) => (
              <li key={t.id} data-depth={t.depth}>
                <a href={`#${t.id}`}>{t.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {back.length > 0 && (
        <nav className="linked" aria-label="Linked from">
          <h2>Linked from</h2>
          <ul>
            {back.map((p) => (
              <li key={p.slug}>
                <a className="internal" href={p.url}>
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
  return (
    <Layout
      site={site}
      url={page.url}
      title={page.title}
      description={page.description}
      page={page}
      hasMath={rendered.hasMath}
      aside={aside}
    >
      <article data-kind={page.kind}>
        <header>
          <h1>{page.title}</h1>
          <p className="meta">
            <Day page={page} lang={site.config.lang} />
            {page.kind !== 'code' && <span>{Math.max(1, Math.round(rendered.words / 220))} min read</span>}
            {page.kind !== 'note' && (
              <a href={site.base + encodePath(page.file)} download>
                Download {page.file.split('/').at(-1)}
              </a>
            )}
            {page.tags.length > 0 && (
              <span className="page-tags">
                {page.tags.map((t) => (
                  <a key={t} href={tagUrl(site, t)}>
                    #{t}
                  </a>
                ))}
              </span>
            )}
          </p>
        </header>
        <Html html={rendered.html} />
      </article>
      <Pager site={site} url={page.url} />
    </Layout>
  );
}

/** The top of the folder tree, for the "menu" nav style. */
export function NotesPage({ site }: { site: Site }) {
  const { root } = site;
  return (
    <Layout site={site} url={notesUrl(site)} title="Notes">
      <h1>Notes</h1>
      <NoteList site={site} folders={root.folders} pages={root.docs ? root.pages : [...root.pages].sort(byDate)} />
    </Layout>
  );
}

export function FolderPage({ site, folder }: { site: Site; folder: Folder }) {
  const { index } = folder;
  const sidebar = site.config.nav !== 'menu';
  // Docs are read in order; other folders show the newest first.
  const pages = folder.docs ? folder.pages : [...folder.pages].sort(byDate);
  return (
    <Layout
      site={site}
      url={folder.url}
      title={folder.name}
      description={index?.description}
      page={index}
      hasMath={index?.rendered.hasMath}
    >
      <h1>{folder.name}</h1>
      {index && <Html html={index.rendered.html} />}
      {sidebar && folder.folders.length > 0 && (
        <ul className="folders">
          {folder.folders.map((f) => (
            <li key={f.slug}>
              <a href={f.url}>{f.name}/</a>
            </li>
          ))}
        </ul>
      )}
      <NoteList site={site} pages={pages} folders={sidebar ? [] : folder.folders} />
      <Pager site={site} url={folder.url} />
    </Layout>
  );
}

export const byDate = (a: Page, b: Page) => +(b.date ?? 0) - +(a.date ?? 0) || a.title.localeCompare(b.title);

export function Tags({ site }: { site: Site }) {
  const tags = [...site.tags].sort(([a], [b]) => a.localeCompare(b));
  return (
    <Layout site={site} url={`${site.base}tags/`} title="Tags">
      <h1>Tags</h1>
      {tags.length ? (
        <ul className="tags">
          {tags.map(([tag, pages]) => (
            <li key={tag}>
              <a href={tagUrl(site, tag)}>{tag}</a> <span>{pages.length}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>No tags yet. Add a “tags” line to a note’s front matter and it will show up here.</p>
      )}
    </Layout>
  );
}

export function TagPage({ site, tag, pages }: { site: Site; tag: string; pages: Page[] }) {
  return (
    <Layout site={site} url={tagUrl(site, tag)} title={`#${tag}`}>
      <h1>#{tag}</h1>
      <NoteList site={site} pages={pages} />
    </Layout>
  );
}

/** Every note on one line, with an arc for each link between two of them. */
export function MapPage({ site }: { site: Site }) {
  const ROW = 36;
  const row = new Map(site.notes.map((p, i) => [p, i]));
  const arcs = new Map<string, [Page, Page]>();
  for (const from of site.notes) {
    for (const to of from.links) {
      if (row.has(to)) arcs.set([row.get(from)!, row.get(to)!].sort((a, b) => a - b).join('-'), [from, to]);
    }
  }
  // Only as wide as the longest arc needs.
  const spans = [...arcs.values()].map(([a, b]) => (Math.abs(row.get(a)! - row.get(b)!) * ROW) / 2);
  const W = Math.min(260, Math.max(0, ...spans) + 2);
  return (
    <Layout site={site} url={`${site.base}map/`} title="Map">
      <h1>Map</h1>
      <p className="lede">Every note, newest first. An arc joins two notes when one links to the other.</p>
      <div className="map" data-linked>
        <svg viewBox={`0 0 ${W} ${site.notes.length * ROW}`} width={W} height={site.notes.length * ROW} preserveAspectRatio="none" aria-hidden="true">
          {[...arcs.values()].map(([a, b]) => {
            const [y1, y2] = [row.get(a)!, row.get(b)!].sort((p, q) => p - q).map((i) => (i + 0.5) * ROW) as [number, number];
            const ry = (y2 - y1) / 2;
            const rx = Math.min(ry, W - 2);
            return (
              <path
                key={`${a.slug} ${b.slug}`}
                data-note={a.slug}
                data-other={b.slug}
                d={`M${W} ${y1}A${rx} ${ry} 0 0 0 ${W} ${y2}`}
              />
            );
          })}
        </svg>
        <ol>
          {site.notes.map((p) => (
            <li key={p.slug} data-note={p.slug}>
              <a href={p.url}>{p.title}</a>
            </li>
          ))}
        </ol>
      </div>
    </Layout>
  );
}

export function NotFound({ site }: { site: Site }) {
  return (
    <Layout site={site} url={`${site.base}404.html`} title="Page not found">
      <h1>Page not found</h1>
      <p className="lede">
        There is no note at this address. It may have been renamed. Try searching, or start from{' '}
        <a href={site.base}>the front page</a>.
      </p>
    </Layout>
  );
}
