import { icon } from './icons.js';
import { esc } from './math.js';

const RACE_SIZE = 16;
const TICK_MS = 55;

const PRESETS = [
  { id: 'random', label: 'Random' },
  { id: 'sorted', label: 'Already sorted' },
  { id: 'reversed', label: 'Reversed' },
  { id: 'repeats', label: 'Many repeats' }
];

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function makeInput(presetId) {
  if (presetId === 'sorted') {
    return Array.from({ length: RACE_SIZE }, (_, i) => 6 + i * 3);
  }
  if (presetId === 'reversed') {
    return Array.from({ length: RACE_SIZE }, (_, i) => 6 + (RACE_SIZE - 1 - i) * 3);
  }
  if (presetId === 'repeats') {
    const vals = [10, 22, 34, 46];
    const out = [];
    for (let i = 0; i < RACE_SIZE; i++) {
      out.push(vals[i % vals.length]);
    }
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
  // random
  const out = Array.from({ length: RACE_SIZE }, (_, i) => 6 + i * 3);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

function hasIndex(collection, idx) {
  if (collection == null) return false;
  if (typeof collection === 'number') return collection === idx;
  if (Array.isArray(collection)) return collection.includes(idx);
  if (collection instanceof Set) return collection.has(idx);
  return false;
}

function countComparisonsPerStep(steps) {
  const counts = new Array(steps.length);
  let total = 0;
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (Array.isArray(step.compare) && step.compare.length > 0) {
      total++;
    }
    counts[i] = total;
  }
  return counts;
}

export function createSortingRace(container, problemMetaList) {
  let destroyed = false;
  let running = false;
  let timerId = null;
  let presetId = 'random';
  let currentInput = makeInput(presetId);
  let algos = []; // { slug, title, subtitle, generateSteps }
  let lanes = []; // { algo, steps, compAt, stepIdx, finishOrder, cardEl, barsEl, countEl, rankEl }
  let finishedCount = 0;

  container.innerHTML = `
    <div class="info-card race-card">
      <div class="card-head">
        <span class="card-icon">${icon('flag')}</span>
        <h3 class="card-title">The great sorting race</h3>
      </div>
      <p class="card-body race-intro">
        Watch all seven algorithms sort the exact same ${RACE_SIZE} numbers side by side. Pick an input pattern to see how differently they behave.
      </p>
      <div class="race-toolbar">
        <div class="race-presets" role="group" aria-label="Input pattern">
          ${PRESETS.map(
            (p) => `
            <button type="button" class="race-preset-btn" data-preset="${p.id}" aria-pressed="${p.id === presetId}">
              ${esc(p.label)}
            </button>
          `
          ).join('')}
        </div>
        <div class="race-controls">
          <button type="button" class="pill-primary" data-race-action="toggle">${icon('play')}<span>Start</span></button>
          <button type="button" data-race-action="reset">${icon('rotateCcw')}<span>Reset</span></button>
        </div>
      </div>
      <p class="race-reduced-note" hidden>
        Reduced motion is enabled, so final comparison counts and finish order are shown right away.
      </p>
      <p class="muted" style="font-size:13px">Finish order counts every step, moves as well as comparisons, so fewer comparisons does not always win.</p>
      <div class="race-grid" aria-live="off">
        <div class="muted" style="font-size:14px">Loading algorithms…</div>
      </div>
    </div>
  `;

  const presetBtns = Array.from(container.querySelectorAll('[data-preset]'));
  const toggleBtn = container.querySelector('[data-race-action="toggle"]');
  const resetBtn = container.querySelector('[data-race-action="reset"]');
  const reducedNote = container.querySelector('.race-reduced-note');
  const gridEl = container.querySelector('.race-grid');

  function clearTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function syncToggleBtn() {
    const reduced = prefersReducedMotion();
    if (reduced) {
      toggleBtn.disabled = true;
      toggleBtn.innerHTML = `${icon('check')}<span>Final counts</span>`;
      return;
    }
    toggleBtn.disabled = algos.length === 0;
    const allDone = lanes.length > 0 && lanes.every((l) => l.stepIdx >= l.steps.length - 1);
    if (running) {
      toggleBtn.innerHTML = `${icon('pause')}<span>Pause</span>`;
    } else if (allDone) {
      toggleBtn.innerHTML = `${icon('play')}<span>Race again</span>`;
    } else {
      toggleBtn.innerHTML = `${icon('play')}<span>Start</span>`;
    }
  }

  function stopRace() {
    running = false;
    clearTimer();
    syncToggleBtn();
  }

  function renderLane(lane, maxVal) {
    const step = lane.steps[lane.stepIdx];
    if (!step) return;
    const items = Array.isArray(step.items) ? step.items : [];
    const done = lane.stepIdx >= lane.steps.length - 1;

    const barsHtml = items
      .map((item, idx) => {
        const pct = maxVal > 0 ? Math.max(8, Math.round((item.val / maxVal) * 100)) : 50;
        const cls = ['race-bar'];
        if (done || hasIndex(step.sorted, idx)) {
          cls.push('is-sorted');
        } else if (hasIndex(step.swapping, idx)) {
          cls.push('is-swap');
        } else if (step.pivot === idx) {
          cls.push('is-pivot');
        } else if (hasIndex(step.compare, idx)) {
          cls.push('is-compare');
        }
        return `<span class="${cls.join(' ')}" style="height:${pct}%"></span>`;
      })
      .join('');

    lane.barsEl.innerHTML = barsHtml;

    const comps = lane.compAt[lane.stepIdx] ?? 0;
    lane.countEl.textContent = `${comps} comparison${comps === 1 ? '' : 's'}`;

    if (lane.finishOrder != null) {
      lane.rankEl.textContent = `#${lane.finishOrder}`;
      lane.rankEl.hidden = false;
      lane.cardEl.classList.add('is-done');
    } else {
      lane.rankEl.textContent = '';
      lane.rankEl.hidden = true;
      lane.cardEl.classList.remove('is-done');
    }
  }

  function buildLanes(nums) {
    stopRace();
    currentInput = nums.slice();
    const maxVal = Math.max(1, ...currentInput);
    finishedCount = 0;

    gridEl.innerHTML = '';
    lanes = algos.map((algo) => {
      const steps = algo.generateSteps(currentInput.slice()) || [];
      const compAt = countComparisonsPerStep(steps);

      const cardEl = document.createElement('div');
      cardEl.className = 'race-lane';
      cardEl.innerHTML = `
        <div class="race-lane-head">
          <a class="race-lane-title" href="#/p/${esc(algo.slug)}">${esc(algo.title)}</a>
          <span class="race-rank" hidden></span>
        </div>
        <div class="race-bars" aria-hidden="true"></div>
        <div class="race-lane-meta">
          <span class="race-comps">0 comparisons</span>
        </div>
      `;
      gridEl.appendChild(cardEl);

      return {
        algo,
        steps,
        compAt,
        stepIdx: 0,
        finishOrder: null,
        cardEl,
        barsEl: cardEl.querySelector('.race-bars'),
        countEl: cardEl.querySelector('.race-comps'),
        rankEl: cardEl.querySelector('.race-rank')
      };
    });

    const reduced = prefersReducedMotion();
    if (reducedNote) reducedNote.hidden = !reduced;

    if (reduced) {
      // Jump straight to final counts, ranked by total steps then comparisons
      const ranked = lanes
        .map((lane, idx) => ({
          lane,
          idx,
          totalSteps: lane.steps.length,
          totalComps: lane.compAt[lane.steps.length - 1] ?? 0
        }))
        .sort((a, b) => a.totalSteps - b.totalSteps || a.totalComps - b.totalComps || a.idx - b.idx);

      ranked.forEach((entry, rankIdx) => {
        entry.lane.stepIdx = Math.max(0, entry.lane.steps.length - 1);
        entry.lane.finishOrder = rankIdx + 1;
      });
      finishedCount = lanes.length;
    }

    for (const lane of lanes) {
      renderLane(lane, maxVal);
    }
    syncToggleBtn();
  }

  function tick() {
    if (destroyed || !running) return;
    const maxVal = Math.max(1, ...currentInput);
    const newlyFinished = [];
    let anyActive = false;

    for (const lane of lanes) {
      const lastIdx = Math.max(0, lane.steps.length - 1);
      if (lane.stepIdx < lastIdx) {
        lane.stepIdx = Math.min(lastIdx, lane.stepIdx + 1);
        if (lane.stepIdx >= lastIdx && lane.finishOrder == null) {
          newlyFinished.push(lane);
        } else {
          anyActive = true;
        }
        renderLane(lane, maxVal);
      }
    }

    if (newlyFinished.length > 0) {
      newlyFinished.sort((a, b) => {
        const ca = a.compAt[a.stepIdx] ?? 0;
        const cb = b.compAt[b.stepIdx] ?? 0;
        return ca - cb;
      });
      for (const lane of newlyFinished) {
        finishedCount++;
        lane.finishOrder = finishedCount;
        renderLane(lane, maxVal);
      }
    }

    if (!anyActive) {
      stopRace();
    }
  }

  function startRace() {
    if (prefersReducedMotion() || lanes.length === 0) return;
    const allDone = lanes.every((l) => l.stepIdx >= l.steps.length - 1);
    if (allDone) {
      buildLanes(currentInput);
    }
    running = true;
    syncToggleBtn();
    clearTimer();
    timerId = window.setInterval(tick, TICK_MS);
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetId = btn.dataset.preset;
      presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (algos.length > 0) {
        buildLanes(makeInput(presetId));
      }
    });
  });

  toggleBtn.addEventListener('click', () => {
    if (running) {
      stopRace();
    } else {
      startRace();
    }
  });

  resetBtn.addEventListener('click', () => {
    if (algos.length > 0) {
      buildLanes(makeInput(presetId));
    }
  });

  // Load all 7 problem modules
  Promise.all(
    (problemMetaList || []).map((meta) =>
      import(`../data/problems/${meta.slug}.js`).then((mod) => ({
        meta,
        problem: mod && mod.default
      }))
    )
  )
    .then((loaded) => {
      if (destroyed) return;
      algos = loaded
        .filter((entry) => entry.problem && Array.isArray(entry.problem.approaches) && entry.problem.approaches.length > 0)
        .map(({ problem }) => {
          // Use the most capable approach (e.g. Early exit for Bubble Sort)
          const ap = problem.approaches[problem.approaches.length - 1];
          const label =
            problem.approaches.length > 1 ? `${problem.title} (${ap.name.toLowerCase()})` : problem.title;
          return {
            slug: problem.slug,
            title: label,
            generateSteps: ap.generateSteps
          };
        });
      buildLanes(currentInput);
    })
    .catch(() => {
      if (destroyed) return;
      gridEl.innerHTML = '<div class="muted" style="font-size:14px">Could not load the sorting algorithms.</div>';
    });

  return function destroy() {
    destroyed = true;
    clearTimer();
  };
}
