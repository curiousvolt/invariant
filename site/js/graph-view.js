// Draws `step.graph`: linked lists, trees, heaps, tries and graphs.
// layoutGraph is pure (the checker imports it); createGraphView touches the DOM.

const R = 18;
const PAD = 40;

/**
 * graph = {
 *   layout: 'list' | 'tree' | 'free',
 *   nodes: [{ id, val, tag?, x?, y? }],     // x, y (0..100) only for 'free'
 *   edges: [{ from, to, side?, label?, tone? }],   // side 'L' | 'R' for binary trees
 *   directed?: boolean, pointers?: { name: nodeId },
 *   active?: [ids], done?: [ids], found?: [ids]
 * }
 * Returns Map(id -> [x, y]) in drawing units.
 */
export function layoutGraph(graph) {
  const nodes = graph.nodes || [];
  const pos = new Map();

  if (graph.layout === 'free') {
    nodes.forEach((n) => pos.set(n.id, [PAD + (n.x || 0) * 4.4, PAD + (n.y || 0) * 2.4]));
    return pos;
  }

  if (graph.layout !== 'tree') {
    nodes.forEach((n, i) => pos.set(n.id, [PAD + i * 68, PAD + 14]));
    return pos;
  }

  const children = new Map(nodes.map((n) => [n.id, []]));
  const hasParent = new Set();
  for (const e of graph.edges || []) {
    if (!children.has(e.from) || !children.has(e.to)) continue;
    children.get(e.from).push(e);
    hasParent.add(e.to);
  }
  const binary = (graph.edges || []).some((e) => e.side);
  const seen = new Set();
  let slot = 0;

  function walk(id, depth) {
    if (seen.has(id)) return null;
    seen.add(id);
    const y = PAD + depth * 62;
    const kids = children.get(id);
    let x;
    if (binary) {
      // in-order slots keep a lone left child left and a lone right child right
      kids.filter((e) => e.side === 'L').forEach((e) => walk(e.to, depth + 1));
      x = PAD + slot++ * 44;
      kids.filter((e) => e.side !== 'L').forEach((e) => walk(e.to, depth + 1));
    } else {
      const xs = kids.map((e) => walk(e.to, depth + 1)).filter((v) => v !== null);
      x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : PAD + slot++ * 52;
    }
    pos.set(id, [x, y]);
    return x;
  }

  nodes.filter((n) => !hasParent.has(n.id)).forEach((n) => walk(n.id, 0));
  nodes.forEach((n) => walk(n.id, 0));
  return pos;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function edgeSvg(edge, graph, pos) {
  const a = pos.get(edge.from);
  const b = pos.get(edge.to);
  if (!a || !b) return { svg: '', low: 0 };
  const list = graph.layout !== 'tree' && graph.layout !== 'free';
  const directed = graph.directed ?? list;
  const twoWay = (graph.edges || []).some((e) => e.from === edge.to && e.to === edge.from);
  const gap = Math.abs(b[0] - a[0]);

  // control point: straight by default, bowed when a straight line would hide something
  let cx = (a[0] + b[0]) / 2;
  let cy = (a[1] + b[1]) / 2;
  if (list && gap > 70) cy += Math.min(90, 30 + gap / 4);
  else if (twoWay) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    cx += (-(b[1] - a[1]) / len) * 22;
    cy += ((b[0] - a[0]) / len) * 22;
  }

  const toward = (p, q, d) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [p[0] + ((q[0] - p[0]) / len) * d, p[1] + ((q[1] - p[1]) / len) * d];
  };
  const start = toward(a, [cx, cy], R + 5);
  const end = toward(b, [cx, cy], R + 5);
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let svg = `<path d="M${f(start)}Q${f([cx, cy])} ${f(end)}"/>`;
  if (directed) {
    const back = toward(end, [cx, cy], 7);
    const [dx, dy] = [end[0] - back[0], end[1] - back[1]];
    svg += `<path d="M${f([back[0] - dy * 0.6, back[1] + dx * 0.6])}L${f(end)}L${f([back[0] + dy * 0.6, back[1] - dx * 0.6])}"/>`;
  }
  if (edge.label !== undefined) {
    // sit the label beside the line, not on it
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const x = (start[0] + 2 * cx + end[0]) / 4 + (-(b[1] - a[1]) / len) * 9;
    const y = (start[1] + 2 * cy + end[1]) / 4 + ((b[0] - a[0]) / len) * 9 + 4;
    svg += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(edge.label)}</text>`;
  }
  return { svg: `<g class="gv-edge ${esc(edge.tone || '')}">${svg}</g>`, low: (a[1] + 2 * cy + b[1]) / 4 };
}

export function createGraphView(host) {
  const NS = 'http://www.w3.org/2000/svg';
  let svg = null;
  let edgesEl = null;
  let nodesEl = null;
  const nodeEls = new Map();

  function clear() {
    host.innerHTML = '';
    host.hidden = true;
    nodeEls.clear();
    svg = null;
    edgesEl = null;
    nodesEl = null;
  }

  function update(graph) {
    if (!graph || !Array.isArray(graph.nodes)) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    if (!svg) {
      host.innerHTML = '<svg class="gv-svg"><g class="gv-edges"></g><g class="gv-nodes"></g></svg>';
      svg = host.firstElementChild;
      [edgesEl, nodesEl] = svg.children;
    }

    const pos = layoutGraph(graph);
    const doneSet = new Set(graph.done || []);

    const edges = (graph.edges || []).map((e) => edgeSvg(e, graph, pos));
    edgesEl.innerHTML = edges.map((e) => e.svg).join('');

    const xs = [...pos.values()].map((p) => p[0]);
    const ys = [...pos.values()].map((p) => p[1]);
    const width = Math.max(0, ...xs) + PAD;
    const height = Math.max(0, ...ys.map((y) => y + PAD), ...edges.map((e) => e.low + 18));
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.style.maxWidth = `${width * 2.1}px`;

    const names = new Map();
    for (const [name, id] of Object.entries(graph.pointers || {})) {
      if (id === null || id === undefined) continue;
      names.set(id, names.has(id) ? `${names.get(id)}, ${name}` : name);
    }
    const marks = [
      ['active', new Set(graph.active || [])],
      ['done', doneSet],
      ['found', new Set(graph.found || [])]
    ];

    const used = new Set();
    for (const node of graph.nodes) {
      used.add(node.id);
      let el = nodeEls.get(node.id);
      if (!el) {
        el = document.createElementNS(NS, 'g');
        el.innerHTML = `<rect class="gv-side" x="-17" y="-16" width="34" height="38" rx="6"/><rect class="gv-face" x="-17" y="-20" width="34" height="38" rx="6"/><text class="gv-val" y="6"></text><text class="gv-tag" y="${R + 17}"></text><text class="gv-ptr" y="${-R - 9}"></text>`;
        nodesEl.appendChild(el);
        nodeEls.set(node.id, el);
      }
      const [x, y] = pos.get(node.id);
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.setAttribute('class', `gv-node${String(node.val).length > 3 ? ' is-long' : ''} ${marks.filter(([, set]) => set.has(node.id)).map(([k]) => `is-${k}`).join(' ')}`);
      el.children[2].textContent = node.val;
      el.children[3].textContent = node.tag ?? '';
      el.children[4].textContent = names.get(node.id) ?? '';
    }
    for (const [id, el] of nodeEls) {
      if (!used.has(id)) {
        el.remove();
        nodeEls.delete(id);
      }
    }
  }

  return { update, clear };
}
