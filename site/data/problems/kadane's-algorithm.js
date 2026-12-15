import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: "kadane's-algorithm",
  topic: 'arrays',
  title: "Kadane's Algorithm",
  summary: 'Find the largest possible sum of any non-empty contiguous subarray in an integer array, including arrays with negative numbers.',
  defaultNumbers: [-2, 1, -3, 4, -1, 2, 1],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => -(1 + Math.floor(Math.random() * 9)));
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 17) - 8);
  },
  expected(input) {
    if (!input.length) return 0;
    let cur = input[0];
    let best = input[0];
    for (let i = 1; i < input.length; i++) {
      cur = Math.max(input[i], cur + input[i]);
      best = Math.max(best, cur);
    }
    return best;
  },
  art: {
    // Shows: positive and negative tiles where a highlighted contiguous slice gives the peak total
    why:
      bars([24, 18, 30, 56, 20, 44, 34], ['clay', '', 'clay', 'sage', 'sage', 'sage', 'sage'], { x0: 22, baseY: 96, w: 18, gap: 8 }) +
      L('M100 22H196', 'stroke-dasharray="3 3"') +
      dot(100, 22, 'sage', 3.5) +
      dot(196, 22, 'sage', 3.5) +
      label(148, 16, 'best contiguous slice') +
      label(110, 118, 'drop negative prefixes'),
    // Shows: a running sum line dipping below zero, then resetting cleanly to start a higher climb
    story:
      L('M18 76H202', 'stroke-dasharray="3 3"') +
      L('M24 64L56 88L88 94') +
      L('M88 94L96 76', 'stroke-dasharray="2 2"') +
      L('M96 76L130 42L160 52L192 22') +
      dot(88, 94, 'clay', 4) +
      dot(192, 22, 'sage', 4) +
      travel('M96 76L130 42L160 52L192 22', 'sage', '3.0s') +
      label(52, 108, 'sum < 0: reset') +
      label(152, 118, 'start fresh at x'),
    // Shows: an all-negative array with four clay boxes and a question mark for the best subarray sum
    guess:
      box(24, 38, 36, 30, 'clay') +
      box(68, 38, 36, 30, 'clay') +
      box(112, 38, 36, 30, 'clay') +
      box(156, 38, 36, 30, 'clay') +
      label(42, 57, '-5') +
      label(86, 57, '-2') +
      label(130, 57, '-8') +
      label(174, 57, '-3') +
      label(110, 96, 'best non-empty sum = ?') +
      label(110, 116, 'what if best starts at 0?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <climits>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    if (a.empty()) return 0;',
    '    int best = INT_MIN;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      int s = 0;',
    '      for (int j = i; j < n; ++j) {',
    '        s += a[j];',
    '        if (s > best) best = s;',
    '      }',
    '    }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {-5},',
    '    {-5, -2, -8, -3},',
    '    {1, 2, 3, 4},',
    '    {-2, 1, -3, 4, -1, 2, 1, -5, 4},',
    '    {0, 0, 0},',
    '    {-1, 0, -2},',
    '    {5, -4, 5}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (maxSubArray(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 30;',
    '    vector<int> a(n);',
    '    bool allNeg = (t < 30);',
    '    for (int& x : a) x = allNeg ? -(1 + rand() % 20) : (rand() % 41 - 20);',
    '    if (maxSubArray(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Deciding at each step whether past baggage helps or hurts turns a quadratic search into a single linear sweep.',
    uses: [
      {
        title: 'Best winning streak in time-series data',
        detail: 'Given daily net gains and losses, finding the single contiguous window with the highest total gain uses this exact scan.'
      },
      {
        title: 'Signal and DNA sequence scoring',
        detail: 'Bioinformatics tools score each base positive or negative and search for the highest-scoring contiguous segment in a long sequence.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'The problem originally grew out of pattern recognition in digital images: researchers wanted the brightest rectangular patch in a grid of positive and negative pixel scores. Solving the 1D version in linear time was the key breakthrough — because a negative running sum can never help any future element, you can discard it on the spot and start fresh.'
  },
  guessFirst: {
    question: 'Suppose the array is all negative: `[-5, -2, -8, -3]`. What should the maximum non-empty subarray sum be, and what breaks if you initialize `best = 0`?',
    choices: [
      '`-2`, and initializing `best = 0` wrongly returns `0` (an empty subarray)',
      '`0`, because you can always drop every negative number',
      '`-18`, because you must include all elements'
    ],
    correctIndex: 0,
    explanation: 'A non-empty subarray must contain at least one element. The single-element subarray `[-2]` has sum `-2`, which beats every other slice. Starting `best` at `0` would hide `-2` behind `0`.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'All subarrays',
      wasteful: null,
      idea: 'Try every possible start index $i$, extend the end index $j$ from $i$ to $n - 1$ while accumulating the running sum, and record the largest sum seen.',
      hasCallStack: false,
      pseudo: [
        'best = -infinity',
        'for i from 0 to n - 1:',
        '  sum = 0',
        '  for j from i to n - 1:',
        '    sum = sum + nums[j]',
        '    best = max(best, sum)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int maxSubArray(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int n = static_cast<int>(nums.size());',
        '    int best = INT_MIN;',
        '    for (int i = 0; i < n; ++i) {',
        '        int sum = 0;',
        '        for (int j = i; j < n; ++j) {',
        '            sum += nums[j];',
        '            best = max(best, sum);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the most direct way to guarantee we find the best contiguous subarray?',
          answer: 'Compute the sum of every possible contiguous slice `(i..j)` and keep the largest sum.',
          code: [
            'try every contiguous slice from i to j and keep the largest sum'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'How do we visit every start-end pair `(i, j)` with $i \\le j$?',
          answer: 'Use an outer loop for the start index `i` and an inner loop for the end index `j` from `i` to `n - 1`.',
          code: [
            'for i from 0 to n - 1:',
            '  for j from i to n - 1:',
            '    compute sum of nums[i..j] and update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we avoid a third loop to sum `nums[i..j]` from scratch?',
          answer: 'Carry `sum` forward as `j` moves right: each step just adds `nums[j]` to `sum`.',
          code: [
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    update best with sum'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial value should `best` have before the loops start?',
          answer: 'Start `best` at $-\\infty$ (`INT_MIN` in C++) so even an all-negative array updates `best` properly.',
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    update best with sum'
          ],
          added: [0]
        },
        {
          label: '5. The decision (update best)',
          question: 'When should `best` change inside the inner loop?',
          answer: 'Whenever the current slice sum `sum` exceeds `best`: `best = max(best, sum)`.',
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    best = max(best, sum)'
          ],
          added: [5]
        },
        {
          label: '6. The edges (single-element slices & negatives)',
          question: 'Does starting `j` at `i` cover single-element subarrays and all-negative inputs?',
          answer: 'Yes: when `j == i`, `sum` equals `nums[i]`, so every single element is tested before `return best`.',
          code: [
            'best = -infinity',
            'for i from 0 to n - 1:',
            '  sum = 0',
            '  for j from i to n - 1:',
            '    sum = sum + nums[j]',
            '    best = max(best, sum)',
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
          say: 'Initialize best = -infinity. We will test every contiguous subarray nums[i..j].',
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
          let sum = 0;
          for (let j = i; j < n; j++) {
            sum += arr[j].val;
            const improved = sum > best;
            if (improved) {
              best = sum;
              bestL = i;
              bestR = j;
            }
            const sliceIdx = [];
            for (let k = i; k <= j; k++) sliceIdx.push(k);
            steps.push({
              items: snap(),
              say: improved
                ? `Subarray [${i}..${j}] has sum ${sum} — new best!`
                : `Subarray [${i}..${j}] has sum ${sum} (best stays ${best}).`,
              vars: { i, j, sum, best },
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
          say: `All subarrays checked. Maximum subarray sum is ${best} on [${bestL}..${bestR}].`,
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
      id: 'kadane',
      name: 'Drop negative prefixes',
      wasteful: 'Testing every `(i, j)` pair takes $O(n^2)$ time because it keeps extending prefixes whose sum is already negative.',
      idea: 'Walk once from left to right tracking `cur`, the best subarray sum ending at the current index. If `cur` before adding `x` is negative, start fresh at `x`; otherwise extend `cur + x`.',
      hasCallStack: false,
      pseudo: [
        'cur = nums[0]',
        'best = nums[0]',
        'for i from 1 to n - 1:',
        '  cur = max(nums[i], cur + nums[i])',
        '  best = max(best, cur)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int maxSubArray(const vector<int>& nums) {',
        '    if (nums.empty()) return 0;',
        '    int cur = nums[0];',
        '    int best = nums[0];',
        '    for (int i = 1; i < static_cast<int>(nums.size()); ++i) {',
        '        cur = max(nums[i], cur + nums[i]);',
        '        best = max(best, cur);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When standing at element `x`, when is it better to start a new subarray at `x` instead of extending the previous one?',
          answer: 'Whenever the running sum before `x` is negative — adding a negative prefix only drags `x` down.',
          code: [
            'walk left to right; either extend the current slice or restart fresh at x'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many passes over `nums` do we need?',
          answer: 'Just one pass: inspect each index `i` once from left to right.',
          code: [
            'for i from 1 to n - 1:',
            '  decide whether to extend or restart at nums[i]',
            '  update best'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What two candidate sums compete to be the best subarray ending at `i`?',
          answer: 'Starting fresh (`nums[i]`) versus extending the previous best ending at `i - 1` (`cur + nums[i]`).',
          code: [
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  update best with cur'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `cur` and `best` start as before index `1`?',
          answer: 'Both start at `nums[0]`, representing the single-element subarray `[0..0]`.',
          code: [
            'cur = nums[0]',
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  update best with cur'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (record best)',
          question: 'Why do we need `best` in addition to `cur`?',
          answer: '`cur` only tracks the best subarray ending at the current index `i`, which might shrink later; `best` remembers the overall peak.',
          code: [
            'cur = nums[0]',
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  best = max(best, cur)'
          ],
          added: [4]
        },
        {
          label: '6. The edges (all negative & length 1)',
          question: 'What happens if `n == 1` or every element in `nums` is negative?',
          answer: 'If `n == 1`, the loop runs 0 times and returns `nums[0]`. If all elements are negative, `cur` restarts at each `nums[i]` and `best` captures the least negative element.',
          code: [
            'cur = nums[0]',
            'best = nums[0]',
            'for i from 1 to n - 1:',
            '  cur = max(nums[i], cur + nums[i])',
            '  best = max(best, cur)',
            'return best'
          ],
          added: [5]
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
            pseudoLine: 5,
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

        let cur = arr[0].val;
        let best = arr[0].val;
        let curL = 0;
        let bestL = 0;
        let bestR = 0;

        steps.push({
          items: snap(),
          say: `Start with nums[0] = ${cur}. Both cur and best begin at ${cur}.`,
          vars: { i: 0, cur, best },
          pseudoLine: [0, 1],
          cppLine: [6, 7],
          active: [0],
          compare: [],
          swapping: [],
          sorted: [],
          special: { 0: 'cur' },
          pointers: { i: 0 },
          range: [0, 0]
        });

        for (let i = 1; i < n; i++) {
          const x = arr[i].val;
          const restarted = x > cur + x;
          if (restarted) {
            cur = x;
            curL = i;
          } else {
            cur = cur + x;
          }
          const improved = cur > best;
          if (improved) {
            best = cur;
            bestL = curL;
            bestR = i;
          }
          const sliceIdx = [];
          for (let k = curL; k <= i; k++) sliceIdx.push(k);
          steps.push({
            items: snap(),
            say: restarted
              ? `At i = ${i} (${x}): previous sum was negative, so restart at ${x}. ${improved ? `New best = ${best}!` : `best stays ${best}.`}`
              : `At i = ${i} (${x}): extend slice [${curL}..${i}] to cur = ${cur}. ${improved ? `New best = ${best}!` : `best stays ${best}.`}`,
            vars: { i, cur, best },
            pseudoLine: improved ? [3, 4] : 3,
            cppLine: improved ? [9, 10] : 9,
            active: sliceIdx,
            compare: [i],
            swapping: [],
            sorted: [],
            special: { [curL]: 'start' },
            pointers: { i },
            range: [curL, i]
          });
        }

        const foundIdx = [];
        for (let k = bestL; k <= bestR; k++) foundIdx.push(k);
        steps.push({
          items: snap(),
          say: `Done in one pass! Maximum subarray sum is ${best} on [${bestL}..${bestR}].`,
          vars: { cur, best },
          pseudoLine: 5,
          cppLine: 12,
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
    }
  ],
  slips: [
    'Initializing `best = 0` instead of `nums[0]` (or `-infinity`), which returns `0` instead of the largest element when every number is negative.',
    'Resetting `cur = 0` before updating `best`, which hides negative peaks in an all-negative array.',
    'Confusing subarray (must be contiguous) with subsequence (can skip elements).'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each element is visited once with two constant-time `max` operations.',
    space: '$O(1)$',
    spaceExplain: 'Only `cur`, `best`, and the loop index are stored.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/kadane's-algorithm",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/kadanes-algorithm'
  }
};
