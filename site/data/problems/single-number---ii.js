// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure single(a):',
  '  answer = 0',
  '  for bit from 0 to 31:',
  '    count = 0',
  '    for each x in a:',
  '      if this bit of x is on: count = count + 1',
  '    if count mod 3 != 0:',
  '      switch this bit of answer on',
  '  return answer'
];

export default {
  slug: 'single-number---ii',
  topic: 'bit-manipulation',
  title: 'Single Number - II',
  summary: 'In the array $a$ every number appears three times, except for one that appears once. Find it without storing all counts. In this lesson the numbers are small, so only the first few bits are shown.',
  defaultInput: { a: [5, 3, 5, 6, 5, 3, 3] },
  extraInputs: [{ a: [4] }, { a: [2, 2, 7, 2] }, { a: [1, 6, 1, 1] }],
  makeInput() {
    const pool = Array.from({ length: 7 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const more = pool.slice(0, 1 + Math.floor(Math.random() * 2));
    return { a: [...more, ...more, ...more, pool[5]].sort(() => Math.random() - 0.5) };
  },
  expected({ a }) {
    return a.find((x) => a.indexOf(x) === a.lastIndexOf(x));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> a;',
    '    int one = rand() % 1000 - 500;',
    '    a.push_back(one);',
    '    for (int i = 0; i < rand() % 6; ++i) { int x = (i % 2 ? 1000 : -1000) * (i + 1); for (int k = 0; k < 3; ++k) a.push_back(x); }',
    '    for (int i = (int)a.size() - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (single(a) != one) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Pairs cancel out with XOR. Triples do not. So count, but count bits instead of numbers.',
    uses: [
      { title: 'One place at a time', detail: 'A hard question about whole numbers can become an easy one for each single bit.' },
      { title: 'Any group size', detail: 'The same plan works when the others appear $5$ or $7$ times. Only the divisor changes.' }
    ]
  },
  story: {
    title: 'Voting on each lamp',
    text: 'Every number votes for some lamps, namely for its bits that are on. Look at one lamp and count its votes. The numbers that come three times bring $3$ votes each or none. So their votes make a multiple of $3$. If the count is not a multiple of $3$, one vote came from the single number. So this lamp is on in the answer. Ask each lamp in the same way.'
  },
  guessFirst: {
    question: 'For some bit, the count of $1$s is $7$. Is this bit on in the single number?',
    choices: ['It is', 'It is not', 'You cannot tell'],
    correctIndex: 0,
    explanation: '$7 = 3 + 3 + 1$. One vote is left over.'
  },
  onlyOneNote: 'You can also count each number in a map, which takes memory, or sort and look for the odd one. There is a shorter way with two variables that keep all counts mod $3$ at once. It is this plan, folded together.',
  approaches: [
    {
      id: 'count-bits',
      name: 'Count each bit',
      wasteful: null,
      idea: 'For each bit, count how many numbers have it on. If the count is not a multiple of $3$, the single number has it on.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int single(vector<int>& a) {',
        '    unsigned answer = 0;',
        '    for (int bit = 0; bit < 32; bit++) {',
        '        int count = 0;',
        '        for (int x : a) {',
        '            if ((x >> bit) & 1) {',
        '                count++;',
        '            }',
        '        }',
        '        if (count % 3 != 0) {',
        '            answer = answer | (1u << bit);',
        '        }',
        '    }',
        '    return (int)answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Three equal numbers: how often is a given bit on in them?',
          answer: 'Three times or not at all.',
          choices: [
            { text: '$3$ times or $0$ times', why: 'Equal numbers have equal bits.', right: true },
            { text: 'Once', why: 'If it is on in one, it is on in all three.' },
            { text: 'Any number of times', why: 'The three are the same.' }
          ],
          code: ['build the answer bit by bit from counts'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One round for each bit, and in it a walk through all numbers.',
          choices: [
            { text: 'Bits outside, numbers inside', why: 'Each bit is counted by itself.', right: true },
            { text: 'Only one walk through the numbers', why: 'With a single `count`, only one bit can be counted per walk.' },
            { text: 'One round per triple', why: 'You do not know where they are.' }
          ],
          code: ['for each bit:', '  count the numbers that have it on', '  decide this bit of the answer'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you do with the count?',
          answer: 'Look at the remainder when divided by $3$.',
          choices: [
            { text: 'Take it mod $3$', why: 'The triples vanish, and the vote of the single number is left.', right: true },
            { text: 'Take it mod $2$', why: 'That is right for pairs.' },
            { text: 'See whether it is $1$', why: 'Triples may have added to it.' }
          ],
          code: ['for each bit:', '  count = how many numbers have it on', '  if count mod 3 is not 0: this bit of the answer is on'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The answer so far and one count.',
          choices: [
            { text: '`answer` and `count`', why: 'The count starts anew for each bit.', right: true },
            { text: 'A count for each number', why: 'That is the map we want to avoid.' },
            { text: 'All bits of all numbers', why: 'They are read when needed.' }
          ],
          code: ['procedure single(a):', '  answer = 0', '  for each bit:', '    count = 0', '    for each x in a:', '      if this bit of x is on: count = count + 1', '    use count to decide this bit of answer', '  return answer'],
          added: [0, 1, 3, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the bit switched on in the answer?',
          answer: 'When `count mod 3` is not $0$.',
          choices: [
            { text: '`count mod 3 != 0`', why: 'Then it can only be $1$.', right: true },
            { text: '`count mod 3 == 0`', why: 'Then only triples have voted.' },
            { text: '`count > 0`', why: 'A triple alone gives $3$.' }
          ],
          code: plan,
          added: [6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why go up to bit $31$?',
          answer: 'An `int` has $32$ bits, and the top one makes a number negative.',
          choices: [
            { text: 'So that negative numbers come out right', why: 'Their top bit is on and must be counted too.', right: true },
            { text: 'Because the array may have $32$ numbers', why: 'The loop is about bits.' },
            { text: 'So that the loop ends', why: 'It would end with any bound.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ a }) {
        const steps = [];
        const wide = Math.max(3, ...a.map((x) => x.toString(2).length));
        const counts = Array(wide).fill('·');
        const answer = Array(wide).fill('·');
        let asks = 0;
        const push = (col, o, last = false) => {
          const head = ['worth', ...Array.from({ length: wide }, (_, k) => 2 ** (wide - 1 - k))];
          const rows = [head, ...a.map((x) => [`${x}`, ...x.toString(2).padStart(wide, '0')]), ['count', ...counts], ['answer', ...answer]];
          const active = col === null ? [] : last ? [[a.length + 2, col + 1]] : [...a.map((_, r) => [r + 1, col + 1]), [a.length + 1, col + 1]];
          steps.push({ items: [], grid: { rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done: [] }, vars: {}, ...o });
        };
        push(null, { say: 'Each row is one number in binary. The answer has no bits yet.', pseudoLine: 1, cppLine: 4 });
        let total = 0;
        for (let bit = 0; bit < wide; bit++) {
          const col = wide - 1 - bit;
          const count = a.filter((x) => (x >> bit) & 1).length;
          counts[col] = count;
          const on = count % 3 !== 0;
          const o = { say: `The bit worth ${2 ** bit} is on in ${count} ${count === 1 ? 'number' : 'numbers'}.`, vars: { bit, count }, pseudoLine: [2, 3, 4, 5], cppLine: [5, 6, 7, 8, 9] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The count for the bit worth ${2 ** bit} is ${count}. What does it say about the single number?`, ['This bit is on', on ? `${count} divided by 3 leaves 1: one vote is left over.` : `${count} is a multiple of 3.`, on], ['This bit is off', on ? `${count} divided by 3 leaves 1.` : count ? `${count} is a multiple of 3, so only triples have voted.` : 'Nobody has this bit on.', !on], ['Nothing', 'The remainder mod 3 settles it.']);
          }
          push(col, o);
          answer[col] = on ? 1 : 0;
          if (on) total += 2 ** bit;
          push(col, { say: on ? `${count} mod 3 is 1. Switch this bit on: the answer so far is ${total}.` : `${count} mod 3 is 0. This bit stays off.`, vars: { bit, count, answer: total }, pseudoLine: on ? [6, 7] : 6, cppLine: on ? [12, 13] : 12 }, true);
        }
        push(null, { say: `All higher bits are off in every number. The single number is ${total}.`, vars: { answer: total }, pseudoLine: 8, cppLine: 16, result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Using XOR over everything. Three equal numbers leave one of them.',
    'Not setting `count` back to $0$ for each bit.',
    'Stopping before bit $31$. Negative numbers then come out wrong.'
  ],
  quiz: [
    {
      q: 'The others appear $5$ times each. What changes?',
      choices: [
        { text: '`mod 3` becomes `mod 5`', why: 'Each of them brings $5$ votes or none.', right: true },
        { text: 'The loop needs $5$ rounds', why: 'The rounds are for the bits.' },
        { text: 'It does not work any more', why: 'It works for any group size.' }
      ]
    },
    {
      q: 'The array has $n$ numbers. About how many looks at a bit are made?',
      choices: [
        { text: '$32 \\cdot n$', why: 'Each bit of each number once.', right: true },
        { text: '$n^2$', why: 'Numbers are not compared with each other.' },
        { text: '$32$', why: 'For each bit, all numbers are asked.' }
      ]
    },
    {
      q: 'Can `count mod 3` be $2$ here?',
      choices: [
        { text: 'It cannot', why: 'The triples add multiples of $3$, and the single number adds at most $1$.', right: true },
        { text: 'It can', why: 'For that, the single number would need two votes.' },
        { text: 'Only for the top bit', why: 'All bits follow the same rule.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'For each of the $32$ bits one walk through the array.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/single-number---ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/single-number-ii'
  }
};
