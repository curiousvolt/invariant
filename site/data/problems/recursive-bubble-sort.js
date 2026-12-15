import { L, box, circ, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'recursive-bubble-sort',
  topic: 'sorting',
  title: 'Recursive Bubble Sort',
  summary: 'Bubble the largest item to the end in one pass, then recursively sort the first $n - 1$ items.',
  defaultNumbers: [32, 14, 27, 14, 41, 19],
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
    // Shows: an outer loop turning into shrinking recursive passes n -> n-1 -> n-2
    why:
      circ(36, 56, 20, 'blue') +
      L('M52 44L56 54L46 53') +
      label(36, 60, 'loop') +
      L('M64 56H82') +
      L('M76 51L82 56L76 61') +
      box(90, 20, 114, 20) + box(182, 20, 22, 20, 'sage') + label(134, 34, 'n') +
      box(90, 48, 92, 20) + box(160, 48, 22, 20, 'sage') + label(124, 62, 'n - 1') +
      box(90, 76, 70, 20) + box(138, 76, 22, 20, 'sage') + label(114, 90, 'n - 2') +
      travel('M114 30V86', 'clay') +
      label(146, 116, 'shrink by 1'),
    // Shows: a countdown loop from n to 1 paired with a matching stack of tail-recursive calls
    story:
      box(16, 26, 62, 66, 'blue') +
      label(47, 54, 'for n..1') +
      label(47, 72, '1 frame') +
      L('M86 58H106M86 64H106') +
      box(114, 18, 90, 20, 'sage') + label(159, 32, 'bubble(n)') +
      box(122, 46, 82, 20, 'sand') + label(163, 60, 'bubble(n-1)') +
      box(130, 74, 74, 20, 'clay') + label(167, 88, 'bubble(n-2)') +
      travel('M159 28V84', 'clay') +
      label(110, 118, 'same steps, stacked calls'),
    // Shows: reversed bars feeding a growing tower of call stack frames with a ? depth bracket
    guess:
      bars([64, 52, 40, 28, 16], ['clay', 'clay', 'clay', 'clay', 'clay'], { x0: 14, baseY: 96, w: 12, gap: 4 }) +
      label(48, 114, 'reversed') +
      L('M94 64H110') +
      box(114, 18, 66, 18, 'blue') + label(147, 30, 'bubble(100)') +
      box(114, 42, 66, 18, 'blue') + label(147, 54, 'bubble(99)') +
      label(147, 74, '· · ·') +
      box(114, 82, 66, 18, 'sage') + label(147, 94, 'bubble(1)') +
      L('M186 20H194V98H186') +
      travel('M194 20V98', 'clay') +
      label(205, 62, '?')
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
    hook: 'Rewriting a familiar loop as recursion teaches you how an outer loop becomes a smaller recursive call.',
    uses: [
      {
        title: 'Turning loops into recursion',
        detail: 'Seeing how the outer pass count $n$ turns into a recursive call on $n - 1$ items builds the exact habit needed for tree and divide-and-conquer problems.'
      },
      {
        title: 'Spotting already-sorted lists fast',
        detail: 'Adding a swapped flag lets the recursion stop after one clean pass when the list is already in order.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Nobody uses Recursive Bubble Sort for speed — an ordinary loop does the same work without filling the call stack. Its real value is structural: it shows that any loop counting down from $n$ to $1$ is the same computation as a tail-recursive function, a correspondence that functional programming languages rely on every day.'
  },
  guessFirst: {
    question: 'On a reversed list of $100$ numbers, how many calls to bubble sit on the call stack at the deepest point of Recursive Bubble Sort?',
    choices: [
      '$7$ calls ($\\approx \\log_2 100$)',
      '$100$ calls',
      '$4{,}950$ calls'
    ],
    correctIndex: 1,
    explanation: 'On a reversed list, every pass makes swaps, so bubble($100$) calls bubble($99$), all the way down to bubble($1$). That puts $100$ frames on the call stack at once ($O(n)$ space), whereas iterative Bubble Sort uses $O(1)$ space.'
  },
  onlyOneNote: 'Recursive Bubble Sort simply replaces the outer loop of Bubble Sort with a recursive call on $n - 1$ items. The early-exit swapped flag is built right into this single clean version.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'Do one left-to-right pass over the first $n$ items, swapping out-of-order neighbours so the largest reaches index $n - 1$. If any swap happened, recursively sort the first $n - 1$ items.',
      hasCallStack: true,
      vizMode: 'standard',
      pseudo: [
        'procedure bubble(a, n)',
        '  if n <= 1: return',
        '  swapped = false',
        '  for j = 0 to n - 2',
        '    if a[j] > a[j + 1]',
        '      swap a[j] and a[j + 1]',
        '      swapped = true',
        '  if not swapped: return',
        '  bubble(a, n - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void bubble(vector<int>& a, int n) {',
        '  if (n <= 1) return;',
        '  bool swapped = false;',
        '  for (int j = 0; j < n - 1; j++) {',
        '    if (a[j] > a[j + 1]) {',
        '      swap(a[j], a[j + 1]);',
        '      swapped = true;',
        '    }',
        '  }',
        '  if (!swapped) return;',
        '  bubble(a, n - 1);',
        '}',
        '',
        'void sortArray(vector<int>& a) {',
        '  bubble(a, (int)a.size());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does one round of Bubble Sort achieve?',
          answer: 'Walk left to right and swap any neighbour pair that is out of order. That pushes the largest item to the end, leaving a smaller front part to sort.',
          code: [
            'walk left to right, swapping any pair that is out of order',
            'the biggest item reaches the end, then repeat on the smaller front part'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'How does the outer loop become a recursive call?',
          answer: 'After one pass places the largest item at index $n - 1$, call bubble on $n - 1$ items to sort the remaining prefix.',
          code: [
            'procedure bubble(a, n)',
            '  do one pass over the first n items',
            '  bubble(a, n - 1)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (work per call)',
          question: 'What loop runs inside each call?',
          answer: 'Step $j$ from $0$ up to $n - 2$, checking each adjacent pair $a[j]$ and $a[j + 1]$.',
          code: [
            'procedure bubble(a, n)',
            '  for j = 0 to n - 2',
            '    compare a[j] and a[j + 1], swap if needed',
            '  bubble(a, n - 1)'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do we know if the array was already sorted during a pass?',
          answer: 'Start each pass with swapped = false and set it to true whenever a swap happens.',
          code: [
            'procedure bubble(a, n)',
            '  swapped = false',
            '  for j = 0 to n - 2',
            '    compare a[j] and a[j + 1], swap if needed',
            '    if swapped, mark swapped = true',
            '  bubble(a, n - 1)'
          ],
          added: [1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'When should we swap two neighbours?',
          answer: 'Swap only when $a[j] > a[j + 1]$. Using strictly greater leaves equal items in their original order.',
          code: [
            'procedure bubble(a, n)',
            '  swapped = false',
            '  for j = 0 to n - 2',
            '    if a[j] > a[j + 1]',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  bubble(a, n - 1)'
          ],
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (base case, start, stop)',
          question: 'When should the recursion stop?',
          answer: 'Stop right away if $n \\le 1$ (one item is sorted) or if a full pass finishes with swapped still false.',
          code: [
            'procedure bubble(a, n)',
            '  if n <= 1: return',
            '  swapped = false',
            '  for j = 0 to n - 2',
            '    if a[j] > a[j + 1]',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  if not swapped: return',
            '  bubble(a, n - 1)'
          ],
          added: [1, 7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const total = arr.length;
        const steps = [];
        const stack = [];
        const sortedSet = new Set();

        const pushStep = (extra) => {
          steps.push({
            items: arr.map((it) => ({ ...it })),
            say: '',
            vars: {},
            pseudoLine: 0,
            cppLine: 4,
            active: [],
            compare: [],
            swapping: [],
            sorted: [...sortedSet].sort((a, b) => a - b),
            special: {},
            pivot: -1,
            range: [0, Math.max(0, total - 1)],
            split: -1,
            lifted: [],
            callStack: [...stack],
            ...extra
          });
        };

        if (total <= 1) {
          if (total === 1) sortedSet.add(0);
          pushStep({
            say: total === 0 ? 'List is empty, so it is already sorted.' : 'Only one item, so it is already sorted.',
            vars: { n: total },
            pseudoLine: 1,
            cppLine: 5,
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const bubble = (n) => {
          stack.push(`bubble(${n})`);

          if (n <= 1) {
            sortedSet.add(0);
            pushStep({
              say: 'Only 1 item left in the unsorted prefix, so return.',
              vars: { n },
              pseudoLine: 1,
              cppLine: 5,
              range: [0, 0]
            });
            stack.pop();
            return;
          }

          let swapped = false;
          pushStep({
            say: `Start pass on the first ${n} items (indices 0..${n - 1}).`,
            vars: { n, swapped },
            pseudoLine: 2,
            cppLine: 6,
            range: [0, n - 1]
          });

          for (let j = 0; j < n - 1; j++) {
            pushStep({
              say: `Compare neighbours a[${j}] = ${arr[j].val} and a[${j + 1}] = ${arr[j + 1].val}.`,
              vars: { n, j, swapped },
              pseudoLine: 4,
              cppLine: 8,
              compare: [j, j + 1],
              range: [0, n - 1]
            });

            if (arr[j].val > arr[j + 1].val) {
              const temp = arr[j];
              arr[j] = arr[j + 1];
              arr[j + 1] = temp;
              swapped = true;

              pushStep({
                say: `${arr[j + 1].val} > ${arr[j].val}, so swap them and set swapped = true.`,
                vars: { n, j, swapped },
                pseudoLine: 5,
                cppLine: 9,
                swapping: [j, j + 1],
                range: [0, n - 1]
              });
            }
          }

          if (!swapped) {
            for (let idx = 0; idx < total; idx++) sortedSet.add(idx);
            pushStep({
              say: 'No swaps happened in this pass, so the list is already sorted. Stop early!',
              vars: { n, swapped },
              pseudoLine: 7,
              cppLine: 13,
              range: [0, n - 1]
            });
            stack.pop();
            return;
          }

          sortedSet.add(n - 1);
          pushStep({
            say: `${arr[n - 1].val} reached its final spot at index ${n - 1}. Recurse on the first ${n - 1} items.`,
            vars: { n, swapped },
            pseudoLine: 8,
            cppLine: 14,
            active: [n - 1],
            range: [0, n - 1]
          });

          bubble(n - 1);
          stack.pop();
        };

        bubble(total);

        for (let idx = 0; idx < total; idx++) sortedSet.add(idx);
        pushStep({
          say: 'All passes are complete. The entire list is sorted!',
          vars: { n: total },
          pseudoLine: 0,
          cppLine: 18,
          range: [0, total - 1],
          callStack: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Looping $j < n$ instead of $j < n - 1$ reads $a[j + 1]$ past the end of the unsorted prefix.',
    'Forgetting the base case $n \\le 1$ causes infinite recursion until the call stack overflows.',
    'Using $\\ge$ instead of $>$ swaps equal items unnecessarily and makes the sort unstable.',
    'Unlike iterative Bubble Sort, recursion adds $O(n)$ call-stack frames, so very large arrays can hit a stack limit.'
  ],
  cost: {
    time: '$O(n^2)$ worst/avg, $O(n)$ best',
    timeExplain: 'Each recursive pass shrinks the unsorted prefix by $1$, doing up to $n - 1$ comparisons; an already-sorted list stops after one pass.',
    space: '$O(n)$',
    spaceExplain: 'Sorting swaps in place, but up to $n$ nested recursive calls sit on the call stack at once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/recursive-bubble-sort',
    blog: null
  }
};
