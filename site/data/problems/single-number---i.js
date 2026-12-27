// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure single(a):',
  '  seen = empty map',
  '  for each x in a:',
  '    seen[x] = seen[x] + 1',
  '  for each x in a:',
  '    if seen[x] == 1:',
  '      return x'
];

const fast = [
  'procedure single(a):',
  '  rest = 0',
  '  for each x in a:',
  '    rest = rest XOR x',
  '  return rest'
];

export default {
  slug: 'single-number---i',
  topic: 'bit-manipulation',
  title: 'Single Number - I',
  summary: 'In the array $a$ every number appears twice, except for one that appears once. Find it.',
  defaultInput: { a: [4, 7, 2, 4, 2] },
  extraInputs: [{ a: [6] }, { a: [3, 3, 1] }, { a: [9, 5, 9] }],
  makeInput() {
    const pool = Array.from({ length: 15 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const pairs = pool.slice(0, 2 + Math.floor(Math.random() * 2));
    return { a: [...pairs, ...pairs, pool[6]].sort(() => Math.random() - 0.5) };
  },
  expected({ a }) {
    return a.find((x) => a.indexOf(x) === a.lastIndexOf(x));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> a;',
    '    int one = rand() % 100 - 50;',
    '    a.push_back(one);',
    '    for (int i = 0; i < rand() % 8; ++i) { int x = 100 + i * 7; a.push_back(x); a.push_back(x); }',
    '    for (int i = (int)a.size() - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (single(a) != one) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A drawer full of socks, one without a partner. Can you find it without laying the pairs side by side?',
    uses: [
      { title: 'Pairs cancel out', detail: 'XOR forgets whatever comes twice, in any order.' },
      { title: 'Finding what is missing', detail: 'If you XOR all numbers that should be there with all that are, the missing one is left.' }
    ]
  },
  story: {
    title: 'A light switch for each sock',
    text: 'Each number flips certain switches. If the same number comes again, it flips the same switches back. So after both, everything is as it was. The order does not matter, for a switch only cares how often it was flipped. In the end, only the flips of the single number are left. The row of switches shows this number.'
  },
  guessFirst: {
    question: 'What is $4$ XOR $7$ XOR $4$?',
    choices: ['$7$', '$4$', '$15$'],
    correctIndex: 0,
    explanation: 'The two $4$s cancel out, although the $7$ stands between them.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count',
      name: 'Count each number',
      wasteful: null,
      idea: 'Count in a map how often each number appears. The one with the count $1$ is the answer.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <unordered_map>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int single(vector<int>& a) {',
        '    unordered_map<int, int> seen;',
        '    for (int x : a) {',
        '        seen[x]++;',
        '    }',
        '    for (int x : a) {',
        '        if (seen[x] == 1) {',
        '            return x;',
        '        }',
        '    }',
        '    return 0;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What makes the wanted number special?',
          answer: 'It appears once, all others twice.',
          choices: [
            { text: 'Its count is $1$', why: 'So count all numbers.', right: true },
            { text: 'It is the largest', why: 'Its size says nothing.' },
            { text: 'It stands in the middle', why: 'It can be anywhere.' }
          ],
          code: ['count each number and look for the count 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One walk to count, one to find.',
          choices: [
            { text: 'Two walks', why: 'Only after the first one are the counts complete.', right: true },
            { text: 'One walk per number', why: 'That is what counting by hand would take, about $n^2$ steps.' },
            { text: 'One walk with an early stop', why: 'The partner may still come.' }
          ],
          code: ['for each x: count it', 'for each x: is its count 1?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens when $x$ comes?',
          answer: 'Its count goes up by one.',
          choices: [
            { text: '`seen[x]` grows by $1$', why: 'New numbers start at $0$.', right: true },
            { text: '`seen[x]` becomes $x$', why: 'The map stores counts.' },
            { text: '$x$ is removed from $a$', why: 'The array stays as it is.' }
          ],
          code: ['for each x: seen[x] = seen[x] + 1', 'for each x: if seen[x] == 1, return x'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How much does the map store?',
          answer: 'One count for each different number, about $n / 2$.',
          choices: [
            { text: 'About $n / 2$ counts', why: 'That is the price of this way.', right: true },
            { text: 'One count', why: 'All numbers need their own.' },
            { text: 'Nothing', why: 'Then you could not count.' }
          ],
          code: ['procedure single(a):', '  seen = empty map', '  for each x in a: seen[x] = seen[x] + 1', '  for each x in a: if seen[x] == 1, return x'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is tested in the second walk?',
          answer: 'Whether the count is $1$.',
          choices: [
            { text: '`seen[x] == 1`', why: 'Only one number has it.', right: true },
            { text: '`seen[x] == 2`', why: 'These are the pairs.' },
            { text: '`x == 1`', why: 'It is about the count.' }
          ],
          code: slow,
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The array has one number. What is returned?',
          answer: 'This number.',
          choices: [
            { text: 'That number', why: 'Its count is $1$.', right: true },
            { text: '$0$', why: 'There is a single number, and it is found.' },
            { text: '$1$', why: 'That is its count.' }
          ],
          code: slow,
          added: [2, 4]
        }
      ],
      generateSteps({ a }) {
        const steps = [];
        const seen = new Map();
        let asks = 0;
        const push = (i, o) => steps.push({ items: a.map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], trays: [{ label: 'seen', items: [...seen].map(([x, c]) => ({ id: x, val: `${x}: ${c}` })), active: i === null ? [] : [[...seen.keys()].indexOf(a[i])].filter((k) => k >= 0) }], vars: {}, ...o });
        push(null, { say: 'The map is empty.', pseudoLine: 1, cppLine: 5 });
        a.forEach((x, i) => {
          seen.set(x, (seen.get(x) || 0) + 1);
          push(i, { say: `Count ${x}: ${seen.get(x)}.`, pseudoLine: [2, 3], cppLine: [6, 7] });
        });
        for (let i = 0; i < a.length; i++) {
          const x = a[i];
          const one = seen.get(x) === 1;
          const o = { say: `${x} was counted ${one ? 'once' : 'twice'}.`, pseudoLine: [4, 5], cppLine: [9, 10] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The count of ${x} is ${seen.get(x)}. What now?`, ['Go on to the next number', one ? 'It is the one without a partner.' : 'It has a partner.', !one], [`Return ${x}`, one ? 'It is the one without a partner.' : 'It has a partner.', one], ['Count again', 'The counts are complete.']);
          }
          push(i, o);
          if (one) {
            push(i, { say: `${x} is the single number.`, pseudoLine: 6, cppLine: 11, found: [i], result: x });
            break;
          }
        }
        return steps;
      }
    },
    {
      id: 'xor',
      name: 'XOR everything',
      wasteful: 'The map takes room for all the pairs, though they are of no interest.',
      idea: 'XOR all numbers. Equal numbers cancel out, in any order. What is left is the single one.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int single(vector<int>& a) {',
        '    int rest = 0;',
        '    for (int x : a) {',
        '        rest = rest ^ x;',
        '    }',
        '    return rest;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does XOR do with a number that comes twice?',
          answer: 'It cancels out.',
          choices: [
            { text: 'It disappears', why: '$x$ XOR $x$ is $0$.', right: true },
            { text: 'It is doubled', why: 'That is what adding does.' },
            { text: 'It stays once', why: 'That is OR or AND.' }
          ],
          code: ['combine all numbers by XOR; pairs cancel out'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One XOR per number.',
          choices: [
            { text: 'One walk with one XOR each', why: 'It needs no second walk.', right: true },
            { text: 'One round per pair', why: 'You do not know where the partners are, and need not know.' },
            { text: 'One round per bit', why: 'XOR takes all bits at once.' }
          ],
          code: ['for each x: XOR it into rest'],
          added: [0]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The partners do not stand side by side. Does it still work?',
          answer: 'It does. With XOR the order does not matter.',
          choices: [
            { text: 'It works in any order', why: 'Each bit only depends on how often it was flipped.', right: true },
            { text: 'Sort the array first', why: 'It is not needed.' },
            { text: 'Only for neighbours', why: '$4, 7, 4$ leaves $7$ too.' }
          ],
          code: ['for each x in a:', '  rest = rest XOR x'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'One number.',
          choices: [
            { text: '`rest`, which starts at $0$', why: '$0$ XOR $x$ is $x$.', right: true },
            { text: '`rest`, which starts at $1$', why: 'Then the last bit would be wrong in the end.' },
            { text: 'All numbers seen', why: 'That is the other way.' }
          ],
          code: ['procedure single(a):', '  rest = 0', '  for each x in a:', '    rest = rest XOR x'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is there a condition?',
          answer: 'There is none. Every number is treated alike.',
          choices: [
            { text: 'There is none', why: 'The pairs cancel out by themselves.', right: true },
            { text: 'Is $x$ new?', why: 'You need not know.' },
            { text: 'Is `rest` $0$?', why: 'It may be $0$ in between, and that is fine.' }
          ],
          code: fast,
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What would come out if a number appeared three times?',
          answer: 'It would stay, for only two of the three cancel out.',
          choices: [
            { text: 'It would be left, like a single one', why: 'XOR only knows odd and even counts.', right: true },
            { text: 'It would disappear', why: 'That needs an even count.' },
            { text: 'An error', why: 'It just gives another number.' }
          ],
          code: fast,
          added: [4]
        }
      ],
      generateSteps({ a }) {
        const steps = [];
        const wide = Math.max(4, ...a.map((x) => x.toString(2).length));
        const bits = (x) => x.toString(2).padStart(wide, '0');
        let [rest, asks] = [0, 0];
        const push = (i, o) => steps.push({ items: a.map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: [], vars: { rest, 'rest in binary': bits(rest) }, ...o });
        push(null, { say: 'rest starts at 0.', pseudoLine: 1, cppLine: 4 });
        a.forEach((x, i) => {
          const next = rest ^ x;
          const again = a.indexOf(x) < i;
          const o = { say: `${x} is ${bits(x)} in binary.`, pseudoLine: [2, 3], cppLine: [5, 6] };
          if (asks < 3 && i > 0) {
            asks++;
            const pool = [[`${rest | x}`, 'That is OR: places that are on in both must go off.'], [`${rest & x}`, 'That is AND.'], [`${rest + x}`, 'That is adding.'], [`${next + 1}`, 'Look at the last bit again.'], [`${next + 2}`, 'Look at the bit worth 2 again.']].filter(([t], k, all) => t !== `${next}` && all.findIndex(([u]) => u === t) === k).slice(0, 2);
            o.ask = ask(`rest is ${bits(rest)}, and ${x} is ${bits(x)}. What is ${rest} XOR ${x}?`, [`${next}`, `${bits(next)}: a place is on where the two differ.`, true], ...pool);
          }
          push(i, o);
          rest = next;
          push(i, { say: `rest is ${rest}.${again ? ` Both ${x}s have cancelled out.` : ''}`, pseudoLine: 3, cppLine: 6 });
          if (a.length === 1) steps[1].ask = ask(`What is 0 XOR ${x}?`, [`${x}`, '0 flips nothing.', true], ['0', `Then ${x} would be lost.`], [`${x + 1}`, '0 flips nothing.']);
        });
        push(null, { say: `All pairs have cancelled out. ${rest} is left.`, pseudoLine: 4, cppLine: 8, found: [a.indexOf(rest)], result: rest });
        return steps;
      }
    }
  ],
  slips: [
    'Starting `rest` with $1$ or with some number that is then counted twice.',
    'Using XOR when the others appear three times. That needs another idea.',
    'Reading `^` as "to the power of".'
  ],
  quiz: [
    {
      q: 'The others appear four times each, the wanted one once. Does XOR work?',
      choices: [
        { text: 'It does', why: 'An even count cancels out.', right: true },
        { text: 'It does not', why: 'Four flips leave a switch as it was.' },
        { text: 'Only if the array is sorted', why: 'The order does not matter.' }
      ]
    },
    {
      q: 'The numbers from $1$ to $5$ should all be there, but one is missing: $2, 5, 1, 4$. How does XOR find it?',
      choices: [
        { text: 'XOR these four with $1, 2, 3, 4, 5$', why: 'All but the missing one come twice.', right: true },
        { text: 'XOR only these four', why: 'That gives $2$, not $3$.' },
        { text: 'It cannot', why: 'It can, with the help of the full list.' }
      ]
    },
    {
      q: '`rest` is $0$ in the middle of the walk. What does it mean?',
      choices: [
        { text: 'So far everything has cancelled out', why: 'The single number is still to come.', right: true },
        { text: 'There is no single number', why: 'The walk is not over.' },
        { text: 'The answer is $0$', why: 'Only if it is $0$ at the end.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One XOR for each number.',
    space: '$O(1)$',
    spaceExplain: 'One number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/single-number---i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/single-number-i'
  }
};
