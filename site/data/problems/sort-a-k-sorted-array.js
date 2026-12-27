// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure sortNearly(nums, k):',
  '  heap = empty min-heap, at = 0',
  '  for each x in nums:',
  '    add x to heap',
  '    if size of heap > k: nums[at] = take the smallest out of heap, at = at + 1',
  '  while heap is not empty: nums[at] = take the smallest out of heap, at = at + 1',
  '  return nums'
];

export default {
  slug: 'sort-a-k-sorted-array',
  topic: 'heaps',
  title: 'Sort a K-Sorted Array',
  summary: 'In a list every value stands at most $k$ places away from where it belongs in the sorted list. Sort it faster than any list.',
  defaultInput: { nums: [6, 5, 3, 2, 8, 10, 9], k: 3 },
  extraInputs: [{ nums: [4], k: 0 }, { nums: [2, 1], k: 1 }, { nums: [1, 2, 3], k: 0 }],
  makeInput() {
    const k = 1 + Math.floor(Math.random() * 3);
    const all = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5).slice(0, k + 1 + Math.floor(Math.random() * (8 - k))).sort((x, y) => x - y);
    const nums = [];
    // Turn blocks of k + 1 values around. Then nobody is further than k places away.
    for (let i = 0; i < all.length; i += k + 1) nums.push(...all.slice(i, i + k + 1).sort(() => Math.random() - 0.5));
    return { nums, k };
  },
  expected({ nums }) {
    return [...nums].sort((x, y) => x - y);
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    int n = 1 + rand() % 40, k = rand() % 6;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 60;',
    '    sort(a.begin(), a.end());',
    '    vector<int> b = a;',
    '    for (int i = 0; i < n; i += k + 1) for (int j = min(n, i + k + 1) - 1; j > i; --j) swap(b[j], b[i + rand() % (j - i + 1)]);',
    '    if (sortNearly(b, k) != a) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The list is nearly sorted. It would be a pity to treat it like a list without any order.',
    uses: [
      { title: 'Messages that come late', detail: 'Reports from many devices arrive nearly in order of time, each one at most a little late. A small heap puts them right on the way.' },
      { title: 'A window is enough', detail: 'You need to keep only the few values that may still be next.' }
    ]
  },
  story: {
    title: 'A small waiting room',
    text: 'People arrive nearly in the right order, but each may be up to $k$ places too early or too late. So open a waiting room for $k$ people. When one more comes in, the first one in order may leave: whoever belongs before this one would have come by now. So the waiting room stays small, and people leave it in perfect order. When nobody comes any more, let the rest out, one by one.'
  },
  guessFirst: {
    question: 'Where can the smallest value of the whole list stand?',
    choices: ['In the first $k + 1$ places', 'Anywhere', 'Only at the first place'],
    correctIndex: 0,
    explanation: 'It belongs to the first place and is at most $k$ places away.'
  },
  onlyOneNote: 'Insertion sort works here as well: each value moves at most a few places, so it takes $O(nk)$. For small $k$ that is just as good.',
  approaches: [
    {
      id: 'small-heap',
      name: 'A heap with k values',
      wasteful: null,
      idea: 'Add the values to a min-heap one by one. As soon as it holds more than $k$, the smallest one can go to its final place.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <functional>',
        '#include <queue>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> sortNearly(vector<int> nums, int k) {',
        '    priority_queue<int, vector<int>, greater<int>> heap;',
        '    int at = 0;',
        '    for (int i = 0; i < (int)nums.size(); i++) {',
        '        heap.push(nums[i]);',
        '        if ((int)heap.size() > k) {',
        '            nums[at] = heap.top();',
        '            heap.pop();',
        '            at++;',
        '        }',
        '    }',
        '    while (!heap.empty()) {',
        '        nums[at] = heap.top();',
        '        heap.pop();',
        '        at++;',
        '    }',
        '    return nums;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Among which values is the next one in order?',
          answer: 'Among the next $k + 1$ values.',
          choices: [
            { text: 'Among $k + 1$ values', why: 'Each value is at most $k$ places late.', right: true },
            { text: 'Among all that are left', why: 'That would be so without the promise about $k$.' },
            { text: 'It is always the next one in the list', why: 'Only if $k$ is $0$.' }
          ],
          code: ['the next value in order is the smallest of the next k + 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Let one value in, let the smallest out.',
          choices: [
            { text: 'One in, the smallest out', why: 'So the heap keeps its size.', right: true },
            { text: 'All in, then all out', why: 'That is right too, but the heap gets as large as the list.' },
            { text: 'Sort each block of $k$ values', why: 'A value may belong into the next block.' }
          ],
          code: ['for each x in nums:', '  add x to a small heap', '  take the smallest out and put it in its place'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When may the smallest value leave the heap?',
          answer: 'When $k + 1$ values have been compared.',
          choices: [
            { text: 'When the heap holds more than $k$', why: 'A smaller one cannot come any more.', right: true },
            { text: 'At once', why: 'A smaller one may still follow.' },
            { text: 'Only at the end', why: 'Then the heap would hold the whole list.' }
          ],
          code: ['for each x in nums:', '  add x to heap', '  if it holds more than k: the smallest one leaves', 'let the rest out in order'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does `at` tell you?',
          answer: 'The next free place of the sorted part.',
          choices: [
            { text: 'Where the next value goes', why: 'It moves on by one with each value that leaves the heap.', right: true },
            { text: 'How large the heap is', why: 'The heap knows its own size.' },
            { text: 'Which value is read next', why: 'The loop does that.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], '    if heap holds more than k: nums[at] = the smallest, at = at + 1', '  let the rest out in the same way', plan[6]],
          added: [0, 1, 4, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why may you write into `nums` while you still read from it?',
          answer: 'The writing place is always behind the reading place.',
          choices: [
            { text: 'Values there have been read already', why: 'They wait in the heap or have been written.', right: true },
            { text: 'You may not', why: 'Unread values are never overwritten.' },
            { text: 'Because $k$ is small', why: 'It works for any $k$.' }
          ],
          code: [...plan.slice(0, 5), '  let the rest out in the same way', plan[6]],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is left when all values have been read?',
          answer: 'Up to $k$ values wait in the heap.',
          choices: [
            { text: 'The last $k$ values', why: 'A second loop lets them out in order.', right: true },
            { text: 'Nothing', why: 'Only if $k$ is $0$.' },
            { text: 'The smallest values', why: 'They have left first.' }
          ],
          code: plan,
          added: [5]
        }
      ],
      generateSteps({ nums, k }) {
        const steps = [];
        const a = [...nums];
        const heap = [];
        let [at, asks] = [0, 0];
        const push = (o) => steps.push({ items: a.map((val, id) => ({ id, val })), sorted: Array.from({ length: at }, (_, i) => i), trays: [tray('heap (smallest first)', heap, heap.length ? [0] : [])], vars: { k, at }, ...o });
        push({ say: `The heap is empty. It will hold up to ${k} ${k === 1 ? 'value' : 'values'} for longer.`, pseudoLine: 1, cppLine: [6, 7] });
        const add = (x) => { heap.push(x); heap.sort((p, q) => p - q); };
        nums.forEach((x, i) => {
          add(x);
          const full = heap.length > k;
          const o = { say: `Add ${x}. The heap holds ${heap.length}.`, active: [i], pseudoLine: [2, 3], cppLine: [8, 9] };
          if (asks < 3 && (full || (i === 0 && k > 0))) {
            asks++;
            o.ask = ask(`May the smallest one, ${heap[0]}, leave now?`, ['It may', full ? `${k + 1} ${k ? 'values have' : 'value has'} been compared. A smaller one cannot come any more.` : `A smaller one may still come within ${k} ${k === 1 ? 'place' : 'places'}.`, full], ['It must wait', full ? `${k + 1} ${k ? 'values have' : 'value has'} been compared. A smaller one cannot come any more.` : `A smaller one may still come within ${k} ${k === 1 ? 'place' : 'places'}.`, !full], ['It waits until the end', 'Then the heap would hold the whole list.']);
          }
          push(o);
          if (full) {
            const out = heap.shift();
            a[at] = out;
            at++;
            push({ say: `${out} leaves and goes to place ${at - 1}.`, active: [at - 1], pseudoLine: 4, cppLine: [10, 11, 12, 13] });
          }
        });
        while (heap.length) {
          const out = heap.shift();
          a[at] = out;
          at++;
          push({ say: `Nobody comes any more. ${out} goes to place ${at - 1}.`, active: [at - 1], pseudoLine: 5, cppLine: [16, 17, 18, 19] });
        }
        push({ say: 'The heap is empty. The list is sorted.', pseudoLine: 6, cppLine: 21, result: [...a] });
        return steps;
      }
    }
  ],
  slips: [
    'Letting a value out when the heap holds only $k$. It must hold $k + 1$ at that moment.',
    'Forgetting the values that are still in the heap at the end.',
    'Using a max-heap, as is usual in C++ without `greater`.'
  ],
  quiz: [
    {
      q: 'What is $k$ for a list without any order?',
      choices: [
        { text: 'Up to $n - 1$', why: 'Then this is a normal heap sort with $O(n \\log n)$.', right: true },
        { text: '$0$', why: 'That means the list is sorted.' },
        { text: '$1$', why: 'Then only neighbours could be swapped.' }
      ]
    },
    {
      q: 'Why is this faster than sorting as usual?',
      choices: [
        { text: 'The heap holds only about $k$ values', why: 'Each step costs $\\log k$ instead of $\\log n$.', right: true },
        { text: 'Fewer values are looked at', why: 'All $n$ values go through the heap.' },
        { text: 'No comparisons are needed', why: 'The heap compares.' }
      ]
    },
    {
      q: 'Could you do this with values that arrive one by one, without knowing how many will come?',
      choices: [
        { text: 'You could', why: 'Only the next $k + 1$ values are ever needed at the same time.', right: true },
        { text: 'You could not', why: 'The end is not needed to let the first ones out.' },
        { text: 'Only if $k$ is $0$', why: 'It works for any fixed $k$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log k)$',
    timeExplain: 'Each value enters and leaves a heap with at most $k + 1$ values.',
    space: '$O(k)$',
    spaceExplain: 'The heap.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sort-a-k-sorted-array',
    blog: null
  }
};
