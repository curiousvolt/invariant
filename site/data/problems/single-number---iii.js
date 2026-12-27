// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure twoSingles(a):',
  '  both = 0',
  '  for each x in a: both = both XOR x',
  '  low = lowest bit that is on in both',
  '  p = 0, q = 0',
  '  for each x in a:',
  '    if x has the bit low: p = p XOR x',
  '    else: q = q XOR x',
  '  return the smaller one, then the larger one'
];

export default {
  slug: 'single-number---iii',
  topic: 'bit-manipulation',
  title: 'Single Number - III',
  summary: 'In the array $a$ every number appears twice, except for two different numbers that appear once each. Return these two in increasing order.',
  defaultInput: { a: [6, 3, 9, 3, 5, 9] },
  extraInputs: [{ a: [2, 7] }, { a: [4, 1, 4, 8] }, { a: [5, 5, 3, 2] }],
  makeInput() {
    const pool = Array.from({ length: 15 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const pairs = pool.slice(0, 1 + Math.floor(Math.random() * 2));
    return { a: [...pairs, ...pairs, pool[6], pool[7]].sort(() => Math.random() - 0.5) };
  },
  expected({ a }) {
    return a.filter((x) => a.indexOf(x) === a.lastIndexOf(x)).sort((x, y) => x - y);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    int p = rand() % 60 - 30, q = rand() % 60 - 30;',
    '    if (p == q) continue;',
    '    vector<int> a = {p, q};',
    '    for (int i = 0; i < rand() % 6; ++i) { int x = 100 + i * 7; a.push_back(x); a.push_back(x); }',
    '    for (int i = (int)a.size() - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (twoSingles(a) != vector<int>{min(p, q), max(p, q)}) return 1;',
    '  }',
    '  vector<int> e = {-2147483647 - 1, 0};',
    '  return twoSingles(e) == vector<int>{-2147483647 - 1, 0} ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: 'XOR of everything now gives a mix of two unknown numbers. How do you pull them apart?',
    uses: [
      { title: 'Split and reuse', detail: 'Divide the numbers into two groups so that each group is a task you have solved already.' },
      { title: 'One bit is enough', detail: 'To tell two things apart, you only need one place where they differ.' }
    ]
  },
  story: {
    title: 'Two tables',
    text: 'XOR of all leaves the difference of the two single numbers. A bit that is on there is on in one of them and off in the other. Take one such bit and set up two tables: numbers with this bit go to the left, the others to the right. Partners are equal, so they sit at the same table. The two single numbers sit at different ones. Now each table has pairs and one single guest, and that is the first task again.'
  },
  guessFirst: {
    question: 'The singles are $6 = 110$ and $5 = 101$. Which bit can tell them apart?',
    choices: ['The one worth $4$', 'The one worth $2$', 'None can'],
    correctIndex: 1,
    explanation: 'It is on in $6$ and off in $5$. The bit worth $4$ is on in both.'
  },
  onlyOneNote: 'Counting in a map or sorting works too. The first takes memory, the second more time.',
  approaches: [
    {
      id: 'split-by-a-bit',
      name: 'Split by one bit',
      wasteful: null,
      idea: 'XOR all numbers. Take a bit that is on in the result, split the numbers by it into two groups, and XOR each group by itself.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> twoSingles(vector<int>& a) {',
        '    unsigned both = 0;',
        '    for (int x : a) {',
        '        both = both ^ x;',
        '    }',
        '    unsigned low = both & (~both + 1);',
        '    int p = 0;',
        '    int q = 0;',
        '    for (int x : a) {',
        '        if (x & low) {',
        '            p = p ^ x;',
        '        } else {',
        '            q = q ^ x;',
        '        }',
        '    }',
        '    return {min(p, q), max(p, q)};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What would make this easy?',
          answer: 'Two groups with one single number in each.',
          choices: [
            { text: 'Two groups, one single number each', why: 'Then XOR solves each group.', right: true },
            { text: 'A sorted array', why: 'It helps, but sorting takes longer.' },
            { text: 'Fewer pairs', why: 'Pairs do not disturb XOR.' }
          ],
          code: ['split the numbers so that each part has one single number'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two walks are needed?',
          answer: 'One to find a bit for the split, one to XOR both groups.',
          choices: [
            { text: 'XOR of all, then XOR in two groups', why: 'The first result tells how to split.', right: true },
            { text: 'Split first, then XOR of all', why: 'Without the first XOR you do not know a good bit.' },
            { text: 'One walk per bit', why: 'One bit is enough.' }
          ],
          code: ['walk 1: both = XOR of all', 'choose a bit that is on in both', 'walk 2: XOR each group by itself'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Can partners land in different groups?',
          answer: 'They cannot. They are equal, so they have the same bit.',
          choices: [
            { text: 'They cannot', why: 'So the pairs cancel out within their group.', right: true },
            { text: 'They can', why: 'For that, their bits would have to differ.' },
            { text: 'Only if they are far apart', why: 'The place in the array does not matter.' }
          ],
          code: ['walk 1: both = XOR of all', 'choose a bit that is on in both', 'walk 2: x with this bit goes into p, the others into q'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you need lists for the two groups?',
          answer: 'You do not. One XOR for each group is enough.',
          choices: [
            { text: 'Two numbers, `p` and `q`', why: 'Each $x$ is put right into the XOR of its group.', right: true },
            { text: 'Two lists', why: 'They would take memory for all numbers.' },
            { text: 'One number', why: 'Then both singles would be mixed again.' }
          ],
          code: [...plan.slice(0, 3), '  low = a bit that is on in both', plan[4], plan[5], '    XOR x into p or into q', plan[8]],
          added: [0, 1, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'What decides where $x$ goes?',
          answer: 'Whether $x$ has the bit `low`.',
          choices: [
            { text: '`x AND low` is not $0$', why: '`low` has only this one bit on.', right: true },
            { text: '$x$ is smaller than `low`', why: 'It is about one bit, not about size.' },
            { text: '$x$ is odd', why: 'That is only right if `low` is $1$.' }
          ],
          code: [...plan.slice(0, 3), '  low = a bit that is on in both', ...plan.slice(4)],
          added: [6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can `both` be $0$, so that no bit is on?',
          answer: 'It cannot. The two single numbers are different.',
          choices: [
            { text: 'It cannot', why: 'Different numbers differ in some bit.', right: true },
            { text: 'It can, if all are pairs', why: 'The task promises two singles.' },
            { text: 'It is always $0$', why: 'Only the pairs cancel out.' }
          ],
          code: plan,
          added: [3]
        }
      ],
      generateSteps({ a }) {
        const steps = [];
        const wide = Math.max(3, ...a.map((x) => x.toString(2).length));
        const bits = (x) => x.toString(2).padStart(wide, '0');
        const [left, rightSide] = [[], []];
        let [both, low, p, q, asks] = [0, null, null, null, 0];
        const push = (i, o) => steps.push({ items: a.map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], ...(low === null ? {} : { trays: [{ label: `bit worth ${low} is on`, items: left.map((k) => ({ id: k, val: `${a[k]} = ${bits(a[k])}` })), active: [] }, { label: `bit worth ${low} is off`, items: rightSide.map((k) => ({ id: k, val: `${a[k]} = ${bits(a[k])}` })), active: [] }] }), vars: { both: `${both} = ${bits(both)}`, ...(low === null ? {} : { low }), ...(p === null ? {} : { p, q }) }, ...o });
        push(null, { say: 'First XOR all numbers.', pseudoLine: 1, cppLine: 5 });
        a.forEach((x, i) => {
          both ^= x;
          push(i, { say: `XOR ${x} = ${bits(x)}. both is ${bits(both)}.`, pseudoLine: 2, cppLine: [6, 7] });
        });
        const pick = both & -both;
        const off = Array.from({ length: wide }, (_, k) => 2 ** k).filter((v) => !(both & v));
        push(null, { say: `The pairs have cancelled out. both = ${bits(both)} shows where the two singles differ.`, pseudoLine: 3, cppLine: 9, ask: off.length ? ask('Which bit can split the two singles?', [`The one worth ${pick}`, 'It is on in both, so the singles differ there.', true], [`The one worth ${off[0]}`, 'It is off, so the singles are equal there.'], off[1] ? [`The one worth ${off[1]}`, 'It is off, so the singles are equal there.'] : ['None of them', 'Each bit that is on would do.']) : ask('Which bit can split the two singles?', [`Any, for example the one worth ${pick}`, 'All bits are on, so the singles differ everywhere.', true], ['None of them', 'They differ in every place.'], ['Only the highest one', 'Each bit that is on would do.']) });
        low = pick;
        push(null, { say: `Take the lowest one, worth ${low}.`, pseudoLine: 3, cppLine: 9 });
        [p, q] = [0, 0];
        push(null, { say: 'Two groups, each with its own XOR.', pseudoLine: 4, cppLine: [10, 11] });
        a.forEach((x, i) => {
          const on = (x & low) !== 0;
          if (asks < 2) {
            asks++;
            push(i, { say: `${x} is ${bits(x)}.`, pseudoLine: [5, 6], cppLine: [12, 13], ask: ask(`${x} is ${bits(x)}. Into which XOR does it go?`, ['p', on ? `The bit worth ${low} is on.` : `The bit worth ${low} is off.`, on], ['q', on ? `The bit worth ${low} is on.` : `The bit worth ${low} is off.`, !on], ['Both', 'Each number belongs to one group.']) });
          }
          if (on) {
            left.push(i);
            p ^= x;
          } else {
            rightSide.push(i);
            q ^= x;
          }
          push(i, { say: `${x} goes to the ${on ? 'first' : 'second'} group. ${on ? `p is ${p}` : `q is ${q}`}.`, pseudoLine: on ? 6 : 7, cppLine: on ? [13, 14] : [15, 16] });
        });
        const result = [Math.min(p, q), Math.max(p, q)];
        push(null, { say: `The single numbers are ${result[0]} and ${result[1]}.`, pseudoLine: 8, cppLine: 19, result });
        return steps;
      }
    }
  ],
  slips: [
    'Splitting by a bit that is off in `both`. Then the two singles sit in the same group.',
    'Leaving out the brackets in `(x & low) == 0`.',
    'Computing `both & -both` for the smallest `int`. There `-both` overflows, so use an unsigned number.'
  ],
  quiz: [
    {
      q: 'What is `both` for the singles $6$ and $5$?',
      choices: [
        { text: '$3$', why: '$110$ XOR $101 = 011$.', right: true },
        { text: '$11$', why: 'XOR does not add.' },
        { text: '$4$', why: 'That is AND.' }
      ]
    },
    {
      q: 'Why the lowest bit that is on, and not another one?',
      choices: [
        { text: 'It is easy to get. Any other would do too', why: '`both AND -both` gives it in one step.', right: true },
        { text: 'Only the lowest one works', why: 'The singles differ at each bit that is on.' },
        { text: 'It makes both groups equally large', why: 'The groups may have any size.' }
      ]
    },
    {
      q: 'Would this work for three single numbers?',
      choices: [
        { text: 'Not like this', why: 'One of the two groups would hold two singles.', right: true },
        { text: 'It works unchanged', why: 'Two groups cannot separate three.' },
        { text: 'It works with `mod 3`', why: 'That helps with triples, not with three singles.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two walks through the array.',
    space: '$O(1)$',
    spaceExplain: 'Four numbers. The groups are never stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/single-number---iii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/single-number-iii'
  }
};
