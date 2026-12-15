import { L, box, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'recursive-insertion-sort',
  topic: 'sorting',
  title: 'Recursive Insertion Sort',
  summary: 'Recursively sort the first $n - 1$ items, then slide the $n$-th item left into its sorted spot.',
  defaultNumbers: [29, 12, 35, 18, 12, 24],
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
    // Shows: a trusted sorted prefix of n-1 items with the last item sliding into place
    why:
      L('M14 44H142V104H14Z', 'stroke-dasharray="4 3"') +
      bars([20, 32, 44, 56], ['sage', 'sage', 'sage', 'sage'], { x0: 24, baseY: 98, w: 20, gap: 10 }) +
      box(164, 58, 28, 40, 'clay') +
      L('M178 54C178 14 96 14 96 42') +
      L('M91 36L96 42L101 36') +
      travel('M178 54C178 14 96 14 96 42', 'clay') +
      label(78, 120, 'trusted prefix n-1') +
      label(178, 120, 'last'),
    // Shows: mathematical induction stepping stones from base 1 -> assume n-1 -> extend to n
    story:
      box(16, 76, 46, 30, 'sage') + label(39, 95, 'base 1') +
      L('M62 84Q78 60 88 64') +
      box(88, 52, 54, 30, 'sage') + label(115, 71, 'n - 1') +
      L('M142 60Q154 34 162 36') +
      box(162, 26, 46, 30, 'clay') + label(185, 45, '+1 -> n') +
      travel('M39 76Q78 52 115 52T185 26', 'clay') +
      label(110, 122, 'induction step'),
    // Shows: an already-sorted list still plunging down into nested insert(n) calls with ? depth
    guess:
      bars([14, 22, 30, 38, 46], ['sage', 'sage', 'sage', 'sage', 'sage'], { x0: 14, baseY: 64, w: 12, gap: 4 }) +
      label(48, 82, 'sorted') +
      L('M96 44H112') +
      box(116, 16, 66, 18, 'blue') + label(149, 28, 'insert(100)') +
      box(116, 40, 66, 18, 'blue') + label(149, 52, 'insert(99)') +
      label(149, 72, '· · ·') +
      box(116, 80, 66, 18, 'sage') + label(149, 92, 'insert(1)') +
      L('M188 18H196V96H188') +
      travel('M196 18V96', 'clay') +
      label(149, 116, '? stack frames')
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
    hook: 'This shows the classic recursive pattern: trust recursion to solve the smaller prefix, then do one clean step to include the last item.',
    uses: [
      {
        title: 'Practising "trust the recursion"',
        detail: 'Instead of thinking about all passes at once, you assume the recursive call already sorted the first $n - 1$ items and focus only on placing $a[n - 1]$.'
      },
      {
        title: 'Nearly sorted small lists',
        detail: 'When items are already close to their final spots, each slide stops after just one or two comparisons.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Recursive Insertion Sort mirrors mathematical induction step for step: assume a list of size $n - 1$ is already sorted, then show how to place the $n$-th item to get a sorted list of size $n$. That exact pattern — solve the prefix, then extend by one — is the heart of many recursive and dynamic-programming algorithms.'
  },
  guessFirst: {
    question: 'Even if a list of $100$ numbers is already sorted, how deep does the call stack get in Recursive Insertion Sort?',
    choices: [
      '$1$ call (it stops immediately)',
      '$50$ calls',
      '$100$ calls'
    ],
    correctIndex: 2,
    explanation: 'Because insert($n$) recurses on insert($n - 1$) before checking any elements, it always climbs down to insert($1$) — putting $100$ frames on the stack ($O(n)$ space). Only on the way back up does each frame finish in a single comparison.'
  },
  onlyOneNote: 'Recursive Insertion Sort has one core pattern: recurse to sort the prefix of size $n - 1$, then slide item $n - 1$ left until it is in order.',
  approaches: [
    {
      id: 'standard',
      name: 'Standard',
      wasteful: null,
      idea: 'First sort the prefix of size $n - 1$ so indices $0..n - 2$ are in order. Then start at $j = n - 1$ and swap the item left while its left neighbour is larger.',
      hasCallStack: true,
      vizMode: 'standard',
      pseudo: [
        'procedure insert(a, n)',
        '  if n <= 1: return',
        '  insert(a, n - 1)',
        '  j = n - 1',
        '  while j > 0 and a[j - 1] > a[j]',
        '    swap a[j - 1] and a[j]',
        '    j = j - 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void insert(vector<int>& a, int n) {',
        '  if (n <= 1) return;',
        '  insert(a, n - 1);',
        '  int j = n - 1;',
        '  while (j > 0 && a[j - 1] > a[j]) {',
        '    swap(a[j - 1], a[j]);',
        '    j--;',
        '  }',
        '}',
        '',
        'void sortArray(vector<int>& a) {',
        '  insert(a, (int)a.size());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does Recursive Insertion Sort think about sorting $n$ items?',
          answer: 'Sort the first $n - 1$ items first, then slide the last item left until it sits in the right place.',
          code: [
            'first sort everything before the last item',
            'then slide the last item left until it sits in order'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (outer recursion)',
          question: 'Which call happens first inside insert(a, n)?',
          answer: 'Call insert on $n - 1$ before doing the slide, so the prefix $0..n - 2$ is already sorted when we insert item $n - 1$.',
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  slide item n - 1 left into its spot'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (work per call)',
          question: 'How do we slide the item into place?',
          answer: 'Keep swapping it one step left while its left neighbour is larger than it.',
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  while the item is out of order with its left neighbour',
            '    swap it one step left'
          ],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What index tracks the item as it slides left?',
          answer: 'Start $j$ at $n - 1$. Each time we swap $a[j - 1]$ and $a[j]$, move $j$ left by $1$.',
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  j = n - 1',
            '  while the item at j is out of order',
            '    swap a[j - 1] and a[j]',
            '    j = j - 1'
          ],
          added: [2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What exact condition keeps the while-loop going?',
          answer: 'Keep sliding while $j > 0$ (so $j - 1$ exists) and $a[j - 1] > a[j]$. Stop on ties so equal items keep their order.',
          code: [
            'procedure insert(a, n)',
            '  insert(a, n - 1)',
            '  j = n - 1',
            '  while j > 0 and a[j - 1] > a[j]',
            '    swap a[j - 1] and a[j]',
            '    j = j - 1'
          ],
          added: [3]
        },
        {
          label: '6. The edges (base case, start, stop)',
          question: 'When does recursion bottom out?',
          answer: 'When $n \\le 1$, a prefix of $0$ or $1$ item is already sorted, so return immediately.',
          code: [
            'procedure insert(a, n)',
            '  if n <= 1: return',
            '  insert(a, n - 1)',
            '  j = n - 1',
            '  while j > 0 and a[j - 1] > a[j]',
            '    swap a[j - 1] and a[j]',
            '    j = j - 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const total = arr.length;
        const steps = [];
        const stack = [];
        let sortedPrefix = 0;

        const prefixList = () => {
          const out = [];
          for (let k = 0; k < sortedPrefix; k++) out.push(k);
          return out;
        };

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
            sorted: prefixList(),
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
          sortedPrefix = total;
          pushStep({
            say: total === 0 ? 'List is empty, so it is already sorted.' : 'Only one item, so it is already sorted.',
            vars: { n: total },
            pseudoLine: 1,
            cppLine: 5,
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const insert = (n) => {
          stack.push(`insert(${n})`);
          const i = n - 1;

          if (n <= 1) {
            sortedPrefix = 1;
            pushStep({
              say: `Base case: prefix [0..0] (${arr[0].val}) has 1 item, so it is sorted.`,
              vars: { n, i: 0 },
              pseudoLine: 1,
              cppLine: 5,
              active: [0],
              range: [0, 0]
            });
            stack.pop();
            return;
          }

          pushStep({
            say: `To sort prefix [0..${i}], first recurse on insert(${n - 1}).`,
            vars: { n, i },
            pseudoLine: 2,
            cppLine: 6,
            range: [0, i]
          });

          insert(n - 1);

          let j = i;
          pushStep({
            say: `Prefix [0..${i - 1}] is sorted. Lift a[${j}] = ${arr[j].val} to slide it into place.`,
            vars: { n, i, j },
            pseudoLine: 3,
            cppLine: 7,
            active: [j],
            lifted: [j],
            range: [0, i]
          });

          while (j > 0) {
            pushStep({
              say: `Compare left neighbour a[${j - 1}] = ${arr[j - 1].val} with lifted a[${j}] = ${arr[j].val}.`,
              vars: { n, i, j },
              pseudoLine: 4,
              cppLine: 8,
              compare: [j - 1, j],
              lifted: [j],
              range: [0, i]
            });

            if (arr[j - 1].val > arr[j].val) {
              const temp = arr[j - 1];
              arr[j - 1] = arr[j];
              arr[j] = temp;

              pushStep({
                say: `${arr[j].val} > ${arr[j - 1].val}, so slide ${arr[j - 1].val} one step left to index ${j - 1}.`,
                vars: { n, i, j: j - 1 },
                pseudoLine: 5,
                cppLine: 9,
                swapping: [j - 1, j],
                lifted: [j - 1],
                range: [0, i]
              });
              j--;
            } else {
              pushStep({
                say: `${arr[j - 1].val} <= ${arr[j].val}, so ${arr[j].val} stops at index ${j}.`,
                vars: { n, i, j },
                pseudoLine: 4,
                cppLine: 8,
                active: [j],
                range: [0, i]
              });
              break;
            }
          }

          sortedPrefix = n;
          pushStep({
            say: `Prefix [0..${i}] is now sorted.`,
            vars: { n, i, j },
            pseudoLine: 0,
            cppLine: 12,
            active: [j],
            range: [0, i]
          });

          stack.pop();
        };

        insert(total);

        sortedPrefix = total;
        pushStep({
          say: 'All items have been inserted into place. The entire list is sorted!',
          vars: { n: total },
          pseudoLine: 0,
          cppLine: 15,
          range: [0, total - 1],
          callStack: [],
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Checking $a[j - 1] > a[j]$ before checking $j > 0$ reads index $-1$ out of bounds when the item reaches the front.',
    'Putting the recursive call insert($a, n - 1$) after the while-loop inserts into an unsorted prefix and leaves the array broken.',
    'Using $\\ge$ instead of $>$ slides past equal numbers and breaks stability.',
    'Like Recursive Bubble Sort, recursion adds $O(n)$ stack frames, so very large arrays can hit a stack limit.'
  ],
  cost: {
    time: '$O(n^2)$ worst/avg, $O(n)$ best',
    timeExplain: 'In the worst case (reverse order), each item slides all the way to the front; on an already-sorted list, each call does $1$ comparison.',
    space: '$O(n)$',
    spaceExplain: 'Swaps happen in place, but $n$ recursive calls stay on the call stack until the base case returns.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/recursive-insertion-sort',
    blog: null
  }
};
