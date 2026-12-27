// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// Rows of bits, each as [name, number]; the rows in `on` are lit.
const table = (list, wide, on = []) => {
  const rows = [['', ...Array.from({ length: wide }, (_, k) => 2 ** (wide - 1 - k))], ...list.map(([name, x]) => [name, ...Array.from({ length: wide }, (_, k) => (x >> (wide - 1 - k)) & 1)])];
  return { rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active: on.flatMap((r) => Array.from({ length: wide }, (_, k) => [r + 1, k + 1])), done: [] };
};

const plan = [
  'procedure swapNumbers(a, b):',
  '  a = a XOR b',
  '  b = a XOR b',
  '  a = a XOR b',
  '  return a, b'
];

export default {
  slug: 'swap-two-numbers',
  topic: 'bit-manipulation',
  title: 'Swap Two Numbers',
  summary: 'Two variables hold the numbers $a$ and $b$. Swap them without using a third variable.',
  defaultInput: { a: 5, b: 9 },
  extraInputs: [{ a: 6, b: 6 }, { a: 0, b: 7 }, { a: 12, b: 3 }],
  makeInput() {
    const a = 1 + Math.floor(Math.random() * 15);
    return { a, b: 1 + ((a + Math.floor(Math.random() * 14)) % 15) };
  },
  expected({ a, b }) {
    return [b, a];
  },
  cppTest: [
    'int main() {',
    '  for (int a = -40; a < 40; ++a) for (int b = -40; b < 40; ++b) if (swapNumbers(a, b) != vector<int>{b, a}) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two full glasses, no empty third one, and still the drinks change places.',
    uses: [
      { title: 'What XOR can do', detail: 'XOR stores the difference of two numbers. With the difference and one number you get the other.' },
      { title: 'A classic riddle', detail: 'In daily work a third variable is clearer and just as fast. The value is in understanding why this works.' }
    ]
  },
  story: {
    title: 'Keep the difference',
    text: 'XOR marks the places where two numbers differ. If you know $a$ and all the places where $b$ differs from it, you can build $b$: flip just these places. The same marks lead from $b$ back to $a$. So first replace $a$ by the marks. Then flip them in $b$, and out comes the old $a$. Flip them once more, and out comes the old $b$.'
  },
  guessFirst: {
    question: 'What is $5$ XOR $9$ XOR $9$?',
    choices: ['$5$', '$9$', '$0$'],
    correctIndex: 0,
    explanation: 'Flipping the same places twice changes nothing.'
  },
  onlyOneNote: 'With `a = a + b`, `b = a - b`, `a = a - b` it works too, but the sum may become too large for the type.',
  approaches: [
    {
      id: 'three-xors',
      name: 'Three times XOR',
      wasteful: null,
      idea: 'Store the XOR of both in the first variable. With it, turn the second number into the first, and then the first into the second.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> swapNumbers(int a, int b) {',
        '    a = a ^ b;',
        '    b = a ^ b;',
        '    a = a ^ b;',
        '    return {a, b};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why does `a = b`, `b = a` not work?',
          answer: 'After the first line, the old $a$ is gone.',
          choices: [
            { text: 'The old $a$ is lost', why: 'Both variables then hold $b$.', right: true },
            { text: 'The order is wrong', why: 'The other order loses $b$.' },
            { text: 'It works', why: 'Both would hold the same number.' }
          ],
          code: ['keep the difference of both numbers, so that none is lost'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same XOR, three times. Only the target changes.',
          choices: [
            { text: 'The same operation three times', why: 'Store in `a`, then in `b`, then in `a`.', right: true },
            { text: 'One step per bit', why: 'XOR handles all bits at once.' },
            { text: 'Nothing, one step does it', why: 'One step changes only one variable.' }
          ],
          code: ['a = difference', 'b = old a', 'a = old b'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is (old $a$ XOR old $b$) XOR old $b$?',
          answer: 'Old $a$. The two $b$s cancel out.',
          choices: [
            { text: 'Old $a$', why: 'The same number twice cancels out.', right: true },
            { text: 'Old $b$', why: 'It appears twice and is gone.' },
            { text: '$0$', why: '$a$ appears only once and stays.' }
          ],
          code: ['a = a XOR b', 'b = a XOR b, which is the old a', 'a = the old b'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After the second line: what do the variables hold?',
          answer: '`a` the difference, `b` the old $a$.',
          choices: [
            { text: 'The difference and the old $a$', why: 'Together they are enough to get the old $b$.', right: true },
            { text: 'Both numbers, already swapped', why: '`a` still holds the difference.' },
            { text: 'The old $b$ and the difference', why: 'The old $b$ comes last.' }
          ],
          code: ['a = a XOR b', 'b = a XOR b', 'a = a XOR b'],
          added: [1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is there anything to decide?',
          answer: 'There is not. It works for all numbers.',
          choices: [
            { text: 'There is not', why: 'The three lines run in any case.', right: true },
            { text: 'Which number is larger', why: 'XOR does not care.' },
            { text: 'Whether both are positive', why: 'Negative numbers are bits too.' }
          ],
          code: ['procedure swapNumbers(a, b):', '  a = a XOR b', '  b = a XOR b', '  a = a XOR b'],
          added: [0]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Both numbers are equal. What happens?',
          answer: 'The difference is $0$, and both come back unchanged.',
          choices: [
            { text: 'It still works', why: '$0$ means that no place differs.', right: true },
            { text: 'Both become $0$', why: 'Only `a` is $0$ for a moment.' },
            { text: 'An error', why: 'XOR with itself is allowed.' }
          ],
          code: plan,
          added: [4]
        }
      ],
      generateSteps({ a, b }) {
        const [x, y] = [a, b];
        const d = x ^ y;
        const wide = Math.max(4, ...[x, y].map((v) => v.toString(2).length));
        const step = (now, on, o) => ({ items: [], grid: table([['a', now[0]], ['b', now[1]]], wide, on), vars: { a: now[0], b: now[1] }, ...o });
        const other = (right, ...pool) => pool.filter(([t], i) => t !== `${right}` && pool.findIndex(([u]) => u === t) === i).slice(0, 2);
        return [
          step([x, y], [], { say: `a is ${x}, b is ${y}.`, pseudoLine: 0, cppLine: 3 }),
          step([x, y], [0, 1], { say: 'XOR gives 1 where the two bits differ.', pseudoLine: 1, cppLine: 4, ask: ask(`What is ${x} XOR ${y}?`, [`${d}`, 'A place is on where exactly one of them has a 1.', true], ...other(d, [`${x | y}`, 'That is OR: places that are on in both are off in XOR.'], [`${x & y}`, 'That is AND.'], [`${d + 1}`, 'Compare the last bits again.'], [`${d + 2}`, 'Compare the bits worth 2 again.'])) }),
          step([d, y], [0], { say: `a now holds the difference, ${d}.`, pseudoLine: 1, cppLine: 4 }),
          step([d, y], [0, 1], { say: 'Now b = a XOR b.', pseudoLine: 2, cppLine: 5, ask: ask(`${d} XOR ${y} is the old a XOR the old b XOR the old b. What is it?`, [`${x}`, 'The old b appears twice and cancels out, so the old a is left.', true], ...other(x, [`${y}`, 'It appears twice, so it cancels out.'], [`${d}`, 'That is the difference itself.'], ['0', 'The old a appears only once.'], [`${x + 1}`, 'The old a comes back exactly.'], [`${x + 2}`, 'The old a comes back exactly.'])) }),
          step([d, x], [1], { say: `b holds ${x}, the old a.`, pseudoLine: 2, cppLine: 5 }),
          step([y, x], [0], { say: `a = a XOR b: ${d} XOR ${x} is ${y}, the old b.`, pseudoLine: 3, cppLine: 6 }),
          step([y, x], [], { say: `Swapped: a is ${y}, b is ${x}.`, pseudoLine: 4, cppLine: 7, result: [y, x] })
        ];
      }
    }
  ],
  slips: [
    'Mixing up the order of the three lines.',
    'Using it on one and the same variable, for instance `x[i]` and `x[j]` with $i = j$. Then the first line makes it $0$, and it stays $0$.',
    'Reading `^` as "to the power of". In C++ it means XOR.'
  ],
  quiz: [
    {
      q: 'What is $x$ XOR $0$?',
      choices: [
        { text: '$x$', why: 'Nothing is flipped.', right: true },
        { text: '$0$', why: 'That is $x$ XOR $x$.' },
        { text: '$1$', why: 'Only for $x = 1$.' }
      ]
    },
    {
      q: 'You know $a$ XOR $b = 6$ and $a = 5$. What is $b$?',
      choices: [
        { text: '$3$', why: '$6$ XOR $5$ is $110$ XOR $101 = 011$.', right: true },
        { text: '$1$', why: 'XOR is not subtraction.' },
        { text: '$11$', why: 'XOR is not addition.' }
      ]
    },
    {
      q: 'What is the safest way in real programs?',
      choices: [
        { text: 'A third variable, or a ready-made `swap`', why: 'It is clear and works even for the same variable.', right: true },
        { text: 'Always the three XORs', why: 'It is not faster and fails for one variable with itself.' },
        { text: 'Adding and subtracting', why: 'The sum can become too large.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Three steps.',
    space: '$O(1)$',
    spaceExplain: 'Only the two variables themselves.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/swap-two-numbers',
    blog: null
  }
};
