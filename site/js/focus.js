// Focus mode: the table alone, filling the screen. The panel can be brought back beside it.
import { icon } from './icons.js';

export function createFocusMode(page) {
  const root = document.documentElement;
  const openBtn = page.querySelector('[data-focus-open]');
  const panelBtn = page.querySelector('[data-focus-panel]');
  const isOn = () => root.classList.contains('is-focus');

  function sync() {
    const withPanel = root.classList.contains('has-panel');
    panelBtn.hidden = !isOn();
    panelBtn.querySelector('span').textContent = withPanel ? 'Hide code' : 'Show code';
    openBtn.innerHTML = `${icon(isOn() ? 'shrink' : 'expand')}<span>${isOn() ? 'Exit' : 'Focus'}</span>`;
    openBtn.setAttribute('aria-label', isOn() ? 'Leave focus mode' : 'Focus mode: only the table');
    // a frame later, so the table is measured at its new size
    window.requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }

  function exit() {
    if (!isOn()) return;
    root.classList.remove('is-focus', 'has-panel');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    sync();
  }

  function toggle() {
    if (isOn()) return exit();
    root.classList.add('is-focus');
    // full screen can be refused (some phones, embedded views); the layout works without it
    root.requestFullscreen?.().catch(() => {});
    sync();
  }

  const onKey = (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) exit();
  };
  const onFullscreen = () => { if (!document.fullscreenElement) exit(); };

  openBtn.addEventListener('click', toggle);
  panelBtn.addEventListener('click', () => {
    root.classList.toggle('has-panel');
    sync();
  });
  document.addEventListener('keydown', onKey);
  document.addEventListener('fullscreenchange', onFullscreen);
  sync();

  return function destroy() {
    exit();
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFullscreen);
  };
}
