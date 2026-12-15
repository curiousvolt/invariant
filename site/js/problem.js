import { icon } from './icons.js';
import { art } from './art.js';
import { esc, renderMath } from './math.js';
import { isSolved, toggleSolved, getLast, setLast } from './store.js';
import { createWriter } from './write.js';
import { oneRoadArt, wastefulArt } from './cardart.js';
import { createPlayer } from './player.js';
import { createPuzzle } from './puzzle.js';
import { createBreakIt } from './breakit.js';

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

const USE_ICONS = ['compass', 'layers', 'cpu', 'sparkles'];

export function renderProblemPage(root, problem, topic, { resume = false } = {}) {
  const approaches = Array.isArray(problem.approaches) ? problem.approaches : [];
  let activeApproachIdx = 0;
  let activeCodeTab = 'pseudo';
  let player = null;
  let copyTimer = null;

  // "Continue where you left off": remember approach, step, input and section.
  const last = getLast();
  const saved = last && last.slug === problem.slug ? last : null;
  const place = {
    slug: problem.slug,
    title: problem.title,
    approach: saved?.approach || 0,
    approachName: saved?.approachName || '',
    step: saved?.step || 0,
    total: saved?.total || 0,
    input: saved?.input,
    section: saved?.section || ''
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
  const guess = problem.guessFirst || null;

  root.innerHTML = `
    <article class="page-enter">
      <header class="problem-header">
        ${
          topic
            ? `<a class="pill" href="#/topic/${esc(topic.id)}">${icon('arrowLeft')}<span>${esc(topic.name)}</span></a>`
            : ''
        }
        <h1>${esc(problem.title)}</h1>
        <p class="problem-summary">${renderMath(problem.summary)}</p>
      </header>

      <section class="section" id="sec-why" aria-label="Why should you care">
        <div class="info-card why-card${problem.art?.why ? ' has-art' : ''}">
          ${art(problem, 'why')}
          <div class="card-head">
            <span class="card-icon">${icon('lightbulb')}</span>
            <h2 class="card-title">Why should you care</h2>
          </div>
          <p class="card-body">${renderMath(problem.whyCare?.hook || '')}</p>
        </div>

        <div class="uses-grid">
          ${uses
            .map(
              (u, idx) => `
            <div class="info-card">
              <div class="card-head">
                <span class="card-icon">${icon(USE_ICONS[idx % USE_ICONS.length])}</span>
                <h3 class="card-title">${renderMath(u.title)}</h3>
              </div>
              <p class="card-body">${renderMath(u.detail)}</p>
            </div>
          `
            )
            .join('')}
        </div>

        ${
          story
            ? `
          <div class="info-card story-card${problem.art?.story ? ' has-art' : ''}">
            ${art(problem, 'story')}
            <div class="card-head">
              <span class="card-icon">${icon('book')}</span>
              <h3 class="card-title">${renderMath(story.title || 'Where this idea lives')}</h3>
            </div>
            <p class="card-body">${renderMath(story.text || '')}</p>
          </div>
        `
            : ''
        }
      </section>

      ${
        guess
          ? `
        <section class="section" id="sec-guess" aria-label="Guess first">
          <div class="info-card guess-card${problem.art?.guess ? ' has-art' : ''}">
            ${art(problem, 'guess')}
            <div class="card-head">
              <span class="card-icon">${icon('help')}</span>
              <h2 class="card-title">Guess first</h2>
            </div>
            <p class="card-body guess-question">${renderMath(guess.question)}</p>
            <div class="guess-choices" role="group" aria-label="Answer choices">
              ${(guess.choices || [])
                .map(
                  (choice, idx) => `
                <button type="button" class="guess-choice" data-guess-choice="${idx}">
                  ${renderMath(choice)}
                </button>
              `
                )
                .join('')}
            </div>
            <div class="info-card guess-reveal" hidden aria-live="polite">
              <div class="card-head">
                <span class="card-icon" data-guess-icon></span>
                <h3 class="card-title" data-guess-verdict></h3>
              </div>
              <p class="card-body" data-guess-explain></p>
            </div>
          </div>
        </section>
      `
          : ''
      }

      <section class="section" id="sec-watch">
        <h2>${icon('eye')}<span>Watch it work</span></h2>
        <div class="approach-bar">
          ${
            hasMultipleApproaches
              ? `
            <div class="approach-tabs" role="tablist" aria-label="Approaches">
              ${approaches
                .map(
                  (ap, idx) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${idx === 0}"
                  aria-pressed="${idx === 0}"
                  data-approach="${idx}"
                >${esc(ap.name)}</button>
              `
                )
                .join('')}
            </div>
            <div class="info-card wasteful-card has-art" hidden>
              <span class="art-slot" data-wasteful-art></span>
              <div class="card-head">
                <span class="card-icon">${icon('lightbulb')}</span>
                <h3 class="card-title">Why we can do better</h3>
              </div>
              <p class="card-body" data-wasteful-body></p>
            </div>
          `
              : problem.onlyOneNote
                ? `
            <div class="info-card has-art">
              ${oneRoadArt(problem)}
              <div class="card-head">
                <span class="card-icon">${icon('info')}</span>
                <h3 class="card-title">One core approach</h3>
              </div>
              <p class="card-body">${renderMath(problem.onlyOneNote)}</p>
            </div>
          `
                : ''
          }
          <p class="approach-note" data-approach-idea hidden></p>
        </div>

        <div class="watch-workbench">
          <div class="code-peek" aria-hidden="true"></div>
          <div class="player-box"></div>
          <div class="code-panel" aria-label="Synced code">
            <div class="code-panel-head">
              <div class="code-tabs" role="tablist" aria-label="Code view">
                <button
                  type="button"
                  role="tab"
                  class="code-tab"
                  data-code-tab="pseudo"
                  aria-selected="true"
                  aria-pressed="true"
                >Pseudocode</button>
                <button
                  type="button"
                  role="tab"
                  class="code-tab"
                  data-code-tab="cpp"
                  aria-selected="false"
                  aria-pressed="false"
                >C++</button>
              </div>
              <button type="button" class="copy-cpp-btn" data-action="copy-cpp">${icon('copy')}<span>Copy C++</span></button>
            </div>
            <div class="code-panel-body">
              <pre class="code-pre" data-code="pseudo"></pre>
              <pre class="code-pre" data-code="cpp" hidden></pre>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="sec-ladder">
        <div class="ladder-header">
          <h2>${icon('layers')}<span>Turn your idea into code</span></h2>
          <div class="ladder-actions">
            <button type="button" data-action="toggle-all">Reveal all</button>
          </div>
        </div>
        <div class="ladder"></div>
      </section>

      <section class="section" id="sec-puzzle">
        <h2>${icon('puzzle')}<span>Your turn</span></h2>
        <div class="puzzle-box"></div>
        <div class="write-box"></div>
        <div class="breakit-box" hidden></div>
      </section>

      <section class="section" id="sec-wrap">
        <h2>${icon('alert')}<span>Where people slip, cost &amp; next steps</span></h2>
        <div class="info-card slips-card">
          <div class="card-head">
            <span class="card-icon">${icon('alert')}</span>
            <h3 class="card-title">Where people slip</h3>
          </div>
          <ul class="slips-list">
            ${slips.map((s) => `<li class="slip-item">${renderMath(s)}</li>`).join('')}
          </ul>
        </div>
        <div class="cost-grid">
          <div class="info-card cost-card">
            <div class="card-head">
              <span class="card-icon">${icon('clock')}</span>
              <h3 class="card-title">Time complexity</h3>
            </div>
            <div class="cost-val">${renderMath(problem.cost?.time || '')}</div>
            <p class="card-body">${renderMath(problem.cost?.timeExplain || '')}</p>
          </div>
          <div class="info-card cost-card">
            <div class="card-head">
              <span class="card-icon">${icon('cpu')}</span>
              <h3 class="card-title">Space complexity</h3>
            </div>
            <div class="cost-val">${renderMath(problem.cost?.space || '')}</div>
            <p class="card-body">${renderMath(problem.cost?.spaceExplain || '')}</p>
          </div>
        </div>
        <div class="action-row">
          ${
            problem.links?.practice
              ? `<a class="pill pill-primary" href="${esc(problem.links.practice)}" target="_blank" rel="noopener"><span>Practice on takeUforward</span>${icon('arrowUpRight')}</a>`
              : ''
          }
          ${
            problem.links?.blog
              ? `<a class="pill" href="${esc(problem.links.blog)}" target="_blank" rel="noopener">${icon('book')}<span>Read takeUforward article</span>${icon('arrowUpRight')}</a>`
              : ''
          }
          <button type="button" data-action="toggle-solved" aria-pressed="${solvedInitial}">
            ${icon('check')}<span>${solvedInitial ? 'Solved' : 'Mark solved'}</span>
          </button>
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
      </section>
    </article>
  `;

  const wastefulCard = root.querySelector('.wasteful-card');
  const wastefulBody = root.querySelector('[data-wasteful-body]');
  const ideaEl = root.querySelector('[data-approach-idea]');
  const playerBox = root.querySelector('.player-box');
  const codeBodyEl = root.querySelector('.code-panel-body');
  const codeTabBtns = Array.from(root.querySelectorAll('[data-code-tab]'));
  const pseudoPre = root.querySelector('[data-code="pseudo"]');
  const cppPre = root.querySelector('[data-code="cpp"]');
  const copyBtn = root.querySelector('[data-action="copy-cpp"]');
  const ladderEl = root.querySelector('.ladder');
  const ladderToggleBtn = root.querySelector('[data-action="toggle-all"]');
  const puzzleBox = root.querySelector('.puzzle-box');
  const breakItBox = root.querySelector('.breakit-box');
  const solvedBtn = root.querySelector('[data-action="toggle-solved"]');
  const peekEl = root.querySelector('.code-peek');
  const writeBox = root.querySelector('.write-box');
  const wastefulArtEl = root.querySelector('[data-wasteful-art]');
  const tabBtns = Array.from(root.querySelectorAll('[data-approach]'));

  // Guess first interaction
  if (guess) {
    const choiceBtns = Array.from(root.querySelectorAll('[data-guess-choice]'));
    const revealEl = root.querySelector('.guess-reveal');
    const iconEl = root.querySelector('[data-guess-icon]');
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
        if (iconEl) iconEl.innerHTML = icon(isCorrect ? 'check' : 'lightbulb');
        if (verdictEl) {
          verdictEl.textContent = isCorrect ? 'Spot on!' : 'Surprising, right?';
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
    });
    const activePre = showPseudo ? pseudoPre : cppPre;
    const firstOn = activePre.querySelector('span.is-on');
    syncPeek();
    if (firstOn) {
      scrollLineIntoPanel(codeBodyEl, firstOn);
    }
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

  function syncLadderToggleLabel() {
    const triggers = Array.from(ladderEl.querySelectorAll('.rung-trigger'));
    const allOpen = triggers.length > 0 && triggers.every((t) => t.getAttribute('aria-expanded') === 'true');
    ladderToggleBtn.textContent = allOpen ? 'Hide all' : 'Reveal all';
  }

  function renderLadder(approach) {
    const rungs = Array.isArray(approach.ladder) ? approach.ladder : [];
    ladderEl.innerHTML = rungs
      .map((rung, idx) => {
        const addedSet = new Set(Array.isArray(rung.added) ? rung.added : []);
        const codeLines = Array.isArray(rung.code) ? rung.code : [];
        return `
          <div class="rung" data-rung="${idx}">
            <button type="button" class="rung-trigger" aria-expanded="false">
              <span class="rung-head">
                <span class="rung-label">${esc(rung.label)}</span>
                <span class="rung-q">${renderMath(rung.question)}</span>
              </span>
              <span class="rung-chevron" aria-hidden="true">${icon('chevronDown')}</span>
            </button>
            <div class="rung-body" hidden>
              <p class="rung-answer">${renderMath(rung.answer)}</p>
              <pre class="rung-code">${codeLines
                .map(
                  (line, lineIdx) =>
                    `<span class="code-line${addedSet.has(lineIdx) ? ' is-added' : ''}">${esc(line) || ' '}</span>`
                )
                .join('')}</pre>
            </div>
          </div>
        `;
      })
      .join('');
    syncLadderToggleLabel();
  }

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

  function mountApproach(idx) {
    const approach = approaches[idx];
    if (!approach) return;
    activeApproachIdx = idx;

    tabBtns.forEach((btn, i) => {
      const active = i === idx;
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('aria-pressed', String(active));
    });

    if (wastefulCard && wastefulBody) {
      if (approach.wasteful) {
        wastefulBody.innerHTML = renderMath(approach.wasteful);
        wastefulArtEl.innerHTML = wastefulArt(approach.wasteful);
        wastefulCard.hidden = false;
      } else {
        wastefulBody.innerHTML = '';
        wastefulCard.hidden = true;
      }
    }

    if (ideaEl) {
      ideaEl.innerHTML = renderMath(approach.idea || '');
      ideaEl.hidden = !approach.idea;
    }

    renderLadder(approach);
    renderCodeBlocks(approach);
    syncCodeTab();
    createPuzzle(puzzleBox, approach.pseudo || []);
    createBreakIt(breakItBox, problem, approach);
    createWriter(writeBox, problem, approach);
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
        onStepChange: (step, idx, total, input) => {
          highlightCode(step);
          if (!restoring) {
            Object.assign(place, { step: idx, total, input });
            setLast(place);
          }
        }
      });
    } else {
      player.loadApproach(approach, initialInput, problem.makeInput);
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextIdx = Number(btn.dataset.approach);
      if (nextIdx !== activeApproachIdx) {
        mountApproach(nextIdx);
      }
    });
  });

  ladderEl.addEventListener('click', (e) => {
    const trigger = e.target.closest('.rung-trigger');
    if (!trigger) return;
    const rung = trigger.closest('.rung');
    const body = rung.querySelector('.rung-body');
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!expanded));
    body.hidden = expanded;
    rung.classList.toggle('is-open', !expanded);
    syncLadderToggleLabel();
  });

  ladderToggleBtn.addEventListener('click', () => {
    const triggers = Array.from(ladderEl.querySelectorAll('.rung-trigger'));
    const allOpen = triggers.length > 0 && triggers.every((t) => t.getAttribute('aria-expanded') === 'true');
    const openNext = !allOpen;
    triggers.forEach((trigger) => {
      const rung = trigger.closest('.rung');
      const body = rung.querySelector('.rung-body');
      trigger.setAttribute('aria-expanded', String(openNext));
      body.hidden = !openNext;
      rung.classList.toggle('is-open', openNext);
    });
    syncLadderToggleLabel();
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
    const startStep = place.step;
    mountApproach(approaches[place.approach] ? place.approach : 0);
    restoring = false;
    if (saved && startStep > 0) player.goToStep(startStep);
    else setLast(place);
  }

  const sections = Array.from(root.querySelectorAll('section[id]'));
  let scrollReady = false;
  const onScroll = () => {
    if (!scrollReady) return;
    const current = sections.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.4).pop();
    const id = current ? current.id : '';
    if (id !== place.section) {
      place.section = id;
      setLast(place);
    }
  };
  const scrollTimer = window.setTimeout(() => {
    if (resume && place.section) root.querySelector(`#${place.section}`)?.scrollIntoView({ block: 'start' });
    scrollReady = true;
  }, 60);
  window.addEventListener('scroll', onScroll, { passive: true });

  return function cleanup() {
    window.removeEventListener('scroll', onScroll);
    window.clearTimeout(scrollTimer);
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
