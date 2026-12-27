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
  'procedure isOdd(n):',
  '  last = n AND 1',
  '  return last == 1'
];

export default {
  slug: 'check-if-a-number-is-odd-or-not',
  topic: 'bit-manipulation',
  title: 'Check if a Number is Odd or Not',
  summary: 'Is the number $n$ odd? Find out by looking at a single bit.',
  defaultInput: { n: 13 },
  extraInputs: [{ n: 0 }, { n: 1 }, { n: 20 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 60) };
  },
  expected({ n }) {
    return n % 2 === 1;
  },
  cppTest: [
    'int main() {',
    '  for (int n = 0; n < 3000; ++n) if (isOdd(n) != (n % 2 == 1)) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You need not divide. The answer is written in the last bit already.',
    uses: [
      { title: 'The first bit trick', detail: 'Many tricks begin with "combine with $1$ to see the last bit".' },
      { title: 'Taking turns', detail: 'Rounds $1, 3, 5, \\ldots$ belong to one player, the even ones to the other.' }
    ]
  },
  story: {
    title: 'Weights of $1, 2, 4, 8, \\ldots$',
    text: 'A number in binary is a sum of weights: $1$, $2$, $4$, $8$ and so on, each used at most once. All weights apart from the first are even, and even numbers add up to something even. So only the weight $1$ can make the sum odd. Is it used or not? That is the last bit.'
  },
  guessFirst: {
    question: 'In binary, $n$ is $110100$. Is it odd?',
    choices: ['It is', 'It is not', 'You must compute it first'],
    correctIndex: 1,
    explanation: 'The last bit is $0$, so the weight $1$ is not used.'
  },
  onlyOneNote: 'The remainder of $n$ divided by $2$ tells the same. Good compilers turn it into this very look at the last bit.',
  approaches: [
    {
      id: 'last-bit',
      name: 'Look at the last bit',
      wasteful: null,
      idea: 'Combine $n$ with $1$ by AND. All bits but the last become $0$. What remains is the last bit.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'bool isOdd(int n) {',
        '    int last = n & 1;',
        '    return last == 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which weight decides whether the sum is odd?',
          answer: 'Only the weight $1$.',
          choices: [
            { text: 'The weight $1$', why: 'All other weights are even.', right: true },
            { text: 'The largest weight', why: 'It is even, unless the number is $1$.' },
            { text: 'The number of weights used', why: '$2 + 4$ uses two and $2 + 1$ also uses two.' }
          ],
          code: ['is the last bit 1?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. One look is enough.',
          choices: [
            { text: 'Nothing', why: 'The last bit is found in one step.', right: true },
            { text: 'One step for each bit', why: 'The other bits do not matter.' },
            { text: 'Subtract $2$ until little is left', why: 'It works, but takes $n / 2$ steps.' }
          ],
          code: ['get the last bit of n', 'is it 1?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you get the last bit?',
          answer: '`n AND 1`.',
          choices: [
            { text: '`n AND 1`', why: '$1$ has only its last bit on, so only that place can survive.', right: true },
            { text: '`n OR 1`', why: 'That switches the last bit on, whatever it was.' },
            { text: '`n XOR n`', why: 'That is always $0$.' }
          ],
          code: ['last = n AND 1', 'is it 1?'],
          added: [0]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The last bit.',
          choices: [
            { text: '`last`', why: 'It is $0$ or $1$.', right: true },
            { text: 'All bits', why: 'One of them is enough.' },
            { text: 'The half of $n$', why: 'It is not asked.' }
          ],
          code: ['procedure isOdd(n):', '  last = n AND 1', '  return whether last is 1'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is $n$ odd?',
          answer: 'When `last` is $1$.',
          choices: [
            { text: '`last == 1`', why: 'Then the weight $1$ is used.', right: true },
            { text: '`last == 0`', why: 'Then all weights used are even.' },
            { text: '`last == n`', why: 'That is only true for $0$ and $1$.' }
          ],
          code: plan,
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Is $0$ odd?',
          answer: 'It is even. All its bits are $0$.',
          choices: [
            { text: 'It is even', why: 'The last bit is $0$.', right: true },
            { text: 'It is odd', why: '$0 = 2 \\cdot 0$.' },
            { text: 'It is neither', why: 'Every whole number is one of the two.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ n }) {
        const last = n % 2;
        const grid = (more, on) => table([['n', n], ...more], on);
        return [
          { items: [], grid: grid([], []), vars: { n }, say: `n is ${n}. On top you see what each bit is worth.`, pseudoLine: 0, cppLine: 0 },
          { items: [], grid: grid([['1', 1]], [[0, 0], [1, 0]]), vars: { n }, say: 'Combine n with 1. AND keeps a bit only if it is on in both.', pseudoLine: 1, cppLine: 1, ask: ask(`What is ${n} AND 1?`, [`${last}`, `The last bit of ${n} is ${last}, and all other places are 0 in the number 1.`, true], [`${1 - last}`, 'Look at the last bit of n.'], n > 1 ? [`${n}`, 'Only the last place can survive.'] : [`${n + 2}`, 'AND can only switch bits off.']) },
          { items: [], grid: grid([['1', 1], ['AND', last]], [[2, 0]]), vars: { n, last }, say: `Only the last bit is left: ${last}.`, pseudoLine: 1, cppLine: 1 },
          { items: [], grid: grid([['1', 1], ['AND', last]], [[2, 0]]), vars: { n, last }, say: last ? `It is 1, so ${n} is odd.` : `It is 0, so ${n} is even.`, pseudoLine: 2, cppLine: 2, result: last === 1 }
        ];
      }
    }
  ],
  slips: [
    'Writing `n & 1 == 1` in C++. The comparison is done first there, so brackets are needed.',
    'Mixing up `&` with `&&`.',
    'Using OR, which switches the last bit on instead of reading it.'
  ],
  quiz: [
    {
      q: 'What does `n AND 3` show?',
      choices: [
        { text: 'The last two bits', why: 'The number $3$ is $11$ in binary.', right: true },
        { text: 'Whether $n$ is a multiple of $3$', why: 'Bits show multiples of $2, 4, 8$ and so on.' },
        { text: 'The third bit', why: 'For that one you need the number $4$.' }
      ]
    },
    {
      q: '$n$ is odd. What is `n XOR 1`?',
      choices: [
        { text: '$n - 1$', why: 'The last bit goes from $1$ to $0$.', right: true },
        { text: '$n + 1$', why: 'That holds for even numbers.' },
        { text: '$0$', why: 'Only for $n = 1$.' }
      ]
    },
    {
      q: 'What is `n >> 1` for $n = 13$?',
      choices: [
        { text: '$6$', why: 'The last bit falls off: that is halving, rounded down.', right: true },
        { text: '$7$', why: 'It rounds down.' },
        { text: '$26$', why: 'That is a shift to the left.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'One step for any $n$.',
    space: '$O(1)$',
    spaceExplain: 'One number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-a-number-is-odd-or-not',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/check-even-or-odd'
  }
};
