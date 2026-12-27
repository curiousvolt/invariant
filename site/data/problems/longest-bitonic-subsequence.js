// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure longestBitonic(a):',
  '  up[i] = 1 and down[i] = 1 for all i',
  '  for i from 0 to n - 1:',
  '    for each j < i with a[j] < a[i]:',
  '      up[i] = max(up[i], up[j] + 1)',
  '  for i from n - 1 down to 0:',
  '    for each j > i with a[j] < a[i]:',
  '      down[i] = max(down[i], down[j] + 1)',
  '  return the largest up[i] + down[i] - 1'
];

export default {
  slug: 'longest-bitonic-subsequence',
  topic: 'dp',
  title: 'Longest Bitonic Subsequence',
  summary: 'A list is bitonic if its numbers first rise and then fall. It may also only rise or only fall. Leave out any numbers you like, but keep the order. How long is the longest bitonic list you can get?',
  defaultInput: { a: [5, 1, 4, 2, 3, 6, 8, 7] },
  extraInputs: [{ a: [1, 2, 3] }, { a: [3, 2, 1] }, { a: [7] }, { a: [2, 2, 2] }, { a: [1, 5, 3, 4, 2] }],
  makeInput() {
    const pool = Array.from({ length: 12 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { a: pool.slice(0, 5 + Math.floor(Math.random() * 3)) };
  },
  expected({ a }) {
    // Try every choice of numbers.
    let best = 0;
    for (let mask = 1; mask < 1 << a.length; mask++) {
      const list = a.filter((_, i) => (mask >> i) & 1);
      let i = 1;
      while (i < list.length && list[i] > list[i - 1]) i++;
      while (i < list.length && list[i] < list[i - 1]) i++;
      if (i === list.length) best = Math.max(best, list.length);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 800; ++t) {',
    '    vector<int> a(1 + rand() % 9);',
    '    for (int& x : a) x = rand() % 10;',
    '    int best = 0;',
    '    for (int mask = 1; mask < (1 << a.size()); ++mask) {',
    '      vector<int> b;',
    '      for (size_t i = 0; i < a.size(); ++i) if ((mask >> i) & 1) b.push_back(a[i]);',
    '      size_t i = 1;',
    '      while (i < b.size() && b[i] > b[i - 1]) ++i;',
    '      while (i < b.size() && b[i] < b[i - 1]) ++i;',
    '      if (i == b.size()) best = max(best, (int)b.size());',
    '    }',
    '    if (longestBitonic(a) != best) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A list that rises and then falls has a peak. If you fix the peak, the task falls into two tasks you know.',
    uses: [
      { title: 'Up and down again', detail: 'A mountain tour, a temperature over a day, the visitors of a shop: many things rise to a peak and fall again.' },
      { title: 'Fix the middle', detail: 'Choose one point, solve the left and the right side on their own, and put both together.' }
    ]
  },
  story: {
    title: 'The view from the top',
    text: 'Stones of different heights lie in a row, and you want to build a mountain of steps by taking stones away. Ask each stone: "If you are the top, how many steps can lead up to you from the left, and how many can lead down to the right?" The left side is the longest rising list that ends here. The right side is the same thing, seen from the other end. Add both numbers. The stone at the top was counted twice, so take off one.'
  },
  guessFirst: {
    question: 'The longest rising list up to a number has length $3$, the longest falling list from it has length $4$. How long is the bitonic list with this peak?',
    choices: ['$6$', '$7$', '$4$'],
    correctIndex: 0,
    explanation: 'The peak is part of both lists, so it is counted twice: $3 + 4 - 1$.'
  },
  onlyOneNote: 'Both lists can also be computed with binary search in $O(n \\cdot \\log n)$. The idea with the peak stays the same.',
  approaches: [
    {
      id: 'two-lists-and-a-peak',
      name: 'Rising from the left, falling to the right',
      wasteful: null,
      idea: 'For each number, compute the longest rising list that ends there and the longest falling list that starts there. Join both at the peak.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int longestBitonic(vector<int> a) {',
        '    int n = a.size();',
        '    vector<int> up(n, 1), down(n, 1);',
        '    for (int i = 0; i < n; i++) {',
        '        for (int j = 0; j < i; j++) {',
        '            if (a[j] < a[i]) up[i] = max(up[i], up[j] + 1);',
        '        }',
        '    }',
        '    for (int i = n - 1; i >= 0; i--) {',
        '        for (int j = n - 1; j > i; j--) {',
        '            if (a[j] < a[i]) down[i] = max(down[i], down[j] + 1);',
        '        }',
        '    }',
        '    int best = 0;',
        '    for (int i = 0; i < n; i++) best = max(best, up[i] + down[i] - 1);',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does every bitonic list have?',
          answer: 'A peak: before it the numbers rise, after it they fall.',
          choices: [
            { text: 'A largest number, the peak', why: 'The left and the right side can be planned on their own.', right: true },
            { text: 'The same number of steps on both sides', why: 'One side may even be empty.' },
            { text: 'The largest number of the whole list', why: 'The best peak can be a smaller number.' }
          ],
          code: ['for each number as the peak: longest way up + longest way down'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many walks over the list are needed?',
          answer: 'One for the ways up, one for the ways down, and one to join them.',
          choices: [
            { text: 'Three, one after the other', why: 'Both lists must be complete before you join them.', right: true },
            { text: 'One for each peak and each length', why: 'The numbers `up` and `down` save this work.' },
            { text: 'Only one', why: 'The way down needs the numbers on the right.' }
          ],
          code: ['for each i from the left:', '  up[i] = longest rising list that ends at i', 'for each i from the right:', '  down[i] = longest falling list that starts at i', 'return the largest up[i] + down[i] - 1'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find `up[i]`?',
          answer: 'Look at every smaller number on the left and add one to its `up`.',
          choices: [
            { text: 'The best `up[j] + 1` over all smaller numbers on the left', why: 'The list before $a[i]$ must end with a smaller number.', right: true },
            { text: '`up[i - 1] + 1`', why: 'The number just before may be larger.' },
            { text: 'The count of smaller numbers on the left', why: 'They need not rise.' }
          ],
          code: ['for i from 0 to n - 1:', '  for each j < i with a[j] < a[i]:', '    up[i] = max(up[i], up[j] + 1)', 'the same from the right for down', 'return the largest up[i] + down[i] - 1'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which lists do you need?',
          answer: '`up` and `down`, one number for each place.',
          choices: [
            { text: 'Two lists of $n$ numbers', why: 'Any place could be the peak.', right: true },
            { text: 'Only the best way up', why: 'It may end at a place with a short way down.' },
            { text: 'All rising lists', why: 'Their lengths are enough.' }
          ],
          code: [plan[0], '  up and down: one number per place', plan[2], plan[3], plan[4], plan[5], plan[6], plan[7], plan[8]],
          added: [0, 1, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which numbers right of $i$ can follow it on the way down?',
          answer: 'Those that are smaller than $a[i]$.',
          choices: [
            { text: 'Smaller ones: `a[j] < a[i]`', why: 'It is the same condition as on the left.', right: true },
            { text: 'Larger ones', why: 'Then you would go up again.' },
            { text: 'Equal ones, too', why: 'The numbers must really fall.' }
          ],
          code: [plan[0], '  up and down: one number per place', ...plan.slice(2)],
          added: [6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does `down[i] = 1` mean?',
          answer: 'There is no way down behind the peak, so the list only rises.',
          choices: [
            { text: 'The list only rises up to $a[i]$', why: 'This is allowed and needs no special case.', right: true },
            { text: '$a[i]$ cannot be a peak', why: 'It can, the right side is just empty.' },
            { text: 'One number follows', why: 'The peak itself is the one that is counted.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ a }) {
        const steps = [];
        const n = a.length;
        const up = Array(n).fill('·');
        const down = Array(n).fill('·');
        const items = a.map((val, id) => ({ id, val }));
        const push = (o) => steps.push({ items, trays: [{ label: 'up', items: up.map((val, i) => ({ id: `u${i}`, val })), active: o.ua ?? [] }, { label: 'down', items: down.map((val, i) => ({ id: `d${i}`, val })), active: o.da ?? [] }], ...o, ua: undefined, da: undefined });
        push({ say: 'For each number find the longest way up to it and the longest way down from it.', pseudoLine: 1, cppLine: 6 });
        let asks = 0;
        for (let i = 0; i < n; i++) {
          const small = a.map((_, j) => j).filter((j) => j < i && a[j] < a[i]);
          const val = 1 + Math.max(0, ...small.map((j) => up[j]));
          const o = { active: [i], compare: small, pointers: { i }, ua: small, say: small.length ? `Smaller numbers left of ${a[i]}: ${small.map((j) => `${a[j]} (up ${up[j]})`).join(', ')}.` : `Nothing to the left of ${a[i]} is smaller.`, pseudoLine: [2, 3], cppLine: [7, 8, 9] };
          if (asks < 1 && (n === 1 || (small.length > 1 && small.length + 1 !== val) || i === n - 1)) {
            asks++;
            o.ask = ask(`What is up for ${a[i]}?`, [val, small.length ? 'The largest up among them, plus one.' : 'The list has only this number.', true], [small.length + 1, 'The smaller numbers need not rise themselves.'], [val - 1, `Do not forget ${a[i]} itself.`], [val + 1, 'Only one number is added.'], [val + 2, 'Only one number is added.']);
          }
          push(o);
          up[i] = val;
          push({ active: [i], pointers: { i }, ua: [i], say: `up for ${a[i]} is ${val}.`, pseudoLine: 4, cppLine: 9 });
        }
        const early = asks;
        for (let i = n - 1; i >= 0; i--) {
          const small = a.map((_, j) => j).filter((j) => j > i && a[j] < a[i]);
          const val = 1 + Math.max(0, ...small.map((j) => down[j]));
          const o = { active: [i], compare: small, pointers: { i }, da: small, say: small.length ? `Smaller numbers right of ${a[i]}: ${small.map((j) => `${a[j]} (down ${down[j]})`).join(', ')}.` : `Nothing to the right of ${a[i]} is smaller.`, pseudoLine: [5, 6], cppLine: [12, 13, 14] };
          if (n > 1 && asks < early + 1 && ((small.length > 1 && small.length + 1 !== val) || i === 0)) {
            asks++;
            o.ask = ask(`What is down for ${a[i]}?`, [val, small.length ? 'The largest down among them, plus one.' : 'The list has only this number.', true], [small.length + 1, 'The smaller numbers need not fall themselves.'], [val - 1, `Do not forget ${a[i]} itself.`], [val + 1, 'Only one number is added.'], [val + 2, 'Only one number is added.']);
          }
          push(o);
          down[i] = val;
          push({ active: [i], pointers: { i }, da: [i], say: `down for ${a[i]} is ${val}.`, pseudoLine: 7, cppLine: 14 });
        }
        let best = 0;
        let peak = 0;
        a.forEach((_, i) => { if (up[i] + down[i] - 1 > best) { best = up[i] + down[i] - 1; peak = i; } });
        push({ active: [peak], ua: [peak], da: [peak], say: `Try each number as the peak. The best one is ${a[peak]}, with up ${up[peak]} and down ${down[peak]}.`, pseudoLine: 8, cppLine: [17, 18], ...(n > 1 ? { ask: ask('How long is the bitonic list with this peak?', [best, 'The peak is counted twice, so take off one.', true], [best + 1, 'The peak is part of both lists. Count it once.'], [best - 1, 'Take off only one.'], [best + 2, 'Add up and down.']) } : {}) });
        push({ found: [peak], ua: [peak], da: [peak], say: `${up[peak]} + ${down[peak]} - 1 = ${best}. That is the longest bitonic list.`, pseudoLine: 8, cppLine: 19, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to take off one for the peak.',
    'Taking the longest rising list and going on from its end. The best peak may be elsewhere.',
    'Letting equal numbers follow each other.'
  ],
  quiz: [
    {
      q: 'A list only falls, like $9, 6, 4, 1$. What is the answer?',
      choices: [
        { text: '$4$', why: 'The peak is $9$, and the left side is empty.', right: true },
        { text: '$1$', why: 'Falling only is allowed.' },
        { text: '$5$', why: 'There are only $4$ numbers.' }
      ]
    },
    {
      q: 'What is another way to see `down`?',
      choices: [
        { text: 'It is `up` for the list read backwards', why: 'Then the falling part becomes a rising one.', right: true },
        { text: 'It is $n$ minus `up`', why: 'The two numbers have nothing to do with each other.' },
        { text: 'It is `up` for the negative numbers', why: 'That gives falling lists that end at $i$, not ones that start there.' }
      ]
    },
    {
      q: 'Is the largest number always the best peak?',
      choices: [
        { text: 'Not always', why: 'In $9, 1, 2, 3, 4, 3, 2$ the peak $4$ gives more than $9$.', right: true },
        { text: 'Always', why: 'It may stand at the edge, with few numbers that fit.' },
        { text: 'Only if it stands in the middle', why: 'Even then another number can be better.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'For each number you look at all numbers on one side, twice.',
    space: '$O(n)$',
    spaceExplain: 'Two lists of lengths.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-bitonic-subsequence',
    blog: null
  }
};
