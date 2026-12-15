import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'reverse-pairs',
  topic: 'arrays',
  title: 'Reverse Pairs',
  summary: 'Count the number of pairs `(i, j)` in an array where $i < j$ and `nums[i] > 2 * nums[j]`.',
  defaultNumbers: [6, 4, 1, 2, 7],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => -(1 + Math.floor(Math.random() * 7)));
    }
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 17) - 5);
    if (Math.random() < 0.15) return nums.sort((a, b) => a - b);
    return nums;
  },
  expected(input) {
    let count = 0;
    for (let i = 0; i < input.length; i++) {
      for (let j = i + 1; j < input.length; j++) {
        if (input[i] > 2 * input[j]) count++;
      }
    }
    return count;
  },
  art: {
    // Shows: two sorted halves where pointer right advances monotonically once per left element
    why:
      box(16, 26, 28, 26, 'sage') +
      box(48, 26, 28, 26, 'sage') +
      box(80, 26, 28, 26, 'sage') +
      label(30, 43, '4') +
      label(62, 43, '6') +
      label(94, 43, '9') +
      box(126, 26, 28, 26, 'blue') +
      box(158, 26, 28, 26, 'blue') +
      box(190, 26, 28, 26, 'sand') +
      label(140, 43, '1') +
      label(172, 43, '2') +
      label(204, 43, '5') +
      L('M62 56C62 80 140 80 140 56M62 56C62 84 172 84 172 56') +
      travel('M140 64H172', 'blue', '2.6s') +
      label(110, 102, '6 > 2*1 and 6 > 2*2') +
      label(110, 118, 'right pointer only moves forward'),
    // Shows: two separate passes over sorted halves — first count pairs, then merge into sorted order
    story:
      box(22, 20, 76, 28, 'clay') +
      box(122, 20, 76, 28, 'sage') +
      label(60, 38, '1. count > 2x') +
      label(160, 38, '2. merge sort') +
      L('M98 34H122') +
      L('M116 29L122 34L116 39') +
      travel('M98 34H122', 'sage', '2.4s') +
      box(44, 68, 132, 26, 'blue') +
      label(110, 85, 'both halves stay linear O(n)') +
      label(110, 114, 'decouple counting from merging'),
    // Shows: two equal negative numbers [-5, -5] with a question mark asking if they form a reverse pair
    guess:
      box(44, 34, 52, 32, 'clay') +
      box(124, 34, 52, 32, 'clay') +
      label(70, 54, '-5') +
      label(150, 54, '-5') +
      L('M96 50H124', 'stroke-dasharray="3 3"') +
      label(110, 88, 'is -5 > 2 * (-5)?') +
      label(110, 110, 'count for [-5, -5] = ?')
  },
  cppTest: [
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long cnt = 0;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      for (int j = i + 1; j < n; ++j) {',
    '        if (static_cast<long long>(a[i]) > 2LL * a[j]) ++cnt;',
    '      }',
    '    }',
    '    return cnt;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {5},',
    '    {1, 2, 3, 4},',
    '    {6, 4, 1, 2, 7},',
    '    {2, 4, 3, 5, 1},',
    '    {-5, -5},',
    '    {-5, -2, -10, 0},',
    '    {INT_MAX, INT_MAX, INT_MIN, 0}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (reversePairs(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 41 - 20;',
    '    if (reversePairs(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Decoupling a two-pointer counting sweep from the merge step unlocks $O(n \\log n)$ counting for almost any monotone inequality between left and right halves.',
    uses: [
      {
        title: 'Threshold-based drop detection',
        detail: 'Finding pairs of timestamps where a metric fell by more than half ($a[i] > 2 \\cdot a[j]$) uses this exact divide-and-conquer template.'
      },
      {
        title: 'Generalized range-pair counting',
        detail: 'Any condition of the form `a[i] > k * a[j] + c` (for $k > 0$) can be counted in $O(n \\log n)$ by sweeping a monotone right pointer before each merge.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'In plain inversion counting, the condition `a[i] > a[j]` is identical to the merge comparison, so counting rides along for free. Once you multiply the right side by $2$, the merge order and the counting condition separate: `3 > 2` triggers a merge swap, yet `3 > 2 * 2` is false. Separating the count into its own linear two-pointer sweep right before merging keeps both halves sorted and the whole level $O(n)$.'
  },
  guessFirst: {
    question: 'Consider the two-element array `[-5, -5]`. How many reverse pairs `(i, j)` with $i < j$ and `nums[i] > 2 * nums[j]` does it contain?',
    choices: [
      '$1$ — because `-5 > 2 * (-5) = -10` is true!',
      '$0$ — because equal elements can never form a reverse pair',
      '$2$ — because both directions count'
    ],
    correctIndex: 0,
    explanation: 'Doubling a negative number makes it smaller, not larger: $2 \\times (-5) = -10$, and $-5 > -10$ holds. So equal negative numbers DO form a reverse pair, while equal non-negative numbers (`[5, 5]` or `[0, 0]`) do not.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Check every pair',
      wasteful: null,
      idea: 'Inspect every pair `(i, j)` with $i < j$ and count how many satisfy `nums[i] > 2 * nums[j]`.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'for i from 0 to n - 2:',
        '  for j from i + 1 to n - 1:',
        '    if nums[i] > 2 * nums[j]:',
        '      count = count + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long reversePairs(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    long long count = 0;',
        '    for (int i = 0; i < n - 1; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (static_cast<long long>(nums[i]) > 2LL * nums[j]) {',
        '                ++count;',
        '            }',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the direct definition of a reverse pair?',
          answer: 'Check every earlier index `i` with every later index `j`, and count each pair where `nums[i]` exceeds twice `nums[j]`.',
          code: [
            'check every pair (i, j) with i < j and count when nums[i] > 2 * nums[j]'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'How do we visit every `(i, j)` pair with $i < j$?',
          answer: 'Loop `i` from `0` to `n - 2`, and for each `i` loop `j` from `i + 1` to `n - 1`.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    test if nums[i] > 2 * nums[j]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens when the condition holds?',
          answer: 'Increment `count` by `1`.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1'
          ],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What variable starts before the loops?',
          answer: 'Start `count = 0` to accumulate the total number of matching pairs.',
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1'
          ],
          added: [0]
        },
        {
          label: '5. The decision (overflow-safe comparison)',
          question: 'Why must we compute `2LL * nums[j]` in 64-bit arithmetic in C++?',
          answer: 'Multiplying a large 32-bit `int` (like `INT_MAX` or `INT_MIN`) by `2` overflows 32-bit `int`; casting to `long long` prevents overflow.',
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1'
          ],
          added: [3]
        },
        {
          label: '6. The edges (tiny arrays & negatives)',
          question: 'Does this handle empty arrays, length-1 arrays, and negative numbers?',
          answer: 'Yes: when `n <= 1` the outer loop runs 0 times and returns `0`, and `nums[i] > 2 * nums[j]` naturally handles negatives such as `-5 > -10`.',
          code: [
            'count = 0',
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] > 2 * nums[j]:',
            '      count = count + 1',
            'return count'
          ],
          added: [5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let count = 0;
        steps.push({
          items: snap(),
          say: 'Start with count = 0. Test every pair (i, j) with i < j for nums[i] > 2 * nums[j].',
          vars: { n, count: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          for (let j = i + 1; j < n; j++) {
            const ok = arr[i].val > 2 * arr[j].val;
            if (ok) count++;
            steps.push({
              items: snap(),
              say: ok
                ? `nums[${i}] (${arr[i].val}) > 2 * nums[${j}] (${2 * arr[j].val}) -> reverse pair! count = ${count}.`
                : `nums[${i}] (${arr[i].val}) <= 2 * nums[${j}] (${2 * arr[j].val}) -> no.`,
              vars: { i, j, count },
              pseudoLine: ok ? [3, 4] : 3,
              cppLine: ok ? [8, 9] : 8,
              active: ok ? [i, j] : [],
              compare: [i, j],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i, j }
            });
          }
        }

        steps.push({
          items: snap(),
          say: `All pairs checked! Total reverse pairs = ${count}.`,
          vars: { n, count },
          pseudoLine: 5,
          cppLine: 13,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: count
        });

        return steps;
      }
    },
    {
      id: 'merge-sort',
      name: 'Two-pointer count + merge',
      wasteful: 'Checking every pair takes $O(n^2)$ time because it restarts from scratch for every element instead of reusing sorted halves.',
      idea: 'Recursively sort and count both halves. Before merging `[low..mid]` and `[mid+1..high]`, sweep a single right pointer `right` forward across the sorted right half as `left` moves across the sorted left half; then merge normally.',
      hasCallStack: true,
      vizMode: 'merge',
      pseudo: [
        'procedure sortAndCount(a, low, high):',
        '  if low >= high: return 0',
        '  mid = floor((low + high) / 2)',
        '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
        '  cnt = cnt + countCrossPairs(a, low, mid, high)',
        '  merge(a, low, mid, high)',
        '  return cnt',
        'procedure countCrossPairs(a, low, mid, high):',
        '  right = mid + 1, cnt = 0',
        '  for left from low to mid:',
        '    while right <= high and a[left] > 2 * a[right]:',
        '      right = right + 1',
        '    cnt = cnt + (right - (mid + 1))',
        '  return cnt'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long countCrossPairs(const vector<int>& a, int low, int mid, int high) {',
        '    int right = mid + 1;',
        '    long long cnt = 0;',
        '    for (int left = low; left <= mid; ++left) {',
        '        while (right <= high && static_cast<long long>(a[left]) > 2LL * a[right]) {',
        '            ++right;',
        '        }',
        '        cnt += (right - (mid + 1));',
        '    }',
        '    return cnt;',
        '}',
        '',
        'void mergeHalves(vector<int>& a, int low, int mid, int high) {',
        '    vector<int> temp;',
        '    int l = low, r = mid + 1;',
        '    while (l <= mid && r <= high) {',
        '        if (a[l] <= a[r]) temp.push_back(a[l++]);',
        '        else temp.push_back(a[r++]);',
        '    }',
        '    while (l <= mid) temp.push_back(a[l++]);',
        '    while (r <= high) temp.push_back(a[r++]);',
        '    for (int i = low; i <= high; ++i) a[i] = temp[i - low];',
        '}',
        '',
        'long long sortAndCount(vector<int>& a, int low, int high) {',
        '    if (low >= high) return 0;',
        '    int mid = low + (high - low) / 2;',
        '    long long cnt = sortAndCount(a, low, mid);',
        '    cnt += sortAndCount(a, mid + 1, high);',
        '    cnt += countCrossPairs(a, low, mid, high);',
        '    mergeHalves(a, low, mid, high);',
        '    return cnt;',
        '}',
        '',
        'long long reversePairs(vector<int> nums) {',
        '    return sortAndCount(nums, 0, static_cast<int>(nums.size()) - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When both halves are already sorted, why can we count all cross-half reverse pairs in one linear sweep?',
          answer: 'As `a[left]` grows from left to right, every `a[right]` that satisfied `a[left] > 2 * a[right]` still satisfies it for all later `left`, so `right` only ever moves forward.',
          code: [
            'sort each half, sweep right forward once per left to count > 2x pairs, then merge'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (divide, count, merge)',
          question: 'In what exact order must `countCrossPairs` and `merge` run on `[low..high]`?',
          answer: 'Count cross pairs FIRST while the two halves are still separate and sorted, THEN merge them into one sorted range.',
          code: [
            'procedure sortAndCount(a, low, high):',
            '  mid = floor((low + high) / 2)',
            '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
            '  cnt = cnt + countCrossPairs(a, low, mid, high)',
            '  merge(a, low, mid, high)',
            '  return cnt'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'For a fixed `left` in `low..mid`, how far does `right` advance?',
          answer: 'Advance `right` while `right <= high` and `a[left] > 2 * a[right]`. Everything in `[mid + 1 .. right - 1]` forms a reverse pair with `a[left]`.',
          code: [
            'procedure countCrossPairs(a, low, mid, high):',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why MUST `right = mid + 1` be initialized OUTSIDE the `for left` loop?',
          answer: 'Keeping `right` outside the `for` loop means `right` moves from `mid + 1` to `high + 1` at most once total, making `countCrossPairs` $O(n)$ instead of $O(n^2)$.',
          code: [
            'procedure countCrossPairs(a, low, mid, high):',
            '  right = mid + 1, cnt = 0',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))',
            '  return cnt'
          ],
          added: [1, 6]
        },
        {
          label: '5. The decision (exact count formula & 64-bit check)',
          question: 'Why is the number of matching right items equal to `right - (mid + 1)`?',
          answer: 'The right half begins at index `mid + 1`, and `right` stops at the first index that fails `a[left] > 2 * a[right]` (or `high + 1`), so there are `right - (mid + 1)` winners.',
          code: [
            'procedure countCrossPairs(a, low, mid, high):',
            '  right = mid + 1, cnt = 0',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))',
            '  return cnt'
          ],
          added: [3, 5]
        },
        {
          label: '6. The edges (base case & negative numbers)',
          question: 'What stops recursion, and does the monotone sweep still hold for negative numbers?',
          answer: '`if low >= high: return 0` stops on 0 or 1 items. Multiplying by positive `2` preserves ascending order even for negatives, so `right` stays monotone.',
          code: [
            'procedure sortAndCount(a, low, high):',
            '  if low >= high: return 0',
            '  mid = floor((low + high) / 2)',
            '  cnt = sortAndCount(a, low, mid) + sortAndCount(a, mid + 1, high)',
            '  cnt = cnt + countCrossPairs(a, low, mid, high)',
            '  merge(a, low, mid, high)',
            '  return cnt',
            'procedure countCrossPairs(a, low, mid, high):',
            '  right = mid + 1, cnt = 0',
            '  for left from low to mid:',
            '    while right <= high and a[left] > 2 * a[right]:',
            '      right = right + 1',
            '    cnt = cnt + (right - (mid + 1))',
            '  return cnt'
          ],
          added: [0, 1, 2, 3, 4, 5, 6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const stack = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let total = 0;

        if (n <= 1) {
          steps.push({
            items: snap(),
            say: 'Fewer than 2 elements -> 0 reverse pairs.',
            vars: { n, total: 0 },
            pseudoLine: 1,
            cppLine: 28,
            active: [],
            compare: [],
            swapping: [],
            sorted: n === 1 ? [0] : [],
            special: {},
            callStack: [],
            result: 0
          });
          return steps;
        }

        function countCrossPairs(low, mid, high) {
          let right = mid + 1;
          let cnt = 0;
          for (let left = low; left <= mid; left++) {
            while (right <= high && arr[left].val > 2 * arr[right].val) {
              right++;
            }
            const add = right - (mid + 1);
            cnt += add;
            total += add;
            const hitIdx = [];
            for (let k = mid + 1; k < right; k++) hitIdx.push(k);
            steps.push({
              items: snap(),
              say: add > 0
                ? `left = ${left} (${arr[left].val}) beats 2x of ${add} item(s) in [${mid + 1}..${right - 1}]. total = ${total}.`
                : `left = ${left} (${arr[left].val}) beats 0 items in right half [${mid + 1}..${high}].`,
              vars: { left, right, added: add, total },
              pseudoLine: add > 0 ? [10, 12] : 12,
              cppLine: add > 0 ? [7, 10] : 10,
              active: [left, ...hitIdx],
              compare: right <= high ? [left, right] : [left],
              swapping: [],
              sorted: [],
              special: add > 0 ? { [left]: `+${add}` } : {},
              pointers: right <= high ? { left, right } : { left },
              range: [low, high],
              split: mid,
              callStack: [...stack]
            });
          }
          return cnt;
        }

        function mergeHalves(low, mid, high) {
          const temp = [];
          let l = low;
          let r = mid + 1;
          while (l <= mid && r <= high) {
            if (arr[l].val <= arr[r].val) temp.push(arr[l++]);
            else temp.push(arr[r++]);
          }
          while (l <= mid) temp.push(arr[l++]);
          while (r <= high) temp.push(arr[r++]);
          for (let i = low; i <= high; i++) arr[i] = temp[i - low];

          const mergedIdx = [];
          for (let i = low; i <= high; i++) mergedIdx.push(i);
          steps.push({
            items: snap(),
            say: `Merged [${low}..${high}] into sorted order (total reverse pairs so far = ${total}).`,
            vars: { low, high, total },
            pseudoLine: 5,
            cppLine: 24,
            active: mergedIdx,
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            range: [low, high],
            callStack: [...stack]
          });
        }

        function sortAndCount(low, high) {
          stack.push(`sort(${low}, ${high})`);
          if (low >= high) {
            stack.pop();
            return 0;
          }
          const mid = Math.floor((low + high) / 2);
          let cnt = sortAndCount(low, mid);
          cnt += sortAndCount(mid + 1, high);
          cnt += countCrossPairs(low, mid, high);
          mergeHalves(low, mid, high);
          stack.pop();
          return cnt;
        }

        const ans = sortAndCount(0, n - 1);
        steps.push({
          items: snap(),
          say: `Done! Total reverse pairs = ${ans}.`,
          vars: { total: ans },
          pseudoLine: 6,
          cppLine: 34,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          callStack: [],
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Computing `2 * a[right]` in 32-bit `int`, which overflows when `a[right]` is near `INT_MAX` or `INT_MIN` — always promote to `long long` (`2LL * a[right]`).',
    'Resetting `right = mid + 1` inside the `for left` loop, which silently degrades the merge level from $O(n)$ back to $O(n^2)$.',
    'Trying to count `a[left] > 2 * a[right]` directly inside the merge `if/else`, which misses pairs where `a[left] > a[right]` but `a[left] <= 2 * a[right]`.'
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each of the $\\log_2 n$ recursion levels does one linear two-pointer count and one linear merge.',
    space: '$O(n)$',
    spaceExplain: 'A temporary buffer of size up to $n$ is used for merging, plus $O(\\log n)$ recursion stack depth.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-pairs',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sorting/count-reverse-pairs'
  }
};
