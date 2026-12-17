// A small answer-first question: pick a choice, a wrong one says why and lets you
// try again, the right one says why and closes the question. Used by the Steps
// chapter, the quick test and the prediction prompts in the animation.
import { renderMath } from './math.js';

// Shown in an order taken from the wording, so the right answer is not usually
// first, and the order stays put between redraws. Picks keep the original index.
function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function renderChoices(choices, picked) {
  const solved = choices.some((c, i) => c.right && picked.has(i));
  return `
    <div class="guess-choices" role="group" aria-label="Answer choices">
      ${choices
        .map((c, i) => ({ c, i, rank: hash(c.text) }))
        .sort((a, b) => a.rank - b.rank)
        .map(({ c, i }) => {
          const chosen = picked.has(i);
          const state = chosen ? (c.right ? ' is-correct' : ' is-wrong') : '';
          return `<button type="button" class="guess-choice${state}" data-choice="${i}" aria-pressed="${chosen}"${solved && !chosen ? ' disabled' : ''}>
            <span>${renderMath(c.text)}</span>
            ${chosen ? `<span class="choice-why">${c.right ? 'Yes. ' : 'Not quite. '}${renderMath(c.why)}</span>` : ''}
          </button>`;
        })
        .join('')}
    </div>`;
}
