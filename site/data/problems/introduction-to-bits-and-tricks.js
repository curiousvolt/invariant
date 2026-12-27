// Rows of bits: the places on top, then one row for each [name, number].
const bits = (list, wide, { active = [], done = [] } = {}) => ({
  rows: [['bit', ...Array.from({ length: wide }, (_, k) => wide - 1 - k)], ...list.map(([name, x]) => [name, ...Array.from({ length: wide }, (_, k) => (x === null ? '·' : (x >> (wide - 1 - k)) & 1))])],
  active: active.map(([r, b]) => [r + 1, wide - b]),
  done: done.map(([r, b]) => [r + 1, wide - b])
});
const width = (...xs) => Math.max(4, ...xs.map((x) => x.toString(2).length));
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'introduction-to-bits-and-tricks',
  topic: 'bit-manipulation',
  title: 'Introduction to Bits and Tricks',
  summary: 'A computer stores every number as bits, a row of $0$s and $1$s. Learn how to change a single bit. For a number $n$ and a place $i$, give three numbers: $n$ with bit $i$ switched on, with bit $i$ switched off, and with bit $i$ flipped.',
  defaultInput: { n: 13, i: 1 },
  extraInputs: [{ n: 13, i: 2 }, { n: 0, i: 0 }, { n: 7, i: 0 }, { n: 8, i: 3 }],
  makeInput() {
    return { n: Math.floor(Math.random() * 60), i: Math.floor(Math.random() * 6) };
  },
  expected({ n, i }) {
    // write n as digits and change one of them
    const digits = [...n.toString(2).padStart(i + 1, '0')].reverse();
    const read = (d) => parseInt([...d].reverse().join(''), 2);
    const put = (x) => read(digits.map((v, k) => (k === i ? x : v)));
    return [put('1'), put('0'), put(digits[i] === '1' ? '0' : '1')];
  },
  cppTest: [
    'int main() {',
    '  if (changeBit(13, 1) != vector<int>{15, 13, 15} || changeBit(13, 2) != vector<int>{13, 9, 9}) return 1;',
    '  for (int n = 0; n < 600; ++n) {',
    '    int place = 1;',
    '    for (int i = 0; i < 12; ++i) {',
    '      bool on = n / place % 2 == 1;',
    '      vector<int> want = {on ? n : n + place, on ? n - place : n, on ? n - place : n + place};',
    '      if (changeBit(n, i) != want) return 1;',
    '      place *= 2;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Four small signs, `&`, `|`, `^` and `<<`, let you read and change single bits. All the other tricks are made of them.',
    uses: [
      { title: 'Many switches in one number', detail: 'Permissions, options and game states are often stored as the bits of a single number.' },
      { title: 'Visited sets', detail: 'Which of $20$ cities have been visited? One number with $20$ bits says it all.' }
    ]
  },
  story: {
    title: 'Reading a number in binary',
    text: 'In the number $347$ the digits stand for hundreds, tens and ones. In binary the places stand for $\\dots, 8, 4, 2, 1$, and each digit is $0$ or $1$. So $1101$ means $8 + 4 + 0 + 1 = 13$. The places are counted from the right, beginning with $0$: bit $i$ is worth $2^i$. To write a number in binary, divide by $2$ again and again. The remainders are the bits, from right to left.'
  },
  guessFirst: {
    question: 'What is $22$ in binary?',
    choices: ['$11010$', '$10110$', '$10010$'],
    correctIndex: 1,
    explanation: '$16 + 4 + 2 = 22$, so the bits $4$, $2$ and $1$ are on.'
  },
  onlyOneNote: 'You could also turn the number into text, change one letter and turn it back. It gives the same, but it is slow and long to write. With a mask it takes one step.',
  approaches: [
    {
      id: 'mask',
      name: 'One mask, three operators',
      wasteful: null,
      idea: 'Make a number in which only bit $i$ is on, the mask. OR with the mask switches the bit on, AND with the turned mask switches it off, and XOR flips it. All other bits stay as they are.',
      hasCallStack: false,
      pseudo: [
        'mask = 1 << i',
        'on = n | mask',
        'off = n & ~mask',
        'flipped = n ^ mask',
        'return [on, off, flipped]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> changeBit(int n, int i) {',
        '    int mask = 1 << i;',
        '    int on = n | mask;',
        '    int off = n & ~mask;',
        '    int flipped = n ^ mask;',
        '    return {on, off, flipped};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to change one bit and leave all others alone. What do you need first?',
          answer: 'A number in which only this one bit is on. It is called a mask.',
          choices: [
            { text: 'A number with only this bit on', why: 'It points at the place and leaves the others out.', right: true },
            { text: 'A number with all bits on', why: 'Then every place would be touched.' },
            { text: 'The number $i$ itself', why: '$i$ is the name of the place. Its own bits stand elsewhere.' }
          ],
          code: ['make a mask that points at bit i, then combine it with n'],
          added: [0]
        },
        {
          label: '2. What repeats (nothing here)',
          question: 'Do you need a loop over the bits?',
          answer: 'None. The operators `&`, `|` and `^` work on all bits at once.',
          choices: [
            { text: 'None, an operator treats all bits at once', why: 'Each place is combined with the same place of the other number.', right: true },
            { text: 'One loop over all bits', why: 'It would work, but one operator does the same.' },
            { text: 'One loop up to $i$', why: 'Moving a $1$ by $i$ places is a single step too.' }
          ],
          code: ['mask = a number with only bit i on', 'combine n and mask, once for each result'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you get a number in which only bit $i$ is on?',
          answer: 'Take $1$ and move it to the left by $i$ places: `1 << i`.',
          choices: [
            { text: '`1 << i`', why: 'For $i = 3$ that is $1000$, so $8 = 2^3$.', right: true },
            { text: '`i << 1`', why: 'That moves $i$ by one place, so it doubles $i$.' },
            { text: '`1 >> i`', why: 'That moves the $1$ out to the right.' }
          ],
          code: ['mask = 1 << i', 'combine n and mask, once for each result'],
          added: [0]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'OR gives $1$ if at least one of the two bits is $1$. What does `n | mask` do?',
          answer: 'It switches bit $i$ on. All other bits meet a $0$ and stay.',
          choices: [
            { text: 'It switches bit $i$ on', why: 'If it was on already, nothing changes.', right: true },
            { text: 'It adds the mask to $n$', why: 'If the bit is on already, adding would carry over to the next place.' },
            { text: 'It switches all other bits off', why: 'A bit combined with $0$ by OR stays as it is.' }
          ],
          code: ['mask = 1 << i', 'on = n | mask'],
          added: [1]
        },
        {
          label: '5. The decision (condition)',
          question: 'AND gives $1$ only if both bits are $1$. With what do you combine $n$ to switch bit $i$ off?',
          answer: 'With `~mask`, in which every bit is on except bit $i$.',
          choices: [
            { text: 'With `~mask`', why: '`~` turns every bit round. So only bit $i$ meets a $0$.', right: true },
            { text: 'With `mask`', why: 'That keeps only bit $i$ and switches all others off.' },
            { text: 'With $0$', why: 'Then all bits would be off.' }
          ],
          code: ['mask = 1 << i', 'on = n | mask', 'off = n & ~mask'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'XOR gives $1$ if the two bits are different. What happens to a bit that meets a $1$?',
          answer: 'It is flipped: $0$ becomes $1$, and $1$ becomes $0$.',
          choices: [
            { text: 'It is flipped', why: 'And a bit that meets a $0$ stays.', right: true },
            { text: 'It becomes $1$', why: '$1$ XOR $1$ is $0$.' },
            { text: 'It becomes $0$', why: '$0$ XOR $1$ is $1$.' }
          ],
          code: ['mask = 1 << i', 'on = n | mask', 'off = n & ~mask', 'flipped = n ^ mask', 'return [on, off, flipped]'],
          added: [3, 4]
        }
      ],
      generateSteps({ n, i }) {
        const mask = 2 ** i;
        const on = n | mask;
        const off = n & ~mask;
        const flipped = n ^ mask;
        const wide = width(n, mask);
        const steps = [];
        const rows = [['n', n], ['mask', null], ['on', null], ['off', null], ['flipped', null]];
        const push = (o, at, active = []) => steps.push({ items: [], grid: asTiles(bits(rows.map((r) => [...r]), wide, { active, done: at ? [[0, i], [1, i]] : [] })), ...o });
        const now = (n >> i) & 1;
        push({ say: `${n} in binary. Bit ${i} is ${now}. The places are counted from the right.`, vars: { n, i }, pseudoLine: 0, cppLine: 3 }, false, [[0, i]]);
        rows[1][1] = mask;
        push({ say: `Move a 1 to the left by ${i} place${i === 1 ? '' : 's'}. The mask is ${mask}.`, vars: { n, i, mask }, pseudoLine: 0, cppLine: 4 }, false, [[1, i]]);
        push({
          say: 'Combine both with OR: 1 if at least one of the two bits is 1.',
          ask: { q: `n is ${n}, the mask is ${mask}, and bit ${i} of n is ${now}. What is n OR mask?`, choices: [
            { text: `${on}`, why: now ? 'The bit is on already, so nothing changes.' : `The bit is switched on, which adds ${mask}.`, right: true },
            ...others(on, [[off, 'OR never switches a bit off.'], [n + mask, 'The bit is on already. OR does not add.'], [n, 'The bit is off, so something changes.'], [on + 1, 'Only this one bit may change.'], [on + 2, 'Only this one bit may change.']])
          ] },
          vars: { n, i, mask }, pseudoLine: 0, cppLine: 4
        }, true);
        rows[2][1] = on;
        push({ say: now ? `Bit ${i} was on already. It stays ${on}.` : `Bit ${i} is on now: ${on}.`, vars: { n, i, mask }, pseudoLine: 1, cppLine: 5 }, true, [[2, i]]);
        rows[3][1] = off;
        push({ say: `The turned mask has a 0 only at bit ${i}. AND with it switches that bit off: ${off}.`, vars: { n, i, mask }, pseudoLine: 2, cppLine: 6 }, true, [[3, i]]);
        rows[4][1] = flipped;
        push({ say: `XOR turns the bit round, from ${now} to ${1 - now}: ${flipped}.`, vars: { n, i, mask }, pseudoLine: 3, cppLine: 7 }, true, [[4, i]]);
        push({ say: `On ${on}, off ${off}, flipped ${flipped}. All other bits are as in ${n}.`, vars: { n, i, mask }, pseudoLine: 4, cppLine: 8, result: [on, off, flipped] }, true);
        return steps;
      }
    }
  ],
  slips: [
    'Adding `1 << i` to switch a bit on. If it was on already, the number becomes wrong.',
    'Writing `1 << 31` with an `int`. It does not fit. Use `1LL << i` for large places.',
    'Mixing up `&` with `&&`, or `|` with `||`. The double signs join conditions and not bits.'
  ],
  quiz: [
    {
      q: 'What does `n << 1` do to a small number?',
      choices: [
        { text: 'It doubles it', why: 'Every bit moves to a place that is worth twice as much.', right: true },
        { text: 'It halves it', why: 'That is `n >> 1`, with the rest cut off.' },
        { text: 'It adds $1$', why: 'Bits are moved, nothing is added.' }
      ]
    },
    {
      q: 'What is `x ^ x` for any number $x$?',
      choices: [
        { text: '$0$', why: 'Every bit meets an equal one, and equal bits give $0$.', right: true },
        { text: '$x$', why: 'That is `x ^ 0`.' },
        { text: '$2x$', why: 'XOR does not add.' }
      ]
    },
    {
      q: 'What does `n & (n - 1)` do for $n > 0$?',
      choices: [
        { text: 'It switches the lowest $1$ off', why: 'In $n - 1$ that $1$ becomes $0$ and the zeros below it become $1$. For $12$: $1100$ AND $1011$ is $1000$.', right: true },
        { text: 'It subtracts $1$', why: 'For $12$ the result is $8$, not $11$.' },
        { text: 'It switches the highest $1$ off', why: 'The places above the lowest $1$ stay the same.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each operator is a single step for the processor, whatever the number is.',
    space: '$O(1)$',
    spaceExplain: 'Only the mask and three results are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-to-bits-and-tricks',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/programming-fundamentals/bit-basics-and-operators'
  }
};
