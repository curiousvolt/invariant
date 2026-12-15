// Pure logic for the block builder (no DOM), checked by tools/verify.mjs.
//
// Code lines become a tree by indentation. A node with children is a "C block"
// that other blocks snap inside. Closing braces vanish: the block shape says it.

const SKIP = /^(#include|using\s)|^[{}]\s*;?$|^$/;
const OPENS = /\{\s*(\/\/.*)?$/;

const indentOf = (line) => line.length - line.trimStart().length;

function kindOf(text) {
  if (/^(for|while|repeat|do)\b/.test(text)) return 'loop';
  if (/^(if|else|switch)\b/.test(text)) return 'cond';
  if (/^(return|break|continue)\b/.test(text)) return 'out';
  if (/^(function|procedure|define)\b/i.test(text)) return 'head';
  return 'act';
}

/** Returns the root list of nodes: { text, kind, container, children }. */
export function buildTree(lines) {
  const useful = (lines || [])
    .map((raw) => ({ indent: indentOf(raw), text: raw.trim() }))
    .filter((l) => !SKIP.test(l.text));

  const root = [];
  const stack = [{ indent: -1, children: root }];

  useful.forEach((line, i) => {
    let text = line.text.replace(/^\}\s*/, '');
    const next = useful[i + 1];
    const container = OPENS.test(text) || Boolean(next && next.indent > line.indent);
    text = text.replace(/\s*\{\s*$/, '');

    while (stack[stack.length - 1].indent >= line.indent) stack.pop();
    let kind = kindOf(text);
    // a top-level container that is not a loop or condition is a function header
    if (container && kind === 'act' && stack.length === 1) kind = 'head';

    const node = { text, kind, container, children: [] };
    stack[stack.length - 1].children.push(node);
    if (container) stack.push({ indent: line.indent, children: node.children });
  });

  // a plain data definition such as `struct Node { ... }` is not part of the algorithm
  const logic = (node) => node.kind === 'loop' || node.kind === 'cond' || node.children.some(logic);
  return root.filter((node) => !(/^struct\b/.test(node.text) && !logic(node)));
}

// Neighbouring "name = constant" lines may be written in any order.
const CONSTANT = /^(?:[\w:<>,\s*&]+\s)?\w+(?:\s*=\s*(?:-?\d+(?:LL)?|true|false|INT_MIN|INT_MAX|LLONG_MIN|\{\}))?;?$/;
const isFree = (node) => !node.container && node.kind === 'act' && CONSTANT.test(node.text) && !/\+\+|--/.test(node.text);

/**
 * Compares the built tree with the expected one.
 * Placed nodes need an `id`. Returns { ok: Map(id -> boolean), solved }.
 */
export function grade(expected, placed) {
  const ok = new Map();
  let solved = true;

  function walk(want, have, isRoot) {
    if (want.length !== have.length) solved = false;
    const used = new Set();

    have.forEach((node, i) => {
      let match = -1;
      const fits = (j) => want[j] && !used.has(j) && want[j].text === node.text;

      if (fits(i)) {
        match = i;
      } else if (isRoot && node.container) {
        match = want.findIndex((_, j) => fits(j)); // functions in any order
      } else if (isFree(node) && want[i] && isFree(want[i])) {
        let lo = i;
        let hi = i;
        while (want[lo - 1] && isFree(want[lo - 1])) lo--;
        while (want[hi + 1] && isFree(want[hi + 1])) hi++;
        for (let j = lo; j <= hi && match < 0; j++) if (fits(j)) match = j;
      }

      ok.set(node.id, match >= 0);
      if (match < 0) {
        solved = false;
        return;
      }
      used.add(match);
      walk(want[match].children, node.children, false);
    });
  }

  walk(expected, placed, true);
  return { ok, solved };
}
