// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// Rows of bits, each as [name, number]; the bits at the places in `on` are lit.
const table = (list, wide, on = []) => {
  const rows = [['worth', ...Array.from({ length: wide }, (_, k) => 2 ** (wide - 1 - k))], ...list.map(([name, x]) => [name, ...Array.from({ length: wide }, (_, k) => (x >> (wide - 1 - k)) & 1)])];
  return { rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active: on.map(([r, place]) => [r + 1, wide - place]), done: [] };
};

const plan = [
  'procedure minFlips(start, goal):',
  '  diff = start XOR goal',
  '  count = 0',
  '  while diff > 0:',
  '    diff = diff AND (diff - 1)',
  '    count = count + 1',
  '  return count'
];

export default {
  slug: 'minimum-bit-flips-to-convert-number',
  topic: 'bit-manipulation',
  title: 'Minimum Bit Flips to Convert Number',
  summary: 'One flip turns a single bit from $0$ to $1$ or from $1$ to $0$. How many flips are needed to turn the number `start` into the number `goal`?',
  defaultInput: { start: 10, goal: 7 },
  extraInputs: [{ start: 5, goal: 5 }, { start: 0, goal: 15 }, { start: 8, goal: 9 }],
  makeInput() {
    return { start: Math.floor(Math.random() * 32), goal: Math.floor(Math.random() * 32) };
  },
  expected({ start, goal }) {
    let count = 0;
    for (let i = 0; i < 20; i++) if (Math.floor(start / 2 ** i) % 2 !== Math.floor(goal / 2 ** i) % 2) count++;
    return count;
  },
  cppTest: [
    'int main() {',
    '  for (int a = 0; a < 200; ++a) for (int b = 0; b < 200; ++b) {',
    '    int want = 0;',
    '    for (int p = 1; p < 256; p *= 2) if (a / p % 2 != b / p % 2) ++want;',
    '    if (minFlips(a, b) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'How different are two numbers, seen bit by bit? Two tricks you know already answer it together.',
    uses: [
      { title: 'Errors on the line', detail: 'If a message arrives with a few flipped bits, this count tells how badly it was damaged.' },
      { title: 'Comparing pictures', detail: 'Two pictures turned into bits are alike if few bits differ.' }
    ]
  },
  story: {
    title: 'Two rows of switches',
    text: 'Below a row of switches lies a paper that shows how they should be set. A switch that is right stays as it is. A wrong one needs one flip, and no switch needs two. So count the wrong ones. XOR lays both rows on top of each other and leaves a $1$ at each wrong switch. And you know how to count $1$s.'
  },
  guessFirst: {
    question: 'From $1010$ to $0111$: how many places differ?',
    choices: ['$2$', '$3$', '$4$'],
    correctIndex: 1,
    explanation: 'All but the third place from the left.'
  },
  onlyOneNote: 'You can also compare the numbers bit by bit from the right. That looks at every place, not only at the different ones.',
  approaches: [
    {
      id: 'xor-and-count',
      name: 'XOR, then count the $1$s',
      wasteful: null,
      idea: '`start XOR goal` has a $1$ just where both differ. Remove these $1$s one by one and count.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'int minFlips(int start, int goal) {',
        '    int diff = start ^ goal;',
        '    int count = 0;',
        '    while (diff > 0) {',
        '        diff = diff & (diff - 1);',
        '        count++;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which bits must be flipped?',
          answer: 'Those that differ in both numbers.',
          choices: [
            { text: 'The ones that differ', why: 'Each of them needs exactly one flip.', right: true },
            { text: 'All of them', why: 'Equal bits are right already.' },
            { text: 'Only the $1$s of `start`', why: 'A $0$ may have to become a $1$.' }
          ],
          code: ['count the places where start and goal differ'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Remove one difference and count it.',
          choices: [
            { text: 'One round per different place', why: 'Equal places cost nothing.', right: true },
            { text: 'One round per number between both', why: 'It is about bits, not about counting from one to the other.' },
            { text: 'Two rounds, one per number', why: 'The XOR has joined both already.' }
          ],
          code: ['mark the places that differ', 'for each mark: count one'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you mark all different places in one step?',
          answer: 'With XOR.',
          choices: [
            { text: '`start XOR goal`', why: 'It gives $1$ where the two bits differ.', right: true },
            { text: '`start AND goal`', why: 'It gives $1$ where both are on.' },
            { text: '`start - goal`', why: 'With carries, the places get mixed up.' }
          ],
          code: ['diff = start XOR goal', 'while diff has a 1: remove the lowest one, count one'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The marks that are left, and the count.',
          choices: [
            { text: '`diff` and `count`', why: '`start` and `goal` are not needed after the XOR.', right: true },
            { text: 'The list of places', why: 'Only their number is asked.' },
            { text: 'The number after each flip', why: 'Nobody has to flip for real.' }
          ],
          code: ['procedure minFlips(start, goal):', '  diff = start XOR goal', '  count = 0', '  while diff has a 1:', '    remove the lowest 1 of diff', '    count = count + 1', '  return count'],
          added: [0, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'How is the lowest $1$ removed?',
          answer: '`diff AND (diff - 1)`.',
          choices: [
            { text: '`diff AND (diff - 1)`', why: 'You know it from counting set bits.', right: true },
            { text: '`diff - 1`', why: 'That switches lower places on.' },
            { text: '`diff XOR diff`', why: 'That removes all of them at once.' }
          ],
          code: plan,
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Both numbers are equal. What comes out?',
          answer: '$0$. The XOR is $0$, and the loop does not run.',
          choices: [
            { text: '$0$', why: 'Nothing differs.', right: true },
            { text: '$1$', why: 'There is nothing to flip.' },
            { text: 'The number of bits', why: 'Equal bits are not counted.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ start, goal }) {
        const steps = [];
        const wide = Math.max(4, start.toString(2).length, goal.toString(2).length);
        const all = start ^ goal;
        const total = [...all.toString(2)].filter((c) => c === '1').length;
        let [diff, count] = [all, 0];
        const push = (rows, on, o) => steps.push({ items: [], grid: table([['start', start], ['goal', goal], ...rows], wide, on), ...o });
        const places = Array.from({ length: wide }, (_, k) => k).filter((k) => (all >> k) & 1);
        push([], [], { say: `From ${start} to ${goal}. On top you see what each bit is worth.`, vars: { start, goal }, pseudoLine: 0, cppLine: 0 });
        push([], [], { say: 'Which places differ?', vars: { start, goal }, pseudoLine: 1, cppLine: 1, ask: ask(`At how many places do ${start} and ${goal} differ?`, [`${total}`, total ? 'Compare the two rows place by place.' : 'Both rows are the same.', true], [`${total + 1}`, 'Compare the two rows place by place.'], total ? [`${total - 1}`, 'Compare the two rows place by place.'] : ['2', 'Both rows are the same.']) });
        push([['diff', diff]], places.flatMap((k) => [[2, k]]), { say: `XOR marks them: ${diff}.`, vars: { diff }, pseudoLine: 1, cppLine: 1 });
        push([['diff', diff]], [], { say: 'The count starts at 0.', vars: { diff, count }, pseudoLine: 2, cppLine: 2 });
        while (diff > 0) {
          const low = Math.log2(diff & -diff);
          const next = diff & (diff - 1);
          count++;
          push([['diff', next]], [[0, low], [1, low], [2, low]], { say: `Remove the mark at the place worth ${2 ** low}. The count is ${count}.`, vars: { diff: next, count }, pseudoLine: [3, 4, 5], cppLine: [3, 4, 5] });
          diff = next;
        }
        push([['diff', 0]], [], { say: `There are no marks left. ${count} ${count === 1 ? 'flip is' : 'flips are'} needed.`, vars: { diff, count }, pseudoLine: [3, 6], cppLine: [3, 7], result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the $1$s of both numbers and subtracting. $5$ and $10$ have two $1$s each, and yet all four places differ.',
    'Using OR or AND instead of XOR.',
    'Forgetting places where only the longer number has bits.'
  ],
  quiz: [
    {
      q: 'How many flips from $0$ to $n$?',
      choices: [
        { text: 'As many as $n$ has $1$s', why: '$0$ XOR $n$ is $n$.', right: true },
        { text: '$n$', why: 'One flip can change the number by a lot.' },
        { text: '$1$', why: 'Only if $n$ is a power of two.' }
      ]
    },
    {
      q: 'Is it as far from `goal` to `start` as from `start` to `goal`?',
      choices: [
        { text: 'It is', why: 'XOR does not care about the order.', right: true },
        { text: 'It is not', why: 'The same places differ.' },
        { text: 'Only if both are even', why: 'It holds for all numbers.' }
      ]
    },
    {
      q: '`start` and `goal` differ by $1$. How many flips can it take?',
      choices: [
        { text: 'One or many', why: 'From $8$ to $9$ it is one, from $7$ to $8$ it is four.', right: true },
        { text: 'Always one', why: 'Look at $0111$ and $1000$.' },
        { text: 'At most two', why: 'A carry can change all places.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'At most one round for each bit, so at most $32$ for an `int`.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-bit-flips-to-convert-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/minimum-bit-flips-to-convert-number'
  }
};
