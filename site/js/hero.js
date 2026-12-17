// The small live demonstration on the home page: selection sort on six numbers,
// looping forever. The settled front of the row sits on a calm sage wash, and one
// line says what is true right now.
//
// It pauses when it scrolls out of view or the tab is hidden, stops every timer
// when the route changes (call the returned function), and shows a still frame
// with a "next step" button when the visitor prefers reduced motion.
import { icon } from './icons.js';

const ARRAYS = [
  [5, 2, 6, 1, 4, 3],
  [6, 3, 1, 5, 2, 4],
  [4, 6, 2, 5, 1, 3]
];
const N = 6;

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** Every frame of one selection sort: tile order, settled count, and what is highlighted. */
function buildFrames(values) {
  const val = values.slice();
  const ids = values.map((_, id) => id);
  const frames = [];
  const push = (k, extra) => frames.push({ order: ids.slice(), k, min: -1, compare: [], swap: [], ms: 450, ...extra });

  push(0, { ms: 900 });
  for (let i = 0; i < N - 1; i++) {
    let min = i;
    push(i, { min, ms: 520 });
    for (let j = i + 1; j < N; j++) {
      push(i, { min, compare: [j, min], ms: 420 });
      if (val[ids[j]] < val[ids[min]]) min = j;
    }
    if (min !== i) {
      push(i, { min, swap: [i, min], ms: 560 });
      [ids[i], ids[min]] = [ids[min], ids[i]];
    }
    push(i + 1, { ms: 620 });
  }
  push(N, { ms: 2800 });
  return frames;
}

/** The one line that stays true, worded for the number of settled slots. */
function trueLine(k) {
  if (k === 0) return 'The settled part starts empty, so it is trivially in order.';
  if (k >= N) return `All ${N} slots are settled. The line held after every pass.`;
  if (k === 1) return 'The first slot holds the smallest value.';
  return `The first ${k} slots hold the ${k} smallest values, in order.`;
}

export function mountHero(container) {
  if (!container) return () => {};
  const reduced = prefersReducedMotion();

  let arrayIdx = 0;
  let frames = buildFrames(ARRAYS[arrayIdx]);
  let idx = 0;
  let timer = null;
  let paused = false;
  let visible = true;
  let destroyed = false;
  let observer = null;

  container.innerHTML = `
    <div class="hd" role="group" aria-label="Live demonstration of selection sort. Slots under the sage wash always hold the smallest values, in order.">
      <div class="hd-top">
        <span class="hd-title">${reduced ? 'Selection sort, step by step' : 'Selection sort, live'}</span>
        <button type="button" class="hd-ctl"></button>
      </div>
      <div class="hd-row" style="--n:${N}" aria-hidden="true">
        <div class="hd-wash"><span class="hd-wash-label">settled</span></div>
        ${Array.from({ length: N }, (_, id) => `<div class="hd-tile" data-id="${id}"><span class="hd-val"></span><span class="hd-tag"></span></div>`).join('')}
      </div>
      <p class="hd-true">
        <span class="hd-true-label">What stays true</span>
        <span class="hd-true-text"${reduced ? ' aria-live="polite"' : ''}></span>
      </p>
      <div class="hd-key" aria-hidden="true">
        <span class="hd-key-item"><span class="hd-key-dot is-sage"></span>Settled</span>
        <span class="hd-key-item"><span class="hd-key-dot is-blue"></span>Comparing</span>
        <span class="hd-key-item"><span class="hd-key-dot is-sand"></span>Smallest</span>
        <span class="hd-key-item"><span class="hd-key-dot is-clay"></span>Swapping</span>
      </div>
    </div>
  `;

  const row = container.querySelector('.hd-row');
  const tiles = Array.from(container.querySelectorAll('.hd-tile'));
  const textEl = container.querySelector('.hd-true-text');
  const ctl = container.querySelector('.hd-ctl');

  function loadValues() {
    tiles.forEach((tile, id) => {
      tile.querySelector('.hd-val').textContent = String(ARRAYS[arrayIdx][id]);
    });
  }

  function paint() {
    const frame = frames[idx];
    row.style.setProperty('--k', String(frame.k));
    row.classList.toggle('has-wash', frame.k > 0);
    tiles.forEach((tile, id) => {
      const slot = frame.order.indexOf(id);
      const settled = slot < frame.k;
      const isMin = !settled && slot === frame.min;
      tile.style.setProperty('--i', String(slot));
      tile.classList.toggle('is-settled', settled);
      tile.classList.toggle('is-compare', !settled && frame.compare.includes(slot) && slot !== frame.min);
      tile.classList.toggle('is-min', isMin && !frame.swap.includes(slot));
      tile.classList.toggle('is-swap', frame.swap.includes(slot));
      tile.querySelector('.hd-tag').textContent = isMin ? 'min' : '';
    });
    textEl.textContent = trueLine(frame.k);
  }

  function clearTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function advance() {
    idx += 1;
    if (idx >= frames.length) {
      arrayIdx = (arrayIdx + 1) % ARRAYS.length;
      frames = buildFrames(ARRAYS[arrayIdx]);
      idx = 0;
      loadValues();
    }
    paint();
  }

  function canRun() {
    return !destroyed && !reduced && !paused && visible && !document.hidden;
  }

  function schedule() {
    clearTimer();
    if (!canRun()) return;
    timer = window.setTimeout(() => {
      timer = null;
      advance();
      schedule();
    }, frames[idx].ms);
  }

  function syncButton() {
    if (reduced) {
      ctl.innerHTML = `${icon('next')}<span>Next step</span>`;
      ctl.setAttribute('aria-label', 'Show the next step of the demonstration');
      return;
    }
    ctl.innerHTML = `${icon(paused ? 'play' : 'pause')}<span>${paused ? 'Play' : 'Pause'}</span>`;
    ctl.setAttribute('aria-label', paused ? 'Resume the demonstration' : 'Pause the demonstration');
  }

  ctl.addEventListener('click', () => {
    if (reduced) {
      advance();
      return;
    }
    paused = !paused;
    syncButton();
    schedule();
  });

  function onVisibility() {
    schedule();
  }
  document.addEventListener('visibilitychange', onVisibility);

  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      schedule();
    });
    observer.observe(container);
  }

  loadValues();
  if (reduced) {
    // a still frame in the middle of a pass: three slots settled, a comparison under way
    const still = frames.findIndex((f) => f.k === 3 && f.compare.length > 0);
    idx = still >= 0 ? still : 0;
  }
  paint();
  syncButton();
  schedule();

  return function destroy() {
    destroyed = true;
    clearTimer();
    document.removeEventListener('visibilitychange', onVisibility);
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  };
}
