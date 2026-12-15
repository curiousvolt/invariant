import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'find-missing-number',
  topic: 'arrays',
  title: 'Find missing number',
  summary: 'Given $n$ distinct integers taken from $0$ through $n$, find the single value that was left out.',
  defaultNumbers: [3, 0, 1, 5, 2],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const missing = Math.floor(Math.random() * (n + 1));
    const arr = [];
    for (let v = 0; v <= n; v++) {
      if (v !== missing) arr.push(v);
    }
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  },
  expected(input) {
    const n = input.length;
    const expectedSum = (n * (n + 1)) / 2;
    let actualSum = 0;
    for (const x of input) actualSum += x;
    return expectedSum - actualSum;
  },
  art: {
    // Shows: numbered slots 0..5 with one dashed empty slot in clay and a sum/XOR check pointing at the gap
    why:
      box(14, 48, 28, 30, 'sage') +
      box(48, 48, 28, 30, 'sage') +
      box(82, 48, 28, 30, 'sage') +
      box(116, 48, 28, 30, 'sage') +
      box(150, 48, 28, 30, 'clay') +
      box(184, 48, 28, 30, 'sage') +
      label(28, 67, '0') +
      label(62, 67, '1') +
      label(96, 67, '2') +
      label(130, 67, '3') +
      label(164, 67, '?') +
      label(198, 67, '5') +
      L('M28 40Q110 14 164 42', 'stroke-dasharray="3 3"') +
      travel('M28 40Q110 14 164 42', 'clay', '3.2s') +
      label(110, 108, 'one missing from 0..n'),
    // Shows: paired bits cancelling out with XOR while one unpaired value survives to the right
    story:
      box(20, 22, 34, 24, 'blue') +
      box(20, 56, 34, 24, 'blue') +
      label(37, 38, 'a') +
      label(37, 72, 'a') +
      L('M54 34H84M54 68H84M84 34V68M84 51H112') +
      box(112, 39, 30, 24, 'sand') +
      label(127, 55, '0') +
      box(164, 39, 36, 24, 'sage') +
      label(182, 55, 'miss') +
      L('M142 51H164', 'stroke-dasharray="3 3"') +
      travel('M54 34H84V51H112', 'blue', '3.0s') +
      label(110, 108, 'a XOR a = 0 leaves the lone value'),
    // Shows: two identical pairs entering an XOR gate and one unpaired number entering beside them
    guess:
      box(18, 20, 38, 22, 'blue') +
      box(18, 50, 38, 22, 'blue') +
      box(18, 80, 38, 22, 'clay') +
      label(37, 35, 'x') +
      label(37, 65, 'x') +
      label(37, 95, 'y') +
      L('M56 31H104M56 61H104M56 91H104M104 31V91M104 61H136') +
      box(136, 45, 62, 32, 'sand') +
      label(167, 65, 'XOR = ?') +
      dot(104, 61, 'sage') +
      label(110, 118, 'every pair cancels')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long n = static_cast<long long>(a.size());',
    '    long long total = n * (n + 1) / 2;',
    '    for (int x : a) total -= x;',
    '    return static_cast<int>(total);',
    '  };',
    '  vector<vector<int>> fixed = {{0}, {1}, {0, 1}, {1, 0}, {3, 0, 1}, {3, 0, 1, 5, 2}, {0, 1, 2, 3, 4}};',
    '  for (const auto& a : fixed) {',
    '    if (missingNumber(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 40;',
    '    int miss = rand() % (n + 1);',
    '    vector<int> a;',
    '    for (int v = 0; v <= n; ++v) if (v != miss) a.push_back(v);',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (missingNumber(a) != miss) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When a sequence has a known complete set, comparing the whole against what arrived lets you spot a single gap without sorting or storing a lookup table.',
    uses: [
      {
        title: 'Detecting dropped packets or sequence IDs',
        detail: 'Network streams and log batches stamp items with consecutive numbers $0, 1, \\dots, n$; a running checksum spots a missing ID in $O(1)$ memory.'
      },
      {
        title: 'Parity recovery in storage',
        detail: 'XOR parity blocks store the bitwise XOR of several data blocks so that if any one block disappears, XORing the survivors reconstructs it exactly.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'The same self-cancelling rule $a \\oplus a = 0$ powers parity recovery in redundant disk arrays (RAID). Instead of storing a full duplicate of every drive, one extra parity drive stores the XOR of all data drives. If any single drive fails, XORing the remaining drives with the parity drive cancels every surviving bit and recovers the missing drive.'
  },
  guessFirst: {
    question: 'If you XOR the numbers $0, 1, 2, 3, 4, 5$ with $3, 0, 1, 5, 2$ (in any order at all), what single value is left at the end?',
    choices: [
      '$4$ — the missing number, because every other number appears twice and cancels to $0$',
      '$0$ — because XORing both lists always zeroes everything out',
      'It depends on the order the numbers are shuffled in'
    ],
    correctIndex: 0,
    explanation: 'XOR is both commutative ($a \\oplus b = b \\oplus a$) and associative, and $a \\oplus a = 0$ while $a \\oplus 0 = a$. Every number except $4$ appears once in $0 \\dots 5$ and once in the array, so every pair cancels to $0$, leaving $0 \\oplus 4 = 4$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Linear search each',
      wasteful: null,
      idea: 'Try every candidate $x$ from $0$ to $n$. For each $x$, scan the entire array; the first $x$ that does not appear is the missing number.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'for x from 0 to n:',
        '  found = false',
        '  for i from 0 to n - 1:',
        '    if nums[i] == x:',
        '      found = true',
        '      break',
        '  if not found:',
        '    return x'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int missingNumber(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    for (int x = 0; x <= n; ++x) {',
        '        bool found = false;',
        '        for (int i = 0; i < n; ++i) {',
        '            if (nums[i] == x) {',
        '                found = true;',
        '                break;',
        '            }',
        '        }',
        '        if (!found) {',
        '            return x;',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the most direct way to check which number from $0$ to $n$ is missing?',
          answer: 'Check $0$, then $1$, then $2$, and so on up to $n$, stopping at the first number not in the array.',
          code: [
            'check each number from 0 to n until one is not in nums'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which candidates must our outer loop test?',
          answer: 'Every integer $x$ from $0$ through $n$ inclusive.',
          code: [
            'for x from 0 to n:',
            '  search for x in nums',
            '  if x is missing, return x'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we test whether a single candidate $x$ appears in `nums`?',
          answer: 'Scan index $i$ across `nums` and compare `nums[i]` against $x$.',
          code: [
            'for x from 0 to n:',
            '  for i from 0 to n - 1:',
            '    check if nums[i] == x',
            '  if x was not seen, return x'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What flag do we need before starting each inner scan?',
          answer: 'Store the array length $n$, and reset a boolean `found = false` at the start of each candidate $x$.',
          code: [
            'n = length of nums',
            'for x from 0 to n:',
            '  found = false',
            '  for i from 0 to n - 1:',
            '    check if nums[i] == x',
            '  if not found, return x'
          ],
          added: [0, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What happens the moment we find `nums[i] == x`, and what happens after the inner loop?',
          answer: 'Set `found = true` and `break` out of the inner loop early. After the loop, if `not found`, return $x$.',
          code: [
            'n = length of nums',
            'for x from 0 to n:',
            '  found = false',
            '  for i from 0 to n - 1:',
            '    if nums[i] == x:',
            '      found = true',
            '      break',
            '  if not found:',
            '    return x'
          ],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (bounds)',
          question: 'Why does $x$ go up to $n$ while $i$ stops at $n - 1$?',
          answer: 'There are $n$ elements indexed $0 \\dots n - 1$, but $n + 1$ possible values $0 \\dots n$ — so the missing number could be $0$ or $n$ itself.',
          code: [
            'n = length of nums',
            'for x from 0 to n:',
            '  found = false',
            '  for i from 0 to n - 1:',
            '    if nums[i] == x:',
            '      found = true',
            '      break',
            '  if not found:',
            '    return x'
          ],
          added: [1, 3]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const checked = [];

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers taken from $0$ to ${n}. Test each candidate $x$ one by one.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let x = 0; x <= n; x++) {
          let found = false;
          steps.push({
            items: snap(),
            say: `Search for candidate $x = ${x}$ in the array.`,
            vars: { n, x, found },
            pseudoLine: [1, 2],
            cppLine: [5, 6],
            active: [],
            compare: [],
            swapping: [],
            sorted: [...checked],
            special: {}
          });

          for (let i = 0; i < n; i++) {
            const match = arr[i].val === x;
            steps.push({
              items: snap(),
              say: match
                ? `nums[${i}] = ${arr[i].val} matches $x = ${x}$. Stop scanning for ${x}.`
                : `nums[${i}] = ${arr[i].val} is not ${x}. Keep looking.`,
              vars: { n, x, i, found: match },
              pseudoLine: match ? [4, 5, 6] : 4,
              cppLine: match ? [8, 9, 10] : 8,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [...checked],
              found: match ? [i] : [],
              pointers: { i },
              special: {}
            });
            if (match) {
              found = true;
              checked.push(i);
              break;
            }
          }

          if (!found) {
            steps.push({
              items: snap(),
              say: `Finished scanning and never saw ${x}. The missing number is ${x}!`,
              vars: { n, x, found: false },
              pseudoLine: [7, 8],
              cppLine: [13, 14],
              active: [],
              compare: [],
              swapping: [],
              sorted: [...checked],
              note: `Missing number = ${x}`,
              special: {},
              result: x
            });
            return steps;
          }
        }

        return steps;
      }
    },
    {
      id: 'sum',
      name: 'Sum formula',
      wasteful: 'Checking every candidate $0 \\dots n$ with a full scan does $O(n^2)$ comparisons when one sum reveals the gap.',
      idea: 'Compute the expected sum of $0 + 1 + \\dots + n = \\frac{n(n+1)}{2}$, then subtract the sum of `nums`. The leftover difference is the missing number.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'expectedSum = n * (n + 1) / 2',
        'actualSum = 0',
        'for each x in nums:',
        '  actualSum = actualSum + x',
        'return expectedSum - actualSum'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int missingNumber(const vector<int>& nums) {',
        '    long long n = static_cast<long long>(nums.size());',
        '    long long expectedSum = n * (n + 1) / 2;',
        '    long long actualSum = 0;',
        '    for (int x : nums) {',
        '        actualSum += x;',
        '    }',
        '    return static_cast<int>(expectedSum - actualSum);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'If you know the total weight of a full box and the weight of the box with one item missing, how do you find the missing weight?',
          answer: 'Subtract the actual sum of the array from the expected sum of $0$ through $n$.',
          code: [
            'subtract the array sum from the sum of 0..n'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'What loop do we need to compute the array sum?',
          answer: 'Walk once through every element `x` in `nums`.',
          code: [
            'compute expectedSum of 0..n',
            'for each x in nums:',
            '  add x to actualSum',
            'return expectedSum - actualSum'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What single update runs for each element `x`?',
          answer: 'Add `x` into `actualSum`.',
          code: [
            'compute expectedSum of 0..n',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which variables hold the two sums and the size?',
          answer: 'Store `n = length of nums`, `expectedSum = n * (n + 1) / 2`, and `actualSum = 0`.',
          code: [
            'n = length of nums',
            'expectedSum = n * (n + 1) / 2',
            'actualSum = 0',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (formula)',
          question: 'Why does `expectedSum - actualSum` always equal the exact missing value with no `if` statement needed?',
          answer: 'Every present number cancels out between `expectedSum` and `actualSum`, leaving only the single absent value.',
          code: [
            'n = length of nums',
            'expectedSum = n * (n + 1) / 2',
            'actualSum = 0',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [1, 5]
        },
        {
          label: '6. The edges (zero & overflow)',
          question: 'Does the formula still work if $0$ is missing, and what about large $n$?',
          answer: 'If $0$ is missing, `expectedSum == actualSum` so the difference is $0$. Use 64-bit integers (`long long`) in C++ so `n * (n + 1)` does not overflow.',
          code: [
            'n = length of nums',
            'expectedSum = n * (n + 1) / 2',
            'actualSum = 0',
            'for each x in nums:',
            '  actualSum = actualSum + x',
            'return expectedSum - actualSum'
          ],
          added: [1, 5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const expectedSum = (n * (n + 1)) / 2;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let actualSum = 0;

        steps.push({
          items: snap(),
          say: `For $n = ${n}$, the full sum of $0 \\dots ${n}$ is $\\frac{${n} \\cdot ${n + 1}}{2} = ${expectedSum}$.`,
          vars: { n, expectedSum, actualSum: 0 },
          pseudoLine: [0, 1, 2],
          cppLine: [4, 5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          note: `expectedSum = ${n} * ${n + 1} / 2 = ${expectedSum}`,
          special: {}
        });

        for (let i = 0; i < n; i++) {
          actualSum += arr[i].val;
          steps.push({
            items: snap(),
            say: `Add nums[${i}] = ${arr[i].val}. Running actualSum is now ${actualSum}.`,
            vars: { n, i, expectedSum, actualSum },
            pseudoLine: [3, 4],
            cppLine: [7, 8],
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            pointers: { i },
            note: `expectedSum (${expectedSum}) - actualSum (${actualSum}) = ${expectedSum - actualSum}`,
            special: {}
          });
        }

        const ans = expectedSum - actualSum;
        steps.push({
          items: snap(),
          say: `Subtract: $${expectedSum} - ${actualSum} = ${ans}$. The missing number is ${ans}.`,
          vars: { n, expectedSum, actualSum, missing: ans },
          pseudoLine: 5,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          note: `Missing = ${expectedSum} - ${actualSum} = ${ans}`,
          special: {},
          result: ans
        });

        return steps;
      }
    },
    {
      id: 'xor',
      name: 'XOR cancellation',
      wasteful: 'Adding $0 + 1 + \\dots + n$ can overflow a 32-bit integer when $n$ is large, whereas XOR never grows past the bit width of $n$.',
      idea: 'Start `ans = n`, then XOR `ans` with every index $i$ and every value `nums[i]`. Every present number cancels its twin ($a \\oplus a = 0$), leaving the missing number.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'ans = n',
        'for i from 0 to n - 1:',
        '  ans = ans XOR i XOR nums[i]',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int missingNumber(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    int ans = n;',
        '    for (int i = 0; i < n; ++i) {',
        '        ans ^= i ^ nums[i];',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can XOR isolate the single number that appears only once?',
          answer: 'XOR all expected numbers $0 \\dots n$ together with all values in `nums`; every matching pair cancels to $0$.',
          code: [
            'XOR all numbers 0..n with all values in nums'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How do we visit both the indices and the array elements in one pass?',
          answer: 'Loop $i$ from $0$ to $n - 1$; each iteration gives us both index $i$ and `nums[i]`.',
          code: [
            'for i from 0 to n - 1:',
            '  combine i and nums[i] into ans'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What operation folds `i` and `nums[i]` into `ans`?',
          answer: 'Apply `ans = ans XOR i XOR nums[i]`.',
          code: [
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The loop visits indices $0 \\dots n - 1$, so where does the number $n$ itself get included?',
          answer: 'Initialize `ans = n` before the loop so $n$ is already folded in.',
          code: [
            'n = length of nums',
            'ans = n',
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (order does not matter)',
          question: 'Does `nums[i]` have to match index `i` on the same iteration for cancellation to work?',
          answer: 'No — XOR is commutative and associative, so a value cancels its matching index no matter how far apart they appear.',
          code: [
            'n = length of nums',
            'ans = n',
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]',
            'return ans'
          ],
          added: [4]
        },
        {
          label: '6. The edges (0 or n missing)',
          question: 'What happens if $n$ is missing, or if $0$ is missing?',
          answer: 'If $n$ is missing, all $0 \\dots n - 1$ cancel and the initial `ans = n` survives. If $0$ is missing, all $1 \\dots n$ cancel leaving $0$.',
          code: [
            'n = length of nums',
            'ans = n',
            'for i from 0 to n - 1:',
            '  ans = ans XOR i XOR nums[i]',
            'return ans'
          ],
          added: [1, 2]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        let ans = n;

        steps.push({
          items: snap(),
          say: `Start with $\\text{ans} = n = ${n}$ so that ${n} is included in the XOR.`,
          vars: { n, ans },
          pseudoLine: [0, 1],
          cppLine: [4, 5],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          note: `ans = ${n}`,
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const prev = ans;
          ans = ans ^ i ^ arr[i].val;
          steps.push({
            items: snap(),
            say: `Fold index ${i} and nums[${i}] = ${arr[i].val}: $${prev} \\oplus ${i} \\oplus ${arr[i].val} = ${ans}$.`,
            vars: { n, i, 'nums[i]': arr[i].val, ans },
            pseudoLine: [2, 3],
            cppLine: [6, 7],
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            pointers: { i },
            note: `${prev} XOR ${i} XOR ${arr[i].val} = ${ans}`,
            special: {}
          });
        }

        steps.push({
          items: snap(),
          say: `Every present value cancelled its matching index. Only ${ans} remains!`,
          vars: { n, ans },
          pseudoLine: 4,
          cppLine: 9,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          note: `Missing number = ${ans}`,
          special: {},
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to include $n$ in the XOR approach (starting `ans = 0` instead of `ans = n`). The loop indices only run from $0$ to $n - 1$.',
    'Using 32-bit `int` for `n * (n + 1) / 2` in C++, which overflows when $n > 46{,}340$.',
    'Looping $x$ from $1$ to $n$ instead of $0$ to $n$, which misses the case where $0$ is the absent number.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Both the sum formula and XOR cancellation visit each array element exactly once.',
    space: '$O(1)$',
    spaceExplain: 'Only a single running accumulator (`actualSum` or `ans`) is stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-missing-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/missing-number-solutions'
  }
};
