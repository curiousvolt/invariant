// "Build it with blocks": full-screen online-assessment workspace.
// The Build chapter shows a short invitation with "Open workspace", which opens
// a full-viewport modal dialog: statement + examples + hint on the left,
// Scratch-style block palette and program on the right.
import { icon } from './icons.js';
import { esc, renderMath } from './math.js';
import {
  SLOT_LABELS,
  buildPalette,
  buildTree,
  describeBlock,
  getSlotChoices,
  grade,
  slotDisplay,
  slotKeysFor,
  templateParts
} from './blocks-core.js';
import { runProgram } from './runner.js';

const KIND_LABELS = {
  loop: 'Loop',
  cond: 'Decision',
  data: 'Data',
  act: 'Action',
  head: 'Function',
  out: 'Output'
};

// Blanks where any expression that means the right thing is fine, so the learner may type it.
// Direction, operator and type stay as fixed choices.
const TYPED_SLOTS = new Set([
  'cond', 'start', 'end', 'value', 'target', 'a', 'b', 'list', 'item', 'times', 'name', 'args', 'from', 'to', 'stack', 'set', 'var'
]);

const LEVEL_LABELS = {
  pseudo: 'Plain steps',
  cpp: 'Real C++'
};

const DOUBLY_RE = /\bdll\b|doubly/i;
const MATRIX_WORD_RE = /matrix|grid|board|sudoku|maze/i;
const TREE_FIELD_KEYS = new Set(['root', 'tree', 'p', 'q', 't1', 't2', 'nodes', 'level']);
const NON_MATRIX_KEYS = new Set(['edges', 'intervals', 'queries', 'pairs', 'triplets', 'quadruplets']);
const NON_LL_KEYS = new Set(['pairs', 'indices', 'order', 'result']);

function joinList(items) {
  if (items.length <= 1) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function capitalize(str) {
  return str ? str[0].toUpperCase() + str.slice(1) : '';
}

function wireTablistKeys(containerEl, selector, onSelect) {
  if (!containerEl) return;
  containerEl.addEventListener('keydown', (e) => {
    const btn = e.target.closest(selector);
    if (!btn) return;
    const btns = [...containerEl.querySelectorAll(selector)].filter((b) => !b.hidden);
    if (btns.length < 2) return;
    const idx = btns.indexOf(btn);
    if (idx < 0) return;
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % btns.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + btns.length) % btns.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = btns.length - 1;
    if (next < 0) return;
    e.preventDefault();
    btns[next].focus();
    onSelect(btns[next]);
  });
}

// ---- Draggable dividers ----

const WIDTHS_KEY = 'dsa:oa-widths';
// axis y: the handle sits above the pane it resizes
const SPLITS = {
  problem: { prop: '--oa-left', min: 220, keep: 620 },
  palette: { prop: '--oa-palette', min: 200, keep: 280 },
  console: { prop: '--oa-console', min: 96, keep: 280, axis: 'y' }
};

function wireSplitters(shell) {
  let widths = {};
  try {
    const saved = JSON.parse(localStorage.getItem(WIDTHS_KEY));
    if (isPlainObject(saved)) widths = saved;
  } catch {
    widths = {};
  }
  const save = () => {
    try {
      localStorage.setItem(WIDTHS_KEY, JSON.stringify(widths));
    } catch {
      // private windows: the width simply is not remembered
    }
  };

  shell.querySelectorAll('[data-split]').forEach((handle) => {
    const name = handle.dataset.split;
    const { prop, min, keep, axis } = SPLITS[name];
    const y = axis === 'y';
    const pane = y ? handle.nextElementSibling : handle.previousElementSibling;
    const size = () => pane.getBoundingClientRect()[y ? 'height' : 'width'];
    const set = (px) => {
      const room = handle.parentElement[y ? 'clientHeight' : 'clientWidth'] - keep;
      widths[name] = Math.round(Math.max(min, Math.min(px, Math.max(min, room))));
      shell.style.setProperty(prop, `${widths[name]}px`);
    };
    if (Number.isFinite(widths[name])) shell.style.setProperty(prop, `${widths[name]}px`);

    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      const at = y ? e.clientY : e.clientX;
      const from = size();
      const move = (ev) => set(from + (y ? at - ev.clientY : ev.clientX - at));
      const stop = () => {
        handle.removeEventListener('pointermove', move);
        save();
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('lostpointercapture', stop, { once: true });
    });
    handle.addEventListener('keydown', (e) => {
      const grow = y ? 'ArrowUp' : 'ArrowRight';
      const shrink = y ? 'ArrowDown' : 'ArrowLeft';
      if (e.key !== grow && e.key !== shrink) return;
      e.preventDefault();
      set(size() + (e.key === grow ? 24 : -24));
      save();
    });
    handle.addEventListener('dblclick', () => {
      delete widths[name];
      shell.style.removeProperty(prop);
      save();
    });
  });
}

// ---- Problem statement example generation & formatting ----

function cloneValue(val) {
  if (val === null || typeof val !== 'object') return val;
  if (typeof structuredClone === 'function') return structuredClone(val);
  return JSON.parse(JSON.stringify(val));
}

function isPlainObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function isScalar(val) {
  if (val === null) return true;
  const t = typeof val;
  if (t === 'number') return Number.isFinite(val);
  return t === 'string' || t === 'boolean';
}

function isNonNullScalar(val) {
  return val !== null && isScalar(val);
}

function formatScalarText(val) {
  if (val === null) return 'null';
  if (typeof val === 'string') return JSON.stringify(val);
  return String(val);
}

function isMatrix2D(val) {
  if (!Array.isArray(val) || val.length < 2 || val.length > 10) return false;
  const cols = Array.isArray(val[0]) ? val[0].length : 0;
  if (cols < 2 || cols > 10) return false;
  return val.every(
    (row) => Array.isArray(row) && row.length === cols && row.every(isNonNullScalar)
  );
}

function isJagged2D(val) {
  if (!Array.isArray(val) || val.length < 2 || val.length > 12) return false;
  return val.every(
    (row) => Array.isArray(row) && row.length <= 14 && row.every(isNonNullScalar)
  );
}

function hasMatrixInput(val) {
  if (isMatrix2D(val)) return true;
  if (isPlainObject(val)) {
    return Object.entries(val).some(([k, v]) => !NON_MATRIX_KEYS.has(k) && isMatrix2D(v));
  }
  return false;
}

function formatLinkedListHtml(arr, doubly) {
  if (!Array.isArray(arr) || arr.length > 16 || !arr.every(isNonNullScalar)) return null;
  if (arr.length === 0) {
    return '<span class="oa-ll"><span class="oa-ll-null">null</span></span>';
  }
  const arrow = doubly ? '\u21c4' : '\u2192';
  const parts = arr.map((v) => `<span class="oa-ll-node">${esc(String(v))}</span>`);
  const joined = parts.join(`<span class="oa-ll-arrow" aria-hidden="true">${arrow}</span>`);
  if (doubly) {
    return `<span class="oa-ll">${joined}</span>`;
  }
  return `<span class="oa-ll">${joined}<span class="oa-ll-arrow" aria-hidden="true">\u2192</span><span class="oa-ll-null">null</span></span>`;
}

function parseLevelOrderTree(level) {
  if (!Array.isArray(level) || level.length > 31) return null;
  if (!level.every((x) => x === null || x === undefined || isScalar(x))) return null;
  if (level.length === 0 || level[0] === null || level[0] === undefined) {
    return { nodes: [], edges: [] };
  }
  const nodes = [];
  const edges = [];
  const makeNode = (val) => {
    const node = { id: `t${nodes.length}`, val, left: null, right: null };
    nodes.push(node);
    return node;
  };
  const root = makeNode(level[0]);
  const queue = [root];
  let idx = 1;
  while (queue.length > 0 && idx < level.length) {
    const cur = queue.shift();
    if (idx < level.length && level[idx] !== null && level[idx] !== undefined) {
      cur.left = makeNode(level[idx]);
      edges.push({ from: cur.id, to: cur.left.id, side: 'L' });
      queue.push(cur.left);
    }
    idx++;
    if (idx < level.length && level[idx] !== null && level[idx] !== undefined) {
      cur.right = makeNode(level[idx]);
      edges.push({ from: cur.id, to: cur.right.id, side: 'R' });
      queue.push(cur.right);
    }
    idx++;
  }
  if (nodes.length > 15) return null;
  if (nodes.some((n) => String(n.val).length > 4)) return null;
  return { nodes, edges };
}

function formatTreeHtml(level) {
  const parsed = parseLevelOrderTree(level);
  if (!parsed) return null;
  const { nodes, edges } = parsed;
  if (nodes.length === 0) {
    return '<div class="oa-ex-tree-wrap"><code class="oa-ex-code">null</code><span class="oa-ex-caption">empty tree</span></div>';
  }

  const R = 13;
  const PAD = 18;
  const STEP_X = 30;
  const STEP_Y = 38;

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const pos = new Map();
  let slot = 0;
  let maxDepth = 0;

  function walk(node, depth) {
    if (!node) return;
    if (depth > maxDepth) maxDepth = depth;
    if (node.left) walk(node.left, depth + 1);
    pos.set(node.id, [PAD + slot++ * STEP_X, PAD + depth * STEP_Y]);
    if (node.right) walk(node.right, depth + 1);
  }
  walk(byId.get('t0'), 0);

  if (maxDepth > 5) return null;

  const xs = [...pos.values()].map((p) => p[0]);
  const ys = [...pos.values()].map((p) => p[1]);
  const width = Math.max(...xs) + PAD;
  const height = Math.max(...ys) + PAD;

  const edgeSvg = edges
    .map((e) => {
      const a = pos.get(e.from);
      const b = pos.get(e.to);
      if (!a || !b) return '';
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const x1 = a[0] + (dx / len) * R;
      const y1 = a[1] + (dy / len) * R;
      const x2 = b[0] - (dx / len) * R;
      const y2 = b[1] - (dy / len) * R;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    })
    .join('');

  const nodeSvg = nodes
    .map((n) => {
      const [x, y] = pos.get(n.id);
      return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="${R}"/><text dy="0.35em">${esc(String(n.val))}</text></g>`;
    })
    .join('');

  const levelStr = `[${level
    .map((v) => (v === null || v === undefined ? 'null' : formatScalarText(v)))
    .join(', ')}]`;

  return `
    <div class="oa-ex-tree-wrap">
      <svg class="oa-ex-tree" viewBox="0 0 ${width} ${height}" style="max-width:${width}px" role="img" aria-label="Binary tree ${esc(levelStr)}">
        <g class="oa-ex-tree-edges">${edgeSvg}</g>
        <g class="oa-ex-tree-nodes">${nodeSvg}</g>
      </svg>
      <span class="oa-ex-caption">${esc(levelStr)}</span>
    </div>`;
}

function formatMatrixHtml(mat) {
  const rowsHtml = mat
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => `<td>${esc(typeof cell === 'string' ? cell : String(cell))}</td>`)
          .join('')}</tr>`
    )
    .join('');
  return `<div class="oa-ex-grid-wrap"><table class="oa-ex-grid" role="grid"><tbody>${rowsHtml}</tbody></table></div>`;
}

function format2DTextHtml(arr, jagged) {
  const rowTexts = arr.map((r) => `[${r.map(formatScalarText).join(', ')}]`);
  if (jagged) {
    return `<pre class="oa-ex-pre">${esc(rowTexts.join('\n'))}</pre>`;
  }
  const inline = `[${rowTexts.join(', ')}]`;
  if (inline.length <= 44) {
    return `<code class="oa-ex-code">${esc(inline)}</code>`;
  }
  return `<pre class="oa-ex-pre">[\n${esc(rowTexts.map((r) => `  ${r}`).join(',\n'))}\n]</pre>`;
}

function formatExampleValue(val, ctx, depth = 0) {
  if (depth > 2 || val === undefined) return null;

  if (isScalar(val)) {
    return `<code class="oa-ex-code">${esc(formatScalarText(val))}</code>`;
  }

  if (Array.isArray(val)) {
    const isTreeTopic = ctx.topic === 'binary-trees' || ctx.topic === 'bst';
    if (isTreeTopic) {
      const hasNull = val.some((x) => x === null);
      const looksLikeTreeInput =
        ctx.isInput && (!ctx.fieldKey || TREE_FIELD_KEYS.has(ctx.fieldKey) || hasNull);
      const looksLikeTreeOutput = !ctx.isInput && hasNull;
      if (looksLikeTreeInput || looksLikeTreeOutput) {
        const treeHtml = formatTreeHtml(val);
        if (treeHtml) return treeHtml;
      }
    }

    const isLLTopic = ctx.topic === 'linked-list';
    if (
      isLLTopic &&
      val.length <= 16 &&
      val.every(isNonNullScalar) &&
      (!ctx.fieldKey || !NON_LL_KEYS.has(ctx.fieldKey))
    ) {
      const llHtml = formatLinkedListHtml(val, ctx.isDoubly);
      if (llHtml) return llHtml;
    }

    if (val.length === 0) {
      return '<code class="oa-ex-code">[]</code>';
    }

    if (val.length <= 28 && val.every(isScalar)) {
      const text = `[${val.map(formatScalarText).join(', ')}]`;
      return `<code class="oa-ex-code">${esc(text)}</code>`;
    }

    if (isMatrix2D(val)) {
      const showGrid =
        (ctx.isInput && !NON_MATRIX_KEYS.has(ctx.fieldKey || '')) ||
        (!ctx.isInput && (ctx.inputWasMatrix || MATRIX_WORD_RE.test(ctx.slug || '')));
      if (showGrid) return formatMatrixHtml(val);
      return format2DTextHtml(val, false);
    }

    if (isJagged2D(val)) {
      const uniform = val.every((r) => r.length === val[0].length);
      return format2DTextHtml(val, !uniform);
    }

    return null;
  }

  if (isPlainObject(val)) {
    const entries = Object.entries(val);
    if (entries.length === 0 || entries.length > 6) return null;
    const rows = [];
    for (const [k, v] of entries) {
      const html = formatExampleValue(v, { ...ctx, fieldKey: k }, depth + 1);
      if (html === null) return null;
      rows.push(
        `<div class="oa-ex-field"><span class="oa-ex-key">${esc(k)}</span><span class="oa-ex-eq" aria-hidden="true">=</span><div class="oa-ex-fval">${html}</div></div>`
      );
    }
    return `<div class="oa-ex-fields">${rows.join('')}</div>`;
  }

  return null;
}

function buildExamples(problem) {
  if (!problem || typeof problem.expected !== 'function') return [];

  const baseCtx = {
    topic: problem.topic || '',
    slug: problem.slug || '',
    isDoubly: DOUBLY_RE.test(problem.slug || '') || DOUBLY_RE.test(problem.title || '')
  };

  const examples = [];
  const seen = new Set();

  function tryCandidate(raw) {
    if (raw === undefined) return;
    try {
      const forDisplay = cloneValue(raw);
      const forRun = cloneValue(raw);
      const key = JSON.stringify(forDisplay);
      if (typeof key !== 'string' || seen.has(key)) return;

      const out = problem.expected(forRun);
      const inputWasMatrix = hasMatrixInput(forDisplay);
      const inputHtml = formatExampleValue(forDisplay, {
        ...baseCtx,
        isInput: true,
        inputWasMatrix
      });
      const outputHtml = formatExampleValue(out, {
        ...baseCtx,
        isInput: false,
        inputWasMatrix
      });
      if (!inputHtml || !outputHtml) return;

      seen.add(key);
      examples.push({ inputHtml, outputHtml });
    } catch {
      // Skip inputs that throw or cannot be cloned/formatted cleanly.
    }
  }

  const first =
    problem.defaultInput !== undefined ? problem.defaultInput : problem.defaultNumbers;
  if (first !== undefined) tryCandidate(first);

  if (typeof problem.makeInput === 'function') {
    for (let attempt = 0; attempt < 14 && examples.length < 3; attempt++) {
      try {
        tryCandidate(problem.makeInput());
      } catch {
        // Skip failing makeInput calls.
      }
    }
  }

  return examples;
}

function renderExamplesHtml(examples) {
  if (!examples.length) return '';
  return `
    <div class="oa-examples">
      <p class="oa-section-label">Examples</p>
      <div class="oa-example-list">
        ${examples
          .map(
            (ex, idx) => `
          <div class="oa-example">
            <p class="oa-example-num">Example ${idx + 1}</p>
            <dl class="oa-example-io">
              <div class="oa-io-row">
                <dt>Input</dt>
                <dd>${ex.inputHtml}</dd>
              </div>
              <div class="oa-io-row">
                <dt>Output</dt>
                <dd>${ex.outputHtml}</dd>
              </div>
            </dl>
          </div>`
          )
          .join('')}
      </div>
    </div>`;
}

// ---- Main workspace component ----

export function createBlocks(container, problemOrApproach, options = {}) {
  if (!container) return null;
  if (typeof container._blocksCleanup === 'function') {
    container._blocksCleanup();
    container._blocksCleanup = null;
  }

  const isProblem = Array.isArray(problemOrApproach?.approaches);
  const problem = isProblem
    ? problemOrApproach
    : {
        title: problemOrApproach?.name || 'Build it with blocks',
        summary: '',
        approaches: problemOrApproach ? [problemOrApproach] : []
      };

  const approaches = problem.approaches || [];
  const hasAnyBlocks = approaches.some(
    (a) => (a?.pseudo && a.pseudo.length > 0) || (a?.cpp && a.cpp.length > 0)
  );
  if (!hasAnyBlocks) {
    container.hidden = true;
    container.innerHTML = '';
    return null;
  }
  container.hidden = false;

  const onApproachChange =
    typeof options.onApproachChange === 'function' ? options.onApproachChange : null;

  let activeApproachIdx =
    typeof options.approachIdx === 'number' &&
    options.approachIdx >= 0 &&
    options.approachIdx < approaches.length
      ? options.approachIdx
      : 0;

  const hasMultipleApproaches = approaches.length > 1;
  const examples = buildExamples(problem);

  function sourcesFor(idx) {
    const ap = approaches[idx] || {};
    return {
      pseudo: Array.isArray(ap.pseudo) ? ap.pseudo : [],
      cpp: Array.isArray(ap.cpp) ? ap.cpp : []
    };
  }

  function defaultLevelFor(idx) {
    const src = sourcesFor(idx);
    return src.pseudo.length ? 'pseudo' : 'cpp';
  }

  let level = defaultLevelFor(activeApproachIdx);
  let mobilePane = 'blocks';
  let expected = [];
  let expectedCount = 0;
  let palette = { categories: [], definedFns: new Set() };
  let paletteByKey = new Map();
  let program = [];
  let selected = 'root';
  let marks = null;
  let slotMarks = null;
  let verdictText = '';
  let verdictTone = '';
  let verdictDetail = null;
  let consoleOpen = false;
  let caseIdx = 0;
  let solved = false;
  let nodes = new Map();
  let nextId = 0;
  let initializedKey = null;

  const savedStates = new Map();

  let picker = null;
  let pickerClosedAt = 0;
  let openedByFocusAt = 0;
  let suppressFocusOpen = false;
  let drag = null;
  let swallowClick = false;

  const titleText = problem.title || 'Build it with blocks';

  container.innerHTML = `
    <div class="blocks-invite">
      <div class="blocks-invite-main">
        <div class="blocks-title-row">
          <span class="card-icon">${icon('puzzle')}</span>
          <h3 class="blocks-title">Build it with blocks</h3>
        </div>
        <p class="blocks-invite-text">
          Open the full-screen workspace to read the problem beside the block palette and snap the algorithm together in plain steps or real C++.
        </p>
        <p class="blocks-invite-status" data-invite-status hidden></p>
      </div>
      <div class="blocks-invite-cta">
        <button type="button" class="pill pill-primary blocks-open-btn" data-act="open">
          ${icon('expand')}<span>Open workspace</span>
        </button>
      </div>
    </div>

    <dialog class="blocks-full" aria-label="${esc(titleText)} workspace">
      <div class="oa-shell" tabindex="-1" data-mobile-pane="${mobilePane}">
        <header class="oa-topbar">
          <div class="oa-bar-brand">
            <h2 class="oa-title">${esc(titleText)}</h2>
            ${
              hasMultipleApproaches
                ? `
            <div class="oa-approach-tabs" role="tablist" aria-label="Approach">
              ${approaches
                .map(
                  (ap, idx) =>
                    `<button type="button" role="tab" class="oa-seg-btn" data-oa-approach="${idx}" aria-selected="${idx === activeApproachIdx}" aria-pressed="${idx === activeApproachIdx}" tabindex="${idx === activeApproachIdx ? '0' : '-1'}">${esc(ap.name)}</button>`
                )
                .join('')}
            </div>`
                : ''
            }
          </div>

          <div class="oa-bar-tools">
            <div class="oa-level-tabs" role="tablist" aria-label="Block language">
              <button type="button" role="tab" class="oa-seg-btn" data-level="pseudo">Plain steps</button>
              <button type="button" role="tab" class="oa-seg-btn" data-level="cpp">Real C++</button>
            </div>
          </div>

          <button type="button" class="oa-close-btn" data-act="close" aria-label="Close workspace">
            ${icon('close')}<span>Close</span>
          </button>
        </header>

        <div class="oa-mobile-tabs" role="tablist" aria-label="Workspace view">
          <button type="button" role="tab" class="oa-mobile-tab" id="oa-tab-problem" data-oa-pane="problem" aria-controls="oa-pane-problem" aria-selected="${mobilePane === 'problem'}" tabindex="${mobilePane === 'problem' ? '0' : '-1'}">Problem</button>
          <button type="button" role="tab" class="oa-mobile-tab" id="oa-tab-blocks" data-oa-pane="blocks" aria-controls="oa-pane-blocks" aria-selected="${mobilePane === 'blocks'}" tabindex="${mobilePane === 'blocks' ? '0' : '-1'}">Blocks</button>
        </div>

        <div class="oa-main">
          <aside class="oa-problem-pane" id="oa-pane-problem" aria-label="Problem statement">
            <div class="oa-stmt">
              <h2 class="oa-stmt-title">${esc(titleText)}</h2>
              ${problem.summary ? `<p class="oa-stmt-summary">${renderMath(problem.summary)}</p>` : ''}
              ${renderExamplesHtml(examples)}
              <details class="oa-hint" data-hint hidden>
                <summary class="oa-hint-toggle">
                  <span class="oa-hint-label">${icon('lightbulb')}<span>Hint</span></span>
                  <span class="oa-hint-chev" aria-hidden="true">${icon('chevronDown')}</span>
                </summary>
                <p class="oa-hint-body" data-hint-body></p>
              </details>
            </div>
          </aside>

          <div class="oa-split" data-split="problem" role="separator" aria-orientation="vertical" aria-label="Resize the problem panel" tabindex="0"></div>

          <section class="oa-blocks-pane" id="oa-pane-blocks" aria-label="Block builder">
            <div class="blocks-bench">
              <div class="blocks-side">
                <div class="blocks-pane-head">
                  <p class="blocks-label">Blocks</p>
                  <div class="blocks-key" aria-hidden="true">
                    <span class="blocks-key-item"><span class="blocks-dot is-loop"></span>Loop</span>
                    <span class="blocks-key-item"><span class="blocks-dot is-cond"></span>Decision</span>
                    <span class="blocks-key-item"><span class="blocks-dot is-data"></span>Data</span>
                    <span class="blocks-key-item"><span class="blocks-dot is-act"></span>Action</span>
                    <span class="blocks-key-item"><span class="blocks-dot is-out"></span>Output</span>
                  </div>
                </div>
                <div class="blocks-tray blocks-palette" data-tray></div>
                <div class="blocks-info" data-info aria-live="polite">
                  <span class="blocks-info-hint">Hover or select a block to see what it does.</span>
                </div>
              </div>

              <div class="oa-split" data-split="palette" role="separator" aria-orientation="vertical" aria-label="Resize the block list" tabindex="0"></div>

              <div class="blocks-side">
                <div class="blocks-pane-head">
                  <p class="blocks-label">Your program</p>
                  <span class="blocks-count" data-count="program"></span>
                </div>
                <div class="blocks-program slot" data-slot="root" tabindex="0" role="group" aria-label="Your program. Press Enter to add the next block at the end. On a block, Alt and the arrow keys move it, Delete removes it."></div>
              </div>
            </div>

            <div class="oa-split oa-split-y" data-split="console" role="separator" aria-orientation="horizontal" aria-label="Resize the result panel" tabindex="0" hidden></div>

            <div class="oa-console">
              <div class="oa-console-body" id="oa-console-body" data-console-body aria-live="polite" hidden></div>
              <div class="oa-console-bar">
                <button type="button" class="oa-console-toggle" data-act="console" aria-expanded="false" aria-controls="oa-console-body">
                  <span>Test result</span>${icon('chevronDown')}
                </button>
                <div class="oa-actions">
                  <button type="button" class="oa-act-btn" data-act="reset">${icon('rotateCcw')}<span>Start over</span></button>
                  <button type="button" class="oa-act-btn" data-act="solve">${icon('eye')}<span>Show solution</span></button>
                  <button type="button" class="pill-primary oa-act-btn oa-check" data-act="check">${icon('check')}<span>Check</span></button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div class="blank-picker" data-picker hidden></div>
      </div>
    </dialog>
  `;

  const openBtn = container.querySelector('[data-act="open"]');
  wireSplitters(container.querySelector('.oa-shell'));
  const inviteStatusEl = container.querySelector('[data-invite-status]');
  const dialog = container.querySelector('.blocks-full');
  const shell = dialog.querySelector('.oa-shell');
  const approachTablist = shell.querySelector('.oa-approach-tabs');
  const levelTablist = shell.querySelector('.oa-level-tabs');
  const mobileTablist = shell.querySelector('.oa-mobile-tabs');
  const hintEl = shell.querySelector('[data-hint]');
  const hintBodyEl = shell.querySelector('[data-hint-body]');
  const consoleBodyEl = shell.querySelector('[data-console-body]');
  const consoleToggle = shell.querySelector('[data-act="console"]');
  const consoleSplit = shell.querySelector('[data-split="console"]');
  const trayEl = shell.querySelector('[data-tray]');
  const programEl = shell.querySelector('.blocks-program');
  const programCountEl = shell.querySelector('[data-count="program"]');
  const infoEl = shell.querySelector('[data-info]');
  const pickerEl = shell.querySelector('[data-picker]');

  function stateKey(idx, lang) {
    return `${idx}:${lang}`;
  }

  function saveCurrentState() {
    if (!initializedKey) return;
    savedStates.set(initializedKey, {
      program,
      nodes,
      nextId,
      selected,
      marks,
      slotMarks,
      verdictText,
      verdictTone,
      verdictDetail,
      solved
    });
  }

  const smallScreen = window.matchMedia('(max-width: 599px), (max-width: 899px) and (max-height: 500px)');

  // detail: { undo } after the program was replaced, or { kind, index, total, input, expected, got, cases } from the runner, when it ran
  function setVerdict(text, tone = '', detail = null) {
    verdictText = text;
    verdictTone = tone;
    verdictDetail = detail;
    caseIdx = 0;
    renderConsole();
    // on a small screen the result covers the palette, so it steps aside once the program changes
    if (!text && smallScreen.matches) setConsoleOpen(false);
  }

  function setConsoleOpen(open) {
    consoleOpen = open;
    shell.classList.toggle('has-result', open);
    consoleBodyEl.hidden = !open;
    consoleSplit.hidden = !open;
    consoleToggle.setAttribute('aria-expanded', String(open));
  }

  function fieldHtml(label, value, tone = '') {
    return `<div class="oa-field${tone ? ` is-${tone}` : ''}"><span class="oa-field-label">${esc(label === 'input' ? 'Input' : label)}</span><code class="oa-field-value">${esc(value)}</code></div>`;
  }

  function renderConsole() {
    const d = verdictDetail;
    if (!verdictText) {
      consoleBodyEl.innerHTML = '<p class="oa-console-empty">Press Check to run your program on the test cases.</p>';
      return;
    }
    const heading =
      verdictTone === 'ok'
        ? 'Accepted'
        : verdictTone === 'err'
          ? { wrong: 'Wrong answer', runtime: 'Runtime error', compile: 'Compile error' }[d?.kind] || 'Not quite yet'
          : 'Note';
    const count = d?.cases
      ? `${d.tests} / ${d.tests} tests passed`
      : d?.index
        ? `Failed on test ${d.index} of ${d.total}`
        : '';
    let cases = '';
    if (d?.cases?.length) {
      const c = d.cases[caseIdx] || d.cases[0];
      cases = `
        <div class="oa-cases" role="group" aria-label="Sample test cases">
          ${d.cases.map((_, i) => `<button type="button" class="oa-case" data-case="${i}" aria-pressed="${i === caseIdx}">Case ${i + 1}</button>`).join('')}
        </div>
        ${c.input.map(([k, v]) => fieldHtml(k, v)).join('')}
        ${fieldHtml('Output', c.expected, 'ok')}`;
    } else if (d?.input) {
      cases = `
        ${d.input.map(([k, v]) => fieldHtml(k, v)).join('')}
        ${d.got === undefined ? '' : fieldHtml('Your output', d.got, 'err')}
        ${fieldHtml('Expected', d.expected, 'ok')}`;
    }
    // a wrong answer is fully told by the fields, so the sentence would only repeat them
    const message = d?.kind === 'wrong' ? '' : d?.message || verdictText;
    consoleBodyEl.innerHTML = `
      <div class="oa-result-head${verdictTone ? ` is-${verdictTone}` : ''}">
        <h3 class="oa-result-title">${esc(heading)}</h3>
        ${count ? `<span class="oa-result-count">${esc(count)}</span>` : ''}
      </div>
      ${message ? `<p class="oa-result-message">${esc(message).replace(/`([^`]+)`/g, '<code>$1</code>')}</p>` : ''}
      ${d?.undo ? `<button type="button" class="pill oa-undo" data-act="undo">${icon('rotateCcw')}<span>Put my blocks back</span></button>` : ''}
      ${cases}`;
  }

  function showInfo(node) {
    if (!node) {
      infoEl.innerHTML =
        '<span class="blocks-info-hint">Hover or select a block to see what it does.</span>';
      return;
    }
    const tag = KIND_LABELS[node.kind] || 'Block';
    const desc = describeBlock(node, palette.definedFns);
    infoEl.innerHTML = `<span class="blocks-info-tag kind-${esc(node.kind)}">${esc(tag)}</span><span class="blocks-info-text">${esc(desc)}</span>`;
  }

  function countPlaced(list) {
    let total = 0;
    for (const node of list) total += 1 + countPlaced(node.children);
    return total;
  }

  function updateInviteStatus() {
    if (!inviteStatusEl) return;
    const placed = countPlaced(program);
    if (placed === 0) {
      inviteStatusEl.textContent = '';
      inviteStatusEl.hidden = true;
      return;
    }
    const apName = hasMultipleApproaches ? `${approaches[activeApproachIdx]?.name || ''}, ` : '';
    const langLabel = LEVEL_LABELS[level] || level;
    if (solved) {
      inviteStatusEl.textContent = `Built and checked (${apName}${langLabel}). Reopen any time.`;
      inviteStatusEl.className = 'blocks-invite-status is-ok';
    } else {
      inviteStatusEl.textContent = `In progress: ${placed} of ${expectedCount} blocks placed (${apName}${langLabel}).`;
      inviteStatusEl.className = 'blocks-invite-status';
    }
    inviteStatusEl.hidden = false;
  }

  function syncHint(collapse = false) {
    const ap = approaches[activeApproachIdx];
    const hasIdea = Boolean(ap && ap.idea);
    if (collapse) hintEl.open = false;
    hintEl.hidden = !hasIdea;
    hintBodyEl.innerHTML = hasIdea ? renderMath(ap.idea) : '';
  }

  function setMobilePane(nextPane) {
    if (nextPane !== 'problem' && nextPane !== 'blocks') return;
    if (mobilePane === nextPane) return;
    closePicker();
    mobilePane = nextPane;
    shell.dataset.mobilePane = mobilePane;
    shell.querySelectorAll('[data-oa-pane]').forEach((btn) => {
      const on = btn.dataset.oaPane === mobilePane;
      btn.setAttribute('aria-selected', String(on));
      btn.setAttribute('tabindex', on ? '0' : '-1');
    });
  }

  function freshFromPalette(item) {
    const emptySlots = {};
    for (const k of slotKeysFor(item.templateId, level)) emptySlots[k] = '';
    const node = {
      id: `b${nextId++}`,
      templateId: item.templateId,
      kind: item.kind,
      container: item.container,
      slots: emptySlots,
      ...(item.fixedText !== undefined ? { fixedText: item.fixedText } : {}),
      lang: level,
      children: []
    };
    nodes.set(node.id, node);
    return node;
  }

  function freshFromExpected(src) {
    const node = {
      id: `b${nextId++}`,
      templateId: src.templateId,
      kind: src.kind,
      container: src.container,
      slots: { ...(src.slots || {}) },
      ...(src.fixedText !== undefined ? { fixedText: src.fixedText } : {}),
      lang: level,
      children: []
    };
    nodes.set(node.id, node);
    node.children = src.children.map(freshFromExpected);
    return node;
  }

  // ---- Modal dialog lifecycle ----

  function cancelDrag() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    if (drag.ghost) drag.ghost.remove();
    if (drag.el) drag.el.classList.remove('is-dragging');
    drag = null;
    clearSnap();
  }

  function openWorkspace() {
    if (dialog.open) return;
    closePicker();
    dialog.showModal();
    shell.focus({ preventScroll: true });
  }

  function closeWorkspace() {
    closePicker();
    cancelDrag();
    if (dialog.open) {
      dialog.close();
    }
  }

  dialog.addEventListener('cancel', (e) => {
    if (picker || performance.now() - pickerClosedAt < 120) {
      e.preventDefault();
      if (picker) closePicker({ restoreFocus: true });
    }
  });

  dialog.addEventListener('close', () => {
    closePicker();
    cancelDrag();
    saveCurrentState();
    updateInviteStatus();
    if (openBtn && openBtn.isConnected) {
      openBtn.focus({ preventScroll: true });
    }
  });

  // ---- Blank chip picker (inside <dialog>) ----

  function positionPicker(anchorEl) {
    if (!anchorEl || pickerEl.hidden) return;
    const rect = anchorEl.getBoundingClientRect();
    const pRect = pickerEl.getBoundingClientRect();
    const pad = 12;
    const vwW = window.innerWidth;
    const vwH = window.innerHeight;

    let top = rect.bottom + 6;
    if (top + pRect.height > vwH - pad) {
      const above = rect.top - pRect.height - 6;
      top = above >= pad ? above : Math.max(pad, vwH - pRect.height - pad);
    }
    let left = rect.left;
    if (left + pRect.width > vwW - pad) {
      left = Math.max(pad, vwW - pRect.width - pad);
    }
    if (left < pad) left = pad;

    pickerEl.style.left = `${Math.round(left)}px`;
    pickerEl.style.top = `${Math.round(top)}px`;
  }

  function syncOpenBlankAttrs() {
    programEl.querySelectorAll('.blk-blank.is-open').forEach((el) => {
      el.classList.remove('is-open');
      el.setAttribute('aria-expanded', 'false');
    });
    if (!picker) return;
    const btn = programEl.querySelector(
      `.blk-blank[data-blank-node="${picker.nodeId}"][data-blank-slot="${picker.slotKey}"]`
    );
    if (btn) {
      btn.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
    }
  }

  function openPicker(nodeId, slotKey, anchorEl) {
    const node = nodes.get(nodeId);
    if (!node) return;
    const choices = getSlotChoices(expected, node.templateId, slotKey, level);
    const currentVal = node.slots?.[slotKey] ?? '';
    const slotTitle = SLOT_LABELS[slotKey] || slotKey;

    picker = { nodeId, slotKey };
    showInfo(node);

    pickerEl.innerHTML = `
      <div class="blank-picker-head">
        <span class="blank-picker-title">Choose ${esc(slotTitle)}</span>
        <div class="blank-picker-head-actions">
          ${currentVal ? '<button type="button" class="blank-clear" data-picker-clear>Clear</button>' : ''}
          <button type="button" class="blank-close" data-picker-close aria-label="Close choices">\u00d7</button>
        </div>
      </div>
      <div class="blank-picker-chips" role="listbox" aria-label="Choices for ${esc(slotTitle)}">
        ${choices
          .map(
            (val) =>
              `<button type="button" class="blank-chip${val === currentVal ? ' is-active' : ''}" role="option" aria-selected="${val === currentVal}" data-chip-val="${esc(val)}">${esc(slotDisplay(node, slotKey, val))}</button>`
          )
          .join('')}
      </div>
      ${
        TYPED_SLOTS.has(slotKey)
          ? `<form class="blank-own" data-own-form>
        <label class="blank-own-label" for="blank-own-input">Or type your own</label>
        <div class="blank-own-row">
          <input id="blank-own-input" class="blank-own-input" data-own-input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${level === 'cpp' ? 'for example n - 2' : 'for example n - 2'}" value="${esc(choices.includes(currentVal) ? '' : currentVal)}" />
          <button type="submit" class="blank-own-use">Use</button>
        </div>
      </form>`
          : ''
      }
    `;
    pickerEl.hidden = false;
    syncOpenBlankAttrs();
    positionPicker(anchorEl);
  }

  function closePicker({ restoreFocus = false, viaEscape = false } = {}) {
    if (!picker) return;
    const prev = picker;
    picker = null;
    if (viaEscape) pickerClosedAt = performance.now();
    pickerEl.hidden = true;
    pickerEl.innerHTML = '';
    syncOpenBlankAttrs();
    if (restoreFocus) {
      const btn = programEl.querySelector(
        `.blk-blank[data-blank-node="${prev.nodeId}"][data-blank-slot="${prev.slotKey}"]`
      );
      if (btn) {
        suppressFocusOpen = true;
        btn.focus();
        suppressFocusOpen = false;
      }
    }
  }

  function chooseValue(value) {
    if (!picker) return;
    const { nodeId, slotKey } = picker;
    const node = nodes.get(nodeId);
    if (!node) {
      closePicker();
      return;
    }
    node.slots[slotKey] = value;
    picker = null;
    pickerEl.hidden = true;
    pickerEl.innerHTML = '';
    marks = null;
    slotMarks = null;
    solved = false;
    setVerdict('', '');
    showInfo(node);
    render();
    saveCurrentState();
    updateInviteStatus();
    const btn = programEl.querySelector(
      `.blk-blank[data-blank-node="${nodeId}"][data-blank-slot="${slotKey}"]`
    );
    if (btn) {
      suppressFocusOpen = true;
      btn.focus();
      suppressFocusOpen = false;
    }
  }

  // ---- State loading & mutations ----

  function loadContext(nextApproachIdx, nextLevel, { resetMode = null, notify = false } = {}) {
    if (nextApproachIdx < 0 || nextApproachIdx >= approaches.length) return;
    closePicker();
    cancelDrag();

    // Start over and Show solution replace the program, so keep what the learner had
    const undo = resetMode && program.length && !verdictDetail?.undo ? { program, nodes, nextId } : verdictDetail?.undo;
    const approachChanged = nextApproachIdx !== activeApproachIdx;
    if (!resetMode) saveCurrentState();

    activeApproachIdx = nextApproachIdx;
    const src = sourcesFor(activeApproachIdx);
    let resolvedLevel = nextLevel;
    if (!src[resolvedLevel] || !src[resolvedLevel].length) {
      resolvedLevel = defaultLevelFor(activeApproachIdx);
    }
    level = resolvedLevel;

    expected = buildTree(src[level], level);
    expectedCount = countPlaced(expected);
    palette = buildPalette(expected, level);
    paletteByKey = new Map();
    for (const cat of palette.categories) {
      for (const item of cat.items) paletteByKey.set(item.key, item);
    }

    const key = stateKey(activeApproachIdx, level);
    initializedKey = key;

    if (resetMode === 'empty') {
      nextId = 0;
      nodes = new Map();
      program = [];
      selected = 'root';
      marks = null;
      slotMarks = null;
      solved = false;
      if (undo) {
        setVerdict('Your program is cleared.', '', { undo });
        setConsoleOpen(true);
      } else setVerdict('', '');
    } else if (resetMode === 'solve') {
      nextId = 0;
      nodes = new Map();
      program = expected.map(freshFromExpected);
      selected = 'root';
      marks = null;
      slotMarks = null;
      solved = false;
      setVerdict('This is one way to write it. Start over and build it from memory.', '', undo ? { undo } : null);
      setConsoleOpen(true);
    } else if (savedStates.has(key)) {
      const st = savedStates.get(key);
      program = st.program;
      nodes = st.nodes;
      nextId = st.nextId;
      selected = st.selected;
      marks = st.marks;
      slotMarks = st.slotMarks;
      solved = st.solved;
      setVerdict(st.verdictText, st.verdictTone, st.verdictDetail);
    } else {
      nextId = 0;
      nodes = new Map();
      program = [];
      selected = 'root';
      marks = null;
      slotMarks = null;
      solved = false;
      setVerdict('', '');
    }

    saveCurrentState();
    syncHint(approachChanged);
    showInfo(null);
    render();
    updateInviteStatus();

    if (resetMode || approachChanged) {
      trayEl.scrollTop = 0;
      programEl.scrollTop = 0;
    }

    if (notify && approachChanged && onApproachChange) {
      onApproachChange(activeApproachIdx);
    }
  }

  const listOf = (slot) => (slot === 'root' ? program : nodes.get(slot)?.children || program);

  function detach(id) {
    const pull = (list) => {
      const i = list.findIndex((n) => n.id === id);
      if (i >= 0) {
        list.splice(i, 1);
        return true;
      }
      return list.some((n) => pull(n.children));
    };
    pull(program);
  }

  const contains = (node, id) => node.id === id || node.children.some((c) => contains(c, id));

  function addFromPalette(paletteKey, slot, index) {
    const item = paletteByKey.get(paletteKey);
    if (!item) return;
    closePicker();
    const node = freshFromPalette(item);
    const list = listOf(slot);
    const at = index === undefined ? list.length : Math.min(Math.max(0, index), list.length);
    list.splice(at, 0, node);
    selected = node.container ? node.id : slot;
    showInfo(node);
    changed();
  }

  function movePlaced(id, slot, index) {
    const node = nodes.get(id);
    if (!node) return;
    if (slot !== 'root' && contains(node, slot)) return;
    closePicker();
    detach(id);
    const list = listOf(slot);
    const at = index === undefined ? list.length : Math.min(Math.max(0, index), list.length);
    list.splice(at, 0, node);
    selected = node.container ? node.id : slot;
    showInfo(node);
    changed();
  }

  function remove(id) {
    const node = nodes.get(id);
    if (!node) return;
    closePicker();
    const drop = (n) => {
      nodes.delete(n.id);
      n.children.forEach(drop);
    };
    detach(id);
    drop(node);
    if (selected !== 'root' && !nodes.has(selected)) selected = 'root';
    showInfo(null);
    changed();
  }

  function changed() {
    marks = null;
    slotMarks = null;
    solved = false;
    setVerdict('', '');
    render();
    saveCurrentState();
    updateInviteStatus();
    const open = programEl.querySelector('.slot.is-selected');
    if (open) {
      const below = open.getBoundingClientRect().bottom - programEl.getBoundingClientRect().bottom;
      if (below > 0) programEl.scrollTop += below + 8;
    }
  }

  // ---- HTML rendering ----

  function plainBlockLabel(node) {
    return templateParts(node)
      .map((p) => (p.type === 'slot' ? `[${p.value || p.placeholder}]` : p.value))
      .join('');
  }

  function partsHtml(node, placed) {
    const sMarks = placed && slotMarks?.get(node.id);
    return templateParts(node)
      .map((p) => {
        if (p.type === 'text') return `<span class="blk-lit">${esc(p.value)}</span>`;
        if (p.type === 'mirror') return `<span class="blk-lit is-mirror">${esc(p.value)}</span>`;
        if (!placed) {
          return `<span class="blk-slot-preview">${esc(p.placeholder)}</span>`;
        }
        const filled = Boolean(p.value);
        const state = sMarks?.[p.key];
        const isOpen = Boolean(picker && picker.nodeId === node.id && picker.slotKey === p.key);
        const cls = [
          'blk-blank',
          filled ? 'is-filled' : 'is-empty',
          isOpen ? 'is-open' : '',
          state === 'ok' ? 'is-right' : state === 'wrong' ? 'is-wrong' : state === 'empty' ? 'is-empty-err' : ''
        ]
          .filter(Boolean)
          .join(' ');
        const aria = filled
          ? `${p.placeholder}: ${p.value}. Activate to change`
          : `Empty ${p.placeholder} blank. Activate to choose`;
        const shown = filled ? slotDisplay(node, p.key, p.value) : p.placeholder;
        return `<button type="button" class="${cls}" data-blank-node="${node.id}" data-blank-slot="${esc(p.key)}" aria-haspopup="listbox" aria-expanded="${isOpen}" aria-label="${esc(aria)}">${esc(shown)}</button>`;
      })
      .join('');
  }

  function blockHtml(node, placed) {
    const mark = placed && marks?.has(node.id) ? (marks.get(node.id) ? ' is-right' : ' is-off') : '';
    const inside = node.container
      ? placed
        ? `<div class="slot blk-mouth${selected === node.id ? ' is-selected' : ''}" data-slot="${node.id}">${node.children.map((c) => blockHtml(c, true)).join('')}</div><div class="blk-foot"></div>`
        : '<div class="blk-mouth is-closed"></div><div class="blk-foot"></div>'
      : '';
    const dataAttr = placed ? `data-id="${node.id}"` : `data-palette-key="${esc(node.key)}"`;
    const aria = placed ? `Placed block: ${plainBlockLabel(node)}` : `Add block: ${plainBlockLabel(node)}`;

    return `
      <div class="blk kind-${esc(node.kind)}${node.container ? ' is-c' : ''}${placed ? '' : ' is-palette'}${mark}" ${dataAttr}>
        <div class="blk-head" ${placed ? 'tabindex="0"' : 'role="button" tabindex="0"'} aria-label="${esc(aria)}">
          <span class="blk-grip" aria-hidden="true"></span>
          <div class="blk-code">${partsHtml(node, placed)}</div>
          ${placed ? '<button type="button" class="blk-remove" aria-label="Remove block">\u00d7</button>' : ''}
        </div>
        ${inside}
      </div>`;
  }

  function paletteHtml() {
    return palette.categories
      .map(
        (cat) => `
      <div class="blocks-cat">
        <p class="blocks-cat-title">${esc(cat.name)}</p>
        <div class="blocks-cat-list">
          ${cat.items.map((item) => blockHtml(item, false)).join('')}
        </div>
      </div>`
      )
      .join('');
  }

  function render() {
    const src = sourcesFor(activeApproachIdx);

    shell.querySelectorAll('[data-oa-approach]').forEach((b) => {
      const active = Number(b.dataset.oaApproach) === activeApproachIdx;
      b.setAttribute('aria-selected', String(active));
      b.setAttribute('aria-pressed', String(active));
      b.setAttribute('tabindex', active ? '0' : '-1');
    });

    shell.querySelectorAll('[data-level]').forEach((b) => {
      const active = b.dataset.level === level;
      b.setAttribute('aria-selected', String(active));
      b.setAttribute('aria-pressed', String(active));
      b.setAttribute('tabindex', active ? '0' : '-1');
      b.hidden = !src[b.dataset.level]?.length;
    });

    const placedCount = countPlaced(program);
    if (programCountEl) {
      programCountEl.textContent = `${placedCount} / ${expectedCount} blocks`;
    }

    // the blocks are rebuilt below: remember which one had the keyboard focus
    const held = document.activeElement?.closest('.blocks-tray .blk, .blocks-program .blk')?.dataset;

    trayEl.innerHTML = paletteHtml();
    programEl.classList.toggle('is-selected', selected === 'root');
    programEl.innerHTML = program.length
      ? program.map((n) => blockHtml(n, true)).join('')
      : '<p class="blocks-empty">Drag a block here, or tap one from the palette, then tap each blank to fill it in.</p>';

    if (held) {
      const head =
        (held.paletteKey
          ? trayEl.querySelector(`[data-palette-key="${CSS.escape(held.paletteKey)}"] > .blk-head`)
          : programEl.querySelector(`[data-id="${CSS.escape(held.id)}"] > .blk-head`)) ||
        programEl.querySelector('.blk-head') ||
        programEl;
      head.focus({ preventScroll: true });
    }
  }

  function blockDataFromEl(blockEl) {
    if (!blockEl) return null;
    if (blockEl.dataset.paletteKey) return paletteByKey.get(blockEl.dataset.paletteKey) || null;
    if (blockEl.dataset.id) return nodes.get(blockEl.dataset.id) || null;
    return null;
  }

  function activateBlock(blockEl) {
    if (!blockEl) return;
    if (blockEl.dataset.paletteKey) {
      addFromPalette(blockEl.dataset.paletteKey, selected);
      return;
    }
    const node = nodes.get(blockEl.dataset.id);
    if (!node) return;
    showInfo(node);
    if (node.container) {
      selected = node.id;
      render();
      saveCurrentState();
    }
  }

  // ---- Dragging (inside dialog) ----

  function dropPoint(x, y) {
    const under = document.elementFromPoint(x, y);
    if (!under || !shell.contains(under)) return null;
    if (under.closest('[data-tray]')) return { tray: true };
    let slotEl = under.closest('.slot');
    if (!slotEl) {
      slotEl = under.closest('.blk')?.parentElement.closest('.slot');
    }
    if (!slotEl) return null;
    const siblings = [...slotEl.children].filter(
      (c) => c.classList.contains('blk') && (drag.fromPalette || c.dataset.id !== drag.id)
    );
    let index = siblings.findIndex((c) => {
      const r = c.querySelector('.blk-head').getBoundingClientRect();
      return y < r.top + r.height / 2;
    });
    if (index < 0) index = siblings.length;
    return { slotEl, siblings, index };
  }

  function clearSnap() {
    shell.querySelectorAll('.snap-line').forEach((el) => el.remove());
    trayEl.classList.remove('is-target');
  }

  function onMove(e) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      closePicker();
      const rect = drag.el.getBoundingClientRect();
      drag.ghost = drag.el.cloneNode(true);
      drag.ghost.classList.add('blk-ghost');
      drag.ghost.style.width = `${Math.min(rect.width, 360)}px`;
      shell.appendChild(drag.ghost);
      if (!drag.fromPalette) drag.el.classList.add('is-dragging');
    }
    drag.ghost.style.left = `${e.clientX - 14}px`;
    drag.ghost.style.top = `${e.clientY - 14}px`;

    for (const pane of [trayEl, programEl]) {
      const r = pane.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) continue;
      if (e.clientY < r.top + 40) pane.scrollTop -= 10;
      else if (e.clientY > r.bottom - 40) pane.scrollTop += 10;
    }

    clearSnap();
    const target = dropPoint(e.clientX, e.clientY);
    drag.target = target;
    if (!target) return;
    if (target.tray) {
      if (!drag.fromPalette) trayEl.classList.add('is-target');
    } else if (drag.fromPalette || !drag.el.contains(target.slotEl)) {
      const line = document.createElement('div');
      line.className = 'snap-line';
      target.slotEl.insertBefore(line, target.siblings[target.index] || null);
    }
  }

  function onUp(e) {
    if (e.type === 'pointercancel') {
      cancelDrag();
      return;
    }
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    const { fromPalette, paletteKey, id, el, ghost, target } = drag;
    drag = null;
    if (!ghost) return;
    ghost.remove();
    el.classList.remove('is-dragging');
    clearSnap();
    swallowClick = true;
    window.setTimeout(() => {
      swallowClick = false;
    }, 0);
    if (!target) return;
    if (target.tray) {
      if (!fromPalette) remove(id);
      return;
    }
    const slot = target.slotEl.dataset.slot;
    if (fromPalette) {
      addFromPalette(paletteKey, slot, target.index);
    } else {
      movePlaced(id, slot, target.index);
    }
  }

  // ---- Events ----

  openBtn.addEventListener('click', openWorkspace);

  wireTablistKeys(approachTablist, '[data-oa-approach]', (btn) => {
    const nextIdx = Number(btn.dataset.oaApproach);
    if (nextIdx !== activeApproachIdx) {
      loadContext(nextIdx, level, { notify: true });
    }
  });

  wireTablistKeys(levelTablist, '[data-level]', (btn) => {
    if (btn.dataset.level && btn.dataset.level !== level) {
      loadContext(activeApproachIdx, btn.dataset.level);
    }
  });

  wireTablistKeys(mobileTablist, '[data-oa-pane]', (btn) => {
    setMobilePane(btn.dataset.oaPane);
  });

  shell.addEventListener('pointerdown', (e) => {
    const head = e.target.closest('.blk-head');
    if (!head || e.target.closest('.blk-remove') || e.target.closest('.blk-blank') || e.button > 0) return;
    if (e.pointerType === 'touch' && !e.target.closest('.blk-grip')) return;
    const el = head.closest('.blk');
    const fromPalette = Boolean(el.dataset.paletteKey);
    drag = {
      fromPalette,
      paletteKey: el.dataset.paletteKey || null,
      id: el.dataset.id || null,
      el,
      x: e.clientX,
      y: e.clientY,
      ghost: null,
      target: null
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });

  shell.addEventListener('mouseover', (e) => {
    if (picker) return;
    const blk = e.target.closest('.blk');
    if (blk) showInfo(blockDataFromEl(blk));
  });

  shell.addEventListener('focusin', (e) => {
    const blank = e.target.closest('.blk-blank');
    if (blank) {
      const nodeId = blank.dataset.blankNode;
      const slotKey = blank.dataset.blankSlot;
      showInfo(nodes.get(nodeId));
      if (!suppressFocusOpen && (!picker || picker.nodeId !== nodeId || picker.slotKey !== slotKey)) {
        openedByFocusAt = performance.now();
        openPicker(nodeId, slotKey, blank);
      }
      return;
    }
    if (picker && !e.target.closest('[data-picker]')) {
      closePicker();
    }
    const blk = e.target.closest('.blk');
    if (blk) showInfo(blockDataFromEl(blk));
  });

  shell.addEventListener('click', (e) => {
    if (swallowClick) return;

    const chip = e.target.closest('.blank-chip');
    if (chip) {
      chooseValue(chip.dataset.chipVal ?? '');
      return;
    }
    if (e.target.closest('.blank-own-use')) {
      e.preventDefault();
      const input = pickerEl.querySelector('[data-own-input]');
      if (input && input.value.trim()) chooseValue(input.value.trim().replace(/\s+/g, ' '));
      return;
    }
    if (e.target.closest('[data-picker-clear]')) {
      chooseValue('');
      return;
    }
    if (e.target.closest('[data-picker-close]')) {
      closePicker({ restoreFocus: true });
      return;
    }

    const blank = e.target.closest('.blk-blank');
    if (blank) {
      const nodeId = blank.dataset.blankNode;
      const slotKey = blank.dataset.blankSlot;
      const sameTarget = picker && picker.nodeId === nodeId && picker.slotKey === slotKey;
      if (sameTarget && performance.now() - openedByFocusAt > 250) {
        closePicker();
      } else if (!sameTarget) {
        openPicker(nodeId, slotKey, blank);
      }
      return;
    }

    if (picker && !e.target.closest('[data-picker]')) {
      closePicker();
    }

    const button = e.target.closest('button');
    if (button?.dataset.case !== undefined) {
      caseIdx = Number(button.dataset.case);
      renderConsole();
      consoleBodyEl.querySelector(`[data-case="${caseIdx}"]`)?.focus();
      return;
    }
    if (button?.classList.contains('blk-remove')) {
      remove(button.closest('.blk').dataset.id);
      return;
    }
    if (button?.dataset.oaPane) {
      setMobilePane(button.dataset.oaPane);
      return;
    }
    if (button?.dataset.oaApproach !== undefined) {
      const nextIdx = Number(button.dataset.oaApproach);
      if (nextIdx !== activeApproachIdx) {
        loadContext(nextIdx, level, { notify: true });
      }
      return;
    }
    if (button?.dataset.level) {
      if (button.dataset.level !== level) {
        loadContext(activeApproachIdx, button.dataset.level);
      }
      return;
    }

    switch (button?.dataset.act) {
      case 'close':
        closeWorkspace();
        return;
      case 'console':
        setConsoleOpen(!consoleOpen);
        return;
      case 'undo': {
        const back = verdictDetail?.undo;
        if (!back) return;
        ({ program, nodes, nextId } = back);
        selected = 'root';
        changed();
        return;
      }
      case 'reset':
        setMobilePane('blocks');
        loadContext(activeApproachIdx, level, { resetMode: 'empty' });
        return;
      case 'solve':
        setMobilePane('blocks');
        loadContext(activeApproachIdx, level, { resetMode: 'solve' });
        return;
      case 'check': {
        closePicker();
        setMobilePane('blocks');
        const result = grade(expected, program);
        marks = result.ok;
        slotMarks = result.slotMarks;
        solved = Boolean(result.solved);
        const { wrongBlocks, wrongBlanks, emptyBlanks, missingBlocks, extraBlocks } = result.stats;

        // Run the program on the lesson's own test inputs. Several different programs can be right,
        // so a program that passes is accepted even if it is not written like the stored one.
        let run = { status: 'unsupported' };
        if (program.length && !emptyBlanks && isProblem) {
          try {
            run = runProgram({ tree: program, expectedTree: expected, lang: level, problem });
          } catch {
            run = { status: 'unsupported' };
          }
        }

        if (run.status === 'pass') {
          solved = true;
          marks = new Map([...nodes.keys()].map((id) => [id, true]));
          slotMarks = new Map();
          for (const [id, node] of nodes) {
            const ok = {};
            for (const k of slotKeysFor(node.templateId, node.lang || level)) ok[k] = 'ok';
            slotMarks.set(id, ok);
          }
          const same = result.solved;
          setVerdict(
            same
              ? 'It fits. You built the whole algorithm, and it gave the right answer on every test.'
              : `It works. Your program gave the right answer on all ${run.tests} tests, even though it is written differently from the example.`,
            'ok',
            run
          );
        } else if (run.status === 'fail' && !(missingBlocks && !wrongBlocks && !wrongBlanks)) {
          solved = false;
          if (run.node?.id && marks.has(run.node.id)) marks.set(run.node.id, false);
          // the runner's sentence ends by naming the input, which the panel already lists
          setVerdict(run.message, 'err', { ...run, message: run.message.replace(/ It happened with .*$/s, '') });
        } else if (result.solved) {
          setVerdict('It fits. You built the whole algorithm.', 'ok');
        } else if (!program.length) {
          setVerdict('Add blocks from the palette, then tap each blank to fill it in.', '');
        } else {
          const issues = [];
          if (wrongBlocks) issues.push(`${wrongBlocks} block${wrongBlocks === 1 ? '' : 's'} in the wrong place`);
          if (wrongBlanks) issues.push(`${wrongBlanks} wrong blank${wrongBlanks === 1 ? '' : 's'}`);
          if (emptyBlanks) issues.push(`${emptyBlanks} empty blank${emptyBlanks === 1 ? '' : 's'}`);
          if (issues.length) {
            setVerdict(`${capitalize(joinList(issues))}, marked in clay.`, 'err');
          } else if (missingBlocks) {
            setVerdict(
              `So far so good. ${missingBlocks} more block${missingBlocks === 1 ? '' : 's'} still to add.`,
              ''
            );
          } else if (extraBlocks) {
            setVerdict(`You have ${extraBlocks} extra block${extraBlocks === 1 ? '' : 's'} in your program.`, 'err');
          } else {
            setVerdict('Not quite yet. Check the order and nesting of your blocks.', 'err');
          }
        }
        setConsoleOpen(true);
        consoleBodyEl.scrollTop = 0;
        render();
        saveCurrentState();
        updateInviteStatus();
        return;
      }
    }

    const head = e.target.closest('.blk-head');
    if (head) {
      activateBlock(head.closest('.blk'));
      return;
    }
    const slot = e.target.closest('.blocks-program .slot, .blocks-program');
    if (slot) {
      selected = slot.dataset.slot;
      render();
      saveCurrentState();
    }
  });

  shell.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && picker) {
      e.preventDefault();
      e.stopPropagation();
      closePicker({ restoreFocus: true, viaEscape: true });
      return;
    }

    if (e.target.classList.contains('blank-chip')) {
      const chips = [...pickerEl.querySelectorAll('.blank-chip')];
      const idx = chips.indexOf(e.target);
      if (idx < 0) return;
      let next = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % chips.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + chips.length) % chips.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = chips.length - 1;
      if (next >= 0) {
        e.preventDefault();
        chips[next].focus();
      }
      return;
    }

    if (e.target.classList.contains('blk-blank')) {
      const nodeId = e.target.dataset.blankNode;
      const slotKey = e.target.dataset.blankSlot;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!picker || picker.nodeId !== nodeId || picker.slotKey !== slotKey) {
          openPicker(nodeId, slotKey, e.target);
        }
        pickerEl.querySelector('.blank-chip')?.focus();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!picker || picker.nodeId !== nodeId || picker.slotKey !== slotKey) {
          openPicker(nodeId, slotKey, e.target);
        } else {
          pickerEl.querySelector('.blank-chip')?.focus();
        }
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        const node = nodes.get(nodeId);
        if (node && node.slots[slotKey]) {
          picker = { nodeId, slotKey };
          chooseValue('');
        }
      }
      return;
    }

    if (e.target === programEl && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      selected = 'root';
      render();
      saveCurrentState();
      return;
    }

    const placedId = e.target.classList.contains('blk-head') && e.target.closest('.blk').dataset.id;
    if (placedId && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      remove(placedId);
      return;
    }
    if (placedId && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      const slot = e.target.closest('.slot').dataset.slot;
      const at = listOf(slot).findIndex((n) => n.id === placedId) + (e.key === 'ArrowUp' ? -1 : 1);
      if (at >= 0 && at < listOf(slot).length) movePlaced(placedId, slot, at);
      return;
    }

    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('blk-head')) {
      e.preventDefault();
      activateBlock(e.target.closest('.blk'));
    }
  });

  const onOutsidePointerDown = (e) => {
    if (!picker) return;
    if (pickerEl.contains(e.target) || e.target.closest('.blk-blank')) return;
    closePicker();
  };

  const onViewportChange = () => {
    // a phone keyboard opening resizes the page: keep the box the learner is typing in
    if (picker && document.activeElement?.closest('[data-own-form]')) {
      positionPicker(
        programEl.querySelector(`.blk-blank[data-blank-node="${picker.nodeId}"][data-blank-slot="${picker.slotKey}"]`)
      );
      return;
    }
    if (picker) closePicker();
  };

  document.addEventListener('pointerdown', onOutsidePointerDown);
  window.addEventListener('resize', onViewportChange);
  programEl.addEventListener('scroll', onViewportChange, { passive: true });
  trayEl.addEventListener('scroll', onViewportChange, { passive: true });

  const destroy = () => {
    closePicker();
    cancelDrag();
    if (dialog.open) dialog.close();
    document.removeEventListener('pointerdown', onOutsidePointerDown);
    window.removeEventListener('resize', onViewportChange);
    window.removeEventListener('hashchange', destroy);
  };
  // leaving the problem page must close the workspace and drop its listeners
  window.addEventListener('hashchange', destroy);

  container._blocksCleanup = destroy;

  loadContext(activeApproachIdx, level);

  return {
    setApproach(idx) {
      if (idx >= 0 && idx < approaches.length && idx !== activeApproachIdx) {
        loadContext(idx, level, { notify: false });
      }
    },
    open: openWorkspace,
    close: closeWorkspace,
    destroy
  };
}
