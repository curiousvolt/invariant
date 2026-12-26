// Search across every problem in the sheet. Open with the button, "/" or Ctrl+K.
import { TOPICS } from '../data/topics.js';
import { isWritten } from '../data/written.js';
import { isSolved } from './store.js';
import { icon } from './icons.js';
import { esc } from './math.js';

const clean = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const INDEX = TOPICS.flatMap((t) =>
  t.problems.map((p) => ({ slug: p.slug, title: p.title, topic: t.name, name: clean(p.title), all: clean(`${p.title} ${t.name}`) }))
);

export function searchProblems(query, limit = 10) {
  const q = clean(query);
  if (!q) return [];
  const words = q.split(' ');
  const score = (e) =>
    (e.name.startsWith(q) ? 8 : e.name.includes(` ${q}`) ? 6 : e.name.includes(q) ? 4 : 0) + (isWritten(e.slug) ? 5 : 0);
  return INDEX.filter((e) => words.every((w) => e.all.includes(w)))
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export function initSearch(button) {
  if (!button) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'search-dialog';
  dialog.setAttribute('aria-label', 'Search problems');
  dialog.innerHTML = `
    <div class="search-box">
      ${icon('search')}
      <input type="search" class="search-input" placeholder="Search ${INDEX.length} problems" spellcheck="false" autocomplete="off" aria-label="Search problems">
      <kbd>Esc</kbd>
    </div>
    <ul class="search-results"></ul>
    <div class="search-foot" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
      <span><kbd>Enter</kbd> open</span>
      <span><kbd>Esc</kbd> close</span>
    </div>
  `;
  document.body.appendChild(dialog);
  button.title = 'Search (press /)';
  button.innerHTML = `${icon('search')}<kbd>/</kbd>`;

  const input = dialog.querySelector('.search-input');
  const list = dialog.querySelector('.search-results');
  let results = [];
  let active = 0;

  function paint() {
    list.innerHTML = results.length
      ? results
          .map((r, i) => {
            const written = isWritten(r.slug);
            const solved = isSolved(r.slug);
            const badge = solved ? 'Solved' : written ? 'Ready' : '';
            return `
          <li><a class="search-hit${i === active ? ' is-active' : ''}${written ? '' : ' is-unwritten'}" data-i="${i}" href="#/p/${encodeURIComponent(r.slug)}">
            <span class="tick${solved ? ' is-flat' : written ? ' is-up' : ''}" aria-hidden="true"></span>
            <span class="search-title">${esc(r.title)}</span>
            ${badge ? `<span class="search-badge">${badge}</span>` : ''}
            <span class="search-topic">${esc(r.topic)}${written ? '' : ', not written yet'}</span>
          </a></li>`;
          })
          .join('')
      : input.value.trim()
        ? '<li class="search-empty">Nothing matches that.</li>'
        : '<li class="search-empty">Try “two sum”, “matrix” or “linked list”.</li>';
    list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
  }

  function open() {
    if (dialog.open) return;
    input.value = '';
    results = [];
    active = 0;
    paint();
    dialog.showModal();
    input.focus();
  }

  input.addEventListener('input', () => {
    results = searchProblems(input.value);
    active = 0;
    paint();
  });

  input.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
      e.preventDefault();
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      paint();
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      dialog.close();
      window.location.hash = `#/p/${encodeURIComponent(results[active].slug)}`;
    }
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('.search-hit')) dialog.close();
  });
  window.addEventListener('hashchange', () => dialog.open && dialog.close());
  button.addEventListener('click', open);

  document.addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return; // never open over the workspace or another dialog
    const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
      e.preventDefault();
      open();
    }
  });
}
