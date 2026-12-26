import { createGraphView } from './graph-view.js';
import { icon } from './icons.js';
import { esc, renderMath } from './math.js';
import { renderChoices } from './choices.js';

const SPEEDS = [0.5, 1, 1.5, 2];
const BASE_INTERVAL_MS = 1050;

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function hasIndex(collection, idx) {
  if (collection == null) return false;
  if (typeof collection === 'number') return collection === idx;
  if (Array.isArray(collection)) return collection.includes(idx);
  if (collection instanceof Set) return collection.has(idx);
  return false;
}

function cloneInput(val) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(val);
    } catch {
      // fall through
    }
  }
  if (Array.isArray(val)) return val.map((x) => cloneInput(x));
  if (val && typeof val === 'object') return JSON.parse(JSON.stringify(val));
  return val;
}

function fallbackNumbers(count = 6) {
  const nums = [];
  for (let i = 0; i < count; i++) {
    nums.push(2 + Math.floor(Math.random() * 48));
  }
  if (nums.every((v, i) => i === 0 || nums[i - 1] <= v) && nums.length >= 2) {
    const tmp = nums[0];
    nums[0] = nums[nums.length - 1];
    nums[nums.length - 1] = tmp;
  }
  return nums;
}

function detectChallenge(cur, next) {
  if (!cur || !next || !Array.isArray(cur.items) || cur.items.length === 0) return null;
  const n = cur.items.length;

  // 1. Swap step: two distinct indices are swapped on the next step
  if (Array.isArray(next.swapping) && next.swapping.length === 2) {
    const [a, b] = next.swapping;
    if (a !== b && a >= 0 && b >= 0 && a < n && b < n) {
      return { type: 'swap', targets: [a, b] };
    }
  }

  // 2. Choice / pick step:
  // 2a. A single newly found index
  if (Array.isArray(next.found) && next.found.length === 1) {
    const idx = next.found[0];
    if (idx >= 0 && idx < n && !hasIndex(cur.found, idx)) {
      return { type: 'pick', target: idx };
    }
  }

  // 2b. After comparing two+ candidates, one candidate is lifted (e.g. Merge Sort pick)
  if (Array.isArray(cur.compare) && cur.compare.length >= 2) {
    if (Array.isArray(next.lifted) && next.lifted.length === 1) {
      const idx = next.lifted[0];
      if (cur.compare.includes(idx) && idx >= 0 && idx < n) {
        return { type: 'pick', target: idx };
      }
    }

    // 2c. After comparing, a special marker (like 'min') moves to a newly chosen candidate
    if (next.special && typeof next.special === 'object') {
      const changed = Object.entries(next.special).filter(
        ([k, v]) => v != null && (!cur.special || cur.special[k] !== v)
      );
      if (changed.length === 1) {
        const idx = Number(changed[0][0]);
        if (cur.compare.includes(idx) && idx >= 0 && idx < n) {
          return { type: 'pick', target: idx };
        }
      }
    }

    // 2d. After comparing, a single candidate becomes active
    if (Array.isArray(next.active) && next.active.length === 1) {
      const idx = next.active[0];
      if (cur.compare.includes(idx) && !hasIndex(cur.active, idx) && idx >= 0 && idx < n) {
        return { type: 'pick', target: idx };
      }
    }
  }

  return null;
}

function buildHint(cur, next, challenge) {
  const items = Array.isArray(cur?.items) ? cur.items : [];
  const valOf = (i) => (items[i] ? String(items[i].val) : `#${i}`);

  if (challenge.type === 'swap') {
    if (Array.isArray(cur.compare) && cur.compare.length === 2) {
      const [a, b] = cur.compare;
      return `Not quite: look at the two tiles being compared (${valOf(a)} and ${valOf(b)}). Check if they are out of order.`;
    }
    if (cur.special && Object.keys(cur.special).length > 0) {
      const [k, tag] = Object.entries(cur.special)[0];
      return `Not quite: watch the tile marked "${tag}" (${valOf(Number(k))}) and the slot waiting to be filled.`;
    }
    if (cur.say) {
      return `Not quite: re-read the step above to see which two slots trade places next.`;
    }
    return 'Not quite: check the highlighted slots and try again.';
  }

  if (Array.isArray(cur.compare) && cur.compare.length >= 2) {
    const [a, b] = cur.compare;
    return `Not quite: compare ${valOf(a)} and ${valOf(b)} carefully and pick the one the rule chooses.`;
  }
  return 'Not quite: look at the highlighted tiles and the rule in the step above, then try again.';
}

export function createPlayer(container, options) {
  const { onStepChange, panel = {} } = options; // panel: where variables, calls and questions go
  let currentApproach = options.approach;
  let makeInputFn = typeof options.makeInput === 'function' ? options.makeInput : null;
  let currentInput =
    options.initialInput !== undefined
      ? cloneInput(options.initialInput)
      : Array.isArray(options.initialNumbers)
        ? options.initialNumbers.slice()
        : makeInputFn
          ? makeInputFn()
          : fallbackNumbers(6);

  let steps = [];
  let stepIdx = 0;
  let playing = false;
  let speedIdx = 1; // 1x
  let timerId = null;
  let lastSay = '';
  let fadeTimeout = null;
  let destroyed = false;
  let needsLayout = false;
  let shape = {}; // measured in loadApproach
  let reservedFor = 0; // the stage width its height was last measured for

  // "Be the computer" state
  let btcEnabled = false;
  let btcStreak = 0;
  let canChallenge = false; // some animations never ask for a move, so the mode has nothing to offer
  let btcChallenge = null; // { type: 'swap', targets:[a,b] } | { type: 'pick', target: idx }
  let btcPicked = -1;
  let btcResumePlay = false;
  let btcFeedback = '';
  let btcFeedbackKind = ''; // '' | 'ok' | 'err'

  // Predictions written into the lesson (step.ask): asked once each, skippable
  let asked = new Set();
  let askPicked = new Set();
  let askOpen = -1;
  let askResume = false;
  let askOff = false;

  // Map from item.id -> { el, valEl, tagEl, ptrEl }
  const tileMap = new Map();
  let idxNodes = [];
  const trayTileMaps = [];
  const gridCellMap = new Map();

  container.innerHTML = `
    <div class="stage-card">
      <p class="player-say" aria-live="polite"></p>
      <div class="stage-mid">
        <div class="stage-wrap" aria-label="Algorithm animation stage">
          <div class="stage-range" aria-hidden="true" style="opacity:0"></div>
          <div class="stage-split" aria-hidden="true" style="opacity:0"></div>
        </div>
        <div class="stage-indices" aria-hidden="true"></div>
        <div class="stage-graph" hidden aria-label="Linked list, tree or graph"></div>
        <div class="stage-grid" hidden aria-label="Matrix or triangle grid"></div>
        <div class="stage-trays" hidden aria-label="Additional arrays"></div>
        <div class="player-note" hidden></div>
      </div>
    </div>
    <div class="btc-prompt" hidden aria-live="polite">
      <span class="btc-prompt-text"></span>
      <button type="button" class="tb-btn" data-action="btc-skip">Skip</button>
    </div>
    <div class="player-controls">
      <div class="controls-transport">
        <button type="button" data-action="prev" aria-label="Previous step">${icon('prev')}</button>
        <button type="button" class="pill-primary" data-action="play" aria-label="Play animation">${icon('play')}</button>
        <button type="button" data-action="next" aria-label="Next step">${icon('next')}</button>
      </div>
      <div class="controls-track">
        <div class="prog-track" role="slider" tabindex="0" aria-label="Animation progress" aria-valuemin="1" aria-valuemax="1" aria-valuenow="1">
          <div class="prog-rail"><span class="prog-fill"></span></div>
        </div>
        <span class="step-counter"></span>
      </div>
      <div class="controls-end">
        <button type="button" class="tb-btn" data-action="speed" aria-label="Playback speed 1x">1x</button>
        <button type="button" class="tb-btn" data-action="shuffle" aria-label="Deal new tiles" title="Deal new tiles">${icon('shuffle')}<span>New tiles</span></button>
        <button type="button" class="tb-btn btc-toggle" data-action="btc-toggle" aria-pressed="false" aria-label="Your move: make the swaps yourself" title="Make the swaps yourself">
          ${icon('hand')}<span>Your move</span>
        </button>
      </div>
    </div>
  `;

  const stackWrap = panel.stack || document.createElement('div');
  const stageCard = container.querySelector('.stage-card');
  const stageWrap = container.querySelector('.stage-wrap');
  const rangeEl = container.querySelector('.stage-range');
  const splitEl = container.querySelector('.stage-split');
  const indicesEl = container.querySelector('.stage-indices');
  const gridEl = container.querySelector('.stage-grid');
  const graphView = createGraphView(container.querySelector('.stage-graph'));
  const traysEl = container.querySelector('.stage-trays');
  const noteEl = container.querySelector('.player-note');
  const sayEl = container.querySelector('.player-say');
  const midEl = container.querySelector('.stage-mid');
  const varsEl = panel.vars || document.createElement('div');
  const prevBtn = container.querySelector('[data-action="prev"]');
  const playBtn = container.querySelector('[data-action="play"]');
  const nextBtn = container.querySelector('[data-action="next"]');
  const speedBtn = container.querySelector('[data-action="speed"]');
  const shuffleBtn = container.querySelector('[data-action="shuffle"]');
  const progTrack = container.querySelector('.prog-track');
  const progFill = container.querySelector('.prog-fill');
  const stepCounterEl = container.querySelector('.step-counter');
  const btcToggleBtn = container.querySelector('[data-action="btc-toggle"]');
  const btcPromptEl = container.querySelector('.btc-prompt');
  const askEl = panel.ask || document.createElement('div');
  askEl.className = 'ask-box';
  askEl.setAttribute('aria-live', 'polite');
  askEl.hidden = true;
  if (!panel.ask) container.appendChild(askEl);
  askEl.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-choice]');
    if (choice) {
      askPicked.add(Number(choice.dataset.choice));
      renderAsk();
      askEl.querySelector(`[data-choice="${choice.dataset.choice}"]`).focus({ preventScroll: true });
      return;
    }
    const act = e.target.closest('[data-ask]')?.dataset.ask;
    if (!act) return;
    if (act === 'off') askOff = true;
    else asked.add(askOpen);
    const resume = askResume;
    closeAsk();
    goToStep(stepIdx + 1);
    if (resume) setPlaying(true);
  });
  const btcPromptText = container.querySelector('.btc-prompt-text');
  const btcSkipBtn = container.querySelector('[data-action="btc-skip"]');

  function clearTimer() {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
  }

  function renderAsk() {
    const ask = askOpen >= 0 ? steps[askOpen]?.ask : null;
    askEl.hidden = !ask;
    if (!ask) {
      askEl.innerHTML = '';
      return;
    }
    const solved = ask.choices.some((c, i) => c.right && askPicked.has(i));
    askEl.innerHTML = `
      <p class="ask-q">${renderMath(ask.q)}</p>
      ${renderChoices(ask.choices, askPicked)}
      <div class="ask-actions">
        ${
          solved
            ? '<button type="button" class="pill pill-primary" data-ask="go">Continue</button>'
            : '<button type="button" class="pill is-quiet" data-ask="off">Just play it</button>'
        }
      </div>`;
  }

  function closeAsk() {
    askOpen = -1;
    renderAsk();
  }

  // Pressing Next or Play while a question is open passes over that one question
  function skipAsk() {
    if (askOpen < 0) return;
    asked.add(askOpen);
    closeAsk();
  }

  function clearBtcChallenge() {
    btcChallenge = null;
    btcPicked = -1;
    btcResumePlay = false;
    btcFeedback = '';
    btcFeedbackKind = '';
    syncBtcUI();
  }

  function syncBtcUI() {
    btcToggleBtn.setAttribute('aria-pressed', String(btcEnabled));

    if (btcChallenge) {
      const promptMsg =
        btcFeedback ||
        (btcChallenge.type === 'swap'
          ? 'Your turn: tap the two tiles that swap next.'
          : 'Your turn: tap the tile the algorithm picks next.');
      btcPromptText.textContent = promptMsg;
      btcPromptEl.className = 'btc-prompt' + (btcFeedbackKind ? ` is-${btcFeedbackKind}` : '');
      btcPromptEl.hidden = false;
      btcSkipBtn.hidden = false;
    } else if (btcEnabled && btcFeedback && btcFeedbackKind === 'ok') {
      btcPromptText.textContent = btcFeedback;
      btcPromptEl.className = 'btc-prompt is-ok';
      btcPromptEl.hidden = false;
      btcSkipBtn.hidden = true;
    } else {
      btcPromptEl.hidden = true;
    }

    // Update tile interactivity classes
    const waiting = Boolean(btcChallenge);
    for (const { el } of tileMap.values()) {
      el.classList.toggle('is-btc-ready', waiting);
      const idx = Number(el.dataset.idx);
      el.classList.toggle('is-btc-pick', waiting && btcPicked === idx);
      if (waiting) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
      } else {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
      }
    }
  }

  function setPlaying(nextState) {
    playing = nextState;
    playBtn.innerHTML = playing ? icon('pause') : icon('play');
    playBtn.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    if (playing) {
      scheduleNext();
    } else {
      clearTimer();
    }
  }

  function tryAdvance(fromPlay) {
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    if (askOpen === stepIdx) return;
    if (steps[stepIdx].ask && !askOff && !asked.has(stepIdx)) {
      askOpen = stepIdx;
      askPicked = new Set();
      askResume = Boolean(fromPlay);
      if (playing) setPlaying(false);
      renderAsk();
      askEl.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (btcEnabled && !btcChallenge && !steps[stepIdx].ask) {
      const ch = detectChallenge(steps[stepIdx], steps[stepIdx + 1]);
      if (ch) {
        btcChallenge = ch;
        btcPicked = -1;
        btcFeedback = '';
        btcFeedbackKind = '';
        btcResumePlay = Boolean(fromPlay);
        if (playing) {
          setPlaying(false);
        }
        syncBtcUI();
        return;
      }
    }
    btcFeedback = '';
    btcFeedbackKind = '';
    goToStep(stepIdx + 1);
    if (fromPlay && playing) {
      scheduleNext();
    }
  }

  function scheduleNext() {
    clearTimer();
    if (!playing || destroyed) return;
    const delay = Math.round(BASE_INTERVAL_MS / SPEEDS[speedIdx]);
    timerId = window.setTimeout(() => {
      if (!playing || destroyed) return;
      tryAdvance(true);
    }, delay);
  }

  function handleBtcTap(idx) {
    if (!btcChallenge) return;

    if (btcChallenge.type === 'pick') {
      if (idx === btcChallenge.target) {
        btcStreak++;
        const shouldResume = btcResumePlay;
        btcChallenge = null;
        btcPicked = -1;
        btcResumePlay = false;
        btcFeedback = `Spot on! Streak: ${btcStreak}`;
        btcFeedbackKind = 'ok';
        goToStep(stepIdx + 1);
        syncBtcUI();
        if (shouldResume) {
          setPlaying(true);
        }
      } else {
        btcStreak = 0;
        btcFeedback = buildHint(steps[stepIdx], steps[stepIdx + 1], btcChallenge);
        btcFeedbackKind = 'err';
        syncBtcUI();
      }
      return;
    }

    // Swap mode: pick two cards
    if (btcPicked === -1) {
      btcPicked = idx;
      btcFeedback = 'Now tap the second tile to swap with it.';
      btcFeedbackKind = '';
      syncBtcUI();
      return;
    }

    if (btcPicked === idx) {
      btcPicked = -1;
      btcFeedback = '';
      btcFeedbackKind = '';
      syncBtcUI();
      return;
    }

    const [t0, t1] = btcChallenge.targets;
    const isMatch = (btcPicked === t0 && idx === t1) || (btcPicked === t1 && idx === t0);
    if (isMatch) {
      btcStreak++;
      const shouldResume = btcResumePlay;
      btcChallenge = null;
      btcPicked = -1;
      btcResumePlay = false;
      btcFeedback = `Nice swap! Streak: ${btcStreak}`;
      btcFeedbackKind = 'ok';
      goToStep(stepIdx + 1);
      syncBtcUI();
      if (shouldResume) {
        setPlaying(true);
      }
    } else {
      btcStreak = 0;
      btcPicked = -1;
      btcFeedback = buildHint(steps[stepIdx], steps[stepIdx + 1], btcChallenge);
      btcFeedbackKind = 'err';
      syncBtcUI();
    }
  }

  function ensureTile(item) {
    const key = String(item.id);
    if (tileMap.has(key)) return tileMap.get(key);

    const el = document.createElement('div');
    el.className = 'tile';
    el.dataset.id = key;

    const ptrEl = document.createElement('span');
    ptrEl.className = 'tile-ptr';
    ptrEl.hidden = true;

    const valEl = document.createElement('span');
    valEl.className = 'tile-val';
    valEl.textContent = String(item.val);

    const tagEl = document.createElement('span');
    tagEl.className = 'tile-tag';

    el.appendChild(ptrEl);
    el.appendChild(valEl);
    el.appendChild(tagEl);
    stageWrap.appendChild(el);

    const entry = { el, valEl, tagEl, ptrEl };
    tileMap.set(key, entry);
    return entry;
  }

  function rebuildTiles(initialItems) {
    for (const { el } of tileMap.values()) {
      el.remove();
    }
    tileMap.clear();
    for (const item of initialItems) {
      ensureTile(item);
    }

    indicesEl.innerHTML = '';
    idxNodes = initialItems.map((_, idx) => {
      const span = document.createElement('span');
      span.className = 'stage-idx';
      span.textContent = String(idx);
      indicesEl.appendChild(span);
      return span;
    });
  }

  function updateSay(text) {
    const next = text || '';
    if (next === lastSay) return;
    lastSay = next;
    if (fadeTimeout !== null) {
      window.clearTimeout(fadeTimeout);
      fadeTimeout = null;
    }
    if (prefersReducedMotion() || !sayEl.innerHTML) {
      sayEl.innerHTML = renderMath(next);
      sayEl.classList.remove('is-fading');
      return;
    }
    sayEl.classList.add('is-fading');
    fadeTimeout = window.setTimeout(() => {
      if (destroyed) return;
      sayEl.innerHTML = renderMath(next);
      sayEl.classList.remove('is-fading');
      fadeTimeout = null;
    }, 90);
  }

  function updateNote(note) {
    if (note) {
      noteEl.innerHTML = renderMath(String(note));
      noteEl.hidden = false;
    } else {
      noteEl.innerHTML = '';
      noteEl.hidden = true;
    }
  }

  function updateVars(vars) {
    varsEl.hidden = !vars;
    if (!vars) return;
    const entries = Array.isArray(vars) ? vars : Object.entries(vars);
    const chips = [];
    for (const entry of entries) {
      let k;
      let v;
      if (Array.isArray(entry)) {
        [k, v] = entry;
      } else if (entry && typeof entry === 'object') {
        k = entry.name ?? entry.key ?? '';
        v = entry.value ?? entry.val ?? '';
      } else {
        continue;
      }
      if (v === undefined || v === null || v === '') continue;
      chips.push(
        `<div class="var"><dd${String(v).length > 7 ? ' class="is-long"' : ''}>${esc(v)}</dd><dt>${esc(k)}</dt></div>`
      );
    }
    varsEl.innerHTML = chips.join('');
    varsEl.hidden = chips.length === 0;
  }

  function updateCallStack(step) {
    const showStack = Boolean(currentApproach && currentApproach.hasCallStack);
    stackWrap.hidden = !showStack;
    if (!showStack) return;

    const frames = Array.isArray(step.callStack) ? step.callStack : [];
    // the running call is on top; each one below waits for the call above it to return
    stackWrap.innerHTML = `
      <h3>Calls waiting</h3>
      <ol class="call-list">${
        frames.length
          ? frames
              .map((f, i) => `<li${i === frames.length - 1 ? ' class="is-top"' : ''}><code>${esc(f)}</code><span>${i === frames.length - 1 ? 'running now' : 'waiting'}</span></li>`)
              .reverse()
              .join('')
          : '<li><span>No call is running</span></li>'
      }</ol>`;
  }

  function updateGrid(step) {
    const grid = step.grid;
    const rows = grid && Array.isArray(grid.rows) ? grid.rows : null;
    if (!rows || rows.length === 0) {
      gridEl.hidden = true;
      return;
    }
    gridEl.hidden = false;

    const activeSet = new Set();
    if (Array.isArray(grid.active)) {
      for (const pair of grid.active) {
        if (Array.isArray(pair) && pair.length >= 2) {
          activeSet.add(`${pair[0]},${pair[1]}`);
        }
      }
    }
    const doneSet = new Set();
    if (Array.isArray(grid.done)) {
      for (const pair of grid.done) {
        if (Array.isArray(pair) && pair.length >= 2) {
          doneSet.add(`${pair[0]},${pair[1]}`);
        }
      }
    }

    const usedKeys = new Set();
    while (gridEl.children.length > rows.length) {
      gridEl.lastElementChild.remove();
    }

    rows.forEach((row, r) => {
      let rowEl = gridEl.children[r];
      if (!rowEl) {
        rowEl = document.createElement('div');
        rowEl.className = 'grid-row';
        gridEl.appendChild(rowEl);
      }

      const cells = Array.isArray(row) ? row : [];
      const rowEls = [];
      cells.forEach((cell, c) => {
        const key = cell && cell.id !== undefined ? String(cell.id) : `${r}:${c}`;
        usedKeys.add(key);
        let el = gridCellMap.get(key);
        if (!el) {
          el = document.createElement('div');
          el.className = 'grid-cell is-entering';
          el.dataset.id = key;
          gridCellMap.set(key, el);
        } else {
          el.classList.remove('is-entering');
        }
        const text = cell && cell.val !== undefined ? String(cell.val) : '';
        if (el.textContent !== text) {
          el.textContent = text;
        }
        const coord = `${r},${c}`;
        el.classList.toggle('is-active', activeSet.has(coord));
        el.classList.toggle('is-done', doneSet.has(coord));
        rowEls.push(el);
      });

      rowEls.forEach((el, idx) => {
        if (rowEl.children[idx] !== el) {
          rowEl.insertBefore(el, rowEl.children[idx] || null);
        }
      });
      while (rowEl.children.length > rowEls.length) {
        rowEl.lastElementChild.remove();
      }
    });

    for (const [key, el] of gridCellMap.entries()) {
      if (!usedKeys.has(key)) {
        el.remove();
        gridCellMap.delete(key);
      }
    }
  }

  function updateTrays(step) {
    const trays = Array.isArray(step.trays) ? step.trays : null;
    if (!trays || trays.length === 0) {
      traysEl.hidden = true;
      return;
    }
    traysEl.hidden = false;

    while (traysEl.children.length > trays.length) {
      traysEl.lastElementChild.remove();
      trayTileMaps.pop();
    }

    trays.forEach((tray, tIdx) => {
      let trayEl = traysEl.children[tIdx];
      let labelEl;
      let itemsEl;
      if (!trayEl) {
        trayEl = document.createElement('div');
        trayEl.className = 'stage-tray';
        labelEl = document.createElement('span');
        labelEl.className = 'tray-label';
        itemsEl = document.createElement('div');
        itemsEl.className = 'tray-items';
        trayEl.appendChild(labelEl);
        trayEl.appendChild(itemsEl);
        traysEl.appendChild(trayEl);
        trayTileMaps.push(new Map());
      } else {
        labelEl = trayEl.querySelector('.tray-label');
        itemsEl = trayEl.querySelector('.tray-items');
      }

      const labelText = tray && tray.label != null ? String(tray.label) : '';
      if (labelEl.textContent !== labelText) {
        labelEl.textContent = labelText;
      }

      const map = trayTileMaps[tIdx];
      const items = tray && Array.isArray(tray.items) ? tray.items : [];
      const activeList = tray && Array.isArray(tray.active) ? tray.active : [];
      const usedKeys = new Set();

      if (items.length === 0) {
        map.clear();
        if (!itemsEl.querySelector('.tray-empty')) {
          itemsEl.innerHTML = '<span class="tray-empty">empty</span>';
        }
        return;
      }

      const emptyNode = itemsEl.querySelector('.tray-empty');
      if (emptyNode) emptyNode.remove();

      const nextNodes = [];
      items.forEach((item, idx) => {
        const key = item && item.id !== undefined ? String(item.id) : String(idx);
        usedKeys.add(key);
        let el = map.get(key);
        if (!el) {
          el = document.createElement('div');
          el.className = 'tray-tile is-entering';
          el.dataset.id = key;
          map.set(key, el);
        } else {
          el.classList.remove('is-entering');
        }
        const text = item && item.val !== undefined ? String(item.val) : '';
        if (el.textContent !== text) {
          el.textContent = text;
        }
        el.classList.toggle('is-active', hasIndex(activeList, idx));
        nextNodes.push(el);
      });

      nextNodes.forEach((el, idx) => {
        if (itemsEl.children[idx] !== el) {
          itemsEl.insertBefore(el, itemsEl.children[idx] || null);
        }
      });
      while (itemsEl.children.length > nextNodes.length) {
        itemsEl.lastElementChild.remove();
      }

      for (const [key, el] of map.entries()) {
        if (!usedKeys.has(key)) {
          el.remove();
          map.delete(key);
        }
      }
    });
  }

  function positionStage(step) {
    const items = Array.isArray(step.items) ? step.items : [];
    const n = items.length;
    const hasGrid = Boolean(step.grid && Array.isArray(step.grid.rows));
    const showStage = n > 0 || (!hasGrid && !step.graph);
    stageWrap.hidden = !showStage;
    indicesEl.hidden = !showStage;
    if (n === 0) return;

    const measuredWidth = stageWrap.clientWidth;
    if (!measuredWidth) {
      needsLayout = true;
      return;
    }
    needsLayout = false;

    const stageWidth = Math.max(200, measuredWidth);
    const compact = stageWidth < 460;
    const gap = compact ? Math.max(4, Math.min(8, Math.round(stageWidth / n / 9))) : 14;
    const hasSplit = typeof step.split === 'number' && step.split >= 0 && step.split < n - 1;
    const splitGap = shape.split ? (compact ? 14 : 28) : 0;

    // tiles are as large as the table allows, and stay one size for the whole animation
    const low = window.innerHeight < 800;
    const most = shape.trays ? (low ? 76 : 96) : low ? 96 : 122;
    const avail = stageWidth - gap * (shape.items - 1) - splitGap;
    const tileW = Math.max(22, Math.min(most, Math.floor(avail / shape.items)));
    const tileH = Math.round(tileW * 1.22);
    const totalW = n * tileW + (n - 1) * gap + (hasSplit ? splitGap : 0);
    const startX = Math.max(0, Math.round((stageWidth - totalW) / 2));
    const baseY = 26;
    const edge = Math.max(5, Math.round(tileW * 0.09));
    stageWrap.style.setProperty('--edge', `${edge}px`);
    stageWrap.style.height = `${baseY + tileH + edge}px`;
    indicesEl.style.marginBottom = shape.pointers ? (compact ? '58px' : '66px') : '0';

    const xOf = (idx) => startX + idx * (tileW + gap) + (hasSplit && idx > step.split ? splitGap : 0);

    // Group pointers by index: { name: index } -> Map(index -> [names])
    const ptrByIdx = new Map();
    if (step.pointers && typeof step.pointers === 'object') {
      for (const [name, pIdx] of Object.entries(step.pointers)) {
        if (typeof pIdx === 'number' && pIdx >= 0 && pIdx < n) {
          if (!ptrByIdx.has(pIdx)) ptrByIdx.set(pIdx, []);
          ptrByIdx.get(pIdx).push(name);
        }
      }
    }

    // Names on neighbouring small tiles would run into each other: drop every second one a line
    const raised = new Set();
    const nudge = new Map(); // keeps a long name at either end of the row on the stage
    let prevEnd = -Infinity;
    let prevRaised = false;
    for (const idx of [...ptrByIdx.keys()].sort((a, b) => a - b)) {
      const half = (ptrByIdx.get(idx).join(', ').length * 7.6 + 18) / 2;
      const mid = xOf(idx) + tileW / 2;
      prevRaised = mid - half < prevEnd && !prevRaised;
      if (prevRaised) raised.add(idx);
      prevEnd = mid + half;
      nudge.set(idx, Math.round(Math.max(0, half - mid) - Math.max(0, mid + half - stageWidth)));
    }

    const activeIds = new Set();
    const hasRange = Array.isArray(step.range) && step.range.length === 2;
    const [rLow, rHigh] = hasRange ? step.range : [-1, -1];

    items.forEach((item, idx) => {
      const key = String(item.id);
      activeIds.add(key);
      const { el, valEl, tagEl, ptrEl } = ensureTile(item);

      const lifted = hasIndex(step.lifted, idx);
      const x = xOf(idx);
      const y = lifted ? baseY - 22 : hasIndex(step.compare, idx) ? baseY - 10 : baseY;

      el.dataset.idx = String(idx);
      el.style.width = `${tileW}px`;
      el.style.height = `${tileH}px`;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.style.opacity = '';

      if (valEl.textContent !== String(item.val)) {
        valEl.textContent = String(item.val);
      }
      const digits = Math.max(2, String(item.val).length);
      valEl.style.fontSize = `${Math.round(Math.min(tileW * 0.46, (tileW - 6) / (digits * 0.6)))}px`;

      const isActive = hasIndex(step.active, idx);
      const isCompare = hasIndex(step.compare, idx);
      const isSwap = hasIndex(step.swapping, idx);
      const isSorted = hasIndex(step.sorted, idx);
      const isFound = hasIndex(step.found, idx);
      const isPivot = step.pivot === idx;
      const isDim = hasRange && (idx < rLow || idx > rHigh);

      el.classList.toggle('is-active', isActive);
      el.classList.toggle('is-compare', isCompare);
      el.classList.toggle('is-swap', isSwap);
      el.classList.toggle('is-sorted', isSorted);
      el.classList.toggle('is-found', isFound);
      el.classList.toggle('is-pivot', isPivot);
      el.classList.toggle('is-lifted', lifted);
      el.classList.toggle('is-dim', isDim);

      const ptrs = ptrByIdx.get(idx);
      if (ptrs && ptrs.length > 0) {
        ptrEl.textContent = ptrs.join(', ');
        ptrEl.hidden = false;
        ptrEl.classList.toggle('is-raised', raised.has(idx));
        ptrEl.style.marginLeft = `${nudge.get(idx)}px`;
        ptrEl.style.translate = `0 ${baseY - y}px`; // stays put while its tile lifts
      } else {
        ptrEl.textContent = '';
        ptrEl.hidden = true;
      }

      let tag = '';
      if (step.special && step.special[idx] != null) {
        tag = String(step.special[idx]);
      } else if (isPivot) {
        tag = 'pivot';
      }
      if (tagEl.textContent !== tag) {
        tagEl.textContent = tag;
      }

      if (idxNodes[idx]) {
        idxNodes[idx].style.left = `${x}px`;
        idxNodes[idx].style.width = `${tileW}px`;
      }
    });

    for (const [id, entry] of tileMap.entries()) {
      if (!activeIds.has(id)) {
        entry.el.style.opacity = '0';
      }
    }

    // Subarray range highlight band
    if (hasRange && rLow >= 0 && rHigh >= rLow && rHigh < n) {
      const rx = xOf(rLow) - (gap / 2 + 3);
      const rw = xOf(rHigh) + tileW - xOf(rLow) + gap + 6;
      rangeEl.style.left = `${rx}px`;
      rangeEl.style.top = `${baseY - 14}px`;
      rangeEl.style.width = `${rw}px`;
      rangeEl.style.height = `${tileH + edge + 46}px`;
      rangeEl.style.opacity = '1';
    } else {
      rangeEl.style.opacity = '0';
    }

    // Merge split divider
    if (hasSplit) {
      const sx = xOf(step.split) + tileW + Math.round((gap + splitGap) / 2) - 2;
      splitEl.style.left = `${sx}px`;
      splitEl.style.opacity = '1';
    } else {
      splitEl.style.opacity = '0';
    }
  }

  function updateControls() {
    const total = Math.max(1, steps.length);
    const pct = total <= 1 ? 100 : (stepIdx / (total - 1)) * 100;
    progFill.style.width = `${pct}%`;
    progTrack.setAttribute('aria-valuemax', String(total));
    progTrack.setAttribute('aria-valuenow', String(stepIdx + 1));
    const step = steps[stepIdx];
    const settled = step?.items?.length ? new Set([].concat(step.sorted ?? [])).size : 0;
    stepCounterEl.textContent = `Step ${stepIdx + 1} of ${total}${settled ? `, ${settled} of ${step.items.length} settled` : ''}`;
    prevBtn.disabled = stepIdx <= 0;
    nextBtn.disabled = stepIdx >= total - 1;
  }

  function renderCurrentStep() {
    if (destroyed || steps.length === 0) return;
    const step = steps[stepIdx];
    positionStage(step);
    graphView.update(step.graph);
    // "Be the computer" asks about items in a row, so it needs a row
    btcToggleBtn.hidden = !canChallenge || !(step.items && step.items.length);
    updateGrid(step);
    updateTrays(step);
    updateNote(step.note);
    updateSay(step.say);
    updateVars(step.vars);
    updateCallStack(step);
    updateControls();
    syncBtcUI();
    if (typeof onStepChange === 'function') {
      onStepChange(step, stepIdx, steps.length, currentInput);
    }
  }

  // Give the sentence and the stage the height of their tallest step up front, so nothing
  // moves while the reader steps through.
  function reserveHeight() {
    const width = stageCard.clientWidth;
    if (!width || width === reservedFor || steps.length === 0) return;
    reservedFor = width;
    midEl.style.minHeight = sayEl.style.minHeight = '';
    midEl.style.flex = 'none'; // its own height, not the room it is given
    let tallestMid = 0;
    let tallestSay = 0;
    for (const step of steps) {
      positionStage(step);
      graphView.update(step.graph);
      updateGrid(step);
      updateTrays(step);
      updateNote(step.note);
      sayEl.innerHTML = renderMath(step.say || '');
      tallestMid = Math.max(tallestMid, midEl.offsetHeight);
      tallestSay = Math.max(tallestSay, sayEl.offsetHeight);
    }
    midEl.style.flex = '';
    midEl.style.minHeight = `${tallestMid}px`;
    sayEl.style.minHeight = `${tallestSay}px`;
    clearDrawings();
    lastSay = '';
    sayEl.innerHTML = '';
  }

  function clearDrawings() {
    graphView.clear();
    gridEl.innerHTML = '';
    gridCellMap.clear();
    traysEl.innerHTML = '';
    trayTileMaps.length = 0;
  }

  function goToStep(nextIdx) {
    stepIdx = Math.max(0, Math.min(steps.length - 1, nextIdx));
    if (askOpen >= 0 && askOpen !== stepIdx) closeAsk();
    renderCurrentStep();
  }

  function loadApproach(approach, input, nextMakeInput) {
    setPlaying(false);
    clearBtcChallenge();
    currentApproach = approach;
    if (typeof nextMakeInput === 'function') {
      makeInputFn = nextMakeInput;
    }
    if (input !== undefined) {
      currentInput = cloneInput(input);
    }
    steps = currentApproach.generateSteps(cloneInput(currentInput)) || [];
    stepIdx = 0;
    asked = new Set();
    askOff = false;
    // the largest shape this animation ever takes decides the size of its tiles
    const most = (list) => Math.max(1, ...list);
    shape = {
      items: most(steps.map((x) => x.items?.length || 0)),
      split: steps.some((x) => typeof x.split === 'number'),
      trays: steps.some((x) => x.trays?.length),
      pointers: steps.some((x) => x.pointers && Object.keys(x.pointers).length)
    };
    gridEl.style.setProperty('--cols', most(steps.flatMap((x) => (x.grid?.rows || []).map((r) => r.length))));
    gridEl.style.setProperty('--rows', most(steps.map((x) => x.grid?.rows?.length || 0)));
    canChallenge = steps.some((step, i) => !step.ask && detectChallenge(step, steps[i + 1]));
    closeAsk();
    lastSay = '';
    if (steps.length > 0 && Array.isArray(steps[0].items)) {
      rebuildTiles(steps[0].items);
    } else {
      rebuildTiles([]);
    }
    clearDrawings();
    reservedFor = 0;
    reserveHeight();
    renderCurrentStep();
    window.requestAnimationFrame(() => {
      if (!destroyed && steps.length > 0) {
        positionStage(steps[stepIdx]);
      }
    });
  }

  stageWrap.addEventListener('click', (e) => {
    if (!btcChallenge) return;
    const tile = e.target.closest('.tile');
    if (!tile || tile.dataset.idx == null) return;
    handleBtcTap(Number(tile.dataset.idx));
  });

  stageWrap.addEventListener('keydown', (e) => {
    if (!btcChallenge) return;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const tile = e.target.closest('.tile');
    if (!tile || tile.dataset.idx == null) return;
    e.preventDefault();
    handleBtcTap(Number(tile.dataset.idx));
  });

  btcToggleBtn.addEventListener('click', () => {
    btcEnabled = !btcEnabled;
    if (!btcEnabled) {
      clearBtcChallenge();
    } else {
      btcStreak = 0;
      btcFeedback = '';
      btcFeedbackKind = '';
      syncBtcUI();
    }
  });

  btcSkipBtn.addEventListener('click', () => {
    if (!btcChallenge) return;
    const shouldResume = btcResumePlay;
    clearBtcChallenge();
    goToStep(stepIdx + 1);
    if (shouldResume) {
      setPlaying(true);
    }
  });

  prevBtn.addEventListener('click', () => {
    setPlaying(false);
    clearBtcChallenge();
    goToStep(stepIdx - 1);
  });

  nextBtn.addEventListener('click', () => {
    setPlaying(false);
    if (btcChallenge) {
      // Pressing Next again while prompted acts as a gentle skip
      clearBtcChallenge();
      goToStep(stepIdx + 1);
      return;
    }
    skipAsk();
    tryAdvance(false);
  });

  playBtn.addEventListener('click', () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (btcChallenge) {
      // Resume after solving, or let them solve first
      btcResumePlay = true;
      return;
    }
    skipAsk();
    if (stepIdx >= steps.length - 1) {
      clearBtcChallenge();
      goToStep(0);
    }
    setPlaying(true);
  });

  speedBtn.addEventListener('click', () => {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    const label = `${SPEEDS[speedIdx]}x`;
    speedBtn.textContent = label;
    speedBtn.setAttribute('aria-label', `Playback speed ${label}`);
    if (playing) {
      scheduleNext();
    }
  });

  shuffleBtn.addEventListener('click', () => {
    const fresh = makeInputFn ? makeInputFn() : fallbackNumbers(6);
    loadApproach(currentApproach, fresh);
  });

  function seekFromPointer(clientX) {
    const rect = progTrack.getBoundingClientRect();
    if (rect.width <= 0 || steps.length <= 1) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const target = Math.round(ratio * (steps.length - 1));
    setPlaying(false);
    clearBtcChallenge();
    goToStep(target);
  }

  progTrack.addEventListener('click', (e) => {
    seekFromPointer(e.clientX);
  });

  progTrack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPlaying(false);
      clearBtcChallenge();
      goToStep(stepIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPlaying(false);
      clearBtcChallenge();
      goToStep(stepIdx + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPlaying(false);
      clearBtcChallenge();
      goToStep(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPlaying(false);
      clearBtcChallenge();
      goToStep(steps.length - 1);
    }
  });

  function pause() {
    setPlaying(false);
  }

  function relayout(instant = false) {
    if (destroyed || steps.length === 0) return;
    if (stageCard.clientWidth && stageCard.clientWidth !== reservedFor) {
      reserveHeight();
      renderCurrentStep();
    }
    if (!stageWrap.clientWidth) return;
    const snap = instant || needsLayout;
    needsLayout = false;
    if (snap) stageWrap.classList.add('is-instant');
    positionStage(steps[stepIdx]);
    if (snap) {
      void stageWrap.offsetWidth;
      stageWrap.classList.remove('is-instant');
    }
  }

  let resizeObserver = null;
  const onResize = () => {
    // a frame later: relayout can change the size being observed
    window.requestAnimationFrame(() => {
      if (!destroyed && steps.length > 0 && stageCard.clientWidth > 0) {
        relayout(needsLayout);
      }
    });
  };
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(stageCard);
  } else {
    window.addEventListener('resize', onResize);
  }

  loadApproach(currentApproach, currentInput);

  function destroy() {
    destroyed = true;
    clearTimer();
    if (fadeTimeout !== null) {
      window.clearTimeout(fadeTimeout);
      fadeTimeout = null;
    }
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    } else {
      window.removeEventListener('resize', onResize);
    }
    tileMap.clear();
    gridCellMap.clear();
    trayTileMaps.length = 0;
  }

  return { destroy, loadApproach, goToStep, pause, relayout };
}
