// Rows of bits: the places on top, then one row for each [name, number].
const bits = (list, wide, { active = [], done = [] } = {}) => ({
  rows: [['bit', ...Array.from({ length: wide }, (_, k) => wide - 1 - k)], ...list.map(([name, x]) => [name, ...Array.from({ length: wide }, (_, k) => (x === null ? '·' : (x >> (wide - 1 - k)) & 1))])],
  active: active.map(([r, b]) => [r + 1, wide - b]),
  done: done.map(([r, b]) => [r + 1, wide - b])
});
const width = (...xs) => Math.max(4, ...xs.map((x) => x.toString(2).length));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'check-if-the-i-th-bit-is-set-or-not',
  topic: 'bit-manipulation',
  title: 'Check if the i-th bit is Set or Not',
  summary: 'Given a number $n$ and a place $i$, say whether bit $i$ of $n$ is $1$. The places are counted from the right, beginning with $0$.',
  defaultInput: { n: 45, i: 3 },
  extraInputs: [{ n: 5, i: 0 }, { n: 10, i: 1 }, { n: 16, i: 3 }, { n: 7, i: 5 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 62), i: Math.floor(Math.random() * 6) };
  },
  expected({ n, i }) {
    // write n in binary and look at the letter
    return [...n.toString(2)].reverse()[i] === '1';
  },
  cppTest: [
    'int main() {',
    '  if (!isSet(5, 0) || !isSet(10, 1) || isSet(16, 3) || isSet(5, 31) || !isSet(1000000000, 29) || isSet(1000000000, 30)) return 1;',
    '  for (int n = 1; n < 2000; ++n) {',
    '    int rest = n;',
    '    for (int i = 0; i < 32; ++i) {',
    '      if (isSet(n, i) != (rest % 2 == 1)) return 1;',
    '      rest /= 2;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'It is a single line of code, and you need it in every solution that stores a selection in one number.',
    uses: [
      { title: 'Asking for a permission', detail: 'May this user delete files? Look at one bit of a number.' },
      { title: 'Going through selections', detail: 'In "Power Set Bit Manipulation" this check decides whether a number is taken.' }
    ]
  },
  story: {
    title: 'Pushing the row to the right',
    text: 'The bits of a number stand in a row, and you can only look at the last one comfortably: it tells you whether the number is odd. So push the whole row to the right until bit $i$ stands at the end. The bits that were behind it fall off. Then look at the last one. Pushing by one place is the same as dividing by $2$ and dropping the rest.'
  },
  guessFirst: {
    question: '$20$ is $10100$ in binary. What is `20 >> 2`?',
    choices: ['$5$', '$10$', '$80$'],
    correctIndex: 0,
    explanation: 'The last two bits fall off, and $101$ is left. That is $5$, or $20 / 4$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'halve',
      name: 'Halve it i times',
      wasteful: null,
      idea: 'Dividing by $2$ drops the last bit. Do it $i$ times, and bit $i$ is the last one. Then the number is odd exactly if this bit is $1$.',
      hasCallStack: false,
      pseudo: [
        'for step from 1 to i:',
        '  n = floor(n / 2)',
        'return n % 2 == 1'
      ],
      cpp: [
        'bool isSet(int n, int i) {',
        '    for (int step = 1; step <= i; ++step) {',
        '        n = n / 2;',
        '    }',
        '    return n % 2 == 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which bit of a number can you read without any bit operator?',
          answer: 'The last one. It is $1$ exactly if the number is odd.',
          choices: [
            { text: 'The last one', why: 'All other places are worth an even amount.', right: true },
            { text: 'The first one', why: 'You would have to know how long the number is.' },
            { text: 'None', why: 'Odd or even is a question about the last bit.' }
          ],
          code: ['bring bit i to the end, then ask whether the number is odd'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How often do you have to drop the last bit until bit $i$ stands at the end?',
          answer: '$i$ times, since $i$ bits stand behind it.',
          choices: [
            { text: '$i$ times', why: 'Bit $0$ needs no step at all.', right: true },
            { text: '$i + 1$ times', why: 'Then bit $i$ itself would be gone.' },
            { text: '$n$ times', why: 'The place decides, not the size of the number.' }
          ],
          code: ['repeat i times:', '  drop the last bit', 'is the number odd?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you drop the last bit of a number?',
          answer: 'Divide by $2$ and cut off the rest.',
          choices: [
            { text: 'Divide by $2$ and drop the rest', why: '$13$ is $1101$, and $6$ is $110$.', right: true },
            { text: 'Subtract $1$', why: 'That switches the last bit off only if it was on, and it does not move the others.' },
            { text: 'Divide by $10$', why: 'That drops the last decimal digit.' }
          ],
          code: ['repeat i times:', '  n = floor(n / 2)', 'is the number odd?'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you need a list of all bits?',
          answer: 'None is needed. Only the number that is left matters.',
          choices: [
            { text: 'None is needed', why: 'The bits that fall off are never asked for.', right: true },
            { text: 'You need all bits up to $i$', why: 'Only bit $i$ is asked for.' },
            { text: 'You need the old value of $n$', why: 'It does not come up again.' }
          ],
          code: ['for step from 1 to i:', '  n = floor(n / 2)', 'is the number odd?'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you test whether the last bit is $1$?',
          answer: 'The remainder of a division by $2$ is $1$.',
          choices: [
            { text: '`n % 2 == 1`', why: 'Odd numbers end with a $1$.', right: true },
            { text: '`n == 1`', why: '$5$ ends with a $1$ too: $101$.' },
            { text: '`n > 0`', why: 'It only says that some bit is on.' }
          ],
          code: ['for step from 1 to i:', '  n = floor(n / 2)', 'return n % 2 == 1'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$n$ is $5$ and $i$ is $20$. What comes out?',
          answer: 'False. After three steps $n$ is $0$, and it stays $0$.',
          choices: [
            { text: 'False', why: 'In front of a number you can think of as many zeros as you like.', right: true },
            { text: 'An error, there is no such place', why: 'Halving $0$ gives $0$ and does no harm.' },
            { text: 'True', why: 'Bit $20$ is worth over a million.' }
          ],
          code: ['for step from 1 to i:', '  n = floor(n / 2)', 'return n % 2 == 1'],
          added: [0, 2]
        }
      ],
      generateSteps({ n, i }) {
        const wide = width(n, 2 ** i);
        const steps = [];
        let x = n;
        let asks = 0;
        const push = (o, active = []) => steps.push({ items: [], grid: asTiles(bits([['n', x]], wide, { active })), ...o });
        push({ say: `${n} in binary. Bit ${i} has to come to the end.`, vars: { n, i }, pseudoLine: 0, cppLine: 0 }, [[0, i]]);
        for (let step = 1; step <= i; step++) {
          if (asks < 1 && step === 1 && n > 4) {
            asks++;
            push({
              say: 'Drop the last bit by halving.',
              ask: { q: `n is ${x}. What is it after halving?`, choices: [
                { text: `${x >> 1}`, why: x % 2 ? `${x} / 2 is ${x / 2}, and the rest is dropped.` : `${x} / 2.`, right: true },
                { text: `${(x >> 1) + 1}`, why: 'The rest is cut off, never rounded up.' },
                { text: `${x - 1}`, why: 'Halving moves all bits. It does not subtract.' }
              ] },
              vars: { n: x, i }, pseudoLine: 0, cppLine: 1
            }, [[0, i]]);
          }
          x >>= 1;
          push({ say: `Halve: ${x}. Bit ${i} now stands at place ${i - step}.`, vars: { n: x, i, step }, pseudoLine: [0, 1], cppLine: [1, 2] }, [[0, i - step]]);
        }
        const yes = x % 2 === 1;
        push({ say: `${x} is ${yes ? 'odd' : 'even'}, so the bit is ${yes ? 1 : 0}. The answer is ${yes ? 'yes' : 'no'}.`, vars: { n: x, i }, pseudoLine: 2, cppLine: 4, result: yes }, [[0, 0]]);
        if (steps.length && !steps.some((s) => s.ask)) {
          steps.splice(steps.length - 1, 0, { ...steps[steps.length - 1], result: undefined, say: 'Now the bit stands at the end.', ask: { q: `n is ${x} now. How do you see the last bit?`, choices: [
            { text: `${x} is ${yes ? 'odd' : 'even'}, so it is ${yes ? 1 : 0}`, why: 'Only the last place is worth an odd amount.', right: true },
            { text: `${x} is ${yes ? 'odd' : 'even'}, so it is ${yes ? 0 : 1}`, why: 'Odd numbers end with a 1, even ones with a 0.' },
            { text: 'It cannot be seen from n', why: 'Odd or even is enough.' }
          ] } });
          delete steps[steps.length - 2].result;
        }
        return steps;
      }
    },
    {
      id: 'shift',
      name: 'Shift and look',
      wasteful: 'The loop drops one bit at a time. The processor can move the whole row by $i$ places in a single step.',
      idea: '`n >> i` moves all bits to the right by $i$ places at once. `& 1` keeps only the last bit. If the result is $1$, bit $i$ was on.',
      hasCallStack: false,
      pseudo: [
        'last = (n >> i) & 1',
        'return last == 1'
      ],
      cpp: [
        'bool isSet(int n, int i) {',
        '    int last = (n >> i) & 1;',
        '    return last == 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does `n >> i` do?',
          answer: 'It moves the whole row to the right by $i$ places. The last $i$ bits fall off.',
          choices: [
            { text: 'It drops the last $i$ bits', why: 'The same as halving $i$ times.', right: true },
            { text: 'It drops the first $i$ bits', why: 'The row moves to the right, so the bits on the right fall off.' },
            { text: 'It checks whether $n$ is much larger than $i$', why: '`>>` moves bits and compares nothing.' }
          ],
          code: ['move the row to the right at once, then look at the last bit'],
          added: [0]
        },
        {
          label: '2. What repeats (nothing here)',
          question: 'What has become of the loop?',
          answer: 'It is gone. One shift does the work of all $i$ steps.',
          choices: [
            { text: 'One shift replaces it', why: 'The processor moves all bits together.', right: true },
            { text: 'It is hidden in `& 1`', why: 'That looks at a single bit.' },
            { text: 'You still need it for large $i$', why: 'A shift by $30$ takes as long as a shift by $1$.' }
          ],
          code: ['x = n >> i', 'look at the last bit of x'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'After the shift there may still be many bits in front. How do you get rid of them?',
          answer: 'Combine with $1$ by AND. Only the last bit can survive.',
          choices: [
            { text: 'With `& 1`', why: 'The number $1$ has a $1$ only in the last place.', right: true },
            { text: 'With `| 1`', why: 'That would switch the last bit on.' },
            { text: 'With `>> 1`', why: 'That would push out the very bit you want.' }
          ],
          code: ['(n >> i) & 1'],
          added: [0]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which values can `last` have?',
          answer: 'Only $0$ and $1$.',
          choices: [
            { text: 'Only $0$ and $1$', why: 'It is a single bit.', right: true },
            { text: '$0$ and $2^i$', why: 'That is so for `n & (1 << i)`, where nothing is shifted.' },
            { text: 'Any number up to $n$', why: 'The AND cuts off all higher bits.' }
          ],
          code: ['last = (n >> i) & 1'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'What do you return?',
          answer: 'Whether `last` is $1$.',
          choices: [
            { text: '`last == 1`', why: 'Then bit $i$ was on.', right: true },
            { text: '`last == i`', why: '`last` is the bit, not its place.' },
            { text: '`last == n`', why: 'The number itself no longer matters.' }
          ],
          code: ['last = (n >> i) & 1', 'return last == 1'],
          added: [1]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Someone writes `(n & (1 << i)) == 1`. For which places is that right?',
          answer: 'Only for $i = 0$. In other places the result is $2^i$ and not $1$.',
          choices: [
            { text: 'Only for $i = 0$', why: 'Compare with `!= 0` in that version.', right: true },
            { text: 'For all', why: 'For $n = 4$ and $i = 2$ the left side is $4$.' },
            { text: 'For none', why: 'For $i = 0$ it gives $0$ or $1$.' }
          ],
          code: ['last = (n >> i) & 1', 'return last == 1'],
          added: [0, 1]
        }
      ],
      generateSteps({ n, i }) {
        const wide = width(n, 2 ** i);
        const x = n >> i;
        const last = x & 1;
        const rows = [['n', n], ['n >> i', null], ['1', null], ['last', null]];
        const steps = [];
        const push = (o, active = []) => steps.push({ items: [], grid: asTiles(bits(rows.map((r) => [...r]), wide, { active })), ...o });
        push({ say: `${n} in binary. Look for bit ${i}.`, vars: { n, i }, pseudoLine: 0, cppLine: 0 }, [[0, i]]);
        push({
          say: `Shift everything to the right by ${i}.`,
          ask: { q: `Where does bit ${i} stand after a shift by ${i}?`, choices: [
            { text: 'At place 0', why: `${i} - ${i} = 0.`, right: true },
            { text: `At place ${2 * i + 1}`, why: 'The row moves to the right, towards smaller places.' },
            { text: 'It has fallen off', why: `Only the places below ${i} fall off.` }
          ] },
          vars: { n, i }, pseudoLine: 0, cppLine: 0
        }, [[0, i]]);
        rows[1][1] = x;
        push({ say: `The row now reads ${x}. Bit ${i} stands at the end.`, vars: { n, i }, pseudoLine: 0, cppLine: 1 }, [[1, 0]]);
        rows[2][1] = 1;
        rows[3][1] = last;
        push({ say: `AND with 1 keeps only the last bit: ${last}.`, vars: { n, i, last }, pseudoLine: 0, cppLine: 1 }, [[3, 0]]);
        push({ say: last ? 'The bit is 1. The answer is yes.' : 'The bit is 0. The answer is no.', vars: { n, i, last }, pseudoLine: 1, cppLine: 2, result: last === 1 }, [[3, 0]]);
        return steps;
      }
    }
  ],
  slips: [
    'Counting the places from the left, or from $1$.',
    'Comparing `n & (1 << i)` with $1$. It is $0$ or $2^i$.',
    'Leaving out brackets. In C++ `==` comes before `&`.'
  ],
  quiz: [
    {
      q: 'Which bits of $18$ are on?',
      choices: [
        { text: 'Bits $4$ and $1$', why: '$16 + 2 = 18$.', right: true },
        { text: 'Bits $1$ and $8$', why: 'Those are digits of $18$, not places. Bit $8$ is worth $256$.' },
        { text: 'Bits $3$ and $1$', why: '$8 + 2 = 10$.' }
      ]
    },
    {
      q: 'Bit $5$ of $n$ is on. What can you say for sure?',
      choices: [
        { text: '$n$ is at least $32$', why: 'This bit alone is worth $32$.', right: true },
        { text: '$n$ is odd', why: 'That depends on bit $0$.' },
        { text: '$n$ is exactly $32$', why: 'Other bits can be on as well.' }
      ]
    },
    {
      q: 'You want to know whether bits $0$ and $2$ are both on. Which test is right?',
      choices: [
        { text: '`(n & 5) == 5`', why: '$5$ is $101$. Both bits must survive.', right: true },
        { text: '`(n & 5) != 0`', why: 'That is true even if only one of them is on.' },
        { text: '`(n | 5) == 5`', why: 'That asks whether no other bit is on.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'One shift and one AND. The loop takes $O(i)$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Nothing but a single bit is kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-the-i-th-bit-is-set-or-not',
    blog: null
  }
};
