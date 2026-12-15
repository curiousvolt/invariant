// "Write it yourself": fill the key gaps, then write the whole function.
import { icon } from './icons.js';
import { esc } from './math.js';
import { getDraft, setDraft } from './store.js';
import { makeBlanks, matches, compareLines, starter } from './write-core.js';

export function createWriter(container, problem, approach) {
  const cpp = Array.isArray(approach?.cpp) ? approach.cpp : [];
  if (!container) return;
  if (!cpp.length) {
    container.hidden = true;
    return;
  }
  container.hidden = false;

  const blanks = makeBlanks(cpp);
  const byLine = new Map(blanks.map((b, i) => [b.line, { ...b, i }]));
  const key = `${problem.slug}:${approach.id}`;
  const attrs = 'spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"';

  const gapCode = cpp
    .map((line, n) => {
      const b = byLine.get(n);
      if (!b) return `<span class="write-line">${esc(line) || ' '}</span>`;
      const width = Math.max(6, b.answer.length + 2);
      return `<span class="write-line">${esc(b.before)}<input class="gap" ${attrs} data-gap="${b.i}" style="width:${width}ch" aria-label="Gap ${b.i + 1} on line ${n + 1}">${esc(b.after)}</span>`;
    })
    .join('');

  container.innerHTML = `
    <div class="info-card write-card">
      <div class="card-head">
        <span class="card-icon">${icon('code')}</span>
        <h3 class="card-title">Write it yourself</h3>
      </div>
      <div class="write-tabs" role="tablist" aria-label="Writing level">
        <button type="button" role="tab" data-level="gaps" aria-pressed="true">1. Fill the gaps</button>
        <button type="button" role="tab" data-level="blank" aria-pressed="false">2. Blank page</button>
      </div>

      <div data-panel="gaps">
        <p class="card-body">The parts that carry the idea are missing. Type them from your head.</p>
        <pre class="write-code">${gapCode}</pre>
        <div class="write-actions">
          <button type="button" class="pill-primary" data-act="check">${icon('check')}<span>Check</span></button>
          <button type="button" data-act="reveal">${icon('eye')}<span>Show answers</span></button>
          <button type="button" data-act="clear">${icon('rotateCcw')}<span>Clear</span></button>
        </div>
        <p class="write-verdict" data-verdict aria-live="polite"></p>
      </div>

      <div data-panel="blank" hidden>
        <p class="card-body">Only the first line is given. Write the rest, then compare.</p>
        <textarea class="write-area" ${attrs} rows="${Math.min(24, cpp.length + 1)}" aria-label="Your C++ code"></textarea>
        <div class="write-actions">
          <button type="button" class="pill-primary" data-act="compare">${icon('check')}<span>Compare</span></button>
          <button type="button" data-act="hint" aria-pressed="false">${icon('lightbulb')}<span>Peek at pseudocode</span></button>
          <button type="button" data-act="restart">${icon('rotateCcw')}<span>Start over</span></button>
        </div>
        <pre class="write-code" data-hint hidden>${(approach.pseudo || []).map((l) => `<span class="write-line">${esc(l) || ' '}</span>`).join('')}</pre>
        <p class="write-verdict" data-compare-verdict aria-live="polite"></p>
        <pre class="write-code" data-diff hidden></pre>
      </div>
    </div>
  `;

  const $ = (sel) => container.querySelector(sel);
  const gaps = Array.from(container.querySelectorAll('.gap'));
  const verdict = $('[data-verdict]');
  const area = $('.write-area');
  const draftKey = `${key}:code`;
  const gapKey = `${key}:gaps`;

  let saved = [];
  try {
    saved = JSON.parse(getDraft(gapKey) || '[]');
  } catch {
    saved = [];
  }
  gaps.forEach((g, i) => {
    g.value = saved[i] || '';
  });
  area.value = getDraft(draftKey) || starter(cpp);

  const saveGaps = () => setDraft(gapKey, JSON.stringify(gaps.map((g) => g.value)));

  function check() {
    let right = 0;
    gaps.forEach((g, i) => {
      const ok = matches(g.value, blanks[i].answer);
      if (ok) right++;
      g.classList.toggle('is-right', ok);
      g.classList.toggle('is-off', !ok && g.value.trim() !== '');
    });
    verdict.textContent =
      right === gaps.length
        ? `All ${right} match. You wrote the heart of this algorithm.`
        : `${right} of ${gaps.length} match. An unmatched gap differs from this version, so compare before calling it wrong.`;
  }

  gaps.forEach((g) => {
    g.addEventListener('input', () => {
      g.classList.remove('is-right', 'is-off');
      verdict.textContent = '';
      saveGaps();
    });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') check();
    });
  });

  area.addEventListener('input', () => setDraft(draftKey, area.value));
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') area.blur();
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      area.setRangeText('    ', area.selectionStart, area.selectionEnd, 'end');
      setDraft(draftKey, area.value);
    }
  });

  container.querySelector('.write-card').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.level) {
      container.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      container.querySelectorAll('[data-panel]').forEach((p) => {
        p.hidden = p.dataset.panel !== btn.dataset.level;
      });
      return;
    }
    switch (btn.dataset.act) {
      case 'check':
        check();
        break;
      case 'reveal':
        gaps.forEach((g, i) => {
          g.value = blanks[i].answer;
          g.classList.remove('is-off', 'is-right');
        });
        verdict.textContent = 'Answers shown. Clear them and try again from memory.';
        break;
      case 'clear':
        gaps.forEach((g) => {
          g.value = '';
          g.classList.remove('is-off', 'is-right');
        });
        verdict.textContent = '';
        saveGaps();
        break;
      case 'hint': {
        const hint = $('[data-hint]');
        hint.hidden = !hint.hidden;
        btn.setAttribute('aria-pressed', String(!hint.hidden));
        break;
      }
      case 'restart':
        area.value = starter(cpp);
        setDraft(draftKey, area.value);
        $('[data-diff]').hidden = true;
        $('[data-compare-verdict]').textContent = '';
        break;
      case 'compare': {
        const { lines, hit, total } = compareLines(area.value, cpp);
        const diff = $('[data-diff]');
        diff.innerHTML = lines.map((l) => `<span class="write-line is-${l.state}">${esc(l.text) || ' '}</span>`).join('');
        diff.hidden = false;
        $('[data-compare-verdict]').textContent =
          `${hit} of ${total} key lines of this version appear in yours. This compares text, not behaviour: different names or a different route will not match. Run it on takeUforward to know whether it works.`;
        break;
      }
    }
  });
}
