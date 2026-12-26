// The puzzle at the top of the home page: six loose tiles on the table. Drag one onto
// another (or use the arrow keys) to swap them. The invariant is visible: as soon as the
// front of the row holds the smallest values in order, those tiles sink into the table.
// Returns a function that stops everything when the route changes.

const N = 6;
const START = [4, 1, 6, 2, 5, 3];

function trueLine(k) {
  if (k === 0) return 'Nothing is settled yet. Find the smallest tile and bring it to the front.';
  if (k === N) return `All ${N} slots are settled. The rule held after every move.`;
  if (k === 1) return 'The first slot holds the smallest value.';
  return `The first ${k} slots hold the ${k} smallest values, in order.`;
}

export function mountHero(row, say, dealBtn) {
  if (!row) return () => {};
  const values = START.slice();
  let drag = null;
  let touched = false;

  row.innerHTML = values.map(() => '<div class="hero-slot"><button type="button" class="hero-tile"></button></div>').join('');
  const slots = [...row.children];
  const tiles = slots.map((s) => s.firstElementChild);

  const settled = () => {
    let k = 0;
    while (k < N && values[k] === k + 1) k++;
    return k;
  };

  function draw() {
    const k = settled();
    tiles.forEach((tile, i) => {
      const done = i < k;
      tile.textContent = values[i];
      tile.classList.toggle('is-in', done);
      tile.disabled = done;
      tile.setAttribute('aria-label', done ? `${values[i]}, settled` : `${values[i]}, slot ${i + 1}. Left and right arrow keys swap it.`);
    });
    say.textContent = trueLine(k);
  }

  function move(tile, x, y, turn = 0) {
    tile.style.setProperty('--x', `${x}px`);
    tile.style.setProperty('--y', `${y}px`);
    tile.style.setProperty('--r', `${turn}deg`);
  }
  const rest = (tile) => ['--x', '--y', '--r'].forEach((p) => tile.style.removeProperty(p));

  // the values trade places at once; each tile then glides in from where it was
  function swap(i, j, dx = 0, dy = 0) {
    const pitch = slots[1].offsetLeft - slots[0].offsetLeft;
    [values[i], values[j]] = [values[j], values[i]];
    draw();
    for (const [tile, x, y] of [[tiles[j], (i - j) * pitch + dx, dy], [tiles[i], (j - i) * pitch, 0]]) {
      tile.style.transition = 'none';
      move(tile, x, y);
      void tile.offsetWidth;
      tile.style.transition = '';
      rest(tile);
    }
  }

  const slotAt = (x) => {
    const k = settled();
    return slots.findIndex((s, i) => {
      const r = s.getBoundingClientRect();
      return i >= k && x >= r.left && x <= r.right;
    });
  };
  const markOver = (at) => tiles.forEach((t, i) => t.classList.toggle('is-over', i === at));

  row.addEventListener('pointerdown', (e) => {
    const tile = e.target.closest('.hero-tile');
    if (!tile || tile.disabled || drag) return;
    touched = true;
    tile.setPointerCapture(e.pointerId);
    tile.classList.add('is-drag');
    drag = { tile, from: tiles.indexOf(tile), x: e.clientX, y: e.clientY, id: e.pointerId };
  });

  row.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x;
    move(drag.tile, x, e.clientY - drag.y - 14, Math.max(-7, Math.min(7, x / 40)));
    const at = slotAt(e.clientX);
    markOver(at === drag.from ? -1 : at);
  });

  function drop(e, ok) {
    if (!drag || e.pointerId !== drag.id) return;
    const { tile, from, x, y } = drag;
    drag = null;
    tile.classList.remove('is-drag');
    markOver(-1);
    rest(tile);
    if (ok && Math.hypot(e.clientX - x, e.clientY - y) < 6) {
      pick(tile);
      return;
    }
    if (picked) pick(picked);
    const to = ok ? slotAt(e.clientX) : -1;
    if (to >= 0 && to !== from) swap(from, to, e.clientX - x, e.clientY - y - 14);
  }
  // Without dragging: tap (or Enter) one tile, then the one to swap it with.
  let picked = null;
  function pick(tile) {
    picked?.classList.remove('is-picked');
    const from = tiles.indexOf(picked);
    const to = tiles.indexOf(tile);
    picked = from < 0 ? tile : null;
    picked?.classList.add('is-picked');
    if (from >= 0 && from !== to && from >= settled()) swap(from, to);
  }

  row.addEventListener('pointerup', (e) => drop(e, true));
  row.addEventListener('pointercancel', (e) => drop(e, false));

  row.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    const i = tiles.indexOf(e.target);
    if ((e.key === 'Enter' || e.key === ' ') && i >= 0) {
      e.preventDefault();
      pick(e.target);
      return;
    }
    if (!step || i < 0) return;
    e.preventDefault();
    const j = i + step;
    if (j < settled() || j >= N) return;
    touched = true;
    swap(i, j);
    (tiles[j].disabled ? tiles[Math.min(settled(), N - 1)] : tiles[j]).focus();
  });

  dealBtn.addEventListener('click', () => {
    if (picked) pick(picked);
    touched = true;
    do {
      for (let i = N - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [values[i], values[j]] = [values[j], values[i]];
      }
    } while (settled() > 0);
    draw();
  });

  // one small hop from the smallest tile, so it is clear the tiles can move
  const hint = window.setTimeout(() => {
    if (!touched) tiles[values.indexOf(1)].classList.add('is-hint');
  }, 1400);

  draw();
  return () => window.clearTimeout(hint);
}
