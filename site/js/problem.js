import { icon } from './icons.js';
import { art } from './art.js';
import { esc, renderMath } from './math.js';
import { renderChoices } from './choices.js';
import { isSolved, toggleSolved, getLast, setLast } from './store.js';
import { createPlayer } from './player.js';
import { createBlocks } from './blocks.js';
import { createFocusMode } from './focus.js';
import { createBreakIt } from './breakit.js';

// icon and a few words for each chapter tab
const CHAPTER_LOOK = {
  idea: ['lightbulb', 'why it matters'],
  watch: ['eye', 'see it move'],
  steps: ['list', 'reason it out'],
  build: ['puzzle', 'make it yourself'],
  wrap: ['flag', 'lock it in']
};

const CHAPTERS = [
  { id: 'idea', label: 'Idea' },
  { id: 'watch', label: 'Watch' },
  { id: 'steps', label: 'Steps' },
  { id: 'build', label: 'Build' },
  { id: 'wrap', label: 'Wrap up' }
];

const APPROACH_CHAPTERS = new Set(['watch', 'steps', 'build']);

function sectionToChapter(raw) {
  switch (raw) {
    case 'idea':
    case 'sec-why':
    case 'sec-story':
    case 'sec-guess':
      return 'idea';
    case 'watch':
    case 'sec-watch':
      return 'watch';
    case 'steps':
    case 'sec-ladder':
      return 'steps';
    case 'build':
    case 'sec-blocks':
    case 'sec-breakit':
      return 'build';
    case 'wrap':
    case 'sec-slips':
    case 'sec-practice':
      return 'wrap';
    default:
      return 'idea';
  }
}

// A stored input is only reused if it still has the shape this lesson expects.
function sameShape(value, like) {
  if (Array.isArray(like)) {
    return Array.isArray(value) && value.every((v) => (v === null ? like.includes(null) : !like.length || sameShape(v, like[0])));
  }
  if (like && typeof like === 'object') {
    return Boolean(value) && typeof value === 'object' && Object.keys(like).every((k) => sameShape(value[k], like[k]));
  }
  return typeof value === typeof like;
}

function toLineSet(lineSpec) {
  const set = new Set();
  if (typeof lineSpec === 'number' && lineSpec >= 0) {
    set.add(lineSpec);
  } else if (Array.isArray(lineSpec)) {
    for (const n of lineSpec) {
      if (typeof n === 'number' && n >= 0) set.add(n);
    }
  }
  return set;
}

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function scrollLineIntoPanel(scrollBox, lineEl) {
  if (!scrollBox || !lineEl) return;
  const cHeight = scrollBox.clientHeight;
  if (cHeight <= 0) return;
  const cRect = scrollBox.getBoundingClientRect();
  const lRect = lineEl.getBoundingClientRect();
  const relTop = lRect.top - cRect.top + scrollBox.scrollTop;
  const relBottom = relTop + lRect.height;
  const pad = 28;
  if (relTop < scrollBox.scrollTop + pad) {
    scrollBox.scrollTop = Math.max(0, relTop - pad);
  } else if (relBottom > scrollBox.scrollTop + cHeight - pad) {
    scrollBox.scrollTop = relBottom - cHeight + pad;
  }
}

function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      resolve();
    } catch (err) {
      reject(err);
    }
  });
}

// Every lesson's six rungs mean the same six things, in this order.
const STAIR_NAMES = ['Words', 'Repeat', 'Inside', 'Memory', 'Decide', 'Edges'];

function cleanRungLabel(label) {
  return String(label || '').replace(/^\s*\d+\.\s*/, '').trim();
}

// Compute which line indices in currLines are new or changed compared with prevLines via LCS.
function diffNewLines(prevLines, currLines, fallbackAdded) {
  const n = currLines.length;
  if (n === 0) return new Set();
  const m = prevLines.length;
  if (m === 0) return new Set(currLines.map((_, i) => i));

  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (prevLines[i] === currLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const kept = new Set();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (prevLines[i] === currLines[j]) {
      kept.add(j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const added = new Set();
  for (let k = 0; k < n; k++) {
    if (!kept.has(k)) added.add(k);
  }
  if (added.size === 0 && Array.isArray(fallbackAdded) && fallbackAdded.length > 0) {
    for (const idx of fallbackAdded) {
      if (typeof idx === 'number' && idx >= 0 && idx < n) added.add(idx);
    }
  }
  return added;
}

function wireTablistKeys(buttons, onSelect) {
  buttons.forEach((btn, idx) => {
    btn.addEventListener('keydown', (e) => {
      if (buttons.length < 2) return;
      let targetIdx = -1;
      if (e.key === 'ArrowRight') targetIdx = (idx + 1) % buttons.length;
      else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') targetIdx = 0;
      else if (e.key === 'End') targetIdx = buttons.length - 1;
      if (targetIdx < 0) return;
      e.preventDefault();
      buttons[targetIdx].focus();
      onSelect(buttons[targetIdx], targetIdx);
    });
  });
}

export function renderProblemPage(root, problem, topic, { resume = false } = {}) {
  const approaches = Array.isArray(problem.approaches) ? problem.approaches : [];
  let activeApproachIdx = 0;
  let activeCodeTab = 'pseudo';
  let player = null;
  let copyTimer = null;
  let relayoutRaf = null;
  let blocksApi = null;
  let breakItMountedIdx = -1;

  // "Continue where you left off": keep the exact dsa:last shape; old section IDs still work.
  const last = getLast();
  const saved = last && last.slug === problem.slug ? last : null;
  const usualInput = problem.defaultInput ?? problem.defaultNumbers ?? problem.makeInput?.();
  if (saved && !sameShape(saved.input, usualInput)) {
    saved.input = undefined;
    saved.step = 0;
  }
  const initialChapter = saved && (resume || saved.section) ? sectionToChapter(saved.section) : 'idea';
  let activeChapter = initialChapter;

  const place = {
    slug: problem.slug,
    title: problem.title,
    approach: saved?.approach || 0,
    approachName: saved?.approachName || '',
    step: saved?.step || 0,
    total: saved?.total || 0,
    input: saved?.input,
    section: initialChapter
  };
  let restoring = true;

  const problems = topic && Array.isArray(topic.problems) ? topic.problems : [];
  const currentPos = problems.findIndex((p) => p.slug === problem.slug);
  const prevProb = currentPos > 0 ? problems[currentPos - 1] : null;
  const nextProb = currentPos >= 0 && currentPos < problems.length - 1 ? problems[currentPos + 1] : null;

  const solvedInitial = isSolved(problem.slug);
  const hasMultipleApproaches = approaches.length > 1;
  const uses = Array.isArray(problem.whyCare?.uses) ? problem.whyCare.uses : [];
  const slips = Array.isArray(problem.slips) ? problem.slips : [];
  const story = problem.story || null;
  const storyTitle =
    !story?.title || story.title === 'Where this idea lives' ? 'Where it comes from' : story.title;
  const guess = problem.guessFirst || null;
  const quiz = Array.isArray(problem.quiz) ? problem.quiz : [];

  const whyArt = art(problem, 'why');
  const storyArt = art(problem, 'story');
  const guessArt = art(problem, 'guess');

  root.innerHTML = `
    <article class="page-enter problem-page">
      <header class="problem-header">
        ${
          topic
            ? `<a class="topic-back" href="#/topic/${esc(topic.id)}">${icon('arrowLeft')}<span>${esc(topic.name)}</span></a>`
            : ''
        }
        <div class="problem-title-row">
          <h1>${esc(problem.title)}</h1>
          <button type="button" class="focus-open" data-focus-open>${icon('expand')}<span>Focus mode</span></button>
        </div>
        <p class="problem-summary">${renderMath(problem.summary)}</p>
      </header>

      <nav class="chapter-bar" aria-label="Lesson chapters">
        <div class="chapter-tabs" role="tablist" aria-label="Lesson chapters">
          ${CHAPTERS.map(
            (ch, idx) => `
            <button
              type="button"
              role="tab"
              class="chapter-tab"
              id="tab-${ch.id}"
              data-chapter-tab="${ch.id}"
              aria-controls="panel-${ch.id}"
              aria-selected="${ch.id === activeChapter}"
              tabindex="${ch.id === activeChapter ? '0' : '-1'}"
            >${icon(CHAPTER_LOOK[ch.id][0])}<span class="chapter-name">${esc(ch.label)}</span><span class="chapter-hint">${CHAPTER_LOOK[ch.id][1]}</span></button>`
          ).join('')}
        </div>
      </nav>

      ${
        hasMultipleApproaches
          ? `
      <div class="approach-strip" hidden>
        <span class="approach-strip-label">Approach</span>
        <div class="approach-tabs" role="tablist" aria-label="Approaches">
          ${approaches
            .map(
              (ap, idx) =>
                `<button type="button" role="tab" class="approach-tab" data-approach="${idx}" aria-selected="${idx === 0}" aria-pressed="${idx === 0}" tabindex="${idx === 0 ? '0' : '-1'}">${esc(ap.name)}</button>`
            )
            .join('')}
        </div>
      </div>`
          : ''
      }

      <section
        class="chapter-panel"
        id="panel-idea"
        role="tabpanel"
        aria-labelledby="tab-idea"
        data-chapter-panel="idea"
        ${activeChapter === 'idea' ? '' : 'hidden'}
      >
        <div class="${guess ? 'two-col' : 'reading-col'}">
          <div class="col-main">
          <div class="idea-block">
            <p class="idea-hook">${renderMath(problem.whyCare?.hook || '')}</p>
            ${whyArt ? `<div class="idea-art">${whyArt}</div>` : ''}
            ${
              uses.length > 0
                ? `
            <ul class="uses-list">
              ${uses
                .map((u) => `<li><strong>${renderMath(u.title)}</strong><span>${renderMath(u.detail)}</span></li>`)
                .join('')}
            </ul>`
                : ''
            }
          </div>

          ${
            problem.history
              ? `
          <div class="idea-block has-rule">
            <p class="eyebrow">A bit of history</p>
            <p class="idea-prose">${renderMath(problem.history)}</p>
          </div>`
              : ''
          }

          ${
            story
              ? `
          <div class="idea-block has-rule">
            <p class="eyebrow">${renderMath(storyTitle)}</p>
            <p class="idea-prose">${renderMath(story.text || '')}</p>
            ${storyArt ? `<div class="idea-art">${storyArt}</div>` : ''}
          </div>`
              : ''
          }

          </div>

          ${
            guess
              ? `
          <div class="col-side">
          <div class="guess-panel">
            <p class="eyebrow">Guess first</p>
            <p class="guess-question">${renderMath(guess.question)}</p>
            ${guessArt ? `<div class="idea-art">${guessArt}</div>` : ''}
            <div class="guess-choices" role="group" aria-label="Answer choices">
              ${(guess.choices || [])
                .map(
                  (choice, idx) =>
                    `<button type="button" class="guess-choice" data-guess-choice="${idx}" aria-pressed="false">${renderMath(choice)}</button>`
                )
                .join('')}
            </div>
            <div class="guess-reveal" hidden aria-live="polite">
              <p class="guess-verdict" data-guess-verdict></p>
              <p class="guess-explain" data-guess-explain></p>
            </div>
          </div>
          </div>`
              : ''
          }

          <div class="chapter-foot col-full">
            <button type="button" class="pill pill-primary chapter-next-btn" data-goto-chapter="watch">
              <span>Next: Watch</span>${icon('arrowRight')}
            </button>
          </div>
        </div>
      </section>

      <section
        class="chapter-panel"
        id="panel-watch"
        role="tabpanel"
        aria-labelledby="tab-watch"
        data-chapter-panel="watch"
        ${activeChapter === 'watch' ? '' : 'hidden'}
      >
        <div class="watch-context" hidden>
          ${
            hasMultipleApproaches
              ? `
          <div class="wasteful-note" hidden>
            <span class="card-icon">${icon('lightbulb')}</span>
            <p data-wasteful-body></p>
          </div>`
              : ''
          }
          <p class="approach-note" data-approach-idea hidden></p>
        </div>

        <div class="watch-grid">
          <div class="watch-stage">
            <div class="code-peek" aria-hidden="true"></div>
            <div class="player-box"></div>
          </div>
          <div class="watch-code">
            <div class="code-panel" aria-label="Synced code">
              <div class="code-panel-head">
                <div class="code-tabs" role="tablist" aria-label="Code view">
                  <button type="button" role="tab" class="code-tab" data-code-tab="pseudo" aria-selected="true" aria-pressed="true" tabindex="0">Pseudocode</button>
                  <button type="button" role="tab" class="code-tab" data-code-tab="cpp" aria-selected="false" aria-pressed="false" tabindex="-1">C++</button>
                </div>
                <button type="button" class="copy-cpp-btn" data-action="copy-cpp">${icon('copy')}<span>Copy C++</span></button>
              </div>
              <div class="code-panel-body">
                <pre class="code-pre" data-code="pseudo"></pre>
                <pre class="code-pre" data-code="cpp" hidden></pre>
              </div>
            </div>
          </div>
        </div>

        <div class="chapter-foot">
          <button type="button" class="pill chapter-next-btn" data-goto-chapter="idea">${icon('arrowLeft')}<span>Back: Idea</span></button>
          <button type="button" class="pill pill-primary chapter-next-btn" data-goto-chapter="steps">
            <span>Next: Steps</span>${icon('arrowRight')}
          </button>
        </div>
      </section>

      <section
        class="chapter-panel"
        id="panel-steps"
        role="tabpanel"
        aria-labelledby="tab-steps"
        data-chapter-panel="steps"
        ${activeChapter === 'steps' ? '' : 'hidden'}
      >
        <div class="climb">
          <div class="climb-stairs" role="group" aria-label="Steps progress"></div>
          <div class="climb-grid">
            <div class="climb-stage" aria-live="polite"></div>
            <div class="climb-code-col">
              <div class="climb-code-panel" aria-label="Growing pseudocode">
                <pre class="climb-code" data-climb-code></pre>
                <p class="climb-code-empty" data-climb-empty hidden>Pseudocode grows here as you reveal each step.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="chapter-foot">
          <button type="button" class="pill chapter-next-btn" data-goto-chapter="watch">${icon('arrowLeft')}<span>Back: Watch</span></button>
          <button type="button" class="pill chapter-next-btn" data-steps-next data-goto-chapter="build">
            <span>Next: Build</span>${icon('arrowRight')}
          </button>
        </div>
      </section>

      <section
        class="chapter-panel"
        id="panel-build"
        role="tabpanel"
        aria-labelledby="tab-build"
        data-chapter-panel="build"
        ${activeChapter === 'build' ? '' : 'hidden'}
      >
        <div class="build-stack">
          <div class="blocks-box"></div>
          ${
            quiz.length > 0
              ? `
          <div class="blocks-invite">
            <div class="blocks-invite-main">
              <div class="blocks-title-row">
                <span class="card-icon">${icon('check')}</span>
                <h3 class="blocks-title">Quick test</h3>
              </div>
              <p class="blocks-invite-text">${quiz.length} short questions, one card at a time, to check the idea has stuck.</p>
            </div>
            <div class="blocks-invite-cta">
              <button type="button" class="pill pill-primary" data-quiz-open>${icon('expand')}<span>Start test</span></button>
            </div>
          </div>
          <dialog class="quiz-full" aria-label="Quick test">
            <button type="button" class="pill quiz-close" data-quiz-close>${icon('close')}<span>Close</span></button>
            <div class="quiz" data-quiz></div>
          </dialog>`
              : ''
          }
          <div class="breakit-box" hidden></div>
        </div>

        <div class="chapter-foot">
          <button type="button" class="pill chapter-next-btn" data-goto-chapter="steps">${icon('arrowLeft')}<span>Back: Steps</span></button>
          <button type="button" class="pill pill-primary chapter-next-btn" data-goto-chapter="wrap">
            <span>Next: Wrap up</span>${icon('arrowRight')}
          </button>
        </div>
      </section>

      <section
        class="chapter-panel"
        id="panel-wrap"
        role="tabpanel"
        aria-labelledby="tab-wrap"
        data-chapter-panel="wrap"
        ${activeChapter === 'wrap' ? '' : 'hidden'}
      >
        <div class="${slips.length > 0 ? 'two-col' : 'reading-col'}">
          ${
            slips.length > 0
              ? `
          <div class="wrap-block">
            <h2 class="wrap-heading">Where people slip</h2>
            <ol class="slips-list">
              ${slips.map((x) => `<li class="slip-item"><span>${renderMath(x)}</span></li>`).join('')}
            </ol>
          </div>`
              : ''
          }

          <div class="col-side">
          <div class="wrap-block">
            <h2 class="wrap-heading">Cost</h2>
            <div class="cost-rows">
              <div class="cost-row">
                <div class="cost-head">
                  <span class="cost-kind">Time</span>
                  <span class="cost-val">${renderMath(problem.cost?.time || '')}</span>
                </div>
                <p class="cost-note">${renderMath(problem.cost?.timeExplain || '')}</p>
              </div>
              <div class="cost-row">
                <div class="cost-head">
                  <span class="cost-kind">Space</span>
                  <span class="cost-val">${renderMath(problem.cost?.space || '')}</span>
                </div>
                <p class="cost-note">${renderMath(problem.cost?.spaceExplain || '')}</p>
              </div>
            </div>
          </div>

          </div>

          <div class="wrap-block has-rule col-full practice-foot">
            <h2 class="wrap-heading">Practice</h2>
            <div class="action-row">
              ${
                problem.links?.practice
                  ? `<a class="pill pill-primary" href="${esc(problem.links.practice)}" target="_blank" rel="noopener"><span>Practice on takeUforward</span>${icon('arrowUpRight')}</a>`
                  : ''
              }
              ${
                problem.links?.blog
                  ? `<a class="pill" href="${esc(problem.links.blog)}" target="_blank" rel="noopener">${icon('book')}<span>Read article</span>${icon('arrowUpRight')}</a>`
                  : ''
              }
              <button type="button" data-action="toggle-solved" aria-pressed="${solvedInitial}">
                ${icon('check')}<span>${solvedInitial ? 'Solved' : 'Mark solved'}</span>
              </button>
            </div>
          </div>

          <nav class="problem-nav col-full" aria-label="Previous and next problems">
            ${
              prevProb
                ? `<a class="problem-nav-link is-prev" href="#/p/${encodeURIComponent(prevProb.slug)}"><span class="problem-nav-dir">&larr; Previous lesson</span><span class="problem-nav-title">${esc(prevProb.title)}</span></a>`
                : '<span></span>'
            }
            ${
              nextProb
                ? `<a class="problem-nav-link is-next" href="#/p/${encodeURIComponent(nextProb.slug)}"><span class="problem-nav-dir">Next lesson &rarr;</span><span class="problem-nav-title">${esc(nextProb.title)}</span></a>`
                : '<span></span>'
            }
          </nav>
        </div>
      </section>
    </article>
  `;

  createFocusMode(root.querySelector('.problem-page'));

  const chapterBar = root.querySelector('.chapter-bar');
  const chapterTabs = Array.from(root.querySelectorAll('[data-chapter-tab]'));
  const chapterPanels = Array.from(root.querySelectorAll('[data-chapter-panel]'));
  const approachStrip = root.querySelector('.approach-strip');
  const approachBtns = Array.from(root.querySelectorAll('[data-approach]'));
  const watchContext = root.querySelector('.watch-context');
  const wastefulNote = root.querySelector('.wasteful-note');
  const wastefulBody = root.querySelector('[data-wasteful-body]');
  const ideaEl = root.querySelector('[data-approach-idea]');
  const playerBox = root.querySelector('.player-box');
  const codeBodyEl = root.querySelector('.code-panel-body');
  const codeTabBtns = Array.from(root.querySelectorAll('[data-code-tab]'));
  const pseudoPre = root.querySelector('[data-code="pseudo"]');
  const cppPre = root.querySelector('[data-code="cpp"]');
  const copyBtn = root.querySelector('[data-action="copy-cpp"]');
  const peekEl = root.querySelector('.code-peek');
  const climbStairsEl = root.querySelector('.climb-stairs');
  const climbStageEl = root.querySelector('.climb-stage');
  const climbCodeEl = root.querySelector('[data-climb-code]');
  const climbEmptyEl = root.querySelector('[data-climb-empty]');
  const stepsNextBtn = root.querySelector('[data-steps-next]');
  const blocksBox = root.querySelector('.blocks-box');
  const breakItBox = root.querySelector('.breakit-box');
  const solvedBtn = root.querySelector('[data-action="toggle-solved"]');

  // Quick test: one card after another, then a score
  const quizEl = root.querySelector('[data-quiz]');
  let quizAt = 0;
  let quizPicks = quiz.map(() => new Set());
  let quizFirst = quiz.map(() => null); // the first choice tried on each card

  const answered = (i) => quiz[i].choices.some((c, j) => c.right && quizPicks[i].has(j));

  function renderQuiz() {
    if (!quizEl) return;
    const done = quizAt >= quiz.length;
    const score = quizFirst.filter((j, i) => j !== null && quiz[i].choices[j].right).length;
    quizEl.innerHTML = `
      <div class="quiz-head">
        <h2 class="wrap-heading">Quick test</h2>
        <span class="quiz-count">${done ? 'Done' : `${quizAt + 1} of ${quiz.length}`}</span>
      </div>
      <div class="quiz-card">
        ${
          done
            ? `<p class="quiz-score">${score} of ${quiz.length}</p>
               <p class="quiz-note">right on the first try.</p>`
            : `<p class="quiz-q">${renderMath(quiz[quizAt].q)}</p>
               ${renderChoices(quiz[quizAt].choices, quizPicks[quizAt])}`
        }
        <div class="quiz-actions">
          ${
            done
              ? '<button type="button" class="pill" data-quiz-act="again">Try again</button>'
              : `<button type="button" class="pill" data-quiz-act="back"${quizAt === 0 ? ' disabled' : ''}>Back</button>
                 <button type="button" class="pill${answered(quizAt) ? ' pill-primary' : ''}" data-quiz-act="next"${answered(quizAt) ? '' : ' disabled'}>${quizAt === quiz.length - 1 ? 'See score' : 'Next'}</button>`
          }
        </div>
      </div>`;
  }

  quizEl?.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-choice]');
    if (choice) {
      const j = Number(choice.dataset.choice);
      if (quizFirst[quizAt] === null) quizFirst[quizAt] = j;
      quizPicks[quizAt].add(j);
      renderQuiz();
      quizEl.querySelector(`[data-choice="${j}"]`).focus({ preventScroll: true });
      return;
    }
    const act = e.target.closest('[data-quiz-act]')?.dataset.quizAct;
    if (!act) return;
    if (act === 'next') quizAt++;
    else if (act === 'back') quizAt--;
    else {
      quizAt = 0;
      quizPicks = quiz.map(() => new Set());
      quizFirst = quiz.map(() => null);
    }
    renderQuiz();
    quizEl.querySelector('[data-choice], [data-quiz-act]')?.focus({ preventScroll: true });
  });

  renderQuiz();

  const quizDialog = root.querySelector('.quiz-full');
  root.querySelector('[data-quiz-open]')?.addEventListener('click', () => quizDialog.showModal());
  root.querySelector('[data-quiz-close]')?.addEventListener('click', () => quizDialog.close());

  function scrollActiveCodeLine() {
    const activePre = activeCodeTab === 'pseudo' ? pseudoPre : cppPre;
    const firstOn = activePre?.querySelector('span.is-on');
    if (firstOn) {
      scrollLineIntoPanel(codeBodyEl, firstOn);
    }
  }

  function ensureBuildMounted() {
    const approach = approaches[activeApproachIdx];
    if (!approach) return;
    if (!blocksApi) {
      blocksApi = createBlocks(blocksBox, problem, {
        approachIdx: activeApproachIdx,
        onApproachChange: (idx) => mountApproach(idx)
      });
    } else {
      blocksApi.setApproach(activeApproachIdx);
    }
    if (breakItMountedIdx !== activeApproachIdx) {
      createBreakIt(breakItBox, problem, approach);
      breakItMountedIdx = activeApproachIdx;
    }
  }

  function syncChapterChrome() {
    chapterTabs.forEach((tab) => {
      const on = tab.dataset.chapterTab === activeChapter;
      tab.setAttribute('aria-selected', String(on));
      tab.setAttribute('tabindex', on ? '0' : '-1');
    });
    chapterPanels.forEach((panel) => {
      panel.hidden = panel.dataset.chapterPanel !== activeChapter;
    });
    if (approachStrip) {
      approachStrip.hidden = !APPROACH_CHAPTERS.has(activeChapter);
    }
  }

  function setChapter(nextId, { scroll = false, save = true } = {}) {
    if (!CHAPTERS.some((c) => c.id === nextId)) return;
    const prevId = activeChapter;
    if (prevId === 'watch' && nextId !== 'watch' && player) {
      player.pause();
    }

    activeChapter = nextId;
    syncChapterChrome();

    if (nextId === 'watch') {
      if (player) {
        player.relayout(true);
        if (relayoutRaf !== null) window.cancelAnimationFrame(relayoutRaf);
        relayoutRaf = window.requestAnimationFrame(() => {
          relayoutRaf = null;
          if (activeChapter === 'watch' && player) {
            player.relayout(false);
            scrollActiveCodeLine();
          }
        });
      }
      scrollActiveCodeLine();
    } else if (nextId === 'build') {
      ensureBuildMounted();
    }

    if (save && !restoring) {
      place.section = activeChapter;
      setLast(place);
    }

    if (scroll && chapterBar) {
      const rect = chapterBar.getBoundingClientRect();
      if (rect.top < 12) {
        chapterBar.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    }
  }

  chapterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setChapter(tab.dataset.chapterTab);
    });
  });

  wireTablistKeys(chapterTabs, (tab) => {
    setChapter(tab.dataset.chapterTab);
  });

  root.querySelectorAll('[data-goto-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.gotoChapter;
      if (target) {
        setChapter(target, { scroll: true });
      }
    });
  });

  // Guess first interaction
  if (guess) {
    const choiceBtns = Array.from(root.querySelectorAll('[data-guess-choice]'));
    const revealEl = root.querySelector('.guess-reveal');
    const verdictEl = root.querySelector('[data-guess-verdict]');
    const explainEl = root.querySelector('[data-guess-explain]');

    choiceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.dataset.guessChoice);
        const isCorrect = picked === guess.correctIndex;
        choiceBtns.forEach((b, idx) => {
          b.classList.toggle('is-picked', idx === picked);
          b.classList.toggle('is-correct', idx === guess.correctIndex);
          b.classList.toggle('is-wrong', idx === picked && !isCorrect);
          b.setAttribute('aria-pressed', String(idx === picked));
        });
        if (verdictEl) {
          verdictEl.textContent = isCorrect ? 'Spot on.' : 'Surprising, right?';
        }
        if (explainEl) {
          explainEl.innerHTML = renderMath(guess.explanation || '');
        }
        if (revealEl) {
          revealEl.classList.toggle('is-correct', isCorrect);
          revealEl.hidden = false;
        }
      });
    });
  }

  // Watch synced code
  function syncPeek() {
    const pre = activeCodeTab === 'pseudo' ? pseudoPre : cppPre;
    const lines = Array.from(pre.querySelectorAll('span.is-on')).slice(0, 2);
    peekEl.textContent = lines.map((el) => el.textContent.trim()).join('\n');
    peekEl.classList.toggle('is-empty', lines.length === 0);
  }

  function syncCodeTab() {
    const showPseudo = activeCodeTab === 'pseudo';
    pseudoPre.hidden = !showPseudo;
    cppPre.hidden = showPseudo;
    codeTabBtns.forEach((btn) => {
      const isActive = btn.dataset.codeTab === activeCodeTab;
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('aria-pressed', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });
    syncPeek();
    scrollActiveCodeLine();
  }

  codeTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.codeTab;
      if (nextTab && nextTab !== activeCodeTab) {
        activeCodeTab = nextTab;
        syncCodeTab();
      }
    });
  });

  wireTablistKeys(codeTabBtns, (btn) => {
    const nextTab = btn.dataset.codeTab;
    if (nextTab && nextTab !== activeCodeTab) {
      activeCodeTab = nextTab;
      syncCodeTab();
    }
  });

  function renderCodeBlocks(approach) {
    const pseudo = Array.isArray(approach.pseudo) ? approach.pseudo : [];
    const cpp = Array.isArray(approach.cpp) ? approach.cpp : [];

    pseudoPre.innerHTML = pseudo
      .map((line, i) => `<span data-line="${i}">${esc(line) || ' '}</span>`)
      .join('');

    cppPre.innerHTML = cpp
      .map((line, i) => `<span data-line="${i}">${esc(line) || ' '}</span>`)
      .join('');
  }

  function highlightCode(step) {
    const pSet = toLineSet(step?.pseudoLine);
    const cSet = toLineSet(step?.cppLine);

    let firstPseudoOn = null;
    pseudoPre.querySelectorAll('span[data-line]').forEach((el) => {
      const on = pSet.has(Number(el.dataset.line));
      el.classList.toggle('is-on', on);
      if (on && !firstPseudoOn) firstPseudoOn = el;
    });

    let firstCppOn = null;
    cppPre.querySelectorAll('span[data-line]').forEach((el) => {
      const on = cSet.has(Number(el.dataset.line));
      el.classList.toggle('is-on', on);
      if (on && !firstCppOn) firstCppOn = el;
    });

    syncPeek();
    const targetEl = activeCodeTab === 'pseudo' ? firstPseudoOn : firstCppOn;
    if (targetEl) {
      scrollLineIntoPanel(codeBodyEl, targetEl);
    }
  }

  // Guided six-step climb
  let climbRungs = [];
  let climbIdx = 0;
  let climbRevealed = new Set();
  let climbPicks = new Map(); // rung index -> choices already tried

  function buildClimbStairs() {
    if (!climbStairsEl) return;
    if (!climbRungs.length) {
      climbStairsEl.innerHTML = '';
      return;
    }
    climbStairsEl.innerHTML = climbRungs
      .map((rung, idx) => {
        const title = cleanRungLabel(rung.label);
        return `
          <button
            type="button"
            class="stair-btn"
            data-stair="${idx}"
            aria-label="Step ${idx + 1}: ${esc(title)}"
            title="Step ${idx + 1}: ${esc(title)}"
          >
            ${esc(STAIR_NAMES[idx] || title)}
          </button>`;
      })
      .join('');
  }

  function syncClimbStairs() {
    if (!climbStairsEl) return;
    climbStairsEl.querySelectorAll('.stair-btn').forEach((btn) => {
      const idx = Number(btn.dataset.stair);
      const isCurrent = idx === climbIdx;
      const isDone = climbRevealed.has(idx);
      btn.classList.toggle('is-current', isCurrent);
      btn.classList.toggle('is-done', isDone);
      if (isCurrent) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
      if (isCurrent) {
        // on phones the row scrolls sideways: bring the current step into it
        const row = climbStairsEl;
        row.scrollLeft = btn.offsetLeft - row.offsetLeft - (row.clientWidth - btn.offsetWidth) / 2;
      }
    });
  }

  function renderClimbCode(animateNew) {
    if (!climbCodeEl || !climbEmptyEl) return;
    const total = climbRungs.length;
    if (!total) {
      climbCodeEl.innerHTML = '';
      climbCodeEl.hidden = true;
      climbEmptyEl.hidden = true;
      return;
    }

    const isRevealed = climbRevealed.has(climbIdx);
    const displayIdx = isRevealed ? climbIdx : climbIdx - 1;

    if (displayIdx < 0) {
      climbCodeEl.innerHTML = '';
      climbCodeEl.hidden = true;
      climbEmptyEl.hidden = false;
      return;
    }

    const currRung = climbRungs[displayIdx];
    const currLines = Array.isArray(currRung?.code) ? currRung.code : [];
    const prevLines =
      displayIdx > 0 && Array.isArray(climbRungs[displayIdx - 1]?.code)
        ? climbRungs[displayIdx - 1].code
        : [];
    const addedSet = isRevealed ? diffNewLines(prevLines, currLines, currRung?.added) : new Set();

    climbEmptyEl.hidden = true;
    climbCodeEl.hidden = false;

    let addedOrder = 0;
    climbCodeEl.innerHTML = currLines
      .map((line, i) => {
        const isAdded = addedSet.has(i);
        const cls = isAdded
          ? animateNew
            ? 'code-line is-added is-entering'
            : 'code-line is-added'
          : 'code-line';
        const delayAttr = isAdded && animateNew ? ` style="--line-i:${addedOrder++}"` : '';
        return `<span class="${cls}"${delayAttr}>${esc(line) || ' '}</span>`;
      })
      .join('');
  }

  function renderClimbStage({ animateReveal = false, focusTarget = null } = {}) {
    if (!climbStageEl) return;
    const total = climbRungs.length;
    if (!total) {
      climbStageEl.innerHTML = '';
      return;
    }

    const rung = climbRungs[climbIdx];
    const title = cleanRungLabel(rung.label);
    const isRevealed = climbRevealed.has(climbIdx);
    const isLast = climbIdx === total - 1;

    climbStageEl.innerHTML = `
      <h2 class="climb-question">${renderMath(rung.question || '')}</h2>
      ${
        isRevealed
          ? `
      ${rung.choices ? renderChoices(rung.choices, climbPicks.get(climbIdx) || new Set([rung.choices.findIndex((c) => c.right)])) : ''}
      <p class="climb-answer${animateReveal ? ' is-entering' : ''}">${renderMath(rung.answer || '')}</p>
      ${
        isLast
          ? `<p class="climb-done${animateReveal ? ' is-entering' : ''}">That is the whole logic in pseudocode. Next, put it together in Build.</p>`
          : ''
      }
      ${
        !isLast || climbIdx > 0
          ? `
      <div class="climb-actions">
        ${
          !isLast
            ? `<button type="button" class="pill pill-primary" data-climb-action="next"><span>Next step</span>${icon('arrowRight')}</button>`
            : ''
        }
        ${
          climbIdx > 0
            ? `<button type="button" class="pill climb-prev-btn" data-climb-action="prev">${icon('arrowLeft')}<span>Previous</span></button>`
            : ''
        }
      </div>`
          : ''
      }`
          : `
      ${rung.choices ? renderChoices(rung.choices, climbPicks.get(climbIdx) || new Set()) : ''}
      <div class="climb-actions">
        <button type="button" class="pill${rung.choices ? '' : ' pill-primary'}" data-climb-action="reveal"><span>${rung.choices ? 'Just show me' : 'Reveal answer'}</span></button>
        ${
          climbIdx > 0
            ? `<button type="button" class="pill climb-prev-btn" data-climb-action="prev">${icon('arrowLeft')}<span>Previous</span></button>`
            : ''
        }
      </div>`
      }
    `;

    if (stepsNextBtn) {
      const finishReady = isLast && isRevealed;
      stepsNextBtn.classList.toggle('pill-primary', finishReady);
    }

    if (focusTarget) {
      const el = climbStageEl.querySelector(`[data-climb-action="${focusTarget}"]`);
      el?.focus({ preventScroll: true });
    }
  }

  function renderClimb({ animateReveal = false, focusTarget = null } = {}) {
    syncClimbStairs();
    renderClimbStage({ animateReveal, focusTarget });
    renderClimbCode(animateReveal);
  }

  function initClimb(approach) {
    climbRungs = Array.isArray(approach.ladder) ? approach.ladder : [];
    climbIdx = 0;
    climbRevealed = new Set();
    climbPicks = new Map();
    buildClimbStairs();
    renderClimb();
  }

  if (climbStairsEl) {
    climbStairsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-stair]');
      if (!btn) return;
      const nextIdx = Number(btn.dataset.stair);
      if (nextIdx >= 0 && nextIdx < climbRungs.length) {
        climbIdx = nextIdx;
        renderClimb({ animateReveal: climbRevealed.has(climbIdx) });
      }
    });

    climbStairsEl.addEventListener('keydown', (e) => {
      const btn = e.target.closest('[data-stair]');
      if (!btn) return;
      const btns = Array.from(climbStairsEl.querySelectorAll('[data-stair]'));
      const cur = btns.indexOf(btn);
      if (cur < 0) return;
      let target = -1;
      if (e.key === 'ArrowRight') target = (cur + 1) % btns.length;
      else if (e.key === 'ArrowLeft') target = (cur - 1 + btns.length) % btns.length;
      else if (e.key === 'Home') target = 0;
      else if (e.key === 'End') target = btns.length - 1;
      if (target < 0) return;
      e.preventDefault();
      btns[target].focus();
      climbIdx = target;
      renderClimb({ animateReveal: climbRevealed.has(climbIdx) });
    });
  }

  if (climbStageEl) {
    climbStageEl.addEventListener('click', (e) => {
      const choice = e.target.closest('[data-choice]');
      if (choice && !climbRevealed.has(climbIdx)) {
        const i = Number(choice.dataset.choice);
        const picks = climbPicks.get(climbIdx) || new Set();
        picks.add(i);
        climbPicks.set(climbIdx, picks);
        if (climbRungs[climbIdx].choices[i].right) {
          climbRevealed.add(climbIdx);
          renderClimb({ animateReveal: true, focusTarget: climbIdx === climbRungs.length - 1 ? null : 'next' });
        } else {
          renderClimb();
          climbStageEl.querySelector(`[data-choice="${i}"]`)?.focus({ preventScroll: true });
        }
        return;
      }
      const btn = e.target.closest('[data-climb-action]');
      if (!btn) return;
      const action = btn.dataset.climbAction;
      if (action === 'reveal') {
        climbRevealed.add(climbIdx);
        const isLast = climbIdx === climbRungs.length - 1;
        renderClimb({ animateReveal: true, focusTarget: isLast ? null : 'next' });
      } else if (action === 'next' && climbIdx < climbRungs.length - 1) {
        climbIdx++;
        const alreadyOpen = climbRevealed.has(climbIdx);
        renderClimb({
          animateReveal: alreadyOpen,
          focusTarget: alreadyOpen ? (climbIdx < climbRungs.length - 1 ? 'next' : null) : 'reveal'
        });
      } else if (action === 'prev' && climbIdx > 0) {
        climbIdx--;
        renderClimb({ animateReveal: false });
      }
    });
  }

  function mountApproach(idx) {
    const approach = approaches[idx];
    if (!approach) return;
    activeApproachIdx = idx;

    approachBtns.forEach((btn, i) => {
      const active = i === idx;
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('aria-pressed', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });

    const hasWasteful = Boolean(wastefulNote && wastefulBody && approach.wasteful);
    if (wastefulNote && wastefulBody) {
      wastefulBody.innerHTML = hasWasteful ? renderMath(approach.wasteful) : '';
      wastefulNote.hidden = !hasWasteful;
    }

    const hasIdea = Boolean(ideaEl && approach.idea);
    if (ideaEl) {
      ideaEl.innerHTML = hasIdea ? renderMath(approach.idea) : '';
      ideaEl.hidden = !hasIdea;
    }

    if (watchContext) {
      watchContext.hidden = !hasWasteful && !hasIdea;
    }

    initClimb(approach);
    renderCodeBlocks(approach);
    syncCodeTab();

    breakItMountedIdx = -1;
    if (activeChapter === 'build') {
      ensureBuildMounted();
    }

    place.approach = idx;
    place.approachName = approaches.length > 1 ? approach.name : '';

    const initialInput =
      restoring && place.input !== undefined
        ? place.input
        : problem.defaultInput !== undefined
          ? problem.defaultInput
          : problem.defaultNumbers !== undefined
            ? problem.defaultNumbers
            : typeof problem.makeInput === 'function'
              ? problem.makeInput()
              : undefined;

    if (!player) {
      player = createPlayer(playerBox, {
        approach,
        initialInput,
        makeInput: problem.makeInput,
        onStepChange: (step, stepIdx, total, input) => {
          highlightCode(step);
          place.total = total;
          if (!restoring) {
            Object.assign(place, { step: stepIdx, input });
            setLast(place);
          } else if (place.input === undefined) {
            place.input = input;
          }
        }
      });
    } else {
      player.loadApproach(approach, initialInput, problem.makeInput);
    }
  }

  approachBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextIdx = Number(btn.dataset.approach);
      if (nextIdx !== activeApproachIdx) {
        mountApproach(nextIdx);
      }
    });
  });

  wireTablistKeys(approachBtns, (btn) => {
    const nextIdx = Number(btn.dataset.approach);
    if (nextIdx !== activeApproachIdx) {
      mountApproach(nextIdx);
    }
  });

  copyBtn.addEventListener('click', () => {
    const approach = approaches[activeApproachIdx];
    const code = Array.isArray(approach?.cpp) ? approach.cpp.join('\n') : '';
    if (!code) return;
    const labelSpan = copyBtn.querySelector('span');
    copyText(code)
      .then(() => {
        if (labelSpan) labelSpan.textContent = 'Copied!';
        if (copyTimer !== null) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          if (labelSpan) labelSpan.textContent = 'Copy C++';
          copyTimer = null;
        }, 1600);
      })
      .catch(() => {
        if (labelSpan) labelSpan.textContent = 'Copy failed';
      });
  });

  solvedBtn.addEventListener('click', () => {
    const nextSolved = toggleSolved(problem.slug);
    solvedBtn.setAttribute('aria-pressed', String(nextSolved));
    solvedBtn.innerHTML = `${icon('check')}<span>${nextSolved ? 'Solved' : 'Mark solved'}</span>`;
  });

  syncChapterChrome();

  if (approaches.length > 0) {
    const startStep = place.step;
    mountApproach(approaches[place.approach] ? place.approach : 0);
    restoring = false;
    if (saved && startStep > 0) {
      player.goToStep(startStep);
    }
    place.section = activeChapter;
    setLast(place);
  } else {
    restoring = false;
    place.section = activeChapter;
    setLast(place);
  }

  return function cleanup() {
    if (relayoutRaf !== null) {
      window.cancelAnimationFrame(relayoutRaf);
      relayoutRaf = null;
    }
    if (player) {
      player.destroy();
      player = null;
    }
    if (copyTimer !== null) {
      window.clearTimeout(copyTimer);
      copyTimer = null;
    }
  };
}
