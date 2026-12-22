import { icon } from './icons.js';
import { esc } from './math.js';
import { getBreakItBest, setBreakItBest } from './store.js';
import { orderBars } from './cardart.js';

function countComparisons(generateSteps, nums) {
  const steps = generateSteps(nums.slice()) || [];
  let total = 0;
  for (let i = 0; i < steps.length; i++) {
    if (Array.isArray(steps[i].compare) && steps[i].compare.length > 0) {
      total++;
    }
  }
  return total;
}

function makeDistinct(arr) {
  const seen = new Set();
  return arr.map((v) => {
    let cur = v;
    while (seen.has(cur)) cur += 1;
    seen.add(cur);
    return cur;
  });
}

// Heap's algorithm over all n! permutations (only called when n <= 8).
function computeMinMax(generateSteps, base) {
  const n = base.length;
  if (n > 8) return null;
  const a = base.slice();
  const c = new Array(n).fill(0);

  let minComps = countComparisons(generateSteps, a);
  // an animation that marks no comparisons has nothing to break: skip the slow search
  if (!minComps && !countComparisons(generateSteps, a.slice().reverse())) return null;
  let maxComps = minComps;
  let sampleNonMax = a.slice();

  let i = 0;
  while (i < n) {
    if (c[i] < i) {
      const swapIdx = i % 2 === 0 ? 0 : c[i];
      const tmp = a[swapIdx];
      a[swapIdx] = a[i];
      a[i] = tmp;

      const comps = countComparisons(generateSteps, a);
      if (comps < minComps) {
        minComps = comps;
        sampleNonMax = a.slice();
      }
      if (comps > maxComps) {
        maxComps = comps;
      }

      c[i]++;
      i = 0;
    } else {
      c[i] = 0;
      i++;
    }
  }

  return { minComps, maxComps, sampleNonMax };
}

export function createBreakIt(container, problem, approach) {
  // breakIt: false marks lessons where reordering breaks the premise, or where the animation
  // leaves comparisons out, so a count would mislead
  const off = problem?.breakIt === false || approach?.breakIt === false;
  if (!container || !problem || !approach || off || typeof approach.generateSteps !== 'function') {
    if (container) {
      container.innerHTML = '';
      container.hidden = true;
    }
    return;
  }

  const rawBase =
    Array.isArray(problem.defaultNumbers)
      ? problem.defaultNumbers
      : Array.isArray(problem.defaultInput)
        ? problem.defaultInput
        : typeof problem.makeInput === 'function'
          ? problem.makeInput()
          : null;

  if (
    !Array.isArray(rawBase) ||
    rawBase.length < 6 ||
    rawBase.length > 8 ||
    !rawBase.every((x) => typeof x === 'number' && Number.isFinite(x))
  ) {
    container.innerHTML = '';
    container.hidden = true;
    return;
  }

  const base = makeDistinct(rawBase);
  const stats = computeMinMax(approach.generateSteps, base);
  if (!stats || stats.maxComps <= 0) {
    container.innerHTML = '';
    container.hidden = true;
    return;
  }

  container.hidden = false;
  const { minComps, maxComps, sampleNonMax } = stats;

  if (minComps === maxComps) {
    const label =
      problem.approaches && problem.approaches.length > 1
        ? `${problem.title} (${approach.name})`
        : problem.title;
    const picture = orderBars(base);
    container.innerHTML = `
      <div class="breakit-card is-steady">
        <div class="breakit-layout">
          <div class="breakit-main">
            <div class="breakit-head">
              <span class="card-icon">${icon('shield')}</span>
              <h3 class="breakit-title">Why you can't break ${esc(label)}</h3>
            </div>
            <p class="breakit-body">
              No matter how you reorder these ${base.length} numbers, this algorithm always makes exactly
              <strong>${maxComps}</strong> comparisons. Its cost stays completely predictable: there is no unlucky worst-case order, though it also cannot take a shortcut when the list is already sorted.
            </p>
            <div class="breakit-steady-pill">
              <span>Fixed cost</span>
              <strong>${maxComps} comparisons</strong>
            </div>
          </div>
          <div class="breakit-art">${picture.markup(`any order: ${maxComps} comparisons`)}</div>
        </div>
      </div>
    `;
    const card = container.querySelector('.breakit-card');
    const order = base.slice();
    picture.place(card, order);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timer = window.setInterval(() => {
        if (!card.isConnected) {
          window.clearInterval(timer);
          return;
        }
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        picture.place(card, order);
      }, 1800);
    }
    return;
  }

  const storageKey = `${problem.slug}:${approach.id}`;
  const startOrder =
    countComparisons(approach.generateSteps, base) < maxComps ? base.slice() : sampleNonMax.slice();

  let current = startOrder.slice();
  let selectedIdx = -1;
  let best = getBreakItBest(storageKey);

  const picture = orderBars(base);
  container.innerHTML = `
    <div class="breakit-card">
      <div class="breakit-layout">
        <div class="breakit-main">
          <div class="breakit-head">
            <span class="card-icon">${icon('flag')}</span>
            <h3 class="breakit-title">Break it: force the worst case</h3>
          </div>
          <p class="breakit-body">
            Reorder these ${base.length} numbers to make the algorithm do as many comparisons as possible.
            Tap two cards to swap them, or use Tab, Enter/Space, or Alt + Arrow keys.
          </p>
          <div class="breakit-tiles" role="group" aria-label="Reorder numbers to maximize comparisons"></div>
          <div class="breakit-stats">
            <span>Comparisons <strong data-bi="cur">0</strong></span>
            <span>Your best <strong data-bi="best">0</strong></span>
            <span>True max <strong data-bi="max">${maxComps}</strong></span>
          </div>
          <div class="breakit-meter" aria-hidden="true">
            <div class="breakit-meter-fill" style="width:0%"></div>
          </div>
          <div class="breakit-actions">
            <button type="button" data-bi-action="reset">${icon('rotateCcw')}<span>Reset order</span></button>
          </div>
          <div class="breakit-win" hidden aria-live="polite">
            ${icon('check')}<span>You broke it! You found a worst-case order with ${maxComps} comparisons.</span>
          </div>
        </div>
        <div class="breakit-art">${picture.markup('taller = bigger, in your order')}</div>
      </div>
    </div>
  `;

  const cardEl = container.querySelector('.breakit-card');
  const tilesEl = container.querySelector('.breakit-tiles');
  const curEl = container.querySelector('[data-bi="cur"]');
  const bestEl = container.querySelector('[data-bi="best"]');
  const fillEl = container.querySelector('.breakit-meter-fill');
  const winEl = container.querySelector('.breakit-win');
  const resetBtn = container.querySelector('[data-bi-action="reset"]');

  function swap(a, b) {
    if (a < 0 || b < 0 || a >= current.length || b >= current.length || a === b) return;
    const tmp = current[a];
    current[a] = current[b];
    current[b] = tmp;
  }

  function render(focusIdx = -1) {
    const comps = countComparisons(approach.generateSteps, current);
    if (comps > best) {
      best = setBreakItBest(storageKey, comps);
    }
    const won = comps >= maxComps;
    const pct = Math.max(6, Math.min(100, Math.round((comps / maxComps) * 100)));

    curEl.textContent = String(comps);
    bestEl.textContent = String(best);
    fillEl.style.width = `${pct}%`;
    cardEl.classList.toggle('is-won', won);
    winEl.hidden = !won;

    tilesEl.innerHTML = current
      .map(
        (val, idx) => `
        <button
          type="button"
          class="breakit-tile${idx === selectedIdx ? ' is-selected' : ''}"
          data-bi-idx="${idx}"
          aria-pressed="${idx === selectedIdx}"
          aria-label="Position ${idx + 1}, value ${val}"
        >${val}</button>
      `
      )
      .join('');

    picture.place(cardEl, current, selectedIdx);

    if (focusIdx >= 0 && focusIdx < current.length) {
      const btn = tilesEl.querySelector(`[data-bi-idx="${focusIdx}"]`);
      btn?.focus();
    }
  }

  function pickOrSwap(idx) {
    if (selectedIdx === -1) {
      selectedIdx = idx;
      render(idx);
    } else if (selectedIdx === idx) {
      selectedIdx = -1;
      render(idx);
    } else {
      swap(selectedIdx, idx);
      selectedIdx = -1;
      render(idx);
    }
  }

  tilesEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.breakit-tile');
    if (!btn) return;
    pickOrSwap(Number(btn.dataset.biIdx));
  });

  tilesEl.addEventListener('keydown', (e) => {
    const btn = e.target.closest('.breakit-tile');
    if (!btn) return;
    const idx = Number(btn.dataset.biIdx);

    if (e.altKey && e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      swap(idx, idx - 1);
      selectedIdx = -1;
      render(idx - 1);
    } else if (e.altKey && e.key === 'ArrowRight' && idx < current.length - 1) {
      e.preventDefault();
      swap(idx, idx + 1);
      selectedIdx = -1;
      render(idx + 1);
    } else if (!e.altKey && e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      tilesEl.querySelector(`[data-bi-idx="${idx - 1}"]`)?.focus();
    } else if (!e.altKey && e.key === 'ArrowRight' && idx < current.length - 1) {
      e.preventDefault();
      tilesEl.querySelector(`[data-bi-idx="${idx + 1}"]`)?.focus();
    }
  });

  resetBtn.addEventListener('click', () => {
    current = startOrder.slice();
    selectedIdx = -1;
    render();
  });

  render();
}
