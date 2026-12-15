import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'find-the-repeating-and-missing-number',
  topic: 'arrays',
  title: 'Find the repeating and missing number',
  summary: 'Given an array of $n$ integers drawn from $1..n$ where one number appears twice and one is missing, return `[repeating, missing]`.',
  defaultNumbers: [3, 1, 2, 5, 3, 6],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const arr = Array.from({ length: n }, (_, i) => i + 1);
    const missIdx = Math.floor(Math.random() * n);
    let repIdx = Math.floor(Math.random() * (n - 1));
    if (repIdx >= missIdx) repIdx++;
    arr[missIdx] = arr[repIdx];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },
  expected(input) {
    const n = input.length;
    const cnt = new Array(n + 1).fill(0);
    for (const x of input) cnt[x]++;
    let rep = -1;
    let miss = -1;
    for (let v = 1; v <= n; v++) {
      if (cnt[v] === 2) rep = v;
      else if (cnt[v] === 0) miss = v;
    }
    return [rep, miss];
  },
  art: {
    // Shows: slots 1..6 where slot 3 holds two tiles (repeating) and slot 4 is empty (missing)
    why:
      box(16, 42, 26, 28, 'sage') +
      box(48, 42, 26, 28, 'sage') +
      box(80, 34, 26, 36, 'clay') +
      box(112, 42, 26, 28, 'sand') +
      box(144, 42, 26, 28, 'sage') +
      box(176, 42, 26, 28, 'sage') +
      label(29, 60, '1') +
      label(61, 60, '2') +
      label(93, 56, '3,3') +
      label(125, 60, '?') +
      label(157, 60, '5') +
      label(189, 60, '6') +
      L('M93 28Q109 12 125 36', 'stroke-dasharray="3 3"') +
      travel('M93 28Q109 12 125 36', 'clay', '2.8s') +
      label(110, 96, 'one doubled, one missing') +
      label(110, 116, 'spot both in O(1) space'),
    // Shows: two algebra scales (sum difference and square-sum difference) feeding into R and M
    story:
      box(18, 20, 82, 28, 'blue') +
      box(18, 62, 82, 28, 'sage') +
      label(59, 38, 'R - M = d1') +
      label(59, 80, 'R² - M² = d2') +
      L('M100 34H132M100 76H132M132 34V76M132 55H148') +
      box(148, 38, 56, 34, 'clay') +
      label(176, 59, 'R, M') +
      travel('M100 34H132V55H148', 'blue', '3.0s') +
      label(110, 114, 'two equations, two unknowns'),
    // Shows: one sum equation R - M = -1 with multiple pairs that fit, asking what extra clue is needed
    guess:
      box(30, 22, 160, 26, 'blue') +
      label(110, 39, 'sum(nums) - sum(1..n) = -1') +
      box(22, 66, 52, 24, 'sand') +
      box(84, 66, 52, 24, 'sand') +
      box(146, 66, 52, 24, 'sand') +
      label(48, 82, '(1, 2)?') +
      label(110, 82, '(3, 4)?') +
      label(172, 82, '(5, 6)?') +
      label(110, 114, 'is one sum enough?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int n = static_cast<int>(a.size());',
    '    vector<int> cnt(n + 1, 0);',
    '    for (int x : a) ++cnt[x];',
    '    int rep = -1, miss = -1;',
    '    for (int v = 1; v <= n; ++v) {',
    '      if (cnt[v] == 2) rep = v;',
    '      else if (cnt[v] == 0) miss = v;',
    '    }',
    '    return vector<int>{rep, miss};',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {1, 1},',
    '    {2, 2},',
    '    {3, 1, 2, 5, 3, 6},',
    '    {1, 2, 3, 4, 4},',
    '    {5, 4, 3, 2, 2},',
    '    {4, 3, 6, 2, 1, 1}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (findMissingRepeatingNumbers(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 2 + rand() % 80;',
    '    vector<int> a(n);',
    '    for (int i = 0; i < n; ++i) a[i] = i + 1;',
    '    int missIdx = rand() % n;',
    '    int repIdx = rand() % (n - 1);',
    '    if (repIdx >= missIdx) ++repIdx;',
    '    a[missIdx] = a[repIdx];',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (findMissingRepeatingNumbers(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Solving for two unknown defects in a single pass shows how simple algebra and bitwise XOR can replace an entire hash table.',
    uses: [
      {
        title: 'Packet and sequence-number audits',
        detail: 'When numbered frames $1..n$ arrive out of order, checksums detect a duplicated and dropped packet in constant memory.'
      },
      {
        title: 'Two-equation checksum design',
        detail: 'Using two independent aggregates (sum and sum of squares, or XOR and bit-splitting) is the same principle behind multi-symbol error-correcting codes.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'When only one number is missing from $1..n$, a single sum or XOR reveals it immediately. With two unknowns — one repeating $R$ and one missing $M$ — one summary only gives their difference $R - M$ (or their XOR $R \\oplus M$). You need a second independent clue: either the sum of squares $R^2 - M^2$ to form two linear equations, or a differing bit of $R \\oplus M$ to split the universe into two single-unknown halves.'
  },
  guessFirst: {
    question: 'If `sum(nums) - sum(1..n)` equals `-1`, why is that single number NOT enough to identify `[repeating, missing]`?',
    choices: [
      'Because `-1 = R - M` fits every adjacent pair `(1, 2)`, `(2, 3)`, `(3, 4)`, etc. — two unknowns need two independent equations',
      'Because sums can be negative when $R < M$',
      'Because the array is unsorted'
    ],
    correctIndex: 0,
    explanation: 'Knowing $R - M = -1$ tells you $M = R + 1$, but leaves $n - 1$ possible pairs. Adding the sum of squares gives $R^2 - M^2 = (R - M)(R + M)$, which pins down $R + M$ and uniquely solves both $R$ and $M$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-array',
      name: 'Frequency array',
      wasteful: null,
      idea: 'Allocate an array `count[1..n]` initialized to `0`, tally each element of `nums`, then scan `1..n` for the value with count `2` (repeating) and count `0` (missing).',
      hasCallStack: false,
      pseudo: [
        'count = array of size n + 1 filled with 0',
        'for each x in nums:',
        '  count[x] = count[x] + 1',
        'repeating = -1, missing = -1',
        'for v from 1 to n:',
        '  if count[v] == 2: repeating = v',
        '  else if count[v] == 0: missing = v',
        'return [repeating, missing]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findMissingRepeatingNumbers(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> count(n + 1, 0);',
        '    for (int x : nums) {',
        '        ++count[x];',
        '    }',
        '    int repeating = -1, missing = -1;',
        '    for (int v = 1; v <= n; ++v) {',
        '        if (count[v] == 2) repeating = v;',
        '        else if (count[v] == 0) missing = v;',
        '    }',
        '    return {repeating, missing};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we spot both the duplicated and missing number directly?',
          answer: 'Count how many times each number from $1$ to $n$ appears: the one with count $2$ is repeating, and the one with count $0$ is missing.',
          code: [
            'tally counts of 1..n, then pick count == 2 and count == 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (tally loop & scan loop)',
          question: 'What two loops do we need?',
          answer: 'First loop over `nums` to increment counts; second loop over `v = 1..n` to read off the two answers.',
          code: [
            'for each x in nums:',
            '  increment count[x]',
            'for v from 1 to n:',
            '  check count[v] for 2 or 0'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does each pass update its state?',
          answer: 'Pass 1 adds `1` to `count[x]`. Pass 2 checks if `count[v]` is `2` or `0` and saves `v`.',
          code: [
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must `count` have size `n + 1` instead of `n`?',
          answer: 'Values are $1$-indexed ($1..n$), so size `n + 1` lets us index `count[v]` directly without subtracting `1`.',
          code: [
            'count = array of size n + 1 filled with 0',
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'repeating = -1, missing = -1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v'
          ],
          added: [0, 3]
        },
        {
          label: '5. The decision (exact counts)',
          question: 'Can any value in `1..n` have count other than `0`, `1`, or `2`?',
          answer: 'No: exactly one value has count `2`, one has count `0`, and all other $n - 2$ values have count `1`.',
          code: [
            'count = array of size n + 1 filled with 0',
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'repeating = -1, missing = -1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v'
          ],
          added: [5, 6]
        },
        {
          label: '6. The edges (bounds & return order)',
          question: 'What order must the return pair be in, and why does `v` start at `1`?',
          answer: 'Start `v` at `1` (ignoring unused `count[0]`) through `n` inclusive, and return `[repeating, missing]` in that exact order.',
          code: [
            'count = array of size n + 1 filled with 0',
            'for each x in nums:',
            '  count[x] = count[x] + 1',
            'repeating = -1, missing = -1',
            'for v from 1 to n:',
            '  if count[v] == 2: repeating = v',
            '  else if count[v] == 0: missing = v',
            'return [repeating, missing]'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const count = new Array(n + 1).fill(0);
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        const countTray = (activeVal = -1) => ({
          label: 'count[1..n]',
          items: Array.from({ length: n }, (_, k) => ({
            id: `c-${k + 1}`,
            val: `${k + 1}:${count[k + 1]}`
          })),
          active: activeVal >= 1 ? [activeVal - 1] : []
        });

        steps.push({
          items: snap(),
          trays: [countTray()],
          say: `Create count[1..${n}] initialized to 0.`,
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
          const x = arr[i].val;
          count[x]++;
          steps.push({
            items: snap(),
            trays: [countTray(x)],
            say: `Read nums[${i}] = ${x}. Increment count[${x}] to ${count[x]}.`,
            vars: { i, x, count: count[x] },
            pseudoLine: 2,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        let rep = -1;
        let miss = -1;
        for (let v = 1; v <= n; v++) {
          if (count[v] === 2) rep = v;
          else if (count[v] === 0) miss = v;
          if (count[v] !== 1) {
            steps.push({
              items: snap(),
              trays: [countTray(v)],
              say: count[v] === 2
                ? `count[${v}] == 2 -> repeating is ${v}!`
                : `count[${v}] == 0 -> missing is ${v}!`,
              vars: { v, repeating: rep, missing: miss },
              pseudoLine: count[v] === 2 ? 5 : 6,
              cppLine: count[v] === 2 ? 11 : 12,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              special: {}
            });
          }
        }

        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === rep) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          trays: [countTray()],
          say: `Done! Repeating = ${rep}, Missing = ${miss}. Return [${rep}, ${miss}].`,
          vars: { repeating: rep, missing: miss },
          pseudoLine: 7,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: [rep, miss]
        });

        return steps;
      }
    },
    {
      id: 'sum-equations',
      name: 'Sum & square-sum math',
      wasteful: 'The frequency array uses $O(n)$ extra memory when two running totals are enough to solve for both numbers.',
      idea: 'Compute the difference between the actual and expected sum ($R - M$) and sum of squares ($R^2 - M^2$). Dividing gives $R + M$, which immediately solves both $R$ and $M$.',
      hasCallStack: false,
      pseudo: [
        'S = 0, S2 = 0',
        'for each x in nums:',
        '  S = S + x',
        '  S2 = S2 + x * x',
        'Sn = n * (n + 1) / 2',
        'S2n = n * (n + 1) * (2 * n + 1) / 6',
        'd1 = S - Sn            // R - M',
        'd2 = S2 - S2n          // R^2 - M^2',
        'sumRM = d2 / d1        // R + M',
        'repeating = (d1 + sumRM) / 2',
        'missing = repeating - d1',
        'return [repeating, missing]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findMissingRepeatingNumbers(const vector<int>& nums) {',
        '    long long n = static_cast<long long>(nums.size());',
        '    long long S = 0, S2 = 0;',
        '    for (int x : nums) {',
        '        S += x;',
        '        S2 += 1LL * x * x;',
        '    }',
        '    long long Sn = n * (n + 1) / 2;',
        '    long long S2n = n * (n + 1) * (2 * n + 1) / 6;',
        '    long long d1 = S - Sn;',
        '    long long d2 = S2 - S2n;',
        '    long long sumRM = d2 / d1;',
        '    long long repeating = (d1 + sumRM) / 2;',
        '    long long missing = repeating - d1;',
        '    return {static_cast<int>(repeating), static_cast<int>(missing)};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can two arithmetic totals pin down two unknown numbers $R$ and $M$?',
          answer: 'Compare the array\'s sum and sum of squares against the known formulas for $1..n$; that gives $R - M$ and $R^2 - M^2$, which solve directly for $R$ and $M$.',
          code: [
            'use sum and sum-of-squares differences to solve for R and M'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single accumulation loop)',
          question: 'How many passes over `nums` are needed to gather both sums?',
          answer: 'Just one loop: accumulate `S` and `S2` together as you read each element.',
          code: [
            'for each x in nums:',
            '  add x to S and x * x to S2',
            'solve for repeating and missing from S, S2, Sn, S2n'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What exact updates happen for each `x` in `nums`?',
          answer: 'Add `x` into `S`, and add `x * x` (using 64-bit math in C++) into `S2`.',
          code: [
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What two accumulators start at `0`, and what differences do we compute after the loop?',
          answer: 'Start `S = 0, S2 = 0`. Afterward compute `d1 = S - Sn` ($R - M$) and `d2 = S2 - S2n` ($R^2 - M^2$).',
          code: [
            'S = 0, S2 = 0',
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6',
            'd1 = S - Sn            // R - M',
            'd2 = S2 - S2n          // R^2 - M^2'
          ],
          added: [0, 6, 7]
        },
        {
          label: '5. The decision (algebraic cancellation)',
          question: 'Since $R^2 - M^2 = (R - M)(R + M)$, how do we isolate $R$ and $M$?',
          answer: 'Divide `sumRM = d2 / d1` to get $R + M$. Adding $(R - M) + (R + M) = 2R$ gives `repeating = (d1 + sumRM) / 2`, and `missing = repeating - d1`.',
          code: [
            'S = 0, S2 = 0',
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6',
            'd1 = S - Sn            // R - M',
            'd2 = S2 - S2n          // R^2 - M^2',
            'sumRM = d2 / d1        // R + M',
            'repeating = (d1 + sumRM) / 2',
            'missing = repeating - d1'
          ],
          added: [8, 9, 10]
        },
        {
          label: '6. The edges (64-bit arithmetic & non-zero divisor)',
          question: 'Why is `d1` guaranteed never to be `0`, and why use `long long` in C++?',
          answer: 'Because $R \\ne M$, `d1 = R - M` is never zero. Using 64-bit `long long` prevents $n(n + 1)(2n + 1)$ from overflowing 32-bit `int` before returning `[repeating, missing]`.',
          code: [
            'S = 0, S2 = 0',
            'for each x in nums:',
            '  S = S + x',
            '  S2 = S2 + x * x',
            'Sn = n * (n + 1) / 2',
            'S2n = n * (n + 1) * (2 * n + 1) / 6',
            'd1 = S - Sn            // R - M',
            'd2 = S2 - S2n          // R^2 - M^2',
            'sumRM = d2 / d1        // R + M',
            'repeating = (d1 + sumRM) / 2',
            'missing = repeating - d1',
            'return [repeating, missing]'
          ],
          added: [11]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let S = 0;
        let S2 = 0;

        steps.push({
          items: snap(),
          say: 'Initialize running sum S = 0 and sum of squares S2 = 0.',
          vars: { n, S: 0, S2: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          S += x;
          S2 += x * x;
          steps.push({
            items: snap(),
            say: `Add nums[${i}] = ${x}: S becomes ${S}, S2 becomes ${S2} (+${x * x}).`,
            vars: { i, x, S, S2 },
            pseudoLine: [2, 3],
            cppLine: [7, 8],
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        const Sn = (n * (n + 1)) / 2;
        const S2n = (n * (n + 1) * (2 * n + 1)) / 6;
        const d1 = S - Sn;
        const d2 = S2 - S2n;
        steps.push({
          items: snap(),
          say: `Expected Sn = ${Sn}, S2n = ${S2n}. Differences: R - M = ${d1}, R² - M² = ${d2}.`,
          vars: { Sn, S2n, d1, d2 },
          note: `R - M = ${d1},  R² - M² = ${d2}`,
          pseudoLine: [4, 5, 6, 7],
          cppLine: [10, 11, 12, 13],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        const sumRM = d2 / d1;
        const rep = (d1 + sumRM) / 2;
        const miss = rep - d1;

        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === rep) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          say: `R + M = ${d2} / ${d1} = ${sumRM}. Solve: repeating = (${d1} + ${sumRM}) / 2 = ${rep}, missing = ${miss}.`,
          vars: { sumRM, repeating: rep, missing: miss },
          note: `R = ${rep},  M = ${miss}`,
          pseudoLine: [8, 9, 10, 11],
          cppLine: [14, 15, 16, 17],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: [rep, miss]
        });

        return steps;
      }
    },
    {
      id: 'xor-split',
      name: 'XOR bit partition',
      wasteful: 'Summing squares grows as $O(n^3)$ and can overflow even 64-bit integers for very large $n$.',
      idea: 'XOR all elements with $1..n$ to get $R \\oplus M$. Pick the rightmost $1$-bit where $R$ and $M$ differ, split all values into two buckets on that bit to isolate $R$ and $M$ separately, then check which one appears in `nums`.',
      hasCallStack: false,
      pseudo: [
        'xr = 0',
        'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
        'bit = xr & -xr',
        'b0 = 0, b1 = 0',
        'for each x in nums:',
        '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
        'for v from 1 to n:',
        '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v',
        'count = number of times b1 appears in nums',
        'if count == 2: return [b1, b0]',
        'return [b0, b1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findMissingRepeatingNumbers(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int xr = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        xr ^= nums[i] ^ (i + 1);',
        '    }',
        '    int bit = xr & -xr;',
        '    int b0 = 0, b1 = 0;',
        '    for (int x : nums) {',
        '        if (x & bit) b1 ^= x;',
        '        else b0 ^= x;',
        '    }',
        '    for (int v = 1; v <= n; ++v) {',
        '        if (v & bit) b1 ^= v;',
        '        else b0 ^= v;',
        '    }',
        '    int cnt = 0;',
        '    for (int x : nums) if (x == b1) ++cnt;',
        '    if (cnt == 2) return {b1, b0};',
        '    return {b0, b1};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can XOR isolate $R$ and $M$ without ever squaring a number?',
          answer: 'XOR cancels every normal number leaving $R \\oplus M$. Any bit set to `1` in $R \\oplus M$ separates $R$ and $M$ into two disjoint groups, each cancelling down to one of them.',
          code: [
            'XOR all values with 1..n to get R ^ M, split by a differing bit to isolate R and M'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (XOR pass, bucket pass, identify pass)',
          question: 'What three linear passes make up the XOR method?',
          answer: 'Pass 1 computes `xr = R ^ M`; pass 2 XORs `nums` and `1..n` into two buckets `b0` and `b1`; pass 3 checks which bucket value is the repeating one.',
          code: [
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'split nums and 1..n into buckets b0 and b1 by a differing bit',
            'check which of b0, b1 appears twice in nums'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we pick a bit where $R$ and $M$ differ, and how do we route each number?',
          answer: '`bit = xr & -xr` isolates the lowest `1`-bit of `xr`. Every number with `(v & bit) != 0` XORs into `b1`; the rest XOR into `b0`.',
          code: [
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v'
          ],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial values do `xr`, `b0`, and `b1` start at?',
          answer: 'All three start at `0`, because `0` is the identity for XOR (`a ^ 0 == a`).',
          code: [
            'xr = 0',
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'b0 = 0, b1 = 0',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v'
          ],
          added: [0, 3]
        },
        {
          label: '5. The decision (telling repeating from missing)',
          question: 'After bucketing, `{b0, b1}` equals `{R, M}`, but XOR is symmetric. How do we tell which is repeating?',
          answer: 'Count how many times `b1` appears in `nums`: if it appears `2` times then `b1` is repeating and `b0` is missing; otherwise `b0` is repeating and `b1` is missing.',
          code: [
            'xr = 0',
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'b0 = 0, b1 = 0',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v',
            'count = number of times b1 appears in nums',
            'if count == 2: return [b1, b0]'
          ],
          added: [8, 9]
        },
        {
          label: '6. The edges (why bit is always non-zero & zero overflow)',
          question: 'Why is `xr` guaranteed non-zero, and why can this never overflow?',
          answer: 'Because $R \\ne M$, at least one bit differs so `xr != 0` and `bit > 0`. XOR never grows beyond the bit width of $n$, and if `b1` is not repeating we return `[b0, b1]`.',
          code: [
            'xr = 0',
            'for i from 0 to n - 1: xr = xr ^ nums[i] ^ (i + 1)',
            'bit = xr & -xr',
            'b0 = 0, b1 = 0',
            'for each x in nums:',
            '  if (x & bit) != 0: b1 = b1 ^ x else: b0 = b0 ^ x',
            'for v from 1 to n:',
            '  if (v & bit) != 0: b1 = b1 ^ v else: b0 = b0 ^ v',
            'count = number of times b1 appears in nums',
            'if count == 2: return [b1, b0]',
            'return [b0, b1]'
          ],
          added: [10]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let xr = 0;
        steps.push({
          items: snap(),
          say: 'Start with xr = 0. XOR every nums[i] and (i + 1) to cancel all normal numbers.',
          vars: { n, xr: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          xr ^= arr[i].val ^ (i + 1);
          steps.push({
            items: snap(),
            say: `XOR with nums[${i}] (${arr[i].val}) and ${i + 1} -> xr = ${xr}.`,
            vars: { i, xr },
            pseudoLine: 1,
            cppLine: 7,
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            pointers: { i }
          });
        }

        const bit = xr & -xr;
        steps.push({
          items: snap(),
          say: `xr = R ^ M = ${xr}. Lowest differing bit is ${bit} (binary ${bit.toString(2)}).`,
          vars: { xr, bit },
          note: `R ^ M = ${xr},  differing bit = ${bit}`,
          pseudoLine: 2,
          cppLine: 9,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let b0 = 0;
        let b1 = 0;
        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if ((x & bit) !== 0) b1 ^= x;
          else b0 ^= x;
        }
        steps.push({
          items: snap(),
          say: `Partition nums by bit ${bit}: b0 = ${b0}, b1 = ${b1}.`,
          vars: { bit, b0, b1 },
          pseudoLine: [4, 5],
          cppLine: [11, 12, 13],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let v = 1; v <= n; v++) {
          if ((v & bit) !== 0) b1 ^= v;
          else b0 ^= v;
        }
        steps.push({
          items: snap(),
          say: `Partition 1..${n} by bit ${bit}: pairs cancel, leaving b0 = ${b0} and b1 = ${b1}!`,
          vars: { bit, b0, b1 },
          note: `{R, M} = {${b0}, ${b1}}`,
          pseudoLine: [6, 7],
          cppLine: [15, 16, 17],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let cnt = 0;
        for (const it of arr) if (it.val === b1) cnt++;
        const rep = cnt === 2 ? b1 : b0;
        const miss = cnt === 2 ? b0 : b1;
        const foundIdx = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === rep) foundIdx.push(i);
        }

        steps.push({
          items: snap(),
          say: `${b1} appears ${cnt} time(s) in nums -> repeating = ${rep}, missing = ${miss}.`,
          vars: { b0, b1, countOfB1: cnt, repeating: rep, missing: miss },
          pseudoLine: cnt === 2 ? 9 : 10,
          cppLine: cnt === 2 ? 21 : 22,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIdx,
          special: {},
          result: [rep, miss]
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using 32-bit `int` for `n * (n + 1) * (2 * n + 1) / 6` in the math approach, which overflows for $n > 1{,}000$.',
    'Returning `[missing, repeating]` instead of `[repeating, missing]` — always verify which of the two XOR buckets appears twice in `nums`.',
    'Forgetting to XOR with `1..n` in addition to `nums` during the XOR bucket split.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Both the sum-equations and XOR-partition methods scan the array a constant number of times.',
    space: '$O(1)$',
    spaceExplain: 'Only a handful of scalar accumulators are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-repeating-and-missing-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/find-the-missing-and-repeating-numbers-in-an-array'
  }
};
