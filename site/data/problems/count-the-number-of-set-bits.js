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
  slug: 'count-the-number-of-set-bits',
  topic: 'bit-manipulation',
  title: 'Count the Number of Set Bits',
  summary: 'Write a number $n$ in binary. How many $1$s does it have?',
  defaultInput: { n: 44 },
  extraInputs: [{ n: 0 }, { n: 5 }, { n: 15 }, { n: 32 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 62) };
  },
  expected({ n }) {
    return [...n.toString(2)].filter((x) => x === '1').length;
  },
  cppTest: [
    'int main() {',
    '  if (countBits(5) != 2 || countBits(15) != 4 || countBits(0) != 0 || countBits(1) != 1 || countBits(1000000000) != 13) return 1;',
    '  int want[4096] = {0};',
    '  for (int half = 1; half < 4096; half *= 2) for (int k = 0; k < half; ++k) want[half + k] = want[k] + 1;',
    '  for (int n = 0; n < 4096; ++n) if (countBits(n) != want[n]) return 1;',
    '  for (int k = 0; k < 30; ++k) if (countBits(1 << k) != 1 || countBits((1 << k) - 1) != k) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'With one little trick you jump from $1$ to $1$ and skip all zeros in between.',
    uses: [
      { title: 'How many are in the set?', detail: 'If a number stands for a selection, its $1$s are the things that were taken.' },
      { title: 'Comparing data', detail: 'XOR shows where two messages differ, and the count of $1$s says in how many places.' }
    ]
  },
  story: {
    title: 'What happens when you subtract one',
    text: 'Take $44$, in binary $101100$. Now subtract $1$: $43$ is $101011$. The lowest $1$ became $0$, and all zeros behind it became $1$. Everything in front stayed the same. If you now combine $44$ and $43$ with AND, the front part stays and the changed part becomes $0$. So $n$ AND $n - 1$ is just $n$ without its lowest $1$. Do that until $0$ is left, and count how often.'
  },
  guessFirst: {
    question: '$n$ is $40$, in binary $101000$. What is `40 & 39`?',
    choices: ['$39$', '$8$', '$32$'],
    correctIndex: 2,
    explanation: '$39$ is $100111$. Only the bit worth $32$ is on in both numbers. The lowest $1$, worth $8$, is gone.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'every-bit',
      name: 'Look at every bit',
      wasteful: null,
      idea: 'Look at the last bit, add it to the count, and move the number to the right by one place. Stop when nothing is left.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'while n > 0:',
        '  count = count + (n & 1)',
        '  n = n >> 1',
        'return count'
      ],
      cpp: [
        'int countBits(int n) {',
        '    int count = 0;',
        '    while (n > 0) {',
        '        count = count + (n & 1);',
        '        n = n >> 1;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which bit is the easiest to read?',
          answer: 'The last one. So read it, drop it, and go on.',
          choices: [
            { text: 'The last one', why: 'It says whether the number is odd.', right: true },
            { text: 'The first one', why: 'You would have to find out first where it is.' },
            { text: 'The one in the middle', why: 'Nothing makes it easy to reach.' }
          ],
          code: ['read the last bit, drop it, and go on with the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How long do you go on?',
          answer: 'Until the number is $0$. Then no $1$ is left.',
          choices: [
            { text: 'Until the number is $0$', why: 'Zeros in front need not be read.', right: true },
            { text: 'Until a $0$ comes', why: 'Further $1$s can stand in front of it.' },
            { text: '$n$ times', why: 'A number up to a billion has only $30$ bits.' }
          ],
          code: ['while n > 0:', '  read the last bit', '  drop it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you count without an `if`?',
          answer: 'Add the bit itself. It is $0$ or $1$.',
          choices: [
            { text: 'Add the bit itself', why: 'A $0$ changes nothing, a $1$ counts.', right: true },
            { text: 'Add the whole number', why: 'Then you would add far too much.' },
            { text: 'Add $1$ each time', why: 'That counts all bits, the zeros too.' }
          ],
          code: ['while n > 0:', '  count = count + (n & 1)', '  n = n >> 1'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need besides the number itself?',
          answer: 'A counter that begins with $0$.',
          choices: [
            { text: 'A counter from $0$', why: 'It is returned at the end.', right: true },
            { text: 'A counter from $1$', why: 'Then every result would be one too large.' },
            { text: 'A list of the bits', why: 'Each bit is counted and then forgotten.' }
          ],
          code: ['count = 0', 'while n > 0:', '  count = count + (n & 1)', '  n = n >> 1', 'return count'],
          added: [0, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'What does `n & 1` give for an even number?',
          answer: '$0$. Its last bit is $0$.',
          choices: [
            { text: '$0$', why: 'Even numbers end with a $0$.', right: true },
            { text: '$1$', why: 'That is for odd numbers.' },
            { text: 'The number itself', why: 'Only the last place can survive the AND with $1$.' }
          ],
          code: ['count = 0', 'while n > 0:', '  count = count + (n & 1)', '  n = n >> 1', 'return count'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned for $n = 0$?',
          answer: '$0$. The loop does not run at all.',
          choices: [
            { text: '$0$', why: '$0$ has no $1$ in binary.', right: true },
            { text: '$1$', why: '$0$ is written as a single $0$.' },
            { text: 'Nothing, it runs forever', why: 'The condition `n > 0` is false at once.' }
          ],
          code: ['count = 0', 'while n > 0:', '  count = count + (n & 1)', '  n = n >> 1', 'return count'],
          added: [1]
        }
      ],
      generateSteps({ n }) {
        const wide = width(n);
        const steps = [];
        let x = n;
        let count = 0;
        let asks = 0;
        const push = (o, active = []) => steps.push({ items: [], grid: asTiles(bits([['n', x]], wide, { active })), ...o });
        push({ say: `${n} in binary. The count is 0.`, vars: { n, count }, pseudoLine: 0, cppLine: [0, 1] });
        while (x > 0) {
          const bit = x & 1;
          if (asks < 1 && x > 2) {
            asks++;
            push({
              say: 'Look at the last bit.',
              ask: { q: `n is ${x}. What is added to the count, and what is n afterwards?`, choices: [
                { text: `Add ${bit}, then n is ${x >> 1}`, why: `${x} is ${bit ? 'odd' : 'even'}, and the last bit is dropped.`, right: true },
                { text: `Add ${1 - bit}, then n is ${x >> 1}`, why: `${x} is ${bit ? 'odd, so its last bit is 1' : 'even, so its last bit is 0'}.` },
                { text: `Add ${bit}, then n is ${x - 1}`, why: 'The whole row moves to the right.' }
              ] },
              vars: { n: x, count }, pseudoLine: 1, cppLine: 2
            }, [[0, 0]]);
          }
          count += bit;
          push({ say: `The last bit is ${bit}. The count is ${count}.`, vars: { n: x, count }, pseudoLine: [1, 2], cppLine: [2, 3] }, [[0, 0]]);
          x >>= 1;
          push({ say: x ? `Move to the right: ${x} is left.` : 'Move to the right: nothing is left.', vars: { n: x, count }, pseudoLine: 3, cppLine: 4 });
        }
        push({ say: `${n} has ${count} bit${count === 1 ? '' : 's'} that ${count === 1 ? 'is' : 'are'} on.`, vars: { n: x, count }, pseudoLine: [1, 4], cppLine: [2, 6], result: count });
        if (!steps.some((s) => s.ask)) steps.splice(1, 0, { ...steps[0], pseudoLine: 1, cppLine: 2, say: 'Will the loop run?', ask: { q: `n is ${n}. How many rounds does the loop make?`, choices: [
          { text: `${n ? n.toString(2).length : 0}`, why: n ? 'One for each bit.' : 'The condition n > 0 is false at once.', right: true },
          { text: `${(n ? n.toString(2).length : 0) + 1}`, why: 'When n is 0 the loop is over.' },
          { text: '32', why: 'Zeros in front are not visited.' }
        ] } });
        return steps;
      }
    },
    {
      id: 'lowest-one',
      name: 'Remove the lowest 1 each time',
      wasteful: 'The first way also visits every zero. For a number like $2^{30}$ it takes $31$ rounds to find a single $1$.',
      idea: '`n & (n - 1)` is $n$ without its lowest $1$. Repeat that until $0$ is left. The number of rounds is the number of $1$s.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'while n > 0:',
        '  n = n & (n - 1)',
        '  count = count + 1',
        'return count'
      ],
      cpp: [
        'int countBits(int n) {',
        '    int count = 0;',
        '    while (n > 0) {',
        '        n = n & (n - 1);',
        '        count = count + 1;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You take away one $1$ after the other. What is the answer?',
          answer: 'How often you could do that until nothing was left.',
          choices: [
            { text: 'The number of times until nothing is left', why: 'Each time exactly one $1$ goes.', right: true },
            { text: 'The number that is left at the end', why: 'That is always $0$.' },
            { text: 'The first $1$ that was taken away', why: 'It says nothing about how many there are.' }
          ],
          code: ['remove the lowest 1 again and again, and count how often'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many rounds does the loop make for $n = 1024$, which is $2^{10}$?',
          answer: 'One. There is only one $1$ in it.',
          choices: [
            { text: 'One', why: 'The zeros are skipped.', right: true },
            { text: '$11$', why: 'That is the number of all its bits.' },
            { text: '$1024$', why: 'The size of the number does not matter.' }
          ],
          code: ['while n > 0:', '  remove the lowest 1 from n', '  count it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$n$ ends with $\\dots 1000$. How does $n - 1$ end?',
          answer: 'With $\\dots 0111$. Everything in front stays the same.',
          choices: [
            { text: 'With $\\dots 0111$', why: 'As in $1000 - 1 = 999$ with decimal digits: you borrow from the next place that is not $0$.', right: true },
            { text: 'With $\\dots 1001$', why: 'That is $n + 1$.' },
            { text: 'With $\\dots 0000$', why: 'That is $n$ minus $8$.' }
          ],
          code: ['while n > 0:', '  n = n & (n - 1)', '  count = count + 1'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need besides $n$?',
          answer: 'Only the counter.',
          choices: [
            { text: 'Only the counter', why: 'It goes up by one in each round.', right: true },
            { text: 'The place of each $1$', why: 'The places are not asked for.' },
            { text: 'The old $n$', why: 'It is not used any more.' }
          ],
          code: ['count = 0', 'while n > 0:', '  n = n & (n - 1)', '  count = count + 1', 'return count'],
          added: [0, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is a test needed for whether the lowest bit is $1$?',
          answer: 'None. As long as $n$ is not $0$, there is a lowest $1$, wherever it stands.',
          choices: [
            { text: 'None is needed', why: 'So every round counts exactly one.', right: true },
            { text: 'Before each round', why: 'The trick finds the lowest $1$ by itself.' },
            { text: 'Only for even numbers', why: 'It works in the same way for even and odd numbers.' }
          ],
          code: ['count = 0', 'while n > 0:', '  n = n & (n - 1)', '  count = count + 1', 'return count'],
          added: [1]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How can you use the same trick to see whether $n > 0$ is a power of two?',
          answer: 'Then only one $1$ is there, so `n & (n - 1)` is $0$ at once.',
          choices: [
            { text: '`n & (n - 1)` is $0$', why: 'Nothing is left after the only $1$ is gone.', right: true },
            { text: '`n & (n - 1)` is $1$', why: 'Then a second $1$ was there, as in $3$.' },
            { text: '`n & (n - 1)` is $n$', why: 'That never happens for $n > 0$, since one $1$ always goes.' }
          ],
          code: ['count = 0', 'while n > 0:', '  n = n & (n - 1)', '  count = count + 1', 'return count'],
          added: [2]
        }
      ],
      generateSteps({ n }) {
        const wide = width(n);
        const steps = [];
        let x = n;
        let count = 0;
        let asks = 0;
        const low = (v) => Math.log2(v & -v);
        const push = (o, rows, opt) => steps.push({ items: [], grid: asTiles(bits(rows, wide, opt)), ...o });
        push({ say: `${n} in binary. The count is 0.`, vars: { n, count }, pseudoLine: 0, cppLine: [0, 1] }, [['n', x]]);
        while (x > 0) {
          const next = x & (x - 1);
          const at = low(x);
          if (asks < 3) {
            asks++;
            push({
              say: `Compare n = ${x} with n - 1 = ${x - 1}.`,
              ask: { q: `What is ${x} AND ${x - 1}?`, choices: [
                { text: `${next}`, why: `The lowest 1 is worth ${2 ** at}. It is gone.`, right: true },
                ...others(next, [[x - 1, 'The 1s that are only in n - 1 do not survive.'], [2 ** at, 'That is the 1 that is removed, not what is left.'], [x, 'The lowest 1 of n is 0 in n - 1.'], [next + 1, 'Only bits that are on in both numbers survive.'], [next + 2, 'Only bits that are on in both numbers survive.']])
              ] },
              vars: { n: x, count }, pseudoLine: 1, cppLine: 2
            }, [['n', x], ['n - 1', x - 1]], { active: [[0, at]] });
          }
          count++;
          push({ say: `The lowest 1, at place ${at}, is gone. ${next} is left, and the count is ${count}.`, vars: { n: next, count }, pseudoLine: [1, 2, 3], cppLine: [2, 3, 4] }, [['n', x], ['n - 1', x - 1], ['new n', next]], { active: [[2, at]] });
          x = next;
        }
        push({ say: `Nothing is left. ${n} has ${count} bit${count === 1 ? '' : 's'} that ${count === 1 ? 'is' : 'are'} on.`, vars: { n: x, count }, pseudoLine: [1, 4], cppLine: [2, 6], result: count }, [['n', x]]);
        if (!asks) steps.splice(1, 0, { ...steps[0], pseudoLine: 1, cppLine: 2, say: 'Will the loop run?', ask: { q: `n is ${n}. How many rounds does the loop make?`, choices: [
          { text: '0', why: 'The condition n > 0 is false at once.', right: true },
          { text: '1', why: 'There is not a single 1 to remove.' },
          { text: '32', why: 'Zeros are never visited.' }
        ] } });
        return steps;
      }
    }
  ],
  slips: [
    'Writing `n & n - 1` and not being sure about the order. Brackets make it clear.',
    'Forgetting to change `n` inside the loop. Then it never ends.',
    'Counting all bits and not only the $1$s.'
  ],
  quiz: [
    {
      q: 'How many $1$s does $255$ have?',
      choices: [
        { text: '$8$', why: '$255 = 256 - 1$, so eight $1$s in a row.', right: true },
        { text: '$1$', why: 'That is so for $256$.' },
        { text: '$7$', why: '$127$ has seven.' }
      ]
    },
    {
      q: 'You know the count for $n$. What is it for $2n$?',
      choices: [
        { text: 'The same', why: 'All bits move to the left by one place, and a $0$ comes at the end.', right: true },
        { text: 'Twice as large', why: 'Not a single $1$ is added.' },
        { text: 'One more', why: 'That is so for $2n + 1$.' }
      ]
    },
    {
      q: 'In how many bits do $10$ and $7$ differ?',
      choices: [
        { text: '$3$', why: '$1010$ XOR $0111$ is $1101$, and that has three $1$s.', right: true },
        { text: '$2$', why: 'The places $0$, $2$ and $3$ are different.' },
        { text: '$1$', why: 'Write both in binary: $1010$ and $0111$.' }
      ]
    }
  ],
  cost: {
    time: '$O(k)$',
    timeExplain: 'One round for each of the $k$ bits that are on, so at most $30$ for numbers up to a billion. Looking at every bit takes $O(\\log n)$.',
    space: '$O(1)$',
    spaceExplain: 'Only the number and a counter are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-the-number-of-set-bits',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/count-set-bits-in-an-integer'
  }
};
