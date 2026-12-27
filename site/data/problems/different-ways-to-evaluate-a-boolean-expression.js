// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure countWays(s):',
  '  for each value a: yes[a][a] = 1 if it is T, no[a][a] = 1 if it is F',
  '  for each piece from value a to value b, short pieces first:',
  '    for each value k from a to b - 1, with the sign after it as the last one:',
  '      ly, ln = yes, no of the left side; ry, rn = yes, no of the right side',
  '      if the sign is &: true = ly * ry',
  '      if the sign is |: true = ly * ry + ly * rn + ln * ry',
  '      if the sign is ^: true = ly * rn + ln * ry',
  '      yes[a][b] += true, no[a][b] += (ly + ln) * (ry + rn) - true',
  '  return yes of the whole expression, modulo 1000000007'
];
const BIG = 1000000007;
const truth = (sign, ly, ln, ry, rn) => (sign === '&' ? ly * ry : sign === '|' ? ly * ry + ly * rn + ln * ry : ly * rn + ln * ry);
const rule = { '&': '"and" is true if both sides are true', '|': '"or" is true if at least one side is true', '^': '"either or" is true if exactly one side is true' };
const sum = { '&': (a, b, c, d) => `${a} * ${c}`, '|': (a, b, c, d) => `${a} * ${c} + ${a} * ${d} + ${b} * ${c}`, '^': (a, b, c, d) => `${a} * ${d} + ${b} * ${c}` };

export default {
  slug: 'different-ways-to-evaluate-a-boolean-expression',
  topic: 'dp',
  title: 'Different Ways to Evaluate a Boolean Expression',
  summary: 'An expression has the values `T` (true) and `F` (false), and between them the signs `&` (and), `|` (or) and `^` (either or, but not both). In how many ways can you set brackets so that the result is true? Give the number modulo $10^9 + 7$.',
  defaultInput: { s: 'T|F&T^F' },
  extraInputs: [{ s: 'T' }, { s: 'F' }, { s: 'F|T' }, { s: 'T^T&F' }, { s: 'F&F|F' }],
  makeInput() {
    const pick = (letters) => letters[Math.floor(Math.random() * letters.length)];
    let s = pick('TF');
    const more = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < more; i++) s += pick('&|^') + pick('TF');
    return { s };
  },
  expected({ s }) {
    // List the result of every way to set brackets.
    const all = (i, j) => {
      if (i === j) return [s[i] === 'T'];
      const list = [];
      for (let k = i + 1; k < j; k += 2) for (const x of all(i, k - 1)) for (const y of all(k + 1, j)) list.push(s[k] === '&' ? x && y : s[k] === '|' ? x || y : x !== y);
      return list;
    };
    return all(0, s.length - 1).filter(Boolean).length % BIG;
  },
  cppTest: [
    '#include <cstdlib>',
    'vector<bool> results(const string& s, int i, int j) {',
    '  if (i == j) return {s[i] == \'T\'};',
    '  vector<bool> list;',
    '  for (int k = i + 1; k < j; k += 2)',
    '    for (bool x : results(s, i, k - 1)) for (bool y : results(s, k + 1, j))',
    '      list.push_back(s[k] == \'&\' ? x && y : s[k] == \'|\' ? x || y : x != y);',
    '  return list;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    string s(1, "TF"[rand() % 2]);',
    '    int more = rand() % 7;',
    '    for (int i = 0; i < more; ++i) { s += "&|^"[rand() % 3]; s += "TF"[rand() % 2]; }',
    '    int yes = 0;',
    '    for (bool b : results(s, 0, (int)s.size() - 1)) yes += b;',
    '    if (countWays(s) != yes) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '`T | F & F`: without brackets, is it true? It depends on which sign you work out first.',
    uses: [
      { title: 'Order matters', detail: '$8 - 3 - 2$ can be $3$ or $7$. Brackets decide, and here you count all possibilities.' },
      { title: 'The last step splits the task', detail: 'The same idea finds the best order to multiply matrices.' }
    ]
  },
  story: {
    title: 'The last sign',
    text: 'You put brackets around everything, in some order. Do not ask where to start, but which sign is worked out last. It cuts the expression into a left side and a right side, and these no longer get in each other\'s way. Each side can come out true in some number of ways and false in some number of ways. Now combine: every way on the left goes with every way on the right. For "and" you need true with true. For "either or" you need true with false, or false with true. Do this for each sign as the last one, and add everything up.'
  },
  guessFirst: {
    question: 'The left side can be true in $2$ ways, the right side in $3$ ways. Between them stands `&`. In how many ways is the whole thing true?',
    choices: ['$6$', '$5$', '$3$'],
    correctIndex: 0,
    explanation: 'Each of the $2$ ways goes with each of the $3$ ways.'
  },
  onlyOneNote: 'It can also be written as a recursion with the start, the end, and the wish "true" or "false". With a memory for the results it does the same work.',
  approaches: [
    {
      id: 'last-sign',
      name: 'Try each sign as the last one',
      wasteful: null,
      idea: 'For each piece of the expression, count the ways to make it true and the ways to make it false. The sign that is worked out last splits the piece in two.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int countWays(string s) {',
        '    const long long mod = 1000000007;',
        '    int m = ((int)s.size() + 1) / 2;   // value a is at place 2 * a, the sign after it at 2 * a + 1',
        '    vector<vector<long long>> yes(m, vector<long long>(m, 0));',
        '    vector<vector<long long>> no(m, vector<long long>(m, 0));',
        '    for (int a = 0; a < m; a++) {',
        '        yes[a][a] = s[2 * a] == \'T\';',
        '        no[a][a] = s[2 * a] == \'F\';',
        '    }',
        '    for (int len = 2; len <= m; len++) {',
        '        for (int a = 0; a <= m - len; a++) {',
        '            int b = a + len - 1;',
        '            for (int k = a; k < b; k++) {',
        '                long long ly = yes[a][k], ln = no[a][k];',
        '                long long ry = yes[k + 1][b], rn = no[k + 1][b];',
        '                char sign = s[2 * k + 1];',
        '                long long good = ly * rn + ln * ry;             // ^',
        '                if (sign == \'&\') good = ly * ry;',
        '                if (sign == \'|\') good = ly * ry + ly * rn + ln * ry;',
        '                long long all = (ly + ln) * (ry + rn);',
        '                yes[a][b] = (yes[a][b] + good) % mod;',
        '                no[a][b] = (no[a][b] + all - good) % mod;',
        '            }',
        '        }',
        '    }',
        '    return yes[0][m - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What splits the expression into two free parts?',
          answer: 'The sign that is worked out last.',
          choices: [
            { text: 'The last sign that is worked out', why: 'Left and right of it, brackets can be set on their own.', right: true },
            { text: 'The first sign that is worked out', why: 'Then what is left is still one expression.' },
            { text: 'The sign in the middle', why: 'Any sign can be the last one.' }
          ],
          code: ['for each piece: try each sign as the last one, and add up the ways'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each piece, from short to long, go through all its signs.',
          choices: [
            { text: 'Pieces from short to long, and all signs in each', why: 'Left and right sides are shorter, so they are ready.', right: true },
            { text: 'The signs from left to right, once', why: 'That would be only one way to set brackets.' },
            { text: 'All ways to set brackets', why: 'With $15$ signs there are more than nine million.' }
          ],
          code: ['for each piece, short pieces first:', '  for each sign in it as the last one:', '    count the ways'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why do you multiply the numbers of both sides?',
          answer: 'Each way on the left can go with each way on the right.',
          choices: [
            { text: 'Every pair of ways is possible', why: 'So it is a product. Different last signs are then added up.', right: true },
            { text: 'Because `&` is a kind of product', why: 'You multiply for `|` and `^` as well.' },
            { text: 'To make the number large', why: 'It is about counting pairs.' }
          ],
          code: ['for each piece, short pieces first:', '  for each sign in it as the last one:', '    true = pairs of left and right ways that make it true', '    add true to the ways of this piece'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Is it enough to count the ways that lead to true?',
          answer: 'It is not: `^` and `|` also need the ways that lead to false.',
          choices: [
            { text: 'You need both numbers for each piece', why: '"Either or" is true for true with false.', right: true },
            { text: 'True is enough', why: 'That works only if all signs are `&`.' },
            { text: 'You need the bracketed texts', why: 'Their number is enough.' }
          ],
          code: [plan[0], '  yes and no: two numbers for each piece', plan[2], plan[3], plan[4], '      true = pairs that make it true', plan[8], plan[9]],
          added: [0, 1, 4, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which pairs make `|` true?',
          answer: 'All but false with false.',
          choices: [
            { text: 'true/true, true/false and false/true', why: 'One true side is enough.', right: true },
            { text: 'Only true/true', why: 'That is `&`.' },
            { text: 'Only true/false and false/true', why: 'That is `^`.' }
          ],
          code: [plan[0], '  yes and no: two numbers for each piece', ...plan.slice(2)],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What are the numbers for a single `F`?',
          answer: 'True in $0$ ways, false in $1$ way.',
          choices: [
            { text: '$0$ ways and $1$ way', why: 'A single value has just one result.', right: true },
            { text: '$1$ way and $0$ ways', why: 'That is right for `T`.' },
            { text: '$0$ and $0$', why: 'Then every product with it would be $0$.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        const items = [...s].map((val, id) => ({ id, val }));
        const at = items.filter((x) => x.id % 2 === 0).map((x) => x.id);
        const yes = {};
        const no = {};
        const key = (i, j) => `${i}-${j}`;
        const field = (i, j) => (i > j ? '' : yes[key(i, j)] === undefined ? '·' : `${yes[key(i, j)]}/${no[key(i, j)]}`);
        const push = (on, o) => steps.push({ items, grid: { rows: [[{ id: 'h', val: 'T/F' }, ...at.map((j) => ({ id: `h${j}`, val: `to ${j / 2}` }))], ...at.map((i) => [{ id: `r${i}`, val: `from ${i / 2}` }, ...at.map((j) => ({ id: key(i, j), val: field(i, j) }))])], active: on.map(([i, j]) => [i / 2 + 1, j / 2 + 1]), done: [] }, ...o });
        for (const i of at) { yes[key(i, i)] = s[i] === 'T' ? 1 : 0; no[key(i, i)] = s[i] === 'F' ? 1 : 0; }
        const first = { say: 'Count the values from 0. Each field says: ways to get true / ways to get false. A single value has just one way.', pseudoLine: 1, cppLine: [9, 10, 11] };
        if (n === 1) first.ask = ask(`In how many ways is "${s}" true?`, [yes['0-0'], s === 'T' ? 'It is true already.' : 'It is false, and brackets do not change that.', true], [1 - yes['0-0'], s === 'T' ? 'It is true already.' : 'It is false, and brackets do not change that.'], [2, 'There is only one value.']);
        push(at.map((i) => [i, i]), first);
        let asks = 0;
        for (let len = 3; len <= n; len += 2) {
          for (let i = 0; i + len <= n; i += 2) {
            const j = i + len - 1;
            let [y, f] = [0, 0];
            for (let k = i + 1; k < j; k += 2) {
              const [ly, ln, ry, rn] = [yes[key(i, k - 1)], no[key(i, k - 1)], yes[key(k + 1, j)], no[key(k + 1, j)]];
              const good = truth(s[k], ly, ln, ry, rn);
              const all = (ly + ln) * (ry + rn);
              const o = { range: [i, j], active: [k], say: `${s.slice(i, k)}  ${s[k]}  ${s.slice(k + 1, j + 1)}: left true/false ${ly}/${ln}, right ${ry}/${rn}. ${rule[s[k]][0].toUpperCase()}${rule[s[k]].slice(1)}.`.replace(/ {2}/g, ' '), pseudoLine: k === i + 1 ? [2, 3, 4] : [3, 4], cppLine: k === i + 1 ? [13, 14, 15, 16, 17, 18] : [16, 17, 18] };
              if (asks < 3 && ((len === 3 && asks < 1) || (len > 3 && len < n && asks < 2 && all > 1) || (len === n && k === j - 1))) {
                asks++;
                o.ask = ask('How many ways are true with this sign as the last one?', [good, `${sum[s[k]](ly, ln, ry, rn)} = ${good}.`, true], [all - good, 'These are the ways that are false.'], [all, 'These are all ways, true and false.'], [good + 1, 'Count the pairs once more.'], [good + 2, 'Count the pairs once more.']);
              }
              push([[i, k - 1], [k + 1, j]], o);
              [y, f] = [y + good, f + all - good];
              yes[key(i, j)] = y;
              no[key(i, j)] = f;
              const line = { '&': [5, 21], '|': [6, 22], '^': [7, 20] }[s[k]];
              push([[i, j]], { range: [i, j], active: [k], say: `True: ${sum[s[k]](ly, ln, ry, rn)} = ${good}. False: ${all - good}. The piece ${s.slice(i, j + 1)} now has ${y}/${f}.`, pseudoLine: [line[0], 8], cppLine: [line[1], 23, 24, 25] });
            }
          }
        }
        const result = yes[key(0, n - 1)] % BIG;
        push([[0, n - 1]], { range: [0, n - 1], say: `The whole expression is true in ${result} ${result === 1 ? 'way' : 'ways'}.`, pseudoLine: 9, cppLine: 29, result });
        return steps;
      }
    }
  ],
  slips: [
    'Counting only the ways to get true. `^` and `|` need the other number as well.',
    'Adding the two sides instead of multiplying them.',
    'Mixing up values and signs. Value $a$ stands at place $2a$, the sign after it at place $2a + 1$.'
  ],
  quiz: [
    {
      q: 'All signs are `&`, and one value is `F`. What is the answer?',
      choices: [
        { text: '$0$', why: 'One false value makes every "and" false in the end.', right: true },
        { text: '$1$', why: 'Brackets never make the false value disappear.' },
        { text: 'It depends on the place of the `F`', why: 'It gets into the result from any place.' }
      ]
    },
    {
      q: 'In how many ways can you set brackets in an expression with three signs?',
      choices: [
        { text: '$5$', why: 'Last sign first: $2$ ways, in the middle $1$, last: $2$.', right: true },
        { text: '$6$', why: 'Those are the orders of the signs. Two of them give the same brackets.' },
        { text: '$3$', why: 'That is the number of last signs, but the rest has choices as well.' }
      ]
    },
    {
      q: 'Why is there no `mod` added in the line for `no`?',
      choices: [
        { text: 'There the products are full numbers, so `all` is never smaller than `good`', why: 'The rest is taken only at the end of the line.', right: true },
        { text: 'It was forgotten', why: 'Compare `all` and `good`: one is a part of the other.' },
        { text: 'Negative numbers do not matter', why: 'They would give a wrong rest.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: 'For each pair of start and end you try all signs in between.',
    space: '$O(n^2)$',
    spaceExplain: 'Two numbers for each piece.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/different-ways-to-evaluate-a-boolean-expression',
    blog: null
  }
};
