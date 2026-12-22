// Pure logic for the Scratch-style block builder (no DOM), checked by tools/verify.mjs.
//
// Each pseudocode or C++ line is expanded (splitting inline control flow and multi-statement
// lines) and parsed into a reusable block template plus slot values. Rendering a template
// with its slot values reproduces the line (modulo braces, semicolons, colons, spacing).

const SKIP = /^(#include|using\s|\/\/)|^[{}]\s*;?$|^$/;
const OPENS = /\{\s*(\/\/.*)?$/;
const LVALUE = /^[a-zA-Z_]\w*(?:\[[^\]]+\]|\.[a-zA-Z_]\w*|->[a-zA-Z_]\w*)*$/;

export const CATEGORIES = ['Loops', 'Decisions', 'Data', 'Actions', 'Output'];

export const SLOT_LABELS = {
  var: 'counter',
  start: 'start',
  dir: 'direction',
  end: 'end',
  item: 'item',
  list: 'list',
  times: 'count',
  cond: 'condition',
  type: 'type',
  name: 'name',
  value: 'value',
  op: 'operator',
  target: 'target',
  args: 'arguments',
  header: 'signature',
  a: 'first',
  b: 'second',
  stack: 'stack',
  set: 'set',
  from: 'from',
  to: 'to'
};

export const TEMPLATES = {
  for: {
    id: 'for',
    category: 'Loops',
    kind: 'loop',
    container: true,
    slots: ['var', 'start', 'dir', 'end'],
    langs: ['pseudo', 'cpp'],
    description: 'Repeats the blocks inside while a counter steps from start to end.'
  },
  'for-each': {
    id: 'for-each',
    category: 'Loops',
    kind: 'loop',
    container: true,
    slots: ['item', 'list'],
    langs: ['pseudo', 'cpp'],
    description: 'Visits each item in a collection, one after another.'
  },
  repeat: {
    id: 'repeat',
    category: 'Loops',
    kind: 'loop',
    container: true,
    slots: ['times'],
    langs: ['pseudo'],
    description: 'Runs the blocks inside a fixed number of times.'
  },
  while: {
    id: 'while',
    category: 'Loops',
    kind: 'loop',
    container: true,
    slots: ['cond'],
    langs: ['pseudo', 'cpp'],
    description: 'Keeps running the blocks inside for as long as the condition is true.'
  },
  if: {
    id: 'if',
    category: 'Decisions',
    kind: 'cond',
    container: true,
    slots: ['cond'],
    langs: ['pseudo', 'cpp'],
    description: 'Runs the blocks inside only when the condition is true.'
  },
  'else-if': {
    id: 'else-if',
    category: 'Decisions',
    kind: 'cond',
    container: true,
    slots: ['cond'],
    langs: ['pseudo', 'cpp'],
    description: 'Checks a backup condition if the earlier if was false.'
  },
  else: {
    id: 'else',
    category: 'Decisions',
    kind: 'cond',
    container: true,
    slots: [],
    langs: ['pseudo', 'cpp'],
    description: 'Runs the blocks inside when every earlier if condition was false.'
  },
  var: {
    id: 'var',
    category: 'Data',
    kind: 'data',
    container: false,
    slots: ['type', 'name', 'value'],
    langs: ['cpp'],
    description: 'Creates a new typed variable and gives it a starting value.'
  },
  decl: {
    id: 'decl',
    category: 'Data',
    kind: 'data',
    container: false,
    slots: ['type', 'name'],
    langs: ['cpp'],
    description: 'Declares a new empty variable or container.'
  },
  'decl-init': {
    id: 'decl-init',
    category: 'Data',
    kind: 'data',
    container: false,
    slots: ['type', 'name', 'args'],
    langs: ['cpp'],
    description: 'Creates a new container with initial size or values.'
  },
  set: {
    id: 'set',
    category: 'Data',
    kind: 'data',
    container: false,
    slots: ['name', 'value'],
    langs: ['pseudo', 'cpp'],
    description: 'Stores a value into a variable or array slot.'
  },
  'assign-op': {
    id: 'assign-op',
    category: 'Data',
    kind: 'data',
    container: false,
    slots: ['name', 'op', 'value'],
    langs: ['cpp'],
    description: 'Updates a variable in place using an operator like += or *=.'
  },
  incdec: {
    id: 'incdec',
    category: 'Data',
    kind: 'data',
    container: false,
    slots: ['op', 'target'],
    langs: ['cpp'],
    description: 'Moves a variable up or down by 1.'
  },
  define: {
    id: 'define',
    category: 'Actions',
    kind: 'head',
    container: true,
    slots: ['header'],
    langs: ['pseudo', 'cpp'],
    description: 'Defines a named function block that other blocks can call.'
  },
  swap: {
    id: 'swap',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['a', 'b'],
    langs: ['pseudo', 'cpp'],
    description: 'Exchanges the values stored in two places.'
  },
  append: {
    id: 'append',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['value', 'list'],
    langs: ['pseudo', 'cpp'],
    description: 'Adds a new item to the end of a list.'
  },
  'append-val': {
    id: 'append-val',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['value'],
    langs: ['pseudo'],
    description: 'Adds a new item to the end of the answer list.'
  },
  push: {
    id: 'push',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['value', 'stack'],
    langs: ['pseudo', 'cpp'],
    description: 'Puts a new item onto the top of a stack.'
  },
  insert: {
    id: 'insert',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['value', 'set'],
    langs: ['pseudo', 'cpp'],
    description: 'Adds a value to a set, ignoring duplicates.'
  },
  reverse: {
    id: 'reverse',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['target'],
    cppSlots: ['from', 'to'],
    langs: ['pseudo', 'cpp'],
    description: 'Reverses the order of items in place.'
  },
  'reverse-range': {
    id: 'reverse-range',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['list', 'from', 'to'],
    langs: ['pseudo'],
    description: 'Reverses a slice of a list between two indices in place.'
  },
  sort: {
    id: 'sort',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['target'],
    cppSlots: ['from', 'to'],
    langs: ['pseudo', 'cpp'],
    description: 'Sorts items into ascending order.'
  },
  call: {
    id: 'call',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['name', 'args'],
    langs: ['pseudo', 'cpp'],
    description: 'Runs a function with the chosen arguments.'
  },
  call0: {
    id: 'call0',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: ['name'],
    langs: ['pseudo', 'cpp'],
    description: 'Runs a zero-argument action or method.'
  },
  do: {
    id: 'do',
    category: 'Actions',
    kind: 'act',
    container: false,
    slots: [],
    langs: ['pseudo', 'cpp'],
    description: 'Performs this fixed step in the algorithm.'
  },
  'return-val': {
    id: 'return-val',
    category: 'Output',
    kind: 'out',
    container: false,
    slots: ['value'],
    langs: ['pseudo', 'cpp'],
    description: 'Ends the function and sends a value back.'
  },
  return: {
    id: 'return',
    category: 'Output',
    kind: 'out',
    container: false,
    slots: [],
    langs: ['pseudo', 'cpp'],
    description: 'Stops the function immediately with no return value.'
  },
  break: {
    id: 'break',
    category: 'Output',
    kind: 'out',
    container: false,
    slots: [],
    langs: ['pseudo', 'cpp'],
    description: 'Exits the innermost loop right away.'
  },
  continue: {
    id: 'continue',
    category: 'Output',
    kind: 'out',
    container: false,
    slots: [],
    langs: ['pseudo', 'cpp'],
    description: 'Skips the rest of this turn and moves to the next loop step.'
  }
};

// "post++" / "post--" mean the sign goes after the counter (i++). Plain "++" goes before (++i).
export function isPostfix(op) {
  return typeof op === 'string' && op.startsWith('post');
}

export function opLabel(op) {
  return isPostfix(op) ? op.slice(4) : op;
}

export function slotDisplay(node, key, value) {
  if (node.templateId === 'incdec' && key === 'op') return isPostfix(value) ? `${opLabel(value)} (after)` : `${value} (before)`;
  return value;
}

export function slotKeysFor(templateId, lang) {
  const tpl = TEMPLATES[templateId];
  if (!tpl) return [];
  if (lang === 'cpp' && tpl.cppSlots) return tpl.cppSlots;
  return tpl.slots;
}

export function detectLang(lines) {
  const arr = lines || [];
  for (const raw of arr) {
    const t = String(raw || '').trim();
    if (!t) continue;
    if (/^#include\b|^using\s+namespace\b|;\s*$|\bvector<|\bvoid\s+\w+\s*\(|\bstruct\s+\w+\s*\{/.test(t)) {
      return 'cpp';
    }
  }
  return 'pseudo';
}

const indentOf = (line) => line.length - line.trimStart().length;

function stripTrailingComment(str) {
  let inStr = false;
  let q = '';
  for (let i = 0; i < str.length - 1; i++) {
    const ch = str[i];
    if (inStr) {
      if (ch === '\\') {
        i++;
      } else if (ch === q) {
        inStr = false;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      q = ch;
    } else if (ch === '/' && str[i + 1] === '/') {
      return str.slice(0, i).trimEnd();
    }
  }
  return str;
}

function matchBalanced(str, openIdx, openCh = '(', closeCh = ')') {
  if (str[openIdx] !== openCh) return -1;
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === openCh) depth++;
    else if (str[i] === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevel(str, sepChar) {
  const parts = [];
  let p = 0;
  let b = 0;
  let c = 0;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(') p++;
    else if (ch === ')') p = Math.max(0, p - 1);
    else if (ch === '[') b++;
    else if (ch === ']') b = Math.max(0, b - 1);
    else if (ch === '{') c++;
    else if (ch === '}') c = Math.max(0, c - 1);
    else if (ch === sepChar && p === 0 && b === 0 && c === 0) {
      parts.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(str.slice(start).trim());
  return parts;
}

const CPP_BASE_TYPES = /^(?:const\s+)?(?:unsigned\s+)?(?:long\s+long|long|int|short|bool|char|double|float|size_t|auto|string|void)(?=\s|[*&])/;
const CPP_STL_TYPES = /^(?:const\s+)?(?:std::)?(?:vector|set|unordered_set|unordered_map|map|multiset|stack|queue|deque|priority_queue|pair|array|list)\s*</;
const CPP_USER_TYPE = /^(?:const\s+)?[A-Z][a-zA-Z0-9_]*/;

function splitCppType(text) {
  let idx = 0;
  const stl = CPP_STL_TYPES.exec(text);
  if (stl) {
    const lt = text.indexOf('<');
    const gt = matchBalanced(text, lt, '<', '>');
    if (gt < 0) return null;
    idx = gt + 1;
  } else {
    const base = CPP_BASE_TYPES.exec(text);
    if (base) {
      idx = base[0].length;
    } else {
      const user = CPP_USER_TYPE.exec(text);
      if (!user) return null;
      idx = user[0].length;
      if (text[idx] === '<') {
        const gt = matchBalanced(text, idx, '<', '>');
        if (gt < 0) return null;
        idx = gt + 1;
      }
    }
  }

  while (idx < text.length && (text[idx] === ' ' || text[idx] === '*' || text[idx] === '&')) {
    if (text[idx] === ' ') {
      const nextNonSpace = text.slice(idx).search(/\S/);
      if (nextNonSpace < 0) return null;
      const ch = text[idx + nextNonSpace];
      if (ch === '*' || ch === '&') {
        idx += nextNonSpace + 1;
        continue;
      }
      break;
    }
    idx++;
  }

  const type = text.slice(0, idx).trim();
  const rest = text.slice(idx).trim();
  if (!type || !rest) return null;
  if (!/^[a-zA-Z_]\w*/.test(rest)) return null;
  // Must have whitespace between type and identifier unless type ends with * or &
  const between = text.slice(idx, text.length - rest.length);
  if (!/\s/.test(between) && !/[*&]$/.test(type)) return null;
  return { type, rest };
}

function cleanAtomic(text, lang) {
  let t = stripTrailingComment(String(text || '')).trim();
  t = t.replace(/^\}\s*/, '');
  t = t.replace(/\s*\{\s*$/, '');
  if (lang === 'cpp') t = t.replace(/;\s*$/, '');
  else t = t.replace(/:\s*$/, '');
  return t.trim();
}

/**
 * Parses one atomic statement or container header into { templateId, slots, fixedText? }.
 */
export function parseLine(rawText, lang = 'pseudo', isContainer = false) {
  const text = cleanAtomic(rawText, lang);
  const isLoopOrCond = /^(?:for|while|repeat|if|else)\b/.test(text);

  // 1. Function / procedure header
  if (lang === 'pseudo') {
    const pm = /^(?:procedure|function|define)\s+(.+)$/i.exec(text);
    if (pm) return { templateId: 'define', slots: { header: pm[1].trim() } };
  }
  if (isContainer && !isLoopOrCond) {
    return { templateId: 'define', slots: { header: text } };
  }

  // 2. Loops
  if (lang === 'pseudo') {
    const fe = /^for\s+each\s+(.+?)\s+in\s+(.+)$/.exec(text);
    if (fe) return { templateId: 'for-each', slots: { item: fe[1].trim(), list: fe[2].trim() } };

    const fr = /^for\s+(\w+)\s+(?:from|=)\s+(.+?)\s+(down\s+to|to)\s+(.+)$/.exec(text);
    if (fr) {
      return {
        templateId: 'for',
        slots: {
          var: fr[1],
          start: fr[2].trim(),
          dir: fr[3].replace(/\s+/g, ' '),
          end: fr[4].trim()
        }
      };
    }

    const rep = /^repeat\s+(.+?)\s+times$/.exec(text);
    if (rep) return { templateId: 'repeat', slots: { times: rep[1].trim() } };

    const wh = /^while\s+(.+)$/.exec(text);
    if (wh) return { templateId: 'while', slots: { cond: wh[1].trim() } };
  } else {
    const fe = /^for\s*\(\s*([^:;]+?)\s*:\s*(.+)\s*\)$/.exec(text);
    if (fe) return { templateId: 'for-each', slots: { item: fe[1].trim(), list: fe[2].trim() } };

    const fr = /^for\s*\(\s*int\s+(\w+)\s*=\s*([^;]+);\s*(\w+)\s*(<=|>=|<|>)\s*([^;]+);\s*(?:\+\+(\w+)|(\w+)\+\+|--(\w+)|(\w+)--)\s*\)$/.exec(text);
    if (fr) {
      const v = fr[1];
      const stepVar = fr[6] || fr[7] || fr[8] || fr[9];
      const isUp = Boolean(fr[6] || fr[7]);
      const dirUp = fr[4] === '<' || fr[4] === '<=';
      if (v === fr[3] && v === stepVar && isUp === dirUp) {
        return {
          templateId: 'for',
          slots: { var: v, start: fr[2].trim(), dir: fr[4], end: fr[5].trim() }
        };
      }
    }

    const wh = /^while\s*\((.+)\)$/.exec(text);
    if (wh && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      return { templateId: 'while', slots: { cond: wh[1].trim() } };
    }
  }

  // 3. Decisions
  if (lang === 'pseudo') {
    const ei = /^else\s+if\s+(.+)$/.exec(text);
    if (ei) return { templateId: 'else-if', slots: { cond: ei[1].trim() } };
    const im = /^if\s+(.+)$/.exec(text);
    if (im) return { templateId: 'if', slots: { cond: im[1].trim() } };
    if (/^else$/.test(text)) return { templateId: 'else', slots: {} };
  } else {
    const ei = /^else\s+if\s*\((.+)\)$/.exec(text);
    if (ei && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      return { templateId: 'else-if', slots: { cond: ei[1].trim() } };
    }
    const im = /^if\s*\((.+)\)$/.exec(text);
    if (im && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      return { templateId: 'if', slots: { cond: im[1].trim() } };
    }
    if (/^else$/.test(text)) return { templateId: 'else', slots: {} };
  }

  // 4. Output / control jumps
  if (/^return$/.test(text)) return { templateId: 'return', slots: {} };
  const ret = /^return\s+(.+)$/.exec(text);
  if (ret) return { templateId: 'return-val', slots: { value: ret[1].trim() } };
  if (/^break$/.test(text)) return { templateId: 'break', slots: {} };
  if (/^continue$/.test(text)) return { templateId: 'continue', slots: {} };

  // 5. Actions
  if (lang === 'pseudo') {
    const sw = /^swap\s+(.+?)\s+and\s+(.+)$/.exec(text);
    if (sw) return { templateId: 'swap', slots: { a: sw[1].trim(), b: sw[2].trim() } };

    const swFn = /^swap\s*\((.+)\)$/.exec(text);
    if (swFn && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      const args = splitTopLevel(swFn[1], ',');
      if (args.length === 2) return { templateId: 'swap', slots: { a: args[0], b: args[1] } };
    }

    const revFn = /^reverse\s*\((.+)\)$/.exec(text);
    if (revFn && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      const args = splitTopLevel(revFn[1], ',');
      if (args.length === 3) {
        return { templateId: 'reverse-range', slots: { list: args[0], from: args[1], to: args[2] } };
      }
    }
    const rev = /^reverse\s+(.+)$/.exec(text);
    if (rev) return { templateId: 'reverse', slots: { target: rev[1].trim() } };

    const srt = /^sort\s+(.+?)(?:\s+in\s+ascending\s+order)?$/.exec(text);
    if (srt) return { templateId: 'sort', slots: { target: srt[1].trim() } };

    const app = /^append\s+(.+?)\s+to\s+(.+)$/.exec(text);
    if (app) return { templateId: 'append', slots: { value: app[1].trim(), list: app[2].trim() } };

    const appShort = /^append\s+(.+)$/.exec(text);
    if (appShort) return { templateId: 'append-val', slots: { value: appShort[1].trim() } };

    const psh = /^push\s+(.+?)\s+onto\s+(.+)$/.exec(text);
    if (psh) return { templateId: 'push', slots: { value: psh[1].trim(), stack: psh[2].trim() } };

    const ins = /^(?:insert|add)\s+(.+?)\s+(?:into|to)\s+(.+)$/.exec(text);
    if (ins) return { templateId: 'insert', slots: { value: ins[1].trim(), set: ins[2].trim() } };
  } else {
    const swFn = /^swap\s*\((.+)\)$/.exec(text);
    if (swFn && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      const args = splitTopLevel(swFn[1], ',');
      if (args.length === 2) return { templateId: 'swap', slots: { a: args[0], b: args[1] } };
    }

    const revFn = /^reverse\s*\((.+)\)$/.exec(text);
    if (revFn && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      const args = splitTopLevel(revFn[1], ',');
      if (args.length === 2) return { templateId: 'reverse', slots: { from: args[0], to: args[1] } };
    }

    const srtFn = /^sort\s*\((.+)\)$/.exec(text);
    if (srtFn && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      const args = splitTopLevel(srtFn[1], ',');
      if (args.length === 2) return { templateId: 'sort', slots: { from: args[0], to: args[1] } };
    }

    const pb = /^([a-zA-Z_][\w.->[\]]*)\.push_back\s*\((.+)\)$/.exec(text);
    if (pb && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      return { templateId: 'append', slots: { list: pb[1], value: pb[2].trim() } };
    }

    const psh = /^([a-zA-Z_][\w.->[\]]*)\.push\s*\((.+)\)$/.exec(text);
    if (psh && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      return { templateId: 'push', slots: { stack: psh[1], value: psh[2].trim() } };
    }

    const ins = /^([a-zA-Z_][\w.->[\]]*)\.insert\s*\((.+)\)$/.exec(text);
    if (ins && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
      return { templateId: 'insert', slots: { set: ins[1], value: ins[2].trim() } };
    }
  }

  // Function or method calls
  const c0 = /^([a-zA-Z_][\w.]*)\s*\(\s*\)$/.exec(text);
  if (c0) return { templateId: 'call0', slots: { name: c0[1] } };

  const cm = /^([a-zA-Z_][\w.]*)\s*\((.+)\)$/.exec(text);
  if (cm && matchBalanced(text, text.indexOf('(')) === text.length - 1) {
    return { templateId: 'call', slots: { name: cm[1], args: cm[2].trim() } };
  }

  // 6. Data (C++ inc/dec, compound assignment, typed declarations, plain set)
  if (lang === 'cpp') {
    const pre = /^(\+\+|--)\s*([a-zA-Z_][\w.[\]\->]*)$/.exec(text);
    if (pre) return { templateId: 'incdec', slots: { op: pre[1], target: pre[2] } };

    const post = /^([a-zA-Z_][\w.[\]\->]*)\s*(\+\+|--)$/.exec(text);
    if (post) return { templateId: 'incdec', slots: { op: post[2], target: post[1] } };

    const aop = /^([a-zA-Z_]\w*(?:\[[^\]]+\]|\.[a-zA-Z_]\w*|->[a-zA-Z_]\w*)*)\s*(\+=|-=|\*=|\/=|%=|\^=|&=|\|=)\s*(.+)$/.exec(text);
    if (aop) {
      return { templateId: 'assign-op', slots: { name: aop[1].trim(), op: aop[2], value: aop[3].trim() } };
    }

    const typed = splitCppType(text);
    if (typed) {
      const initEq = /^([a-zA-Z_]\w*(?:\[\d*\])?)\s*=\s*(?!=)(.+)$/.exec(typed.rest);
      if (initEq) {
        return { templateId: 'var', slots: { type: typed.type, name: initEq[1], value: initEq[2].trim() } };
      }
      const initCtor = /^([a-zA-Z_]\w*)\s*\((.+)\)$/.exec(typed.rest);
      if (initCtor && matchBalanced(typed.rest, typed.rest.indexOf('(')) === typed.rest.length - 1) {
        return { templateId: 'decl-init', slots: { type: typed.type, name: initCtor[1], args: initCtor[2].trim() } };
      }
      const bare = /^([a-zA-Z_]\w*)$/.exec(typed.rest);
      if (bare) {
        return { templateId: 'decl', slots: { type: typed.type, name: bare[1] } };
      }
    }
  }

  // Plain assignment: name = value (find first top-level single '=')
  const eqIdx = findAssignmentEq(text);
  if (eqIdx > 0) {
    const lhs = text.slice(0, eqIdx).trim();
    const rhs = text.slice(eqIdx + 1).trim();
    if (LVALUE.test(lhs) && rhs) {
      return { templateId: 'set', slots: { name: lhs, value: rhs } };
    }
  }

  // 7. Generic fixed fallback
  return { templateId: 'do', slots: {}, fixedText: text };
}

function findAssignmentEq(text) {
  let p = 0;
  let b = 0;
  let c = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '(') p++;
    else if (ch === ')') p = Math.max(0, p - 1);
    else if (ch === '[') b++;
    else if (ch === ']') b = Math.max(0, b - 1);
    else if (ch === '{') c++;
    else if (ch === '}') c = Math.max(0, c - 1);
    else if (ch === '=' && p === 0 && b === 0 && c === 0) {
      const prev = text[i - 1] || '';
      const next = text[i + 1] || '';
      if (next !== '=' && !/[!<>=+\-*/%^&|]/.test(prev)) return i;
    }
  }
  return -1;
}

/**
 * Returns structured pieces to display a block in the UI:
 * { type: 'text', value } | { type: 'slot', key, value, placeholder } | { type: 'mirror', value }
 */
export function templateParts(node) {
  const { templateId, lang = 'pseudo', slots = {}, fixedText = '' } = node;
  const s = (key) => ({
    type: 'slot',
    key,
    value: slots[key] ?? '',
    placeholder: SLOT_LABELS[key] || key
  });
  const t = (value) => ({ type: 'text', value });
  const m = (value) => ({ type: 'mirror', value });

  switch (templateId) {
    case 'for':
      if (lang === 'cpp') {
        const v = slots.var || '…';
        const step = slots.dir === '>' || slots.dir === '>=' ? `--${v}` : slots.dir ? `++${v}` : 'step';
        return [
          t('for (int '),
          s('var'),
          t(' = '),
          s('start'),
          t('; '),
          m(v),
          t(' '),
          s('dir'),
          t(' '),
          s('end'),
          t('; '),
          m(step),
          t(')')
        ];
      }
      return [t('for '), s('var'), t(' from '), s('start'), t(' '), s('dir'), t(' '), s('end')];
    case 'for-each':
      if (lang === 'cpp') return [t('for ('), s('item'), t(' : '), s('list'), t(')')];
      return [t('for each '), s('item'), t(' in '), s('list')];
    case 'repeat':
      return [t('repeat '), s('times'), t(' times')];
    case 'while':
      return lang === 'cpp' ? [t('while ('), s('cond'), t(')')] : [t('while '), s('cond')];
    case 'if':
      return lang === 'cpp' ? [t('if ('), s('cond'), t(')')] : [t('if '), s('cond')];
    case 'else-if':
      return lang === 'cpp' ? [t('else if ('), s('cond'), t(')')] : [t('else if '), s('cond')];
    case 'else':
      return [t('else')];
    case 'var':
      return [s('type'), t(' '), s('name'), t(' = '), s('value')];
    case 'decl':
      return [s('type'), t(' '), s('name')];
    case 'decl-init':
      return [s('type'), t(' '), s('name'), t('('), s('args'), t(')')];
    case 'set':
      return [s('name'), t(' = '), s('value')];
    case 'assign-op':
      return [s('name'), t(' '), s('op'), t(' '), s('value')];
    case 'incdec':
      return isPostfix(slots.op) ? [s('target'), s('op')] : [s('op'), s('target')];
    case 'define':
      return lang === 'cpp' ? [s('header')] : [t('procedure '), s('header')];
    case 'swap':
      return lang === 'cpp' ? [t('swap('), s('a'), t(', '), s('b'), t(')')] : [t('swap '), s('a'), t(' and '), s('b')];
    case 'append':
      return lang === 'cpp'
        ? [s('list'), t('.push_back('), s('value'), t(')')]
        : [t('append '), s('value'), t(' to '), s('list')];
    case 'append-val':
      return [t('append '), s('value')];
    case 'push':
      return lang === 'cpp'
        ? [s('stack'), t('.push('), s('value'), t(')')]
        : [t('push '), s('value'), t(' onto '), s('stack')];
    case 'insert':
      return lang === 'cpp'
        ? [s('set'), t('.insert('), s('value'), t(')')]
        : [t('insert '), s('value'), t(' into '), s('set')];
    case 'reverse':
      return lang === 'cpp'
        ? [t('reverse('), s('from'), t(', '), s('to'), t(')')]
        : [t('reverse '), s('target')];
    case 'reverse-range':
      return [t('reverse('), s('list'), t(', '), s('from'), t(', '), s('to'), t(')')];
    case 'sort':
      return lang === 'cpp'
        ? [t('sort('), s('from'), t(', '), s('to'), t(')')]
        : [t('sort '), s('target'), t(' in ascending order')];
    case 'call':
      return [s('name'), t('('), s('args'), t(')')];
    case 'call0':
      return [s('name'), t('()')];
    case 'return-val':
      return [t('return '), s('value')];
    case 'return':
      return [t('return')];
    case 'break':
      return [t('break')];
    case 'continue':
      return [t('continue')];
    case 'do':
    default:
      return [t(fixedText)];
  }
}

/**
 * Renders a parsed block (templateId + slots + lang) back into a code string.
 */
export function renderBlock(node, langOverride) {
  const lang = langOverride || node.lang || 'pseudo';
  const parts = templateParts({ ...node, lang });
  return parts
    .map((p) => {
      if (p.type === 'slot') return node.templateId === 'incdec' && p.key === 'op' ? opLabel(p.value) : p.value;
      return p.value;
    })
    .join('');
}

export function hasEmptyBlank(node) {
  const keys = slotKeysFor(node.templateId, node.lang || 'pseudo');
  return keys.some((k) => !String(node.slots?.[k] ?? '').trim());
}

/**
 * Canonicalizes a line modulo braces, semicolons, trailing colons, spacing,
 * and trivial syntax aliases (e.g. i++ vs ++i, for x = vs for x from).
 */
export function normalizeLine(rawText, lang = 'pseudo') {
  let s = cleanAtomic(rawText, lang).replace(/\s+/g, ' ').trim();
  if (lang === 'pseudo') {
    s = s.replace(/^for\s+(\w+)\s*=\s*/, 'for $1 from ');
    const swFn = /^swap\s*\((.+)\)$/.exec(s);
    if (swFn && matchBalanced(s, s.indexOf('(')) === s.length - 1) {
      const args = splitTopLevel(swFn[1], ',');
      if (args.length === 2) s = `swap ${args[0]} and ${args[1]}`;
    }
    s = s.replace(/^add\s+(.+?)\s+to\s+(.+)$/, 'insert $1 into $2');
    s = s.replace(/^sort\s+(.+?)\s+in\s+ascending\s+order$/, 'sort $1');
    s = s.replace(/^procedure\s+/i, 'procedure ');
  } else {
    // Normalize post-inc/dec in for-loop update and standalone statements
    s = s.replace(
      /^(for\s*\(\s*int\s+\w+\s*=\s*[^;]+;\s*\w+\s*(?:<=|>=|<|>)\s*[^;]+;\s*)(\w+)(\+\+|--)(\s*\))$/,
      '$1$3$2$4'
    );
    s = s.replace(/^([a-zA-Z_][\w.[\]\->]*)\s*(\+\+|--)$/, '$2$1');
  }
  return s.replace(/\s+/g, ' ').trim();
}

function makeNode(rawText, lang, isContainer) {
  const text = cleanAtomic(rawText, lang);
  const parsed = parseLine(text, lang, isContainer);
  const tpl = TEMPLATES[parsed.templateId] || TEMPLATES.do;
  return {
    text,
    kind: tpl.kind,
    container: Boolean(isContainer),
    templateId: parsed.templateId,
    slots: { ...parsed.slots },
    ...(parsed.fixedText !== undefined ? { fixedText: parsed.fixedText } : {}),
    lang,
    children: []
  };
}

/**
 * Splits a non-container statement line into one or more atomic statements or inline containers.
 */
function expandStatement(rawText, lang) {
  const text = cleanAtomic(rawText, lang);
  if (!text) return [];

  // 1. Pseudo inline "if ...: body1 else: body2"
  if (lang === 'pseudo') {
    const ifElse = /^(if\s+.+?:\s+.+?)\s+else:\s+(.+)$/.exec(text);
    if (ifElse) {
      return [...expandStatement(ifElse[1], lang), ...expandStatement(`else: ${ifElse[2]}`, lang)];
    }
    const inlineCtrl = /^(if\s+.+?|else\s+if\s+.+?|else|for\s+.+?|while\s+.+?):\s+(.+)$/.exec(text);
    if (inlineCtrl) {
      const node = makeNode(inlineCtrl[1], lang, true);
      node.children = expandStatement(inlineCtrl[2], lang);
      return [node];
    }
  } else {
    // C++ inline control flow: if (...) body; else if (...) body; else body; for (...) body; while (...) body;
    const ctrl = /^(else\s+if|if|for|while)\s*\(/.exec(text);
    if (ctrl) {
      const openIdx = text.indexOf('(');
      const closeIdx = matchBalanced(text, openIdx);
      if (closeIdx > 0 && closeIdx < text.length - 1) {
        const header = text.slice(0, closeIdx + 1).trim();
        const body = text.slice(closeIdx + 1).trim();
        if (body) {
          const node = makeNode(header, lang, true);
          node.children = expandStatement(body, lang);
          return [node];
        }
      }
    }
    if (/^else\s+/.test(text) && !/^else\s+if\b/.test(text)) {
      const body = text.slice(4).trim();
      if (body) {
        const node = makeNode('else', lang, true);
        node.children = expandStatement(body, lang);
        return [node];
      }
    }
  }

  // 2. Semicolon-separated statements (e.g. "a = 1; b = 2")
  const semiParts = splitTopLevel(text, ';').filter(Boolean);
  if (semiParts.length > 1) {
    return semiParts.flatMap((part) => expandStatement(part, lang));
  }

  // 3. Pseudo "sort X and return Y"
  if (lang === 'pseudo') {
    const sr = /^(sort\s+.+?)\s+and\s+(return\s+.+)$/.exec(text);
    if (sr) return [makeNode(sr[1], lang, false), makeNode(sr[2], lang, false)];
  }

  // 4. Comma-separated declarations (C++) or assignments (pseudo)
  if (lang === 'cpp') {
    const typed = splitCppType(text);
    if (typed) {
      const decls = splitTopLevel(typed.rest, ',').filter(Boolean);
      if (decls.length > 1 && decls.every((d) => /^[a-zA-Z_]\w*(?:\s*=\s*.+)?$/.test(d))) {
        return decls.map((d) => makeNode(`${typed.type} ${d}`, lang, false));
      }
    }
  } else {
    const commaParts = splitTopLevel(text, ',').filter(Boolean);
    if (
      commaParts.length > 1 &&
      commaParts.every((part) => {
        const eq = findAssignmentEq(part);
        return eq > 0 && LVALUE.test(part.slice(0, eq).trim());
      })
    ) {
      return commaParts.map((part) => makeNode(part, lang, false));
    }
  }

  return [makeNode(text, lang, false)];
}

/**
 * Returns the root list of parsed block nodes:
 * { text, kind, container, templateId, slots, fixedText?, lang, children }.
 */
export function buildTree(lines, langArg) {
  const lang = langArg || detectLang(lines);
  const useful = (lines || [])
    .map((raw) => ({ indent: indentOf(raw), text: raw.trim() }))
    .filter((l) => !SKIP.test(l.text));

  const root = [];
  const stack = [{ indent: -1, children: root }];

  useful.forEach((line, i) => {
    const raw = line.text.replace(/^\}\s*/, '');
    const next = useful[i + 1];
    const container = OPENS.test(raw) || Boolean(next && next.indent > line.indent);

    while (stack[stack.length - 1].indent >= line.indent) stack.pop();

    if (container) {
      const node = makeNode(raw, lang, true);
      stack[stack.length - 1].children.push(node);
      stack.push({ indent: line.indent, children: node.children });
    } else {
      const expanded = expandStatement(raw, lang);
      stack[stack.length - 1].children.push(...expanded);
    }
  });

  // A plain data definition such as `struct Node { ... }` is not part of the algorithm.
  const logic = (node) => node.kind === 'loop' || node.kind === 'cond' || node.children.some(logic);
  return root.filter((node) => !(/^struct\b/.test(node.text) && !logic(node)));
}

// ---- Equivalence & grading ----

function splitBoolClauses(expr) {
  const out = [];
  let p = 0;
  let b = 0;
  let start = 0;
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === '(') {
      p++;
      i++;
    } else if (ch === ')') {
      p = Math.max(0, p - 1);
      i++;
    } else if (ch === '[') {
      b++;
      i++;
    } else if (ch === ']') {
      b = Math.max(0, b - 1);
      i++;
    } else if (p === 0 && b === 0) {
      const rest = expr.slice(i);
      const op = /^(&&|\|\||\s+and\s+|\s+or\s+)/.exec(rest);
      if (op) {
        out.push({ expr: expr.slice(start, i).trim(), op: op[1].trim() });
        i += op[1].length;
        start = i;
        continue;
      }
      i++;
    } else {
      i++;
    }
  }
  out.push({ expr: expr.slice(start).trim(), op: '' });
  return out;
}

function findTopLevelEqEq(expr) {
  let p = 0;
  let b = 0;
  for (let i = 0; i < expr.length - 1; i++) {
    const ch = expr[i];
    if (ch === '(') p++;
    else if (ch === ')') p = Math.max(0, p - 1);
    else if (ch === '[') b++;
    else if (ch === ']') b = Math.max(0, b - 1);
    else if (p === 0 && b === 0 && ch === '=' && expr[i + 1] === '=') {
      const prev = expr[i - 1] || '';
      const next = expr[i + 2] || '';
      if (!/[!<>]/.test(prev) && next !== '=') return i;
    }
  }
  return -1;
}

function canonicalizeExpr(val) {
  return String(val ?? '').replace(/\s+/g, ' ').trim();
}

function canonicalizeCondition(expr) {
  const clauses = splitBoolClauses(canonicalizeExpr(expr));
  return clauses
    .map(({ expr: part, op }) => {
      const eq = findTopLevelEqEq(part);
      let canon = part;
      if (eq > 0) {
        const left = canonicalizeExpr(part.slice(0, eq));
        const right = canonicalizeExpr(part.slice(eq + 2));
        canon = left <= right ? `${left} == ${right}` : `${right} == ${left}`;
      }
      return op ? `${canon} ${op}` : canon;
    })
    .join(' ');
}

function canonicalForCompare(node) {
  const lang = node.lang || 'pseudo';
  if (node.templateId === 'swap') {
    const a = canonicalizeExpr(node.slots?.a);
    const b = canonicalizeExpr(node.slots?.b);
    return a <= b ? `swap:${a}|${b}` : `swap:${b}|${a}`;
  }
  if (node.templateId === 'incdec') {
    return `incdec:${opLabel(node.slots?.op)}:${canonicalizeExpr(node.slots?.target)}`;
  }
  if (node.templateId === 'if' || node.templateId === 'else-if' || node.templateId === 'while') {
    return `${node.templateId}:${canonicalizeCondition(node.slots?.cond)}`;
  }
  const rendered = node.templateId ? renderBlock(node, lang) : node.text;
  return normalizeLine(rendered, lang);
}

// Neighbouring constant initializations may be written in any order.
const CONSTANT_RHS =
  /^(?:-?\d+(?:LL)?|true|false|-infinity|null|nullptr|INT_MIN|INT_MAX|LLONG_MIN|\{\}|\[\]|empty\s+[\w\s]+|length\s+of\s+\w+|static_cast<[\w\s]+>\(\w+\.size\(\)\)(?:\s*-\s*1)?|\w+\.size\(\))$/;

function isFree(node) {
  if (node.container) return false;
  if (node.templateId === 'decl' || node.templateId === 'decl-init') return true;
  if (node.templateId === 'var' || node.templateId === 'set') {
    return CONSTANT_RHS.test(canonicalizeExpr(node.slots?.value));
  }
  return false;
}

function compareSlots(wantNode, haveNode) {
  const lang = haveNode.lang || wantNode.lang || 'pseudo';
  const keys = slotKeysFor(haveNode.templateId, lang);
  const marks = {};

  if (haveNode.templateId === 'swap' && wantNode.templateId === 'swap') {
    const ha = canonicalizeExpr(haveNode.slots?.a);
    const hb = canonicalizeExpr(haveNode.slots?.b);
    const wa = canonicalizeExpr(wantNode.slots?.a);
    const wb = canonicalizeExpr(wantNode.slots?.b);

    if (!ha) marks.a = 'empty';
    if (!hb) marks.b = 'empty';
    if (ha && hb) {
      if ((ha === wa && hb === wb) || (ha === wb && hb === wa)) {
        marks.a = 'ok';
        marks.b = 'ok';
      } else if (ha === wa || ha === wb) {
        marks.a = 'ok';
        marks.b = 'wrong';
      } else if (hb === wa || hb === wb) {
        marks.a = 'wrong';
        marks.b = 'ok';
      } else {
        marks.a = 'wrong';
        marks.b = 'wrong';
      }
    } else if (ha) {
      marks.a = ha === wa || ha === wb ? 'ok' : 'wrong';
    } else if (hb) {
      marks.b = hb === wa || hb === wb ? 'ok' : 'wrong';
    }
    return marks;
  }

  for (const k of keys) {
    const hv = canonicalizeExpr(haveNode.slots?.[k]);
    const wv = canonicalizeExpr(wantNode.slots?.[k]);
    if (!hv) {
      marks[k] = 'empty';
    } else if (k === 'cond') {
      marks[k] = canonicalizeCondition(hv) === canonicalizeCondition(wv) ? 'ok' : 'wrong';
    } else if (haveNode.templateId === 'incdec' && k === 'op') {
      marks[k] = opLabel(hv) === opLabel(wv) ? 'ok' : 'wrong';
    } else {
      marks[k] = hv === wv ? 'ok' : 'wrong';
    }
  }
  return marks;
}

function countNodes(list) {
  let n = 0;
  for (const node of list || []) n += 1 + countNodes(node.children);
  return n;
}

/**
 * Compares the built tree with the expected one.
 * Placed nodes need an `id`.
 * Returns { ok: Map(id -> boolean), slotMarks: Map(id -> Record<slot, 'ok'|'wrong'|'empty'>), solved, stats }.
 */
export function grade(expected, placed) {
  const ok = new Map();
  const slotMarks = new Map();
  let solved = true;
  let wrongBlocks = 0;
  let wrongBlanks = 0;
  let emptyBlanks = 0;

  function recordSlots(id, marks) {
    slotMarks.set(id, marks);
    for (const status of Object.values(marks)) {
      if (status === 'empty') emptyBlanks++;
      else if (status === 'wrong') wrongBlanks++;
    }
  }

  function walk(want, have, isRoot) {
    if (want.length !== have.length) solved = false;
    const used = new Set();

    have.forEach((node, i) => {
      const nodeHasEmpty = node.templateId ? hasEmptyBlank(node) : false;
      const nodeCanon = nodeHasEmpty ? null : canonicalForCompare(node);

      const fits = (j) => {
        if (!want[j] || used.has(j) || nodeHasEmpty) return false;
        return canonicalForCompare(want[j]) === nodeCanon;
      };

      let match = -1;
      if (fits(i)) {
        match = i;
      } else if (isRoot && node.container) {
        match = want.findIndex((_, j) => fits(j));
      } else if (isFree(node) && want[i] && isFree(want[i])) {
        let lo = i;
        let hi = i;
        while (want[lo - 1] && isFree(want[lo - 1])) lo--;
        while (want[hi + 1] && isFree(want[hi + 1])) hi++;
        for (let j = lo; j <= hi && match < 0; j++) if (fits(j)) match = j;
      }

      if (match >= 0) {
        ok.set(node.id, true);
        const sm = {};
        for (const k of slotKeysFor(node.templateId, node.lang || 'pseudo')) sm[k] = 'ok';
        slotMarks.set(node.id, sm);
        used.add(match);
        walk(want[match].children, node.children, false);
        return;
      }

      ok.set(node.id, false);
      solved = false;

      // Check if an aligned expected node has the same template so we can give per-blank feedback.
      const aligned = want[i] && !used.has(i) && want[i].templateId === node.templateId ? want[i] : null;
      if (aligned) {
        recordSlots(node.id, compareSlots(aligned, node));
        if (node.container && aligned.container) {
          used.add(i);
          walk(aligned.children, node.children, false);
        }
      } else {
        wrongBlocks++;
        if (node.templateId) {
          // Only mark empty blanks as empty; don't double-count filled slots on a wrong-type block.
          const keys = slotKeysFor(node.templateId, node.lang || 'pseudo');
          const sm = {};
          for (const k of keys) {
            if (!canonicalizeExpr(node.slots?.[k])) {
              sm[k] = 'empty';
              emptyBlanks++;
            }
          }
          if (Object.keys(sm).length) slotMarks.set(node.id, sm);
        }
        // Still inspect nested children for empty blanks if user placed blocks inside a wrong container.
        if (node.children?.length) {
          walk([], node.children, false);
        }
      }
    });
  }

  walk(expected, placed, true);

  const expectedCount = countNodes(expected);
  const placedCount = countNodes(placed);
  const missingBlocks = Math.max(0, expectedCount - placedCount);
  const extraBlocks = Math.max(0, placedCount - expectedCount);

  return {
    ok,
    slotMarks,
    solved,
    stats: { wrongBlocks, wrongBlanks, emptyBlanks, missingBlocks, extraBlocks }
  };
}

// ---- Defined functions & descriptions ----

export function extractDefinedFunctions(expected) {
  const names = new Set();
  const visit = (list) => {
    for (const node of list || []) {
      if (node.templateId === 'define') {
        const h = String(node.slots?.header || '');
        const lam = /^auto\s+([a-zA-Z_]\w*)\s*=/.exec(h);
        if (lam) {
          names.add(lam[1]);
        } else {
          const fn = /([a-zA-Z_]\w*)\s*\(/.exec(h);
          if (fn) names.add(fn[1]);
        }
      }
      visit(node.children);
    }
  };
  visit(expected);
  return names;
}

export function describeBlock(node, definedFns = new Set()) {
  if (!node) return '';
  if (node.templateId === 'call' || node.templateId === 'call0') {
    const fnName = String(node.slots?.name || '').trim();
    if (fnName && definedFns.has(fnName)) {
      return `Runs the ${fnName} function block defined in this program.`;
    }
    if (!fnName && definedFns.size > 0) {
      const list = [...definedFns];
      if (list.length === 1) {
        return `Runs a function block such as ${list[0]} defined in this program.`;
      }
      return `Runs a function block (for example ${list.slice(0, 2).join(' or ')}) defined in this program.`;
    }
    if (fnName.endsWith('.pop')) return 'Removes the top item from the stack.';
    if (fnName.endsWith('.reserve')) return 'Reserves memory ahead of time for the list.';
  }
  if (node.templateId === 'do' && node.fixedText) {
    return `Performs this step: ${node.fixedText}.`;
  }
  return TEMPLATES[node.templateId]?.description || '';
}

// ---- Palette generation ----

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const PLAUSIBLE_EXTRAS = [
  ['for', 'while'],
  ['while', 'for'],
  ['if', 'else'],
  ['else', 'else-if'],
  ['swap', 'reverse'],
  ['set', 'swap'],
  ['return-val', 'break'],
  ['break', 'continue'],
  ['append', 'sort'],
  ['var', 'incdec']
];

const FALLBACK_EXTRAS = ['while', 'else', 'swap', 'break', 'continue', 'return'];

export function buildPalette(expected, lang = 'pseudo') {
  const usedIds = new Set();
  const fixedDos = [];
  const seenDos = new Set();

  const visit = (list) => {
    for (const node of list || []) {
      if (node.templateId === 'do') {
        if (!seenDos.has(node.fixedText)) {
          seenDos.add(node.fixedText);
          fixedDos.push(node.fixedText);
        }
      } else if (node.templateId) {
        usedIds.add(node.templateId);
      }
      visit(node.children);
    }
  };
  visit(expected);

  const definedFns = extractDefinedFunctions(expected);

  // Choose 1 or 2 plausible extra block types valid for this language.
  const extras = [];
  const wantExtras = usedIds.size <= 3 ? 1 : 2;
  const seed = hashStr(JSON.stringify([...usedIds].sort()) + ':' + lang);

  const candidates = [];
  for (const [trigger, extra] of PLAUSIBLE_EXTRAS) {
    if (usedIds.has(trigger) && !usedIds.has(extra) && TEMPLATES[extra]?.langs.includes(lang)) {
      if (!candidates.includes(extra)) candidates.push(extra);
    }
  }
  for (const extra of FALLBACK_EXTRAS) {
    if (!usedIds.has(extra) && TEMPLATES[extra]?.langs.includes(lang) && !candidates.includes(extra)) {
      candidates.push(extra);
    }
  }
  if (candidates.length) {
    const start = seed % candidates.length;
    for (let k = 0; k < candidates.length && extras.length < wantExtras; k++) {
      extras.push(candidates[(start + k) % candidates.length]);
    }
  }

  const paletteIds = new Set([...usedIds, ...extras]);
  const byCat = new Map(CATEGORIES.map((c) => [c, []]));

  for (const tpl of Object.values(TEMPLATES)) {
    if (tpl.id === 'do' || !paletteIds.has(tpl.id)) continue;
    const emptySlots = {};
    for (const k of slotKeysFor(tpl.id, lang)) emptySlots[k] = '';
    const item = {
      key: tpl.id,
      templateId: tpl.id,
      kind: tpl.kind,
      container: tpl.container,
      slots: emptySlots,
      lang
    };
    item.description = describeBlock(item, definedFns);
    byCat.get(tpl.category).push(item);
  }

  for (const text of fixedDos) {
    const item = {
      key: `do:${text}`,
      templateId: 'do',
      kind: 'act',
      container: false,
      slots: {},
      fixedText: text,
      lang
    };
    item.description = describeBlock(item, definedFns);
    byCat.get('Actions').push(item);
  }

  const categories = CATEGORIES.map((name) => ({ name, items: byCat.get(name) })).filter((c) => c.items.length > 0);
  return { categories, definedFns };
}

// ---- Blank chip picker choices ----

function makeExpressionDistractors(values, slotKey, lang) {
  const out = [];
  const push = (v) => {
    const clean = canonicalizeExpr(v);
    if (clean && !out.includes(clean)) out.push(clean);
  };

  for (const raw of values) {
    const v = canonicalizeExpr(raw);
    if (!v) continue;

    if (slotKey === 'cond') {
      if (v.includes('<=')) push(v.replace('<=', '<'));
      else if (v.includes('>=')) push(v.replace('>=', '>'));
      else if (v.includes('<')) push(v.replace('<', '<='));
      else if (v.includes('>')) push(v.replace('>', '>='));
      if (v.includes('<') && !v.includes('<=')) push(v.replace('<', '>'));
      else if (v.includes('>') && !v.includes('>=')) push(v.replace('>', '<'));
      if (v.includes('==')) push(v.replace('==', '!='));
      else if (v.includes('!=')) push(v.replace('!=', '=='));
      continue;
    }

    if (v === '0') push('1');
    else if (v === '1') push('0');
    else if (v === '-1') push('0');
    else if (v === 'true') push('false');
    else if (v === 'false') push('true');

    const mMinus1 = /^([a-zA-Z_]\w*)\s*-\s*1$/.exec(v);
    if (mMinus1) {
      push(mMinus1[1]);
      push(`${mMinus1[1]} - 2`);
    }
    const mMinus2 = /^([a-zA-Z_]\w*)\s*-\s*2$/.exec(v);
    if (mMinus2) {
      push(`${mMinus2[1]} - 1`);
      push(mMinus2[1]);
    }
    const mPlus1 = /^([a-zA-Z_]\w*)\s*\+\s*1$/.exec(v);
    if (mPlus1) {
      push(mPlus1[1]);
      push(`${mPlus1[1]} - 1`);
    }
    if (/^[a-zA-Z_]\w*$/.test(v) && (slotKey === 'end' || slotKey === 'start' || slotKey === 'times')) {
      push(`${v} - 1`);
    }

    // Neighbouring array index: a[j + 1] -> a[j], a[j] -> a[j + 1] or a[i]
    const idxPlus = /^(\w+)\[(\w+)\s*\+\s*1\]$/.exec(v);
    if (idxPlus) {
      push(`${idxPlus[1]}[${idxPlus[2]}]`);
      push(`${idxPlus[1]}[${idxPlus[2]} - 1]`);
    }
    const idxMinus = /^(\w+)\[(\w+)\s*-\s*1\]$/.exec(v);
    if (idxMinus) {
      push(`${idxMinus[1]}[${idxMinus[2]}]`);
      push(`${idxMinus[1]}[${idxMinus[2]} + 1]`);
    }
    const idxSimple = /^(\w+)\[(\w+)\]$/.exec(v);
    if (idxSimple) {
      const [, arr, idx] = idxSimple;
      push(`${arr}[${idx} + 1]`);
      if (idx === 'i') push(`${arr}[j]`);
      else if (idx === 'j') push(`${arr}[i]`);
    }

    // C++ iterator off-by-one
    const iterPlus = /^(\w+\.begin\(\))\s*\+\s*(\w+)$/.exec(v);
    if (iterPlus) push(`${iterPlus[1]} + ${iterPlus[2]} - 1`);

    // Function args off-by-one (e.g. a, low, mid -> a, low, mid - 1)
    if (slotKey === 'args') {
      if (/\bmid\b/.test(v) && !/\bmid\s*\+\s*1\b/.test(v)) push(v.replace(/\bmid\b/, 'mid - 1'));
      if (/\bp\s*-\s*1\b/.test(v)) push(v.replace(/\bp\s*-\s*1\b/, 'p'));
      if (/\bn\s*-\s*1\b/.test(v)) push(v.replace(/\bn\s*-\s*1\b/, 'n'));
    }
  }

  if (slotKey === 'var') {
    for (const v of ['i', 'j', 'k']) push(v);
  }
  if (slotKey === 'type' && lang === 'cpp') {
    for (const ty of ['int', 'long long', 'bool', 'vector<int>']) push(ty);
  }

  return out;
}

/**
 * Returns deterministic chip choices for a blank (all values used in the problem
 * for this slot role, plus a few sensible wrong ones).
 */
export function getSlotChoices(expected, templateId, slotKey, lang = 'pseudo') {
  if (templateId === 'for' && slotKey === 'dir') {
    return lang === 'cpp' ? ['<', '<=', '>=', '>'] : ['to', 'down to'];
  }
  if (templateId === 'incdec' && slotKey === 'op') {
    return ['++', '--', 'post++', 'post--'];
  }

  const usedExact = [];
  const usedRelated = [];
  const addUnique = (arr, val) => {
    const c = canonicalizeExpr(val);
    if (c && !arr.includes(c)) arr.push(c);
  };

  const definedFns = extractDefinedFunctions(expected);

  const visit = (list) => {
    for (const node of list || []) {
      const s = node.slots || {};
      if (node.templateId === templateId) {
        if (templateId === 'swap' && (slotKey === 'a' || slotKey === 'b')) {
          addUnique(usedExact, s.a);
          addUnique(usedExact, s.b);
        } else if (s[slotKey] !== undefined) {
          addUnique(usedExact, s[slotKey]);
        }
      }

      // Share related pools across similar templates so pickers always have real choices.
      if (slotKey === 'cond' && (node.templateId === 'if' || node.templateId === 'else-if' || node.templateId === 'while')) {
        addUnique(usedRelated, s.cond);
      }
      if ((slotKey === 'name' || slotKey === 'target') && (node.templateId === 'set' || node.templateId === 'var' || node.templateId === 'assign-op' || node.templateId === 'incdec' || node.templateId === 'decl')) {
        if (s.name) addUnique(usedRelated, s.name);
        if (s.target) addUnique(usedRelated, s.target);
      }
      if (slotKey === 'value' && (node.templateId === 'set' || node.templateId === 'var' || node.templateId === 'assign-op' || node.templateId === 'append' || node.templateId === 'append-val' || node.templateId === 'push' || node.templateId === 'insert' || node.templateId === 'return-val')) {
        if (s.value) addUnique(usedRelated, s.value);
      }
      if ((slotKey === 'list' || slotKey === 'stack' || slotKey === 'set') && (s.list || s.stack || s.set || node.templateId === 'decl' || node.templateId === 'decl-init')) {
        if (s.list) addUnique(usedRelated, s.list);
        if (s.stack) addUnique(usedRelated, s.stack);
        if (s.set) addUnique(usedRelated, s.set);
        if (node.templateId === 'decl' || node.templateId === 'decl-init') addUnique(usedRelated, s.name);
      }
      if (slotKey === 'type' && s.type) {
        addUnique(usedRelated, s.type);
      }
      if (slotKey === 'var' && node.templateId === 'for' && s.var) {
        addUnique(usedRelated, s.var);
      }
      if (slotKey === 'name' && (templateId === 'call' || templateId === 'call0')) {
        for (const fn of definedFns) addUnique(usedRelated, fn);
      }
      if ((slotKey === 'from' || slotKey === 'to') && (node.templateId === 'reverse' || node.templateId === 'reverse-range' || node.templateId === 'sort')) {
        if (s.from) addUnique(usedRelated, s.from);
        if (s.to) addUnique(usedRelated, s.to);
      }

      visit(node.children);
    }
  };
  visit(expected);

  if (templateId === 'assign-op' && slotKey === 'op') {
    for (const op of ['+=', '-=', '*=', '%=', '^=']) {
      if (usedExact.length + usedRelated.length < 4) addUnique(usedRelated, op);
    }
  }

  // Fallback pools when a distractor block type is dragged from the palette
  // and the problem has no matching slot values of that exact kind.
  if (usedExact.length === 0 && usedRelated.length === 0) {
    const collectAny = (list) => {
      for (const node of list || []) {
        const s = node.slots || {};
        if (slotKey === 'a' || slotKey === 'b') {
          if (s.name) addUnique(usedRelated, s.name);
          if (s.value && !/\s/.test(s.value)) addUnique(usedRelated, s.value);
        } else if (slotKey === 'target' || slotKey === 'list') {
          if (s.list) addUnique(usedRelated, s.list);
          if (s.target) addUnique(usedRelated, s.target);
          if (s.name) addUnique(usedRelated, s.name);
        } else if (slotKey === 'from' || slotKey === 'to') {
          if (lang === 'cpp') {
            addUnique(usedRelated, 'nums.begin()');
            addUnique(usedRelated, 'nums.end()');
          } else {
            addUnique(usedRelated, '0');
            addUnique(usedRelated, 'n - 1');
          }
        } else if (slotKey === 'start') {
          addUnique(usedRelated, '0');
          addUnique(usedRelated, '1');
        } else if (slotKey === 'end') {
          addUnique(usedRelated, 'n - 1');
          addUnique(usedRelated, 'n');
        } else if (slotKey === 'cond') {
          addUnique(usedRelated, 'i < n');
          addUnique(usedRelated, 'n > 0');
        }
        collectAny(node.children);
      }
    };
    collectAny(expected);
  }

  // Always include every exact value needed for this slot.
  const choices = [...usedExact];

  // Add related values used elsewhere in the same problem (up to 4 extra).
  let added = 0;
  for (const r of usedRelated) {
    if (!choices.includes(r) && added < 4) {
      choices.push(r);
      added++;
    }
  }

  // Add 1 to 3 sensible generated distractors (skip for define headers).
  if (templateId !== 'define') {
    const distractors = makeExpressionDistractors(usedExact.length ? usedExact : usedRelated, slotKey, lang);
    const maxDistractors = choices.length <= 2 ? 3 : 2;
    let dCount = 0;
    for (const d of distractors) {
      if (!choices.includes(d) && dCount < maxDistractors) {
        choices.push(d);
        dCount++;
      }
    }
  }

  // Deterministic order so the right answer is not always first, yet never flickers.
  const salt = `${templateId}:${slotKey}:${lang}`;
  return choices.sort((a, b) => hashStr(salt + ':' + a) - hashStr(salt + ':' + b));
}

// ---- Verification helper ----

/**
 * Checks that every node in `buildTree(lines, lang)` round-trips through
 * `parseLine` and `renderBlock`, and that every slot value appears in `getSlotChoices`.
 * Returns { tree, totalNodes, fallbackCount, failures }.
 */
export function verifyLines(lines, langArg) {
  const lang = langArg || detectLang(lines);
  const tree = buildTree(lines, lang);
  const failures = [];
  let totalNodes = 0;
  let fallbackCount = 0;

  const walk = (list) => {
    for (const node of list) {
      totalNodes++;
      if (node.templateId === 'do') fallbackCount++;

      const rendered = renderBlock(node, lang);
      const normOriginal = normalizeLine(node.text, lang);
      const normRendered = normalizeLine(rendered, lang);
      if (normOriginal !== normRendered) {
        failures.push(`round-trip mismatch: "${node.text}" -> "${rendered}" ("${normOriginal}" vs "${normRendered}")`);
      }

      const reparsed = parseLine(rendered, lang, node.container);
      const rerendered = renderBlock({ ...reparsed, lang }, lang);
      if (normalizeLine(rerendered, lang) !== normRendered) {
        failures.push(`re-parse mismatch: "${rendered}" -> "${rerendered}"`);
      }

      if (hasEmptyBlank(node)) {
        failures.push(`expected node has empty blank: "${node.text}" (${node.templateId})`);
      }

      for (const k of slotKeysFor(node.templateId, lang)) {
        const choices = getSlotChoices(tree, node.templateId, k, lang);
        const want = canonicalizeExpr(node.slots[k]);
        if (!choices.includes(want)) {
          failures.push(`slot choice missing for ${node.templateId}.${k}: "${want}"`);
        }
      }

      walk(node.children);
    }
  };

  walk(tree);
  return { tree, totalNodes, fallbackCount, failures };
}
