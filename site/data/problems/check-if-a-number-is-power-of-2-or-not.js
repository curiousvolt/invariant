// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// Rows of bits, each as [name, number]; the bits at the places in `on` are lit.
const table = (list, on = []) => {
  const wide = Math.max(4, ...list.map(([, x]) => (x || 0).toString(2).length));
  const rows = [['worth', ...Array.from({ length: wide }, (_, k) => 2 ** (wide - 1 - k))], ...list.map(([name, x]) => [name, ...Array.from({ length: wide }, (_, k) => (x >> (wide - 1 - k)) & 1)])];
  return { rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active: on.map(([r, place]) => [r + 1, wide - place]), done: [] };
};

const plan = [
  'procedure isPowerOfTwo(n):',
  '  if n <= 0: return false',
  '  rest = n AND (n - 1)',
  '  return rest == 0'
];

export default {
  slug: 'check-if-a-number-is-power-of-2-or-not',
  topic: 'bit-manipulation',
  title: 'Check if a Number is Power of 2 or Not',
  summary: 'Is $n$ one of the numbers $1, 2, 4, 8, 16, \\ldots$? Answer without a loop.',
  defaultInput: { n: 16 },
  extraInputs: [{ n: 0 }, { n: 1 }, { n: 12 }, { n: 7 }],
  makeInput() {
    return { n: Math.random() < 0.5 ? 2 ** Math.floor(Math.random() * 6) : 1 + Math.floor(Math.random() * 60) };
  },
  expected({ n }) {
    let p = 1;
    while (p < n) p *= 2;
    return p === n;
  },
  cppTest: [
    'int main() {',
    '  int p = 1;',
    '  if (isPowerOfTwo(0) || isPowerOfTwo(-8) || !isPowerOfTwo(1 << 30)) return 1;',
    '  for (int n = 1; n < 5000; ++n) { while (p < n) p *= 2; if (isPowerOfTwo(n) != (p == n)) return 1; }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In binary, a power of two looks very lonely: a single $1$ and nothing but zeros.',
    uses: [
      { title: 'Sizes in memory', detail: 'Tables often have a power of two as their size, and programs test that.' },
      { title: 'Cups with two teams at a time', detail: 'If the number of teams is a power of two, nobody has to skip a round.' }
    ]
  },
  story: {
    title: 'One lamp in a row',
    text: 'Think of the bits as lamps. A power of two has exactly one lamp on. Subtract $1$, and this lamp goes off while all lamps to its right go on. So $n$ and $n - 1$ have no lamp on in common, and AND gives $0$. If a second lamp is on further to the left, it stays on in both, and AND cannot give $0$.'
  },
  guessFirst: {
    question: 'What is $8$ AND $7$?',
    choices: ['$0$', '$7$', '$15$'],
    correctIndex: 0,
    explanation: '$1000$ and $0111$ have no $1$ at the same place.'
  },
  onlyOneNote: 'You could also halve $n$ as long as it is even and see whether $1$ is left. That takes a loop with one round per bit.',
  approaches: [
    {
      id: 'take-off-one',
      name: 'Take off the lowest $1$',
      wasteful: null,
      idea: '`n AND (n - 1)` removes the lowest $1$ of $n$. If nothing is left, there was only one.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'bool isPowerOfTwo(int n) {',
        '    if (n <= 0) {',
        '        return false;',
        '    }',
        '    int rest = n & (n - 1);',
        '    return rest == 0;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do $1, 2, 4, 8$ look like in binary?',
          answer: 'One $1$, followed by zeros.',
          choices: [
            { text: 'Exactly one $1$', why: 'Doubling only adds a $0$ at the end.', right: true },
            { text: 'Only $1$s', why: 'These are $1, 3, 7, 15$.' },
            { text: 'A $1$ at the end', why: 'These are the odd numbers.' }
          ],
          code: ['does n have exactly one 1 in binary?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Must all $1$s be counted?',
          answer: 'You only need to know whether more than one is there.',
          choices: [
            { text: 'It is enough to remove one and look', why: 'If something is left, there were more.', right: true },
            { text: 'All must be counted', why: 'It works, but is more work.' },
            { text: 'Only the first bit matters', why: '$12 = 1100$ starts with a $1$ too.' }
          ],
          code: ['remove one 1 from n', 'is nothing left?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you remove the lowest $1$?',
          answer: '`n AND (n - 1)`.',
          choices: [
            { text: '`n AND (n - 1)`', why: 'Subtracting $1$ switches off the lowest $1$ and changes only places to its right.', right: true },
            { text: '`n - 1`', why: 'That switches other bits on.' },
            { text: '`n AND 1`', why: 'That reads the last bit.' }
          ],
          code: ['rest = n AND (n - 1)', 'is rest 0?'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'What is left of $n$.',
          choices: [
            { text: '`rest`', why: 'It is $n$ without its lowest $1$.', right: true },
            { text: 'A counter', why: 'Nobody counts.' },
            { text: 'All powers of two', why: 'They are not needed.' }
          ],
          code: ['procedure isPowerOfTwo(n):', '  rest = n AND (n - 1)', '  return whether rest is 0'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the answer `true`?',
          answer: 'When `rest` is $0$.',
          choices: [
            { text: '`rest == 0`', why: 'Then there was only one $1$.', right: true },
            { text: '`rest == 1`', why: 'Then $n$ had two $1$s, like $3$ or $5$.' },
            { text: '`rest == n`', why: 'That happens only for $0$.' }
          ],
          code: ['procedure isPowerOfTwo(n):', '  rest = n AND (n - 1)', '  return rest == 0'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about $n = 0$?',
          answer: '`0 AND anything` is $0$, but $0$ is not a power of two. It needs its own line.',
          choices: [
            { text: 'It must be ruled out first', why: 'Otherwise the test would say `true`.', right: true },
            { text: 'It is a power of two', why: 'The smallest one is $1$.' },
            { text: 'The test handles it', why: '`rest` would be $0$, and the answer would be wrong.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const push = (rows, on, o) => steps.push({ items: [], grid: table([['n', n], ...rows], on), vars: { n }, ...o });
        push([], [], { say: `n is ${n}. On top you see what each bit is worth.`, pseudoLine: 0, cppLine: 0 });
        push([], [], { say: n > 0 ? 'n is larger than 0.' : 'n is 0.', pseudoLine: 1, cppLine: 1, ...(n > 0 ? {} : { ask: ask('Is 0 a power of two?', ['It is not', 'The smallest power of two is 1.', true], ['It is', 'Doubling 1 never leads to 0.'], ['It depends', '0 is never one of 1, 2, 4, 8.']) }) });
        if (n <= 0) {
          push([], [], { say: 'The answer is false.', pseudoLine: 1, cppLine: 2, result: false });
          return steps;
        }
        const low = Math.log2(n & -n);
        const rest = n & (n - 1);
        push([['n - 1', n - 1]], [[0, low], [1, low]], { say: `n - 1 is ${n - 1}. The lowest 1 has gone off, and the places to its right went on.`, pseudoLine: 2, cppLine: 4, ask: ask(`Which places are on in both ${n} and ${n - 1}?`, [rest ? `Only those that make ${rest}` : 'None', rest ? 'Everything left of the lowest 1 is the same in both.' : 'n has only one 1, and it is off in n - 1.', true], rest ? ['None', 'n has another 1 further to the left.'] : [`The one worth ${n}`, 'It is off in n - 1.'], ['All of them', 'The lowest 1 of n is off in n - 1.']) });
        push([['n - 1', n - 1], ['AND', rest]], [[2, low]], { say: `${n} AND ${n - 1} is ${rest}.`, pseudoLine: 2, cppLine: 4, vars: { n, rest } });
        push([['n - 1', n - 1], ['AND', rest]], [], { say: rest ? `Something is left, so ${n} has more than one 1. It is not a power of 2.` : `Nothing is left, so ${n} had only one 1. It is a power of 2.`, pseudoLine: 3, cppLine: 5, vars: { n, rest }, result: rest === 0 });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting $n = 0$. The test alone would say `true`.',
    'Leaving out the brackets in `(n & (n - 1)) == 0`. In C++ the comparison would be done first.',
    'Testing only whether $n$ is even. $6$ is even too.'
  ],
  quiz: [
    {
      q: 'Which number has the most $1$s among those below $16$?',
      choices: [
        { text: '$15$', why: 'It is $1111$.', right: true },
        { text: '$8$', why: 'It has just one.' },
        { text: '$14$', why: 'It is $1110$, one less than $15$ has.' }
      ]
    },
    {
      q: 'What is `12 AND 11`?',
      choices: [
        { text: '$8$', why: '$1100$ without its lowest $1$ is $1000$.', right: true },
        { text: '$0$', why: '$12$ has two $1$s.' },
        { text: '$11$', why: 'Bits that are off in $12$ are off in the answer.' }
      ]
    },
    {
      q: 'You repeat `n = n AND (n - 1)` until $n$ is $0$. What does the number of rounds tell?',
      choices: [
        { text: 'How many $1$s $n$ had', why: 'Each round removes one.', right: true },
        { text: 'How many bits $n$ had', why: 'Zeros are skipped.' },
        { text: 'The value of $n$', why: 'For $16$ it takes only one round.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'One subtraction and one AND.',
    space: '$O(1)$',
    spaceExplain: 'One number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-a-number-is-power-of-2-or-not',
    blog: null
  }
};
