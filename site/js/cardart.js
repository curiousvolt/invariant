// Drawings for the "Break it" card: they show the real order being tested.
import { L, label, wrapArt } from './art.js';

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
