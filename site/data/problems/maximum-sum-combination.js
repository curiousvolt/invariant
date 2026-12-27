// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure largestSums(a, b, k):',
  '  sort a and b from large to small',
  '  heap = max-heap with (a[0] + b[0], 0, 0), seen = {(0, 0)}',
  '  answer = empty list',
  '  repeat k times:',
  '    (sum, i, j) = take the largest out of heap, append sum to answer',
  '    for each (x, y) in (i + 1, j), (i, j + 1):',
  '      if x < n and y < n and (x, y) is not in seen:',
  '        add (a[x] + b[y], x, y) to heap and (x, y) to seen',
  '  return answer'
];

export default {
  slug: 'maximum-sum-combination',
  topic: 'heaps',
  title: 'Maximum Sum Combination',
  summary: 'Two lists `a` and `b` have $n$ values each. A combination takes one value from each list and adds them. Find the $k$ largest sums, from large to small. Each pair of places counts once, and $k$ is at most $n^2$.',
  defaultInput: { a: [3, 7, 4], b: [1, 6, 5], k: 4 },
  extraInputs: [{ a: [2], b: [5], k: 1 }, { a: [1, 1], b: [2, 2], k: 3 }, { a: [1, 9], b: [4, 2], k: 4 }],
  makeInput() {
    const n = 2 + Math.floor(Math.random() * 3);
    const list = () => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 12));
    return { a: list(), b: list(), k: 1 + Math.floor(Math.random() * Math.min(5, n * n)) };
  },
  expected({ a, b, k }) {
    return a.flatMap((x) => b.map((y) => x + y)).sort((x, y) => y - x).slice(0, k);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = 1 + rand() % 10, k = 1 + rand() % (n * n);',
    '    vector<int> a(n), b(n), all;',
    '    for (int& x : a) x = rand() % 60 - 30;',
    '    for (int& x : b) x = rand() % 60 - 30;',
    '    for (int x : a) for (int y : b) all.push_back(x + y);',
    '    sort(all.rbegin(), all.rend());',
    '    all.resize(k);',
    '    if (largestSums(a, b, k) != all) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'There are $n^2$ pairs, but you want only the best few. How do you avoid building all of them?',
    uses: [
      { title: 'The best offers from two shops', detail: 'You want the best combinations of a flight and a hotel, not all combinations there are.' },
      { title: 'Searching along the edge', detail: 'You know a best starting point and go on step by step from what you have found. Many searches work in this way.' }
    ]
  },
  story: {
    title: 'Down the hill in small steps',
    text: 'Sort both lists from large to small and imagine a table: row $i$ stands for $a[i]$, column $j$ for $b[j]$, and each cell holds the sum. The largest sum is in the corner at the top left. To the right and downwards the sums never get larger. So when you have taken a cell, only its neighbour below and its neighbour on the right become new candidates. All other cells still hide behind a cell that is at least as large.'
  },
  guessFirst: {
    question: 'Both lists fall from large to small. The largest sum is $a[0] + b[0]$. Where can the second largest be?',
    choices: ['$a[1] + b[0]$ or $a[0] + b[1]$', '$a[1] + b[1]$', 'Anywhere'],
    correctIndex: 0,
    explanation: 'Every other sum is not larger than one of these two.'
  },
  onlyOneNote: 'You can also build all $n^2$ sums and sort them. That is fine for small lists, but for $n = 100000$ it would be ten billion sums.',
  approaches: [
    {
      id: 'best-first',
      name: 'Best first, with a heap',
      wasteful: null,
      idea: 'Sort both lists from large to small. Start with the best pair. Each pair that is taken adds its two neighbours to a max-heap.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <queue>',
        '#include <set>',
        '#include <tuple>',
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> largestSums(vector<int> a, vector<int> b, int k) {',
        '    int n = (int)a.size();',
        '    sort(a.rbegin(), a.rend());',
        '    sort(b.rbegin(), b.rend());',
        '    priority_queue<tuple<int, int, int>> heap;',
        '    set<pair<int, int>> seen;',
        '    heap.push({a[0] + b[0], 0, 0});',
        '    seen.insert({0, 0});',
        '    vector<int> answer;',
        '    while ((int)answer.size() < k) {',
        '        int sum = get<0>(heap.top());',
        '        int i = get<1>(heap.top());',
        '        int j = get<2>(heap.top());',
        '        heap.pop();',
        '        answer.push_back(sum);',
        '        if (i + 1 < n && !seen.count({i + 1, j})) {',
        '            heap.push({a[i + 1] + b[j], i + 1, j});',
        '            seen.insert({i + 1, j});',
        '        }',
        '        if (j + 1 < n && !seen.count({i, j + 1})) {',
        '            heap.push({a[i] + b[j + 1], i, j + 1});',
        '            seen.insert({i, j + 1});',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What helps you to find large sums first?',
          answer: 'Sorted lists: the largest sum comes from the two largest values.',
          choices: [
            { text: 'Sort both lists from large to small', why: 'Then the sums fall in both directions.', right: true },
            { text: 'Add neighbours in each list', why: 'One value must come from each list.' },
            { text: 'Build all sums', why: 'There may be far too many.' }
          ],
          code: ['sort both lists; start with the best pair and go on to its neighbours'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the best candidate, $k$ times.',
          choices: [
            { text: 'Take the largest candidate', why: 'After $k$ rounds you are done.', right: true },
            { text: 'Go through one row of the table', why: 'The next best may be in another row.' },
            { text: 'Go through the diagonal', why: 'The sums there are not the largest ones.' }
          ],
          code: ['candidates = the best pair', 'repeat k times:', '  take the largest candidate'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The pair $(i, j)$ has been taken. Which pairs become candidates?',
          answer: '$(i + 1, j)$ and $(i, j + 1)$.',
          choices: [
            { text: 'One step further in either list', why: 'Those are the next smaller ones beside it.', right: true },
            { text: '$(i + 1, j + 1)$', why: 'It is not larger than the two others, so it can wait.' },
            { text: 'All pairs with $a[i]$', why: 'Only the next one can be the best of them.' }
          ],
          code: ['candidates = the best pair', 'repeat k times:', '  (i, j) = take the largest candidate', '  add (i + 1, j) and (i, j + 1) as candidates'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you need `seen`?',
          answer: 'A pair can be reached in two ways.',
          choices: [
            { text: 'So that no pair is counted twice', why: '$(1, 1)$ is a neighbour of $(0, 1)$ and of $(1, 0)$.', right: true },
            { text: 'To find the largest sum', why: 'The heap does that.' },
            { text: 'So that equal sums are left out', why: 'Equal sums from different places do count.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], '    add both neighbours that are not in seen'],
          added: [0, 1, 2, 3, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is a neighbour added?',
          answer: 'If it exists and has not been added before.',
          choices: [
            { text: 'Inside both lists and not in `seen`', why: 'Both tests are needed.', right: true },
            { text: 'If its sum is larger', why: 'Neighbours are never larger.' },
            { text: 'Always', why: 'You would leave the lists or count pairs twice.' }
          ],
          code: plan,
          added: [6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can the heap run empty before $k$ rounds are done?',
          answer: 'It cannot, for $k$ is at most $n^2$.',
          choices: [
            { text: 'It cannot', why: 'Every pair is reached before the heap is empty.', right: true },
            { text: 'It can if sums are equal', why: 'Equal sums are kept as different pairs.' },
            { text: 'It can at the last column', why: 'The rows below still give new pairs.' }
          ],
          code: plan,
          added: [4]
        }
      ],
      generateSteps({ a, b, k }) {
        const steps = [];
        const n = a.length;
        const [p, q] = [[...a].sort((x, y) => y - x), [...b].sort((x, y) => y - x)];
        const answer = [];
        const taken = [];
        const heap = [];
        const seen = new Set();
        let asks = 0;
        const cell = (i, j) => ({ id: `c${i}-${j}`, val: seen.has(`${i},${j}`) ? p[i] + q[j] : '·' });
        const push = (on, o) => steps.push({ items: [], grid: { rows: [[{ id: 'corner', val: 'a \\ b' }, ...q.map((v, j) => ({ id: `h${j}`, val: v }))], ...p.map((v, i) => [{ id: `r${i}`, val: v }, ...q.map((_, j) => cell(i, j))])], active: on.map(([i, j]) => [i + 1, j + 1]), done: taken.map(([i, j]) => [i + 1, j + 1]) }, trays: [tray('heap (largest first)', heap.map(([s]) => s), heap.length ? [0] : []), tray('answer', answer)], vars: { k: k - answer.length }, ...o });
        push([], { say: 'Sort both lists from large to small. Rows stand for a, columns for b.', pseudoLine: 1, cppLine: [10, 11] });
        const add = (i, j) => {
          seen.add(`${i},${j}`);
          heap.push([p[i] + q[j], i, j]);
          heap.sort((x, y) => y[0] - x[0]);
        };
        add(0, 0);
        push([[0, 0]], { say: `The best pair is ${p[0]} + ${q[0]} = ${p[0] + q[0]}.`, pseudoLine: [2, 3], cppLine: [12, 13, 14, 15, 16] });
        for (let round = 0; round < k; round++) {
          const [sum, i, j] = heap.shift();
          answer.push(sum);
          taken.push([i, j]);
          const fresh = [[i + 1, j], [i, j + 1]].filter(([x, y]) => x < n && y < n && !seen.has(`${x},${y}`));
          const o = { say: `Take the largest, ${sum} = ${p[i]} + ${q[j]}.`, pseudoLine: [4, 5], cppLine: [17, 18, 19, 20, 21, 22] };
          if (asks < 3) {
            asks++;
            const names = ['Two', 'One', 'None'];
            const right = names[2 - fresh.length];
            const why = { Two: 'Below and on the right, both exist and are new.', One: 'The other one is outside, or it has been added before.', None: 'Both are outside, or they have been added before.' };
            o.ask = ask('How many of its two neighbours are new candidates?', [right, why[right], true], ...names.filter((x) => x !== right).map((x) => [x, why[right]]));
          }
          push([[i, j]], o);
          fresh.forEach(([x, y]) => add(x, y));
          push(fresh.length ? fresh : [[i, j]], { say: fresh.length ? `Add ${fresh.map(([x, y]) => `${p[x]} + ${q[y]} = ${p[x] + q[y]}`).join(' and ')}.` : 'There is no new neighbour.', pseudoLine: fresh.length ? [6, 7, 8] : [6, 7], cppLine: [23, ...(fresh.some(([x]) => x > i) ? [24, 25] : []), 27, ...(fresh.some(([, y]) => y > j) ? [28, 29] : [])] });
        }
        push([], { say: `The ${k === 1 ? 'largest sum is' : `${k} largest sums are`} ${answer.join(', ')}.`, pseudoLine: 9, cppLine: 32, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `seen`. Then some pairs are counted twice.',
    'Leaving out equal sums. They come from different pairs and count each.',
    'Adding only the neighbour in one list.'
  ],
  quiz: [
    {
      q: 'How many candidates can be in the heap after $k$ rounds?',
      choices: [
        { text: 'At most $k + 1$', why: 'Each round takes one out and adds at most two.', right: true },
        { text: '$n^2$', why: 'Only neighbours of taken pairs are added.' },
        { text: 'Always $2$', why: 'It can grow by one in each round.' }
      ]
    },
    {
      q: 'Why can $(i + 1, j + 1)$ wait after $(i, j)$ was taken?',
      choices: [
        { text: '$(i + 1, j)$ and $(i, j + 1)$ are at least as large', why: 'They come first, and then add it themselves.', right: true },
        { text: 'It is always too small', why: 'It may come very soon.' },
        { text: 'It is outside of the lists', why: 'Often it is inside.' }
      ]
    },
    {
      q: 'What is needed if you want the $k$ smallest sums?',
      choices: [
        { text: 'Sort from small to large and use a min-heap', why: 'Everything is mirrored.', right: true },
        { text: 'The same program, read backwards', why: 'It never reaches the small sums.' },
        { text: 'All $n^2$ sums', why: 'The mirrored way needs only a few.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n + k \\log k)$',
    timeExplain: 'Sorting both lists, then $k$ rounds with a heap of at most $k + 1$ candidates.',
    space: '$O(k)$',
    spaceExplain: 'The heap and the pairs seen.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-sum-combination',
    blog: null
  }
};
