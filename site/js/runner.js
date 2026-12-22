// Runs a learner's block program (Plain steps or the C++ subset the lessons use)
// on test inputs and compares the result with the lesson's own `expected(input)`.
// No DOM. Checked by tools/run-check.mjs, which runs every stored solution.
//
// Outcomes of runProgram():
//   { status: 'pass' }                          every test matched
//   { status: 'fail', message, node?, test }    wrong answer, a runtime error, or a compile error
//   { status: 'unsupported', reason }           this lesson cannot be run here; use the shape check

import { renderBlock, slotKeysFor } from './blocks-core.js';

const STEP_LIMIT = 250000;
const DEPTH_LIMIT = 400;
const TIME_LIMIT_MS = 1000; // a few slow steps can also freeze the page

export class Unsupported extends Error {}
export class BindError extends Error {}
export class RunError extends Error {
  constructor(message, node, kind = 'runtime') {
    super(message);
    this.node = node || null;
    this.kind = kind;
  }
}

// ---------------------------------------------------------------- values

class SetV {
  constructor(sorted) {
    this.sorted = sorted;
    this.m = new Map();
  }
  has(v) {
    return this.m.has(keyOf(v));
  }
  add(v) {
    this.m.set(keyOf(v), v);
  }
  items() {
    const out = [...this.m.values()];
    return this.sorted ? out.sort(cmp) : out;
  }
  get size() {
    return this.m.size;
  }
}

class MapV {
  constructor(sorted) {
    this.sorted = sorted;
    this.m = new Map();
  }
  entries() {
    const out = [...this.m.values()];
    return this.sorted ? out.sort((a, b) => cmp(a[0], b[0])) : out;
  }
  get size() {
    return this.m.size;
  }
}

class StackV {
  constructor() {
    this.a = [];
  }
}

const END = { end: true };

class Iter {
  constructor(arr, i) {
    this.arr = arr;
    this.i = i;
  }
}

function keyOf(v) {
  return typeof v === 'object' ? JSON.stringify(v) : `${typeof v}:${v}`;
}

function cmp(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const c = cmp(a[i], b[i]);
      if (c) return c;
    }
    return a.length - b.length;
  }
  return a < b ? -1 : a > b ? 1 : 0;
}

function clone(v) {
  if (Array.isArray(v)) return v.map(clone);
  if (v instanceof SetV) {
    const s = new SetV(v.sorted);
    for (const [k, x] of v.m) s.m.set(k, clone(x));
    return s;
  }
  if (v instanceof MapV) {
    const s = new MapV(v.sorted);
    for (const [k, x] of v.m) s.m.set(k, [clone(x[0]), clone(x[1])]);
    return s;
  }
  if (v instanceof StackV) {
    const s = new StackV();
    s.a = v.a.map(clone);
    return s;
  }
  return v;
}

function show(v) {
  if (Array.isArray(v)) return `[${v.map(show).join(', ')}]`;
  if (v instanceof SetV) return `{${v.items().map(show).join(', ')}}`;
  if (v instanceof MapV) return `{${v.entries().map(([k, x]) => `${show(k)}: ${show(x)}`).join(', ')}}`;
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.entries(v).map(([k, x]) => `${k} = ${show(x)}`).join(', ');
  }
  if (v === undefined) return 'nothing';
  if (v === null) return 'null';
  if (typeof v === 'number' && !Number.isFinite(v)) return v > 0 ? 'infinity' : '-infinity';
  return String(v);
}

function norm(v) {
  if (v instanceof SetV) return v.items().map(norm);
  if (v instanceof StackV) return v.a.map(norm);
  if (Array.isArray(v)) return v.map(norm);
  if (typeof v === 'boolean') return v ? 1 : 0;
  return v;
}

function sameValue(got, want) {
  const a = norm(got);
  const b = norm(want);
  if (JSON.stringify(a) === JSON.stringify(b)) return true;
  // sets of triplets, pairs and the like have no fixed order
  if (Array.isArray(a) && Array.isArray(b) && a.length && Array.isArray(a[0]) && Array.isArray(b[0])) {
    const sortDeep = (x) => x.map((r) => (Array.isArray(r) ? r.slice().sort(cmp) : r)).sort(cmp);
    return JSON.stringify(sortDeep(a)) === JSON.stringify(sortDeep(b));
  }
  return false;
}

// ---------------------------------------------------------------- lexer

const TOKEN =
  /\s*(?:(\d+\.\d+|\d+)(?:LL|ll|UL|ul|L|l|U|u)*|([A-Za-z_][A-Za-z_0-9]*(?:::[A-Za-z_]\w*)*)|(<<=|>>=|\+\+|--|->|<=|>=|==|!=|&&|\|\||<<|>>|\+=|-=|\*=|\/=|%=|\^=|&=|\|=|[-+*\/%&|^~!<>=?:,.()\[\]{}]))/y;

function lex(src) {
  const toks = [];
  TOKEN.lastIndex = 0;
  let pos = 0;
  while (pos < src.length) {
    if (/^\s*$/.test(src.slice(pos))) break;
    TOKEN.lastIndex = pos;
    const m = TOKEN.exec(src);
    if (!m) {
      const bad = src.slice(pos).trim()[0];
      throw new RunError(`I do not understand "${bad}" in \`${src}\`.`, null, 'compile');
    }
    pos = TOKEN.lastIndex;
    if (m[1] !== undefined) toks.push({ t: 'num', v: Number(m[1]), float: m[1].includes('.') });
    else if (m[2] !== undefined) toks.push({ t: 'id', v: m[2].replace(/^std::/, '') });
    else toks.push({ t: 'op', v: m[3] });
  }
  return toks;
}

// ---------------------------------------------------------------- parser

const TYPE_WORDS = new Set([
  'int', 'long', 'short', 'unsigned', 'double', 'float', 'bool', 'char', 'size_t', 'auto', 'string', 'const'
]);
const CONTAINERS = new Set([
  'vector', 'set', 'unordered_set', 'map', 'unordered_map', 'stack', 'queue', 'pair', 'multiset', 'deque', 'array'
]);

// Pseudocode is plain English around ordinary expressions; rewrite it into the C++ shape first.
function pseudoToCode(src) {
  let s = src.trim();
  if (/^empty\s+set\b/.test(s)) return '__set()';
  if (/^empty\s+(list|array)\b/.test(s)) return '__list()';
  if (/^empty\s+(map|dictionary)\b/.test(s)) return '__map()';
  let m = /^array of size (.+?) filled with (.+)$/.exec(s);
  if (m) return `__fill(${pseudoToCode(m[1])}, ${pseudoToCode(m[2])})`;
  m = /^(.+?)\s+if\s+(.+?)\s+else\s+(.+)$/.exec(s);
  if (m) return `((${pseudoToCode(m[2])}) ? (${pseudoToCode(m[1])}) : (${pseudoToCode(m[3])}))`;
  s = s
    .replace(/\blength of ([A-Za-z_]\w*(?:\[[^\]]*\])*)/g, '$1.size()')
    .replace(/\b([A-Za-z_]\w*) is not empty\b/g, '!$1.empty()')
    .replace(/\b([A-Za-z_]\w*) is empty\b/g, '$1.empty()')
    .replace(/(.+?)\s+is not in\s+([A-Za-z_]\w*)/g, '!$2.count($1)')
    .replace(/(.+?)\s+is in\s+([A-Za-z_]\w*)/g, '$2.count($1)')
    .replace(/\bXOR\b/g, '^')
    .replace(/\band\b/g, '&&')
    .replace(/\bor\b/g, '||')
    .replace(/\bnot\s+/g, '!')
    .replace(/\bnull\b/g, 'nullptr')
    .replace(/-\s*infinity\b/g, '-__inf')
    .replace(/\binfinity\b/g, '__inf')
    .replace(/\blength\(/g, 'len(');
  return s;
}

const astCache = new Map();

function parseExpr(text, lang) {
  const key = `${lang}\u0000${text}`;
  if (astCache.has(key)) return astCache.get(key);
  const src = lang === 'pseudo' ? pseudoToCode(text) : text;
  const toks = lex(src);
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v) => toks[i] && toks[i].t === 'op' && toks[i].v === v;
  const fail = (what) => {
    throw new RunError(`I could not read \`${text.trim()}\`: ${what}.`, null, 'compile');
  };
  const eat = (v) => {
    if (!isOp(v)) fail(`expected "${v}"${toks[i] ? ` but found "${toks[i].v}"` : ' at the end'}`);
    i++;
  };

  function skipTypeArgs() {
    // at '<' : skip balanced angle brackets (>> closes two)
    let depth = 0;
    do {
      const t = toks[i++];
      if (!t) fail('unfinished type');
      if (t.t === 'op' && t.v === '<') depth++;
      else if (t.t === 'op' && t.v === '>') depth--;
      else if (t.t === 'op' && t.v === '>>') depth -= 2;
    } while (depth > 0);
  }

  function parseAssign() {
    const left = parseTernary();
    const t = peek();
    if (t && t.t === 'op' && /^(=|\+=|-=|\*=|\/=|%=|\^=|&=|\|=)$/.test(t.v)) {
      i++;
      const right = parseAssign();
      if (!['id', 'index', 'member'].includes(left.k)) fail('the left side of = must be a variable or a list slot');
      return { k: 'assign', op: t.v, left, right };
    }
    return left;
  }

  function parseTernary() {
    const c = parseBin(0);
    if (isOp('?')) {
      i++;
      const a = parseAssign();
      eat(':');
      const b = parseAssign();
      return { k: 'cond', c, a, b };
    }
    return c;
  }

  const LEVELS = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '<=', '>', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];

  function parseBin(level) {
    if (level >= LEVELS.length) return parseUnary();
    let left = parseBin(level + 1);
    while (toks[i] && toks[i].t === 'op' && LEVELS[level].includes(toks[i].v)) {
      const op = toks[i++].v;
      const right = parseBin(level + 1);
      left = { k: 'bin', op, left, right };
    }
    return left;
  }

  function parseUnary() {
    const t = peek();
    if (t && t.t === 'op') {
      if (t.v === '-' || t.v === '+' || t.v === '!' || t.v === '~') {
        i++;
        return { k: 'un', op: t.v, e: parseUnary() };
      }
      if (t.v === '++' || t.v === '--') {
        i++;
        const e = parseUnary();
        return { k: 'incdec', op: t.v, prefix: true, e };
      }
      // C-style cast: (int) x
      if (t.v === '(' && toks[i + 1] && toks[i + 1].t === 'id' && TYPE_WORDS.has(toks[i + 1].v)) {
        let j = i + 1;
        while (toks[j] && toks[j].t === 'id' && TYPE_WORDS.has(toks[j].v)) j++;
        if (toks[j] && toks[j].t === 'op' && toks[j].v === ')') {
          const type = toks.slice(i + 1, j).map((x) => x.v).join(' ');
          i = j + 1;
          return { k: 'cast', type, e: parseUnary() };
        }
      }
    }
    return parsePostfix(parsePrimary());
  }

  function parseArgs() {
    const args = [];
    if (!isOp(')')) {
      do {
        args.push(parseAssign());
        if (isOp(',')) i++;
        else break;
      } while (true);
    }
    eat(')');
    return args;
  }

  function parsePostfix(e) {
    for (;;) {
      if (isOp('[')) {
        i++;
        const idx = parseAssign();
        eat(']');
        e = { k: 'index', e, idx };
      } else if (isOp('.') || isOp('->')) {
        i++;
        const name = toks[i++];
        if (!name || name.t !== 'id') fail('expected a name after "."');
        if (isOp('(')) {
          i++;
          e = { k: 'method', e, name: name.v, args: parseArgs() };
        } else {
          e = { k: 'member', e, name: name.v };
        }
      } else if (isOp('++') || isOp('--')) {
        const op = toks[i++].v;
        e = { k: 'incdec', op, prefix: false, e };
      } else if (isOp('(') && e.k === 'id') {
        i++;
        e = { k: 'call', name: e.name, args: parseArgs() };
      } else {
        return e;
      }
    }
  }

  function parsePrimary() {
    const t = toks[i];
    if (!t) fail('the expression ends too soon');
    if (t.t === 'num') {
      i++;
      return { k: 'num', v: t.v, float: t.float };
    }
    if (t.t === 'op') {
      if (t.v === '(') {
        i++;
        const e = parseAssign();
        eat(')');
        return e;
      }
      if (t.v === '{') {
        i++;
        const items = [];
        if (!isOp('}')) {
          do {
            items.push(parseAssign());
            if (isOp(',')) i++;
            else break;
          } while (true);
        }
        eat('}');
        return { k: 'list', items };
      }
      if (t.v === '[') {
        i++;
        const items = [];
        if (!isOp(']')) {
          do {
            items.push(parseAssign());
            if (isOp(',')) i++;
            else break;
          } while (true);
        }
        eat(']');
        return { k: 'list', items };
      }
      fail(`unexpected "${t.v}"`);
    }
    // identifier
    i++;
    const name = t.v;
    if (name === 'true' || name === 'false') return { k: 'bool', v: name === 'true' };
    if (name === 'nullptr' || name === 'NULL') return { k: 'null' };
    if (name === 'static_cast') {
      eat('<');
      const type = [];
      while (toks[i] && !isOp('>')) type.push(toks[i++].v);
      eat('>');
      eat('(');
      const e = parseAssign();
      eat(')');
      return { k: 'cast', type: type.join(' '), e };
    }
    if (CONTAINERS.has(name) && isOp('<')) {
      skipTypeArgs();
      let args = [];
      if (isOp('(')) {
        i++;
        args = parseArgs();
      } else if (isOp('{')) {
        i++;
        const items = [];
        if (!isOp('}')) {
          do {
            items.push(parseAssign());
            if (isOp(',')) i++;
            else break;
          } while (true);
        }
        eat('}');
        return { k: 'list', items };
      }
      return { k: 'make', type: name, args };
    }
    if (TYPE_WORDS.has(name) && isOp('(')) {
      i++;
      const args = parseArgs();
      return { k: 'cast', type: name, e: args[0] };
    }
    return { k: 'id', name };
  }

  const ast = parseAssign();
  if (i < toks.length) fail(`unexpected "${toks[i].v}"`);
  astCache.set(key, ast);
  return ast;
}

// ---------------------------------------------------------------- interpreter

class Scope {
  constructor(parent, fn = false) {
    this.vars = new Map();
    this.parent = parent;
    this.fn = fn || !parent;
  }
  find(name) {
    for (let s = this; s; s = s.parent) if (s.vars.has(name)) return s;
    return null;
  }
  fnScope() {
    let s = this;
    while (!s.fn) s = s.parent;
    return s;
  }
}

const CONSTS = {
  INT_MAX: 2147483647,
  INT_MIN: -2147483648,
  LLONG_MAX: Number.MAX_SAFE_INTEGER,
  LLONG_MIN: -Number.MAX_SAFE_INTEGER,
  __inf: Infinity
};

function parseHeader(text, lang) {
  // "vector<int> f(const vector<int>& nums, int target)"  or  "f(a, low, high)"
  const m = /([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/.exec(text.replace(/^procedure\s+/, ''));
  if (!m) throw new Unsupported(`cannot read function header "${text}"`);
  const params = m[2]
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const nm = /([A-Za-z_]\w*)\s*$/.exec(p);
      return { name: nm[1], type: p.replace(/\s*[A-Za-z_]\w*\s*$/, ''), byRef: lang === 'pseudo' || /&/.test(p) || /\*/.test(p) };
    });
  return { name: m[1], params };
}

// The tests are tiny, so a huge list is a slip, and building it would freeze the page
function listSize(n) {
  if (!(n <= 10000)) throw new RunError(`it asked for a list of ${show(n)} items, which is far too many.`, null);
  if (n < 0) throw new RunError(`it asked for a list of ${n} items.`, null);
  return n;
}

function collectCalls(nodes, out) {
  for (const n of nodes) {
    if ((n.templateId === 'call' || n.templateId === 'call0') && n.slots?.name) out.add(String(n.slots.name).split('.')[0]);
    for (const v of Object.values(n.slots || {})) {
      for (const m of String(v).matchAll(/([A-Za-z_]\w*)\s*\(/g)) out.add(m[1]);
    }
    collectCalls(n.children || [], out);
  }
}

class Interp {
  constructor(tree, lang) {
    this.lang = lang;
    this.steps = 0;
    this.depth = 0;
    this.deadline = performance.now() + TIME_LIMIT_MS;
    this.fns = new Map();
    this.out = [];
    this.top = [];
    for (const n of tree) {
      if (n.templateId === 'define') {
        const h = parseHeader(n.slots.header || '', lang);
        this.fns.set(h.name, { ...h, node: n });
      } else {
        this.top.push(n);
      }
    }
  }

  entry() {
    if (!this.fns.size) return null;
    const called = new Set();
    for (const [name, f] of this.fns) {
      const set = new Set();
      collectCalls(f.node.children, set);
      for (const c of set) if (c !== name) called.add(c);
    }
    for (const [name, f] of this.fns) if (!called.has(name)) return f;
    return [...this.fns.values()][0];
  }

  tick(node) {
    if (++this.steps > STEP_LIMIT || (this.steps % 64 === 0 && performance.now() > this.deadline)) {
      throw new RunError(
        'it kept running and never stopped. Check that the counter changes inside the loop and that the loop condition can become false.',
        node
      );
    }
  }

  // --- expressions
  ev(text, scope, node) {
    try {
      const ast = parseExpr(String(text ?? ''), this.lang);
      return this.eval(ast, scope);
    } catch (e) {
      if (e instanceof RunError && !e.node) e.node = node;
      throw e;
    }
  }

  lookup(name, scope) {
    const s = scope.find(name);
    if (s) return s.vars.get(name);
    if (Object.hasOwn(CONSTS, name)) return CONSTS[name];
    throw new RunError(`\`${name}\` has not been created yet. Make it first with a block, or check the spelling.`, null);
  }

  index(base, idx, forWrite = false) {
    if (base instanceof MapV) {
      const k = keyOf(idx);
      if (!base.m.has(k)) base.m.set(k, [idx, 0]);
      return base.m.get(k);
    }
    if (!Array.isArray(base)) throw new RunError('only a list can be indexed with [ ].', null);
    if (typeof idx === 'boolean') idx = +idx;
    if (typeof idx !== 'number' || !Number.isInteger(idx)) throw new RunError(`list position ${show(idx)} is not a whole number.`, null);
    if (idx < 0 || idx >= base.length) {
      throw new RunError(
        `position ${idx} is outside the list. It has ${base.length} item${base.length === 1 ? '' : 's'}, so valid positions are ${base.length ? `0 to ${base.length - 1}` : 'none'}.`,
        null
      );
    }
    return idx;
  }

  assignTo(target, value, scope) {
    if (target.k === 'id') {
      let s = scope.find(target.name);
      if (!s) {
        if (this.lang === 'cpp') throw new RunError(`\`${target.name}\` was never declared, so it cannot be changed.`, null);
        s = scope.fnScope();
      }
      const old = s.vars.get(target.name);
      if (this.lang === 'cpp' && Array.isArray(old) && Array.isArray(value) && old !== value) {
        // a C++ vector is copied into the same object, so a reference parameter sees the change
        old.length = 0;
        old.push(...value);
        return old;
      }
      // a C++ bool only ever holds true or false
      if (this.lang === 'cpp' && typeof old === 'boolean' && typeof value === 'number') value = value !== 0;
      s.vars.set(target.name, value);
      return value;
    }
    if (target.k === 'member') {
      const o = this.eval(target.e, scope);
      if (!o || typeof o !== 'object') throw new RunError(`it used \`${target.name}\` on a null pointer.`, null);
      o[target.name] = value;
      return value;
    }
    if (target.k === 'index') {
      const base = this.eval(target.e, scope);
      const idx = this.eval(target.idx, scope);
      const pos = this.index(base, idx, true);
      if (base instanceof MapV) base.m.get(keyOf(idx))[1] = value;
      else base[pos] = value;
      return value;
    }
    throw new RunError('cannot assign here.', null);
  }

  readTarget(target, scope) {
    if (target.k === 'id') return this.lookup(target.name, scope);
    if (target.k === 'member') return this.eval(target, scope);
    const base = this.eval(target.e, scope);
    const idx = this.eval(target.idx, scope);
    const pos = this.index(base, idx);
    return base instanceof MapV ? base.m.get(keyOf(idx))[1] : base[pos];
  }

  arith(op, a, b) {
    if (typeof a === 'boolean') a = +a;
    if (typeof b === 'boolean') b = +b;
    for (const v of [a, b]) {
      if (typeof v !== 'number') throw new RunError(`\`${op}\` needs two numbers, but one side is ${Array.isArray(v) ? 'a list' : v === undefined ? 'empty' : 'not a number'}.`, null);
    }
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/':
        if (b === 0) throw new RunError('it divides by zero.', null);
        return Number.isInteger(a) && Number.isInteger(b) ? Math.trunc(a / b) : a / b;
      case '%':
        if (b === 0) throw new RunError('it takes a remainder with 0 (a division by zero).', null);
        return a % b;
      case '&': return a & b;
      case '|': return a | b;
      case '^': return a ^ b;
      case '<<': return a << b;
      case '>>': return a >> b;
      default: throw new Unsupported(`operator ${op}`);
    }
  }

  eval(n, scope) {
    switch (n.k) {
      case 'num': return n.v;
      case 'bool': return n.v;
      case 'null': return null;
      case 'id': return this.lookup(n.name, scope);
      case 'list': return n.items.map((x) => this.eval(x, scope));
      case 'cast': {
        const v = this.eval(n.e, scope);
        if (/double|float/.test(n.type)) return +v;
        if (/bool/.test(n.type)) return Boolean(v);
        return typeof v === 'number' ? Math.trunc(v) : v;
      }
      case 'cond': return this.truthy(this.eval(n.c, scope)) ? this.eval(n.a, scope) : this.eval(n.b, scope);
      case 'un': {
        const v = this.eval(n.e, scope);
        if (n.op === '!') return !this.truthy(v);
        if (n.op === '-') return -v;
        if (n.op === '~') return ~v;
        return +v;
      }
      case 'bin': {
        if (n.op === '&&') return this.truthy(this.eval(n.left, scope)) && this.truthy(this.eval(n.right, scope));
        if (n.op === '||') return this.truthy(this.eval(n.left, scope)) || this.truthy(this.eval(n.right, scope));
        const a = this.eval(n.left, scope);
        const b = this.eval(n.right, scope);
        if (a instanceof Iter && (n.op === '+' || n.op === '-') && typeof b === 'number') {
          return new Iter(a.arr, a.i + (n.op === '+' ? b : -b));
        }
        switch (n.op) {
          case '==': return this.same(a, b);
          case '!=': return !this.same(a, b);
          case '<': return this.rel(a, b) < 0;
          case '<=': return this.rel(a, b) <= 0;
          case '>': return this.rel(a, b) > 0;
          case '>=': return this.rel(a, b) >= 0;
          default: return this.arith(n.op, a, b);
        }
      }
      case 'assign': {
        let v = this.eval(n.right, scope);
        if (this.lang === 'cpp' && Array.isArray(v)) v = clone(v);
        if (n.op !== '=') v = this.arith(n.op.slice(0, -1), this.readTarget(n.left, scope), v);
        return this.assignTo(n.left, v, scope);
      }
      case 'incdec': {
        const old = this.readTarget(n.e, scope);
        const nv = n.op === '++' ? old + 1 : old - 1;
        this.assignTo(n.e, nv, scope);
        return n.prefix ? nv : old;
      }
      case 'index': {
        const base = this.eval(n.e, scope);
        const idx = this.eval(n.idx, scope);
        const pos = this.index(base, idx);
        return base instanceof MapV ? base.m.get(keyOf(idx))[1] : base[pos];
      }
      case 'member': {
        const o = this.eval(n.e, scope);
        if (Array.isArray(o) && (n.name === 'first' || n.name === 'second')) return o[n.name === 'first' ? 0 : 1];
        if (o === null || o === undefined) throw new RunError(`it read \`${n.name}\` from a null pointer (nullptr). Check for nullptr before using the node.`, null);
        if (typeof o === 'object' && n.name in o) return o[n.name];
        throw new Unsupported(`member ${n.name}`);
      }
      case 'method': return this.method(n, scope);
      case 'call': return this.call(n, scope);
      case 'make': return this.make(n, scope);
      default: throw new Unsupported(`expression ${n.k}`);
    }
  }

  truthy(v) {
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  }

  same(a, b) {
    if (typeof a === 'boolean') a = +a;
    if (typeof b === 'boolean') b = +b;
    if (a === null || b === null) return a === b;
    if (typeof a === 'object' || typeof b === 'object') return JSON.stringify(a) === JSON.stringify(b);
    return a === b;
  }

  rel(a, b) {
    if (typeof a === 'boolean') a = +a;
    if (typeof b === 'boolean') b = +b;
    return a < b ? -1 : a > b ? 1 : 0;
  }

  make(n, scope) {
    const args = n.args.map((x) => this.eval(x, scope));
    switch (n.type) {
      case 'vector':
      case 'deque':
      case 'array': {
        if (args.length === 0) return [];
        if (args[0] instanceof Iter) return args[0].arr.slice(args[0].i, args[1].i).map(clone);
        if (Array.isArray(args[0])) return clone(args[0]);
        const fill = args.length > 1 ? args[1] : 0;
        return Array.from({ length: listSize(args[0]) }, () => clone(fill));
      }
      case 'set':
      case 'unordered_set':
      case 'multiset': {
        const s = new SetV(n.type !== 'unordered_set');
        if (args[0] instanceof Iter) for (const v of args[0].arr.slice(args[0].i, args[1].i)) s.add(v);
        return s;
      }
      case 'map': return new MapV(true);
      case 'unordered_map': return new MapV(false);
      case 'stack': return new StackV();
      case 'pair': return args;
      default: throw new Unsupported(`type ${n.type}`);
    }
  }

  method(n, scope) {
    const o = this.eval(n.e, scope);
    const a = n.args.map((x) => this.eval(x, scope));
    const name = n.name;
    if (Array.isArray(o)) {
      switch (name) {
        case 'size': case 'length': return o.length;
        case 'empty': return o.length === 0;
        case 'back':
          if (!o.length) throw new RunError('`back()` was used on an empty list.', null);
          return o[o.length - 1];
        case 'front':
          if (!o.length) throw new RunError('`front()` was used on an empty list.', null);
          return o[0];
        case 'at': return o[this.index(o, a[0])];
        case 'push_back': o.push(this.lang === 'cpp' ? clone(a[0]) : a[0]); return undefined;
        case 'pop_back':
          if (!o.length) throw new RunError('`pop_back()` was used on an empty list.', null);
          o.pop();
          return undefined;
        case 'begin': return new Iter(o, 0);
        case 'end': return new Iter(o, o.length);
        case 'clear': o.length = 0; return undefined;
        case 'reserve': return undefined;
        case 'resize': {
          const fill = a.length > 1 ? a[1] : 0;
          listSize(a[0]);
          while (o.length < a[0]) o.push(fill);
          o.length = a[0];
          return undefined;
        }
        default: throw new Unsupported(`list method ${name}`);
      }
    }
    if (o instanceof SetV || o instanceof MapV) {
      switch (name) {
        case 'size': return o.size;
        case 'empty': return o.size === 0;
        case 'count': return o instanceof SetV ? +o.has(a[0]) : +o.m.has(keyOf(a[0]));
        case 'insert': if (o instanceof SetV) { o.add(a[0]); return undefined; } break;
        case 'find': {
          const e = o instanceof SetV ? (o.has(a[0]) ? { first: a[0] } : null) : o.m.get(keyOf(a[0]));
          if (!e) return END;
          return o instanceof SetV ? e : { first: e[0], second: e[1], ref: e };
        }
        case 'begin': return new Iter(o instanceof SetV ? o.items() : o.entries(), 0);
        case 'end': {
          if (o instanceof MapV || o instanceof SetV) return END;
          const it = o.items(); return new Iter(it, it.length);
        }
        case 'clear': o.m.clear(); return undefined;
        default: break;
      }
      throw new Unsupported(`set/map method ${name}`);
    }
    if (o instanceof StackV) {
      switch (name) {
        case 'push': o.a.push(a[0]); return undefined;
        case 'top':
          if (!o.a.length) throw new RunError('`top()` was used on an empty stack.', null);
          return o.a[o.a.length - 1];
        case 'pop':
          if (!o.a.length) throw new RunError('`pop()` was used on an empty stack.', null);
          o.a.pop();
          return undefined;
        case 'empty': return o.a.length === 0;
        case 'size': return o.a.length;
        default: throw new Unsupported(`stack method ${name}`);
      }
    }
    throw new Unsupported(`method ${name}`);
  }

  call(n, scope) {
    const a = n.args.map((x) => this.eval(x, scope));
    const fn = this.fns.get(n.name);
    if (fn) return this.invoke(fn, a);
    switch (n.name) {
      case 'max': case 'min': {
        const xs = a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
        if (!xs.length) throw new RunError(`${n.name}() needs something to compare.`, null);
        return xs.reduce((p, c) => (n.name === 'max' ? (c > p ? c : p) : c < p ? c : p));
      }
      case 'abs': return Math.abs(a[0]);
      case 'floor': return Math.floor(a[0]);
      case 'ceil': return Math.ceil(a[0]);
      case 'sqrt': return Math.sqrt(a[0]);
      case 'len': return Array.isArray(a[0]) ? a[0].length : a[0].size;
      case 'sorted': return a[0].slice().sort(cmp);
      case 'list': return a[0] instanceof SetV ? a[0].items() : Array.isArray(a[0]) ? a[0].slice() : Array.from(a[0]);
      case '__set': return new SetV(true);
      case '__list': return [];
      case '__map': return new MapV(false);
      case '__fill': return Array.from({ length: listSize(a[0]) }, () => clone(a[1]));
      default: throw new Unsupported(`function ${n.name}`);
    }
  }

  invoke(fn, args) {
    if (args.length !== fn.params.length) {
      throw new RunError(`\`${fn.name}\` needs ${fn.params.length} value${fn.params.length === 1 ? '' : 's'} but was given ${args.length}.`, null);
    }
    const scope = new Scope(null, true);
    fn.params.forEach((p, i) => scope.vars.set(p.name, p.byRef ? args[i] : clone(args[i])));
    if (++this.depth > DEPTH_LIMIT) {
      throw new RunError(`\`${fn.name}\` kept calling itself and never stopped. Check the case that ends the recursion.`, fn.node);
    }
    const r = this.block(fn.node.children, scope);
    this.depth--;
    return r && r.t === 'return' ? r.v : undefined;
  }

  // --- statements
  block(list, parent) {
    const scope = new Scope(parent);
    return this.seq(list, scope);
  }

  seq(list, scope) {
    let chain = null; // result of the last if / else-if in this run of siblings
    for (const node of list) {
      this.tick(node);
      const t = node.templateId;
      if (t === 'else-if' || t === 'else') {
        if (chain === null) throw new RunError(`"${t === 'else' ? 'else' : 'else if'}" has no "if" right above it.`, node);
        if (chain) continue;
        if (t === 'else-if' && !this.truthy(this.ev(node.slots.cond, scope, node))) continue;
        chain = true;
        const r = this.block(node.children, scope);
        if (r) return r;
        continue;
      }
      chain = null;
      if (t === 'if') {
        const ok = this.truthy(this.ev(node.slots.cond, scope, node));
        chain = ok;
        if (ok) {
          const r = this.block(node.children, scope);
          if (r) return r;
        }
        continue;
      }
      const r = this.stmt(node, scope);
      if (r) return r;
    }
    return null;
  }

  loopBody(node, scope) {
    const r = this.block(node.children, scope);
    if (!r) return null;
    if (r.t === 'break') return { stop: true };
    if (r.t === 'continue') return null;
    return { stop: true, ret: r };
  }

  stmt(node, scope) {
    const s = node.slots || {};
    const lang = this.lang;
    const E = (text) => this.ev(text, scope, node);
    const T = node.templateId;
    switch (T) {
      case 'for': {
        const loop = new Scope(scope);
        const v = String(s.var).trim();
        if (lang === 'cpp') {
          if (/\bbool\b/.test(s.type)) throw new RunError('a bool only holds true or false, so it cannot count. Use int for the counter.', node, 'compile');
          loop.vars.set(v, E(s.start));
          const up = s.dir === '<' || s.dir === '<=';
          for (;;) {
            this.tick(node);
            const cur = loop.vars.get(v);
            const limit = this.ev(s.end, loop, node);
            const ok = s.dir === '<' ? cur < limit : s.dir === '<=' ? cur <= limit : s.dir === '>' ? cur > limit : cur >= limit;
            if (!ok) break;
            const r = this.loopBody(node, loop);
            if (r) return r.ret || null;
            loop.vars.set(v, loop.vars.get(v) + (up ? 1 : -1));
          }
          return null;
        }
        loop.vars.set(v, E(s.start));
        const down = /down/.test(s.dir);
        for (;;) {
          this.tick(node);
          const cur = loop.vars.get(v);
          const limit = this.ev(s.end, loop, node);
          if (down ? cur < limit : cur > limit) break;
          const r = this.loopBody(node, loop);
          if (r) return r.ret || null;
          loop.vars.set(v, loop.vars.get(v) + (down ? -1 : 1));
        }
        return null;
      }
      case 'for-each': {
        const coll = E(s.list);
        const items = coll instanceof SetV ? coll.items() : coll instanceof MapV ? coll.entries() : Array.isArray(coll) ? coll.slice() : null;
        if (!items) throw new RunError('for each needs a list, set or map to walk through.', node);
        const pat = String(s.item).trim();
        const destruct = /\[(.+)\]|^\((.+)\)$/.exec(pat);
        const names = destruct ? (destruct[1] || destruct[2]).split(',').map((x) => x.trim()) : [/([A-Za-z_]\w*)\s*$/.exec(pat)[1]];
        for (const it of items) {
          this.tick(node);
          const loop = new Scope(scope);
          if (destruct) names.forEach((nm, k) => loop.vars.set(nm, it[k]));
          else loop.vars.set(names[0], it);
          const r = this.loopBody(node, loop);
          if (r) return r.ret || null;
        }
        return null;
      }
      case 'repeat': {
        const times = E(s.times);
        for (let k = 0; k < times; k++) {
          this.tick(node);
          const r = this.loopBody(node, scope);
          if (r) return r.ret || null;
        }
        return null;
      }
      case 'while': {
        while (this.truthy(E(s.cond))) {
          this.tick(node);
          const r = this.loopBody(node, scope);
          if (r) return r.ret || null;
        }
        return null;
      }
      case 'var': case 'decl': case 'decl-init': {
        const name = String(s.name).trim().replace(/\[.*$/, '');
        let val;
        if (T === 'var') {
          val = E(s.value);
          if (lang === 'cpp' && Array.isArray(val)) val = clone(val);
          if (/\bint\b|long/.test(s.type) && !/vector|set|map/.test(s.type) && /number|boolean/.test(typeof val)) val = Math.trunc(val);
          if (/^(const )?bool$/.test(String(s.type).trim()) && typeof val === 'number') val = val !== 0;
        } else if (T === 'decl-init') {
          val = this.eval(parseExpr(`${s.type}(${s.args})`, 'cpp'), scope);
        } else {
          val = /vector|set|map|stack|queue|deque/.test(s.type)
            ? this.eval(parseExpr(`${s.type}()`, 'cpp'), scope)
            : /bool/.test(s.type) ? false : 0;
        }
        scope.vars.set(name, val);
        return null;
      }
      case 'set': {
        const target = parseExpr(String(s.name), lang);
        let val = E(s.value);
        if (lang === 'cpp' && Array.isArray(val)) val = clone(val);
        this.assignTo(target, val, scope);
        return null;
      }
      case 'assign-op': {
        const target = parseExpr(String(s.name), lang);
        const cur = this.readTarget(target, scope);
        this.assignTo(target, this.arith(String(s.op).slice(0, -1), cur, E(s.value)), scope);
        return null;
      }
      case 'incdec': {
        const op = String(s.op);
        const post = op.startsWith('post');
        E(post ? `${s.target}${op.slice(4)}` : `${op}${s.target}`);
        return null;
      }
      case 'swap': {
        const ta = parseExpr(String(s.a), lang);
        const tb = parseExpr(String(s.b), lang);
        const va = this.readTarget(ta, scope);
        const vb = this.readTarget(tb, scope);
        this.assignTo(ta, vb, scope);
        this.assignTo(tb, va, scope);
        return null;
      }
      case 'append': {
        const list = E(s.list);
        if (!Array.isArray(list)) throw new RunError(`\`${s.list}\` is not a list, so nothing can be added to it.`, node);
        const v = E(s.value);
        list.push(lang === 'cpp' ? clone(v) : v);
        return null;
      }
      case 'append-val': {
        this.out.push(E(s.value));
        return null;
      }
      case 'push': {
        const st = E(s.stack);
        if (!(st instanceof StackV)) throw new RunError(`\`${s.stack}\` is not a stack.`, node);
        st.a.push(E(s.value));
        return null;
      }
      case 'insert': {
        const set = E(s.set);
        if (!(set instanceof SetV)) throw new RunError(`\`${s.set}\` is not a set.`, node);
        set.add(E(s.value));
        return null;
      }
      case 'sort': {
        if (lang === 'cpp') {
          const from = E(s.from);
          const to = E(s.to);
          if (!(from instanceof Iter) || !(to instanceof Iter) || from.arr !== to.arr) throw new Unsupported('sort range');
          const part = from.arr.slice(from.i, to.i).sort(cmp);
          from.arr.splice(from.i, part.length, ...part);
        } else {
          const arr = E(s.target);
          if (!Array.isArray(arr)) throw new RunError(`\`${s.target}\` is not a list, so it cannot be sorted.`, node);
          arr.sort(cmp);
        }
        return null;
      }
      case 'reverse': {
        if (lang === 'cpp') {
          const from = E(s.from);
          const to = E(s.to);
          if (!(from instanceof Iter) || !(to instanceof Iter) || from.arr !== to.arr) throw new Unsupported('reverse range');
          const part = from.arr.slice(from.i, to.i).reverse();
          from.arr.splice(from.i, part.length, ...part);
        } else {
          const m = /^(.+)\[(.+?)\s*\.\.\s*(.+?)\]$/.exec(String(s.target).trim());
          if (m) {
            const arr = E(m[1]);
            const lo = E(m[2]);
            const hi = E(m[3]);
            const part = arr.slice(lo, hi + 1).reverse();
            arr.splice(lo, part.length, ...part);
          } else {
            const arr = E(s.target);
            if (!Array.isArray(arr)) throw new RunError(`\`${s.target}\` is not a list, so it cannot be reversed.`, node);
            arr.reverse();
          }
        }
        return null;
      }
      case 'reverse-range': {
        const arr = E(s.list);
        const lo = E(s.from);
        const hi = E(s.to);
        const part = arr.slice(lo, hi + 1).reverse();
        arr.splice(lo, part.length, ...part);
        return null;
      }
      case 'call': E(`${s.name}(${s.args})`); return null;
      case 'call0': E(`${s.name}()`); return null;
      case 'return-val': return { t: 'return', v: E(s.value) };
      case 'return': return { t: 'return', v: undefined };
      case 'break': return { t: 'break' };
      case 'continue': return { t: 'continue' };
      default:
        throw new Unsupported(`block "${T}"`);
    }
  }
}

// ---------------------------------------------------------------- tests

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSlug(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const testCache = new Map();

// Same tests every time for one lesson, so a failing case can be seen again.
export function buildTests(problem) {
  if (testCache.has(problem.slug)) return testCache.get(problem.slug);
  const tests = [];
  const seen = new Set();
  const add = (input) => {
    if (input === undefined || input === null) return;
    const k = JSON.stringify(input);
    if (seen.has(k)) return;
    seen.add(k);
    tests.push(input);
  };
  const base = problem.defaultInput !== undefined ? problem.defaultInput : problem.defaultNumbers;
  add(clone(base));
  for (const extra of problem.extraInputs || []) add(clone(extra));
  if (typeof problem.makeInput === 'function') {
    const real = Math.random;
    Math.random = mulberry32(hashSlug(problem.slug || 'x'));
    try {
      for (let i = 0; i < 14; i++) add(problem.makeInput());
    } catch {
      // keep what we have
    } finally {
      Math.random = real;
    }
  }
  tests.real = tests.length; // the stored solution has to get every one of these right
  // short versions of the first few lists catch "what if it is empty or has one item"
  for (const input of tests.slice(0, 4)) {
    if (Array.isArray(input) && input.every((x) => typeof x === 'number')) {
      for (const len of [0, 1, 2]) add(input.slice(0, len));
    } else if (input && typeof input === 'object' && !Array.isArray(input)) {
      for (const [key, v] of Object.entries(input)) {
        if (Array.isArray(v) && v.length > 1 && v.every((x) => typeof x === 'number')) {
          for (const len of [0, 1, 2]) add({ ...input, [key]: v.slice(0, len) });
        }
      }
    }
  }
  testCache.set(problem.slug, tests);
  return tests;
}

// "TreeNode*" and "ListNode*" parameters are given as plain lists in the lesson data
function buildNodes(type, value) {
  if (!Array.isArray(value)) return value;
  if (/ListNode/.test(type)) {
    let head = null;
    for (let i = value.length - 1; i >= 0; i--) head = { val: value[i], next: head };
    return head;
  }
  if (/TreeNode/.test(type)) {
    const mk = (i) => (i < value.length && value[i] !== null && value[i] !== undefined ? { val: value[i], left: mk(2 * i + 1), right: mk(2 * i + 2) } : null);
    return mk(0);
  }
  return value;
}

function listToArray(v) {
  const out = [];
  let guard = 0;
  while (v && typeof v === 'object' && 'next' in v && guard++ < 10000) {
    out.push(v.val);
    v = v.next;
  }
  return out;
}

function bindArgs(fn, input) {
  const names = fn.params.map((p) => p.name);
  const fix = (args) => args.map((x, i) => (fn.params[i] && /Node\s*\*/.test(fn.params[i].type || '') ? buildNodes(fn.params[i].type, x) : x));
  return fix(bindArgsRaw(fn, input, names));
}

function bindArgsRaw(fn, input, names) {
  if (Array.isArray(input) || typeof input !== 'object') {
    // a recursive lesson starts on the whole list: mergeSort(a, low, high), bubble(a, n)
    const size = Array.isArray(input) ? input.length : undefined;
    const whole = (name) => (/^(low|lo|l|left|start)$/.test(name) ? 0 : /^(high|hi|r|right|end)$/.test(name) ? size - 1 : name === 'n' ? size : undefined);
    return names.map((name, i) => (i === 0 ? clone(input) : whole(name)));
  }
  if (names.every((n) => n in input)) return names.map((n) => clone(input[n]));
  const vals = Object.values(input);
  if (vals.length === names.length) return vals.map(clone);
  throw new BindError('cannot match the inputs to the function parameters');
}

function runOnce(tree, lang, input) {
  const it = new Interp(tree, lang);
  const entry = it.entry();
  let result;
  if (entry) {
    const args = bindArgs(entry, input);
    result = it.invoke(entry, args);
    if (result && typeof result === 'object' && !Array.isArray(result) && 'next' in result && 'val' in result) result = listToArray(result);
    if (result === undefined) {
      const refIdx = entry.params.findIndex((p, i) => Array.isArray(args[i]));
      const lists = entry.params.filter((p, i) => Array.isArray(args[i]));
      if (it.out.length) result = it.out;
      else if (lists.length > 1) {
        result = {};
        entry.params.forEach((p, i) => { if (Array.isArray(args[i])) result[p.name] = args[i]; });
      } else if (refIdx >= 0) result = args[refIdx];
    }
  } else {
    const scope = new Scope(null, true);
    if (input && typeof input === 'object' && !Array.isArray(input)) {
      for (const [k, v] of Object.entries(input)) scope.vars.set(k, clone(v));
    } else {
      const arr = clone(input);
      for (const nm of ['nums', 'a', 'arr']) scope.vars.set(nm, arr);
    }
    // lessons treat n as "how many items the main list has" without declaring it
    const firstList = [...scope.vars.values()].find(Array.isArray);
    if (!scope.vars.has('n') && firstList) scope.vars.set('n', firstList.length);
    const r = it.seq(it.top, scope);
    result = r && r.t === 'return' ? r.v : undefined;
    if (result === undefined && it.out.length) result = it.out;
    if (result === undefined) {
      // nothing returned: the lesson changes its list in place
      if (Array.isArray(input)) result = scope.vars.get('a');
      else {
        const k = Object.keys(input || {}).find((key) => Array.isArray(input[key]));
        if (k) result = scope.vars.get(k);
      }
    }
  }
  return result;
}

function describeInput(input) {
  const one = (v) => {
    const t = show(v);
    return t.length > 60 ? `${t.slice(0, 57)}...` : t;
  };
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    return Object.entries(input).map(([k, v]) => `${k} = ${one(v)}`).join(', ');
  }
  return one(input);
}

// the same facts as the message, split up so the result panel can lay them out
function inputFields(input) {
  const text = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? JSON.stringify(v) : show(v));
  if (input && typeof input === 'object' && !Array.isArray(input)) {
    return Object.entries(input).map(([k, v]) => [k, text(v)]);
  }
  return [['input', text(input)]];
}

function nodeText(node) {
  if (!node) return '';
  try {
    return renderBlock(node);
  } catch {
    return node.text || '';
  }
}

function hasBlank(list) {
  return list.some((n) => {
    if (n.templateId && slotKeysFor(n.templateId, n.lang || 'pseudo').some((k) => !String(n.slots?.[k] ?? '').trim())) return true;
    return hasBlank(n.children || []);
  });
}

const calibrated = new Map();

// The stored solution must pass first. If it does not, this lesson cannot be run reliably.
function calibrate(problem, expectedTree, lang) {
  const key = `${problem.slug}|${lang}|${JSON.stringify(expectedTree, (k, v) => (k === 'id' ? undefined : v))}`;
  if (calibrated.has(key)) return calibrated.get(key);
  let out;
  try {
    if (typeof problem.expected !== 'function') throw new Unsupported('no expected()');
    const good = [];
    const inputs = buildTests(problem);
    for (const [at, input] of inputs.entries()) {
      let want;
      try {
        want = problem.expected(clone(input));
      } catch {
        continue;
      }
      let got;
      try {
        got = runOnce(expectedTree, lang, input);
      } catch (e) {
        if (e instanceof Unsupported) throw e;
      }
      if (sameValue(got, want)) good.push({ input, want });
      // passing only the easy inputs would let almost any program through
      else if (at < inputs.real) throw new Unsupported('the stored solution does not reproduce the answers');
    }
    if (good.length < Math.min(5, inputs.length)) throw new Unsupported('the stored solution does not reproduce the answers');
    out = { ok: true, tests: good };
  } catch (e) {
    out = { ok: false, reason: e instanceof Unsupported ? e.message : String(e.message || e) };
  }
  calibrated.set(key, out);
  return out;
}

/**
 * tree: placed blocks ({templateId, slots, children, id?}); expectedTree: the stored solution tree.
 */
export function runProgram({ tree, expectedTree, lang, problem }) {
  const cal = calibrate(problem, expectedTree, lang);
  if (!cal.ok) return { status: 'unsupported', reason: cal.reason };
  if (hasBlank(tree)) return { status: 'unsupported', reason: 'blanks are still empty' };

  const total = cal.tests.length;
  for (const [at, { input, want }] of cal.tests.entries()) {
    const facts = () => ({ index: at + 1, total, input: inputFields(input), expected: show(norm(want)) });
    let got;
    try {
      got = runOnce(tree, lang, input);
    } catch (e) {
      if (e instanceof Unsupported) {
        // The learner used a form the reference never uses and the runner cannot read.
        return { status: 'unsupported', reason: e.message };
      }
      if (e instanceof RunError) {
        const where = e.node ? ` in \`${nodeText(e.node)}\`` : '';
        const what = e.kind === 'compile' ? 'The computer could not read a blank' : 'The program stopped with an error';
        return {
          status: 'fail',
          kind: e.kind,
          node: e.node,
          test: input,
          ...facts(),
          message: e.kind === 'compile' ? `${what}${where}: ${e.message}` : `${what}${where}: ${e.message} It happened with ${describeInput(input)}.`
        };
      }
      throw e;
    }
    if (!sameValue(got, want)) {
      const gotText = got === undefined ? 'nothing (it never returned a value)' : show(norm(got));
      return {
        status: 'fail',
        kind: 'wrong',
        test: input,
        ...facts(),
        got: gotText,
        message: `With ${describeInput(input)} your program gave ${gotText}, but the answer is ${show(norm(want))}.`
      };
    }
  }
  const cases = cal.tests.slice(0, 3).map(({ input, want }) => ({ input: inputFields(input), expected: show(norm(want)) }));
  return { status: 'pass', tests: total, cases };
}
