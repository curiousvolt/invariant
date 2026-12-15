import { TOPICS, getTopic, findProblemInSheet } from '../data/topics.js';
import { WRITTEN, isWritten } from '../data/written.js';
import { icon } from './icons.js';
import { esc, renderMath } from './math.js';
import { getTheme, setTheme, toggleTheme, isSolved, toggleSolved, countSolved, getLast } from './store.js';
import { initSearch } from './search.js';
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
  const initial = setTheme(getTheme());
  syncThemeUI(initial);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = toggleTheme();
      syncThemeUI(next);
    });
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

function renderHomePage() {
  document.title = 'Invariant — from idea to code';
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
        <span class="card-icon">${icon('play')}</span>
        <span class="continue-text">
          <span class="continue-label">Continue where you left off</span>
          <span class="continue-title">${esc(last.title)}</span>
          ${lastDetail ? `<span class="continue-detail">${esc(lastDetail)}</span>` : ''}
        </span>
        <span class="continue-go">${icon('arrowRight')}</span>
      </a>`
      : '';

  appEl.innerHTML = `
    <div class="page-enter">
      <section class="hero">
        <p class="eyebrow">Find what stays true</p>
        <h1>From paper intuition to working code</h1>
        <p class="hero-sub">
          Watch how each idea works by hand, climb one question at a time from plain English to pseudocode, and see every step sync directly with C++.
        </p>
        <div class="hero-stats">
          <span class="pill">${icon('check')}<span>${totalSolved} / ${allSlugs.length} solved</span></span>
          <span class="pill">${icon('eye')}<span>${WRITTEN.size} lessons ready</span></span>
        </div>
      </section>

      ${continueHtml}

      <section aria-label="19-topic learning journey">
        <div class="map-wrap">
          <div class="map-grid">
            ${TOPICS.map((t, i) => {
              const num = String(i + 1).padStart(2, '0');
              const slugs = t.problems.map((p) => p.slug);
              const done = countSolved(slugs);
              const readyCount = slugs.filter((s) => isWritten(s)).length;
              const badgeHtml =
                readyCount > 0
                  ? `<span class="topic-badge is-open">${readyCount} ready</span>`
                  : `<span class="topic-badge is-soon">${t.count} items</span>`;
              return `
                <a class="topic-node is-open" href="#/topic/${esc(t.id)}">
                  <div class="topic-top">
                    <span class="topic-num">${num}</span>
                    ${badgeHtml}
                  </div>
                  <div class="topic-name">${esc(t.name)}</div>
                  <div class="topic-meta">${done} / ${t.count} solved</div>
                </a>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    </div>
  `;

  appEl.querySelector('.continue-card')?.addEventListener('click', () => {
    resumeRequested = true;
  });

  return () => {};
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
          '$n$ distinct items can be arranged in $n!$ possible orders. Every comparison only answers yes or no, cutting the remaining possibilities at most in half. So any comparison-based sort needs at least $\\lceil \\log_2 n! \\rceil$ comparisons in the worst case — a floor that grows like $n \\log n$.'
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

function groupProblems(problems) {
  const groups = [];
  const byName = new Map();
  problems.forEach((p, globalIdx) => {
    const gName = p.group || 'Problems';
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
    renderNotFound('Topic not found', 'That topic link does not match any topic in the journey.');
    return null;
  }

  document.title = `${topic.name} — Invariant`;
  setBreadcrumb([
    { label: 'Journey', href: '#/' },
    { label: topic.name }
  ]);

  const problems = Array.isArray(topic.problems) ? topic.problems : [];
  const solved = countSolved(problems.map((p) => p.slug));
  const total = problems.length;
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  const isSorting = topic.id === 'sorting';
  const groups = groupProblems(problems);

  appEl.innerHTML = `
    <div class="page-enter">
      <header class="topic-header">
        <a class="pill" href="#/">${icon('arrowLeft')}<span>Back to journey</span></a>
        <h1>${esc(topic.name)}</h1>
        <p class="topic-story">${renderMath(topic.story || '')}</p>
        <div class="topic-progress">
          <span>${solved} / ${total} solved</span>
          <div class="progress-bar" role="progressbar" aria-valuenow="${solved}" aria-valuemin="0" aria-valuemax="${total}">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </header>

      ${groups
        .map(
          (g) => `
        <section class="topic-group" aria-label="${esc(g.name)}">
          ${groups.length > 1 || g.name !== 'Problems' ? `<h2 class="group-heading">${esc(g.name)}</h2>` : ''}
          <ol class="problem-list">
            ${g.items
              .map((p) => {
                const done = isSolved(p.slug);
                const written = isWritten(p.slug);
                const num = String(p.globalIdx + 1).padStart(2, '0');
                return `
                  <li>
                    <a class="problem-card${done ? ' is-solved' : ''}${written ? '' : ' is-unwritten'}" href="#/p/${encodeURIComponent(p.slug)}">
                      <span class="problem-index">${num}</span>
                      <span class="problem-info">
                        <span class="problem-title">${esc(p.title)}</span>
                        ${p.tagline ? `<span class="problem-tagline">${renderMath(p.tagline)}</span>` : ''}
                      </span>
                      <span class="problem-status">
                        ${done ? `${icon('check')}<span>Solved</span>` : icon('arrowRight')}
                      </span>
                    </a>
                  </li>
                `;
              })
              .join('')}
          </ol>
        </section>
      `
        )
        .join('')}

      ${
        isSorting
          ? `
        <section class="section" id="sec-race" aria-label="The great sorting race"></section>
        <section class="section" id="sec-wall" aria-label="The wall no sort can break"></section>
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
  }

  return function cleanup() {
    if (typeof destroyRace === 'function') {
      destroyRace();
      destroyRace = null;
    }
  };
}

function renderNotWrittenPage(item, topic) {
  document.title = `${item.title} — Invariant`;
  setBreadcrumb(
    topic
      ? [
          { label: 'Journey', href: '#/' },
          { label: topic.name, href: `#/topic/${topic.id}` },
          { label: item.title }
        ]
      : [{ label: 'Journey', href: '#/' }, { label: item.title }]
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
            ? `<a class="pill" href="#/topic/${esc(topic.id)}">${icon('arrowLeft')}<span>${esc(topic.name)}</span></a>`
            : ''
        }
        <h1>${esc(item.title)}</h1>
        ${item.group ? `<p class="eyebrow" style="margin-top:8px">${esc(item.group)}</p>` : ''}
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
  document.title = `${title} — Invariant`;
  setBreadcrumb([{ label: 'Journey', href: '#/' }]);
  appEl.innerHTML = `
    <section class="empty-state page-enter">
      <h1>${esc(title)}</h1>
      <p style="margin:12px auto 20px">${esc(message)}</p>
      <a class="pill pill-primary" href="#/">${icon('arrowLeft')}<span>Back to journey</span></a>
    </section>
  `;
}

async function handleRoute() {
  const token = ++routeToken;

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

  window.scrollTo(0, 0);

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
        document.title = `${problem.title} — Invariant`;
        setBreadcrumb(
          topic
            ? [
                { label: 'Journey', href: '#/' },
                { label: topic.name, href: `#/topic/${topic.id}` },
                { label: problem.title }
              ]
            : [{ label: 'Journey', href: '#/' }, { label: problem.title }]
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
window.addEventListener('hashchange', handleRoute);
handleRoute();
