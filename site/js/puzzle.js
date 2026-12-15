import { icon } from './icons.js';

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function arraysEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function shuffleLines(solution) {
  const arr = solution.slice();
  if (arr.length <= 1) return arr;

  const hasDistinct = new Set(arr).size > 1;
  for (let attempt = 0; attempt < 8; attempt++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    if (!hasDistinct || !arraysEqual(arr, solution)) {
      return arr;
    }
  }
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] !== arr[0]) {
      const tmp = arr[0];
      arr[0] = arr[i];
      arr[i] = tmp;
      break;
    }
  }
  return arr;
}

export function createPuzzle(container, pseudoLines) {
  const solution = (Array.isArray(pseudoLines) ? pseudoLines : []).filter(
    (line) => typeof line === 'string' && line.trim().length > 0
  );

  let current = shuffleLines(solution);
  let selectedIdx = -1;
  let checked = false;
  let hintedIdx = -1;
  let lastHintTarget = -1;
  let feedbackText = '';
  let feedbackKind = ''; // '' | 'ok' | 'err' | 'hint'

  container.innerHTML = `
    <p class="puzzle-intro">Put the pseudocode lines back in order. Click two lines to swap them, or use the up and down arrows.</p>
    <ol class="puzzle-list"></ol>
    <div class="puzzle-actions">
      <button type="button" class="pill-primary" data-action="check">${icon('check')}<span>Check</span></button>
      <button type="button" data-action="hint">${icon('lightbulb')}<span>Hint</span></button>
      <button type="button" data-action="reset">${icon('rotateCcw')}<span>Shuffle</span></button>
    </div>
    <p class="puzzle-feedback" aria-live="polite"></p>
  `;

  const listEl = container.querySelector('.puzzle-list');
  const feedbackEl = container.querySelector('.puzzle-feedback');
  const checkBtn = container.querySelector('[data-action="check"]');
  const hintBtn = container.querySelector('[data-action="hint"]');
  const resetBtn = container.querySelector('[data-action="reset"]');

  function clearStatus() {
    checked = false;
    hintedIdx = -1;
    lastHintTarget = -1;
    feedbackText = '';
    feedbackKind = '';
  }

  function render(focusInfo = null) {
    listEl.innerHTML = current
      .map((line, i) => {
        const classes = ['puzzle-item'];
        if (i === selectedIdx) classes.push('is-selected');
        if (i === hintedIdx) classes.push('is-hinted');
        if (checked) {
          classes.push(line === solution[i] ? 'is-correct' : 'is-wrong');
        }
        return `
          <li class="${classes.join(' ')}" data-idx="${i}" tabindex="0" aria-selected="${i === selectedIdx}">
            <span class="puzzle-text">${esc(line)}</span>
            <span class="puzzle-moves">
              <button type="button" class="puzzle-move-btn" data-dir="-1" data-idx="${i}" aria-label="Move line ${i + 1} up" ${i === 0 ? 'disabled' : ''}>${icon('arrowUp')}</button>
              <button type="button" class="puzzle-move-btn" data-dir="1" data-idx="${i}" aria-label="Move line ${i + 1} down" ${i === current.length - 1 ? 'disabled' : ''}>${icon('arrowDown')}</button>
            </span>
          </li>
        `;
      })
      .join('');

    feedbackEl.textContent = feedbackText;
    feedbackEl.className = 'puzzle-feedback' + (feedbackKind ? ` is-${feedbackKind}` : '');

    if (focusInfo) {
      const selector =
        focusInfo.type === 'move'
          ? `.puzzle-move-btn[data-idx="${focusInfo.idx}"][data-dir="${focusInfo.dir}"]`
          : `.puzzle-item[data-idx="${focusInfo.idx}"]`;
      const target = listEl.querySelector(selector);
      if (target && !target.disabled) {
        target.focus();
      } else {
        const fallback = listEl.querySelector(`.puzzle-item[data-idx="${focusInfo.idx}"]`);
        fallback?.focus();
      }
    }
  }

  function swap(a, b) {
    if (a < 0 || b < 0 || a >= current.length || b >= current.length || a === b) return;
    const tmp = current[a];
    current[a] = current[b];
    current[b] = tmp;
  }

  function selectOrSwap(idx) {
    if (selectedIdx === -1) {
      selectedIdx = idx;
      render({ type: 'item', idx });
    } else if (selectedIdx === idx) {
      selectedIdx = -1;
      render({ type: 'item', idx });
    } else {
      swap(selectedIdx, idx);
      selectedIdx = -1;
      clearStatus();
      render({ type: 'item', idx });
    }
  }

  listEl.addEventListener('click', (e) => {
    const moveBtn = e.target.closest('.puzzle-move-btn');
    if (moveBtn) {
      const idx = Number(moveBtn.dataset.idx);
      const dir = Number(moveBtn.dataset.dir);
      const next = idx + dir;
      if (next >= 0 && next < current.length) {
        swap(idx, next);
        selectedIdx = -1;
        clearStatus();
        render({ type: 'move', idx: next, dir });
      }
      return;
    }

    const itemEl = e.target.closest('.puzzle-item');
    if (itemEl) {
      selectOrSwap(Number(itemEl.dataset.idx));
    }
  });

  listEl.addEventListener('keydown', (e) => {
    if (e.target.closest('.puzzle-move-btn')) return;
    const itemEl = e.target.closest('.puzzle-item');
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.idx);

    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      selectOrSwap(idx);
    } else if (e.altKey && e.key === 'ArrowUp' && idx > 0) {
      e.preventDefault();
      swap(idx, idx - 1);
      selectedIdx = -1;
      clearStatus();
      render({ type: 'item', idx: idx - 1 });
    } else if (e.altKey && e.key === 'ArrowDown' && idx < current.length - 1) {
      e.preventDefault();
      swap(idx, idx + 1);
      selectedIdx = -1;
      clearStatus();
      render({ type: 'item', idx: idx + 1 });
    }
  });

  checkBtn.addEventListener('click', () => {
    selectedIdx = -1;
    hintedIdx = -1;
    lastHintTarget = -1;
    checked = true;

    let right = 0;
    for (let i = 0; i < solution.length; i++) {
      if (current[i] === solution[i]) right++;
    }

    if (right === solution.length) {
      feedbackText = 'Spot on! Every line is in the right order.';
      feedbackKind = 'ok';
    } else {
      feedbackText = `${right} of ${solution.length} lines are in the right place. Adjust the highlighted ones and try again.`;
      feedbackKind = 'err';
    }
    render();
  });

  hintBtn.addEventListener('click', () => {
    selectedIdx = -1;
    checked = false;

    const wrongIdx = solution.findIndex((line, i) => current[i] !== line);
    if (wrongIdx === -1) {
      hintedIdx = -1;
      lastHintTarget = -1;
      feedbackText = 'Everything is already in the right order — hit Check to confirm!';
      feedbackKind = 'ok';
      render();
      return;
    }

    const expected = solution[wrongIdx];
    let foundIdx = -1;
    for (let j = wrongIdx + 1; j < current.length; j++) {
      if (current[j] === expected) {
        foundIdx = j;
        break;
      }
    }

    if (foundIdx === -1) {
      render();
      return;
    }

    if (lastHintTarget === wrongIdx) {
      const [moved] = current.splice(foundIdx, 1);
      current.splice(wrongIdx, 0, moved);
      hintedIdx = wrongIdx;
      lastHintTarget = -1;
      feedbackText = `Moved "${expected.trim()}" into position ${wrongIdx + 1}.`;
      feedbackKind = 'hint';
    } else {
      hintedIdx = foundIdx;
      lastHintTarget = wrongIdx;
      feedbackText = `Position ${wrongIdx + 1} should be "${expected.trim()}" (currently at position ${foundIdx + 1}). Click Hint again to move it there.`;
      feedbackKind = 'hint';
    }
    render();
  });

  function reset() {
    current = shuffleLines(solution);
    selectedIdx = -1;
    clearStatus();
    render();
  }

  resetBtn.addEventListener('click', reset);

  render();

  return { reset };
}
