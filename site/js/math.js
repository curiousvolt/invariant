// HTML escaping and inline KaTeX math rendering ($...$)

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTex(str) {
  const raw = String(str ?? '');
  if (!raw.includes('$')) return esc(raw);

  const hasKatex =
    typeof window !== 'undefined' &&
    window.katex &&
    typeof window.katex.renderToString === 'function';

  let out = '';
  let lastIdx = 0;
  const re = /\$([^$\n]+?)\$/g;
  let match;

  while ((match = re.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      out += esc(raw.slice(lastIdx, match.index));
    }
    const expr = match[1];
    if (hasKatex) {
      try {
        out += window.katex.renderToString(expr, {
          throwOnError: false,
          strict: false
        });
      } catch {
        out += esc(expr);
      }
    } else {
      out += esc(expr);
    }
    lastIdx = re.lastIndex;
  }

  if (lastIdx < raw.length) {
    out += esc(raw.slice(lastIdx));
  }

  return out;
}

// `name` in plain text is shown as code, **words** as bold.
export function renderMath(str) {
  return renderTex(str)
    .replace(/\*\*(?=\S)([^*<>\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`<]+)`/g, '<code>$1</code>');
}
