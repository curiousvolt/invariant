// Pure logic for "Write it yourself" (no DOM), so it can be checked in Node.

function matchingParen(s, open) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')' && --depth === 0) return i;
  }
  return -1;
}

function candidate(line) {
  const make = (start, end, rank) => {
    const answer = line.slice(start, end).trim();
    if (answer.length < 2 || answer.length > 60) return null;
    return { before: line.slice(0, start), answer, after: line.slice(end), rank };
  };

  // reading a size is bookkeeping, not the idea
  if (/=\s*(static_cast<int>\()?[\w.]+(\[0\])?\.(size|length)\(\)\)?;\s*$/.test(line)) return null;

  // storing into a slot: the whole statement is the thing to remember
  const store = line.match(/^(\s*)([\w.]+\[.+\]\s*=(?!=)[^;]+);/);
  if (store) return make(store[1].length, store[1].length + store[2].length, 1);

  const head = line.match(/^\s*(?:\}\s*)?(?:else\s+)?(if|while|for)\s*\(/);
  if (head) {
    const open = head[0].length - 1;
    const close = matchingParen(line, open);
    return close < 0 ? null : make(open + 1, close, head[1] === 'for' ? 2 : 0);
  }

  const ret = line.match(/^(\s*return\s+)([^;]+);/);
  if (ret) {
    if (!/[-+*\/\[(?]/.test(ret[2])) return null;
    return make(ret[1].length, ret[1].length + ret[2].length, 3);
  }

  const assign = line.match(/^(\s*[^=(){}]*?(?:\[[^=]*?\])?\s*(?<![=<>!])=(?!=)\s*)([^;{]+);/);
  if (assign && /[-+*\/\[(?]/.test(assign[2])) {
    return make(assign[1].length, assign[1].length + assign[2].length, 1);
  }

  const swap = line.match(/^(\s*swap\()(.+)\);/);
  if (swap) return make(swap[1].length, swap[1].length + swap[2].length, 1);
  return null;
}

export function makeBlanks(cpp, limit = 5) {
  const found = [];
  cpp.forEach((line, i) => {
    const c = candidate(line);
    if (c) found.push({ ...c, line: i });
  });
  // short functions: also ask for a whole statement or two
  for (let i = 0; i < cpp.length && found.length < 2; i++) {
    const m = cpp[i].match(/^(\s*)([^#{}]+);\s*$/);
    if (m && !m[2].startsWith('using') && !found.some((f) => f.line === i)) {
      found.push({ before: m[1], answer: m[2], after: cpp[i].slice(m[1].length + m[2].length), line: i, rank: 4 });
    }
  }
  return found
    .sort((a, b) => a.rank - b.rank || a.line - b.line)
    .slice(0, limit)
    .sort((a, b) => a.line - b.line);
}

function canonComparison(part) {
  const ops = part.match(/(?<![-<>=!])(==|!=|<=|>=|<(?!<)|>(?!>))(?![<>=])/g);
  if (!ops || ops.length !== 1) return part;
  const op = ops[0];
  const at = part.search(/(?<![-<>=!])(==|!=|<=|>=|<(?!<)|>(?!>))(?![<>=])/);
  let left = part.slice(0, at);
  let right = part.slice(at + op.length);
  const balanced = (s) => s.split('(').length === s.split(')').length;
  if (!left || !right || !balanced(left) || !balanced(right)) return part;
  if (op === '>') return `${right}<${left}`;
  if (op === '>=') return `${right}<=${left}`;
  if (op === '==' || op === '!=') {
    if (right < left) [left, right] = [right, left];
  }
  return left + op + right;
}

export function normalize(code) {
  let s = String(code)
    .replace(/\/\/.*$/gm, '')
    .replace(/std::/g, '')
    .replace(/static_cast<int>\(([\w.]+\(\))\)/g, '$1')
    .replace(/\(int\)(?=[\w.]+\.size\(\))/g, '')
    .replace(/\s+/g, '')
    .replace(/;+$/, '');
  s = s.replace(/(\+\+|--)([A-Za-z_]\w*)(?![\w\[.])/g, '$2$1');
  s = s.replace(/\b([A-Za-z_]\w*)\+=1\b/g, '$1++').replace(/\b([A-Za-z_]\w*)-=1\b/g, '$1--');
  s = s.replace(/\b([A-Za-z_]\w*)=\1\+1(?![\w*\/])/g, '$1++').replace(/\b([A-Za-z_]\w*)=\1-1(?![\w*\/])/g, '$1--');
  return s
    .split(';')
    .map((chunk) => chunk.split(/(&&|\|\|)/).map(canonComparison).join(''))
    .join(';');
}

export function matches(given, answer) {
  return normalize(given) !== '' && normalize(given) === normalize(answer);
}

const TRIVIAL = /^[{}();]*$|^else\{?$/;

/** Which reference lines appear (normalized) somewhere in the learner's code. */
export function compareLines(mine, cpp) {
  const strip = (line) => normalize(line).replace(/^\}/, '').replace(/\{$/, '');
  const have = new Map();
  for (const line of String(mine).split('\n')) {
    const key = strip(line);
    if (key) have.set(key, (have.get(key) || 0) + 1);
  }
  let total = 0;
  let hit = 0;
  const lines = cpp.map((text) => {
    const key = strip(text);
    if (!key || TRIVIAL.test(key) || /^#include|^usingnamespace/.test(key)) return { text, state: 'plain' };
    total++;
    const n = have.get(key) || 0;
    if (!n) return { text, state: 'missing' };
    have.set(key, n - 1);
    hit++;
    return { text, state: 'found' };
  });
  return { lines, hit, total };
}

/** A starting shell: the main function's signature with an empty body. */
export function starter(cpp) {
  const signatures = cpp.filter(
    (l) => /^[A-Za-z].*\(.*\)\s*(const\s*)?\{?\s*$/.test(l) && !/^(if|for|while|switch)\b/.test(l)
  );
  const main = signatures[signatures.length - 1];
  if (!main) return '';
  return `${main.replace(/\s*\{?\s*$/, '')} {\n    \n}`;
}
