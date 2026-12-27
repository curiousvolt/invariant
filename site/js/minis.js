// The small table beside each lesson in a topic list: a real step from the middle of that
// lesson's own animation. The lesson file is loaded only when its row scrolls into view.
import { esc } from './math.js';

const has = (spec, i) => (Array.isArray(spec) ? spec.includes(i) : spec === i);

// a step part of the way through, preferably with something settled and something loose
function pickStep(steps) {
  const mixed = steps.filter((s) => {
    const done = s.sorted?.length || s.graph?.done?.length || s.grid?.done?.length || 0;
    const all = s.items?.length || s.graph?.nodes?.length || (s.grid?.rows || []).flat().length;
    return done > 0 && done < all;
  });
  const pool = mixed.length ? mixed : steps;
  return pool[Math.floor(pool.length * 0.55)];
}

const tile = (value, state) => `<i class="${state}">${esc(value)}</i>`;

function draw(problem) {
  const approach = problem.approaches[0];
  const input = problem.defaultInput ?? problem.defaultNumbers ?? problem.makeInput();
  const step = pickStep(approach.generateSteps(structuredClone(input)));
  if (step.graph) {
    const { nodes, done = [], active = [] } = step.graph;
    return nodes.map((n) => tile(n.val, done.includes(n.id) ? 'is-in' : active.includes(n.id) ? 'is-hot' : '')).join('');
  }
  if (step.grid && !step.items?.length) {
    const key = (list, r, c) => (list || []).some((p) => p[0] === r && p[1] === c);
    const rows = step.grid.rows.slice(0, 4);
    return `<span class="mini-grid">${rows
      .map((row, r) => `<span>${row.slice(0, 7).map((v, c) => tile(v?.val ?? v ?? '', key(step.grid.done, r, c) ? 'is-in' : key(step.grid.active, r, c) ? 'is-hot' : '')).join('')}</span>`)
      .join('')}</span>`;
  }
  return step.items.map((it, i) => tile(it.val, has(step.sorted, i) ? 'is-in' : has(step.swapping, i) || has(step.compare, i) ? 'is-hot' : '')).join('');
}

export function mountMinis(root) {
  const fill = async (el) => {
    try {
      const mod = await import(`../data/problems/${el.dataset.mini}.js`);
      el.innerHTML = draw(mod.default);
      el.classList.add('is-ready');
    } catch {
      el.classList.add('is-ready'); // an empty table is fine: it is only a picture
    }
  };
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      seen.unobserve(e.target);
      fill(e.target);
    });
  }, { rootMargin: '300px' });
  root.querySelectorAll('[data-mini]').forEach((el) => seen.observe(el));
  return () => seen.disconnect();
}
