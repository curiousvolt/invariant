import { L, box, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'quick-sorting',
  topic: 'sorting',
  title: 'Quick Sort',
  summary: 'Pick a pivot, move smaller items to its left and larger ones to its right, then recursively sort both sides.',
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
      travel('M164 42L152 58L146 88', 'clay') +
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
    hook: 'Quick Sort sorts right inside the original array without a big temporary buffer, which makes it very fast in practice.',
    uses: [
      {
        title: 'Standard library sorting',
        detail: 'Many language runtimes use Quick Sort (often paired with Heap Sort and Insertion Sort in introsort) as their default in-memory sort.'
      },
      {
        title: 'Finding the $k$-th smallest item',
        detail: 'Its partition step powers Quickselect, which finds medians or top-$k$ cutoffs in linear average time without sorting the whole array.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Tony Hoare invented Quick Sort in 1959 while working on a machine-translation project, needing to sort words before looking them up in a dictionary stored on magnetic tape. Because it partitions in place with great CPU cache locality, variants of Quick Sort became the backbone of many standard library sorters.'
  },
  guessFirst: {
    question: 'For the version of Quick Sort on this page (which always picks the last item as the pivot), which input triggers its slowest $O(n^2)$ behaviour?',
    choices: [
      'A completely random list',
      'A list that is already sorted',
      'A list with an odd number of items'
    ],
    correctIndex: 1,
    explanation: 'When the list is already sorted, the last item is always the largest. Every partition splits off just one item instead of cutting the list in half, forcing $\\frac{n(n - 1)}{2}$ comparisons — $O(n^2)$ time.'
  },
  onlyOneNote: 'Quick Sort always follows the same idea: partition around a pivot, then recurse on the left and right sides. Different versions only change how you pick the pivot or scan the pointers (here we use Lomuto partition with the last item as pivot).',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Choose the last item as the pivot, walk left to right collecting smaller-or-equal items at the front, swap the pivot into its final spot, and recurse on both sides.',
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
          question: 'What is the core move of Quick Sort?',
          answer: 'Pick one item as the pivot, put everything smaller on its left and everything bigger on its right, then repeat the same trick on both sides.',
          code: [
            'pick one item as the pivot and put it in its final spot',
            'put smaller items on its left, larger on its right, then repeat on both sides'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'After placing the pivot at index $p$, what subproblems remain?',
          answer: 'The pivot is already in its final place, so recurse on $\\text{low}..p - 1$ and $p + 1..\\text{high}$.',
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
          question: 'How does partition separate small items from large ones?',
          answer: 'Scan $j$ from $\\text{low}$ to $\\text{high} - 1$, sweeping small items to the left side. When the scan ends, drop the pivot right after the small items.',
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
          question: 'What variables track the pivot and the boundary of small items?',
          answer: 'Store $\\text{pivot} = a[\\text{high}]$ and let $i$ mark the end of the small-items zone (starting at $\\text{low} - 1$, empty). At the end, swap $a[i + 1]$ with $a[\\text{high}]$ and return $i + 1$.',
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
          question: 'When should we grow the small-items zone?',
          answer: 'Whenever $a[j] \\le \\text{pivot}$, increment $i$ by $1$ and swap $a[i]$ with $a[j]$ so the small item joins the left zone.',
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
          question: 'When does recursion stop?',
          answer: 'When $\\text{low} \\ge \\text{high}$, the slice has zero or one item and is already sorted, so return right away.',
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
            say: `Pick last item a[${high}] = ${pivotVal} as pivot. Small-zone boundary i starts at ${i}.`,
            vars: { low, high, pivot: pivotVal, i },
            pseudoLine: 6,
            cppLine: 5,
            pivot: high,
            special: { [high]: 'pivot' },
            range: [low, high]
          });

          for (let j = low; j < high; j++) {
            const curVal = arr[j].val;
            pushStep({
              say: `Compare a[${j}] = ${curVal} with pivot ${pivotVal}.`,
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
                  ? `${curVal} <= ${pivotVal}, so move i to ${i} (${curVal} stays in the small zone).`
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
              ? `Pivot ${pivotVal} is already in its final spot at index ${p}.`
              : `Swap pivot ${pivotVal} into its final spot at index ${p}.`,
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
                say: `Range [${low}..${high}] has 1 item (${arr[low].val}), so it is in its final spot.`,
                vars: { low, high },
                pseudoLine: 1,
                cppLine: 18,
                active: [low],
                range: [low, high]
              });
            } else {
              pushStep({
                say: `Range [${low}..${high}] is empty, so return.`,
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
            say: `Partition range [${low}..${high}] around its last element.`,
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
          say: 'Every pivot and subarray is placed. The entire list is sorted!',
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
    'Starting $i$ at $\\text{low}$ instead of $\\text{low} - 1$ leaves the first slot untouched or swaps past the pivot.',
    'Recursing on quickSort(a, low, p) instead of $p - 1$ can loop forever because the pivot stays inside the range.',
    'Always picking the last item as pivot hits $O(n^2)$ time on already-sorted or reverse-sorted arrays.',
    'Forgetting the final swap of $a[i + 1]$ and $a[\\text{high}]$ leaves the pivot stuck at the end instead of between the two halves.'
  ],
  cost: {
    time: '$O(n \\log n)$ avg, $O(n^2)$ worst',
    timeExplain: 'Balanced splits give $\\log_2 n$ levels of linear scans; already-sorted input with a last-element pivot shrinks by only $1$ per call.',
    space: '$O(\\log n)$ avg, $O(n)$ worst',
    spaceExplain: 'Partitioning works in place with no temp array, so only the recursion call stack uses extra memory.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/quick-sorting',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/quick-sort-algorithm'
  }
};
