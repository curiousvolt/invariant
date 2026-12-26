import { icon } from './icons.js';
import { esc, renderMath } from './math.js';
import { renderChoices } from './choices.js';
import { isSolved, toggleSolved, getLast, setLast } from './store.js';
import { createPlayer } from './player.js';
import { createBlocks } from './blocks.js';
import { createFocusMode } from './focus.js';
import { createBreakIt } from './breakit.js';

// A lesson has three modes and nothing around them. The ids are the ones saved in dsa:last.
const MODES = [
  { id: 'watch', label: 'Play' },
  { id: 'steps', label: 'Reason' },
  { id: 'build', label: 'Build' }
];

// Places saved by earlier versions of the page still open the right mode.
function sectionToChapter(raw) {
  if (raw === 'steps' || raw === 'sec-ladder') return 'steps';
  if (raw === 'build' || raw === 'sec-blocks' || raw === 'sec-breakit') return 'build';
  return 'watch';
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
  let finished = false; // came here from Build, so the next lesson is the next thing to do

  // "Continue where you left off": keep the exact dsa:last shape; old section IDs still work.
  const last = getLast();
  const saved = last && last.slug === problem.slug ? last : null;
  const usualInput = problem.defaultInput ?? problem.defaultNumbers ?? problem.makeInput?.();
  if (saved && !sameShape(saved.input, usualInput)) {
    saved.input = undefined;
    saved.step = 0;
  }
  const initialChapter = saved && (resume || saved.section) ? sectionToChapter(saved.section) : 'watch';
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

  const panel = (id, body) => `
        <section class="chapter-panel" id="panel-${id}" role="tabpanel" aria-labelledby="tab-${id}" data-chapter-panel="${id}"${activeChapter === id ? '' : ' hidden'}>
          ${body}
        </section>`;

  root.innerHTML = `
    <article class="lesson">
      <header class="lesson-head table">
        <a class="tb-btn is-square" href="#/${topic ? `topic/${esc(topic.id)}` : 'topics'}" aria-label="Back to ${esc(topic ? topic.name : 'all topics')}">${icon('arrowLeft')}</a>
        <div class="lesson-name">
          <h1>${esc(problem.title)}</h1>
          ${topic ? `<p>${esc(topic.name)}${currentPos >= 0 ? `, ${currentPos + 1} of ${problems.length}` : ''}</p>` : ''}
        </div>
        <button type="button" class="tb-btn" data-focus-panel hidden>${icon('code')}<span></span></button>
        <button type="button" class="tb-btn" data-focus-open></button>
      </header>

      <div class="lesson-modes">
        <div class="modes" role="tablist" aria-label="Lesson modes">
          ${MODES.map(
            (m) => `<button type="button" role="tab" id="tab-${m.id}" data-chapter-tab="${m.id}" aria-controls="panel-${m.id}">${m.label}</button>`
          ).join('')}
        </div>
      </div>

      <div class="player-box table"></div>

      <div class="lesson-panel">
        ${
          hasMultipleApproaches
            ? `
        <div class="approach-strip" role="tablist" aria-label="Approaches">
          ${approaches
            .map((ap, idx) => `<button type="button" role="tab" class="text-tab" data-approach="${idx}">${esc(ap.name)}</button>`)
            .join('')}
        </div>`
            : ''
        }

        ${panel('watch', `
          <div class="settled" data-settled hidden>
          <h2>What it costs</h2>
          <div class="cost-rows">
            <div><p class="cost-val">${renderMath(problem.cost?.time || '')}<small>time</small></p><p class="cost-note">${renderMath(problem.cost?.timeExplain || '')}</p></div>
            <div><p class="cost-val">${renderMath(problem.cost?.space || '')}<small>space</small></p><p class="cost-note">${renderMath(problem.cost?.spaceExplain || '')}</p></div>
          </div>
          ${
            slips.length > 0
              ? `<h2>Where people slip</h2><ul class="slips-list">${slips.map((x) => `<li>${renderMath(x)}</li>`).join('')}</ul>`
              : ''
          }
          <h2>Make it yours</h2>
          <div class="action-row practice-row">
            <button type="button" class="solve-btn" data-action="toggle-solved" aria-pressed="${solvedInitial}">
              ${icon('check')}<span>${solvedInitial ? 'Solved' : 'Mark solved'}</span>
            </button>
            ${
              problem.links?.practice
                ? `<a class="pill" href="${esc(problem.links.practice)}" target="_blank" rel="noopener"><span>Practise on takeUforward</span>${icon('arrowUpRight')}</a>`
                : ''
            }
            ${
              problem.links?.blog
                ? `<a class="pill is-plain" href="${esc(problem.links.blog)}" target="_blank" rel="noopener"><span>Read their article</span>${icon('arrowUpRight')}</a>`
                : ''
            }
          </div>
          </div>
          <div class="play-body" data-play-body>
          <p class="lesson-task">${renderMath(problem.summary)}</p>
          <div class="watch-notes" hidden>
            <p data-approach-idea hidden></p>
            <p class="wasteful-note" data-wasteful-body hidden></p>
          </div>
          <div class="ask-box" data-play-ask hidden></div>
          <div class="code-head">
            <h2>The same step in code</h2>
            <div class="code-tabs" role="tablist" aria-label="Code view">
              <button type="button" role="tab" class="text-tab" data-code-tab="pseudo">Pseudocode</button>
              <button type="button" role="tab" class="text-tab" data-code-tab="cpp">C++</button>
            </div>
          </div>
          <div class="code-panel" aria-label="Synced code">
            <pre class="code-pre" data-code="pseudo"></pre>
            <pre class="code-pre" data-code="cpp" hidden></pre>
          </div>
          <button type="button" class="link-btn copy-cpp-btn" data-action="copy-cpp" hidden>${icon('copy')}<span>Copy C++</span></button>
          <dl class="vars" data-play-vars aria-label="Current variables" hidden></dl>
          <div class="call-stack" data-play-stack hidden></div>
          </div>
          <details class="why">
            <summary><span>Why this matters</span>${icon('chevronDown')}</summary>
          <p class="idea-hook">${renderMath(problem.whyCare?.hook || '')}</p>
          ${
            guess
              ? `
          <div class="guess-panel">
            <h3>${renderMath(guess.question)}</h3>
            <div class="guess-choices" role="group" aria-label="Answer choices">
              ${(guess.choices || [])
                .map((choice, idx) => `<button type="button" class="guess-choice" data-guess-choice="${idx}" aria-pressed="false">${renderMath(choice)}</button>`)
                .join('')}
            </div>
            <div class="guess-reveal" hidden aria-live="polite">
              <strong data-guess-verdict></strong>
              <p data-guess-explain></p>
            </div>
          </div>`
              : ''
          }
          ${
            uses.length > 0
              ? `
          <ul class="uses-list">
            ${uses.map((u) => `<li><h3>${renderMath(u.title)}</h3><p>${renderMath(u.detail)}</p></li>`).join('')}
          </ul>`
              : ''
          }
          ${problem.history ? `<div class="idea-block"><h3>A bit of history</h3><p>${renderMath(problem.history)}</p></div>` : ''}
          ${
            story
              ? `<div class="idea-block"><h3>${renderMath(storyTitle)}</h3><p>${renderMath(story.text || '')}</p></div>`
              : ''
          }
          </details>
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
        `)}

        ${panel('steps', `
          <div class="climb-top">
            <div class="climb-stairs" role="group" aria-label="Questions"></div>
            <span class="climb-count" data-climb-count></span>
          </div>
          <div class="climb-stage" aria-live="polite"></div>
          <div class="climb-code-panel code-panel" aria-label="Growing pseudocode">
            <pre class="code-pre" data-climb-code></pre>
            <p class="climb-code-empty" data-climb-empty hidden>Your pseudocode grows here, a few lines with each answer.</p>
          </div>
        `)}

        ${panel('build', `
          <div class="build-stack">
            <div class="blocks-box"></div>
            ${
              quiz.length > 0
                ? `
            <div class="blocks-invite">
              <div class="blocks-invite-main">
                <h2 class="blocks-title">Quick test</h2>
                <p class="blocks-invite-text">${quiz.length} short questions, one at a time, to check the idea has stuck.</p>
              </div>
              <button type="button" data-quiz-open><span>Start the test</span>${icon('arrowRight')}</button>
            </div>
            <dialog class="quiz-full table" aria-label="Quick test">
              <button type="button" class="tb-btn quiz-close" data-quiz-close>${icon('close')}<span>Close</span></button>
              <div class="quiz" data-quiz></div>
            </dialog>`
                : ''
            }
            <div class="breakit-box" hidden></div>
          </div>
        `)}
      </div>

      <div class="lesson-foot"></div>
    </article>
  `;

  const lessonEl = root.querySelector('.lesson');
  const leaveFocus = createFocusMode(lessonEl);

  const panelEl = root.querySelector('.lesson-panel');
  const settledEl = root.querySelector('[data-settled]');
  const playBodyEl = root.querySelector('[data-play-body]');
  const footEl = root.querySelector('.lesson-foot');
  const chapterTabs = Array.from(root.querySelectorAll('[data-chapter-tab]'));
  const chapterPanels = Array.from(root.querySelectorAll('[data-chapter-panel]'));
  const approachBtns = Array.from(root.querySelectorAll('[data-approach]'));
  const watchNotes = root.querySelector('.watch-notes');
  const wastefulBody = root.querySelector('[data-wasteful-body]');
  const ideaEl = root.querySelector('[data-approach-idea]');
  const playerBox = root.querySelector('.player-box');
  const codeBodyEl = root.querySelector('#panel-watch .code-panel');
  const codeTabBtns = Array.from(root.querySelectorAll('[data-code-tab]'));
  const pseudoPre = root.querySelector('[data-code="pseudo"]');
  const cppPre = root.querySelector('[data-code="cpp"]');
  const copyBtn = root.querySelector('[data-action="copy-cpp"]');
  const climbStairsEl = root.querySelector('.climb-stairs');
  const climbStageEl = root.querySelector('.climb-stage');
  const climbCodeEl = root.querySelector('[data-climb-code]');
  const climbEmptyEl = root.querySelector('[data-climb-empty]');
  const climbCountEl = root.querySelector('[data-climb-count]');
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
    const state = (i) => (i === quizAt ? 'is-on' : i < quizAt ? 'is-flat' : 'is-up');
    quizEl.innerHTML = `
      <div class="quiz-head">
        <div class="tick-row" aria-hidden="true">${quiz.map((_, i) => `<span class="tick ${state(i)}"></span>`).join('')}</div>
        <span class="quiz-count">${done ? 'Done' : `Question ${quizAt + 1} of ${quiz.length}`}</span>
      </div>
      ${
        done
          ? `<h2 class="quiz-q">${score} of ${quiz.length} right on the first try</h2>`
          : `<h2 class="quiz-q">${renderMath(quiz[quizAt].q)}</h2>
             ${renderChoices(quiz[quizAt].choices, quizPicks[quizAt])}`
      }
      <div class="quiz-actions">
        ${
          done
            ? '<button type="button" data-quiz-act="again">Try again</button>'
            : `<button type="button" class="tb-btn" data-quiz-act="back"${quizAt === 0 ? ' disabled' : ''}>Back</button>
               <button type="button" class="pill-primary" data-quiz-act="next"${answered(quizAt) ? '' : ' disabled'}>${quizAt === quiz.length - 1 ? 'See score' : 'Next question'}</button>`
        }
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

  const atEnd = () => place.total > 0 && place.step >= place.total - 1;

  const FOOT = {
    watch: { next: ['steps', 'Next: Reason'] },
    steps: { back: ['watch', 'Play'], next: ['build', 'Next: Build'] },
    build: { back: ['steps', 'Reason'], next: ['finish', 'Finish'] }
  };

  // Back is plain text. Next turns orange when it is the natural thing to press.
  function syncFoot() {
    const { back, next } = FOOT[activeChapter];
    const settled = activeChapter === 'watch' && atEnd();
    lessonEl.toggleAttribute('data-finished', settled && finished);
    const climbDone = climbRungs.length > 0 && climbIdx === climbRungs.length - 1 && climbRevealed.has(climbIdx);
    const ready = settled || (activeChapter === 'steps' && climbDone);
    const nextHtml =
      settled && finished && nextProb
        ? `<a class="pill pill-primary" href="#/p/${encodeURIComponent(nextProb.slug)}"><span>Next: ${esc(nextProb.title)}</span>${icon('arrowRight')}</a>`
        : `<button type="button" class="${ready ? 'pill-primary' : ''}" data-goto-chapter="${next[0]}"><span>${next[1]}</span>${icon('arrowRight')}</button>`;
    footEl.innerHTML = `
      ${back ? `<button type="button" class="link-btn" data-goto-chapter="${back[0]}">${icon('arrowLeft')}<span>${back[1]}</span></button>` : ''}
      ${nextHtml}`;
  }

  // Once every tile is settled, Play swaps the code for the costs, the slips and the practice links.
  function syncSettled() {
    const end = atEnd();
    if (settledEl.hidden === !end) return;
    settledEl.hidden = !end;
    playBodyEl.hidden = end;
    panelEl.scrollTop = 0;
  }

  function syncChapterChrome() {
    lessonEl.dataset.chapter = activeChapter;
    chapterTabs.forEach((tab) => {
      const on = tab.dataset.chapterTab === activeChapter;
      tab.setAttribute('aria-selected', String(on));
      tab.setAttribute('tabindex', on ? '0' : '-1');
    });
    chapterPanels.forEach((el) => {
      el.hidden = el.dataset.chapterPanel !== activeChapter;
    });
    syncFoot();
  }

  function setChapter(nextId, { scroll = false, save = true } = {}) {
    if (!MODES.some((m) => m.id === nextId)) return;
    if (nextId !== 'watch' && player) player.pause();

    activeChapter = nextId;
    syncChapterChrome();
    panelEl.scrollTop = 0;

    if (player) {
      // the table is hidden outside Play on narrow screens, so measure it again
      player.relayout(true);
      if (relayoutRaf !== null) window.cancelAnimationFrame(relayoutRaf);
      relayoutRaf = window.requestAnimationFrame(() => {
        relayoutRaf = null;
        if (player) player.relayout(false);
        scrollActiveCodeLine();
      });
    }
    if (nextId === 'build') ensureBuildMounted();

    if (save && !restoring) {
      place.section = activeChapter;
      setLast(place);
    }
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Play opens on the first step. Only playing to the end, or Finish in Build, shows the ending.
  function restartIfDone(nextId) {
    if (nextId !== 'watch' || !atEnd()) return;
    finished = false;
    player?.goToStep(0);
  }

  chapterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      restartIfDone(tab.dataset.chapterTab);
      setChapter(tab.dataset.chapterTab);
    });
  });

  wireTablistKeys(chapterTabs, (tab) => {
    restartIfDone(tab.dataset.chapterTab);
    setChapter(tab.dataset.chapterTab);
  });

  footEl.addEventListener('click', (e) => {
    const target = e.target.closest('[data-goto-chapter]')?.dataset.gotoChapter;
    if (!target) return;
    if (target === 'finish') {
      finished = true;
      player?.goToStep(Infinity);
    }
    restartIfDone(target);
    setChapter(target === 'finish' ? 'watch' : target, { scroll: true });
    (chapterTabs.find((t) => t.getAttribute('aria-selected') === 'true') || footEl.querySelector('button, a'))?.focus({ preventScroll: true });
  });

  // Arrow keys step the animation from anywhere that does not use them itself
  const onArrow = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || document.querySelector('dialog[open]')) return;
    if (!playerBox.offsetParent || e.target.closest?.('input, textarea, pre, [role="slider"], [role="tablist"], .climb-stairs, .breakit-box')) return;
    e.preventDefault();
    playerBox.querySelector(`[data-action="${e.key === 'ArrowRight' ? 'next' : 'prev'}"]`).click();
  };
  document.addEventListener('keydown', onArrow);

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
  function syncCodeTab() {
    const showPseudo = activeCodeTab === 'pseudo';
    pseudoPre.hidden = !showPseudo;
    cppPre.hidden = showPseudo;
    copyBtn.hidden = showPseudo;
    codeTabBtns.forEach((btn) => {
      const isActive = btn.dataset.codeTab === activeCodeTab;
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
    });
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
        const title = STAIR_NAMES[idx] || cleanRungLabel(rung.label);
        return `<button type="button" class="tick stair-btn" data-stair="${idx}" aria-label="Question ${idx + 1}: ${esc(title)}" title="${esc(title)}"></button>`;
      })
      .join('');
  }

  function syncClimbStairs() {
    if (!climbStairsEl) return;
    climbCountEl.textContent = climbRungs.length ? `Question ${climbIdx + 1} of ${climbRungs.length}` : '';
    climbStairsEl.querySelectorAll('.stair-btn').forEach((btn) => {
      const idx = Number(btn.dataset.stair);
      const isCurrent = idx === climbIdx;
      const isDone = climbRevealed.has(idx);
      btn.classList.toggle('is-on', isCurrent);
      btn.classList.toggle('is-flat', isDone && !isCurrent);
      btn.classList.toggle('is-up', !isDone && !isCurrent);
      if (isCurrent) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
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
          ? `<p class="climb-done${animateReveal ? ' is-entering' : ''}">That is the whole logic in pseudocode. Now put it together in Build.</p>`
          : ''
      }
      ${
        !isLast || climbIdx > 0
          ? `
      <div class="climb-actions">
        ${
          !isLast
            ? `<button type="button" class="pill pill-primary" data-climb-action="next"><span>Next question</span>${icon('arrowRight')}</button>`
            : ''
        }
        ${
          climbIdx > 0
            ? `<button type="button" class="link-btn climb-prev-btn" data-climb-action="prev">${icon('arrowLeft')}<span>Previous</span></button>`
            : ''
        }
      </div>`
          : ''
      }`
          : `
      ${rung.choices ? renderChoices(rung.choices, climbPicks.get(climbIdx) || new Set()) : ''}
      <div class="climb-actions">
        <button type="button" class="${rung.choices ? 'is-quiet' : 'pill-primary'}" data-climb-action="reveal"><span>${rung.choices ? 'Just show me' : 'Reveal answer'}</span></button>
        ${
          climbIdx > 0
            ? `<button type="button" class="link-btn climb-prev-btn" data-climb-action="prev">${icon('arrowLeft')}<span>Previous</span></button>`
            : ''
        }
      </div>`
      }
    `;

    syncFoot();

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
      btn.setAttribute('tabindex', active ? '0' : '-1');
    });

    ideaEl.innerHTML = renderMath(approach.idea || '');
    ideaEl.hidden = !approach.idea;
    const wasteful = hasMultipleApproaches && approach.wasteful;
    wastefulBody.innerHTML = renderMath(wasteful || '');
    wastefulBody.hidden = !wasteful;
    watchNotes.hidden = ideaEl.hidden && wastefulBody.hidden;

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
        panel: {
          vars: root.querySelector('[data-play-vars]'),
          stack: root.querySelector('[data-play-stack]'),
          ask: root.querySelector('[data-play-ask]')
        },
        onStepChange: (step, stepIdx, total, input) => {
          highlightCode(step);
          place.total = total;
          place.step = restoring ? place.step : stepIdx;
          if (!restoring) {
            Object.assign(place, { step: stepIdx, input });
            setLast(place);
          } else if (place.input === undefined) {
            place.input = input;
          }
          if (restoring) return;
          syncSettled();
          syncFoot();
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

  if (approaches.length > 0) {
    // a lesson left on its last step opens at the beginning, not on the ending
    if (atEnd()) place.step = 0;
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

  syncSettled();
  setChapter(activeChapter, { save: false });

  return function cleanup() {
    leaveFocus();
    document.removeEventListener('keydown', onArrow);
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
