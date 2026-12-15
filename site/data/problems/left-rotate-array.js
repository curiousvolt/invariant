import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'left-rotate-array',
  topic: 'arrays',
  title: 'Left Rotate Array by K Places',
  summary: 'Rotate an array to the left by k positions in place without allocating a full second array.',
  defaultInput: {
    nums: [10, 20, 30, 40, 50, 60],
    k: 2
  },
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const nums = Array.from({ length: n }, () => 2 + Math.floor(Math.random() * 48));
    const k = 1 + Math.floor(Math.random() * 8);
    return { nums, k };
  },
  expected(input) {
    const { nums, k } = input;
    const n = nums.length;
    if (n === 0) return [];
    const shift = ((k % n) + n) % n;
    return [...nums.slice(shift), ...nums.slice(0, shift)];
  },
  art: {
    // Shows: two blocks A and B swapping places in place via a dotted split line
    why:
      box(18, 48, 56, 32, 'clay') +
      box(82, 48, 120, 32, 'sage') +
      L('M78 36V92', 'stroke-dasharray="4 3"') +
      L('M46 42Q110 14 168 42') +
      L('M142 86Q90 112 46 86') +
      travel('M46 42Q110 14 168 42', 'clay', '3.2s') +
      label(46, 68, 'first k') +
      label(142, 68, 'rest'),
    // Shows: two small flip arcs under blocks A and B, followed by one big flip arc over the whole row
    story:
      box(20, 50, 52, 28, 'clay') +
      box(80, 50, 120, 28, 'sage') +
      L('M24 44Q46 28 68 44') +
      L('M84 44Q140 24 196 44') +
      L('M20 88Q110 118 200 88') +
      travel('M20 88Q110 118 200 88', 'blue', '3.4s') +
      label(110, 120, 'flip parts, then flip whole'),
    // Shows: full-array flip first, then two half flips, ending at a ? box
    guess:
      box(20, 48, 130, 30, 'sand') +
      L('M20 40Q85 16 150 40') +
      L('M24 86Q46 102 68 86') +
      L('M78 86Q114 104 148 86') +
      L('M156 63H172') +
      box(176, 46, 32, 34, 'clay') +
      label(192, 67, '?') +
      label(85, 118, 'whole flip first -> ?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a, int k) {',
    '    int n = (int)a.size();',
    '    if (n <= 1) return a;',
    '    k %= n;',
    '    vector<int> res;',
    '    for (int i = k; i < n; ++i) res.push_back(a[i]);',
    '    for (int i = 0; i < k; ++i) res.push_back(a[i]);',
    '    return res;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {',
    '    {{}, 3}, {{5}, 4}, {{1, 2}, 1}, {{1, 2}, 2}, {{10, 20, 30, 40, 50, 60}, 2}, {{1, 2, 3, 4}, 10}',
    '  };',
    '  for (auto [a, k] : fixed) {',
    '    auto want = ref(a, k);',
    '    rotateArray(a, k);',
    '    if (a != want) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 100 - 20;',
    '    int k = rand() % 60;',
    '    auto want = ref(a, k);',
    '    rotateArray(a, k);',
    '    if (a != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Swapping two adjacent blocks of unequal size in place is the core move behind reordering lines, buffers, and chunks.',
    uses: [
      {
        title: 'Moving selected blocks in editors',
        detail: 'Dragging a block of $k$ lines up or down in a buffer is just a block rotation between the selection and the lines it passes over.'
      },
      {
        title: 'Advancing circular buffers',
        detail: 'Audio and network ring buffers advance by $k$ samples at a time without copying the buffer to a new allocation.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'The three-reversal trick (popularized in Jon Bentley\'s *Programming Pearls*) works like holding both hands palms-down in front of you: `[A B]` on the left, `[C D E F]` on the right. Flip each hand individually, then flip your whole arms over together — the two groups trade places and every element ends up facing the right way again.'
  },
  guessFirst: {
    question: 'To left-rotate `[1, 2, 3, 4, 5, 6]` by $k = 2$, you normally reverse `[0..1]`, then `[2..5]`, then `[0..5]`. What happens if you reverse `[0..5]` **first**, and then reverse `[0..1]` and `[2..5]`?',
    choices: [
      'You get the same left rotation by $2$',
      'You get a right rotation by $2$ instead',
      'The array returns to its original order'
    ],
    correctIndex: 1,
    explanation: 'Reversing `[0..5]` first gives `[6, 5, 4, 3, 2, 1]`. Then reversing `[0..1]` and `[2..5]` produces `[5, 6, 1, 2, 3, 4]` — which is a **right** rotation by $2$ (a left rotation by $n - k = 4$).'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'repeat-one',
      name: 'Repeat by 1',
      wasteful: null,
      idea: 'Reduce $k = k \\bmod n$, then repeat the 1-step left rotation $k$ times.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'k = k mod n',
        'repeat k times:',
        '  first = nums[0]',
        '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
        '  nums[n - 1] = first'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotateArray(vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    k %= n;',
        '    for (int step = 0; step < k; ++step) {',
        '        int first = nums[0];',
        '        for (int i = 1; i < n; ++i) {',
        '            nums[i - 1] = nums[i];',
        '        }',
        '        nums[n - 1] = first;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we reuse left-rotate-by-1 to rotate by $k$?',
          answer: 'Simply rotate the array left by $1$, and do that $k$ times in a row.',
          code: [
            'repeat (rotate left by 1) k times'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'What outer loop controls how many single-step rotations we perform?',
          answer: 'An outer loop that runs $k$ times, doing one left-shift-by-1 on each round.',
          code: [
            'repeat k times:',
            '  rotate nums left by 1'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat (inner loop)',
          question: 'What does a single left-rotate-by-1 pass do to `nums`?',
          answer: 'Shift every element from index $1$ to $n - 1$ one slot left (`nums[i - 1] = nums[i]`).',
          code: [
            'repeat k times:',
            '  save first item',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  place saved item at the end'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What values do we need to store so we do not lose the wrapped element?',
          answer: 'Store the length `n` once, and in each round save `first = nums[0]` so we can write it into `nums[n - 1]` after shifting.',
          code: [
            'n = length of nums',
            'repeat k times:',
            '  first = nums[0]',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  nums[n - 1] = first'
          ],
          added: [0, 2, 4]
        },
        {
          label: '5. The decision (reducing large k)',
          question: 'What if $k$ is larger than $n$ (say $k = 10$ on a 4-item array)?',
          answer: 'Every $n$ rotations bring the array back to where it started, so replace `k` with `k mod n` first.',
          code: [
            'n = length of nums',
            'k = k mod n',
            'repeat k times:',
            '  first = nums[0]',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  nums[n - 1] = first'
          ],
          added: [1]
        },
        {
          label: '6. The edges (empty or single-item array)',
          question: 'What goes wrong if $n = 0$ when we compute `k mod n`?',
          answer: 'Modulo by zero crashes, and an array of $0$ or $1$ items never changes, so return early when `n <= 1`.',
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'k = k mod n',
            'repeat k times:',
            '  first = nums[0]',
            '  for i from 1 to n - 1: nums[i - 1] = nums[i]',
            '  nums[n - 1] = first'
          ],
          added: [1]
        }
      ],
      generateSteps(input) {
        const arr = input.nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Array has at most 1 element, nothing to rotate.',
            vars: { n, k: input.k },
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

        const k = input.k % n;
        steps.push({
          items: snap(),
          say: `Reduce k = ${input.k} mod ${n} = ${k}. We will rotate left by 1, ${k} time(s).`,
          vars: { n, k },
          pseudoLine: 2,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < k; r++) {
          const firstItem = arr[0];
          for (let i = 1; i < n; i++) {
            arr[i - 1] = arr[i];
          }
          arr[n - 1] = firstItem;
          steps.push({
            items: snap(),
            say: `Rotation ${r + 1} of ${k}: shifted left by 1, ${firstItem.val} wrapped to the end.`,
            vars: { n, k, step: r + 1 },
            pseudoLine: [4, 5, 6],
            cppLine: [8, 10, 12],
            active: [n - 1],
            compare: [],
            swapping: [],
            sorted: [],
            special: { [n - 1]: 'wrapped' }
          });
        }

        steps.push({
          items: snap(),
          say: `Finished ${k} single-step rotations.`,
          vars: { n, k },
          pseudoLine: 3,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, i) => i),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'temp-buffer',
      name: 'Temp buffer',
      wasteful: 'Rotating one step at a time moves every element $k$ times, taking $O(n \\cdot k)$ work.',
      idea: 'Copy the first $k$ elements into a temporary buffer, shift the remaining $n - k$ elements left by $k$ in one pass, then paste the buffer at the end.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'k = k mod n',
        'temp = nums[0 .. k - 1]',
        'for i from k to n - 1:',
        '  nums[i - k] = nums[i]',
        'for i from 0 to k - 1:',
        '  nums[n - k + i] = temp[i]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotateArray(vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    k %= n;',
        '    if (k == 0) return;',
        '    vector<int> temp(nums.begin(), nums.begin() + k);',
        '    for (int i = k; i < n; ++i) {',
        '        nums[i - k] = nums[i];',
        '    }',
        '    for (int i = 0; i < k; ++i) {',
        '        nums[n - k + i] = temp[i];',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we move each element straight to its final spot in one jump?',
          answer: 'Set the first $k$ elements aside in a buffer, shift the rest left by $k$, and place the buffer at the back.',
          code: [
            'save first k items, shift the rest left by k, put saved items at the end'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'What two loops move the remaining items left and copy the saved items back?',
          answer: 'First loop over the back $n - k$ items to shift them left; then loop over the $k$ saved items to place them at the end.',
          code: [
            'save the first k items',
            'for each remaining index i:',
            '  shift nums[i] left by k',
            'for each saved item index i:',
            '  copy saved item to the back'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which exact destination index does each element land in?',
          answer: 'Each shifted element moves from `i` to `i - k`, and saved item `i` lands at `n - k + i`.',
          code: [
            'save the first k items',
            'for each remaining index i:',
            '  nums[i - k] = nums[i]',
            'for each saved item index i:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [2, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do we need a `temp` buffer and the length `n` before shifting?',
          answer: 'Shifting overwrites indices `0 .. k - 1`, so `temp = nums[0 .. k - 1]` preserves them, and `n` tells us where the back section starts.',
          code: [
            'n = length of nums',
            'temp = nums[0 .. k - 1]',
            'for each remaining index i:',
            '  nums[i - k] = nums[i]',
            'for each saved item index i:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (reducing k)',
          question: 'What happens to `nums[0 .. k - 1]` if $k \\ge n$?',
          answer: 'Slicing past $n$ would go out of bounds, so first reduce `k = k mod n` because full rotations of $n$ cancel out.',
          code: [
            'n = length of nums',
            'k = k mod n',
            'temp = nums[0 .. k - 1]',
            'for each remaining index i:',
            '  nums[i - k] = nums[i]',
            'for each saved item index i:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [1]
        },
        {
          label: '6. The edges (bounds & small arrays)',
          question: 'What are the exact loop bounds, and what if $n \\le 1$?',
          answer: 'Guard `if n <= 1: return` before `k mod n`. Then shift `i` from `k` to `n - 1`, and paste `i` from `0` to `k - 1`.',
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'k = k mod n',
            'temp = nums[0 .. k - 1]',
            'for i from k to n - 1:',
            '  nums[i - k] = nums[i]',
            'for i from 0 to k - 1:',
            '  nums[n - k + i] = temp[i]'
          ],
          added: [1, 4, 6]
        }
      ],
      generateSteps(input) {
        const arr = input.nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Array has at most 1 element, nothing to rotate.',
            vars: { n, k: input.k },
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

        const k = input.k % n;
        if (k === 0) {
          steps.push({
            items: snap(),
            say: `k = ${input.k} is a multiple of n = ${n}, so nothing moves.`,
            vars: { n, k },
            pseudoLine: 2,
            cppLine: 7,
            active: [],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n }, (_, i) => i),
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const temp = arr.slice(0, k);
        steps.push({
          items: snap(),
          say: `Copy the first k = ${k} elements [${temp.map((t) => t.val).join(', ')}] into temp.`,
          vars: { n, k },
          pseudoLine: 3,
          cppLine: 8,
          active: Array.from({ length: k }, (_, i) => i),
          compare: [],
          swapping: [],
          sorted: [],
          lifted: Array.from({ length: k }, (_, i) => i),
          special: {}
        });

        for (let i = k; i < n; i++) {
          arr[i - k] = { id: arr[i - k].id, val: arr[i].val };
          steps.push({
            items: snap(),
            say: `Shift ${arr[i - k].val} from index ${i} directly to index ${i - k}.`,
            vars: { n, k, i },
            pseudoLine: 5,
            cppLine: 10,
            active: [i - k],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i - k + 1 }, (_, idx) => idx),
            special: {},
            pointers: { i }
          });
        }

        for (let i = 0; i < k; i++) {
          arr[n - k + i] = { id: arr[n - k + i].id, val: temp[i].val };
          steps.push({
            items: snap(),
            say: `Write temp[${i}] (${temp[i].val}) into index ${n - k + i}.`,
            vars: { n, k, i },
            pseudoLine: 7,
            cppLine: 13,
            active: [n - k + i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n - k + i + 1 }, (_, idx) => idx),
            special: { [n - k + i]: 'from temp' }
          });
        }

        steps.push({
          items: snap(),
          say: 'Rotation complete using temp buffer.',
          vars: { n, k },
          pseudoLine: 7,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, idx) => idx),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    },
    {
      id: 'reversal',
      name: 'Three reversals',
      wasteful: 'The temp buffer approach allocates $O(k)$ extra memory to hold the front chunk.',
      idea: 'Reverse the first $k$ elements, reverse the remaining $n - k$ elements, and then reverse the entire array.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n <= 1: return',
        'k = k mod n',
        'if k == 0: return',
        'reverse(nums, 0, k - 1)',
        'reverse(nums, k, n - 1)',
        'reverse(nums, 0, n - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void rotateArray(vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n <= 1) return;',
        '    k %= n;',
        '    if (k == 0) return;',
        '    reverse(nums.begin(), nums.begin() + k);',
        '    reverse(nums.begin() + k, nums.end());',
        '    reverse(nums.begin(), nums.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can reversing parts of an array rotate it without extra memory?',
          answer: 'Reverse the front chunk and back chunk separately, then reverse the whole array to flip them into place.',
          code: [
            'reverse first k, reverse rest, reverse all'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (three reversals)',
          question: 'Which operation do we repeat three times on different slices of `nums`?',
          answer: 'A helper `reverse` that flips a slice in place: once on the front $k$, once on the rest, and once on the entire array.',
          code: [
            'reverse the first k elements',
            'reverse the remaining elements',
            'reverse the whole array'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we tell `reverse` which part of `nums` to flip?',
          answer: 'Pass `nums` along with the inclusive start and end indices of each slice: `[0, k - 1]`, `[k, n - 1]`, and `[0, n - 1]`.',
          code: [
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What values must be ready before calling `reverse`?',
          answer: 'We need the array length `n` to name the right endpoints (`n - 1`), and `k` reduced to `k mod n` so `k - 1` stays inside the array.',
          code: [
            'n = length of nums',
            'k = k mod n',
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (when no rotation is needed)',
          question: 'What if `k` is a multiple of `n` (so `k mod n == 0`)?',
          answer: 'Rotating by $0$ changes nothing — and `k - 1` would be `-1` — so return immediately when `k == 0`.',
          code: [
            'n = length of nums',
            'k = k mod n',
            'if k == 0: return',
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [2]
        },
        {
          label: '6. The edges (empty or single-item array)',
          question: 'What if `nums` has $0$ or $1$ elements?',
          answer: 'Guard `if n <= 1: return` before `k mod n` to avoid dividing by zero on an empty array and skip unnecessary work on a 1-item array.',
          code: [
            'n = length of nums',
            'if n <= 1: return',
            'k = k mod n',
            'if k == 0: return',
            'reverse(nums, 0, k - 1)',
            'reverse(nums, k, n - 1)',
            'reverse(nums, 0, n - 1)'
          ],
          added: [1]
        }
      ],
      generateSteps(input) {
        const arr = input.nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Array has at most 1 element, nothing to rotate.',
            vars: { n, k: input.k },
            pseudoLine: 1,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const k = input.k % n;
        steps.push({
          items: snap(),
          say: `Reduce k = ${input.k} mod ${n} = ${k}.`,
          vars: { n, k },
          pseudoLine: 2,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        if (k === 0) {
          steps.push({
            items: snap(),
            say: 'k mod n is 0, so the array stays unchanged.',
            vars: { n, k },
            pseudoLine: 3,
            cppLine: 8,
            active: [],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n }, (_, i) => i),
            special: {},
            result: arr.map((it) => it.val)
          });
          return steps;
        }

        const revRange = (l0, r0, labelText, pLine, cLine) => {
          steps.push({
            items: snap(),
            say: `${labelText}: reverse range [${l0}..${r0}].`,
            vars: { n, k, left: l0, right: r0 },
            pseudoLine: pLine,
            cppLine: cLine,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            range: [l0, r0],
            special: {}
          });
          let l = l0;
          let r = r0;
          while (l < r) {
            const tmp = arr[l];
            arr[l] = arr[r];
            arr[r] = tmp;
            steps.push({
              items: snap(),
              say: `Swap indices ${l} and ${r}.`,
              vars: { n, k, left: l, right: r },
              pseudoLine: pLine,
              cppLine: cLine,
              active: [],
              compare: [],
              swapping: [l, r],
              sorted: [],
              range: [l0, r0],
              special: {}
            });
            l++;
            r--;
          }
        };

        revRange(0, k - 1, 'Step 1 (front k)', 4, 9);
        revRange(k, n - 1, 'Step 2 (remaining n - k)', 5, 10);
        revRange(0, n - 1, 'Step 3 (whole array)', 6, 11);

        steps.push({
          items: snap(),
          say: `All three reversals done! Array rotated left by ${k}.`,
          vars: { n, k },
          pseudoLine: 6,
          cppLine: 11,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, i) => i),
          special: {},
          result: arr.map((it) => it.val)
        });

        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `k = k % n` before slicing or reversing, which goes out of bounds when $k > n$.',
    'Reversing `[0..n-1]` first instead of last, which rotates right by $k$ instead of left by $k$.',
    'Passing `nums.begin() + k` when `k == 0` without guarding `n == 0`.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each element is swapped at most twice across the three reversals (once in its half, once in the full array).',
    space: '$O(1)$',
    spaceExplain: 'All swaps happen in place using only two index pointers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/left-rotate-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/left-rotate-array-by-k-places'
  }
};
