// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure bestSum(a, k):',
  '  best[0] = 0',
  '  for i from 1 to n:',
  '    top = 0, best[i] = 0',
  '    for each length len from 1 to min(k, i):',
  '      top = max(top, a[i - len])',
  '      best[i] = max(best[i], best[i - len] + top * len)',
  '  return best[n]'
];

export default {
  slug: 'partition-array-for-maximum-sum',
  topic: 'dp',
  title: 'Partition Array for Maximum Sum',
  summary: 'Cut the list `a` into pieces of at most $k$ neighbours. In each piece, every number then becomes the largest number of the piece. What is the largest possible sum of the new list?',
  defaultInput: { a: [1, 15, 7, 9, 2], k: 3 },
  extraInputs: [{ a: [4], k: 1 }, { a: [2, 5, 3], k: 1 }, { a: [1, 9], k: 2 }, { a: [6, 6, 6, 6], k: 2 }],
  makeInput() {
    return { a: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 12)), k: 2 + Math.floor(Math.random() * 2) };
  },
  expected({ a, k }) {
    const go = (i) => {
      if (i === a.length) return 0;
      let best = 0;
      for (let j = i + 1; j <= Math.min(a.length, i + k); j++) best = Math.max(best, Math.max(...a.slice(i, j)) * (j - i) + go(j));
      return best;
    };
    return go(0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int slow(const vector<int>& a, int k, size_t i) {',
    '  if (i == a.size()) return 0;',
    '  int best = 0, top = 0;',
    '  for (size_t j = i; j < a.size() && j < i + k; ++j) {',
    '    top = max(top, a[j]);',
    '    best = max(best, top * (int)(j - i + 1) + slow(a, k, j + 1));',
    '  }',
    '  return best;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> a(1 + rand() % 10);',
    '    for (int& x : a) x = rand() % 30;',
    '    int k = 1 + rand() % 4;',
    '    if (bestSum(a, k) != slow(a, k, 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A large number can lift its neighbours. But each number can be in only one piece. Who should be lifted by whom?',
    uses: [
      { title: 'Forming groups', detail: 'Neighbours are put into groups, and the group is worth as much as its best member times its size.' },
      { title: 'The last piece decides', detail: 'Many tasks about cutting a list are solved by trying each possible last piece.' }
    ]
  },
  story: {
    title: 'Tall friends',
    text: 'Children stand in a row. Up to $k$ neighbours may join hands, and then each of them counts as tall as the tallest one in the group. How tall can the whole row get? Think about the last group. It can have one child, or two, up to $k$. For each size you take the tallest child times the number of children. For everyone standing before this group you know the best result already. Add both, and keep the best size.'
  },
  guessFirst: {
    question: 'The list is $1, 9$, and $k = 2$. What is the largest sum?',
    choices: ['$18$', '$10$', '$9$'],
    correctIndex: 0,
    explanation: 'Together in one piece both become $9$.'
  },
  onlyOneNote: 'You can also start from the front and ask for the first piece instead of the last one. It is the same idea in the other direction.',
  approaches: [
    {
      id: 'last-piece',
      name: 'Try each length of the last piece',
      wasteful: null,
      idea: 'For each beginning of the list, keep the best sum. Try all lengths of the last piece from $1$ to $k$.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestSum(vector<int> a, int k) {',
        '    int n = a.size();',
        '    vector<int> best(n + 1, 0);',
        '    for (int i = 1; i <= n; i++) {',
        '        int top = 0;',
        '        for (int len = 1; len <= min(k, i); len++) {',
        '            top = max(top, a[i - len]);',
        '            best[i] = max(best[i], best[i - len] + top * len);',
        '        }',
        '    }',
        '    return best[n];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you decide for a beginning of the list?',
          answer: 'How long its last piece is.',
          choices: [
            { text: 'The length of the last piece', why: 'What lies before it is a shorter beginning.', right: true },
            { text: 'The number of pieces', why: 'It may be anything.' },
            { text: 'Which number is the largest of all', why: 'It can lift only its near neighbours.' }
          ],
          code: ['for each beginning: try each length of the last piece, and take the best'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two loops do you need?',
          answer: 'One over the beginnings, and in it one over the lengths from $1$ to $k$.',
          choices: [
            { text: 'Beginnings outside, lengths inside', why: 'So all shorter beginnings are ready.', right: true },
            { text: 'Only over pieces of length $k$', why: 'Shorter pieces can be better.' },
            { text: 'Over all ways to cut', why: 'There are far too many.' }
          ],
          code: ['for i from 1 to n:', '  for each length len from 1 to k:', '    what if the last piece has this length?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is the last piece worth?',
          answer: 'Its largest number times its length.',
          choices: [
            { text: '`top * len`', why: 'All `len` numbers become `top`.', right: true },
            { text: 'The sum of its numbers', why: 'They change to the largest one.' },
            { text: '`top`', why: 'Each of the numbers counts.' }
          ],
          code: ['for i from 1 to n:', '  for each length len from 1 to k:', '    top = largest number of the last len numbers', '    best[i] = max(best[i], best[i - len] + top * len)'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you get the largest number of the piece without a new search?',
          answer: 'Keep it in `top`. A longer piece adds only one number on the left.',
          choices: [
            { text: 'Compare `top` with the one new number', why: 'The piece grows to the left by one.', right: true },
            { text: 'Look through the piece each time', why: 'That works, but costs one more loop.' },
            { text: 'Sort the list first', why: 'Then the neighbours are lost.' }
          ],
          code: [plan[0], '  best: one number for each beginning', plan[2], '    top = 0', plan[4], plan[5], plan[6], plan[7]],
          added: [0, 1, 3, 5, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'How long may the last piece be, if only $2$ numbers are there and $k = 3$?',
          answer: 'At most $2$.',
          choices: [
            { text: 'At most `min(k, i)`', why: 'It cannot be longer than the beginning itself.', right: true },
            { text: 'At most $k$', why: 'Then you would read numbers before the start of the list.' },
            { text: 'Exactly $k$', why: 'Shorter pieces are allowed.' }
          ],
          code: [plan[0], '  best: one number for each beginning', ...plan.slice(2)],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is `best[0]`?',
          answer: '$0$, for there is nothing to add up.',
          choices: [
            { text: '$0$', why: 'It is used when the last piece is the whole beginning.', right: true },
            { text: '$a[0]$', why: 'This number belongs to `best[1]`.' },
            { text: 'Minus infinity', why: 'An empty beginning is possible, and it is worth $0$.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ a, k }) {
        const steps = [];
        const n = a.length;
        const best = Array(n + 1).fill('·');
        best[0] = 0;
        const items = a.map((val, id) => ({ id, val }));
        const push = (o) => steps.push({ items, trays: [tray('best', best, o.on ?? [])], ...o, on: undefined });
        push({ on: [0], vars: { k }, say: 'best[0] is 0: an empty beginning is worth nothing.', pseudoLine: 1, cppLine: [5, 6] });
        let asks = 0;
        for (let i = 1; i <= n; i++) {
          let top = 0;
          let val = 0;
          const tried = [];
          const most = Math.min(k, i);
          for (let len = 1; len <= most; len++) {
            top = Math.max(top, a[i - len]);
            const sum = best[i - len] + top * len;
            const o = { range: [i - len, i - 1], active: [i - len], on: [i - len], vars: { k, i, len, top }, say: `First ${i} ${i === 1 ? 'number' : 'numbers'}, last piece with ${len}: the largest number is ${top}. Before it: ${best[i - len]}.`, pseudoLine: len === 1 ? [2, 3, 4, 5] : [4, 5], cppLine: len === 1 ? [7, 8, 9, 10] : [9, 10] };
            if (asks < 2 && ((len > 1 && len === most && i < n) || (n === 1) || (k === 1 && i === 2))) {
              asks++;
              o.ask = ask('What is this way worth?', [sum, `${best[i - len]} + ${top} * ${len}.`, true], [best[i - len] + a.slice(i - len, i).reduce((x, y) => x + y, 0), 'In the piece all numbers become the largest one.'], [best[i - len] + top, `The piece has ${len} ${len === 1 ? 'number' : 'numbers'}.`], [top * len, 'The part before the piece is missing.'], [sum + 1, 'Add once more.'], [sum + 2, 'Add once more.']);
            }
            push(o);
            const better = sum > val;
            val = Math.max(val, sum);
            tried.push(sum);
            best[i] = val;
            push({ range: [i - len, i - 1], on: [i - len, i], vars: { k, i, len, top }, say: `${best[i - len]} + ${top} * ${len} = ${sum}. ${better ? `best[${i}] is now ${val}.` : `best[${i}] stays ${val}.`}`, pseudoLine: 6, cppLine: 11 });
          }
        }
        push({ on: [n], vars: { k }, say: `best[${n}] is ${best[n]}. That is the largest possible sum.`, pseudoLine: 7, cppLine: 14, result: best[n] });
        return steps;
      }
    }
  ],
  slips: [
    'Making all pieces $k$ long.',
    'Looking for the largest number first and building a piece around it. That can cost more elsewhere.',
    'Reading `a[i]` instead of `a[i - len]`. Beginning $i$ ends at place $i - 1$.'
  ],
  quiz: [
    {
      q: '$k = 1$. What is the answer?',
      choices: [
        { text: 'The plain sum of the list', why: 'Each number is alone and stays as it is.', right: true },
        { text: 'The largest number times $n$', why: 'For that all must be in one piece.' },
        { text: '$0$', why: 'Pieces of one number are allowed.' }
      ]
    },
    {
      q: '$k = n$. What is the answer?',
      choices: [
        { text: 'The largest number times $n$', why: 'One single piece lifts all numbers.', right: true },
        { text: 'The plain sum', why: 'You can do better, unless all numbers are equal.' },
        { text: 'It cannot be known without the table', why: 'Nothing can ever get larger than the largest number.' }
      ]
    },
    {
      q: 'Can `best[i]` be less than `best[i - 1]`, if all numbers are at least $0$?',
      choices: [
        { text: 'It cannot', why: 'The new number alone as the last piece never makes the sum smaller.', right: true },
        { text: 'It can, if the new number is small', why: 'It still adds something, or at least nothing negative.' },
        { text: 'It can, if $k$ is small', why: 'Even $k = 1$ allows a piece with only the new number.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot k)$',
    timeExplain: 'For each of $n$ beginnings you try up to $k$ lengths.',
    space: '$O(n)$',
    spaceExplain: 'One number for each beginning.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/partition-array-for-maximum-sum',
    blog: null
  }
};
