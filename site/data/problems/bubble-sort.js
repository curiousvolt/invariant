import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'bubble-sort',
  topic: 'sorting',
  title: 'Bubble Sort',
  summary: 'Walk through the list swapping any out-of-order neighbors so the largest remaining item bubbles to the right end.',
  defaultNumbers: [18, 7, 25, 7, 12, 4],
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
    // Shows: a local window around just two neighbours swapping, then sliding one step right
    why:
      box(16, 48, 30, 34) +
      box(54, 48, 30, 34, 'clay') +
      box(92, 48, 30, 34, 'sage') +
      box(130, 48, 30, 34) +
      box(168, 48, 30, 34) +
      L('M48 38H128V90H48Z', 'stroke-dasharray="4 3"') +
      L('M69 44Q88 24 107 44') +
      L('M107 86Q88 104 69 86') +
      L('M132 65H160') +
      L('M154 60L160 65L154 70') +
      travel('M69 44Q88 24 107 44', 'clay') +
      label(88, 20, 'fix 2 neighbours') +
      label(110, 118, 'slide right'),
    // Shows: a parallel sorting network with horizontal wires and simultaneous pair comparators
    story:
      L('M20 24H200M20 52H200M20 80H200M20 108H200') +
      L('M62 24V52M62 80V108') +
      dot(62, 24, 'sage') + dot(62, 52, 'sage') +
      dot(62, 80, 'clay') + dot(62, 108, 'clay') +
      L('M112 52V80') +
      dot(112, 52, 'blue') + dot(112, 80, 'blue') +
      L('M162 24V52M162 80V108') +
      dot(162, 24, 'sage') + dot(162, 52, 'sage') +
      dot(162, 80, 'clay') + dot(162, 108, 'clay') +
      travel('M20 24H200', 'sage', '3.2s') +
      travel('M20 80H200', 'clay', '3.2s') +
      label(110, 124, 'parallel pairs'),
    // Shows: an already-sorted staircase of bars with a scanner sweeping pairs toward a ? checks gate
    guess:
      bars([18, 28, 38, 48, 58, 68], ['sage', 'sage', 'sage', 'sage', 'sage', 'sage'], { x0: 18, baseY: 96, w: 18, gap: 6 }) +
      L('M27 72L51 62L75 52L99 42L123 32L147 22', 'stroke-dasharray="3 3"') +
      travel('M27 72L147 22', 'blue', '3.4s') +
      box(160, 44, 48, 30, 'sand') +
      label(184, 63, '? checks') +
      label(84, 116, 'already sorted')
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
    hook: 'Bubble sort turns sorting into one tiny local rule: fix two neighbors that are out of order, and repeat.',
    uses: [
      {
        title: 'Spot an already sorted list fast',
        detail: 'With the early-exit flag, a single pass with zero swaps proves the whole array is already in order.'
      },
      {
        title: 'Understand stable neighbor swaps',
        detail: 'Because equal neighbors are never swapped, items with the same value keep their original left-to-right order.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Bubble Sort is famous partly as a cautionary tale: Donald Knuth wrote that it "seems to have nothing to recommend it, except a catchy name and the fact that it leads to some interesting theoretical problems." Yet its local rule — fixing neighbouring inversions — shows up in sorting networks and parallel hardware, where independent pairs can be compared and swapped at the same time.'
  },
  guessFirst: {
    question: 'Suppose you hand an already-sorted list of $1{,}000$ numbers to Early-Exit Bubble Sort. How many comparisons does it make before stopping?',
    choices: [
      '$0$ comparisons',
      '$999$ comparisons',
      '$499{,}500$ comparisons'
    ],
    correctIndex: 1,
    explanation: 'It still has to check every neighbouring pair once to be sure nothing is out of order — that is $n - 1 = 999$ comparisons. Seeing zero swaps, it breaks out immediately instead of doing all $499{,}500$ comparisons that Plain Bubble Sort does.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'plain',
      name: 'Plain',
      wasteful: null,
      idea: 'On each pass, compare every pair of neighbors from left to right up to the unsorted boundary. The biggest unsorted item reaches the right end.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for end from n - 1 down to 1:',
        '  for j from 0 to end - 1:',
        '    if a[j] > a[j + 1]:',
        '      swap a[j] and a[j + 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int end = n - 1; end >= 1; --end) {',
        '        for (int j = 0; j < end; ++j) {',
        '            if (a[j] > a[j + 1]) {',
        '                swap(a[j], a[j + 1]);',
        '            }',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does bubble sort do in one simple sentence?',
          answer: 'Sweep left to right and swap any two neighbors that are in the wrong order.',
          code: [
            'sweep across the list and swap neighbors that are out of order'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Why do we need more than one sweep?',
          answer: 'One sweep only guarantees the largest unsorted item lands at the right end, so we shrink the end boundary and repeat.',
          code: [
            'for each shrinking right boundary end:',
            '  sweep neighbors from left up to end'
          ],
          added: [0, 1]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'What happens during one sweep?',
          answer: 'An inner loop moves $j$ from left to right, looking at the pair $a[j]$ and $a[j + 1]$.',
          code: [
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What values do we need to track the shrinking boundary?',
          answer: 'Store $n$ for the array length, $\\text{end}$ for the last unsorted index, and $j$ for the current neighbor pair.',
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'When should we swap $a[j]$ and $a[j + 1]$?',
          answer: 'Swap only when $a[j] > a[j + 1]$. Using strict $>$ keeps equal values in their original order.',
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]'
          ],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'Where do $\\text{end}$ and $j$ stop so $a[j + 1]$ never goes past the array?',
          answer: '$\\text{end}$ runs from $n - 1$ down to $1$, and $j$ runs from $0$ to $\\text{end} - 1$ so $j + 1$ reaches $\\text{end}$ at most.',
          code: [
            'n = length of a',
            'for end from n - 1 down to 1:',
            '  for j from 0 to end - 1:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]'
          ],
          added: [1, 2]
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
          say: `Start with ${n} numbers. Each pass bubbles the largest unsorted item to the right.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {}
        });

        for (let end = n - 1; end >= 1; end--) {
          steps.push({
            items: snap(),
            say: `Start pass with right boundary end = ${end}.`,
            vars: { n, end },
            pseudoLine: 1,
            cppLine: 6,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });

          for (let j = 0; j < end; j++) {
            const needSwap = arr[j].val > arr[j + 1].val;

            steps.push({
              items: snap(),
              say: needSwap
                ? `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}). Left is bigger, so swap them.`
                : `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}). Already in order.`,
              vars: { n, end, j },
              pseudoLine: 3,
              cppLine: 8,
              active: [],
              compare: [j, j + 1],
              swapping: [],
              sorted: [...sorted],
              special: {}
            });

            if (needSwap) {
              const tmp = arr[j];
              arr[j] = arr[j + 1];
              arr[j + 1] = tmp;

              steps.push({
                items: snap(),
                say: `Swapped indices ${j} and ${j + 1}.`,
                vars: { n, end, j },
                pseudoLine: 4,
                cppLine: 9,
                active: [],
                compare: [],
                swapping: [j, j + 1],
                sorted: [...sorted],
                special: {}
              });
            }
          }

          sorted.push(end);
          steps.push({
            items: snap(),
            say: `End of pass. Value ${arr[end].val} is now locked in at index ${end}.`,
            vars: { n, end },
            pseudoLine: 1,
            cppLine: 6,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });
        }

        if (n > 0) {
          sorted.push(0);
        }

        steps.push({
          items: snap(),
          say: 'All passes finished. The array is sorted.',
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
    },
    {
      id: 'early-exit',
      name: 'Early exit',
      wasteful: 'Plain bubble sort keeps scanning every pass even if the list is already sorted.',
      idea: 'Keep a boolean flag swapped during each pass. If a full pass finishes with zero swaps, no pair is out of order, so stop right away.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of a',
        'for end from n - 1 down to 1:',
        '  swapped = false',
        '  for j from 0 to end - 1:',
        '    if a[j] > a[j + 1]:',
        '      swap a[j] and a[j + 1]',
        '      swapped = true',
        '  if not swapped:',
        '    break'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void sortArray(vector<int>& a) {',
        '    int n = static_cast<int>(a.size());',
        '    for (int end = n - 1; end >= 1; --end) {',
        '        bool swapped = false;',
        '        for (int j = 0; j < end; ++j) {',
        '            if (a[j] > a[j + 1]) {',
        '                swap(a[j], a[j + 1]);',
        '                swapped = true;',
        '            }',
        '        }',
        '        if (!swapped) {',
        '            break;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do we stop bubble sort as soon as the list is already sorted?',
          answer: 'Run the same neighbor sweeps, but stop early if a full sweep makes no swaps.',
          code: [
            'sweep and swap out-of-order neighbors; stop if a sweep makes no swaps'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'What repeats until we finish or exit early?',
          answer: 'Each pass shrinks the unsorted right boundary end by one.',
          code: [
            'for each shrinking right boundary end:',
            '  sweep neighbors from left up to end',
            '  stop early if nothing moved'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What repeats inside (inner loop)',
          question: 'What does the inner loop check on each pass?',
          answer: 'It steps $j$ across every neighbor pair up to $\\text{end} - 1$.',
          code: [
            'for each shrinking right boundary end:',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed',
            '  stop early if nothing moved'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do we remember whether any swap happened during this pass?',
          answer: 'Reset a boolean swapped = false before each pass, and set swapped = true whenever we swap.',
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  swapped = false',
            '  for each neighbor pair starting at j:',
            '    fix a[j] and a[j + 1] if needed and mark swapped = true',
            '  stop early if swapped is still false'
          ],
          added: [0, 2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What are the two conditions we check?',
          answer: 'Inside the pass, check a[j] > a[j + 1] to swap. After the pass, check if not swapped to break.',
          code: [
            'n = length of a',
            'for each shrinking right boundary end:',
            '  swapped = false',
            '  for each neighbor pair starting at j:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  if not swapped:',
            '    break'
          ],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, off by one)',
          question: 'What are the exact loop bounds for $\\text{end}$ and $j$?',
          answer: '$\\text{end}$ goes from $n - 1$ down to $1$, and $j$ goes from $0$ to $\\text{end} - 1$ so $a[j + 1]$ stays inside the array.',
          code: [
            'n = length of a',
            'for end from n - 1 down to 1:',
            '  swapped = false',
            '  for j from 0 to end - 1:',
            '    if a[j] > a[j + 1]:',
            '      swap a[j] and a[j + 1]',
            '      swapped = true',
            '  if not swapped:',
            '    break'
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
          say: `Start with ${n} numbers. We will track swapped so we can stop as soon as the list is sorted.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...sorted],
          special: {}
        });

        let exitedEarly = false;

        for (let end = n - 1; end >= 1; end--) {
          let swapped = false;

          steps.push({
            items: snap(),
            say: `Start pass with end = ${end} and reset swapped = false.`,
            vars: { n, end, swapped },
            pseudoLine: 2,
            cppLine: 7,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });

          for (let j = 0; j < end; j++) {
            const needSwap = arr[j].val > arr[j + 1].val;

            steps.push({
              items: snap(),
              say: needSwap
                ? `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}). Left is bigger, so swap them.`
                : `Compare a[${j}] (${arr[j].val}) and a[${j + 1}] (${arr[j + 1].val}). Already in order.`,
              vars: { n, end, j, swapped },
              pseudoLine: 4,
              cppLine: 9,
              active: [],
              compare: [j, j + 1],
              swapping: [],
              sorted: [...sorted],
              special: {}
            });

            if (needSwap) {
              const tmp = arr[j];
              arr[j] = arr[j + 1];
              arr[j + 1] = tmp;
              swapped = true;

              steps.push({
                items: snap(),
                say: `Swapped indices ${j} and ${j + 1}, and set swapped = true.`,
                vars: { n, end, j, swapped },
                pseudoLine: 5,
                cppLine: 10,
                active: [],
                compare: [],
                swapping: [j, j + 1],
                sorted: [...sorted],
                special: {}
              });
            }
          }

          if (!swapped) {
            exitedEarly = true;
            const allSorted = Array.from({ length: n }, (_, idx) => idx);
            steps.push({
              items: snap(),
              say: 'No swaps happened in this pass! The whole array is already sorted, so break early.',
              vars: { n, end, swapped },
              pseudoLine: 8,
              cppLine: 15,
              active: [],
              compare: [],
              swapping: [],
              sorted: allSorted,
              special: {}
            });
            break;
          }

          sorted.push(end);
          steps.push({
            items: snap(),
            say: `End of pass. Value ${arr[end].val} is locked in at index ${end}.`,
            vars: { n, end, swapped },
            pseudoLine: 7,
            cppLine: 14,
            active: [end],
            compare: [],
            swapping: [],
            sorted: [...sorted],
            special: {}
          });
        }

        if (!exitedEarly) {
          const allSorted = Array.from({ length: n }, (_, idx) => idx);
          steps.push({
            items: snap(),
            say: 'All passes finished. The array is sorted.',
            vars: { n },
            pseudoLine: 1,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: allSorted,
            special: {}
          });
        }

        if (steps.length > 0) {
          steps[steps.length - 1].result = arr.map((it) => it.val);
        }

        return steps;
      }
    }
  ],
  slips: [
    'Letting $j$ reach $\\text{end}$ instead of $\\text{end} - 1$. Then $a[j + 1]$ reads one slot past the unsorted boundary (or past the whole array).',
    'Forgetting to reset swapped = false at the start of every pass. If you set it once outside the loop, early exit will never trigger after the first swap.',
    'Using $\\ge$ instead of $>$ when comparing neighbors. That swaps equal values needlessly and breaks stability.'
  ],
  cost: {
    time: '$O(n^2)$ worst, $O(n)$ best with early exit',
    timeExplain: 'Reverse-sorted input needs all $\\frac{n(n - 1)}{2}$ comparisons. With early exit, an already sorted input stops after one pass of $n - 1$ comparisons.',
    space: '$O(1)$',
    spaceExplain: 'Only a few loop indices and one boolean flag are used; swaps happen in place.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bubble-sort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/bubble-sort-algorithm'
  }
};
