// Small thin-line SVG helpers for problem card art (viewBox 0 0 220 130).
// Pure JS (no DOM) so problem data files can be imported in Node.js checks.

export const L = (d, extra = '') =>
  `<path class="al" d="${d}"${extra ? ' ' + extra : ''}/>`;

export const box = (x, y, w, h, tone = '', rx = 6) =>
  `<rect class="ab${tone ? ' ' + tone : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;

export const circ = (cx, cy, r, tone = '') =>
  `<circle class="ab${tone ? ' ' + tone : ''}" cx="${cx}" cy="${cy}" r="${r}"/>`;

export const dot = (x, y, tone = 'clay', r = 4.2) =>
  `<circle class="ad ${tone}" cx="${x}" cy="${y}" r="${r}"/>`;

export const travel = (path, tone = 'sage', dur = '3.6s') =>
  `<circle class="ad ${tone} at" r="4"><animateMotion dur="${dur}" repeatCount="indefinite" path="${path}"/></circle>`;

export const label = (x, y, text, extra = '') =>
  `<text class="atxt" x="${x}" y="${y}"${extra ? ' ' + extra : ''}>${text}</text>`;

export const big = (x, y, text) =>
  `<text class="aq" x="${x}" y="${y}">${text}</text>`;

export const bars = (heights, tones = [], { x0 = 24, baseY = 108, w = 20, gap = 8 } = {}) =>
  heights
    .map((h, i) => box(x0 + i * (w + gap), baseY - h, w, h, tones[i] || '', 4))
    .join('') + L(`M${x0 - 8} ${baseY + 4}H${x0 + heights.length * (w + gap) - gap + 8}`);

// A moving dot is only drawn when a visible line runs under its whole path;
// dots that drift through empty space or across labels read as mistakes.
const DOT = /<circle class="ad [^"]*at" r="4"><animateMotion[^>]*path="([^"]+)"\/><\/circle>/g;
const squash = (d) => d.replace(/[\s,]+/g, '');

export function strayDots(inner) {
  const drawn = [...inner.matchAll(/<path class="al" d="([^"]+)"/g)].map((m) => squash(m[1]));
  return [...inner.matchAll(DOT)].filter((m) => !drawn.includes(squash(m[1]))).map((m) => m[0]);
}

export function wrapArt(inner) {
  if (!inner) return '';
  for (const dot of strayDots(inner)) inner = inner.replace(dot, '');
  return `<svg class="card-art" viewBox="0 0 220 130" aria-hidden="true">${inner}</svg>`;
}

export function art(problem, kind) {
  const inner = problem && problem.art && problem.art[kind];
  return wrapArt(inner);
}
