// Drawings for cards whose right side would otherwise be empty.
// Each one is chosen to show what the card's text says.
import { L, box, circ, travel, label, wrapArt } from './art.js';

/** "$O(n \log n)$ average" -> "O(n log n)" for use inside SVG text. */
function plainCost(tex) {
  const m = String(tex || '').match(/\$([^$]+)\$/);
  if (!m) return '';
  return m[1]
    .replace(/\\log/g, 'log')
    .replace(/\\(cdot|times)/g, '·')
    .replace(/\\(min|max)/g, '$1')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\^4/g, '⁴')
    .replace(/[\\{}]/g, '')
    .replace(/_2/g, '₂');
}

const row = (y, n = 6, tone = '') =>
  Array.from({ length: n }, (_, i) => box(29 + i * 28, y, 22, 20, tone, 4)).join('');

/** One core approach: a single straight road from question to answer. */
export function oneRoadArt(problem) {
  const cost = plainCost(problem.cost?.time);
  return wrapArt(
    circ(34, 62, 14) +
      label(34, 66, '?') +
      L('M50 62H170') +
      circ(186, 62, 14, 'sage') +
      label(186, 66, '✓') +
      travel('M50 62H170', 'clay', '2.8s') +
      label(110, 40, 'one road') +
      (cost ? label(110, 92, cost) : '')
  );
}

export function wastefulArt(text) {
  const t = String(text || '');
  if (/overflow/i.test(t)) {
    // a running total growing past the edge of its box
    return wrapArt(
      box(50, 44, 90, 42) +
        [0, 1, 2, 3, 4, 5].map((i) => box(58 + i * 22, 74 - i * 5, 16, 6 + i * 5, i > 3 ? 'clay' : 'sand', 3)).join('') +
        label(110, 106, 'the total outgrows its box')
    );
  }
  if (/same [^.]*(bound|\$O)|yet you can get/i.test(t)) {
    // two routes to the same finish
    return wrapArt(
      L('M30 66C70 20 150 20 190 66') +
        L('M30 66C70 112 150 112 190 66') +
        circ(30, 66, 8) +
        circ(190, 66, 8, 'sage') +
        travel('M30 66C70 20 150 20 190 66', 'sage') +
        travel('M30 66C70 112 150 112 190 66', 'clay') +
        label(110, 70, 'two routes')
    );
  }
  if (/extra|allocat|memory|space|store/i.test(t) && !/O\(n(\^|!)|n!/.test(t)) {
    // the input, and a second copy of it that costs memory
    return wrapArt(
      label(110, 24, 'your data') +
        row(30) +
        L('M110 56V70', 'stroke-dasharray="3 3"') +
        row(74, 6, 'clay') +
        label(110, 112, 'extra memory')
    );
  }
  // the same items walked again and again
  return wrapArt(
    [30, 56, 82]
      .map((y, i) => row(y) + travel(`M40 ${y + 10}H180`, 'clay', `${2.2 + i * 0.5}s`))
      .join('') + label(110, 120, 'the same items, again')
  );
}

/** Live bars for "Break it": height is the value, position is the order. */
export function orderBars(values) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const step = 204 / values.length;
  const width = Math.min(22, step - 5);
  const x0 = (220 - (values.length * step - (step - width))) / 2;
  const heights = new Map(values.map((v) => [v, 14 + (hi === lo ? 0.5 : (v - lo) / (hi - lo)) * 84]));
  const bars = values
    .map((v) => `<rect class="ab sage order-bar" data-v="${v}" x="0" y="${104 - heights.get(v)}" width="${width}" height="${heights.get(v)}" rx="4"/>`)
    .join('');

  return {
    markup: (caption) => wrapArt(bars + L('M8 108H212') + label(110, 123, caption)),
    place(root, order, selected = -1) {
      order.forEach((v, i) => {
        const bar = root.querySelector(`.order-bar[data-v="${v}"]`);
        if (!bar) return;
        bar.style.transform = `translateX(${x0 + i * step}px)`;
        bar.classList.toggle('clay', i === selected);
        bar.classList.toggle('sage', i !== selected);
      });
    }
  };
}
