import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: "sort-an-array-of-0's-1's-and-2's",
  topic: 'arrays',
  title: "Sort an array of 0's 1's and 2's",
  summary: 'Sort an array containing only `0`, `1`, and `2` in a single in-place pass by partitioning it into three regions.',
  defaultInput: [2, 0, 2, 1, 1, 0],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.12) {
      const v = Math.floor(Math.random() * 3);
      return Array.from({ length: n }, () => v);
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 3));
  },
  expected(nums) {
    return [...nums].sort((a, b) => a - b);
  },
  art: {
    // Shows: four contiguous zones on a bar — 0s (sage), 1s (blue), unknown (sand), 2s (clay) — with low, mid, high markers
    why:
      box(14, 46, 44, 28, 'sage') +
      box(62, 46, 44, 28, 'blue') +
      box(110, 46, 44, 28, 'sand') +
      box(158, 46, 48, 28, 'clay') +
      label(36, 64, '0 0') +
      label(84, 64, '1 1') +
      label(132, 64, '? ?') +
      label(182, 64, '2 2') +
      dot(62, 34, 'sage', 3.5) +
      dot(110, 34, 'blue', 3.5) +
      dot(154, 34, 'clay', 3.5) +
      label(62, 24, 'low') +
      label(110, 24, 'mid') +
      label(154, 24, 'high') +
      label(110, 108, 'shrink the unknown band'),
    // Shows: a 0 flying left to low and a 2 flying right to high in one sweep
    story:
      box(22, 54, 34, 26, 'sage') +
      box(93, 54, 34, 26, 'sand') +
      box(164, 54, 34, 26, 'clay') +
      label(39, 71, '0s') +
      label(110, 71, 'mid') +
      label(181, 71, '2s') +
      L('M102 48Q70 20 39 48') +
      L('M118 48Q150 20 181 48') +
      travel('M102 48Q70 20 39 48', 'sage', '2.6s') +
      travel('M118 48Q150 20 181 48', 'clay', '2.6s') +
      label(110, 108, '0s go left, 2s go right'),
    // Shows: swapping a 2 at mid with an unknown ? at high, asking whether mid should advance
    guess:
      box(26, 48, 38, 28, 'blue') +
      box(78, 48, 38, 28, 'clay') +
      box(154, 48, 38, 28, 'sand') +
      label(45, 66, '1') +
      label(97, 66, '2') +
      label(173, 66, '?') +
      label(97, 36, 'mid') +
      label(173, 36, 'high') +
      L('M97 82Q135 104 173 82', 'stroke-dasharray="3 3"') +
      travel('M173 82Q135 104 97 82', 'clay', '2.6s') +
      label(110, 118, 'after swap: advance mid or stay?')
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {0},',
    '    {1},',
    '    {2},',
    '    {1, 1, 1},',
    '    {2, 0},',
    '    {0, 1, 2},',
    '    {2, 1, 0},',
    '    {2, 0, 2, 1, 1, 0}',
    '  };',
    '  for (auto a : fixed) {',
    '    auto want = a;',
    '    sort(want.begin(), want.end());',
    '    sortZeroOneTwo(a);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 150; ++t) {',
    '    int n = rand() % 30;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 3;',
    '    auto want = a;',
    '    sort(want.begin(), want.end());',
    '    sortZeroOneTwo(a);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Maintaining three clean region boundaries lets you partition an array into low, middle, and high bands in one pass — the same core move behind fast 3-way quicksort.',
    uses: [
      {
        title: '3-way quicksort for duplicate-heavy data',
        detail: 'Partitioning into `< pivot`, `== pivot`, and `> pivot` in one pass keeps quicksort fast even when most keys are equal.'
      },
      {
        title: 'Streaming three-bucket classification',
        detail: 'Separating items into low, medium, and high priority in place without extra buffers uses the exact same three-pointer invariant.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'This three-band partition is often pictured as arranging colored pebbles into three stripes in one pass. Everything hinges on a four-zone loop invariant: indices `0..low - 1` hold `0`s, `low..mid - 1` hold `1`s, `mid..high` are unexplored, and `high + 1..n - 1` hold `2`s. Every iteration shrinks the unexplored band `mid..high` by $1$, so the loop is guaranteed to finish in at most $n$ steps.'
  },
  guessFirst: {
    question: 'In the three-pointer partition, when `nums[mid] == 2`, we swap `nums[mid]` with `nums[high]` and decrement `high`. Why must we **not** increment `mid` in that branch?',
    choices: [
      'Because the value that just arrived from `nums[high]` was unexplored — it might be a `0` or another `2` that still needs to be placed',
      'Because `nums[mid]` is guaranteed to be `1` after the swap',
      'Because incrementing `mid` would skip `nums[low]`'
    ],
    correctIndex: 0,
    explanation: 'Unlike `nums[low]` (which sits inside the already-inspected `1`s region, or equals `mid` itself), `nums[high]` came from the unexplored band. Keeping `mid` fixed lets the next iteration inspect the newcomer.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-overwrite',
      name: 'Count & overwrite',
      wasteful: null,
      idea: 'Pass 1 counts how many `0`s, `1`s, and `2`s appear. Pass 2 overwrites the array with `c0` zeros, then `c1` ones, then `c2` twos.',
      hasCallStack: false,
      pseudo: [
        'c0 = 0, c1 = 0, c2 = 0',
        'for each x in nums:',
        '  if x == 0: c0 = c0 + 1',
        '  else if x == 1: c1 = c1 + 1',
        '  else: c2 = c2 + 1',
        'i = 0',
        'write c0 zeros, then c1 ones, then c2 twos into nums[i++]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void sortZeroOneTwo(vector<int>& nums) {',
        '    int c0 = 0, c1 = 0, c2 = 0;',
        '    for (int x : nums) {',
        '        if (x == 0) ++c0;',
        '        else if (x == 1) ++c1;',
        '        else ++c2;',
        '    }',
        '    int i = 0;',
        '    while (c0-- > 0) nums[i++] = 0;',
        '    while (c1-- > 0) nums[i++] = 1;',
        '    while (c2-- > 0) nums[i++] = 2;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When there are only three possible values (`0`, `1`, `2`), why do we not even need a general $O(n \\log n)$ sort?',
          answer: 'We can just count how many of each value exist, then fill the array with all the `0`s, followed by all the `1`s, followed by all the `2`s.',
          code: [
            'count how many 0s, 1s, and 2s exist, then overwrite the array in order'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (counting pass)',
          question: 'How do we collect the three counts?',
          answer: 'Loop once over every element `x` in `nums` and increment the matching counter.',
          code: [
            'for each x in nums:',
            '  increment counter for x',
            'overwrite nums using the three counts'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does the counting loop decide which counter to increment?',
          answer: 'Use a three-way branch: `0 -> c0`, `1 -> c1`, otherwise `c2`.',
          code: [
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'overwrite nums using the three counts'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What counters and write cursor do we initialize?',
          answer: '`c0 = 0, c1 = 0, c2 = 0` before Pass 1, and a write index `i = 0` before Pass 2.',
          code: [
            'c0 = 0, c1 = 0, c2 = 0',
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'i = 0',
            'overwrite nums using the three counts'
          ],
          added: [0, 5]
        },
        {
          label: '5. The decision (writing back in order)',
          question: 'In what order do we write the values back using cursor `i`?',
          answer: 'Write `0` exactly `c0` times, then `1` exactly `c1` times, then `2` exactly `c2` times, advancing `i` after each write.',
          code: [
            'c0 = 0, c1 = 0, c2 = 0',
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'i = 0',
            'write c0 zeros, then c1 ones, then c2 twos into nums[i++]'
          ],
          added: [6]
        },
        {
          label: '6. The edges (empty or missing colors)',
          question: 'What if the array is empty or contains no `1`s at all?',
          answer: 'If `c1 == 0`, the `1`s loop runs zero times; if `nums` is empty, all counters stay `0` and nothing is written.',
          code: [
            'c0 = 0, c1 = 0, c2 = 0',
            'for each x in nums:',
            '  if x == 0: c0 = c0 + 1',
            '  else if x == 1: c1 = c1 + 1',
            '  else: c2 = c2 + 1',
            'i = 0',
            'write c0 zeros, then c1 ones, then c2 twos into nums[i++]'
          ],
          added: [0, 6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let c0 = 0;
        let c1 = 0;
        let c2 = 0;

        steps.push({
          items: snap(),
          say: 'Pass 1: count how many 0s, 1s, and 2s appear in the array.',
          vars: { n, c0, c1, c2 },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if (x === 0) c0++;
          else if (x === 1) c1++;
          else c2++;
          steps.push({
            items: snap(),
            say: `Read nums[${i}] = ${x}. Counts: c0=${c0}, c1=${c1}, c2=${c2}.`,
            vars: { i, c0, c1, c2 },
            pseudoLine: x === 0 ? 2 : x === 1 ? 3 : 4,
            cppLine: x === 0 ? 6 : x === 1 ? 7 : 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            pointers: { i },
            special: {}
          });
        }

        let w = 0;
        const writeVal = (val, count, cppL) => {
          for (let k = 0; k < count; k++) {
            arr[w] = { id: arr[w].id, val };
            steps.push({
              items: snap(),
              say: `Pass 2: write ${val} at index ${w}.`,
              vars: { i: w, c0, c1, c2 },
              pseudoLine: 6,
              cppLine: cppL,
              active: [w],
              compare: [],
              swapping: [],
              sorted: Array.from({ length: w + 1 }, (_, idx) => idx),
              pointers: { i: w },
              special: {}
            });
            w++;
          }
        };

        writeVal(0, c0, 11);
        writeVal(1, c1, 12);
        writeVal(2, c2, 13);

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Sorted in two passes: [${result.join(', ')}].`,
          vars: { n },
          pseudoLine: 6,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, idx) => idx),
          special: {},
          result
        });
        return steps;
      }
    },
    {
      id: 'three-way-partition',
      name: 'Three pointers (one pass)',
      wasteful: 'Counting and overwriting scans the array twice and destroys the original objects instead of swapping items into place in one pass.',
      idea: 'Keep `low = 0`, `mid = 0`, `high = n - 1` so `[0..low - 1]` are `0`s, `[low..mid - 1]` are `1`s, `[mid..high]` are unknown, and `[high + 1..n - 1]` are `2`s. Inspect `nums[mid]` and swap `0`s left, leave `1`s in place, and swap `2`s right.',
      hasCallStack: false,
      pseudo: [
        'low = 0, mid = 0, high = n - 1',
        'while mid <= high:',
        '  if nums[mid] == 0:',
        '    swap nums[low] and nums[mid]',
        '    low = low + 1, mid = mid + 1',
        '  else if nums[mid] == 1:',
        '    mid = mid + 1',
        '  else:',
        '    swap nums[mid] and nums[high]',
        '    high = high - 1'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void sortZeroOneTwo(vector<int>& nums) {',
        '    int low = 0, mid = 0;',
        '    int high = static_cast<int>(nums.size()) - 1;',
        '    while (mid <= high) {',
        '        if (nums[mid] == 0) {',
        '            swap(nums[low], nums[mid]);',
        '            ++low;',
        '            ++mid;',
        '        } else if (nums[mid] == 1) {',
        '            ++mid;',
        '        } else {',
        '            swap(nums[mid], nums[high]);',
        '            --high;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we sort `0`s, `1`s, and `2`s in a single pass using only swaps?',
          answer: 'Grow a zone of `0`s from the left, a zone of `2`s from the right, and let `1`s stay in the middle as we shrink the unknown region.',
          code: [
            'keep 0s on the left, 1s in the middle, 2s on the right, shrinking the unknown band'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (shrinking unknown band)',
          question: 'When are there still unexplored elements left between `mid` and `high`?',
          answer: 'Whenever `mid <= high` (even when `mid == high`, that last single element has not been checked yet).',
          code: [
            'while mid <= high:',
            '  inspect nums[mid] and place it into its region'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the three possible values of `nums[mid]`, and where does each belong?',
          answer: '`0` swaps with `low` (left band); `1` stays put; `2` swaps with `high` (right band).',
          code: [
            'while mid <= high:',
            '  if nums[mid] == 0: swap with low, advance low and mid',
            '  else if nums[mid] == 1: advance mid',
            '  else: swap with high, retreat high'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do `low`, `mid`, and `high` start so the unknown band covers the whole array?',
          answer: '`low = 0`, `mid = 0`, and `high = n - 1` (all three placed zones start empty).',
          code: [
            'low = 0, mid = 0, high = n - 1',
            'while mid <= high:',
            '  if nums[mid] == 0: swap with low, advance low and mid',
            '  else if nums[mid] == 1: advance mid',
            '  else: swap with high, retreat high'
          ],
          added: [0]
        },
        {
          label: '5. The decision (why mid advances on 0 but NOT on 2)',
          question: 'Why is it safe to increment `mid` after swapping with `low`, but NOT after swapping with `high`?',
          answer: 'Because `nums[low]` came from the already-scanned `1`s band (or `low == mid`), so we already know its value. `nums[high]` came from the unexplored band and must be checked next.',
          code: [
            'low = 0, mid = 0, high = n - 1',
            'while mid <= high:',
            '  if nums[mid] == 0:',
            '    swap nums[low] and nums[mid]',
            '    low = low + 1, mid = mid + 1',
            '  else if nums[mid] == 1:',
            '    mid = mid + 1',
            '  else:',
            '    swap nums[mid] and nums[high]',
            '    high = high - 1'
          ],
          added: [2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (empty, single element, mid == high)',
          question: 'Why must the loop condition be `mid <= high` instead of `mid < high`?',
          answer: 'When `mid == high`, that last element is still unexplored (for example a `0` sitting right after `1`s); using `<=` processes it, while an empty array starts with `0 <= -1` (false) and exits immediately.',
          code: [
            'low = 0, mid = 0, high = n - 1',
            'while mid <= high:',
            '  if nums[mid] == 0:',
            '    swap nums[low] and nums[mid]',
            '    low = low + 1, mid = mid + 1',
            '  else if nums[mid] == 1:',
            '    mid = mid + 1',
            '  else:',
            '    swap nums[mid] and nums[high]',
            '    high = high - 1'
          ],
          added: [1]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let low = 0;
        let mid = 0;
        let high = n - 1;

        const placedIndices = () => {
          const out = [];
          for (let k = 0; k < low; k++) out.push(k);
          for (let k = high + 1; k < n; k++) out.push(k);
          return out;
        };

        steps.push({
          items: snap(),
          say: `Start with low = 0, mid = 0, high = ${high}. Unknown band is [0..${high}].`,
          vars: { low, mid, high },
          pseudoLine: 0,
          cppLine: [5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          pointers: n > 0 ? { low, mid, high } : {},
          special: {}
        });

        while (mid <= high) {
          const x = arr[mid].val;
          if (x === 0) {
            const tmp = arr[low];
            arr[low] = arr[mid];
            arr[mid] = tmp;
            steps.push({
              items: snap(),
              say: `nums[${mid}] == 0: swap with low (${low}), then advance low and mid.`,
              vars: { low, mid, high },
              pseudoLine: [2, 3, 4],
              cppLine: [8, 9, 10, 11],
              active: [low, mid],
              compare: [],
              swapping: low !== mid ? [low, mid] : [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
            low++;
            mid++;
          } else if (x === 1) {
            steps.push({
              items: snap(),
              say: `nums[${mid}] == 1: already belongs in the middle band. Advance mid.`,
              vars: { low, mid, high },
              pseudoLine: [5, 6],
              cppLine: [12, 13],
              active: [mid],
              compare: [],
              swapping: [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
            mid++;
          } else {
            const tmp = arr[mid];
            arr[mid] = arr[high];
            arr[high] = tmp;
            steps.push({
              items: snap(),
              say: `nums[${mid}] == 2: swap with high (${high}) and decrement high (keep mid to inspect newcomer).`,
              vars: { low, mid, high },
              pseudoLine: [7, 8, 9],
              cppLine: [14, 15, 16],
              active: [mid, high],
              compare: [],
              swapping: mid !== high ? [mid, high] : [],
              sorted: placedIndices(),
              pointers: { low, mid, high },
              special: {}
            });
            high--;
          }
        }

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Done in a single pass! Sorted array: [${result.join(', ')}].`,
          vars: { low, mid, high },
          pseudoLine: 1,
          cppLine: 19,
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, idx) => idx),
          special: {},
          result
        });
        return steps;
      }
    }
  ],
  slips: [
    'Incrementing `mid` after swapping `nums[mid] == 2` with `nums[high]`, which skips inspecting the unknown element that just moved into `mid`.',
    'Using `while (mid < high)` instead of `while (mid <= high)`, leaving the final element at `mid == high` unsorted when it is a `0`.',
    'Forgetting that `high` can become `-1` on an empty array (avoid unsigned `size_t` for `high`).'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each iteration either advances `mid` or decrements `high`, shrinking the unexplored band by $1$ until it is empty.',
    space: '$O(1)$',
    spaceExplain: 'Only `low`, `mid`, and `high` are stored; all swaps happen in place.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/sort-an-array-of-0's-1's-and-2's",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/sort-array-0s-1s-2s'
  }
};
