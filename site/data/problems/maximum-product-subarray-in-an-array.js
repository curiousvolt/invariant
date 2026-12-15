import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'maximum-product-subarray-in-an-array',
  topic: 'arrays',
  title: 'Maximum Product Subarray in an Array',
  summary: 'Find the largest possible product of any non-empty contiguous subarray in an integer array containing positives, negatives, and zeros.',
  defaultNumbers: [2, -3, 0, -2, -4, 3],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => (Math.random() < 0.35 ? 0 : -(1 + Math.floor(Math.random() * 3))));
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 9) - 4);
  },
  expected(input) {
    if (!input.length) return 0;
    let best = -Infinity;
    for (let i = 0; i < input.length; i++) {
      let prod = 1;
      for (let j = i; j < input.length; j++) {
        prod *= input[j];
        if (prod === 0) prod = 0;
        if (prod > best) best = prod;
      }
    }
    return best === 0 ? 0 : best;
  },
  art: {
    // Shows: two crossing curves (curMax and curMin) swapping places when hitting a negative number
    why:
      L('M24 34H102L134 80H196') +
      L('M24 80H102L134 34H196', 'stroke-dasharray="3 3"') +
      dot(118, 57, 'clay', 4.5) +
      travel('M24 80H102L134 34H196', 'sage', '3.0s') +
      label(58, 26, 'curMax') +
      label(58, 96, 'curMin') +
      label(118, 18, 'hit x < 0') +
      label(166, 26, 'new max!') +
      label(110, 118, 'a negative flips min into max'),
    // Shows: a zero wall splitting the array into independent prefix and suffix segments
    story:
      box(18, 36, 30, 26, 'blue') +
      box(52, 36, 30, 26, 'blue') +
      box(94, 30, 32, 38, 'clay') +
      box(138, 36, 30, 26, 'sage') +
      box(172, 36, 30, 26, 'sage') +
      label(33, 53, '2') +
      label(67, 53, '-3') +
      label(110, 53, '0') +
      label(153, 53, '-2') +
      label(187, 53, '-4') +
      L('M20 26H80M140 26H200') +
      travel('M140 26H200', 'sage', '2.6s') +
      label(110, 92, 'zeros split the array into islands') +
      label(110, 112, 'best slice is a prefix or suffix'),
    // Shows: [-2, -3, -4] with a question mark asking why dropping the negative running product fails
    guess:
      box(30, 34, 44, 30, 'clay') +
      box(88, 34, 44, 30, 'clay') +
      box(146, 34, 44, 30, 'clay') +
      label(52, 53, '-2') +
      label(110, 53, '3') +
      label(168, 53, '-4') +
      L('M52 70Q110 92 168 70', 'stroke-dasharray="3 3"') +
      label(110, 108, 'why can we not drop -6?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    if (a.empty()) return 0LL;',
    '    long long best = LLONG_MIN;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      long long p = 1;',
    '      for (int j = i; j < n; ++j) {',
    '        p *= a[j];',
    '        if (p > best) best = p;',
    '      }',
    '    }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {-5},',
    '    {0},',
    '    {-2, 0, -1},',
    '    {0, 0, 0},',
    '    {2, 3, -2, 4},',
    '    {-2, 3, -4},',
    '    {2, -3, 0, -2, -4, 3},',
    '    {-1, -2, -3, -4}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (maxProduct(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 9 - 4;',
    '    if (maxProduct(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Multiplication breaks Kadane\'s simple "drop negatives" rule — learning to track both extremes or scan from both ends teaches how sign flips change state design.',
    uses: [
      {
        title: 'Compound growth and volatility windows',
        detail: 'When sequential multipliers can amplify, shrink, or invert a signal, finding the strongest contiguous stretch requires tracking both positive and negative extremes.'
      },
      {
        title: 'Two-state dynamic programming',
        detail: 'Keeping `(curMax, curMin)` is the cleanest example of expanding a 1-variable DP state into a 2-variable state when an operation can invert order.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Addition is monotone: a negative prefix can never help a future sum. Multiplication is not: a huge negative product like `-6` becomes `+24` the moment it meets `-4`. Notice also what happens inside any segment with no zeros: if the count of negatives is even, the entire segment is optimal; if the count is odd, dropping either the leftmost negative (a suffix) or the rightmost negative (a prefix) makes the count even. That single observation explains why a left-to-right prefix pass and a right-to-left suffix pass always catch the answer.'
  },
  guessFirst: {
    question: 'On `[-2, 3, -4]`, why does a plain Kadane-style rule that only keeps the largest positive product ending at each index fail?',
    choices: [
      'It drops `-6` after `[-2, 3]`, missing the moment `-6 * (-4)` flips into `+24`',
      'It multiplies by `0` at the start of the array',
      'It skips single-element subarrays'
    ],
    correctIndex: 0,
    explanation: 'After reading `-2` and `3`, the best product ending at index `1` is `3`, while the most negative product is `-6`. Keeping only `3` forgets `-6`, so when `-4` arrives you miss `(-2) * 3 * (-4) = 24`.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'All subarrays',
      wasteful: null,
      idea: 'Try every start index $i$ and extend $j$ from $i$ to $n - 1$ while multiplying into a running product `prod`, keeping the maximum seen.',
      hasCallStack: false,
      pseudo: [
        'best = -infinity',
        'for i from 0 to n - 1:',
        '  prod = 1',
        '  for j from i to n - 1:',
        '    prod = prod * nums[j]',
        '    best = max(best, prod)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long maxProduct(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int n = static_cast<int>(nums.size());',
        '    long long best = LLONG_MIN;',
        '    for (int i = 0; i < n; ++i) {',
        '        long long prod = 1;',
        '        for (int j = i; j < n; ++j) {',
        '            prod *= nums[j];',
        '            best = max(best, prod);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the simplest way to find the maximum subarray product without worrying about sign flips?',
          answer: 'Multiply out every contiguous slice `(i..j)` and record the largest product.',
          code: [
            'compute the product of every slice nums[i..j] and keep the largest'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'How do we visit every contiguous slice `(i..j)`?',
          answer: 'Outer loop picks start `i` from `0` to `n - 1`; inner loop extends end `j` from `i` to `n - 1`.',
          code: [
            'for i from 0 to n - 1:',
            '  for j from i to n - 1:',
            '    multiply nums[j] into running product and update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we compute the product of `nums[i..j]` without a third loop?',
          answer: 'Start `prod = 1` for each `i`, then multiply `prod = prod * nums[j]` as `j` moves right.',
          code: [
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    update best with prod'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial value should `best` start at?',
          answer: 'Start `best` at $-\\infty$ (`LLONG_MIN` in C++) so arrays whose best product is negative (like `[-5]`) work properly.',
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    update best with prod'
          ],
          added: [0]
        },
        {
          label: '5. The decision (update best)',
          question: 'When should `best` change?',
          answer: 'Whenever `prod > best`, replace `best = max(best, prod)`.',
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    best = max(best, prod)'
          ],
          added: [5]
        },
        {
          label: '6. The edges (zeros & single negative)',
          question: 'What happens when `nums` contains `0` or only one negative element?',
          answer: 'If `nums[j] == 0`, `prod` becomes `0` and updates `best` if `best < 0`; on `[-5]`, `prod = -5` updates `best` before `return best`.',
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  prod = 1',
            '  for j from i to n - 1:',
            '    prod = prod * nums[j]',
            '    best = max(best, prod)',
            'return best'
          ],
          added: [6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n === 0) {
          steps.push({
            items: [],
            say: 'Empty array. Return 0.',
            vars: { n: 0 },
            pseudoLine: 6,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let best = -Infinity;
        let bestL = 0;
        let bestR = 0;

        steps.push({
          items: snap(),
          say: 'Initialize best = -infinity. Test every contiguous slice nums[i..j].',
          vars: { n, best: '-inf' },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          let prod = 1;
          for (let j = i; j < n; j++) {
            prod = prod * arr[j].val;
            if (prod === 0) prod = 0;
            const improved = prod > best;
            if (improved) {
              best = prod;
              bestL = i;
              bestR = j;
            }
            const sliceIdx = [];
            for (let k = i; k <= j; k++) sliceIdx.push(k);
            steps.push({
              items: snap(),
              say: improved
                ? `Slice [${i}..${j}] has product ${prod} — new best!`
                : `Slice [${i}..${j}] has product ${prod} (best stays ${best}).`,
              vars: { i, j, prod, best },
              pseudoLine: improved ? [4, 5] : 4,
              cppLine: improved ? [12, 13] : 12,
              active: sliceIdx,
              compare: [j],
              swapping: [],
              sorted: [],
              special: {},
              pointers: { i, j },
              range: [i, j]
            });
          }
        }

        const foundIdx = [];
        for (let k = bestL; k <= bestR; k++) foundIdx.push(k);
        steps.push({
          items: snap(),
          say: `All slices checked! Maximum product is ${best} on [${bestL}..${bestR}].`,
          vars: { best },
          pseudoLine: 6,
          cppLine: 16,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          range: [bestL, bestR],
          result: best
        });

        return steps;
      }
    },
    {
      id: 'max-min',
      name: 'Track max & min',
      wasteful: 'Checking every `(i, j)` pair takes $O(n^2)$ time because it multiplies overlapping slices repeatedly.',
      idea: 'Carry both `curMax` and `curMin` — the largest and smallest products ending at index $i$. Whenever `nums[i]` is negative, swap `curMax` and `curMin` first so a large negative product can flip into the new maximum.',
      hasCallStack: false,
      pseudo: [
        'curMax = nums[0], curMin = nums[0], best = nums[0]',
        'for i from 1 to n - 1:',
        '  x = nums[i]',
        '  if x < 0: swap(curMax, curMin)',
        '  curMax = max(x, curMax * x)',
        '  curMin = min(x, curMin * x)',
        '  best = max(best, curMax)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long maxProduct(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    long long curMax = nums[0], curMin = nums[0], best = nums[0];',
        '    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {',
        '        long long x = nums[i];',
        '        if (x < 0) swap(curMax, curMin);',
        '        curMax = max(x, curMax * x);',
        '        curMin = min(x, curMin * x);',
        '        best = max(best, curMax);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why must we track BOTH the biggest and smallest product ending at each position?',
          answer: 'Because multiplying by a negative number flips the most negative product into the largest positive product (and vice versa).',
          code: [
            'walk once tracking both max and min product ending here; swap them on negatives'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single pass)',
          question: 'How many times do we walk through `nums`?',
          answer: 'Once, from index `1` to `n - 1`.',
          code: [
            'for i from 1 to n - 1:',
            '  update curMax and curMin using nums[i]',
            '  update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At element `x = nums[i]`, what two choices form the new `curMax` and `curMin`?',
          answer: 'Either start a new subarray at `x`, or multiply `x` onto the previous extreme (`curMax * x` / `curMin * x`).',
          code: [
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do `curMax`, `curMin`, and `best` begin before index `1`?',
          answer: 'All three begin at `nums[0]`, representing the single-element subarray `[0..0]`.',
          code: [
            'curMax = nums[0], curMin = nums[0], best = nums[0]',
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)'
          ],
          added: [0]
        },
        {
          label: '5. The decision (swapping on negative)',
          question: 'Why does `if x < 0: swap(curMax, curMin)` make the two update lines work cleanly without extra temps?',
          answer: 'When `x < 0`, multiplying reverses inequality order (`curMin * x >= curMax * x`), so swapping `curMax` and `curMin` beforehand means `curMax` still gets the larger product and `curMin` gets the smaller.',
          code: [
            'curMax = nums[0], curMin = nums[0], best = nums[0]',
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  if x < 0: swap(curMax, curMin)',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)'
          ],
          added: [3]
        },
        {
          label: '6. The edges (zeros & length 1)',
          question: 'What happens automatically when `x == 0`, or when `n == 1`?',
          answer: 'When `x == 0`, both `curMax` and `curMin` become `0`, and on the next step `max(nextX, 0)` restarts fresh cleanly. When `n == 1`, the loop runs 0 times and returns `nums[0]`.',
          code: [
            'curMax = nums[0], curMin = nums[0], best = nums[0]',
            'for i from 1 to n - 1:',
            '  x = nums[i]',
            '  if x < 0: swap(curMax, curMin)',
            '  curMax = max(x, curMax * x)',
            '  curMin = min(x, curMin * x)',
            '  best = max(best, curMax)',
            'return best'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n === 0) {
          steps.push({
            items: [],
            say: 'Empty array. Return 0.',
            vars: { n: 0 },
            pseudoLine: 7,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let curMax = arr[0].val;
        let curMin = arr[0].val;
        let best = arr[0].val;

        steps.push({
          items: snap(),
          say: `Start at index 0 (${curMax}): curMax = ${curMax}, curMin = ${curMin}, best = ${best}.`,
          vars: { i: 0, curMax, curMin, best },
          pseudoLine: 0,
          cppLine: 6,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          pointers: { i: 0 }
        });

        for (let i = 1; i < n; i++) {
          const x = arr[i].val;
          const neg = x < 0;
          if (neg) {
            const t = curMax;
            curMax = curMin;
            curMin = t;
          }
          curMax = Math.max(x, curMax * x);
          curMin = Math.min(x, curMin * x);
          if (curMax === 0) curMax = 0;
          if (curMin === 0) curMin = 0;
          const improved = curMax > best;
          if (improved) best = curMax;

          steps.push({
            items: snap(),
            say: neg
              ? `nums[${i}] = ${x} < 0 -> swap max/min first! curMax = ${curMax}, curMin = ${curMin}, best = ${best}.`
              : `nums[${i}] = ${x} -> curMax = ${curMax}, curMin = ${curMin}, best = ${best}.`,
            vars: { i, x, curMax, curMin, best },
            pseudoLine: neg ? [3, 4, 5, 6] : [4, 5, 6],
            cppLine: neg ? [9, 10, 11, 12] : [10, 11, 12],
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        steps.push({
          items: snap(),
          say: `Done in one pass! Maximum subarray product is ${best}.`,
          vars: { curMax, curMin, best },
          pseudoLine: 7,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: best
        });

        return steps;
      }
    },
    {
      id: 'prefix-suffix',
      name: 'Prefix & suffix products',
      wasteful: 'Tracking `curMax` and `curMin` works well, yet you can get the same $O(n)$ bound without any min/max swaps by noticing the optimal slice is always a prefix or suffix of a zero-free segment.',
      idea: 'Multiply a running prefix product from the left and a running suffix product from the right in one loop. Whenever either hits `0`, reset it to `1` before the next multiplication, and keep the largest value seen.',
      hasCallStack: false,
      pseudo: [
        'pref = 1, suff = 1, best = -infinity',
        'for i from 0 to n - 1:',
        '  if pref == 0: pref = 1',
        '  if suff == 0: suff = 1',
        '  pref = pref * nums[i]',
        '  suff = suff * nums[n - 1 - i]',
        '  best = max(best, pref, suff)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long maxProduct(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int n = static_cast<int>(nums.size());',
        '    long long pref = 1, suff = 1, best = LLONG_MIN;',
        '    for (int i = 0; i < n; ++i) {',
        '        if (pref == 0) pref = 1;',
        '        if (suff == 0) suff = 1;',
        '        pref *= nums[i];',
        '        suff *= nums[n - 1 - i];',
        '        best = max({best, pref, suff});',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Inside a segment with no zeros, why must the best subarray touch either the left end or the right end of that segment?',
          answer: 'With an even number of negatives, the whole segment wins; with an odd number of negatives, you drop everything up to the first negative (a suffix) or everything from the last negative onward (a prefix).',
          code: [
            'scan prefix products from left and suffix products from right, resetting at 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single two-end loop)',
          question: 'How can we compute both prefix and suffix products in a single loop?',
          answer: 'At step `i`, multiply `pref` by `nums[i]` (moving right) and multiply `suff` by `nums[n - 1 - i]` (moving left).',
          code: [
            'for i from 0 to n - 1:',
            '  extend pref with nums[i]',
            '  extend suff with nums[n - 1 - i]',
            '  update best'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do `pref`, `suff`, and `best` update at step `i`?',
          answer: 'Multiply `pref = pref * nums[i]`, `suff = suff * nums[n - 1 - i]`, and take `best = max(best, pref, suff)`.',
          code: [
            'for i from 0 to n - 1:',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial values do `pref`, `suff`, and `best` start at?',
          answer: '`pref = 1`, `suff = 1` (multiplicative identity), and `best = -infinity` so negative answers are never hidden.',
          code: [
            'pref = 1, suff = 1, best = -infinity',
            'for i from 0 to n - 1:',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)'
          ],
          added: [0]
        },
        {
          label: '5. The decision (resetting zeros BEFORE multiplying)',
          question: 'Why do we check `if pref == 0: pref = 1` at the TOP of the loop instead of AFTER updating `best`?',
          answer: 'If `nums[i] == 0`, `pref` becomes `0` and gets a chance to update `best` (important on `[-2, 0, -1]` where `0` is the answer!), then resets to `1` at the start of the NEXT iteration.',
          code: [
            'pref = 1, suff = 1, best = -infinity',
            'for i from 0 to n - 1:',
            '  if pref == 0: pref = 1',
            '  if suff == 0: suff = 1',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (all zeros & single negative)',
          question: 'Trace `[-2, 0, -1]` and `[-5]`: does `best` capture the right answer in both?',
          answer: 'On `[-2, 0, -1]`, at `i = 1` both `pref` and `suff` hit `0` so `best` becomes `0`; on `[-5]`, `pref = suff = -5` so `best` becomes `-5`. Return `best`.',
          code: [
            'pref = 1, suff = 1, best = -infinity',
            'for i from 0 to n - 1:',
            '  if pref == 0: pref = 1',
            '  if suff == 0: suff = 1',
            '  pref = pref * nums[i]',
            '  suff = suff * nums[n - 1 - i]',
            '  best = max(best, pref, suff)',
            'return best'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        if (n === 0) {
          steps.push({
            items: [],
            say: 'Empty array. Return 0.',
            vars: { n: 0 },
            pseudoLine: 7,
            cppLine: 6,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let pref = 1;
        let suff = 1;
        let best = -Infinity;

        steps.push({
          items: snap(),
          say: 'Initialize pref = 1, suff = 1, best = -infinity. Multiply inward from both ends.',
          vars: { n, pref: 1, suff: 1, best: '-inf' },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const j = n - 1 - i;
          const resetP = pref === 0;
          const resetS = suff === 0;
          if (resetP) pref = 1;
          if (resetS) suff = 1;
          pref *= arr[i].val;
          suff *= arr[j].val;
          if (pref === 0) pref = 0;
          if (suff === 0) suff = 0;
          const prevBest = best;
          best = Math.max(best, pref, suff);
          if (best === 0) best = 0;

          steps.push({
            items: snap(),
            say: `i = ${i} (left ${arr[i].val}, right ${arr[j].val}): pref = ${pref}, suff = ${suff}.${best > prevBest ? ` New best = ${best}!` : ` best stays ${best}.`}`,
            vars: { i, pref, suff, best },
            pseudoLine: resetP || resetS ? [2, 3, 4, 5, 6] : [4, 5, 6],
            cppLine: resetP || resetS ? [10, 11, 12, 13, 14] : [12, 13, 14],
            active: i === j ? [i] : [i, j],
            compare: i === j ? [i] : [i, j],
            swapping: [],
            sorted: [],
            special: {},
            pointers: i === j ? { 'L/R': i } : { L: i, R: j }
          });
        }

        steps.push({
          items: snap(),
          say: `Both sweeps complete! Maximum subarray product is ${best}.`,
          vars: { pref, suff, best },
          pseudoLine: 7,
          cppLine: 16,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: best
        });

        return steps;
      }
    }
  ],
  slips: [
    'Resetting `pref = 1` immediately when `nums[i] == 0` BEFORE updating `best`, which misses `0` as the answer on arrays like `[-2, 0, -1]`.',
    'Tracking only `curMax` (like Kadane\'s sum) without `curMin`, which forgets a large negative product right before another negative flips its sign.',
    'Updating `curMax` before computing `curMin` without swapping or saving the old `curMax`, which uses the already-overwritten `curMax` inside `curMin`.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Both the max/min state pass and the prefix/suffix pass inspect each element once.',
    space: '$O(1)$',
    spaceExplain: 'Only three scalar variables are stored alongside the loop index.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-product-subarray-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-product-subarray'
  }
};
