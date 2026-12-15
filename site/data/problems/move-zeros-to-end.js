import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'move-zeros-to-end',
  topic: 'arrays',
  title: 'Move Zeros to End',
  summary: 'Push every 0 to the back of the array in place while keeping all non-zero elements in their original relative order.',
  defaultNumbers: [0, 1, 0, 3, 12, 0, 5],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    return Array.from({ length: n }, () =>
      Math.random() < 0.36 ? 0 : 1 + Math.floor(Math.random() * 25)
    );
  },
  expected(input) {
    return [...input.filter((x) => x !== 0), ...input.filter((x) => x === 0)];
  },
  art: {
    // Shows: scattered sage non-zero blocks sliding left into a contiguous prefix while zeros collect on the right
    why:
      box(16, 48, 26, 30, 'sage') +
      box(46, 48, 26, 30, 'sage') +
      box(76, 48, 26, 30, 'sage') +
      box(106, 48, 26, 30, 'sage') +
      box(142, 48, 26, 30, 'clay') +
      box(172, 48, 26, 30, 'clay') +
      L('M137 36V90', 'stroke-dasharray="4 3"') +
      label(74, 28, 'keep order') +
      label(170, 28, 'zeros'),
    // Shows: a write pointer j and read pointer i scanning left to right, compacting live items
    story:
      box(20, 48, 30, 30, 'sage') +
      box(56, 48, 30, 30, 'sage') +
      box(92, 48, 30, 30, 'clay') +
      box(128, 48, 30, 30, 'sage') +
      box(164, 48, 30, 30, 'clay') +
      L('M143 42Q125 22 107 42') +
      travel('M143 42Q125 22 107 42', 'sage', '2.8s') +
      label(107, 96, 'j') +
      label(143, 96, 'i') +
      label(110, 116, 'in-place compaction'),
    // Shows: two opposite-end pointers swapping 0 at left with 3 at right, with a ? order warning
    guess:
      box(18, 48, 28, 28, 'clay') +
      box(52, 48, 28, 28, 'sand') +
      box(86, 48, 28, 28, 'sand') +
      box(120, 48, 28, 28, 'clay') +
      box(154, 48, 28, 28, 'sage') +
      L('M32 42Q98 14 168 42') +
      L('M168 82Q98 108 32 82') +
      label(32, 66, '0') +
      label(168, 66, '3') +
      label(110, 118, 'opposite pointers -> ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> res;',
    '    for (int x : a) if (x != 0) res.push_back(x);',
    '    while (res.size() < a.size()) res.push_back(0);',
    '    return res;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {0}, {5}, {0, 0, 0}, {1, 2, 3}, {0, 1, 0, 3, 12, 0, 5}};',
    '  for (auto a : fixed) {',
    '    auto want = ref(a);',
    '    moveZeroes(a);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = (rand() % 3 == 0) ? 0 : (rand() % 30 - 15);',
    '    auto want = ref(a);',
    '    moveZeroes(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sliding active items to the front without scrambling their order is the core move of in-place filtering.',
    uses: [
      {
        title: 'Memory and particle compaction',
        detail: 'Game engines and garbage collectors compact live objects into a contiguous block while keeping their relative order.'
      },
      {
        title: 'Cleaning sparse records',
        detail: 'Removing blank or zeroed entries from a fixed-size buffer without allocating a fresh array.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Moving zeros to the back while preserving order is a special case of **stable partitioning** (`std::stable_partition` in C++). Because non-zeros only ever swap forward into the earliest available `0` slot, two non-zeros never cross over each other — a property that also makes stream compaction essential in GPU rendering pipelines.'
  },
  guessFirst: {
    question: 'Suppose you try to move zeros to the end of `[0, 1, 2, 0, 3]` by putting one pointer at the start and one at the **end**, swapping `0`s on the left with non-zeros on the right. What happens?',
    choices: [
      'It moves all `0`s to the end and preserves `[1, 2, 3]`',
      'It moves all `0`s to the end, but scrambles `[1, 2, 3]` into `[3, 1, 2]`',
      'It leaves a `0` stuck in the middle'
    ],
    correctIndex: 1,
    explanation: 'Swapping the `0` at index `0` with the `3` at index `4` jumps `3` ahead of `1` and `2`, giving `[3, 1, 2, 0, 0]`. To preserve relative order, both pointers must move left to right.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'temp-array',
      name: 'Temp array',
      wasteful: null,
      idea: 'Copy all non-zero elements into a temporary list, write them back to the front of `nums`, and fill the rest with `0`s.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'temp = empty list',
        'for each x in nums:',
        '  if x != 0: append x to temp',
        'for i from 0 to length(temp) - 1:',
        '  nums[i] = temp[i]',
        'for i from length(temp) to n - 1:',
        '  nums[i] = 0'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void moveZeroes(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> temp;',
        '    for (int x : nums) {',
        '        if (x != 0) temp.push_back(x);',
        '    }',
        '    int k = static_cast<int>(temp.size());',
        '    for (int i = 0; i < k; ++i) {',
        '        nums[i] = temp[i];',
        '    }',
        '    for (int i = k; i < n; ++i) {',
        '        nums[i] = 0;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the simplest way to separate non-zeros from zeros using extra space?',
          answer: 'Collect all non-zeros in order in a separate list, copy them back to the front, and pad the tail with zeros.',
          code: [
            'collect non-zeros into temp, write temp to front, fill rest with 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (three loops)',
          question: 'How many loops do we need for collecting, copying back, and padding?',
          answer: 'Three simple loops: one to gather non-zeros, one to write them back to the front, and one to fill the remaining slots with `0`.',
          code: [
            'for each x in nums:',
            '  keep x if non-zero',
            'for each index i in the front part:',
            '  write saved item into nums[i]',
            'for each index i in the tail:',
            '  write 0 into nums[i]'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What exact assignment happens inside the second and third loops?',
          answer: 'The second loop copies `nums[i] = temp[i]`, and the third loop sets `nums[i] = 0`.',
          code: [
            'for each x in nums:',
            '  keep x if non-zero',
            'for each index i in the front part:',
            '  nums[i] = temp[i]',
            'for each index i in the tail:',
            '  nums[i] = 0'
          ],
          added: [3, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What container do we create before the first loop?',
          answer: 'Start with `temp = empty list` so we can append non-zero values in their original order.',
          code: [
            'temp = empty list',
            'for each x in nums:',
            '  keep x if non-zero',
            'for each index i in the front part:',
            '  nums[i] = temp[i]',
            'for each index i in the tail:',
            '  nums[i] = 0'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which elements go into `temp` during the first loop?',
          answer: 'Only elements with `x != 0`: whenever `x != 0`, append `x` to `temp`.',
          code: [
            'temp = empty list',
            'for each x in nums:',
            '  if x != 0: append x to temp',
            'for each index i in the front part:',
            '  nums[i] = temp[i]',
            'for each index i in the tail:',
            '  nums[i] = 0'
          ],
          added: [2]
        },
        {
          label: '6. The edges (bounds & all-zero / no-zero)',
          question: 'Where does the front part end and the tail begin, and what if all items are `0` or none are `0`?',
          answer: 'Copy `temp` for `i` from `0` to `length(temp) - 1`, then fill `0`s from `length(temp)` to `n - 1`. If `temp` is empty or full, the unused loop runs zero times.',
          code: [
            'temp = empty list',
            'for each x in nums:',
            '  if x != 0: append x to temp',
            'for i from 0 to length(temp) - 1:',
            '  nums[i] = temp[i]',
            'for i from length(temp) to n - 1:',
            '  nums[i] = 0'
          ],
          added: [3, 5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        const nonZeros = [];
        const zeros = [];
        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. First collect non-zero items into temp.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          if (arr[i].val !== 0) {
            nonZeros.push(arr[i]);
            steps.push({
              items: snap(),
              say: `nums[${i}] (${arr[i].val}) != 0: append to temp.`,
              vars: { n, i, tempLen: nonZeros.length },
              pseudoLine: 2,
              cppLine: 7,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: { [i]: 'keep' },
              pointers: { i }
            });
          } else {
            zeros.push(arr[i]);
          }
        }

        for (let i = 0; i < nonZeros.length; i++) {
          arr[i] = { id: arr[i].id, val: nonZeros[i].val };
          steps.push({
            items: snap(),
            say: `Write temp[${i}] (${arr[i].val}) into nums[${i}].`,
            vars: { n, i },
            pseudoLine: 4,
            cppLine: 11,
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            special: {}
          });
        }

        for (let i = nonZeros.length; i < n; i++) {
          arr[i] = { id: arr[i].id, val: 0 };
          steps.push({
            items: snap(),
            say: `Fill tail slot nums[${i}] with 0.`,
            vars: { n, i },
            pseudoLine: 6,
            cppLine: 14,
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            special: { [i]: 'zero' }
          });
        }

        steps.push({
          items: snap(),
          say: 'All zeros moved to the end.',
          vars: { n },
          pseudoLine: 6,
          cppLine: 15,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'two-pointers',
      name: 'Two pointers',
      wasteful: 'The temp array approach allocates $O(n)$ extra memory to copy non-zero elements.',
      idea: 'Maintain a write pointer `j` for the next non-zero slot. Scan `i` from left to right; whenever `nums[i] != 0`, swap `nums[i]` with `nums[j]` and advance `j`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'j = 0',
        'for i from 0 to n - 1:',
        '  if nums[i] != 0:',
        '    swap nums[i] and nums[j]',
        '    j = j + 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
        'using namespace std;',
        '',
        'void moveZeroes(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int j = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (nums[i] != 0) {',
        '            swap(nums[i], nums[j]);',
        '            ++j;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we compact non-zeros to the front without a second array?',
          answer: 'Keep a write pointer `j` at the next open front slot, and swap every non-zero element we find into `j`.',
          code: [
            'keep a write pointer j; swap each non-zero item into j and advance j'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which pointer walks through every element of `nums`?',
          answer: 'A read pointer `i` scans every slot from left to right.',
          code: [
            'for each index i in nums:',
            '  handle nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `i` finds a non-zero value, what two things must happen?',
          answer: 'Swap `nums[i]` into slot `j`, then move `j` one step right so the next non-zero lands after it.',
          code: [
            'for each index i in nums:',
            '  if nums[i] is non-zero: swap nums[i] with nums[j] and move j right'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where does write pointer `j` start, and what does it represent?',
          answer: 'Start `j = 0`. Everything before `j` is already non-zero in its original order; everything from `j` to `i - 1` is `0`.',
          code: [
            'j = 0',
            'for each index i in nums:',
            '  if nums[i] is non-zero: swap nums[i] with nums[j] and move j right'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'What happens when `nums[i]` is `0` versus non-zero?',
          answer: 'When `nums[i] == 0`, do nothing so `j` stays parked on the first `0`. Only when `nums[i] != 0` do we swap `nums[i]` and `nums[j]` and set `j = j + 1`.',
          code: [
            'j = 0',
            'for each index i in nums:',
            '  if nums[i] != 0:',
            '    swap nums[i] and nums[j]',
            '    j = j + 1'
          ],
          added: [2, 3, 4]
        },
        {
          label: '6. The edges (bounds & empty or no-zero input)',
          question: 'Where does `i` start and stop, and what if `nums` is empty or starts with non-zeros?',
          answer: 'Run `i` from `0` to `n - 1`. On an empty array the loop does nothing; on leading non-zeros `i == j`, so swapping a slot with itself is harmless and both pointers advance.',
          code: [
            'j = 0',
            'for i from 0 to n - 1:',
            '  if nums[i] != 0:',
            '    swap nums[i] and nums[j]',
            '    j = j + 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let j = 0;
        steps.push({
          items: snap(),
          say: 'Start with write pointer j = 0.',
          vars: { n, j },
          pseudoLine: 0,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: n > 0 ? { j: 0 } : {}
        });

        for (let i = 0; i < n; i++) {
          const nz = arr[i].val !== 0;
          steps.push({
            items: snap(),
            say: nz
              ? `nums[${i}] (${arr[i].val}) != 0. ${i !== j ? `Swap with nums[${j}] (${arr[j].val}) and advance j.` : 'Already at j, advance j.'}`
              : `nums[${i}] is 0. Leave j at ${j} and move i forward.`,
            vars: { n, i, j },
            pseudoLine: 2,
            cppLine: 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { j, i }
          });

          if (nz) {
            if (i !== j) {
              const tmp = arr[i];
              arr[i] = arr[j];
              arr[j] = tmp;
              steps.push({
                items: snap(),
                say: `Swapped indices ${i} and ${j}.`,
                vars: { n, i, j },
                pseudoLine: 3,
                cppLine: 9,
                active: [],
                compare: [],
                swapping: [i, j],
                sorted: [],
                special: {},
                pointers: { j, i }
              });
            }
            j++;
          }
        }

        steps.push({
          items: snap(),
          say: `Done! All ${j} non-zero items sit at the front in order, with ${n - j} zero(s) at the end.`,
          vars: { n, j },
          pseudoLine: 1,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using opposite-end pointers (`left = 0`, `right = n - 1`), which breaks the relative order of non-zero elements.',
    'Advancing `j` even when `nums[i] == 0`, which leaves zeros behind in the front prefix.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Pointer `i` visits each element once, and each non-zero triggers at most one swap.',
    space: '$O(1)$',
    spaceExplain: 'All swaps happen in place using only `i` and `j`.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/move-zeros-to-end',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/move-zeros-to-the-end-of-an-array'
  }
};
