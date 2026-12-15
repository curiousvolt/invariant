import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'left-rotate-array-by-one',
  topic: 'arrays',
  title: 'Left Rotate Array by One',
  summary: 'Shift every element one index to the left in place and wrap the first element into the last slot.',
  defaultNumbers: [10, 20, 30, 40, 50],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 48));
  },
  expected(input) {
    if (input.length <= 1) return [...input];
    return [...input.slice(1), input[0]];
  },
  art: {
    // Shows: 5 boxes shifting one step left while the first box arcs over to the rightmost slot
    why:
      box(16, 52, 32, 32, 'clay') +
      box(54, 52, 32, 32) +
      box(92, 52, 32, 32) +
      box(130, 52, 32, 32) +
      box(168, 52, 32, 32) +
      L('M70 46H54M108 46H92M146 46H130M184 46H168') +
      L('M32 48Q108 12 184 48', 'stroke-dasharray="4 3"') +
      travel('M32 48Q108 12 184 48', 'clay', '3.0s') +
      label(108, 108, 'shift left, wrap first to end'),
    // Shows: a circular ring of bits/slots rotating one step counter-clockwise
    story:
      L('M110 24A38 38 0 1 1 109.9 24') +
      dot(110, 24, 'sage') +
      dot(148, 62, 'blue') +
      dot(110, 100, 'blue') +
      dot(72, 62, 'clay') +
      travel('M110 24A38 38 0 1 1 109.9 24', 'sage', '4.0s') +
      label(110, 122, 'circular shift'),
    // Shows: 5 slots with backward arrows copying from right to left and a ? result
    guess:
      box(16, 50, 32, 30, 'sand') +
      box(54, 50, 32, 30, 'sand') +
      box(92, 50, 32, 30, 'sand') +
      box(130, 50, 32, 30, 'sand') +
      box(168, 50, 32, 30, 'clay') +
      L('M168 38H146M130 38H108M92 38H70M54 38H32') +
      L('M152 34L146 38L152 42') +
      label(184, 69, '50') +
      label(110, 106, 'reverse loop: i = 3 down to 0 -> ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a) {',
    '    if (a.size() <= 1) return a;',
    '    int f = a[0];',
    '    for (size_t i = 1; i < a.size(); ++i) a[i - 1] = a[i];',
    '    a.back() = f;',
    '    return a;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {9}, {1, 2}, {10, 20, 30, 40, 50}, {5, 5, 5}};',
    '  for (auto a : fixed) {',
    '    auto want = ref(a);',
    '    rotateArrayByOne(a);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 100 - 20;',
    '    auto want = ref(a);',
    '    rotateArrayByOne(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Moving every item one step left while wrapping the front to the back is the simplest circular-queue step.',
    uses: [
      {
        title: 'Round-robin turn order',
        detail: 'Schedulers and multiplayer turn lists move the active participant from the front of the queue to the back after each turn.'
      },
      {
        title: 'Fixed-size sliding buffers',
        detail: 'Small sensor histories shift older samples left by one slot whenever a new reading arrives.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'At the hardware level, many CPUs include a dedicated bit-rotate instruction (such as `ROL` on x86) that feeds the leftmost bit straight back into the rightmost bit. In higher-level software, `std::rotate` in the C++ Standard Library generalizes this exact wrap-around shift and is one of the core building blocks of in-place algorithms.'
  },
  guessFirst: {
    question: 'Suppose you try to shift `[10, 20, 30, 40, 50]` left by running `nums[i] = nums[i + 1]` in **reverse** order (`i = 3` down to `0`). What does the array turn into?',
    choices: [
      '`[20, 30, 40, 50, 50]`',
      '`[50, 50, 50, 50, 50]`',
      '`[10, 10, 10, 10, 10]`'
    ],
    correctIndex: 1,
    explanation: 'Going right-to-left copies `50` into index `3`, then copies that `50` into index `2`, then `1`, then `0` — cascading `50` across the entire array! Reading left-to-right ensures each slot is copied before it is overwritten.'
  },
  onlyOneNote: 'Saving `nums[0]` in one variable and shifting left-to-right already achieves the optimal $O(n)$ time and $O(1)$ extra space.',
  approaches: [
    {
      id: 'shift',
      name: 'Save & shift',
      wasteful: null,
      idea: 'Save `nums[0]` in `first`, copy each `nums[i]` into `nums[i - 1]` from left to right, and place `first` at `nums[n - 1]`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'first = nums[0]',
        'for i from 1 to n - 1:',
        '  nums[i - 1] = nums[i]',
        'nums[n - 1] = first'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotateArrayByOne(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    int first = nums[0];',
        '    for (int i = 1; i < n; ++i) {',
        '        nums[i - 1] = nums[i];',
        '    }',
        '    nums[n - 1] = first;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What needs to happen to every element in a left rotation by one?',
          answer: 'Save the first element, shift every other element one slot to the left, and place the saved element at the back.',
          code: [
            'save the first element, shift everything left by one, put the saved element at the end'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which part of the rotation repeats across the array?',
          answer: 'Moving each element after index $0$ one step to the left.',
          code: [
            'save the first element',
            'for each remaining index i:',
            '  move nums[i] one slot left',
            'put the saved element at the end'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When index $i$ moves one slot left, which slot does it land in?',
          answer: 'Copy `nums[i]` into `nums[i - 1]`.',
          code: [
            'save the first element',
            'for each remaining index i:',
            '  nums[i - 1] = nums[i]',
            'put the saved element at the end'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must we store `nums[0]` in a variable before the loop starts?',
          answer: 'The very first copy writes `nums[1]` into `nums[0]`, so saving `first = nums[0]` (and length `n`) keeps the original front value safe for `nums[n - 1]`.',
          code: [
            'n = length of nums',
            'first = nums[0]',
            'for each remaining index i:',
            '  nums[i - 1] = nums[i]',
            'nums[n - 1] = first'
          ],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (loop direction)',
          question: 'Why must the loop run left to right (`1` up to `n - 1`) instead of right to left?',
          answer: 'Running left to right reads `nums[i]` before slot `i` gets overwritten on the next step; going right to left would smear `nums[n - 1]` across the whole array.',
          code: [
            'n = length of nums',
            'first = nums[0]',
            'for i from 1 to n - 1:',
            '  nums[i - 1] = nums[i]',
            'nums[n - 1] = first'
          ],
          added: [2]
        },
        {
          label: '6. The edges (empty or single item)',
          question: 'What if the array has $0$ or $1$ elements?',
          answer: 'Rotating $0$ or $1$ items changes nothing, and reading `nums[0]` on an empty array would crash, so return immediately when `n <= 1`.',
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'first = nums[0]',
            'for i from 1 to n - 1:',
            '  nums[i - 1] = nums[i]',
            'nums[n - 1] = first'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Array has at most 1 element, so nothing moves.',
            vars: { n },
            pseudoLine: 1,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const firstItem = arr[0];
        steps.push({
          items: snap(),
          say: `Save first = nums[0] (${firstItem.val}) before index 0 is overwritten.`,
          vars: { n, first: firstItem.val },
          pseudoLine: 2,
          cppLine: 6,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          lifted: [0],
          special: { 0: 'saved' }
        });

        for (let i = 1; i < n; i++) {
          arr[i - 1] = { id: arr[i - 1].id, val: arr[i].val };
          steps.push({
            items: snap(),
            say: `Shift ${arr[i - 1].val} from index ${i} left into index ${i - 1}.`,
            vars: { n, first: firstItem.val, i },
            pseudoLine: 4,
            cppLine: 8,
            active: [i - 1],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            special: {},
            pointers: { i }
          });
        }

        arr[n - 1] = { id: arr[n - 1].id, val: firstItem.val };
        const allSorted = Array.from({ length: n }, (_, k) => k);
        steps.push({
          items: snap(),
          say: `Place saved value ${firstItem.val} into the last slot nums[${n - 1}].`,
          vars: { n, first: firstItem.val },
          pseudoLine: 5,
          cppLine: 10,
          active: [n - 1],
          compare: [],
          swapping: [],
          sorted: allSorted,
          special: { [n - 1]: 'wrapped' },
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Looping from right to left (`i = n - 2` down to `0`), which overwrites the whole array with the last element.',
    'Forgetting to save `nums[0]` before the loop, so the original first element is lost permanently.',
    'Reading `nums[0]` without checking `n <= 1`, which crashes on an empty array.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n - 1$ remaining elements is shifted once.',
    space: '$O(1)$',
    spaceExplain: 'Only one temporary variable `first` is needed.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/left-rotate-array-by-one',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/left-rotate-array-by-one'
  }
};
