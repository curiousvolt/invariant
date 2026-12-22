// Focus mode: the lesson's chapters as full-screen slides, with nothing else around them.
// It drives the ordinary chapter tabs, so there is one source of truth for the current slide.
import { icon } from './icons.js';

export function createFocusMode(page) {
  const root = document.documentElement;
  const tabs = [...page.querySelectorAll('[data-chapter-tab]')];
  const openBtn = page.querySelector('[data-focus-open]');
  if (!tabs.length || !openBtn) return;

  let bar = null;
  const current = () => Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));

  function sync() {
    if (!bar) return;
    const at = current();
    bar.querySelectorAll('[data-slide]').forEach((b) => {
      const on = Number(b.dataset.slide) === at;
      b.classList.toggle('is-on', on);
      if (on) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    });
    bar.querySelector('[data-move="-1"]').disabled = at === 0;
    bar.querySelector('[data-move="1"]').disabled = at === tabs.length - 1;
  }

  // the slide scrolls inside its own frame, so a new slide starts at its top
  function resetScroll() {
    page.querySelectorAll('.chapter-panel').forEach((panel) => { panel.scrollTop = 0; });
    window.scrollTo(0, 0);
  }

  function go(index) {
    if (index < 0 || index >= tabs.length) return;
    tabs[index].click();
    resetScroll();
    sync();
  }

  function enter() {
    if (bar) return;
    bar = document.createElement('nav');
    bar.className = 'focus-bar';
    bar.setAttribute('aria-label', 'Slides');
    bar.innerHTML = `
      <button type="button" data-move="-1" aria-label="Previous slide">${icon('arrowLeft')}</button>
      <div class="focus-slides">${tabs.map((t, i) => `<button type="button" data-slide="${i}">${t.querySelector('.chapter-name').textContent}</button>`).join('')}</div>
      <button type="button" data-move="1" aria-label="Next slide">${icon('arrowRight')}</button>
      <button type="button" data-exit>${icon('close')}<span>Exit</span></button>`;
    bar.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-exit')) exit();
      else if (button.dataset.move) go(current() + Number(button.dataset.move));
      else go(Number(button.dataset.slide));
    });
    page.appendChild(bar);
    root.classList.add('is-focus');
    resetScroll();
    sync();
    // full screen can be refused (some phones, embedded views); the slides still work without it
    root.requestFullscreen?.().catch(() => {});
    window.dispatchEvent(new Event('resize'));
  }

  function exit() {
    if (!bar) return;
    bar.remove();
    bar = null;
    root.classList.remove('is-focus');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    window.dispatchEvent(new Event('resize'));
    openBtn.focus({ preventScroll: true });
  }

  // arrows move between slides unless the focused control uses them itself
  function onKey(e) {
    if (!bar || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape') return exit();
    if (e.target.closest?.('input, textarea, [role="slider"], [role="tablist"], .stage-wrap, .climb-stairs, .breakit-box')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') go(current() + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(current() - 1);
    else return;
    e.preventDefault();
  }

  const onFullscreen = () => { if (!document.fullscreenElement) exit(); };
  const leave = () => {
    exit();
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('fullscreenchange', onFullscreen);
    window.removeEventListener('hashchange', leave);
  };

  openBtn.addEventListener('click', enter);
  page.addEventListener('click', () => window.setTimeout(sync, 0));
  document.addEventListener('keydown', onKey);
  document.addEventListener('fullscreenchange', onFullscreen);
  window.addEventListener('hashchange', leave);
}
