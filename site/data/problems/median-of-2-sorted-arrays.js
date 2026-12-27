// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const mergePlan = [
  'procedure median(a, b):',
  '  total = length of a + length of b',
  '  i = 0',
  '  j = 0',
  '  before = 0',
  '  now = 0',
  '  repeat total // 2 + 1 times:',
  '    before = now',
  '    if j == length of b or (i < length of a and a[i] <= b[j]):',
  '      now = a[i]',
  '      i = i + 1',
  '    else:',
  '      now = b[j]',
  '      j = j + 1',
  '  if total mod 2 == 1:',
  '    return now',
  '  return (before + now) * 0.5'
];

const cutPlan = [
  'procedure median(a, b):',
  '  if a is longer than b: swap them',
  '  total = length of a + length of b',
  '  half = (total + 1) // 2',
  '  low = 0',
  '  high = length of a',
  '  while true:',
  '    i = (low + high) // 2',
  '    j = half - i',
  '    if i > 0 and a[i - 1] > b[j]:',
  '      high = i - 1',
  '    else if i < length of a and b[j - 1] > a[i]:',
  '      low = i + 1',
  '    else:',
  '      left = larger of a[i - 1] and b[j - 1]',
  '      if total is odd: return left',
  '      right = smaller of a[i] and b[j]',
  '      return (left + right) * 0.5'
];

export default {
  slug: 'median-of-2-sorted-arrays',
  topic: 'binary-search',
  title: 'Median of 2 Sorted Arrays',
  summary: 'Two sorted lists are given. Find the median of all numbers together: the middle one in sorted order, or the average of the two middle ones if their number is even.',
  defaultInput: { a: [1, 5, 8], b: [2, 3, 7, 9, 11] },
  extraInputs: [{ a: [], b: [4] }, { a: [1, 2], b: [3, 4] }, { a: [6, 7, 8], b: [1, 2] }, { a: [2], b: [2] }],
  makeInput() {
    const list = (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20)).sort((x, y) => x - y);
    return { a: list(1 + Math.floor(Math.random() * 4)), b: list(3 + Math.floor(Math.random() * 3)) };
  },
  expected({ a, b }) {
    const all = [...a, ...b].sort((x, y) => x - y);
    const n = all.length;
    return (all[(n - 1) >> 1] + all[n >> 1]) / 2;
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 4000; ++t) {',
    '    vector<int> a(rand() % 8), b(rand() % 8);',
    '    if (a.empty() && b.empty()) b.push_back(3);',
    '    for (int& x : a) x = rand() % 15 - 5;',
    '    for (int& x : b) x = rand() % 15 - 5;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    vector<int> c = a;',
    '    c.insert(c.end(), b.begin(), b.end());',
    '    sort(c.begin(), c.end());',
    '    int n = c.size();',
    '    if (median(a, b) != (c[(n - 1) / 2] + c[n / 2]) * 0.5) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two schools have sorted their results. What is the middle result of both together, without writing one long list?',
    uses: [
      { title: 'Data in several places', detail: 'Each computer keeps its own sorted part. The common middle can be found without sending everything around.' },
      { title: 'Fair averages', detail: 'One very large value pulls an average up. The median stays in the middle.' }
    ]
  },
  story: {
    title: 'Cut both lists into left and right',
    text: 'The median splits all numbers into a smaller half and a larger half. So cut both lists: some numbers of $a$ and some of $b$ go to the left, together half of all. If you choose how many of $a$ go left, the number for $b$ follows. The cut is right when nothing on the left is larger than anything on the right. Inside each list that is clear already, so only two comparisons across the lists are needed.'
  },
  guessFirst: {
    question: 'There are $9$ numbers in both lists together. The left half shall hold $5$ of them. $2$ come from $a$. How many come from $b$?',
    choices: ['$2$', '$3$', '$5$'],
    correctIndex: 1,
    explanation: '$5 - 2 = 3$. One choice fixes the other, so you search only in one list.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'merge-to-the-middle',
      name: 'Merge up to the middle',
      wasteful: null,
      idea: 'Take the smaller front number of the two lists again and again, until the middle is reached. Remember the last two numbers.',
      hasCallStack: false,
      pseudo: mergePlan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'double median(const vector<int>& a, const vector<int>& b) {',
        '    int n = a.size();',
        '    int m = b.size();',
        '    int total = n + m;',
        '    int i = 0;',
        '    int j = 0;',
        '    int before = 0;',
        '    int now = 0;',
        '    for (int round = 0; round <= total / 2; round++) {',
        '        before = now;',
        '        if (j == m || (i < n && a[i] <= b[j])) {',
        '            now = a[i];',
        '            i++;',
        '        } else {',
        '            now = b[j];',
        '            j++;',
        '        }',
        '    }',
        '    if (total % 2 == 1) {',
        '        return now;',
        '    }',
        '    return (before + now) * 0.5;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Both lists are sorted. How do you go through all numbers in order?',
          answer: 'Always take the smaller of the two front numbers.',
          choices: [
            { text: 'Compare the two fronts and take the smaller', why: 'Everything behind the fronts is at least as large.', right: true },
            { text: 'First all of $a$, then all of $b$', why: 'Then the order is lost.' },
            { text: 'Take one from each list by turns', why: 'One list may hold many small numbers in a row.' }
          ],
          code: ['take the smaller front number again and again, up to the middle'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many numbers do you have to take?',
          answer: 'Half of all, and one more.',
          choices: [
            { text: '$total / 2 + 1$, rounded down before adding', why: 'Then the last one taken is the middle one, or the right one of the two middle ones.', right: true },
            { text: 'All of them', why: 'What lies behind the middle does not matter.' },
            { text: '$total / 2$', why: 'For $5$ numbers that would be $2$, but the third is the middle one.' }
          ],
          code: ['repeat total // 2 + 1 times:', '  take the smaller front number'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you do with the number you take?',
          answer: 'It becomes the present one, and the present one becomes the one before.',
          choices: [
            { text: 'Remember it, and the one before it', why: 'With an even number of values both middle ones are needed.', right: true },
            { text: 'Put it into a new long list', why: 'It works, but needs memory for nothing.' },
            { text: 'Add it to a sum', why: 'A median is no average of all.' }
          ],
          code: ['repeat total // 2 + 1 times:', '  before = now', '  now = the smaller front number, taken out'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which values change on the way?',
          answer: 'The two front places and the last two numbers.',
          choices: [
            { text: '`i`, `j`, `before` and `now`', why: 'The lists themselves are never changed.', right: true },
            { text: 'Only `now`', why: 'You must know where the fronts are.' },
            { text: 'A copy of both lists', why: 'Moving two places is enough.' }
          ],
          code: [...mergePlan.slice(0, 8), '    take the smaller front number into now', '  from before and now, work out the median'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you take from $a$?',
          answer: 'When $b$ is used up, or when $a$ has a number left that is not larger.',
          choices: [
            { text: 'If $b$ is empty, or $a$ is not and its front is not larger', why: 'So you never read behind the end of a list.', right: true },
            { text: 'If the front of $a$ is smaller, without further tests', why: 'One of the lists may be used up.' },
            { text: 'If $a$ is longer', why: 'The length says nothing about the numbers.' }
          ],
          code: mergePlan,
          added: [8, 9, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The total is even. What is the median?',
          answer: 'The average of the last two numbers taken.',
          choices: [
            { text: 'Half of `before + now`', why: 'These are the two middle numbers.', right: true },
            { text: '`now` alone', why: 'That is right for an odd total.' },
            { text: 'Half of the smallest plus the largest', why: 'That is the middle of the range, not the median.' }
          ],
          code: mergePlan,
          added: [14, 15, 16]
        }
      ],
      generateSteps({ a, b }) {
        const total = a.length + b.length;
        const steps = [];
        let [i, j, before, now, asks] = [0, 0, 0, 0, 0];
        const row = (label, list, at) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active: at < list.length ? [at] : [] });
        const taken = [];
        const push = (o) => steps.push({ items: [], trays: [row('a', a, i), row('b', b, j), row('taken', taken, taken.length - 1)], vars: { before, now }, ...o });
        const rounds = Math.floor(total / 2) + 1;
        push({ say: `${total} numbers in all. Take ${rounds} of them in order, then the middle is reached.`, pseudoLine: [1, 2, 3, 4, 5], cppLine: [6, 7, 8, 9, 10] });
        for (let r = 0; r < rounds; r++) {
          const fromA = j === b.length || (i < a.length && a[i] <= b[j]);
          if (asks < 2 && i < a.length && j < b.length && a[i] !== b[j]) {
            asks++;
            push({ say: 'Compare the two fronts.', pseudoLine: 8, cppLine: 13, ask: ask(`The fronts are ${a[i]} and ${b[j]}. Which number comes next in the common order?`, [Math.min(a[i], b[j]), 'It is the smaller front.', true], [Math.max(a[i], b[j]), 'The other front is smaller.'], ['Neither of them', 'Behind the fronts all numbers are at least as large.']) });
          }
          before = now;
          now = fromA ? a[i++] : b[j++];
          taken.push(now);
          push({ say: `Take ${now} from ${fromA ? 'a' : 'b'}. That is number ${r + 1} of ${rounds}.`, pseudoLine: fromA ? [8, 9, 10] : [11, 12, 13], cppLine: fromA ? [13, 14, 15] : [16, 17, 18] });
        }
        const odd = total % 2 === 1;
        const result = odd ? now : (before + now) / 2;
        if (!asks) push({ say: 'The middle is reached.', pseudoLine: 14, cppLine: 21, ask: ask(`There are ${total} numbers. Which of the numbers taken make the median?`, [odd ? 'Only the last one' : 'The last two', odd ? 'An odd total has one middle number.' : 'An even total has two middle numbers.', true], [odd ? 'The last two' : 'Only the last one', odd ? 'An odd total has one middle number.' : 'An even total has two middle numbers.'], ['All of them', 'Numbers further away do not matter.']) });
        push({ say: odd ? `${total} is odd, so the last number taken is the median: ${now}.` : `${total} is even: (${before} + ${now}) / 2 = ${result}.`, pseudoLine: odd ? [14, 15] : 16, cppLine: odd ? [21, 22] : 24, result });
        return steps;
      }
    },
    {
      id: 'right-cut',
      name: 'Search for the right cut',
      wasteful: 'Merging walks through half of all numbers one by one. The lists are sorted, so you can jump.',
      idea: 'Decide by halving how many numbers of the shorter list belong to the left half. The rest comes from the other list. The cut is right when no left number is larger than a right one.',
      hasCallStack: false,
      pseudo: cutPlan,
      cpp: [
        '#include <algorithm>',
        '#include <climits>',
        '#include <vector>',
        'using namespace std;',
        '',
        'double median(vector<int> a, vector<int> b) {',
        '    if (a.size() > b.size()) {',
        '        swap(a, b);',
        '    }',
        '    int n = a.size();',
        '    int m = b.size();',
        '    int half = (n + m + 1) / 2;',
        '    int low = 0;',
        '    int high = n;',
        '    while (true) {',
        '        int i = (low + high) / 2;',
        '        int j = half - i;',
        '        int leftA = i > 0 ? a[i - 1] : INT_MIN;',
        '        int rightA = i < n ? a[i] : INT_MAX;',
        '        int leftB = j > 0 ? b[j - 1] : INT_MIN;',
        '        int rightB = j < m ? b[j] : INT_MAX;',
        '        if (leftA > rightB) {',
        '            high = i - 1;',
        '        } else if (leftB > rightA) {',
        '            low = i + 1;',
        '        } else {',
        '            int left = max(leftA, leftB);',
        '            if ((n + m) % 2 == 1) {',
        '                return left;',
        '            }',
        '            return (left + min(rightA, rightB)) * 0.5;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you look for in the two lists?',
          answer: 'A cut through both, so that the left parts together hold the smaller half.',
          choices: [
            { text: 'A cut with the smaller half on the left', why: 'Next to the cut stand the numbers of the median.', right: true },
            { text: 'The middle of each list', why: 'The two middles need not be near the common middle.' },
            { text: 'The largest number of both lists', why: 'It has nothing to do with the middle.' }
          ],
          code: ['cut both lists; left parts together = the smaller half of all numbers'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Try a cut in the shorter list, and move it by halving.',
          choices: [
            { text: 'Try the middle cut of those that are left', why: 'If too many numbers of $a$ are on the left, go lower, else higher.', right: true },
            { text: 'Try all pairs of cuts', why: 'The cut in $b$ follows from the one in $a$.' },
            { text: 'Move numbers from one list to the other', why: 'The lists stay as they are.' }
          ],
          code: ['repeat:', '  try a cut i in a; the cut in b follows', '  if it is wrong, drop half of the cuts'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you test a cut?',
          answer: 'Compare the last left number of each list with the first right number of the other.',
          choices: [
            { text: 'Two comparisons across the lists', why: 'Within one list, left is never larger than right.', right: true },
            { text: 'Compare all left numbers with all right ones', why: 'Only the ones next to the cut can break the rule.' },
            { text: 'Compare the sums of both sides', why: 'The median is about order, not about sums.' }
          ],
          code: ['repeat:', '  i = middle cut of a, j = half - i', '  last left of a > first right of b: i is too large', '  last left of b > first right of a: i is too small', '  otherwise: the cut is right'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How many numbers go to the left side?',
          answer: '$(total + 1) / 2$, rounded down.',
          choices: [
            { text: '$(total + 1) // 2$', why: 'With an odd total the left side gets one more, and its largest number is the median.', right: true },
            { text: '$total$', why: 'Then nothing is left for the right side.' },
            { text: 'As many as the shorter list has', why: 'That is not half of all.' }
          ],
          code: [...cutPlan.slice(0, 9), '    test the cut; move low or high; if it is right, read off the median'],
          added: [2, 3, 4, 5, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The last left number of $a$ is larger than the first right number of $b$. What do you do?',
          answer: 'Take fewer numbers of $a$ to the left.',
          choices: [
            { text: '`high = i - 1`', why: 'A number of $a$ is on the left although a smaller one of $b$ is on the right.', right: true },
            { text: '`low = i + 1`', why: 'Then even larger numbers of $a$ would go left.' },
            { text: 'Swap the two numbers', why: 'The lists stay as they are. Only the cut moves.' }
          ],
          code: cutPlan,
          added: [9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The cut lies at the very beginning of $a$. What is the last left number of $a$?',
          answer: 'There is none. Treat it as very small, so it disturbs nothing.',
          choices: [
            { text: 'Count it as minus infinity', why: 'Missing right numbers count as plus infinity in the same way.', right: true },
            { text: 'Count it as $0$', why: 'The lists may hold negative numbers.' },
            { text: 'Such a cut is not allowed', why: 'All numbers of $a$ may belong to the larger half.' }
          ],
          code: cutPlan,
          added: [1, 14, 16]
        }
      ],
      generateSteps({ a: first, b: second }) {
        const [a, b] = first.length > second.length ? [second, first] : [first, second];
        const total = a.length + b.length;
        const half = Math.floor((total + 1) / 2);
        const steps = [];
        let [low, high, asks] = [0, a.length, 0];
        const show = (x) => (x === Infinity || x === -Infinity ? '–' : x);
        const row = (label, list, cut) => ({ label, items: [...list.slice(0, cut).map((val, id) => ({ id: `${label}${id}`, val })), { id: `${label}cut`, val: '|' }, ...list.slice(cut).map((val, id) => ({ id: `${label}${id + cut}`, val }))], active: [cut] });
        const push = (i, o) => steps.push({ items: [], trays: [row('a', a, i), row('b', b, half - i)], vars: { low, high, half }, ...o });
        push(Math.floor(a.length / 2), { say: `${total} numbers in all, so ${half} belong on the left of the cut. Search in the shorter list, called a.`, pseudoLine: [1, 2, 3, 4, 5], cppLine: [6, 7, 11, 12, 13] });
        for (;;) {
          const i = Math.floor((low + high) / 2);
          const j = half - i;
          const [la, ra, lb, rb] = [a[i - 1] ?? -Infinity, a[i] ?? Infinity, b[j - 1] ?? -Infinity, b[j] ?? Infinity];
          const o = { say: `Take ${i} from a and ${j} from b to the left. Next to the cut stand ${show(la)} and ${show(ra)} in a, ${show(lb)} and ${show(rb)} in b.`, pseudoLine: [7, 8], cppLine: [15, 16] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`Left of the cut: ${show(la)} in a, ${show(lb)} in b. Right of it: ${show(ra)} in a, ${show(rb)} in b. (– means that nothing is there.) Is the cut right?`,
              ['The cut is right', la > rb || lb > ra ? 'A left number is larger than a right one.' : 'Both comparisons across the lists hold.', la <= rb && lb <= ra],
              ['Too many of a are on the left', la > rb ? `${show(la)} is larger than ${show(rb)}.` : 'The last left number of a is not too large.', la > rb],
              ['Too few of a are on the left', la <= rb && lb > ra ? `${show(lb)} is larger than ${show(ra)}.` : 'The last left number of b is not too large.', la <= rb && lb > ra]);
          }
          push(i, o);
          if (la > rb) {
            high = i - 1;
            push(i, { say: `${la} on the left is larger than ${rb} on the right. Take fewer from a.`, pseudoLine: [9, 10], cppLine: [21, 22] });
          } else if (lb > ra) {
            low = i + 1;
            push(i, { say: `${lb} on the left is larger than ${ra} on the right. Take more from a.`, pseudoLine: [11, 12], cppLine: [23, 24] });
          } else {
            const left = Math.max(la, lb);
            const right = Math.min(ra, rb);
            const odd = total % 2 === 1;
            const result = odd ? left : (left + right) / 2;
            push(i, { say: odd ? `The cut is right. The largest number on the left is ${left}, and that is the median.` : `The cut is right. Largest on the left ${left}, smallest on the right ${right}: (${left} + ${right}) / 2 = ${result}.`, pseudoLine: odd ? [14, 15] : [14, 16, 17], cppLine: odd ? [26, 27, 28] : [26, 30], result });
            return steps;
          }
        }
      }
    }
  ],
  slips: [
    'Reading next to a cut that lies at the end of a list.',
    'Searching in the longer list. Then `j` can become negative.',
    'Dividing with whole numbers. The median of $2$ and $3$ is $2.5$.'
  ],
  quiz: [
    {
      q: '$a = [1, 4]$ and $b = [2, 9]$. What is the median?',
      choices: [
        { text: '$3$', why: 'In order: $1, 2, 4, 9$. The middle two are $2$ and $4$.', right: true },
        { text: '$4$', why: 'It is only one of the two middle numbers.' },
        { text: '$2.5$', why: 'The two middle numbers are $2$ and $4$.' }
      ]
    },
    {
      q: 'Why is the search done in the shorter list?',
      choices: [
        { text: 'Then the cut in the other list always exists', why: 'And there are fewer cuts to try.', right: true },
        { text: 'The median is always in the shorter list', why: 'It can be in either list.' },
        { text: 'The longer list may not be sorted', why: 'Both are sorted.' }
      ]
    },
    {
      q: 'One list has $10$ numbers, the other a million. About how many cuts are tried?',
      choices: [
        { text: 'About $4$', why: 'There are $11$ cuts in the short list, and each try halves them.', right: true },
        { text: 'About $20$', why: 'That would be halving the long list.' },
        { text: 'About half a million', why: 'That is what merging up to the middle takes.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log \\min(n, m))$',
    timeExplain: 'The cuts of the shorter list are halved each time. Merging takes $O(n + m)$.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers, if the lists are not copied.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/median-of-2-sorted-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/median-of-2-sorted-arrays'
  }
};
