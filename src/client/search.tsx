import MiniSearch from 'minisearch';
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

interface Doc {
  id: string;
  title: string;
  tags: string;
  path: string;
  text: string;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A stretch of text around the first match. */
function excerpt(text: string, terms: string[]): string {
  const at = terms.length ? text.search(new RegExp(terms.map(escape).join('|'), 'i')) : 0;
  const from = Math.max(0, at - 50);
  return (from > 0 ? '…' : '') + text.slice(from, from + 150);
}

function Marked({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return text;
  const parts = text.split(new RegExp(`(${terms.map(escape).join('|')})`, 'gi'));
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}

function Search({ base, onClose }: { base: string; onClose: () => void }) {
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const q = useDeferredValue(query.trim());

  useEffect(() => {
    fetch(`${base}search.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.statusText))))
      .then(setDocs, () => setFailed(true));
  }, [base]);

  const index = useMemo(() => {
    const mini = new MiniSearch<Doc>({
      fields: ['title', 'tags', 'path', 'text'],
      searchOptions: { boost: { title: 4, tags: 2 }, prefix: true, fuzzy: 0.15, combineWith: 'AND' },
    });
    if (docs) mini.addAll(docs);
    return { mini, byId: new Map(docs?.map((d) => [d.id, d])) };
  }, [docs]);

  const results = useMemo(
    () =>
      q
        ? index.mini
            .search(q)
            .slice(0, 12)
            .map((r) => ({ doc: index.byId.get(String(r.id))!, terms: r.terms }))
        : [],
    [index, q],
  );

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      if (results.length) setActive((active + step + results.length) % results.length);
    } else if (e.key === 'Enter') {
      const hit = results[active];
      if (hit) {
        onClose();
        location.href = hit.doc.id;
      }
    }
  };

  let status = '';
  if (failed) status = 'The search index did not load. Close this and try again.';
  else if (q && !docs) status = 'Loading…';
  else if (q && !results.length) status = `Nothing matches “${q}”.`;

  return (
    <>
      <input
        type="search"
        autoFocus
        placeholder="Search notes"
        aria-label="Search notes"
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls="results"
        aria-activedescendant={results.length ? `result-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      <p role="status">{status}</p>
      <ul id="results" role="listbox" aria-label="Results" ref={list}>
        {results.map(({ doc, terms }, i) => (
          <li key={doc.id} id={`result-${i}`} role="option" aria-selected={i === active} onPointerMove={() => setActive(i)}>
            <a href={doc.id} tabIndex={-1} onClick={onClose}>
              <span className="title">
                <Marked text={doc.title} terms={terms} />
              </span>
              <span className="description">
                <Marked text={excerpt(doc.text, terms)} terms={terms} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

let dialog: HTMLDialogElement | undefined;

export function open(base: string): void {
  if (dialog?.open) return;
  dialog = document.createElement('dialog');
  dialog.className = 'search';
  dialog.setAttribute('aria-label', 'Search');
  document.body.append(dialog);
  const app = createRoot(dialog);
  const el = dialog;
  el.addEventListener('close', () => {
    app.unmount();
    el.remove();
  });
  // A click on the backdrop lands on the dialog itself.
  el.addEventListener('click', (e) => e.target === el && el.close());
  app.render(<Search base={base} onClose={() => el.close()} />);
  el.showModal();
}
