import type { ReactNode } from 'react';
import type { Folder, Page, Site } from '../types';

// Runs before the first paint, so a saved theme, listing style or zen mode never flashes the default.
const SAVED = `try{for(var k of['theme','view']){var v=localStorage.getItem(k);if(v)document.documentElement.dataset[k]=v}if(sessionStorage.getItem('zen'))document.documentElement.dataset.zen='full'}catch(e){}`;

function contains(folder: Folder, url: string): boolean {
  return folder.url === url || folder.pages.some((p) => p.url === url) || folder.folders.some((f) => contains(f, url));
}

function Tree({ folder, url }: { folder: Folder; url: string }) {
  const current = (u: string) => (u === url ? ('page' as const) : undefined);
  return (
    <ul>
      {folder.entries.map((e) =>
        'entries' in e ? (
          <li key={e.url}>
            <details open={contains(e, url)}>
              {/* The name opens the folder's page; the mark beside it only unfolds the list. */}
              <summary>
                <a href={e.url} aria-current={current(e.url)}>
                  {e.name}
                </a>
              </summary>
              <Tree folder={e} url={url} />
            </details>
          </li>
        ) : (
          <li key={e.url}>
            <a href={e.url} aria-current={current(e.url)}>
              {e.title}
            </a>
          </li>
        ),
      )}
    </ul>
  );
}

/** The page that lists everything, for the "menu" nav style. Not "notes/", which is a likely folder name. */
export const notesUrl = (site: Site) => `${site.base}all/`;

/** The folders above a page, outermost first. */
function above(folder: Folder, url: string): Folder[] {
  const next = folder.folders.find((f) => f.url !== url && contains(f, url));
  return next ? [next, ...above(next, url)] : [];
}

/** The way back up, which the sidebar would otherwise show. */
function Crumbs({ site, url }: { site: Site; url: string }) {
  if (url === site.base || !contains(site.root, url)) return null;
  return (
    <nav className="crumbs" aria-label="Folders above this page">
      <a href={notesUrl(site)}>Notes</a>
      {above(site.root, url).map((f) => (
        <a key={f.url} href={f.url}>
          {f.name}
        </a>
      ))}
    </nav>
  );
}

/** A moon in light mode and a sun in dark; the stylesheet shows one of them. */
function ThemeIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path className="moon" d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5Z" />
      <g className="sun">
        <circle cx="10" cy="10" r="3.4" />
        <path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" />
      </g>
    </svg>
  );
}

const REPO = 'https://github.com/rishav-dhungel/jotdown';

/** Paths in the settings are relative to the site, which may itself live under a path. */
const footerHref = (href: string, base: string) =>
  /^([a-z][a-z\d+.-]*:|\/\/|#)/i.test(href) ? href : base + href.replace(/^\/+/, '');

/** The site's own links, then the owner's line from the settings. */
function Footer({ site, url }: { site: Site; url: string }) {
  const { base, config } = site;
  const text = config.footer?.text;
  const links = Object.entries(config.footer?.links ?? {});
  return (
    <footer>
      <div>
        {['Map', 'Tags'].map((name) => {
          const href = `${base}${name.toLowerCase()}/`;
          return (
            <a key={name} href={href} aria-current={href === url ? 'page' : undefined}>
              {name}
            </a>
          );
        })}
        <a href={`${base}rss.xml`}>RSS</a>
        <a href={REPO}>GitHub</a>
      </div>
      {(text || links.length > 0) && (
        <div>
          {text && <span>{text}</span>}
          {links.map(([label, href]) => (
            <a key={label} href={footerHref(href, base)}>
              {label}
            </a>
          ))}
        </div>
      )}
    </footer>
  );
}

interface Props {
  site: Site;
  url: string;
  title?: string;
  description?: string;
  page?: Page;
  hasMath?: boolean;
  aside?: ReactNode;
  children: ReactNode;
}

export function Layout({ site, url, title, description, page, hasMath, aside, children }: Props) {
  const { config, base, assets } = site;
  const full = title ? `${title} · ${config.title}` : config.title;
  const sidebar = config.nav !== 'menu';
  const inNotes = url === notesUrl(site) ? 'page' : url !== base && contains(site.root, url) ? 'true' : undefined;
  const about = description || config.description;
  return (
    <html lang={config.lang} data-base={base} data-nav={sidebar ? undefined : config.nav}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{full}</title>
        <meta name="description" content={about} />
        {config.author && <meta name="author" content={config.author} />}
        <meta property="og:title" content={title ?? config.title} />
        <meta property="og:description" content={about} />
        <meta property="og:type" content={page && !page.isIndex ? 'article' : 'website'} />
        <link rel="canonical" href={new URL(url, config.url).href} />
        <link rel="icon" href={`${base}favicon.svg`} type="image/svg+xml" />
        <link rel="alternate" type="application/rss+xml" title={config.title} href={`${base}rss.xml`} />
        <script dangerouslySetInnerHTML={{ __html: SAVED }} />
        <style dangerouslySetInnerHTML={{ __html: site.colours }} />
        {hasMath && <link rel="stylesheet" href={assets.mathCss} />}
        <link rel="stylesheet" href={assets.css} />
        <script type="module" src={assets.js} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="bar">
          <a className="name" href={base}>
            {config.title}
          </a>
          {!sidebar && (
            <a className="all" href={notesUrl(site)} aria-current={inNotes}>
              Notes
            </a>
          )}
          <button type="button" className="find" data-search aria-keyshortcuts="/ Control+K">
            Search <kbd aria-hidden="true">/</kbd>
          </button>
          <button type="button" className="theme" data-theme-toggle aria-label="Switch between light and dark" title="Light or dark">
            <ThemeIcon />
          </button>
          <button type="button" className="zen" data-zen-toggle aria-pressed="false" aria-label="Zen mode" aria-keyshortcuts="Z" title="Zen mode (Z)">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4M7.5 8.5h5M7.5 11.5h5" />
            </svg>
          </button>
          {sidebar && (
            <button type="button" className="menu" popoverTarget="nav">
              Menu
            </button>
          )}
        </header>
        {sidebar && (
          <nav id="nav" popover="auto" aria-label="Notes">
            <Tree folder={site.root} url={url} />
          </nav>
        )}
        <main id="main">
          {!sidebar && <Crumbs site={site} url={url} />}
          {children}
        </main>
        {aside && <aside className="side">{aside}</aside>}
        <Footer site={site} url={url} />
      </body>
    </html>
  );
}
