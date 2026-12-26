import { TOPICS, getTopic, findProblemInSheet } from '../data/topics.js';
import { isWritten } from '../data/written.js';
import { icon } from './icons.js';
import { esc, renderMath } from './math.js';
import { getTheme, getSavedTheme, toggleTheme, isSolved, toggleSolved, countSolved, getLast } from './store.js';
import { initSearch } from './search.js';
import { mountHero } from './hero.js';
import { renderProblemPage } from './problem.js';
import { createSortingRace } from './race.js';
import { mountMinis } from './minis.js';

const shellEl = document.getElementById('shell');
const appEl = document.getElementById('app');
const themeBtn = document.getElementById('theme-toggle');
const themeIconEl = document.getElementById('theme-icon');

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

function renderHomePage() {
  document.title = 'Invariant · from idea to code';

  const topics = TOPICS.map((t) => {
    const slugs = t.problems.map((p) => p.slug);
    return {
      ...t,
      done: countSolved(slugs),
      ready: slugs.filter((s) => isWritten(s)).length,
      first: slugs.find((s) => isWritten(s) && !isSolved(s))
    };
  });
  const total = topics.reduce((n, t) => n + t.count, 0);
  const totalSolved = topics.reduce((n, t) => n + t.done, 0);
  const totalReady = topics.reduce((n, t) => n + t.ready, 0);
  const upNext = topics.find((t) => t.ready === 0);

  const last = getLast();
  const resume = last && isWritten(last.slug) ? last : null;
  const resumeDetail = resume
    ? [resume.approachName, resume.total > 1 && resume.step < resume.total - 1 ? `step ${resume.step + 1} of ${resume.total}` : ''].filter(Boolean).join(', ')
    : '';
  const start = topics.find((t) => t.first)?.first;
  const goHtml = resume
    ? `<a class="pill pill-primary" data-resume href="#/p/${encodeURIComponent(resume.slug)}"><span>Continue ${esc(resume.title)}</span>${icon('arrowRight')}</a>`
    : start
      ? `<a class="pill pill-primary" href="#/p/${encodeURIComponent(start)}"><span>Start the first lesson</span>${icon('arrowRight')}</a>`
      : '';

  const tileHtml = (p) => {
    const name = `data-name="${esc(p.title)}"`;
    if (isSolved(p.slug)) return `<a class="bt is-in" tabindex="-1" href="#/p/${encodeURIComponent(p.slug)}" ${name}></a>`;
    if (isWritten(p.slug)) return `<a class="bt is-up" tabindex="-1" href="#/p/${encodeURIComponent(p.slug)}" ${name}></a>`;
    return '<span class="bt"></span>';
  };
  const countHtml = (t) => {
    if (t.ready === 0) return t === upNext ? '<span class="board-count is-next">Up next</span>' : `<span class="board-count">${t.count} to come</span>`;
    return `<span class="board-count">${t.done ? `${t.done} of ${t.count} solved` : t.ready === t.count ? `${t.ready} lessons` : `${t.ready} ready`}</span>`;
  };

  appEl.innerHTML = `
    <div class="page-enter">
      <section class="home-hero table wrap">
        <div class="hero-top">
          <h1>Learn algorithms by moving the pieces</h1>
          <p>Drag a tile onto another to swap them, or tap one and then the other. When the smallest tile reaches the front, it drops into the table and stays there.</p>
        </div>
        <div class="hero-row" id="hero-row" role="group" aria-label="Sort these six tiles"></div>
        <div class="hero-foot">
          <div>
            <span class="truth-label">What stays true</span>
            <p class="truth-line" id="hero-say" aria-live="polite"></p>
          </div>
          <div class="hero-go">
            <div class="action-row">
              <button type="button" id="hero-deal">${icon('shuffle')}<span>New tiles</span></button>
              ${goHtml}
            </div>
            ${resumeDetail ? `<span class="resume-note">You stopped at ${esc(resumeDetail)}</span>` : ''}
          </div>
        </div>
      </section>

      <section class="section wrap" id="board" aria-labelledby="board-title">
        <div class="sec-head">
          <h2 id="board-title">${total} problems, one tile each</h2>
          <p>A raised tile is a lesson you can open. Solve it and it settles into the board, the way sorted tiles do.</p>
        </div>
        <ul class="board-key" aria-label="What the tiles mean">
          <li><span class="bt is-up"></span>Lesson ready, ${totalReady}</li>
          <li><span class="bt is-in"></span>Solved, ${totalSolved}</li>
          <li><span class="bt"></span>Still to come, ${total - totalReady}</li>
        </ul>
        <div class="board">
          ${topics.map((t) => `
            <div class="board-row${t.ready ? ' is-open' : ''}">
              <a class="board-name" href="#/topic/${esc(t.id)}">${esc(t.name)}</a>
              <div class="board-tiles" aria-hidden="true">${t.problems.map(tileHtml).join('')}</div>
              ${countHtml(t)}
            </div>`).join('')}
          <div class="board-tip" hidden></div>
        </div>
      </section>

      <section class="section wrap" aria-labelledby="trio-title">
        <h2 id="trio-title">Every lesson happens on one table</h2>
        <div class="trio">
          <div>
            <div class="trio-pic table" aria-hidden="true">
              <span class="digit is-in">8</span><span class="digit">14</span><span class="digit is-hot">29</span><span class="digit is-up">10</span>
            </div>
            <h3>Play</h3>
            <p>Step through the algorithm tile by tile, with the matching line of code lit beside it.</p>
          </div>
          <div>
            <div class="trio-pic" aria-hidden="true">
              <b>When is a swap needed?</b>
              <span class="mini-answer is-right">Once, after the search</span>
              <span class="mini-answer">Every time you see a smaller card</span>
            </div>
            <h3>Reason</h3>
            <p>Answer one question at a time. Each answer adds the lines of pseudocode it explains.</p>
          </div>
          <div>
            <div class="trio-pic" aria-hidden="true">
              <span class="mini-blk">for j from i + 1 to n - 1</span>
              <span class="mini-blk is-if">if a[j] &lt; a[min]</span>
              <span class="mini-blk is-swap">min = j</span>
            </div>
            <h3>Build</h3>
            <p>Snap the program together from blocks, then run it on real inputs and see what it gets wrong.</p>
          </div>
        </div>
      </section>
    </div>
  `;

  appEl.querySelector('[data-resume]')?.addEventListener('click', () => {
    resumeRequested = true;
  });

  // name the tile under the pointer; the topic links carry the same information for everyone else
  const board = appEl.querySelector('.board');
  const tip = board.querySelector('.board-tip');
  board.addEventListener('pointerover', (e) => {
    const tile = e.target.closest('[data-name]');
    tip.hidden = !tile;
    if (!tile) return;
    tip.textContent = tile.dataset.name;
    const frame = board.getBoundingClientRect();
    const box = tile.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const x = box.left - frame.left + box.width / 2;
    tip.style.left = `${Math.max(half, Math.min(frame.width - half, x))}px`;
    tip.style.top = `${box.top - frame.top}px`;
  });
  board.addEventListener('pointerleave', () => { tip.hidden = true; });

  return mountHero(appEl.querySelector('#hero-row'), appEl.querySelector('#hero-say'), appEl.querySelector('#hero-deal'));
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

  const problems = Array.isArray(topic.problems) ? topic.problems : [];
  const solved = countSolved(problems.map((p) => p.slug));
  const readyCount = problems.filter((p) => isWritten(p.slug)).length;
  const total = problems.length;
  const isSorting = topic.id === 'sorting';
  const groups = groupProblems(problems);
  const startProblem = problems.find((p) => isWritten(p.slug) && !isSolved(p.slug));

  appEl.innerHTML = `
    <div class="page-enter">
      <header class="page-head table wrap">
        <a class="back-link" href="#/topics">${icon('arrowLeft')}<span>All topics</span></a>
        <div class="topic-top">
          <div>
            <h1>${esc(topic.name)}</h1>
            <p class="topic-story">${renderMath(topic.story || '')}</p>
          </div>
          <div class="topic-side">
            <div class="tick-row" aria-hidden="true">${problems
              .map((p) => `<span class="tick ${isSolved(p.slug) ? 'is-flat' : isWritten(p.slug) ? 'is-up' : 'is-soon'}"></span>`)
              .join('')}</div>
            <span class="topic-count">${solved} of ${total} solved${
              readyCount === 0 ? ', lessons to come' : readyCount < total ? `, ${readyCount} lesson${readyCount === 1 ? '' : 's'} ready` : ''
            }</span>
            ${startProblem ? `<a class="pill pill-primary" href="#/p/${encodeURIComponent(startProblem.slug)}"><span>${solved ? 'Continue with' : 'Start with'} ${esc(startProblem.title)}</span>${icon('arrowRight')}</a>` : ''}
          </div>
        </div>
      </header>

      <div class="topic-groups wrap">
      ${groups
        .map((g) => {
          const showHead = groups.length > 1 || g.name !== 'Problems';
          return `
        <section class="topic-group${showHead ? ' has-head' : ''}" aria-label="${esc(g.name)}">
          ${
            showHead
              ? `<div class="group-head"><h2>${esc(g.name)}</h2><span class="group-count">${g.items.length}</span></div>`
              : ''
          }
          <ol class="problem-list">
            ${g.items
              .map((p) => {
                const done = isSolved(p.slug);
                const written = isWritten(p.slug);
                const statusHtml = done
                  ? `<span class="problem-status is-solved">${icon('check')}<span>Solved</span></span>`
                  : written
                    ? `<span class="problem-status is-ready">Play${icon('arrowRight')}</span>`
                    : '<span class="problem-status is-unwritten">Lesson to come</span>';
                return `
                  <li>
                    <a class="problem-row${done ? ' is-solved' : ''}${written ? ' is-ready' : ' is-unwritten'}" href="#/p/${encodeURIComponent(p.slug)}">
                      ${written ? `<span class="mini" data-mini="${esc(p.slug)}" aria-hidden="true"></span>` : `<span class="tick${done ? ' is-flat' : ''}" aria-hidden="true"></span>`}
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
          <h2 id="further-title">Go further</h2>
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
    </div>
  `;

  const stopMinis = mountMinis(appEl);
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
    stopMinis();
    if (typeof destroyRace === 'function') {
      destroyRace();
      destroyRace = null;
    }
  };
}

function renderNotWrittenPage(item, topic) {
  document.title = `${item.title} · Invariant`;

  const problems = topic && Array.isArray(topic.problems) ? topic.problems : [];
  const currentPos = problems.findIndex((p) => p.slug === item.slug);
  const prevProb = currentPos > 0 ? problems[currentPos - 1] : null;
  const nextProb = currentPos >= 0 && currentPos < problems.length - 1 ? problems[currentPos + 1] : null;

  const practiceUrl = `https://takeuforward.org/practice/dsa/${item.slug}`;
  const blogUrl = item.blog ? `https://takeuforward.org${item.blog}` : null;
  const solvedInitial = isSolved(item.slug);

  appEl.innerHTML = `
    <article class="page-enter">
      <header class="page-head is-problem table wrap">
        ${
          topic
            ? `<a class="back-link" href="#/topic/${esc(topic.id)}">${icon('arrowLeft')}<span>${esc(topic.name)}${item.group ? `, ${esc(groupName(item.group))}` : ''}</span></a>`
            : ''
        }
        <h1>${esc(item.title)}</h1>
      </header>

      <div class="not-written wrap">
      <h2>This lesson is still face down</h2>
      <p>The walkthrough has not been written yet. You can practise the problem on takeUforward and keep your progress here.</p>
      <div class="action-row">
        <a class="pill pill-primary" href="${esc(practiceUrl)}" target="_blank" rel="noopener">
          <span>Practise on takeUforward</span>${icon('arrowUpRight')}
        </a>
        <button type="button" data-action="toggle-solved" aria-pressed="${solvedInitial}">
          ${icon('check')}<span>${solvedInitial ? 'Solved' : 'Mark solved'}</span>
        </button>
        ${blogUrl ? `<a class="pill is-plain" href="${esc(blogUrl)}" target="_blank" rel="noopener"><span>Read their article</span>${icon('arrowUpRight')}</a>` : ''}
      </div>

      <nav class="problem-nav" aria-label="Previous and next problems">
        ${
          prevProb
            ? `<a class="problem-nav-link is-prev" href="#/p/${encodeURIComponent(prevProb.slug)}"><span class="problem-nav-dir">Previous</span><span class="problem-nav-title">${esc(prevProb.title)}</span></a>`
            : '<span></span>'
        }
        ${
          nextProb
            ? `<a class="problem-nav-link is-next" href="#/p/${encodeURIComponent(nextProb.slug)}"><span class="problem-nav-dir">Next</span><span class="problem-nav-title">${esc(nextProb.title)}</span></a>`
            : '<span></span>'
        }
      </nav>
      </div>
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
  appEl.innerHTML = `
    <section class="empty-state page-enter">
      <div class="digits" aria-hidden="true"><span class="digit">4</span><span class="digit is-out">0</span><span class="digit">4</span></div>
      <h1>${esc(title)}</h1>
      <p>${esc(message)}</p>
      <div class="action-row">
        <a class="pill pill-primary" href="#/">${icon('arrowLeft')}<span>Back to the board</span></a>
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

  if (path === '/topics') {
    shellEl?.classList.remove('is-wide');
    activeCleanup = renderHomePage();
    if (!traversal) pendingRestore = appEl.querySelector('#board').offsetTop - 24;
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

// Share this page: the phone's own share menu, or a copied link on a computer
const shareBtn = document.getElementById('share-page');
shareBtn.innerHTML = `${icon('share')}<span class="tb-tip" role="status"></span>`;
const shareTip = shareBtn.querySelector('.tb-tip');
let shareTimer = 0;
shareBtn.addEventListener('click', async () => {
  const url = location.href;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (err) {
      if (err.name === 'AbortError') return; // closed without sharing
    }
  }
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    window.prompt('Copy this link', url);
    return;
  }
  shareTip.textContent = 'Link copied';
  shareBtn.querySelector('svg').outerHTML = icon('check');
  clearTimeout(shareTimer);
  shareTimer = setTimeout(() => {
    shareTip.textContent = '';
    shareBtn.querySelector('svg').outerHTML = icon('share');
  }, 1800);
});

const devNote = document.getElementById('dev-note');
document.querySelectorAll('[data-dev-note]').forEach((b) => b.addEventListener('click', () => devNote.showModal()));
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
