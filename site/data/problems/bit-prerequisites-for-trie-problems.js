// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure xorByBits(a, b):',
  '  result = 0',
  '  for i from 30 down to 0:',
  '    x = bit i of a: shift a right by i places, take the last bit',
  '    y = bit i of b, in the same way',
  '    if x != y:',
  '      set bit i in result: result = result OR (1 shifted left by i places)',
  '  return result'
];

export default {
  slug: 'bit-prerequisites-for-trie-problems',
  topic: 'tries',
  title: 'Bit PreRequisites for TRIE Problems',
  summary: 'Three small tools are needed for the next problems: read bit $i$ of a number, set bit $i$ of a number, and compare bits with XOR, which gives $1$ if two bits differ. Use all three: find the XOR of $a$ and $b$ bit by bit, from the highest bit to the lowest.',
  defaultInput: { a: 9, b: 5 },
  extraInputs: [{ a: 0, b: 0 }, { a: 7, b: 7 }, { a: 1, b: 0 }, { a: 12, b: 3 }],
  makeInput() {
    return { a: Math.floor(Math.random() * 16), b: 1 + Math.floor(Math.random() * 15) };
  },
  expected({ a, b }) {
    return a ^ b;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 5000; ++t) {',
    '    int a = rand() % 2000000000, b = rand() % 2000000000;',
    '    if (t % 2) { a %= 40; b %= 40; }',
    '    if (xorByBits(a, b) != (a ^ b)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A number is a word made of zeros and ones. If you read it from the front, you can store it in a tree of letters.',
    uses: [
      { title: 'Largest XOR', detail: 'To make an XOR as large as possible, you decide bit by bit, the highest one first.' },
      { title: 'Finding differences', detail: 'XOR shows at a glance in which places two bit patterns differ. Simple checks for errors use this.' }
    ]
  },
  story: {
    title: 'Two rows of lamps',
    text: 'Two rows of lamps hang one above the other. A third row below should light up wherever the upper two differ. You walk from left to right and look at each place: both on or both off? Then the lamp below stays dark. One on and one off? Then you switch it on. The lamps on the left are worth the most: $8, 4, 2, 1$. One lamp on the left is worth more than all lamps to its right together. That is why it pays to decide about the left ones first.'
  },
  guessFirst: {
    question: 'Which is worth more: bit $4$ alone, or the bits $3, 2, 1, 0$ together?',
    choices: ['Bit $4$', 'The four bits together', 'Both are equal'],
    correctIndex: 0,
    explanation: 'Bit $4$ is worth $16$, and $8 + 4 + 2 + 1 = 15$.'
  },
  onlyOneNote: 'C++ has a sign for XOR: `a ^ b`. It does all bits at once. Here you do it by hand, for the same steps are used in a trie of bits.',
  approaches: [
    {
      id: 'bit-by-bit',
      name: 'Bit by bit from the top',
      wasteful: null,
      idea: 'Read bit $i$ of both numbers. If they differ, set bit $i$ in the result.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'int xorByBits(int a, int b) {',
        '    int result = 0;',
        '    for (int i = 30; i >= 0; i--) {',
        '        int x = (a >> i) & 1;',
        '        int y = (b >> i) & 1;',
        '        if (x != y) {',
        '            result = result | (1 << i);',
        '        }',
        '    }',
        '    return result;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When does XOR give a $1$?',
          answer: 'When the two bits differ.',
          choices: [
            { text: 'When the bits differ', why: '$0$ with $1$, or $1$ with $0$.', right: true },
            { text: 'When both bits are $1$', why: 'That is AND.' },
            { text: 'When at least one bit is $1$', why: 'That is OR.' }
          ],
          code: ['for each place: write 1 if the two bits differ'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you go through the bits?',
          answer: 'From the highest one to the lowest one.',
          choices: [
            { text: 'From high to low', why: 'For XOR any order works, but a trie needs this one: high bits matter most.', right: true },
            { text: 'Only the bits that are $1$ in $a$', why: 'A $1$ in $b$ alone counts as well.' },
            { text: 'Only the lowest bit', why: 'Each place counts.' }
          ],
          code: ['for i from 30 down to 0:', '  compare bit i of a and b'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you read bit $i$ of $a$?',
          answer: 'Shift $a$ right by $i$ places, then take the last bit with `& 1`.',
          choices: [
            { text: '`(a >> i) & 1`', why: 'The bit you want moves to the end, and the rest is cut off.', right: true },
            { text: '`a & i`', why: 'This compares the bits of $a$ with the bits of the number $i$.' },
            { text: '`a >> i`', why: 'All higher bits are still there.' }
          ],
          code: ['for i from 30 down to 0:', '  x = bit i of a', '  y = bit i of b', '  if x != y: set bit i in result'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you carry along?',
          answer: 'The result so far.',
          choices: [
            { text: 'One number `result`', why: 'Bit after bit is set in it.', right: true },
            { text: 'A list of all bits', why: 'A number is such a list already.' },
            { text: 'The last two bits', why: 'Each place stands on its own.' }
          ],
          code: [plan[0], plan[1], plan[2], '    x = bit i of a', '    y = bit i of b', '    if x != y: set bit i in result', plan[7]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The bits differ. How do you set bit $i$?',
          answer: '`result | (1 << i)`: a number with only bit $i$, joined with OR.',
          choices: [
            { text: '`result | (1 << i)`', why: 'OR switches this bit on and leaves all others alone.', right: true },
            { text: '`result + i`', why: '$i$ is the place, not the value of the bit.' },
            { text: '`result | i`', why: 'That sets the bits of the number $i$.' }
          ],
          code: plan,
          added: [3, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the loop start at $30$?',
          answer: 'The highest bit of a positive `int` is bit $30$. Bit $31$ holds the sign.',
          choices: [
            { text: 'Bit $30$ is the highest one of a positive `int`', why: 'If the numbers are small, the first rounds see only zeros.', right: true },
            { text: 'Because an `int` has $30$ bits', why: 'It has $32$, and one is for the sign.' },
            { text: 'Any number would do', why: 'If you start too low, high bits are lost.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ a, b }) {
        const steps = [];
        const top = Math.max(1, a.toString(2).length - 1, b.toString(2).length - 1);
        const places = Array.from({ length: top + 1 }, (_, c) => top - c);
        const bit = (v, i) => (v >> i) & 1;
        let result = 0;
        let known = top + 1; // bits from this one upwards are done
        const push = (i, o) => steps.push({ items: [], grid: { rows: [[{ id: 'h', val: 'bit' }, ...places.map((p) => ({ id: `h${p}`, val: p }))], [{ id: 'v', val: 'worth' }, ...places.map((p) => ({ id: `v${p}`, val: 1 << p }))], ...[['a', a], ['b', b]].map(([name, v]) => [{ id: name, val: `${name} = ${v}` }, ...places.map((p) => ({ id: `${name}${p}`, val: bit(v, p) }))]), [{ id: 'r', val: 'result' }, ...places.map((p) => ({ id: `r${p}`, val: p >= known ? bit(result, p) : '·' }))]], active: i === null ? [] : [[2, top - i + 1], [3, top - i + 1], ...(i >= known ? [[4, top - i + 1]] : [])], done: [] }, vars: { result }, ...o });
        push(null, { say: `Both numbers as bits. The places above bit ${top} are 0 in both, so they do not change the result.`, pseudoLine: [1, 2], cppLine: [3, 4] });
        let asks = 0;
        for (const i of places) {
          const [x, y] = [bit(a, i), bit(b, i)];
          const next = x === y ? result : result | (1 << i);
          const o = { say: `Bit ${i}: a has ${x}, b has ${y}.`, vars: { i, x, y, result }, pseudoLine: [2, 3, 4], cppLine: [4, 5, 6] };
          if (asks < 3 && (x !== y || i === 0)) {
            asks++;
            o.ask = ask('What is the result after this place?', [next, x === y ? 'The bits are equal, so nothing changes.' : `The bits differ. Bit ${i} is worth ${1 << i}.`, true], [x === y ? result | (1 << i) : result, x === y ? 'The bits are equal.' : 'The bits differ, so this place gets a 1.'], [next + 2, 'Look at what this place is worth.'], [next + 3, 'Look at what this place is worth.']);
          }
          push(i, o);
          result = next;
          known = i;
          push(i, { say: x === y ? 'They are equal. The result gets a 0 here.' : `They differ. Set bit ${i}, worth ${1 << i}. The result is now ${result}.`, vars: { i, x, y, result }, pseudoLine: x === y ? 5 : [5, 6], cppLine: x === y ? 7 : [7, 8] });
        }
        push(null, { say: `All places are done. ${a} XOR ${b} is ${result}.`, pseudoLine: 7, cppLine: 11, result });
        return steps;
      }
    }
  ],
  slips: [
    'Writing `a >> i & 1 == 1` without brackets. C++ compares first and gets something else.',
    'Counting places from $1$. The last bit is bit $0$.',
    'Adding $1$ instead of `1 << i`. Then the wrong place is set.'
  ],
  quiz: [
    {
      q: 'What is $x$ XOR $x$?',
      choices: [
        { text: '$0$', why: 'A number never differs from itself.', right: true },
        { text: '$x$', why: 'That is $x$ XOR $0$.' },
        { text: '$2x$', why: 'XOR is not a sum.' }
      ]
    },
    {
      q: 'You know $a$, and you want $a$ XOR $b$ to have a $1$ at place $i$. Which bit must $b$ have there?',
      choices: [
        { text: 'The opposite of the bit of $a$', why: 'Only different bits give $1$. This is the key to the largest XOR.', right: true },
        { text: 'The same as $a$', why: 'Equal bits give $0$.' },
        { text: 'Always $1$', why: 'If $a$ has a $1$ there, $b$ needs a $0$.' }
      ]
    },
    {
      q: 'Why do you look at the highest bit first when you want a large number?',
      choices: [
        { text: 'It is worth more than all lower bits together', why: 'A loss in the lower places never undoes this gain.', right: true },
        { text: 'It is read first by the computer', why: 'The computer sees all bits at once.' },
        { text: 'The lower bits are always $0$', why: 'They can be anything.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Always $31$ rounds, however large the numbers are.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bit-prerequisites-for-trie-problems',
    blog: null
  }
};
