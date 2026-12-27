// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c) => c !== right).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure kth(a, b, k):',
  '  if a is longer than b: swap them',
  '  low = max(0, k - length of b)',
  '  high = min(k, length of a)',
  '  while true:',
  '    i = (low + high) // 2',
  '    j = k - i',
  '    if i > 0 and j < length of b and a[i - 1] > b[j]:',
  '      high = i - 1',
  '    else if j > 0 and i < length of a and b[j - 1] > a[i]:',
  '      low = i + 1',
  '    else:',
  '      return larger of a[i - 1] and b[j - 1]'
];

export default {
  slug: 'kth-element-of-2-sorted-arrays',
  topic: 'binary-search',
  title: 'Kth Element of 2 Sorted Arrays',
  summary: 'Two sorted lists are given. If all their numbers stood in one sorted list, which number would be the $k$-th? (The first one is $k = 1$.)',
  defaultInput: { a: [2, 3, 4, 5, 9], b: [6, 8, 10, 11], k: 5 },
  extraInputs: [{ a: [5], b: [], k: 1 }, { a: [1, 2, 3], b: [7, 8], k: 5 }, { a: [100, 112], b: [72, 86, 113], k: 1 }],
  makeInput() {
    const pool = Array.from({ length: 24 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const a = pool.slice(0, 3 + Math.floor(Math.random() * 3)).sort((x, y) => x - y);
    const b = pool.slice(6, 10 + Math.floor(Math.random() * 3)).sort((x, y) => x - y);
    return { a, b, k: 1 + Math.floor(Math.random() * (a.length + b.length)) };
  },
  expected({ a, b, k }) {
    return [...a, ...b].sort((x, y) => x - y)[k - 1];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 4000; ++t) {',
    '    vector<int> a(rand() % 8), b(rand() % 8);',
    '    if (a.empty() && b.empty()) a.push_back(1);',
    '    for (int& x : a) x = rand() % 15 - 5;',
    '    for (int& x : b) x = rand() % 15 - 5;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    vector<int> c = a;',
    '    c.insert(c.end(), b.begin(), b.end());',
    '    sort(c.begin(), c.end());',
    '    int k = 1 + rand() % c.size();',
    '    if (kth(a, b, k) != c[k - 1]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two races, two sorted lists of times. Who was fifth in both races together?',
    uses: [
      { title: 'Ranks over several lists', detail: 'Large result lists are kept in parts, each sorted. A rank can be found without joining them.' },
      { title: 'Limits such as "the best $10\\%$"', detail: 'The number at a certain place decides who is in and who is out.' }
    ]
  },
  story: {
    title: 'The first k numbers form a left side',
    text: 'The $k$ smallest numbers come partly from $a$ and partly from $b$: say $i$ from $a$, and then $k - i$ from $b$. In each list they stand at the front. So you only have to find $i$. A choice is right when no chosen number is larger than one that was left behind. The $k$-th number is then the largest of the chosen ones, and it stands right at one of the two cuts.'
  },
  guessFirst: {
    question: 'You need the $6$ smallest numbers. $a$ gives $2$ of them. How many does $b$ give, and where do they stand?',
    choices: ['$4$, at its front', '$4$, at its end', '$6$, at its front'],
    correctIndex: 0,
    explanation: 'The rest must come from $b$, and its smallest numbers stand at the front.'
  },
  onlyOneNote: 'Merging the lists up to the $k$-th number also works and is shown in Median of 2 Sorted Arrays. Here only the jump to the right cut is new: the left side now has $k$ numbers.',
  approaches: [
    {
      id: 'cut-after-k',
      name: 'Cut after k numbers',
      wasteful: null,
      idea: 'Search by halving how many of the $k$ smallest numbers come from the shorter list. The cut is right when no chosen number is larger than a number left behind.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <climits>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int kth(vector<int> a, vector<int> b, int k) {',
        '    if (a.size() > b.size()) {',
        '        swap(a, b);',
        '    }',
        '    int n = a.size();',
        '    int m = b.size();',
        '    int low = max(0, k - m);',
        '    int high = min(k, n);',
        '    while (true) {',
        '        int i = (low + high) / 2;',
        '        int j = k - i;',
        '        int leftA = i > 0 ? a[i - 1] : INT_MIN;',
        '        int rightA = i < n ? a[i] : INT_MAX;',
        '        int leftB = j > 0 ? b[j - 1] : INT_MIN;',
        '        int rightB = j < m ? b[j] : INT_MAX;',
        '        if (leftA > rightB) {',
        '            high = i - 1;',
        '        } else if (leftB > rightA) {',
        '            low = i + 1;',
        '        } else {',
        '            return max(leftA, leftB);',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where do the $k$ smallest numbers stand?',
          answer: 'At the front of both lists: some in $a$, the rest in $b$.',
          choices: [
            { text: 'At the front of both lists', why: 'Each list is sorted, so its smallest numbers come first.', right: true },
            { text: 'All in the list with the smaller first number', why: 'The other list may hold small numbers too.' },
            { text: 'Around the middle of both lists', why: 'That is true only if $k$ is about half of all.' }
          ],
          code: ['choose i numbers from the front of a and k - i from the front of b'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Try a value for $i$ and correct it.',
          choices: [
            { text: 'Try the middle value of $i$ and drop half', why: 'A wrong cut tells you in which direction to go.', right: true },
            { text: 'Take the smaller front number $k$ times', why: 'That is merging. It takes $k$ steps.' },
            { text: 'Try every $i$ from $0$ to $k$', why: 'That works, but halving is faster.' }
          ],
          code: ['repeat:', '  try a value i in the middle; j = k - i', '  wrong: drop half of the values'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When is the choice right?',
          answer: 'When the last chosen number of each list is not larger than the first one left behind in the other.',
          choices: [
            { text: 'When both comparisons across the lists hold', why: 'Then nothing smaller has been left behind.', right: true },
            { text: 'When both lists give equally many numbers', why: 'One list may give all of them.' },
            { text: 'When the last chosen numbers are equal', why: 'That happens only by chance.' }
          ],
          code: ['repeat:', '  i in the middle, j = k - i', '  last chosen of a > first left behind in b: take fewer from a', '  last chosen of b > first left behind in a: take more from a', '  otherwise: right, the larger of the two last chosen is the answer'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why can $i$ not always start at $0$?',
          answer: 'If $b$ has fewer than $k$ numbers, $a$ must give the rest.',
          choices: [
            { text: 'At least $k - m$ numbers must come from $a$', why: '$b$ cannot give more than all its $m$ numbers.', right: true },
            { text: 'The first number of $a$ is always chosen', why: 'All $k$ numbers may come from $b$.' },
            { text: 'Places are counted from $1$', why: '$i$ is a number of chosen values, and that can be $0$.' }
          ],
          code: [...plan.slice(0, 7), '    test the cut; move low or high; if right, return the larger last chosen number'],
          added: [1, 2, 3, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The last chosen number of $b$ is $12$, the first one left behind in $a$ is $9$. What do you do?',
          answer: 'Take more from $a$: `low = i + 1`.',
          choices: [
            { text: '`low = i + 1`', why: 'The $9$ belongs to the smallest before the $12$ does.', right: true },
            { text: '`high = i - 1`', why: 'Then even fewer small numbers of $a$ would be chosen.' },
            { text: 'Return $12$', why: 'A smaller number was left behind, so the cut is wrong.' }
          ],
          code: plan,
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All $k$ numbers come from $b$, so $i$ is $0$. What is the answer?',
          answer: 'The last chosen number of $b$.',
          choices: [
            { text: '`b[j - 1]`', why: '$a$ has no chosen number. It counts as minus infinity.', right: true },
            { text: '`a[0]`', why: 'It was left behind.' },
            { text: '`b[j]`', why: 'That is the first number left behind.' }
          ],
          code: plan,
          added: [2, 3, 12]
        }
      ],
      generateSteps({ a: first, b: second, k }) {
        const [a, b] = first.length > second.length ? [second, first] : [first, second];
        const steps = [];
        let low = Math.max(0, k - b.length);
        let high = Math.min(k, a.length);
        let asks = 0;
        const show = (x) => (x === Infinity || x === -Infinity ? '–' : x);
        const row = (label, list, cut) => ({ label, items: [...list.slice(0, cut).map((val, id) => ({ id: `${label}${id}`, val })), { id: `${label}cut`, val: '|' }, ...list.slice(cut).map((val, id) => ({ id: `${label}${id + cut}`, val }))], active: [cut] });
        const push = (i, o) => steps.push({ items: [], trays: [row('a', a, i), row('b', b, k - i)], vars: { k, low, high }, ...o });
        const mid = () => Math.floor((low + high) / 2);
        push(mid(), { say: `Choose ${k} ${k === 1 ? 'number' : 'numbers'} from the two fronts. From ${low} to ${high} of them can come from the shorter list, called a.`, pseudoLine: [1, 2, 3], cppLine: [6, 7, 11, 12] });
        for (;;) {
          const i = mid();
          const j = k - i;
          const [la, ra, lb, rb] = [a[i - 1] ?? -Infinity, a[i] ?? Infinity, b[j - 1] ?? -Infinity, b[j] ?? Infinity];
          const o = { say: `Try ${i} from a and ${j} from b.`, pseudoLine: [5, 6], cppLine: [14, 15] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`Last chosen: ${show(la)} in a, ${show(lb)} in b. First left behind: ${show(ra)} in a, ${show(rb)} in b. (– means that nothing is there.) What now?`,
              ['The cut is right', la <= rb && lb <= ra ? 'Nothing smaller was left behind.' : 'A smaller number was left behind.', la <= rb && lb <= ra],
              ['Take fewer from a', la > rb ? `${show(la)} was chosen, but the smaller ${show(rb)} was left behind.` : `${show(la) === '–' ? 'Nothing was chosen from a' : `${show(la)} from a was rightly chosen`}.`, la > rb],
              ['Take more from a', la <= rb && lb > ra ? `${show(lb)} was chosen, but the smaller ${show(ra)} was left behind.` : 'Nothing smaller was left behind in a.', la <= rb && lb > ra]);
          }
          push(i, o);
          if (la > rb) {
            high = i - 1;
            push(i, { say: `${la} is larger than ${rb}, which was left behind in b. Take fewer from a.`, pseudoLine: [7, 8], cppLine: [20, 21] });
          } else if (lb > ra) {
            low = i + 1;
            push(i, { say: `${lb} is larger than ${ra}, which was left behind in a. Take more from a.`, pseudoLine: [9, 10], cppLine: [22, 23] });
          } else {
            const result = Math.max(la, lb);
            push(i, { say: `The cut is right. The largest chosen number is ${result}, so it is number ${k} in order.`, pseudoLine: [11, 12], cppLine: [24, 25], result });
            return steps;
          }
        }
      }
    }
  ],
  slips: [
    'Letting `low` start at $0$ when $b$ is too short to give all $k$ numbers.',
    'Counting $k$ from $0$ instead of $1$.',
    'Returning the smallest number left behind. That would be number $k + 1$.'
  ],
  quiz: [
    {
      q: '$a = [1, 6]$, $b = [2, 3, 9]$. What is the third number in order?',
      choices: [
        { text: '$3$', why: 'In order: $1, 2, 3, 6, 9$.', right: true },
        { text: '$6$', why: 'That is the fourth.' },
        { text: '$9$', why: 'That is only the third number of $b$.' }
      ]
    },
    {
      q: 'How is the median connected to this task?',
      choices: [
        { text: 'For an odd total it is number $(total + 1) / 2$ in order', why: 'So the median is a special $k$.', right: true },
        { text: 'It is number $1$', why: 'That is the smallest number.' },
        { text: 'There is no connection', why: 'Both ask for a certain place in the common order.' }
      ]
    },
    {
      q: '$a$ has $3$ numbers, $b$ has $4$, and $k = 6$. How many must come from $a$ at least?',
      choices: [
        { text: '$2$', why: '$b$ can give at most $4$ of the $6$.', right: true },
        { text: '$0$', why: '$b$ does not have $6$ numbers.' },
        { text: '$3$', why: 'With $4$ from $b$, two from $a$ are enough.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log \\min(n, m, k))$',
    timeExplain: 'The possible values of $i$ are halved with each try.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers, if the lists are not copied.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/kth-element-of-2-sorted-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/kth-element-of-two-sorted-arrays'
  }
};
