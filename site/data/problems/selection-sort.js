import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'selection-sort',
  topic: 'sorting',
  title: 'Selection Sort',
  summary: 'Find the smallest item left in the unsorted part and swap it into the next front slot.',
  defaultNumbers: [29, 10, 14, 37, 14, 8],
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
    // Shows: many light scans across the row, ending in a single swap to the front
    why:
      box(18, 62, 30, 34, 'sage') +
      box(56, 62, 30, 34) +
      box(94, 62, 30, 34) +
      box(132, 62, 30, 34, 'clay') +
      box(170, 62, 30, 34) +
      L('M33 98Q71 116 109 98T185 98', 'stroke-dasharray="3 3"') +
      dot(71, 104, 'blue', 3) +
      dot(109, 98, 'blue', 3) +
      dot(147, 104, 'blue', 3) +
      L('M147 60C147 18 33 18 33 60') +
      L('M28 53L33 60L39 53') +
      travel('M147 60C147 18 33 18 33 60', 'clay') +
      label(90, 22, '1 swap') +
      label(110, 122, 'many scans'),
    // Shows: heavy warehouse crates with tiny readable tags; scanning tags is light, lifting one crate is heavy
    story:
      L('M12 106H208') +
      box(20, 68, 36, 36, 'sage') +
      box(68, 68, 36, 36) +
      box(116, 68, 36, 36) +
      box(164, 54, 36, 36, 'clay') +
      box(30, 56, 16, 10, 'blue', 3) +
      box(78, 56, 16, 10, 'blue', 3) +
      box(126, 56, 16, 10, 'blue', 3) +
      box(174, 42, 16, 10, 'blue', 3) +
      L('M38 54Q86 38 134 54', 'stroke-dasharray="3 3"') +
      L('M182 40C182 14 38 14 38 48') +
      travel('M182 40C182 14 38 14 38 48', 'clay') +
      label(86, 34, 'read tags') +
      label(110, 122, 'heavy move'),
    // Shows: 1,000 items passing through repeated passes into a ? swaps counter
    guess:
      box(16, 16, 188, 22, 'blue') +
      label(110, 31, '1,000 items') +
      L('M46 38V60M110 38V60M174 38V60', 'stroke-dasharray="3 3"') +
      box(24, 60, 44, 20) +
      box(88, 60, 44, 20) +
      box(152, 60, 44, 20) +
      label(46, 74, 'pass 1') +
      label(110, 74, 'pass 2') +
      label(174, 74, '...') +
      L('M46 80L110 98M110 80V98M174 80L110 98') +
      box(66, 98, 88, 24, 'sand') +
      label(110, 114, '? swaps') +
      travel('M46 80L110 98', 'clay')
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
    hook: 'Selection sort does at most one swap per pass, so it is a good mental model when writing to memory is more expensive than reading.',
    uses: [
      {
        title: 'Minimize writes on small lists',
        detail: 'When a list is tiny and moving items costs more than comparing them, selection sort makes at most $n - 1$ swaps.'
      },
      {
        title: 'Learn nested loop boundaries',
        detail: 'Its outer and inner loops teach how to split one array into a finished left side and an unfinished right side.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Early magnetic-tape and flash-memory systems cared deeply about writes, because writing wore out storage or took far longer than reading. Selection Sort\'s guarantee of at most $n - 1$ swaps makes it a natural fit whenever moving the actual items is much more expensive than scanning their labels — like rearranging heavy boxes in a warehouse where you can read labels for free.'
  },
  guessFirst: {
    question: 'On a list of $1{,}000$ numbers in any order, what is the maximum number of swaps Selection Sort can ever make?',
    choices: [
      'At most $999$',
      'About $500{,}000$',
      'Exactly $1{,}000{,}000$'
    ],
    correctIndex: 0,
    explanation: 'Selection Sort does at most one swap per pass, so on $n = 1{,}000$ items it makes at most $n - 1 = 999$ swaps — even though it still does $\\frac{n(n - 1)}{2} = 499{,}500$ comparisons.'
  },
  onlyOneNote: 'Selection sort has only one core approach. Even if the array is already sorted, each pass must scan the entire unsorted part to be sure no smaller number is hiding later.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Fill the array from left to right. For each slot $i$, scan everything from $i + 1$ to the end to find the smallest value, then swap it into slot $i$.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for i from 0 to n - 2:',
        '  minIdx = i',
        '  for j from i + 1 to n - 1:',
        '    if a[j] < a[minIdx]:',
        '      minIdx = j',
        '  if minIdx != i:',
        '    swap a[i] and a[minIdx]'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int i = 0; i < n - 1; ++i) {',
        '        int minIdx = i;',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (a[j] < a[minIdx]) {',
        '                minIdx = j;',
        '            }',
        '        }',
        '        if (minIdx != i) {',
        '            swap(a[i], a[minIdx]);',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does selection sort do in one simple sentence?',
          answer: 'Pick the smallest unsorted item and move it into the next front slot.',
          code: [
            'find the smallest unsorted item and put it in the next front slot'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which job repeats once for each position we lock in?',
          answer: 'We walk through each front slot $i$ from left to right, filling one slot per pass.',
          code: [
            'for each front slot i:',
            '  find the smallest item from i onward',
            '  put it at slot i'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'How do we find the smallest item from $i$ onward?',
          answer: 'Use a second loop with $j$ to inspect every unsorted slot after $i$.',
          code: [
            'for each front slot i:',
            '  for each unsorted slot j after i:',
            '    check if a[j] is smaller',
            '  put the smallest item at slot i'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do we need to track while $j$ scans ahead?',
          answer: 'Remember the array length $n$ and $\\text{minIdx}$, the index of the smallest value seen so far in this pass.',
          code: [
            'n = length of a',
            'for each front slot i:',
            '  minIdx = i',
            '  for each unsorted slot j after i:',
            '    check if a[j] is smaller than a[minIdx]',
            '  swap a[i] and a[minIdx]'
          ],
          added: [0, 2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do we update minIdx, and when do we swap?',
          answer: 'Update minIdx whenever a[j] < a[minIdx]. After the scan, swap only if minIdx != i.',
          code: [
            'n = length of a',
            'for each front slot i:',
            '  minIdx = i',
            '  for each unsorted slot j after i:',
            '    if a[j] < a[minIdx]:',
            '      minIdx = j',
            '  if minIdx != i:',
            '    swap a[i] and a[minIdx]'
          ],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'Where do $i$ and $j$ start and stop so we never step out of bounds?',
          answer: '$i$ stops at $n - 2$ because the last item is already in place. $j$ starts at $i + 1$ and stops at $n - 1$.',
          code: [
            'n = length of a',
            'for i from 0 to n - 2:',
            '  minIdx = i',
            '  for j from i + 1 to n - 1:',
            '    if a[j] < a[minIdx]:',
            '      minIdx = j',
            '  if minIdx != i:',
            '    swap a[i] and a[minIdx]'
          ],
          added: [1, 3]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const sorted = [];

        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. We will lock in the smallest remaining value from left to right.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          let minIdx = i;

          steps.push({
            items: snap(),
            say: `Pass for slot ${i}. Assume a[${i}] = ${arr[i].val} is the smallest so far.`,
            vars: { n, i, minIdx },
            pseudoLine: 2,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: { [minIdx]: 'min' }
          });

          for (let j = i + 1; j < n; j++) {
            const isSmaller = arr[j].val < arr[minIdx].val;

            steps.push({
              items: snap(),
              say: isSmaller
                ? `Compare a[${j}] (${arr[j].val}) with current min a[${minIdx}] (${arr[minIdx].val}). ${arr[j].val} is smaller.`
                : `Compare a[${j}] (${arr[j].val}) with current min a[${minIdx}] (${arr[minIdx].val}). Keep min at index ${minIdx}.`,
              vars: { n, i, j, minIdx },
              pseudoLine: 4,
              cppLine: 9,
              active: [i],
              compare: [j, minIdx],
              swapping: [],
              sorted: [...sorted],
              special: { [minIdx]: 'min' }
            });

            if (isSmaller) {
              minIdx = j;
              steps.push({
                items: snap(),
                say: `Update minIdx to ${minIdx} (value ${arr[minIdx].val}).`,
                vars: { n, i, j, minIdx },
                pseudoLine: 5,
                cppLine: 10,
                active: [i],
                compare: [],
                swapping: [],
                sorted: [...sorted],
                special: { [minIdx]: 'min' }
              });
            }
          }

          if (minIdx !== i) {
            const tmp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = tmp;

            sorted.push(i);
            steps.push({
              items: snap(),
              say: `Swap slot ${i} and minIdx ${minIdx}. Value ${arr[i].val} is now locked in at index ${i}.`,
              vars: { n, i, minIdx },
              pseudoLine: 7,
              cppLine: 14,
              active: [],
              compare: [],
              swapping: [i, minIdx],
              sorted: [...sorted],
              special: {}
            });
          } else {
            sorted.push(i);
            steps.push({
              items: snap(),
              say: `minIdx is already ${i}, so no swap is needed. Value ${arr[i].val} stays locked in.`,
              vars: { n, i, minIdx },
              pseudoLine: 6,
              cppLine: 13,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [...sorted],
              special: {}
            });
          }
        }

        if (n > 0) {
          sorted.push(n - 1);
        }

        steps.push({
          items: snap(),
          say: 'All slots are filled in order. The array is sorted.',
          vars: { n },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Comparing $a[j]$ with $a[i]$ instead of $a[\\text{minIdx}]$. Always compare against the best minimum found so far.',
    'Starting $j$ at $i$ instead of $i + 1$, or stopping $i$ at $n - 1$. That adds wasted comparisons with itself.',
    'Swapping inside the inner loop every time a smaller value appears. Selection sort waits until the scan ends and swaps once.'
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Even on an already sorted array, the inner loop still scans all remaining items on every pass, doing $\\frac{n(n - 1)}{2}$ comparisons.',
    space: '$O(1)$',
    spaceExplain: 'Sorting happens in place using only a few index variables ($n$, $i$, $j$, $\\text{minIdx}$).'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/selection-sort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/selection-sort-algorithm'
  }
};
