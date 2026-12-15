// "Build it with blocks": snap the whole algorithm together, Scratch style.
// Drag a block, or tap it to drop it into the highlighted slot.
import { icon } from './icons.js';
import { esc } from './math.js';
import { buildTree, grade } from './blocks-core.js';

export function createBlocks(container, approach) {
  if (!container) return;
  const sources = { pseudo: approach?.pseudo || [], cpp: approach?.cpp || [] };
  if (!sources.pseudo.length && !sources.cpp.length) {
    container.hidden = true;
    return;
  }
  container.hidden = false;

  let level = sources.pseudo.length ? 'pseudo' : 'cpp';
  let expected = [];
  let program = [];
  let tray = [];
  let selected = 'root';
  let marks = null;
  let nodes = new Map();

  container.innerHTML = `
    <div class="info-card blocks-card">
      <div class="card-head">
        <span class="card-icon">${icon('puzzle')}</span>
        <h3 class="card-title">Build it with blocks</h3>
        <button type="button" class="blocks-expand" data-act="full">${icon('expand')}<span>Full screen</span></button>
      </div>
      <p class="card-body">Snap the whole algorithm together. Drag a block, or tap it to drop it into the highlighted slot.</p>
      <div class="blocks-tabs" role="tablist" aria-label="Block language">
        <button type="button" data-level="pseudo">1. Plain steps</button>
        <button type="button" data-level="cpp">2. Real C++</button>
      </div>
      <div class="blocks-bench">
        <div class="blocks-side">
          <p class="blocks-label">Blocks</p>
          <div class="blocks-tray" data-tray></div>
        </div>
        <div class="blocks-side">
          <p class="blocks-label">Your program</p>
          <div class="blocks-program slot" data-slot="root"></div>
        </div>
      </div>
      <div class="blocks-actions">
        <button type="button" class="pill-primary" data-act="check">${icon('check')}<span>Check</span></button>
        <button type="button" data-act="solve">${icon('eye')}<span>Show solution</span></button>
        <button type="button" data-act="reset">${icon('rotateCcw')}<span>Start over</span></button>
      </div>
      <p class="blocks-verdict" data-verdict aria-live="polite"></p>
    </div>
    <dialog class="blocks-full" aria-label="Block builder, full screen"></dialog>
  `;

  const card = container.querySelector('.blocks-card');
  const bench = card.querySelector('.blocks-bench');
  const trayEl = card.querySelector('[data-tray]');
  const programEl = card.querySelector('.blocks-program');
  const verdict = card.querySelector('[data-verdict]');
  const full = container.querySelector('.blocks-full');
  const expand = card.querySelector('.blocks-expand');

  // A modal dialog sits above the whole page, so the card moves into it and back.
  function toggleFull() {
    if (full.open) {
      full.close();
      return;
    }
    container.style.minHeight = `${container.offsetHeight}px`; // the page must not jump
    full.appendChild(card);
    full.showModal();
    label(true);
  }

  function label(isFull) {
    expand.innerHTML = `${icon(isFull ? 'shrink' : 'expand')}<span>${isFull ? 'Exit full screen' : 'Full screen'}</span>`;
  }

  full.addEventListener('close', () => {
    container.insertBefore(card, full);
    container.style.minHeight = '';
    label(false);
  });

  function reset(solution = false) {
    expected = buildTree(sources[level]);
    let next = 0;
    nodes = new Map();
    const instance = (src) => {
      const node = { ...src, id: `b${next++}`, children: [] };
      nodes.set(node.id, node);
      return node;
    };

    program = [];
    tray = [];
    if (solution) {
      const copy = (src) => {
        const node = instance(src);
        node.children = src.children.map(copy);
        return node;
      };
      program = expected.map(copy);
    } else {
      const flatten = (list) =>
        list.forEach((src) => {
          tray.push(instance(src));
          flatten(src.children);
        });
      flatten(expected);
      for (let i = tray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tray[i], tray[j]] = [tray[j], tray[i]];
      }
    }
    selected = 'root';
    marks = null;
    verdict.textContent = '';
    size();
    render();
    trayEl.scrollTop = 0;
    programEl.scrollTop = 0;
  }

  /**
   * Both panes get one height, worked out before any block moves, so neither
   * grows or shrinks while blocks travel between them.
   */
  function size() {
    const probe = (list, placed) => list.map((n) => blockHtml(n, placed)).join('');
    let n = 0;
    const built = (src) => ({ ...src, id: `p${n++}`, children: src.children.map(built) });
    bench.style.removeProperty('--pane');
    programEl.style.height = trayEl.style.height = 'auto';
    programEl.innerHTML = probe(expected.map(built), true);
    const solved = programEl.scrollHeight;
    programEl.innerHTML = '';
    trayEl.innerHTML = probe(tray, false);
    const loose = trayEl.scrollHeight;
    programEl.style.height = trayEl.style.height = '';
    bench.style.setProperty('--pane', `${Math.max(420, solved + 48, loose + 12)}px`);
  }

  const listOf = (slot) => (slot === 'root' ? program : nodes.get(slot).children);

  /** Takes a node out of the tray or the program, wherever it is. */
  function detach(id) {
    const pull = (list) => {
      const i = list.findIndex((n) => n.id === id);
      if (i >= 0) {
        list.splice(i, 1);
        return true;
      }
      return list.some((n) => pull(n.children));
    };
    if (!pull(tray)) pull(program);
  }

  const contains = (node, id) => node.id === id || node.children.some((c) => contains(c, id));

  function place(id, slot, index) {
    const node = nodes.get(id);
    if (slot !== 'root' && contains(node, slot)) return;
    const list = listOf(slot);
    const before = list.findIndex((n) => n.id === id);
    detach(id);
    const at = index === undefined ? list.length : before >= 0 && before < index ? index - 1 : index;
    list.splice(at, 0, node);
    selected = node.container ? node.id : slot;
    changed();
  }

  /** Back to the tray, along with anything snapped inside it. */
  function remove(id) {
    const node = nodes.get(id);
    const release = (n) => {
      tray.push(n);
      n.children.splice(0).forEach(release);
    };
    detach(id);
    release(node);
    if (!programEl.querySelector(`[data-slot="${selected}"]`) || contains(node, selected)) selected = 'root';
    changed();
  }

  function changed() {
    marks = null;
    verdict.textContent = '';
    render();
    // show where the block landed, scrolling only the pane, never the page
    const open = programEl.querySelector('.slot.is-selected');
    if (open) {
      const below = open.getBoundingClientRect().bottom - programEl.getBoundingClientRect().bottom;
      if (below > 0) programEl.scrollTop += below + 8;
    }
  }

  function blockHtml(node, placed) {
    const mark = placed && marks?.has(node.id) ? (marks.get(node.id) ? ' is-right' : ' is-off') : '';
    const inside = node.container
      ? placed
        ? `<div class="slot blk-mouth${selected === node.id ? ' is-selected' : ''}" data-slot="${node.id}">${node.children.map((c) => blockHtml(c, true)).join('')}</div><div class="blk-foot"></div>`
        : '<div class="blk-mouth is-closed"></div><div class="blk-foot"></div>'
      : '';
    return `
      <div class="blk kind-${node.kind}${node.container ? ' is-c' : ''}${mark}" data-id="${node.id}">
        <div class="blk-head" role="button" tabindex="0" aria-label="${placed ? 'Placed' : 'Add'} block: ${esc(node.text)}">
          <span class="blk-grip" aria-hidden="true"></span>
          <code>${esc(node.text)}</code>
          ${placed ? '<button type="button" class="blk-remove" aria-label="Remove block">×</button>' : ''}
        </div>
        ${inside}
      </div>`;
  }

  function render() {
    card.querySelectorAll('[data-level]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.level === level));
      b.hidden = !sources[b.dataset.level].length;
    });
    trayEl.innerHTML = tray.length
      ? tray.map((n) => blockHtml(n, false)).join('')
      : '<p class="blocks-empty">All blocks are used.</p>';
    programEl.classList.toggle('is-selected', selected === 'root');
    programEl.innerHTML = program.length
      ? program.map((n) => blockHtml(n, true)).join('')
      : '<p class="blocks-empty">Drag your first block here.</p>';
  }

  function activate(blockEl) {
    const id = blockEl.dataset.id;
    if (!blockEl.closest('.blocks-program')) {
      place(id, selected);
    } else if (nodes.get(id).container) {
      selected = id;
      render();
    }
  }

  // ---- dragging ----
  let drag = null;
  let swallowClick = false;

  function dropPoint(x, y) {
    const under = document.elementFromPoint(x, y);
    if (!under || !card.contains(under)) return null;
    if (under.closest('[data-tray]')) return { tray: true };
    let slotEl = under.closest('.slot');
    if (!slotEl) {
      // over a block's head or foot: snap into the list that holds it
      slotEl = under.closest('.blk')?.parentElement.closest('.slot');
    }
    if (!slotEl) return null;
    const siblings = [...slotEl.children].filter((c) => c.classList.contains('blk') && c.dataset.id !== drag.id);
    let index = siblings.findIndex((c) => {
      const r = c.querySelector('.blk-head').getBoundingClientRect();
      return y < r.top + r.height / 2;
    });
    if (index < 0) index = siblings.length;
    return { slotEl, siblings, index };
  }

  function clearSnap() {
    card.querySelectorAll('.snap-line').forEach((el) => el.remove());
    trayEl.classList.remove('is-target');
  }

  function onMove(e) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      const rect = drag.el.getBoundingClientRect();
      drag.ghost = drag.el.cloneNode(true);
      drag.ghost.classList.add('blk-ghost');
      drag.ghost.style.width = `${Math.min(rect.width, 340)}px`;
      card.appendChild(drag.ghost);
      drag.el.classList.add('is-dragging');
    }
    drag.ghost.style.left = `${e.clientX - 14}px`;
    drag.ghost.style.top = `${e.clientY - 14}px`;

    // keep the far end of a long program reachable
    for (const pane of [trayEl, programEl]) {
      const r = pane.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) continue;
      if (e.clientY < r.top + 40) pane.scrollTop -= 10;
      else if (e.clientY > r.bottom - 40) pane.scrollTop += 10;
    }
    if (e.clientY < 70) window.scrollBy({ top: -12, behavior: 'instant' });
    else if (e.clientY > window.innerHeight - 70) window.scrollBy({ top: 12, behavior: 'instant' });

    clearSnap();
    const target = dropPoint(e.clientX, e.clientY);
    drag.target = target;
    if (!target) return;
    if (target.tray) {
      trayEl.classList.add('is-target');
    } else if (!drag.el.contains(target.slotEl)) {
      const line = document.createElement('div');
      line.className = 'snap-line';
      target.slotEl.insertBefore(line, target.siblings[target.index] || null);
    }
  }

  function onUp() {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    const { id, el, ghost, target } = drag;
    drag = null;
    if (!ghost) return; // a tap: the click handler takes it
    ghost.remove();
    el.classList.remove('is-dragging');
    clearSnap();
    swallowClick = true;
    window.setTimeout(() => {
      swallowClick = false;
    }, 0);
    if (!target) return;
    if (target.tray) {
      if (el.closest('.blocks-program')) remove(id);
      return;
    }
    const slot = target.slotEl.dataset.slot;
    // `index` was counted without the dragged block, so take it out first
    if (slot !== 'root' && contains(nodes.get(id), slot)) return;
    detach(id);
    place(id, slot, target.index);
  }

  card.addEventListener('pointerdown', (e) => {
    const head = e.target.closest('.blk-head');
    if (!head || e.target.closest('.blk-remove') || e.button > 0) return;
    // on touch screens only the grip drags, so the page can still scroll
    if (e.pointerType === 'touch' && !e.target.closest('.blk-grip')) return;
    const el = head.closest('.blk');
    drag = { id: el.dataset.id, el, x: e.clientX, y: e.clientY, ghost: null, target: null };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });

  card.addEventListener('click', (e) => {
    if (swallowClick) return;
    const button = e.target.closest('button');
    if (button?.classList.contains('blk-remove')) {
      remove(button.closest('.blk').dataset.id);
      return;
    }
    if (button?.dataset.level) {
      level = button.dataset.level;
      reset();
      return;
    }
    switch (button?.dataset.act) {
      case 'full':
        toggleFull();
        return;
      case 'reset':
        reset();
        return;
      case 'solve':
        reset(true);
        verdict.textContent = 'This is one way to write it. Start over and build it from memory.';
        return;
      case 'check': {
        const result = grade(expected, program);
        marks = result.ok;
        render();
        const wrong = [...result.ok.values()].filter((v) => !v).length;
        verdict.textContent = result.solved
          ? 'It fits. You built the whole algorithm.'
          : wrong
            ? `${wrong} block${wrong > 1 ? 's are' : ' is'} in the wrong place, marked in clay.`
            : `So far so good. ${tray.length} block${tray.length === 1 ? '' : 's'} still to place.`;
        return;
      }
    }
    const head = e.target.closest('.blk-head');
    if (head) {
      activate(head.closest('.blk'));
      return;
    }
    const slot = e.target.closest('.blocks-program .slot, .blocks-program');
    if (slot) {
      selected = slot.dataset.slot;
      render();
    }
  });

  card.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.classList.contains('blk-head')) return;
    e.preventDefault();
    activate(e.target.closest('.blk'));
  });

  reset();
}
