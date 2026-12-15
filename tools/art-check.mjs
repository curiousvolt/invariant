// Geometry check for the card drawings (viewBox 0 0 220 130): finds the things
// that make one look messy. Text sizes are estimated from the fonts in styles.css.

const VIEW = { w: 220, h: 130 };
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : null;
};
const num = (tag, name) => Number(attr(tag, name) || 0);

function texts(svg) {
  return [...svg.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)].map((m) => {
    const tag = m[1];
    const content = m[2].replace(/&(lt|gt|amp|quot);/g, '_');
    const big = /class="aq"/.test(tag);
    const width = content.length * (big ? 10.5 : 6);
    const x = num(tag, 'x');
    const y = num(tag, 'y');
    const anchor = attr(tag, 'text-anchor') || 'middle';
    const x0 = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
    const size = big ? 18 : 10;
    return { content, x0, x1: x0 + width, y0: y - size * 0.75, y1: y + size * 0.2 };
  });
}

/** Points along a path made of M, L, H, V, C, Q, T and Z commands. */
function samples(d) {
  const points = [];
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) || [];
  let i = 0;
  let cmd = '';
  let cur = [0, 0];
  let start = [0, 0];
  let control = null;
  const next = () => Number(tokens[i++]);
  const pair = (rel) => {
    const x = next();
    const y = next();
    return rel ? [cur[0] + x, cur[1] + y] : [x, y];
  };
  const curve = (pts) => {
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      let level = pts;
      while (level.length > 1) {
        level = level.slice(1).map((p, k) => [level[k][0] + (p[0] - level[k][0]) * t, level[k][1] + (p[1] - level[k][1]) * t]);
      }
      points.push(level[0]);
    }
    cur = pts[pts.length - 1];
  };

  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    switch (cmd.toUpperCase()) {
      case 'M':
        cur = pair(rel);
        start = cur;
        cmd = rel ? 'l' : 'L';
        break;
      case 'L':
        curve([cur, pair(rel)]);
        break;
      case 'H':
        curve([cur, [next() + (rel ? cur[0] : 0), cur[1]]]);
        break;
      case 'V':
        curve([cur, [cur[0], next() + (rel ? cur[1] : 0)]]);
        break;
      case 'C': {
        const a = pair(rel);
        const b = pair(rel);
        const end = pair(rel);
        control = b;
        curve([cur, a, b, end]);
        break;
      }
      case 'Q': {
        control = pair(rel);
        curve([cur, control, pair(rel)]);
        break;
      }
      case 'T': {
        control = control ? [2 * cur[0] - control[0], 2 * cur[1] - control[1]] : cur;
        curve([cur, control, pair(rel)]);
        break;
      }
      case 'Z':
        curve([cur, start]);
        cmd = '';
        break;
      default:
        return points;
    }
  }
  return points;
}

const boxes = (svg) =>
  [...svg.matchAll(/<rect([^>]*)\/>/g)].map((m) => ({
    x0: num(m[1], 'x'),
    y0: num(m[1], 'y'),
    x1: num(m[1], 'x') + num(m[1], 'width'),
    y1: num(m[1], 'y') + num(m[1], 'height')
  }));

const overlap = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
const inside = (a, b) => a.x0 >= b.x0 - 1 && a.x1 <= b.x1 + 1 && a.y0 >= b.y0 - 1 && a.y1 <= b.y1 + 1;

export function checkArt(svg) {
  const found = [];
  const words = texts(svg);
  const rects = boxes(svg);
  const lines = [...svg.matchAll(/<path class="al" d="([^"]+)"/g)].map((m) => samples(m[1]));

  for (const [i, t] of words.entries()) {
    const name = `"${t.content}"`;
    if (t.x0 < 0 || t.x1 > VIEW.w || t.y0 < 0 || t.y1 > VIEW.h) found.push(`${name} runs outside the drawing`);
    if (words.slice(i + 1).some((o) => overlap(t, o))) found.push(`${name} overlaps other text`);
    if (rects.some((r) => overlap(t, r) && !inside(t, r))) found.push(`${name} crosses the edge of a box`);
    // a line may touch a label's margin but not run through the letters
    const core = { x0: t.x0 + 1, x1: t.x1 - 1, y0: t.y0 + 1.5, y1: t.y1 - 1.5 };
    if (lines.some((pts) => pts.some(([x, y]) => x > core.x0 && x < core.x1 && y > core.y0 && y < core.y1)))
      found.push(`${name} has a line through it`);
  }

  if (rects.some((r) => r.x0 < 0 || r.x1 > VIEW.w || r.y0 < 0 || r.y1 > VIEW.h)) found.push('a box sticks out of the drawing');
  if (lines.some((pts) => pts.some(([x, y]) => x < -1 || x > VIEW.w + 1 || y < -1 || y > VIEW.h + 1)))
    found.push('a line leaves the drawing');
  return found;
}
