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
  'procedure setLowestZero(n):',
  '  if n AND (n + 1) == 0:',
  '    return n',
  '  return n OR (n + 1)'
];

export default {
  slug: 'set-the-rightmost-unset-bit',
  topic: 'bit-manipulation',
  title: 'Set the Rightmost Unset Bit',
  summary: 'Write $n$ in binary and turn its last $0$ into a $1$. If $n$ has no $0$, like $7 = 111$, return $n$ as it is. $n$ is at least $1$.',
  defaultInput: { n: 11 },
  extraInputs: [{ n: 1 }, { n: 15 }, { n: 6 }, { n: 47 }],
  makeInput() {
    return { n: 2 + Math.floor(Math.random() * 60) };
  },
  expected({ n }) {
    const s = n.toString(2);
    const at = s.lastIndexOf('0');
    return at < 0 ? n : parseInt(`${s.slice(0, at)}1${s.slice(at + 1)}`, 2);
  },
  cppTest: [
    'int main() {',
    '  for (int n = 1; n < 5000; ++n) {',
    '    int want = n;',
    '    for (int p = 1; p <= n; p *= 2) if (n / p % 2 == 0) { want = n + p; break; }',
    '    if (setLowestZero(n) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You know how to remove the last $1$. How do you fill the last $0$?',
    uses: [
      { title: 'The next free place', detail: 'If each bit stands for a seat, the last $0$ is the first free seat.' },
      { title: 'A pair of tricks', detail: '`n - 1` works on the last $1$, `n + 1` works on the last $0$.' }
    ]
  },
  story: {
    title: 'What happens when you add one',
    text: 'Add $1$ to $1011$. The two $1$s at the end carry over and become $0$, and the first $0$ from the right becomes $1$: $1100$. So $n + 1$ has a $1$ just where $n$ has its last $0$. Everything to the left is the same. Combine both numbers with OR: the $1$s of $n$ stay, and the new $1$ joins them.'
  },
  guessFirst: {
    question: '$n$ is $9$, in binary $1001$. What comes out?',
    choices: ['$1011$, so $11$', '$1101$, so $13$', '$1010$, so $10$'],
    correctIndex: 0,
    explanation: 'The last $0$ is at the place worth $2$. $9 + 2 = 11$.'
  },
  onlyOneNote: 'You can also look at the bits one by one from the right until a $0$ comes. Adding $1$ finds it in one step.',
  approaches: [
    {
      id: 'or-with-next',
      name: 'Combine with $n + 1$',
      wasteful: null,
      idea: '$n + 1$ has a $1$ where $n$ has its last $0$. So `n OR (n + 1)` fills just this place.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'int setLowestZero(int n) {',
        '    if ((n & (n + 1)) == 0) {',
        '        return n;',
        '    }',
        '    return n | (n + 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which bit shall change?',
          answer: 'The first $0$, seen from the right.',
          choices: [
            { text: 'The first $0$ from the right', why: 'All others stay.', right: true },
            { text: 'The last bit', why: 'It may be $1$ already.' },
            { text: 'All zeros', why: 'Only one of them.' }
          ],
          code: ['turn the last 0 of n into a 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Must you search for the $0$ bit by bit?',
          answer: 'Adding $1$ finds it at once.',
          choices: [
            { text: 'Adding $1$ finds it in one step', why: 'The carry runs through the $1$s and stops at the first $0$.', right: true },
            { text: 'A loop is needed', why: 'It would work, but it is not needed.' },
            { text: 'Subtracting $1$ finds it', why: 'That finds the last $1$.' }
          ],
          code: ['use n + 1: it has a 1 where n has its last 0'],
          added: [0]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you put this $1$ into $n$ and keep all others?',
          answer: '`n OR (n + 1)`.',
          choices: [
            { text: 'OR', why: 'A place is on if it is on in one of the two.', right: true },
            { text: 'AND', why: 'Then the new $1$ would be lost, for it is off in $n$.' },
            { text: 'Just take $n + 1$', why: 'There the $1$s at the end are gone.' }
          ],
          code: ['return n OR (n + 1)'],
          added: [0]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Nothing but $n$ itself.',
          choices: [
            { text: 'Only $n$', why: '$n + 1$ is computed when needed.', right: true },
            { text: 'The place of the last $0$', why: 'You never need its number.' },
            { text: 'All bits', why: 'They are in $n$ already.' }
          ],
          code: ['procedure setLowestZero(n):', '  return n OR (n + 1)'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'What would come out for $7 = 111$?',
          answer: '$1111$, for in front of the number there is a $0$ too. It shall stay $7$ here.',
          choices: [
            { text: '$15$, and that is not wanted', why: 'So numbers with only $1$s need their own rule.', right: true },
            { text: '$7$, as wanted', why: '$7 + 1 = 8$ brings a new bit in front.' },
            { text: '$8$', why: 'OR keeps the old $1$s.' }
          ],
          code: ['procedure setLowestZero(n):', '  if n has only 1s:', '    return n', '  return n OR (n + 1)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do you see that $n$ has only $1$s?',
          answer: '$n$ and $n + 1$ then have no $1$ in common.',
          choices: [
            { text: '`n AND (n + 1)` is $0$', why: '$n + 1$ is then a power of two, one place further left.', right: true },
            { text: '`n AND 1` is $1$', why: 'That only says that $n$ is odd.' },
            { text: '`n OR (n + 1)` is $n$', why: 'That never happens.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const all = (n & (n + 1)) === 0;
        const push = (rows, on, o) => steps.push({ items: [], grid: table([['n', n], ...rows], on), vars: { n }, ...o });
        push([], [], { say: `n is ${n}. On top you see what each bit is worth.`, pseudoLine: 0, cppLine: 0 });
        let place = 0;
        while ((n >> place) & 1) place++;
        push([['n + 1', n + 1]], [[0, place], [1, place]], { say: `n + 1 is ${n + 1}. The 1s at the end became 0, and the first 0 became 1.`, pseudoLine: 1, cppLine: 1, ask: all ? ask(`${n} has only 1s. What shall come out?`, [`${n}`, 'There is no 0 to fill.', true], [`${n | (n + 1)}`, 'That would put a new bit in front.'], [`${n + 1}`, 'Then the 1s would be gone.']) : ask(`What is ${n} OR ${n + 1}?`, [`${n | (n + 1)}`, 'All 1s of n, and the new one.', true], [`${n & (n + 1)}`, 'That is AND.'], n % 2 ? [`${n + 1}`, 'The 1s at the end of n would be missing.'] : [`${n + 2}`, 'The place worth 1 is the free one.']) });
        if (all) {
          push([['n + 1', n + 1], ['AND', 0]], [], { say: `They have no 1 in common, so ${n} has only 1s. It stays ${n}.`, pseudoLine: [1, 2], cppLine: [1, 2], result: n });
          return steps;
        }
        push([['n + 1', n + 1], ['AND', n & (n + 1)]], [], { say: `n AND (n + 1) is ${n & (n + 1)}, not 0. So n has a 0 to fill.`, pseudoLine: 1, cppLine: 1 });
        push([['n + 1', n + 1], ['OR', n | (n + 1)]], [[2, place]], { say: `The place worth ${2 ** place} is filled: ${n | (n + 1)}.`, pseudoLine: 3, cppLine: 4, result: n | (n + 1) });
        return steps;
      }
    }
  ],
  slips: [
    'Returning $n + 1$. For $n = 11$ that is $12$, and the $1$s at the end are lost.',
    'Forgetting numbers with only $1$s.',
    'Leaving out the brackets around `n & (n + 1)` in the comparison.'
  ],
  quiz: [
    {
      q: '$n$ is even. What does the procedure do?',
      choices: [
        { text: 'It returns $n + 1$', why: 'The last bit is the last $0$.', right: true },
        { text: 'It returns $n$', why: 'An even number always has a $0$ at the end.' },
        { text: 'It returns $n + 2$', why: 'The place worth $1$ is free.' }
      ]
    },
    {
      q: 'What does `n AND (n + 1)` do in general?',
      choices: [
        { text: 'It switches off the $1$s at the end', why: '$1011$ becomes $1000$.', right: true },
        { text: 'It switches off the lowest $1$ only', why: 'That is `n AND (n - 1)`.' },
        { text: 'It fills the last $0$', why: 'For that you need OR.' }
      ]
    },
    {
      q: 'You apply the procedure to $8$ again and again. What comes after $9$?',
      choices: [
        { text: '$11$', why: '$1001$ becomes $1011$.', right: true },
        { text: '$10$', why: 'That would switch off the last $1$.' },
        { text: '$13$', why: 'The place worth $2$ comes first.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'A few steps for any $n$.',
    space: '$O(1)$',
    spaceExplain: 'Nothing is stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/set-the-rightmost-unset-bit',
    blog: null
  }
};
