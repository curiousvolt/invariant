// Checks "Write it yourself": every approach gets gaps, and the reference code passes its own check.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const site = path.resolve('site');
const load = (p) => import(pathToFileURL(path.join(site, p)));
const { WRITTEN } = await load('data/written.js');
const { makeBlanks, matches, compareLines, starter } = await load('js/write-core.js');

let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
const counts = [];
for (const slug of WRITTEN) {
  const problem = (await load(`data/problems/${slug}.js`)).default;
  for (const a of problem.approaches) {
    const blanks = makeBlanks(a.cpp);
    counts.push(blanks.length);
    if (blanks.length < 2) fail(`${slug}/${a.id}: only ${blanks.length} gaps`);
    for (const b of blanks) {
      if (b.before + b.answer + b.after !== a.cpp[b.line] && (b.before + b.answer + b.after).replace(/\s/g, '') !== a.cpp[b.line].replace(/\s/g, ''))
        fail(`${slug}/${a.id}: line ${b.line} not rebuilt`);
      if (!matches(b.answer, b.answer) || matches('', b.answer)) fail(`${slug}/${a.id}: bad match ${b.answer}`);
    }
    const self = compareLines(a.cpp.join('\n'), a.cpp);
    if (self.hit !== self.total || !self.total) fail(`${slug}/${a.id}: self compare ${self.hit}/${self.total}`);
    if (!starter(a.cpp)) fail(`${slug}/${a.id}: no starter line`);
  }
}
const same = [['i = 0; i < n; ++i', 'int i=0;i<n;i++', false], ['i = 0; i < n; ++i', 'i=0; i<n; i++', true], ['a[i] > best', 'best < a[i]', true], ['x == y', 'y == x', true], ['i < n', 'i <= n', false], ['count + 1', 'count+1', true], ['nums[i - 1] + 1', 'nums[i] + 1', false]];
for (const [x, y, want] of same) if (matches(x, y) !== want) fail(`matches(${x}, ${y}) should be ${want}`);
console.log(`approaches=${counts.length} gaps min=${Math.min(...counts)} max=${Math.max(...counts)}`);
const ex = (await load('data/problems/two-sum.js')).default.approaches[1];
console.log(makeBlanks(ex.cpp).map((b) => b.before.trim() + ' ▢ ' + b.after.trim() + '   = ' + b.answer).join('\n'));
console.log('starter:', JSON.stringify(starter(ex.cpp)));
console.log(bad ? `${bad} FAILED` : 'WRITE PASS');
