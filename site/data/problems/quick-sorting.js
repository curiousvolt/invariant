import { L, box, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'quick-sorting',
  topic: 'sorting',
  title: 'Quick Sort',
  summary: 'Pick one item (the pivot), move smaller ones to its left and bigger ones to its right, then sort both sides the same way.',
  defaultNumbers: [24, 15, 38, 15, 42, 19],
  makeInput() {
    const nums = Array.from({ length: 6 }, () => 2 + Math.floor(Math.random() * 48));
    if (Math.random() < 0.5) nums[3] = nums[1];
    if (nums.every((v, i) => i === 0 || nums[i - 1] <= v)) {
      const t = nums[0]; nums[0] = nums[5]; nums[5] = t;
      if (nums[0] === nums[5]) nums[0] = Math.min(49, nums[0] + 7);
    }
    return nums;
  },
  expected(input) {
    return [...input].sort((a, b) => a - b);
  },
  art: {
    // Shows: one array partitioning in place around a pivot with no extra temp buffer
    why:
      box(16, 22, 188, 44) +
      box(24, 30, 56, 28, 'sage') + label(52, 48, '< p') +
      box(88, 30, 44, 28, 'clay') + label(110, 48, 'pivot') +
      box(140, 30, 56, 28, 'blue') + label(168, 48, '> p') +
      L('M52 24Q110 4 168 24') +
      travel('M52 24Q110 4 168 24', 'clay') +
      box(54, 86, 112, 24, '', 6) +
      L('M58 108L162 88M58 88L162 108', 'stroke-dasharray="3 3"') +
      label(110, 124, 'in place · no temp'),
    // Shows: adjacent array slots packed inside a fast CPU cache window scanning locally
    story:
      L('M24 28H196V86H24Z', 'stroke-dasharray="4 3"') +
      label(110, 22, 'CPU cache') +
      box(34, 42, 24, 32, 'sage') +
      box(62, 42, 24, 32, 'sage') +
      box(90, 42, 24, 32, 'clay') +
      box(118, 42, 24, 32, 'blue') +
      box(146, 42, 24, 32, 'blue') +
      box(174, 42, 14, 32) +
      L('M46 78Q74 96 102 78T158 78') +
      travel('M46 78Q74 96 102 78T158 78', 'sage', '2.8s') +
      label(110, 114, 'tight local scan'),
    // Shows: a balanced 50/50 split vs a lopsided 1-vs-rest split around the last pivot
    guess:
      label(52, 18, 'balanced') +
      box(22, 26, 60, 16, 'sage') +
      L('M52 42L36 60M52 42L68 60') +
      box(22, 60, 26, 14, 'sage') + box(56, 60, 26, 14, 'sage') +
      L('M108 16V116', 'stroke-dasharray="3 3"') +
      label(164, 18, 'lopsided?') +
      box(126, 26, 76, 16, 'clay') +
      L('M164 42L152 58M196 42V58') +
      box(126, 58, 60, 14, 'clay') + box(190, 58, 12, 14, 'sand', 3) +
      L('M156 72L146 88') +
      box(126, 88, 44, 14, 'clay') +
      label(164, 120, 'which input?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {{}, {1}, {2, 1}, {3, 3, 3}, {1, 2, 3, 4}, {5, 4, 3, 2, 1}, {-4, 0, -4, 9}};',
    '  for (auto a : fixed) { auto b = a; sort(b.begin(), b.end()); sortArray(a); if (a != b) return 1; }',
    '  for (int t = 0; t < 200; t++) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 50 - 10;',
    '    auto b = a; sort(b.begin(), b.end()); sortArray(a);',
    '    if (a != b) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Quick sort works inside the list itself, with no spare copy, and is very fast on typical data.',
    uses: [
      {
        title: 'Library sorting',
        detail: 'Many C++ libraries build std::sort as introsort: quick sort that switches to heap sort if the splits go badly, and to insertion sort for small pieces.'
      },
      {
        title: 'Finding the $k$-th smallest item',
        detail: 'The same splitting step gives quickselect, which finds for example the middle value without sorting everything. On average its work grows in step with the list length.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'One reason quick sort is fast: it mostly reads items that sit next to each other in memory. A processor keeps a small, very quick memory called a cache, and neighbouring items tend to be loaded into it together.'
  },
  guessFirst: {
    question: 'This page\'s quick sort always uses the last item as the pivot, the item that the others are compared with. Which friend hands it the slowest job?',
    choices: [
      'One who hands over a well shuffled list',
      'One who hands over a list already in order',
      'One who hands over an odd number of items'
    ],
    correctIndex: 1,
    explanation: 'In a sorted list the last item is the biggest. Every split peels off just that one item and does not halve anything. For $n$ items that is $\\frac{n(n - 1)}{2}$ comparisons, which grows with the square of $n$.'
  },
  onlyOneNote: 'Quick sort always follows one idea: split around a pivot, then sort both sides. Versions differ in how they pick the pivot and how they split. This page uses the Lomuto split with the last item as pivot.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Take the last item as the pivot. Walk from left to right, gathering smaller or equal items at the front. Swap the pivot in after them, then sort both sides the same way.',
      hasCallStack: true,
      vizMode: 'quick',
      pseudo: [
        'procedure quickSort(a, low, high)',
        '  if low >= high: return',
        '  p = partition(a, low, high)',
        '  quickSort(a, low, p - 1)',
        '  quickSort(a, p + 1, high)',
        'procedure partition(a, low, high)',
        '  pivot = a[high], i = low - 1',
        '  for j = low to high - 1',
        '    if a[j] <= pivot',
        '      i = i + 1',
        '      swap a[i] and a[j]',
        '  swap a[i + 1] and a[high]',
        '  return i + 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'int partition(vector<int>& a, int low, int high) {',
        '  int pivot = a[high];',
        '  int i = low - 1;',
        '  for (int j = low; j < high; j++) {',
        '    if (a[j] <= pivot) {',
        '      i++;',
        '      swap(a[i], a[j]);',
        '    }',
        '  }',
        '  swap(a[i + 1], a[high]);',
        '  return i + 1;',
        '}',
        '',
        'void quickSort(vector<int>& a, int low, int high) {',
        '  if (low >= high) return;',
        '  int p = partition(a, low, high);',
        '  quickSort(a, low, p - 1);',
        '  quickSort(a, p + 1, high);',
        '}',
        '',
        'void sortArray(vector<int>& a) {',
        '  if (!a.empty()) quickSort(a, 0, (int)a.size() - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to put one student, Sam, in exactly the right place in a height line without sorting anyone else. What do you do?',
          answer: 'Send everyone shorter or equal to the left and everyone taller to the right. Sam, the pivot, is now in place. Then repeat on both sides.',
          choices: [
            { text: 'Put shorter ones left of Sam and taller ones right', why: 'Sam now stands exactly where he would in the sorted line.', right: true },
            { text: 'Swap Sam with the shortest person', why: 'That puts Sam at the front, which is right only if Sam is shortest.' },
            { text: 'Sort the whole line first, then place Sam', why: 'That is the job you were trying to avoid.' }
          ],
          code: [
            'pick one item as the pivot and put it in its final spot',
            'put smaller items on its left, larger on its right, then repeat on both sides'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'The pivot has landed at position $p$. What is left to sort?',
          answer: 'The part before it, $\\text{low}$ to $p - 1$, and the part after it, $p + 1$ to $\\text{high}$.',
          choices: [
            { text: 'Positions $\\text{low}$ to $p - 1$, and $p + 1$ to $\\text{high}$', why: 'The pivot is already final, so it is left out.', right: true },
            { text: 'Positions $\\text{low}$ to $p$, and $p + 1$ to $\\text{high}$', why: 'The pivot is finished. Including it can repeat the same job forever.' },
            { text: 'Only the side with more items', why: 'The smaller side is not sorted either.' }
          ],
          code: [
            'procedure quickSort(a, low, high)',
            '  p = partition(a, low, high)',
            '  quickSort(a, low, p - 1)',
            '  quickSort(a, p + 1, high)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What repeats inside (work per call)',
          question: 'You must split the items around the pivot using no spare list. How?',
          answer: 'Walk a position $j$ over the items and gather the small ones at the front. Then drop the pivot just after them.',
          choices: [
            { text: 'Gather small items at the front, then place the pivot', why: 'One walk is enough, and only swaps are needed.', right: true },
            { text: 'Copy small items to one list and big ones to another', why: 'That works but uses extra memory.' },
            { text: 'Swap the first and last items until it looks split', why: 'There is no rule that says when the split is done.' }
          ],
          code: [
            'procedure quickSort(a, low, high)',
            '  p = partition(a, low, high)',
            '  quickSort(a, low, p - 1)',
            '  quickSort(a, p + 1, high)',
            'procedure partition(a, low, high)',
            '  for j = low to high - 1',
            '    move small items to the left side',
            '  put the pivot right after the small items'
          ],
          added: [4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'During the walk, how do you remember where the small items end?',
          answer: 'With a position $i$, starting at $\\text{low} - 1$ (no small items yet). The pivot value is $a[\\text{high}]$, the last item. At the end swap $a[i + 1]$ with it and return $i + 1$.',
          choices: [
            { text: 'Keep $i$, the position of the last small item', why: 'The next small item goes right after it.', right: true },
            { text: 'Remember the last small value', why: 'A value does not tell you which position to swap into.' },
            { text: 'Count the big items', why: 'You need the spot where the next small item goes.' }
          ],
          code: [
            'procedure quickSort(a, low, high)',
            '  p = partition(a, low, high)',
            '  quickSort(a, low, p - 1)',
            '  quickSort(a, p + 1, high)',
            'procedure partition(a, low, high)',
            '  pivot = a[high], i = low - 1',
            '  for j = low to high - 1',
            '    move small items to the left side',
            '  swap a[i + 1] and a[high]',
            '  return i + 1'
          ],
          added: [5, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The pivot is $19$ and you read $a[j] = 19$. What do you do?',
          answer: 'If $a[j] \\le \\text{pivot}$, move $i$ up by one and swap $a[i]$ with $a[j]$. So an equal item joins the small side.',
          choices: [
            { text: 'Treat it as small: grow $i$ and swap it in', why: 'The test is "smaller or equal".', right: true },
            { text: 'Skip it, because it is not smaller', why: 'The test in this code includes equal values.' },
            { text: 'Make it the new pivot', why: 'The pivot stays the same for the whole walk.' }
          ],
          code: [
            'procedure quickSort(a, low, high)',
            '  p = partition(a, low, high)',
            '  quickSort(a, low, p - 1)',
            '  quickSort(a, p + 1, high)',
            'procedure partition(a, low, high)',
            '  pivot = a[high], i = low - 1',
            '  for j = low to high - 1',
            '    if a[j] <= pivot',
            '      i = i + 1',
            '      swap a[i] and a[j]',
            '  swap a[i + 1] and a[high]',
            '  return i + 1'
          ],
          added: [7, 8, 9]
        },
        {
          label: '6. The edges (base case, start, stop)',
          question: 'When should the function return without doing anything?',
          answer: 'When $\\text{low} \\ge \\text{high}$: the part has one item or none.',
          choices: [
            { text: 'When $\\text{low} \\ge \\text{high}$', why: 'Nothing that small needs sorting.', right: true },
            { text: 'When $\\text{low} = 0$', why: 'Position $0$ is just the start of the list.' },
            { text: 'When the part has two items', why: 'Two items can still be the wrong way round.' }
          ],
          code: [
            'procedure quickSort(a, low, high)',
            '  if low >= high: return',
            '  p = partition(a, low, high)',
            '  quickSort(a, low, p - 1)',
            '  quickSort(a, p + 1, high)',
            'procedure partition(a, low, high)',
            '  pivot = a[high], i = low - 1',
            '  for j = low to high - 1',
            '    if a[j] <= pivot',
            '      i = i + 1',
            '      swap a[i] and a[j]',
            '  swap a[i + 1] and a[high]',
            '  return i + 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const stack = [];
        const sortedSet = new Set();
        let asks = 0;

        const pushStep = (extra) => {
          steps.push({
            items: arr.map((it) => ({ ...it })),
            say: '',
            vars: {},
            pseudoLine: 0,
            cppLine: 17,
            active: [],
            compare: [],
            swapping: [],
            sorted: [...sortedSet].sort((a, b) => a - b),
            special: {},
            pivot: -1,
            range: [0, Math.max(0, n - 1)],
            split: -1,
            lifted: [],
            callStack: [...stack],
            ...extra
          });
        };

        if (n <= 1) {
          if (n === 1) sortedSet.add(0);
          pushStep({
            say: n === 0 ? 'List is empty, so it is already sorted.' : 'Only one item, so it is already sorted.',
            vars: { low: 0, high: Math.max(0, n - 1) },
            pseudoLine: 1,
            cppLine: 18,
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const partition = (low, high) => {
          stack.push(`partition(${low}, ${high})`);
          const pivotVal = arr[high].val;
          let i = low - 1;

          pushStep({
            say: `Use the last item, a[${high}] = ${pivotVal}, as the pivot. No small items yet, so i starts at ${i}.`,
            vars: { low, high, pivot: pivotVal, i },
            pseudoLine: 6,
            cppLine: 5,
            pivot: high,
            special: { [high]: 'pivot' },
            range: [low, high]
          });

          for (let j = low; j < high; j++) {
            const curVal = arr[j].val;
            const asked = asks++ < 3;
            const small = curVal <= pivotVal;
            pushStep({
              say: `Compare a[${j}] = ${curVal} with pivot ${pivotVal}.`,
              ...(asked && {
                ask: {
                  q: `The pivot is ${pivotVal}. You are reading ${curVal}. What do you do with it?`,
                  choices: [
                    { text: 'Add it to the small group on the left', why: small ? `${curVal} is not bigger than ${pivotVal}.` : `${curVal} is bigger than ${pivotVal}.`, right: small },
                    { text: 'Leave it where it is and move on', why: small ? `${curVal} is not bigger than ${pivotVal}, so it belongs with the small ones.` : `${curVal} is bigger than ${pivotVal}, so it can wait on the big side.`, right: !small },
                    { text: 'Make it the new pivot', why: 'The pivot stays the same until this split is done.' }
                  ]
                }
              }),
              vars: { low, high, pivot: pivotVal, i, j },
              pseudoLine: 8,
              cppLine: 8,
              compare: [j, high],
              pivot: high,
              special: { [high]: 'pivot' },
              range: [low, high]
            });

            if (curVal <= pivotVal) {
              i++;
              const temp = arr[i];
              arr[i] = arr[j];
              arr[j] = temp;

              pushStep({
                say: i === j
                  ? `${curVal} <= ${pivotVal}, so move i to ${i}. ${curVal} is already in the small group.`
                  : `${curVal} <= ${pivotVal}, so move i to ${i} and swap ${arr[j].val} and ${arr[i].val}.`,
                vars: { low, high, pivot: pivotVal, i, j },
                pseudoLine: 10,
                cppLine: 10,
                swapping: i === j ? [] : [i, j],
                active: [i],
                pivot: high,
                special: { [high]: 'pivot' },
                range: [low, high]
              });
            }
          }

          const p = i + 1;
          const temp = arr[p];
          arr[p] = arr[high];
          arr[high] = temp;
          sortedSet.add(p);

          pushStep({
            say: p === high
              ? `Pivot ${pivotVal} is already in its final place at position ${p}.`
              : `Swap pivot ${pivotVal} into its final place at position ${p}.`,
            vars: { low, high, pivot: pivotVal, p },
            pseudoLine: 11,
            cppLine: 13,
            swapping: p === high ? [] : [p, high],
            pivot: p,
            special: { [p]: 'pivot' },
            range: [low, high]
          });

          stack.pop();
          return p;
        };

        const quickSort = (low, high) => {
          stack.push(`quickSort(${low}, ${high})`);

          if (low >= high) {
            if (low === high && low >= 0 && low < n) {
              sortedSet.add(low);
              pushStep({
                say: `Positions ${low} to ${high} hold one item (${arr[low].val}), so it is in its final place.`,
                vars: { low, high },
                pseudoLine: 1,
                cppLine: 18,
                active: [low],
                range: [low, high]
              });
            } else {
              pushStep({
                say: 'This side has no items, so return.',
                vars: { low, high },
                pseudoLine: 1,
                cppLine: 18,
                range: [Math.max(0, Math.min(low, n - 1)), Math.max(0, Math.min(high, n - 1))]
              });
            }
            stack.pop();
            return;
          }

          pushStep({
            say: `Split positions ${low} to ${high} around the last item there.`,
            vars: { low, high },
            pseudoLine: 2,
            cppLine: 19,
            range: [low, high]
          });

          const p = partition(low, high);
          quickSort(low, p - 1);
          quickSort(p + 1, high);

          stack.pop();
        };

        quickSort(0, n - 1);

        for (let idx = 0; idx < n; idx++) sortedSet.add(idx);
        pushStep({
          say: 'Every part has been handled. The list is sorted.',
          vars: { low: 0, high: n - 1 },
          pseudoLine: 0,
          cppLine: 25,
          range: [0, n - 1],
          callStack: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Starting $i$ at $\\text{low}$ instead of $\\text{low} - 1$. The first place is skipped, and the pivot position can end up past the part being split.',
    'Calling quickSort(a, low, p) instead of using $p - 1$. The pivot stays in the range, which can repeat the same call forever.',
    'Always using the last item as pivot takes $O(n^2)$ time on lists already in order or in reverse order.',
    'Forgetting the final swap of $a[i + 1]$ and $a[\\text{high}]$. The pivot stays at the end instead of between the two sides.'
  ],
  quiz: [
    {
      q: 'You split $4, 9, 2, 5$ once, with $5$ as pivot. What does the list look like right after?',
      choices: [
        { text: '$4, 2, 5, 9$', why: '$4$ and $2$ gather at the front, then $5$ is swapped in after them.', right: true },
        { text: '$2, 4, 5, 9$', why: 'One split does not sort the sides. $4$ and $2$ are handled later.' },
        { text: '$5, 4, 2, 9$', why: 'The pivot goes after the small items, not to the front.' }
      ]
    },
    {
      q: 'Every item is $7$. How does this page\'s quick sort do?',
      choices: [
        { text: 'Slowly, peeling off one item per split', why: 'Every $7$ counts as small, so the pivot always lands at the end.', right: true },
        { text: 'Quickly, since nothing needs to move', why: 'It does not notice that they are equal and still splits again and again.' },
        { text: 'It never finishes', why: 'Each call is one item shorter, so it does end.' }
      ]
    },
    {
      q: 'One split has just finished. What can you say for certain?',
      choices: [
        { text: 'The pivot is where it will end up', why: 'Nothing bigger is before it and nothing smaller or equal is after it.', right: true },
        { text: 'Both sides are the same size', why: 'The sizes depend on the pivot value.' },
        { text: 'The left side is sorted', why: 'It only holds the right items, in any order.' }
      ]
    }
  ],
  history: 'Tony Hoare came up with quick sort in 1959, while he was a visiting student in Moscow working on machine translation. He published it in 1961.',
  cost: {
    time: '$O(n \\log n)$ average, $O(n^2)$ worst',
    timeExplain: 'When splits are fairly even there are about $\\log_2 n$ levels of splitting, each looking at up to $n$ items. On a sorted list with this pivot, each call shrinks by only one item.',
    space: '$O(\\log n)$ average, $O(n)$ worst',
    spaceExplain: 'No spare list is used. The memory goes on calls still waiting to finish.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/quick-sorting',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/quick-sort-algorithm'
  }
};
