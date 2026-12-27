// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
const row = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const show = (part) => part.join(' · ');

// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'prime-factorisation-of-a-number',
  topic: 'maths',
  title: 'Prime factorisation of a Number',
  summary: 'Every number from $2$ on is a product of primes, for example $12 = 2 \\cdot 2 \\cdot 3$. A list of numbers is given. For each of them, give its primes in growing order, as often as they occur.',
  defaultInput: { queries: [12, 7, 9] },
  extraInputs: [{ queries: [2, 3, 4, 5, 6] }, { queries: [10] }, { queries: [8, 12] }],
  makeInput() {
    return { queries: Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => 2 + Math.floor(Math.random() * 13)) };
  },
  expected({ queries }) {
    // keep taking out the smallest divisor larger than 1; it is always a prime
    const split = (x) => {
      for (let d = 2; d <= x; d++) if (x % d === 0) return [d, ...split(x / d)];
      return [];
    };
    return queries.map(split);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  using Lists = vector<vector<int>>;',
    '  if (primeFactors({2, 3, 4, 5, 6}) != Lists{{2}, {3}, {2, 2}, {5}, {2, 3}}) return 1;',
    '  if (primeFactors({7, 12, 18}) != Lists{{7}, {2, 2, 3}, {2, 3, 3}} || !primeFactors({}).empty()) return 1;',
    '  vector<int> all;',
    '  for (int x = 2; x <= 3000; ++x) all.push_back(x);',
    '  for (int t = 0; t < 200; ++t) all.push_back(2 + rand() % 199999);',
    '  all.push_back(199999); all.push_back(200000); all.push_back(131072);',
    '  Lists got = primeFactors(all);',
    '  if (got.size() != all.size()) return 1;',
    '  for (size_t i = 0; i < all.size(); ++i) {',
    '    int product = 1, before = 2;',
    '    for (int p : got[i]) {',
    '      if (p < before) return 1;',
    '      for (int d = 2; d * d <= p; ++d) if (p % d == 0) return 1;',
    '      product *= p;',
    '      before = p;',
    '    }',
    '    if (product != all[i]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Once you know the primes of a number, you know all its divisors, its common divisors with others, and much more.',
    uses: [
      { title: 'Counting divisors', detail: '$12 = 2^2 \\cdot 3$ has $(2 + 1) \\cdot (1 + 1) = 6$ divisors. You need not try them one by one.' },
      { title: 'Codes', detail: 'For numbers with hundreds of digits nobody knows a fast way to find the primes. Many codes rely on that.' }
    ]
  },
  story: {
    title: 'Taking a number apart',
    text: 'You have the number $60$. It can be divided by $2$, so take out a $2$: $30$ is left. Again a $2$: $15$. Now $2$ no longer works, but $3$ does: $5$ is left. That is a prime itself, and you are done: $60 = 2 \\cdot 2 \\cdot 3 \\cdot 5$. If you always take out the smallest divisor, you only ever find primes.'
  },
  guessFirst: {
    question: 'You try the divisors $2, 3, 4, \\dots$ and take out each one as often as possible. Can you ever take out a $4$?',
    choices: ['For multiples of $4$', 'Never', 'Only for squares'],
    correctIndex: 1,
    explanation: 'Before $4$ comes its turn, all factors $2$ have been taken out. What is left is odd.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'take-apart',
      name: 'Try divisors for each number',
      wasteful: null,
      idea: 'Go through $d = 2, 3, 4, \\dots$ and divide by $d$ as often as it works. Stop when `d * d` is larger than what is left. If more than $1$ is left then, it is a prime.',
      hasCallStack: false,
      pseudo: [
        'out = empty list',
        'for each q in queries:',
        '  x = q',
        '  part = empty list',
        '  d = 2',
        '  while d * d <= x:',
        '    while x % d == 0:',
        '      append d to part',
        '      x = x / d',
        '    d = d + 1',
        '  if x > 1:',
        '    append x to part',
        '  append part to out',
        'return out'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> primeFactors(vector<int> queries) {',
        '    vector<vector<int>> out;',
        '    for (int q : queries) {',
        '        int x = q;',
        '        vector<int> part;',
        '        int d = 2;',
        '        while (d * d <= x) {',
        '            while (x % d == 0) {',
        '                part.push_back(d);',
        '                x = x / d;',
        '            }',
        '            d = d + 1;',
        '        }',
        '        if (x > 1) {',
        '            part.push_back(x);',
        '        }',
        '        out.push_back(part);',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You found that $2$ divides $60$. What do you do with it?',
          answer: 'Write down the $2$ and go on with $60 / 2 = 30$.',
          choices: [
            { text: 'Write it down and go on with $30$', why: 'The rest gets smaller each time.', right: true },
            { text: 'Write it down and go on with $60$', why: 'Then you would find the same $2$ again and again.' },
            { text: 'Write down $30$ as well', why: '$30$ is no prime.' }
          ],
          code: ['take out the smallest divisor again and again'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which divisors do you try?',
          answer: '$2, 3, 4, \\dots$ in growing order, for each number of the list.',
          choices: [
            { text: '$2, 3, 4, \\dots$ in growing order', why: 'So the primes also come out in growing order.', right: true },
            { text: 'From the number itself downwards', why: 'Then you would take out divisors that are no primes.' },
            { text: 'Only $2$ and $3$', why: '$35 = 5 \\cdot 7$.' }
          ],
          code: ['for each q in queries:', '  x = q', '  for d = 2, 3, 4, ...:', '    take d out of x as often as possible'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why is a single check "does $d$ divide $x$" not enough?',
          answer: 'The same prime can occur several times, as in $8 = 2 \\cdot 2 \\cdot 2$.',
          choices: [
            { text: 'The same prime can occur several times', why: 'So divide in a loop, until it no longer works.', right: true },
            { text: 'The first check can be wrong', why: 'The remainder is exact.' },
            { text: 'It is enough', why: 'From $8$ you would get only one $2$.' }
          ],
          code: ['for each q in queries:', '  x = q', '  for d = 2, 3, 4, ...:', '    while x % d == 0:', '      append d to part', '      x = x / d'],
          added: [3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which list begins anew for each number?',
          answer: '`part`, the primes of this one number. `out` collects all these lists.',
          choices: [
            { text: '`part`', why: 'At the end it is appended to `out`.', right: true },
            { text: '`out`', why: 'Then only the last number would be left.' },
            { text: 'Neither', why: 'Then the primes of all numbers would get mixed up.' }
          ],
          code: ['out = empty list', 'for each q in queries:', '  x = q', '  part = empty list', '  d = 2', '  for d = 2, 3, 4, ...:', '    while x % d == 0:', '      append d to part', '      x = x / d', '  append part to out', 'return out'],
          added: [0, 3, 4, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is left of $x$ has no divisor up to its square root. What is it?',
          answer: 'A prime, or $1$. So you can stop.',
          choices: [
            { text: 'A prime, or $1$', why: 'Any other number has a divisor that is at most its root.', right: true },
            { text: 'Always $1$', why: 'From $14$ the $7$ is left.' },
            { text: 'It could be anything', why: 'A product of two larger numbers would be larger than $x$.' }
          ],
          code: ['out = empty list', 'for each q in queries:', '  x = q', '  part = empty list', '  d = 2', '  while d * d <= x:', '    while x % d == 0:', '      append d to part', '      x = x / d', '    d = d + 1', '  append part to out', 'return out'],
          added: [5, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After the loop $x$ is $7$. What is still to do?',
          answer: 'Append the $7$. It is the last and largest prime.',
          choices: [
            { text: 'Append the $7$', why: 'If $x$ is $1$, nothing is missing.', right: true },
            { text: 'Nothing', why: 'The product of the primes would not give the number.' },
            { text: 'Go on trying up to $7$', why: 'It works, but for a large prime that takes very long.' }
          ],
          code: ['out = empty list', 'for each q in queries:', '  x = q', '  part = empty list', '  d = 2', '  while d * d <= x:', '    while x % d == 0:', '      append d to part', '      x = x / d', '    d = d + 1', '  if x > 1:', '    append x to part', '  append part to out', 'return out'],
          added: [10, 11]
        }
      ],
      generateSteps({ queries }) {
        const steps = [];
        const out = [];
        const items = queries.map((val, id) => ({ id: `q${id}`, val }));
        let asks = 0;
        const push = (o, at, part = []) => steps.push({ items, active: at === null ? [] : [at], trays: [row('part', part), row('out', out.map(show))], ...o });
        push({ say: 'Take the numbers apart, one after the other.', pseudoLine: 0, cppLine: 4 }, null);
        queries.forEach((q, at) => {
          let x = q;
          let d = 2;
          const part = [];
          push({ say: `Now ${q}. Begin with the divisor 2.`, vars: { x, d }, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8] }, at, part);
          while (d * d <= x) {
            if (x % d) {
              push({ say: `${d} does not divide ${x}. Try ${d + 1}.`, vars: { x, d }, pseudoLine: [5, 6, 9], cppLine: [9, 10, 14] }, at, part);
            } else {
              if (asks < 2 && x > 4) {
                asks++;
                push({
                  say: `${d} divides ${x}.`,
                  ask: { q: `x is ${x}, and ${d} divides it. What are d and x afterwards?`, choices: [
                    { text: `d = ${d}, x = ${x / d}`, why: `Take out one ${d}, and try the same ${d} again.`, right: true },
                    { text: `d = ${d + 1}, x = ${x / d}`, why: `${d} could divide it once more, so it is not done yet.` },
                    { text: `d = ${d}, x = ${x - d}`, why: 'Divide, do not subtract.' }
                  ] },
                  vars: { x, d }, pseudoLine: [5, 6], cppLine: [9, 10]
                }, at, part);
              }
              while (x % d === 0) {
                part.push(d);
                x /= d;
                push({ say: `Take out a ${d}. ${x} is left.`, vars: { x, d }, pseudoLine: [6, 7, 8], cppLine: [10, 11, 12] }, at, [...part]);
              }
              push({ say: `${d} divides ${x} no more. Go on with ${d + 1}.`, vars: { x, d }, pseudoLine: [6, 9], cppLine: [10, 14] }, at, [...part]);
            }
            d++;
          }
          if (x > 1) {
            part.push(x);
            push({ say: `${d} · ${d} is larger than ${x}, so ${x} is a prime. Append it.`, vars: { x, d }, pseudoLine: [5, 10, 11], cppLine: [9, 16, 17] }, at, [...part]);
          }
          out.push(part);
          push({ say: `${q} = ${show(part)}.`, vars: { x, d }, pseudoLine: [10, 12], cppLine: [16, 19] }, at, [...part]);
        });
        push({ say: 'All numbers are taken apart.', pseudoLine: 13, cppLine: 21, result: out.map((p) => [...p]) }, null);
        return steps;
      }
    },
    {
      id: 'smallest-prime-table',
      name: 'A table of smallest primes',
      wasteful: 'The first way tries many divisors that do not fit, and starts anew for each number. With $100000$ numbers this work is done over and over.',
      idea: 'Make a table once: `least[x]` is the smallest prime that divides $x$. It is filled like the sieve for primes. Then each number falls apart by itself: write down `least[x]`, divide by it, and look up again.',
      hasCallStack: false,
      pseudo: [
        'top = 1',
        'for each q in queries:',
        '  top = max(top, q)',
        'least = empty list',
        'for x from 0 to top:',
        '  append x to least',
        'p = 2',
        'while p * p <= top:',
        '  if least[p] == p:',
        '    m = p * p',
        '    while m <= top:',
        '      if least[m] == m:',
        '        least[m] = p',
        '      m = m + p',
        '  p = p + 1',
        'out = empty list',
        'for each q in queries:',
        '  x = q',
        '  part = empty list',
        '  while x > 1:',
        '    append least[x] to part',
        '    x = x / least[x]',
        '  append part to out',
        'return out'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<vector<int>> primeFactors(vector<int> queries) {',
        '    int top = 1;',
        '    for (int q : queries) {',
        '        top = max(top, q);',
        '    }',
        '    vector<int> least;',
        '    for (int x = 0; x <= top; ++x) {',
        '        least.push_back(x);',
        '    }',
        '    int p = 2;',
        '    while (p * p <= top) {',
        '        if (least[p] == p) {',
        '            int m = p * p;',
        '            while (m <= top) {',
        '                if (least[m] == m) {',
        '                    least[m] = p;',
        '                }',
        '                m = m + p;',
        '            }',
        '        }',
        '        p = p + 1;',
        '    }',
        '    vector<vector<int>> out;',
        '    for (int q : queries) {',
        '        int x = q;',
        '        vector<int> part;',
        '        while (x > 1) {',
        '            part.push_back(least[x]);',
        '            x = x / least[x];',
        '        }',
        '        out.push_back(part);',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What would you like to know at once for every $x$, so that nothing has to be tried?',
          answer: 'Its smallest prime divisor.',
          choices: [
            { text: 'Its smallest prime divisor', why: 'It is just the next prime to write down.', right: true },
            { text: 'Whether it is a prime', why: 'For $x = 91$ that would not tell you the $7$.' },
            { text: 'Its square root', why: 'It only says how long you would have to try.' }
          ],
          code: ['note the smallest prime divisor of every number, then only look it up'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The table is ready. How do you take one number apart?',
          answer: 'Look up its smallest prime, divide by it, and do the same with the rest, until $1$ is left.',
          choices: [
            { text: 'Look up, divide, and again with the rest', why: 'Each round finds one prime.', right: true },
            { text: 'Go through the whole table', why: 'Only a few places are needed.' },
            { text: 'Look up once', why: 'That gives only the first prime.' }
          ],
          code: ['fill least[x] for all x', 'for each q in queries:', '  x = q', '  while x > 1:', '    write down least[x] and divide x by it'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$x$ is $45$, and `least[45]` is $3$. What comes next?',
          answer: 'Write down $3$ and go on with $15$.',
          choices: [
            { text: 'Write down $3$, go on with $15$', why: 'Then `least[15]` is $3$ again, and then $5$.', right: true },
            { text: 'Write down $3$, go on with $42$', why: 'Divide, do not subtract.' },
            { text: 'Write down $3$ and $15$', why: '$15$ is no prime.' }
          ],
          code: ['fill least[x] for all x', 'for each q in queries:', '  x = q', '  part = empty list', '  while x > 1:', '    append least[x] to part', '    x = x / least[x]', '  append part to out'],
          added: [3, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With what do you begin in the table?',
          answer: 'With `least[x] = x`: every number counts as a prime at first.',
          choices: [
            { text: 'With `least[x] = x`', why: 'For primes this stays right.', right: true },
            { text: 'With `least[x] = 1`', why: 'Dividing by $1$ would never end.' },
            { text: 'With `least[x] = 2`', why: 'That is wrong for all odd numbers.' }
          ],
          code: ['top = the largest number in queries', 'least = the list 0, 1, 2, ..., top', 'let each prime p mark its multiples in least', 'out = empty list', 'for each q in queries:', '  x = q', '  part = empty list', '  while x > 1:', '    append least[x] to part', '    x = x / least[x]', '  append part to out', 'return out'],
          added: [0, 1, 2, 3, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'The prime $3$ comes to its multiple $12$. There stands a $2$ already. What do you do?',
          answer: 'Leave it. The $2$ is smaller and came first.',
          choices: [
            { text: 'Leave the $2$', why: 'Write only where `least[m]` is still $m$ itself.', right: true },
            { text: 'Write a $3$', why: 'Then the table would hold the largest and not the smallest prime.' },
            { text: 'Write a $6$', why: 'Only primes belong into the table.' }
          ],
          code: ['top = the largest number in queries', 'least = the list 0, 1, 2, ..., top', 'p = 2', 'while p * p <= top:', '  if least[p] == p:', '    m = p * p', '    while m <= top:', '      if least[m] == m:', '        least[m] = p', '      m = m + p', '  p = p + 1', 'out = empty list', 'for each q in queries:', '  take q apart with the table', 'return out'],
          added: [2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How long must the table be?',
          answer: 'Up to the largest number that is asked, with this place included.',
          choices: [
            { text: 'Up to the largest number in the list', why: 'All later rests are smaller.', right: true },
            { text: 'As long as the list of questions', why: 'You look up the numbers, not their places.' },
            { text: 'Up to the square root of the largest number', why: 'The largest number itself has to be looked up.' }
          ],
          code: ['top = 1', 'for each q in queries:', '  top = max(top, q)', 'least = empty list', 'for x from 0 to top:', '  append x to least', 'p = 2', 'while p * p <= top:', '  if least[p] == p:', '    m = p * p', '    while m <= top:', '      if least[m] == m:', '        least[m] = p', '      m = m + p', '  p = p + 1', 'out = empty list', 'for each q in queries:', '  x = q', '  part = empty list', '  while x > 1:', '    append least[x] to part', '    x = x / least[x]', '  append part to out', 'return out'],
          added: [0, 1, 2, 3, 4, 5]
        }
      ],
      generateSteps({ queries }) {
        const steps = [];
        const out = [];
        const top = Math.max(1, ...queries);
        const least = Array.from({ length: top + 1 }, (_, x) => x);
        const items = queries.map((val, id) => ({ id: `q${id}`, val }));
        let asks = 0;
        const grid = (hot = [], from = []) => ({ rows: [['x', ...least.slice(2).map((_, i) => i + 2)], ['least', ...least.slice(2)]], active: hot.map((x) => [1, x - 1]), done: from.map((x) => [1, x - 1]) });
        const push = (o, at, part, hot, from) => steps.push({ items, active: at === null ? [] : [at], grid: asTiles(grid(hot, from)), trays: [row('part', part || []), row('out', out.map(show))], ...o });
        push({ say: `The largest number is ${top}. At first each number stands for itself.`, vars: { top }, pseudoLine: [0, 1, 2, 3, 4, 5], cppLine: [5, 6, 7, 9, 10, 11] }, null);
        let p = 2;
        for (; p * p <= top; p++) {
          if (least[p] !== p) {
            push({ say: `least[${p}] is ${least[p]}, so ${p} is no prime. Skip it.`, vars: { top, p }, pseudoLine: [7, 8, 14], cppLine: [14, 15, 24] }, null, [], [p]);
            continue;
          }
          const all = [];
          const hot = [];
          for (let m = p * p; m <= top; m += p) { all.push(m); if (least[m] === m) { least[m] = p; hot.push(m); } }
          push({ say: `Prime ${p}: from ${p * p} on, in steps of ${p}, write a ${p} where nothing smaller stands.`, vars: { top, p }, pseudoLine: [8, 9, 10, 11, 12, 13], cppLine: [15, 16, 17, 18, 19, 21] }, null, [], hot, all.filter((m) => !hot.includes(m)));
        }
        push({ say: `${p} · ${p} is larger than ${top}. The table is ready.`, vars: { top, p }, pseudoLine: [7, 15], cppLine: [14, 26] }, null);
        queries.forEach((q, at) => {
          let x = q;
          const part = [];
          while (x > 1) {
            const f = least[x];
            if (asks < 3 && f !== x) {
              asks++;
              push({
                say: `x is ${x}. Look it up in the table.`,
                ask: { q: `x is ${x}, and least[${x}] is ${f}. What is x afterwards?`, choices: [
                  { text: `${x / f}`, why: `${x} / ${f}.`, right: true },
                  ...others(x / f, [[x - f, 'Divide, do not subtract.'], [f, 'That is the prime that is written down, not the rest.'], [1, `${x} is no prime, so something is left.`], [x, 'The prime is taken out, so x gets smaller.']])
                ] },
                vars: { x }, pseudoLine: [16, 17, 18, 19], cppLine: [27, 28, 29, 30]
              }, at, [...part], [x]);
            }
            part.push(f);
            push({ say: `least[${x}] is ${f}. Write it down, and ${x / f} is left.`, vars: { x: x / f }, pseudoLine: [19, 20, 21], cppLine: [30, 31, 32] }, at, [...part], [x]);
            x /= f;
          }
          out.push(part);
          push({ say: `${q} = ${show(part)}.`, vars: { x }, pseudoLine: [19, 22], cppLine: [30, 34] }, at, [...part]);
        });
        push({ say: 'All numbers are taken apart.', vars: { top }, pseudoLine: 23, cppLine: 36, result: out.map((r) => [...r]) }, null);
        return steps;
      }
    }
  ],
  slips: [
    'Dividing only once by each divisor. Then $8$ gives a single $2$.',
    'Forgetting what is left after the loop. For $14$ the $7$ would be missing.',
    'Writing over a smaller prime in the table.'
  ],
  quiz: [
    {
      q: 'What are the primes of $84$?',
      choices: [
        { text: '$2, 2, 3, 7$', why: '$2 \\cdot 2 \\cdot 3 \\cdot 7 = 84$.', right: true },
        { text: '$4, 3, 7$', why: 'The product is right, but $4$ is no prime.' },
        { text: '$2, 3, 7$', why: 'The product is only $42$.' }
      ]
    },
    {
      q: 'How many primes can a number up to $200000$ have at most, counted with repeats?',
      choices: [
        { text: '$17$', why: '$2^{17} = 131072$ still fits, $2^{18}$ does not.', right: true },
        { text: 'About $447$', why: 'That is the square root, so the number of divisors to try.' },
        { text: '$6$', why: '$2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 \\cdot 13$ has six different ones, but repeats count too.' }
      ]
    },
    {
      q: 'You have to take apart a single number near $10^{12}$. Which way do you choose?',
      choices: [
        { text: 'Try divisors up to its square root', why: 'That is at most a million steps.', right: true },
        { text: 'The table', why: 'It would need $10^{12}$ places.' },
        { text: 'Neither works', why: 'A million steps are quickly done. Use `long long`.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\log \\log m + q \\log m)$',
    timeExplain: 'The table goes up to the largest number $m$. Then each of the $q$ numbers needs one step for each of its primes. Without the table it is $O(q \\cdot \\sqrt{m})$.',
    space: '$O(m)$',
    spaceExplain: 'The table has a place for each number up to $m$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/prime-factorisation-of-a-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/prime-factorisation-of-a-number'
  }
};
