// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure rangeXor(l, r):',
  '  rest = 0',
  '  for x from l to r:',
  '    rest = rest XOR x',
  '  return rest'
];

const fast = [
  'procedure upTo(n):',
  '  if n mod 4 == 0: return n',
  '  if n mod 4 == 1: return 1',
  '  if n mod 4 == 2: return n + 1',
  '  return 0',
  '',
  'procedure rangeXor(l, r):',
  '  return upTo(r) XOR upTo(l - 1)'
];

const two = (x) => x.toString(2);

export default {
  slug: 'xor-of-numbers-in-a-given-range',
  topic: 'bit-manipulation',
  title: 'XOR of Numbers in a Given Range',
  summary: 'Compute $l$ XOR $(l + 1)$ XOR $\\ldots$ XOR $r$, that is the XOR of all whole numbers from $l$ to $r$. Here $1 \\le l \\le r$.',
  defaultInput: { l: 3, r: 9 },
  extraInputs: [{ l: 1, r: 1 }, { l: 5, r: 8 }, { l: 4, r: 4 }],
  makeInput() {
    const l = 1 + Math.floor(Math.random() * 8);
    return { l, r: l + 1 + Math.floor(Math.random() * 7) };
  },
  expected({ l, r }) {
    let x = 0;
    for (let i = l; i <= r; i++) x ^= i;
    return x;
  },
  cppTest: [
    'int main() {',
    '  for (int l = 1; l < 90; ++l) {',
    '    int want = 0;',
    '    for (int r = l; r < 200; ++r) { want ^= r; if (rangeXor(l, r) != want) return 1; }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A billion numbers, one answer, and not a single loop. The XOR from $1$ to $n$ follows a simple pattern.',
    uses: [
      { title: 'From the start instead of from the middle', detail: 'As with prefix sums: compute "up to $r$" and take off "up to $l - 1$".' },
      { title: 'Finding a pattern', detail: 'Write down the first few answers, look, and then ask why.' }
    ]
  },
  story: {
    title: 'Groups of four',
    text: 'Look at $4, 5, 6, 7$, in binary $100, 101, 110, 111$. Each place is on in an even number of them. So these four cancel out completely. The same holds for $8, 9, 10, 11$ and for every such group. So from $0$ to $n$, all full groups are gone, and only the last one, two or three numbers count. That is why only $n$ mod $4$ matters.'
  },
  guessFirst: {
    question: 'What is $8$ XOR $9$ XOR $10$ XOR $11$?',
    choices: ['$0$', '$8$', '$11$'],
    correctIndex: 0,
    explanation: 'The bit worth $8$ is on four times, the ones worth $2$ and $1$ twice each.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'walk',
      name: 'XOR one after the other',
      wasteful: null,
      idea: 'Walk from $l$ to $r$ and XOR each number.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        'int rangeXor(int l, int r) {',
        '    int rest = 0;',
        '    for (int x = l; x <= r; x++) {',
        '        rest = rest ^ x;',
        '    }',
        '    return rest;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is asked?',
          answer: 'All numbers from $l$ to $r$, combined by XOR.',
          choices: [
            { text: 'One number, the XOR of all', why: 'The order does not matter.', right: true },
            { text: 'The sum from $l$ to $r$', why: 'XOR does not carry.' },
            { text: 'Only $l$ XOR $r$', why: 'The numbers between them count too.' }
          ],
          code: ['combine all numbers from l to r by XOR'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One XOR for each number.',
          choices: [
            { text: 'One round per number', why: 'From $l$ to $r$, both included.', right: true },
            { text: 'One round per bit', why: 'XOR does all bits at once.' },
            { text: 'One round per pair', why: 'Single steps are simpler.' }
          ],
          code: ['for x from l to r: XOR x into rest'],
          added: [0]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is the line inside of the loop?',
          answer: '`rest = rest XOR x`.',
          choices: [
            { text: '`rest = rest XOR x`', why: 'The result so far takes in the next number.', right: true },
            { text: '`rest = x`', why: 'Then only the last number would count.' },
            { text: '`x = rest XOR x`', why: 'That would disturb the loop.' }
          ],
          code: ['for x from l to r:', '  rest = rest XOR x'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With which value does `rest` start?',
          answer: '$0$. It changes nothing.',
          choices: [
            { text: '$0$', why: '$0$ XOR $x$ is $x$.', right: true },
            { text: '$l$', why: 'Then $l$ would be counted twice and cancel out.' },
            { text: '$1$', why: 'Then the last bit would be wrong.' }
          ],
          code: ['procedure rangeXor(l, r):', '  rest = 0', '  for x from l to r:', '    rest = rest XOR x'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is $r$ included?',
          answer: 'It is.',
          choices: [
            { text: 'It is, so go on while `x <= r`', why: 'The range has both ends in it.', right: true },
            { text: 'It is not', why: 'The task says from $l$ to $r$.' },
            { text: 'Only if it is odd', why: 'Every number counts.' }
          ],
          code: slow,
          added: [2, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$l = r$. What comes out?',
          answer: 'This one number.',
          choices: [
            { text: '$l$', why: 'The loop runs once.', right: true },
            { text: '$0$', why: 'It appears once, so nothing cancels it.' },
            { text: '$2l$', why: 'XOR does not add.' }
          ],
          code: slow,
          added: [4]
        }
      ],
      generateSteps({ l, r }) {
        const steps = [];
        const all = Array.from({ length: r - l + 1 }, (_, i) => l + i);
        let [rest, asks] = [0, 0];
        const push = (i, o) => steps.push({ items: all.map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], vars: { rest, 'in binary': two(rest) }, ...o });
        push(null, { say: 'rest starts at 0.', pseudoLine: 1, cppLine: 1 });
        all.forEach((x, i) => {
          const next = rest ^ x;
          const o = { say: `x is ${x}, in binary ${two(x)}.`, pseudoLine: [2, 3], cppLine: [2, 3] };
          if (asks < 3 && (i > 0 || all.length === 1)) {
            asks++;
            const pool = [[`${rest | x}`, 'That is OR: places that are on in both must go off.'], [`${rest & x}`, 'That is AND.'], [`${rest + x}`, 'That is adding.'], [`${next + 1}`, 'Look at the last bit again.'], [`${next + 2}`, 'Look at the bit worth 2 again.']].filter(([t], k, list) => t !== `${next}` && list.findIndex(([u]) => u === t) === k).slice(0, 2);
            o.ask = ask(`rest is ${rest} (${two(rest)}), x is ${x} (${two(x)}). What is their XOR?`, [`${next}`, `In binary it is ${two(next)}.`, true], ...pool);
          }
          push(i, o);
          rest = next;
          push(i, { say: `rest is ${rest}.`, pseudoLine: 3, cppLine: 3 });
        });
        push(null, { say: `The XOR from ${l} to ${r} is ${rest}.`, pseudoLine: 4, cppLine: 5, result: rest });
        return steps;
      }
    },
    {
      id: 'pattern',
      name: 'Use the pattern of four',
      wasteful: 'A long range takes as many steps as it has numbers.',
      idea: 'The XOR from $1$ to $n$ depends only on $n$ mod $4$. Take it for $r$ and for $l - 1$. The part before $l$ comes twice and cancels out.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        'int upTo(int n) {',
        '    if (n % 4 == 0) {',
        '        return n;',
        '    }',
        '    if (n % 4 == 1) {',
        '        return 1;',
        '    }',
        '    if (n % 4 == 2) {',
        '        return n + 1;',
        '    }',
        '    return 0;',
        '}',
        '',
        'int rangeXor(int l, int r) {',
        '    return upTo(r) ^ upTo(l - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you get rid of the numbers before $l$?',
          answer: 'XOR them once more. Then they cancel out.',
          choices: [
            { text: 'Up to $r$, XOR up to $l - 1$', why: 'The numbers from $1$ to $l - 1$ are in both parts.', right: true },
            { text: 'Up to $r$ minus up to $l$', why: 'XOR is undone by XOR, not by subtracting.' },
            { text: 'Start at $l$ and walk', why: 'That is the slow way.' }
          ],
          code: ['answer = (XOR from 1 to r) XOR (XOR from 1 to l - 1)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which numbers in $1, 2, \\ldots, n$ cancel out?',
          answer: 'Each full group $4k, 4k + 1, 4k + 2, 4k + 3$.',
          choices: [
            { text: 'Groups of four that start at a multiple of $4$', why: 'Each bit is on an even number of times in them.', right: true },
            { text: 'Neighbours in pairs', why: '$4$ XOR $5$ is $1$, not $0$.' },
            { text: 'None of them', why: '$0, 1, 2, 3$ already give $0$.' }
          ],
          code: ['full groups of four give 0', 'only the numbers after the last full group count'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$n = 4k$. Which number stands alone?',
          answer: '$n$ itself.',
          choices: [
            { text: '$n$', why: 'It opens a new group, and all before it are full.', right: true },
            { text: '$0$', why: 'That is the case $n = 4k + 3$.' },
            { text: '$1$', why: 'That is the case $n = 4k + 1$: $4k$ XOR $4k + 1$.' }
          ],
          code: ['n mod 4 is 0: only n is left', 'n mod 4 is 1: (n - 1) XOR n = 1', 'n mod 4 is 2: 1 XOR n = n + 1', 'n mod 4 is 3: the group is full, 0'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Nothing. Two results are combined right away.',
          choices: [
            { text: 'Nothing', why: '`upTo` gives its answer at once.', right: true },
            { text: 'A table of all answers', why: 'The pattern replaces it.' },
            { text: 'The numbers of the last group', why: 'Their XOR is known as a formula.' }
          ],
          code: ['procedure upTo(n):', '  the answer depends on n mod 4', '', 'procedure rangeXor(l, r):', '  return upTo(r) XOR upTo(l - 1)'],
          added: [0, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is $1$ XOR $n$ the same as $n + 1$ for $n = 4k + 2$?',
          answer: '$n$ is even, so its last bit is $0$ and becomes $1$.',
          choices: [
            { text: 'The last bit of $n$ is $0$', why: 'Switching it on adds $1$.', right: true },
            { text: 'XOR is the same as adding', why: 'Only if no place is on in both.' },
            { text: '$n$ is odd', why: '$4k + 2$ is even.' }
          ],
          code: fast,
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$l = 1$. What is `upTo(0)`?',
          answer: '$0$, since $0$ mod $4$ is $0$.',
          choices: [
            { text: '$0$', why: 'Then nothing is taken off, as it should be.', right: true },
            { text: '$1$', why: 'There is no number to combine.' },
            { text: 'An error', why: 'The first line handles it.' }
          ],
          code: fast,
          added: [1, 7]
        }
      ],
      generateSteps({ l, r }) {
        const steps = [];
        const upTo = (n) => [n, 1, n + 1, 0][n % 4];
        const table = (n) => {
          const first = Math.floor(n / 4) * 4;
          return Array.from({ length: n - first + 1 }, (_, i) => first + i);
        };
        const vars = {};
        const push = (o, items = []) => steps.push({ items: items.map((x) => ({ id: x, val: `${x} = ${two(x)}` })), vars: { l, r, ...vars }, ...o });
        push({ say: `The XOR up to ${r}, and the XOR up to ${l - 1}. Then combine both.`, pseudoLine: 7, cppLine: 14 });
        const lines = [[1, [1, 2]], [2, [4, 5]], [3, [7, 8]], [4, 10]];
        const why = (n) => [`Only ${n} is left after the full groups.`, `${n - 1} XOR ${n} is 1.`, `${n - 2} XOR ${n - 1} is 1, and 1 XOR ${n} is ${n + 1}.`, 'The last group of four is full and cancels out.'][n % 4];
        [[r, `upTo(${r})`], [l - 1, `upTo(${l - 1})`]].forEach(([n, name]) => {
          const v = upTo(n);
          const pool = [[`${n}`, 'That holds when n mod 4 is 0.'], ['1', 'That holds when n mod 4 is 1.'], [`${n + 1}`, 'That holds when n mod 4 is 2.'], ['0', 'That holds when n mod 4 is 3.'], [`${n + 2}`, 'That never comes out.']].filter(([t], k, list) => t !== `${v}` && list.findIndex(([u]) => u === t) === k).slice(0, 2);
          push({ say: `${name}: full groups of four cancel out. ${n} mod 4 is ${n % 4}, so these numbers are left to look at.`, pseudoLine: lines[n % 4][0], cppLine: [1, 4, 7, 10][n % 4], ask: ask(`${n} mod 4 is ${n % 4}. What is ${name}?`, [`${v}`, why(n), true], ...pool) }, table(n));
          vars[name] = v;
          push({ say: `${name} is ${v}. ${why(n)}`, pseudoLine: lines[n % 4][0], cppLine: lines[n % 4][1] }, table(n));
        });
        const [x, y] = [upTo(r), upTo(l - 1)];
        push({ say: `${x} XOR ${y} is ${x ^ y}. The numbers before ${l} have cancelled out.`, pseudoLine: 7, cppLine: 14, result: x ^ y });
        return steps;
      }
    }
  ],
  slips: [
    'Taking off `upTo(l)` instead of `upTo(l - 1)`. Then $l$ itself is missing.',
    'Subtracting instead of using XOR to take off the front part.',
    'Mixing up the four cases. Check them with small numbers: $1, 3, 0, 4$ for $n = 1, 2, 3, 4$.'
  ],
  quiz: [
    {
      q: 'What is the XOR from $1$ to $100$?',
      choices: [
        { text: '$100$', why: '$100$ is a multiple of $4$.', right: true },
        { text: '$0$', why: 'That is the case for $99$ or $103$.' },
        { text: '$1$', why: 'That is the case for $101$.' }
      ]
    },
    {
      q: 'What is the XOR from $1$ to $1000003$?',
      choices: [
        { text: '$0$', why: '$1000003$ mod $4$ is $3$, for $1000000$ is a multiple of $4$.', right: true },
        { text: '$1$', why: 'That would need a remainder of $1$.' },
        { text: '$1000003$', why: 'That would need a remainder of $0$.' }
      ]
    },
    {
      q: 'Where have you seen "up to $r$, without up to $l - 1$" before?',
      choices: [
        { text: 'With prefix sums', why: 'There the front part is subtracted, here it is taken off by XOR.', right: true },
        { text: 'With binary search', why: 'That halves a range.' },
        { text: 'With sorting', why: 'That changes the order.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Two small computations, whatever the range is.',
    space: '$O(1)$',
    spaceExplain: 'Nothing is stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/xor-of-numbers-in-a-given-range',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/xor-of-numbers-in-a-range-l-to-r'
  }
};
