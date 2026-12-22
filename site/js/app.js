import { TOPICS, getTopic, findProblemInSheet } from '../data/topics.js';
import { WRITTEN, isWritten } from '../data/written.js';
import { icon } from './icons.js';
import { esc, renderMath } from './math.js';
import { getTheme, getSavedTheme, toggleTheme, isSolved, toggleSolved, countSolved, getLast } from './store.js';
import { initSearch } from './search.js';
import { mountHero } from './hero.js';
import { renderProblemPage } from './problem.js';
import { createSortingRace } from './race.js';

const shellEl = document.getElementById('shell');
const appEl = document.getElementById('app');
const navEl = document.getElementById('topbar-nav');
const themeBtn = document.getElementById('theme-toggle');
const themeIconEl = document.getElementById('theme-icon');
const themeLabelEl = document.getElementById('theme-label');

let activeCleanup = null;
let routeToken = 0;
let resumeRequested = false;

// Remember where the reader was on each history entry, so Back and Forward return there.
const scrollMemory = new Map();
let currentEntry = null;
let traversing = false;
let pendingRestore = null;

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

function jumpTo(y) {
  // Route changes are instant even though the page uses smooth scrolling.
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo(0, y);
  root.style.scrollBehavior = prev;
}

function settleRoute(isInitial = false) {
  if (pendingRestore !== null) {
    jumpTo(pendingRestore);
    pendingRestore = null;
  }
  // Move focus to the new page so screen readers announce the route change.
  if (!isInitial && appEl) appEl.focus({ preventScroll: true });
}

function syncThemeUI(theme) {
  const isDark = theme === 'dark';
  if (themeIconEl) {
    themeIconEl.innerHTML = icon(isDark ? 'sun' : 'moon');
  }
  if (themeLabelEl) {
    themeLabelEl.textContent = isDark ? 'Light' : 'Dark';
  }
  if (themeBtn) {
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
}

function initTheme() {
  // Do not save the theme on load: until the visitor picks one, keep following the system.
  const initial = getTheme();
  document.documentElement.dataset.theme = initial;
  syncThemeUI(initial);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = toggleTheme();
      syncThemeUI(next);
    });
  }

  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
      if (getSavedTheme()) return;
      const next = event.matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      syncThemeUI(next);
    });
  } catch {
    // Older browsers without matchMedia listeners keep the theme they loaded with.
  }
}

function setBreadcrumb(items) {
  if (!navEl) return;
  if (!items || items.length === 0) {
    navEl.innerHTML = '';
    return;
  }
  navEl.innerHTML = items
    .map((item, idx) => {
      const sep = idx > 0 ? '<span class="crumb-sep" aria-hidden="true">/</span>' : '';
      if (item.href) {
        return `${sep}<a class="crumb-link" href="${esc(item.href)}">${esc(item.label)}</a>`;
      }
      return `${sep}<span class="crumb-current" aria-current="page">${esc(item.label)}</span>`;
    })
    .join('');
}

function shortStory(story) {
  const text = String(story || '').trim();
  const match = text.match(/^[^.!?]+[.!?]/);
  return match ? match[0] : text;
}

function renderHomePage() {
  document.title = 'Invariant · from idea to code';
  setBreadcrumb([]);

  const allSlugs = TOPICS.flatMap((t) => t.problems.map((p) => p.slug));
  const totalSolved = countSolved(allSlugs);

  const last = getLast();
  const lastDetail = last
    ? [last.approachName, last.total > 1 ? `step ${last.step + 1} of ${last.total}` : ''].filter(Boolean).join(' · ')
    : '';
  const continueHtml =
    last && isWritten(last.slug)
      ? `
      <a class="continue-card" href="#/p/${encodeURIComponent(last.slug)}">
        <span class="continue-icon">${icon('play')}</span>
        <span class="continue-text">
          <span class="continue-label">Continue where you left off</span>
          <span class="continue-title">${esc(last.title)}</span>
          ${lastDetail ? `<span class="continue-detail">${esc(lastDetail)}</span>` : ''}
        </span>
        <span class="continue-go">${icon('arrowRight')}</span>
      </a>`
      : '';

  const topics = TOPICS.map((t, i) => {
    const slugs = t.problems.map((p) => p.slug);
    return {
      ...t,
      num: String(i + 1).padStart(2, '0'),
      done: countSolved(slugs),
      ready: slugs.filter((s) => isWritten(s)).length,
      first: slugs.find((s) => isWritten(s) && !isSolved(s))
    };
  });
  const open = topics.filter((t) => t.ready > 0);
  const later = topics.filter((t) => t.ready === 0);
  const start = open.find((t) => t.first)?.first;

  appEl.innerHTML = `
    <div class="page-enter">
      <section class="home-hero">
        <div class="home-intro">
          <p class="eyebrow">A working notebook for algorithms</p>
          <h1>From paper intuition to working code</h1>
          <p class="home-lead">
            An invariant is the quiet fact a loop keeps unbroken on every step. Watch each idea move by hand, climb one question at a time from plain English to pseudocode, and follow every line in lockstep with C++.
          </p>
          <div class="home-cta">
            ${start && !continueHtml ? `<a class="pill pill-primary" href="#/p/${encodeURIComponent(start)}"><span>Start the first lesson</span>${icon('arrowRight')}</a>` : ''}
            <button type="button" class="pill" data-to-contents>Browse topics</button>
          </div>
          <dl class="home-meta">
            <div><dt>solved</dt><dd>${totalSolved}<small> / ${allSlugs.length}</small></dd></div>
            <div><dt>lessons ready</dt><dd class="is-ready">${WRITTEN.size}</dd></div>
            <div><dt>topics</dt><dd>${TOPICS.length}</dd></div>
          </dl>
        </div>
        <div class="home-demo" id="hero-demo"></div>
      </section>

      ${continueHtml}

      <section class="toc-section" id="contents" aria-labelledby="open-title">
        <div class="sec-head">
          <h2 id="open-title">Ready to learn</h2>
          <p class="sec-meta">Topics with interactive lessons.</p>
        </div>
        <ul class="topic-cards">
          ${open.map((t) => `
            <li>
              <a class="topic-card" href="#/topic/${esc(t.id)}">
                <span class="topic-card-top">
                  <span class="toc-num">${t.num}</span>
                  <span class="toc-ready">${icon('play')}${t.ready} ${t.ready === 1 ? 'lesson' : 'lessons'}</span>
                </span>
                <span class="toc-name">${esc(t.name)}</span>
                <span class="toc-story">${renderMath(shortStory(t.story))}</span>
                <span class="topic-card-foot">
                  <span class="progress-bar"><span class="progress-fill" style="width:${Math.round((t.done / t.count) * 100)}%"></span></span>
                  <span class="toc-meta">${t.done} / ${t.count} solved</span>
                </span>
              </a>
            </li>`).join('')}
        </ul>

        <div class="sec-head is-later">
          <h2>On the way</h2>
          <p class="sec-meta">Problem lists you can track now. Lessons are still being written.</p>
        </div>
        <ul class="toc-list">
          ${later.map((t) => `
            <li class="toc-item">
              <a class="toc-row" href="#/topic/${esc(t.id)}" title="${esc(shortStory(t.story).replace(/\$/g, ''))}">
                <span class="toc-num">${t.num}</span>
                <span class="toc-name">${esc(t.name)}</span>
                <span class="toc-meta">${t.done} / ${t.count}</span>
              </a>
            </li>`).join('')}
        </ul>
      </section>
    </div>
  `;

  appEl.querySelector('[data-to-contents]').addEventListener('click', () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    appEl.querySelector('#contents').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });

  appEl.querySelector('.continue-card')?.addEventListener('click', () => {
    resumeRequested = true;
  });

  const destroyHero = mountHero(appEl.querySelector('#hero-demo'));
  return function cleanup() {
    destroyHero();
  };
}

function formatFactorialLatex(n) {
  if (n <= 20) {
    let f = 1n;
    for (let k = 2n; k <= BigInt(n); k++) f *= k;
    return f.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  }
  let log10Sum = 0;
  for (let k = 2; k <= n; k++) {
    log10Sum += Math.log10(k);
  }
  const exp = Math.floor(log10Sum);
  const mantissa = Math.pow(10, log10Sum - exp).toFixed(2);
  return `\\approx ${mantissa} \\times 10^{${exp}}`;
}

function minComparisons(n) {
  let sum = 0;
  for (let k = 2; k <= n; k++) {
    sum += Math.log2(k);
  }
  return Math.ceil(sum - 1e-12);
}

function mountWallCard(container) {
  container.innerHTML = `
    <div class="info-card wall-card">
      <div class="card-head">
        <span class="card-icon">${icon('shield')}</span>
        <h3 class="card-title">The wall no sort can break</h3>
      </div>
      <p class="card-body">
        ${renderMath(
          '$n$ distinct items can be arranged in $n!$ possible orders. Every comparison only answers yes or no, cutting the remaining possibilities at most in half. So any comparison-based sort needs at least $\\lceil \\log_2 n! \\rceil$ comparisons in the worst case: a floor that grows like $n \\log n$.'
        )}
      </p>
      <div class="wall-control">
        <label class="wall-label" for="wall-n-slider">
          <span>Number of items ($n$)</span>
          <strong class="wall-n-val" data-wall="n">10</strong>
        </label>
        <input id="wall-n-slider" class="wall-slider" type="range" min="2" max="100" value="10" step="1">
      </div>
      <div class="wall-stats">
        <div class="wall-stat">
          <span class="wall-stat-label">${renderMath('Possible orders ($n!$)')}</span>
          <span class="wall-stat-val" data-wall="fact"></span>
        </div>
        <div class="wall-stat">
          <span class="wall-stat-label">${renderMath('Minimum comparisons ($\\lceil \\log_2 n! \\rceil$)')}</span>
          <span class="wall-stat-val" data-wall="bound"></span>
        </div>
        <div class="wall-stat">
          <span class="wall-stat-label">${renderMath('For comparison: $n \\log_2 n$')}</span>
          <span class="wall-stat-val" data-wall="nlogn"></span>
        </div>
      </div>
    </div>
  `;

  const labelSpan = container.querySelector('.wall-label span');
  if (labelSpan) labelSpan.innerHTML = renderMath('Number of items ($n$)');

  const slider = container.querySelector('#wall-n-slider');
  const nEl = container.querySelector('[data-wall="n"]');
  const factEl = container.querySelector('[data-wall="fact"]');
  const boundEl = container.querySelector('[data-wall="bound"]');
  const nlognEl = container.querySelector('[data-wall="nlogn"]');

  function update(n) {
    nEl.textContent = String(n);
    factEl.innerHTML = renderMath(`$${formatFactorialLatex(n)}$`);
    boundEl.textContent = minComparisons(n).toLocaleString();
    nlognEl.textContent = Math.round(n * Math.log2(n)).toLocaleString();
  }

  slider.addEventListener('input', () => {
    update(Number(slider.value));
  });

  update(Number(slider.value));
}

// the sheet writes both "FAQs (Medium)" and "FAQs(Medium)"
const groupName = (name) => (name || '').replace(/(\S)\(/g, '$1 (');

function groupProblems(problems) {
  const groups = [];
  const byName = new Map();
  problems.forEach((p, globalIdx) => {
    const gName = groupName(p.group) || 'Problems';
    if (!byName.has(gName)) {
      const entry = { name: gName, items: [] };
      byName.set(gName, entry);
      groups.push(entry);
    }
    byName.get(gName).items.push({ ...p, globalIdx });
  });
  return groups;
}

function renderTopicPage(topicId) {
  const topic = getTopic(topicId);
  if (!topic) {
    renderNotFound('Topic not found', 'That topic link does not match any topic in the contents.');
    return null;
  }

  document.title = `${topic.name} · Invariant`;
  setBreadcrumb([
    { label: 'Contents', href: '#/' },
    { label: topic.name }
  ]);

  const problems = Array.isArray(topic.problems) ? topic.problems : [];
  const solved = countSolved(problems.map((p) => p.slug));
  const readyCount = problems.filter((p) => isWritten(p.slug)).length;
  const total = problems.length;
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  const isSorting = topic.id === 'sorting';
  const groups = groupProblems(problems);
  const startProblem = problems.find((p) => isWritten(p.slug) && !isSolved(p.slug));

  appEl.innerHTML = `
    <div class="page-enter">
      <header class="topic-header">
        <a class="topic-back" href="#/">${icon('arrowLeft')}<span>All topics</span></a>
        <h1>${esc(topic.name)}</h1>
        <p class="topic-story">${renderMath(topic.story || '')}</p>
        <div class="topic-progress">
          <div class="topic-progress-head">
            <span>${solved} / ${total} solved</span>
            <span class="${readyCount > 0 ? 'topic-progress-ready' : ''}">${
              readyCount > 0 ? `${readyCount} lesson${readyCount === 1 ? '' : 's'} ready` : 'Lessons not written yet'
            }</span>
          </div>
          <div class="progress-bar" role="progressbar" aria-label="Topic progress" aria-valuenow="${solved}" aria-valuemin="0" aria-valuemax="${total}">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        ${startProblem ? `<div class="action-row"><a class="pill pill-primary topic-start" href="#/p/${encodeURIComponent(startProblem.slug)}"><span>${solved ? 'Continue' : 'Start'}: ${esc(startProblem.title)}</span>${icon('arrowRight')}</a></div>` : ''}
      </header>

      ${groups
        .map((g) => {
          const showHead = groups.length > 1 || g.name !== 'Problems';
          return `
        <section class="topic-group${showHead ? ' has-head' : ''}" aria-label="${esc(g.name)}">
          ${
            showHead
              ? `<div class="group-head"><h2 class="group-heading">${esc(g.name)}</h2><span class="group-count">${g.items.length}</span></div>`
              : ''
          }
          <ol class="problem-list">
            ${g.items
              .map((p) => {
                const done = isSolved(p.slug);
                const written = isWritten(p.slug);
                const num = String(p.globalIdx + 1).padStart(2, '0');
                const statusHtml = done
                  ? `<span class="problem-status is-solved">${icon('check')}<span>${written ? 'Solved' : 'Solved · practice'}</span></span>`
                  : written
                    ? `<span class="problem-status is-ready" role="img" aria-label="Lesson ready" title="Lesson ready">${icon('play')}</span>`
                    : `<span class="problem-status is-unwritten"><span>Not written</span></span>`;
                return `
                  <li>
                    <a class="problem-row${done ? ' is-solved' : ''}${written ? ' is-ready' : ' is-unwritten'}" href="#/p/${encodeURIComponent(p.slug)}">
                      <span class="problem-index">${num}</span>
                      <span class="problem-info">
                        <span class="problem-title">${esc(p.title)}</span>
                        ${p.tagline ? `<span class="problem-tagline">${renderMath(p.tagline)}</span>` : ''}
                      </span>
                      ${statusHtml}
                    </a>
                  </li>
                `;
              })
              .join('')}
          </ol>
        </section>
      `;
        })
        .join('')}

      ${
        isSorting
          ? `
        <section class="section further" aria-labelledby="further-title">
          <h2 class="group-heading" id="further-title">Go further</h2>
          <div class="further-grid">
            <button type="button" class="further-box" data-further="sec-race" aria-expanded="false" aria-controls="sec-race">
              <span class="further-icon">${icon('flag')}</span>
              <span class="further-name">The great sorting race</span>
              <span class="further-note">All seven sorts, side by side on the same numbers.</span>
            </button>
            <button type="button" class="further-box" data-further="sec-wall" aria-expanded="false" aria-controls="sec-wall">
              <span class="further-icon">${icon('shield')}</span>
              <span class="further-name">The wall no sort can break</span>
              <span class="further-note">Why comparing can only be so fast.</span>
            </button>
          </div>
          <div class="further-panel" id="sec-race" hidden></div>
          <div class="further-panel" id="sec-wall" hidden></div>
        </section>
      `
          : ''
      }
    </div>
  `;

  let destroyRace = null;
  if (isSorting) {
    const raceEl = appEl.querySelector('#sec-race');
    const wallEl = appEl.querySelector('#sec-wall');
    const writtenSorting = problems.filter((p) => isWritten(p.slug));
    if (raceEl) destroyRace = createSortingRace(raceEl, writtenSorting);
    if (wallEl) mountWallCard(wallEl);

    const boxes = Array.from(appEl.querySelectorAll('[data-further]'));
    boxes.forEach((box) => {
      box.addEventListener('click', () => {
        const open = box.getAttribute('aria-expanded') !== 'true';
        boxes.forEach((other) => {
          const show = open && other === box;
          other.setAttribute('aria-expanded', String(show));
          appEl.querySelector('#' + other.dataset.further).hidden = !show;
        });
      });
    });
  }

  return function cleanup() {
    if (typeof destroyRace === 'function') {
      destroyRace();
      destroyRace = null;
    }
  };
}

function renderNotWrittenPage(item, topic) {
  document.title = `${item.title} · Invariant`;
  setBreadcrumb(
    topic
      ? [
          { label: 'Contents', href: '#/' },
          { label: topic.name, href: `#/topic/${topic.id}` },
          { label: item.title }
        ]
      : [{ label: 'Contents', href: '#/' }, { label: item.title }]
  );

  const problems = topic && Array.isArray(topic.problems) ? topic.problems : [];
  const currentPos = problems.findIndex((p) => p.slug === item.slug);
  const prevProb = currentPos > 0 ? problems[currentPos - 1] : null;
  const nextProb = currentPos >= 0 && currentPos < problems.length - 1 ? problems[currentPos + 1] : null;

  const practiceUrl = `https://takeuforward.org/practice/dsa/${item.slug}`;
  const blogUrl = item.blog ? `https://takeuforward.org${item.blog}` : null;
  const solvedInitial = isSolved(item.slug);

  appEl.innerHTML = `
    <article class="page-enter">
      <header class="problem-header">
        ${
          topic
            ? `<a class="topic-back" href="#/topic/${esc(topic.id)}">${icon('arrowLeft')}<span>${esc(topic.name)}</span></a>`
            : ''
        }
        ${item.group ? `<p class="eyebrow">${esc(groupName(item.group))}</p>` : ''}
        <h1>${esc(item.title)}</h1>
      </header>

      <div class="info-card not-written-card">
        <div class="card-head">
          <span class="card-icon">${icon('info')}</span>
          <h2 class="card-title">Interactive lesson not written yet</h2>
        </div>
        <p class="card-body">
          This visual walkthrough is on the roadmap. In the meantime, you can practice the problem directly on takeUforward and track your progress right here.
        </p>
        <div class="action-row">
          <a class="pill pill-primary" href="${esc(practiceUrl)}" target="_blank" rel="noopener">
            <span>Practice on takeUforward</span>${icon('arrowUpRight')}
          </a>
          ${
            blogUrl
              ? `<a class="pill" href="${esc(blogUrl)}" target="_blank" rel="noopener">${icon('book')}<span>Read takeUforward article</span>${icon('arrowUpRight')}</a>`
              : ''
          }
          <button type="button" data-action="toggle-solved" aria-pressed="${solvedInitial}">
            ${icon('check')}<span>${solvedInitial ? 'Solved' : 'Mark solved'}</span>
          </button>
        </div>
      </div>

      <nav class="problem-nav" aria-label="Previous and next problems">
        ${
          prevProb
            ? `<a class="problem-nav-link is-prev" href="#/p/${encodeURIComponent(prevProb.slug)}"><span class="problem-nav-dir">&larr; Previous</span><span class="problem-nav-title">${esc(prevProb.title)}</span></a>`
            : '<span></span>'
        }
        ${
          nextProb
            ? `<a class="problem-nav-link is-next" href="#/p/${encodeURIComponent(nextProb.slug)}"><span class="problem-nav-dir">Next &rarr;</span><span class="problem-nav-title">${esc(nextProb.title)}</span></a>`
            : '<span></span>'
        }
      </nav>
    </article>
  `;

  const solvedBtn = appEl.querySelector('[data-action="toggle-solved"]');
  if (solvedBtn) {
    solvedBtn.addEventListener('click', () => {
      const nextSolved = toggleSolved(item.slug);
      solvedBtn.setAttribute('aria-pressed', String(nextSolved));
      solvedBtn.innerHTML = `${icon('check')}<span>${nextSolved ? 'Solved' : 'Mark solved'}</span>`;
    });
  }

  return () => {};
}

function renderNotFound(title = 'Page not found', message = 'We could not find that problem or topic.') {
  document.title = `${title} · Invariant`;
  setBreadcrumb([{ label: 'Contents', href: '#/' }]);
  appEl.innerHTML = `
    <section class="empty-state page-enter">
      <p class="eyebrow">404</p>
      <h1>${esc(title)}</h1>
      <p>${esc(message)}</p>
      <div class="action-row">
        <a class="pill pill-primary" href="#/">${icon('arrowLeft')}<span>Back to contents</span></a>
      </div>
    </section>
  `;
}

async function handleRoute() {
  const token = ++routeToken;
  const traversal = traversing;
  traversing = false;

  if (currentEntry) scrollMemory.set(currentEntry, window.scrollY);
  if (traversal) {
    currentEntry = window.history.state.entry;
    pendingRestore = scrollMemory.get(currentEntry) ?? 0;
  } else {
    pendingRestore = null;
    jumpTo(0);
    currentEntry = Date.now();
    window.history.replaceState({ entry: currentEntry }, '');
  }

  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch {
      // Ignore cleanup errors
    }
    activeCleanup = null;
  }

  const rawHash = window.location.hash || '';
  const path = rawHash.replace(/^#/, '') || '/';

  if (path === '/' || path === '') {
    shellEl?.classList.remove('is-wide');
    activeCleanup = renderHomePage();
    return;
  }

  const topicMatch = path.match(/^\/topic\/([a-z0-9-]+)\/?$/i);
  if (topicMatch) {
    shellEl?.classList.remove('is-wide');
    activeCleanup = renderTopicPage(topicMatch[1].toLowerCase());
    return;
  }

  const probMatch = path.match(/^\/p\/(.+?)\/?$/i);
  if (probMatch) {
    let slug = probMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // keep raw
    }

    const sheetMatch = findProblemInSheet(slug);

    if (isWritten(slug)) {
      shellEl?.classList.add('is-wide');
      appEl.innerHTML = '<div class="empty-state">Loading problem…</div>';
      try {
        const mod = await import(`../data/problems/${slug}.js`);
        if (token !== routeToken) return;
        const problem = mod && mod.default;
        if (!problem) {
          shellEl?.classList.remove('is-wide');
          renderNotFound('Problem not found', `No problem data was found for "${slug}".`);
          return;
        }
        const topic = getTopic(problem.topic) || (sheetMatch ? sheetMatch.topic : null);
        document.title = `${problem.title} · Invariant`;
        setBreadcrumb(
          topic
            ? [
                { label: 'Contents', href: '#/' },
                { label: topic.name, href: `#/topic/${topic.id}` },
                { label: problem.title }
              ]
            : [{ label: 'Contents', href: '#/' }, { label: problem.title }]
        );
        activeCleanup = renderProblemPage(appEl, problem, topic, { resume: resumeRequested });
        resumeRequested = false;
      } catch {
        if (token !== routeToken) return;
        shellEl?.classList.remove('is-wide');
        if (sheetMatch) {
          activeCleanup = renderNotWrittenPage(sheetMatch.item, sheetMatch.topic);
        } else {
          renderNotFound('Problem not found', `Could not load problem "${slug}".`);
        }
      }
      return;
    }

    shellEl?.classList.remove('is-wide');
    if (sheetMatch) {
      activeCleanup = renderNotWrittenPage(sheetMatch.item, sheetMatch.topic);
    } else {
      renderNotFound('Problem not found', `Could not find problem "${slug}".`);
    }
    return;
  }

  shellEl?.classList.remove('is-wide');
  renderNotFound();
}

initTheme();
initSearch(document.getElementById('search-open'));

const devNote = document.getElementById('dev-note');
document.getElementById('dev-note-open').addEventListener('click', () => devNote.showModal());
// a click on the backdrop lands on the dialog itself; so does one on its padding, hence the box test
devNote.addEventListener('click', (e) => {
  const box = devNote.getBoundingClientRect();
  if (e.target === devNote && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) devNote.close();
});
window.addEventListener('hashchange', () => devNote.close());
window.addEventListener('popstate', (event) => {
  // Following a link fires popstate too; only an entry we have already shown carries our mark.
  traversing = Boolean(event.state?.entry);
});
window.addEventListener('hashchange', () => {
  handleRoute().then(() => settleRoute());
});
handleRoute().then(() => settleRoute(true));
