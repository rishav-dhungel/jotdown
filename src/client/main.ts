const root = document.documentElement;
const base = root.dataset.base!;
const $$ = <T extends Element>(sel: string, from: ParentNode = document) => [...from.querySelectorAll<T>(sel)];

// Theme: follows the system until someone chooses.
$$<HTMLButtonElement>('[data-theme-toggle]').forEach((b) =>
  b.addEventListener('click', () => {
    const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const next = (root.dataset.theme ?? system) === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage is blocked: the choice lasts for this page.
    }
  }),
);

// Listings: a plain list, or a grid with thumbnails.
const viewButtons = $$<HTMLButtonElement>('[data-view-as]');
const showView = () => {
  for (const b of viewButtons) b.setAttribute('aria-pressed', String(b.dataset.viewAs === (root.dataset.view ?? 'list')));
};
for (const b of viewButtons) {
  b.addEventListener('click', () => {
    root.dataset.view = b.dataset.viewAs;
    showView();
    try {
      localStorage.setItem('view', b.dataset.viewAs!);
    } catch {
      // Storage is blocked: the choice lasts for this page.
    }
  });
}
showView();

// Zen mode, on wide screens with a pointer. "reading" starts by itself when the page is scrolled with
// the pointer between the two rules, and ends when the pointer leaves them. "full" is switched on and
// off by hand and lasts until the tab closes; leaving the column only lifts it for a moment.
const canZen = matchMedia('(hover: hover) and (min-width: 52.01rem)');
const main = document.querySelector('main')!;
const zenButton = document.querySelector<HTMLButtonElement>('[data-zen-toggle]')!;
let full = root.dataset.zen === 'full';
let reading = false;
let inColumn = false;
let peeking = false;
let scrolledFrom = scrollY;

const showZen = () => {
  const mode = !canZen.matches || peeking ? '' : full ? 'full' : reading ? 'reading' : '';
  if (mode) root.dataset.zen = mode;
  else delete root.dataset.zen;
  zenButton.setAttribute('aria-pressed', String(full));
};

const notice = document.createElement('p');
notice.className = 'notice';
notice.setAttribute('role', 'status');
document.body.append(notice);
let noticeTimer = 0;

const setFull = (on: boolean) => {
  if (!canZen.matches) return;
  full = on;
  reading = peeking = false;
  try {
    if (on) sessionStorage.setItem('zen', '1');
    else sessionStorage.removeItem('zen');
  } catch {
    // Storage is blocked: the choice lasts for this page.
  }
  showZen();
  clearTimeout(noticeTimer);
  notice.textContent = on ? 'Zen mode. Press Z or Esc to leave.' : '';
  noticeTimer = window.setTimeout(() => (notice.textContent = ''), 2600);
};

const leaveColumn = () => {
  reading = false;
  peeking = true;
  showZen();
};

document.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType === 'touch') return;
    const r = main.getBoundingClientRect();
    const margin = parseFloat(getComputedStyle(document.body).columnGap) / 2 || 0;
    const inCard = (e.target as Element).closest('.preview, dialog') !== null;
    // With the bar across the top, it shares its width with the column but is not part of it.
    const inBar = (e.target as Element).closest('.bar, #nav') !== null;
    const inside = inCard || (!inBar && (e.clientX >= r.left - margin && e.clientX <= r.right + margin));
    if (inside === inColumn && inside !== peeking) return;
    inColumn = inside;
    if (inside) {
      peeking = false;
      scrolledFrom = scrollY;
      showZen();
    } else leaveColumn();
  },
  { passive: true },
);
// Tabbing out of the page's own content brings back whatever is being tabbed to.
document.addEventListener('focusin', (e) => {
  const at = e.target as Element;
  if (at.matches(':focus-visible') && at.closest('.bar, #nav, .side, body > footer')) leaveColumn();
  else if (at.closest('main') && peeking && inColumn) {
    peeking = false;
    showZen();
  }
});
addEventListener(
  'scroll',
  () => {
    const atEdge = scrollY < 60 || innerHeight + scrollY >= root.scrollHeight - 2;
    if (atEdge) {
      reading = false;
      scrolledFrom = scrollY;
    } else if (inColumn && !peeking && Math.abs(scrollY - scrolledFrom) > 40) reading = true;
    showZen();
  },
  { passive: true },
);
zenButton.addEventListener('click', () => setFull(!full));
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if ((e.target as Element).closest?.('input, textarea, select, [contenteditable]')) return;
  if (e.key.toLowerCase() === 'z') setFull(!full);
  // Escape closes an open preview first.
  else if (e.key === 'Escape' && full && !document.querySelector('.preview:not([hidden])')) setFull(false);
});
canZen.addEventListener('change', showZen);
showZen();

// Search: React and the index load on first use.
const openSearch = () => import('./search').then((m) => m.open(base));
$$('[data-search]').forEach((b) => b.addEventListener('click', openSearch));
addEventListener('keydown', (e) => {
  const typing = (e.target as Element).closest?.('input, textarea, select, [contenteditable]');
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
    e.preventDefault();
    void openSearch();
  }
});

// Copy buttons.
if (navigator.clipboard) {
  for (const fig of $$<HTMLElement>('figure.code')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(fig.querySelector('code')?.textContent ?? '');
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      setTimeout(() => (button.textContent = 'Copy'), 1500);
    });
    fig.append(button);
  }
}

// Pointing at a note picks out the same note elsewhere in the group.
for (const group of $$<HTMLElement>('[data-linked]')) {
  const show = (e: Event) => {
    const note = (e.target as Element).closest<HTMLElement>('[data-note]')?.dataset.note;
    group.toggleAttribute('data-active', note !== undefined);
    for (const el of $$<HTMLElement>('[data-note]', group)) {
      el.classList.toggle('on', note !== undefined && (el.dataset.note === note || el.dataset.other === note));
    }
  };
  const clear = () => {
    group.removeAttribute('data-active');
    $$('.on', group).forEach((el) => el.classList.remove('on'));
  };
  group.addEventListener('pointerover', show);
  group.addEventListener('focusin', show);
  group.addEventListener('pointerleave', clear);
  group.addEventListener('focusout', clear);
}

// Table of contents: mark the section being read.
const toc = new Map($$<HTMLAnchorElement>('.toc a').map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
if (toc.size) {
  const headings = [...toc.keys()].map((id) => document.getElementById(id)).filter((h) => h !== null);
  let queued = false;
  const mark = () => {
    queued = false;
    // A short last section can never reach the top, so the end of the page counts as reading it.
    const atEnd = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 2;
    const current = atEnd ? headings.at(-1) : headings.findLast((h) => h.getBoundingClientRect().top < 140);
    toc.forEach((a, id) => a.classList.toggle('current', id === current?.id));
  };
  addEventListener('scroll', () => {
    if (!queued) requestAnimationFrame(mark);
    queued = true;
  }, { passive: true });
  mark();
}

// Previews: in the main column, resting on a link to another page opens a card holding that page,
// which the pointer can move into and scroll. The sidebar, right column and footer stay quiet.
if (matchMedia('(hover: hover)').matches) {
  const GAP = 14;
  const cache = new Map<string, Promise<HTMLElement | null>>();
  const card = document.createElement('div');
  card.className = 'preview';
  card.tabIndex = -1;
  card.hidden = true;
  document.body.append(card);
  let timer = 0;
  let wanted: HTMLAnchorElement | null = null;
  let pointerX = 0;

  /** Every page address ends in a slash; feeds and downloads do not. */
  const isPage = (a: HTMLAnchorElement) =>
    a.origin === location.origin &&
    a.pathname.startsWith(base) &&
    a.pathname.endsWith('/') &&
    a.pathname !== location.pathname &&
    a.closest('main') !== null &&
    // A card would cover the button someone is about to press.
    a.closest('.pager, .crumbs') === null;

  const load = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.statusText);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const main = doc.querySelector('main');
    if (!main) return null;
    const out = document.createElement('div');
    out.append(...main.childNodes);
    $$('script, .anchor, .views, .art, .pager, .crumbs', out).forEach((el) => el.remove());
    // Ids would clash with this page's own, but are still needed to find a linked section.
    $$<HTMLElement>('[id]', out).forEach((el) => {
      el.dataset.id = el.id;
      el.removeAttribute('id');
    });
    $$('a[href]', out).forEach((a) => a.setAttribute('href', new URL(a.getAttribute('href')!, url).href));
    $$('a, [tabindex]', out).forEach((el) => el.setAttribute('tabindex', '-1'));
    // The other page may need the mathematics stylesheet when this one does not.
    for (const link of $$<HTMLLinkElement>('link[rel=stylesheet]', doc)) {
      const href = link.getAttribute('href')!;
      if (!document.querySelector(`link[href="${href}"]`)) document.head.prepend(document.importNode(link));
    }
    return out;
  };

  const place = (link: HTMLAnchorElement) => {
    const r = (link.querySelector('.title') ?? link).getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = card;
    const clamp = (v: number, size: number, room: number) => Math.max(12, Math.min(v, room - size - 12));
    // Beside a link in a list, so the rest of the list stays in reach; under or over one in running text.
    const right = Math.max(r.right, pointerX) + GAP;
    const left = r.left - GAP - w;
    let x = clamp(r.left, w, innerWidth);
    let y = r.bottom + GAP + h < innerHeight || r.top < h + GAP ? r.bottom + GAP : r.top - GAP - h;
    if (!link.closest('.prose, .lede') && (right + w < innerWidth || left > 0)) {
      x = right + w < innerWidth ? right : left;
      y = clamp(r.top - 20, h, innerHeight);
    }
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    // Never taller than the space it opens into.
    card.style.maxHeight = `${Math.min(h, innerHeight - y - 12)}px`;
  };

  const show = async (link: HTMLAnchorElement) => {
    const url = link.origin + link.pathname;
    let page = cache.get(url);
    if (!page) {
      page = load(url);
      cache.set(url, page);
      page.catch(() => cache.delete(url));
    }
    const content = await page.catch(() => null);
    if (!content || wanted !== link) return;
    card.replaceChildren(content.cloneNode(true));
    card.style.maxHeight = '';
    card.hidden = false;
    place(link);
    const id = decodeURIComponent(link.hash.slice(1));
    const target = id && $$<HTMLElement>('[data-id]', card).find((el) => el.dataset.id === id);
    card.scrollTop = target ? target.offsetTop - 16 : 0;
  };
  const hide = () => {
    wanted = null;
    clearTimeout(timer);
    card.hidden = true;
  };

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const at = e.target as Element;
    if (card.contains(at)) return clearTimeout(timer);
    const link = at.closest<HTMLAnchorElement>('a[href]');
    if (link && link === wanted) return card.hidden ? undefined : clearTimeout(timer);
    clearTimeout(timer);
    if (link && isPage(link)) {
      timer = window.setTimeout(() => {
        wanted = link;
        void show(link);
      }, 250);
    } else {
      // Long enough to cross the gap between the link and the card.
      timer = window.setTimeout(hide, 250);
    }
  });
  document.addEventListener('pointermove', (e) => (pointerX = e.clientX), { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  addEventListener('scroll', hide, { passive: true });
  addEventListener('keydown', (e) => e.key === 'Escape' && hide());
}

export {};
