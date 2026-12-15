import { L, box, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'insertion-sorting',
  topic: 'sorting',
  title: 'Insertion Sort',
  summary: 'Grow a sorted left side one item at a time by lifting the next value and shifting larger items right to open its spot.',
  defaultNumbers: [23, 9, 15, 9, 31, 6],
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
    // Shows: a hand of sorted playing cards with one lifted card sliding into its gap
    why:
      box(18, 52, 32, 54, 'sage') + label(34, 83, '3') +
      box(56, 52, 32, 54, 'sage') + label(72, 83, '7') +
      box(134, 52, 32, 54, 'sage') + label(150, 83, '11') +
      box(172, 52, 32, 54) + label(188, 83, '14') +
      box(95, 10, 32, 46, 'clay') + label(111, 37, '9') +
      L('M111 58V94', 'stroke-dasharray="3 3"') +
      L('M106 88L111 94L116 88') +
      travel('M111 56V94', 'clay') +
      label(111, 122, 'slide into hand'),
    // Shows: a large array split into small chunks where Insertion Sort finishes each chunk
    story:
      box(24, 14, 172, 22, 'blue') + label(110, 29, 'big array') +
      L('M60 36L42 66M110 36V66M160 36L178 66') +
      box(14, 68, 56, 26, 'sage') +
      box(82, 68, 56, 26, 'sage') +
      box(150, 68, 56, 26, 'sage') +
      L('M32 68V94M52 68V94M100 68V94M120 68V94M168 68V94M188 68V94') +
      travel('M60 36L42 66', 'sage') +
      travel('M160 36L178 66', 'sage') +
      label(110, 114, 'finish small chunks'),
    // Shows: 999 sorted items followed by one small clay item at the far right about to slide left
    guess:
      bars([20, 30, 40, 50, 60, 70, 16], ['sage', 'sage', 'sage', 'sage', 'sage', 'sage', 'clay'], { x0: 18, baseY: 102, w: 18, gap: 8 }) +
      L('M183 80C183 22 27 22 27 74', 'stroke-dasharray="4 3"') +
      L('M22 68L27 74L32 68') +
      travel('M183 80C183 22 27 22 27 74', 'clay') +
      label(105, 22, '? checks') +
      label(96, 122, '999 sorted + 1 tiny')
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
    hook: 'Insertion sort works the same way most people sort playing cards in their hand, and it shines when the list is tiny or almost sorted.',
    uses: [
      {
        title: 'Fast on nearly sorted data',
        detail: 'When each item is already close to its final spot, the inner while loop stops after just one or two checks.'
      },
      {
        title: 'Used inside hybrid sorting libraries',
        detail: 'Many real-world sorting implementations switch to insertion sort once a sub-array gets small enough.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Insertion Sort quietly powers the finishing touch inside modern sorting libraries. Timsort (used in Python and Java) and introsort (used in C++\'s std::sort) both switch to Insertion Sort on small chunks, because its tiny loop overhead and speed on nearly-sorted runs beat heavier divide-and-conquer algorithms when $n$ is small.'
  },
  guessFirst: {
    question: 'Suppose $999$ numbers are already sorted, and one smaller number sits at the very end. How many value comparisons does Insertion Sort make on this $1{,}000$-item list?',
    choices: [
      '$999$',
      '$1{,}997$',
      '$499{,}500$'
    ],
    correctIndex: 1,
    explanation: 'Each of the first $998$ items after index $0$ checks its left neighbour once and stops ($998$ comparisons). Only the final item slides all the way past $999$ items ($999$ comparisons), for $998 + 999 = 1{,}997$ total — nearly linear!'
  },
  onlyOneNote: 'Insertion sort has one core approach: pick the next item as key, shift larger items in the sorted prefix one slot right, and drop key into the gap.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Treat the first item as a sorted list of size $1$. For each next item $i$, save it in $\\text{key}$, slide any larger items to its left one slot right, and place $\\text{key}$ in the opened slot.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for i from 1 to n - 1:',
        '  key = a[i]',
        '  j = i - 1',
        '  while j >= 0 and a[j] > key:',
        '    a[j + 1] = a[j]',
        '    j = j - 1',
        '  a[j + 1] = key'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int i = 1; i < n; ++i) {',
        '        int key = a[i];',
        '        int j = i - 1;',
        '        while (j >= 0 && a[j] > key) {',
        '            a[j + 1] = a[j];',
        '            --j;',
        '        }',
        '        a[j + 1] = key;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does insertion sort do in one simple sentence?',
          answer: 'Take the next unsorted card and slide it left into its right spot among the cards already sorted.',
          code: [
            'take the next item and slide it left into its sorted spot'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which items do we insert one by one?',
          answer: 'Walk $i$ from left to right across every item after the first one.',
          code: [
            'for each next item at index i:',
            '  shift larger items on the left one slot right',
            '  place the item in the open slot'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'How do we make room inside the sorted left side?',
          answer: 'Walk $j$ backward through the sorted left side, shifting each bigger item one step right.',
          code: [
            'for each next item at index i:',
            '  while looking left at index j:',
            '    shift a[j] one slot right',
            '    move j one step left',
            '  place the item in the open slot'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must we save $a[i]$ in a variable before shifting?',
          answer: 'Shifting overwrites slot $i$, so save $\\text{key} = a[i]$ first, along with $n$ and the scanning index $j$.',
          code: [
            'n = length of a',
            'for each next item at index i:',
            '  key = a[i]',
            '  j = i - 1',
            '  while looking left at index j:',
            '    a[j + 1] = a[j]',
            '    j = j - 1',
            '  a[j + 1] = key'
          ],
          added: [0, 2, 3, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When should the inner while loop keep shifting?',
          answer: 'Keep shifting while $j \\ge 0$ and $a[j] > \\text{key}$. Stop as soon as we hit the start or a value $\\le \\text{key}$.',
          code: [
            'n = length of a',
            'for each next item at index i:',
            '  key = a[i]',
            '  j = i - 1',
            '  while j >= 0 and a[j] > key:',
            '    a[j + 1] = a[j]',
            '    j = j - 1',
            '  a[j + 1] = key'
          ],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'Where does $i$ start, and why do we write $\\text{key}$ into $j + 1$?',
          answer: '$i$ starts at $1$ (a single item at $0$ is already sorted) and runs to $n - 1$. When the while loop stops, $j$ is one step left of the gap, so $\\text{key}$ belongs at $j + 1$.',
          code: [
            'n = length of a',
            'for i from 1 to n - 1:',
            '  key = a[i]',
            '  j = i - 1',
            '  while j >= 0 and a[j] > key:',
            '    a[j + 1] = a[j]',
            '    j = j - 1',
            '  a[j + 1] = key'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];

        const snap = () => arr.map((it) => ({ ...it }));
        const prefixSorted = (count) => Array.from({ length: count }, (_, idx) => idx);

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. Index 0 alone is already a sorted prefix of size 1.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: n > 0 ? [0] : [],
          compare: [],
          swapping: [],
          sorted: n > 0 ? [0] : [],
          special: {},
          lifted: []
        });

        for (let i = 1; i < n; i++) {
          const keyItem = arr[i];
          let j = i - 1;

          steps.push({
            items: snap(),
            say: `Lift a[${i}] = ${keyItem.val} as key. Start checking left from j = ${j}.`,
            vars: { n, i, key: keyItem.val, j },
            pseudoLine: 2,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: prefixSorted(i),
            special: { [i]: 'key' },
            lifted: [i]
          });

          while (j >= 0) {
            const shouldShift = arr[j].val > keyItem.val;

            steps.push({
              items: snap(),
              say: shouldShift
                ? `Compare a[${j}] (${arr[j].val}) > key (${keyItem.val}). True, so shift ${arr[j].val} right.`
                : `Compare a[${j}] (${arr[j].val}) > key (${keyItem.val}). False, so stop shifting.`,
              vars: { n, i, key: keyItem.val, j },
              pseudoLine: 4,
              cppLine: 9,
              active: [],
              compare: [j, j + 1],
              swapping: [],
              sorted: prefixSorted(i + 1).filter((idx) => idx !== j + 1),
              special: { [j + 1]: 'key' },
              lifted: [j + 1]
            });

            if (!shouldShift) {
              break;
            }

            // Shift arr[j] right into j + 1 while keeping keyItem in the open slot j
            // so every unique item.id stays present in arr at every step.
            arr[j + 1] = arr[j];
            arr[j] = keyItem;

            steps.push({
              items: snap(),
              say: `Shifted ${arr[j + 1].val} from index ${j} to ${j + 1}. Open slot moves to index ${j}.`,
              vars: { n, i, key: keyItem.val, j },
              pseudoLine: 5,
              cppLine: 10,
              active: [],
              compare: [],
              swapping: [j, j + 1],
              sorted: prefixSorted(i + 1).filter((idx) => idx !== j),
              special: { [j]: 'key' },
              lifted: [j]
            });

            j -= 1;
          }

          steps.push({
            items: snap(),
            say: `Place key (${keyItem.val}) into slot j + 1 = ${j + 1}. Prefix 0..${i} is now sorted.`,
            vars: { n, i, key: keyItem.val, j },
            pseudoLine: 7,
            cppLine: 13,
            active: [j + 1],
            compare: [],
            swapping: [],
            sorted: prefixSorted(i + 1),
            special: {},
            lifted: []
          });
        }

        steps.push({
          items: snap(),
          say: 'Every item has been inserted into the sorted prefix. The array is sorted.',
          vars: { n },
          pseudoLine: 1,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: prefixSorted(n),
          special: {},
          lifted: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Writing $a[j] > \\text{key}$ before $j \\ge 0$ in the wrong order. Always check $j \\ge 0$ first so you never read $a[-1]$.',
    'Placing $\\text{key}$ at $a[j]$ instead of $a[j + 1]$ after the while loop. The loop stops one index to the left of the open slot.',
    'Using $\\ge$ instead of $>$ in $a[j] > \\text{key}$. That shifts equal items past each other and breaks stability.'
  ],
  cost: {
    time: '$O(n^2)$ worst, $O(n)$ best',
    timeExplain: 'Reverse-sorted input shifts every earlier item on each step. Already sorted input only checks one neighbor per item, taking $O(n)$ time.',
    space: '$O(1)$',
    spaceExplain: 'Sorting happens in place using only key and loop indices.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-sorting',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/insertion-sort-algorithm'
  }
};
