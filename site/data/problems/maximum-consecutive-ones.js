import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'maximum-consecutive-ones',
  topic: 'arrays',
  title: 'Maximum Consecutive Ones',
  summary: 'Scan a binary array of 0s and 1s and return the length of the longest unbroken streak of 1s.',
  defaultNumbers: [1, 1, 0, 1, 1, 1, 0, 1],
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    return Array.from({ length: n }, () => (Math.random() < 0.62 ? 1 : 0));
  },
  expected(input) {
    let cur = 0;
    let best = 0;
    for (const x of input) {
      cur = x === 1 ? cur + 1 : 0;
      if (cur > best) best = cur;
    }
    return best;
  },
  art: {
    // Shows: two runs of sage 1-blocks separated by a clay 0-gate, with the longer run bracketed
    why:
      box(14, 46, 22, 28, 'sage') +
      box(38, 46, 22, 28, 'sage') +
      box(66, 46, 22, 28, 'clay') +
      box(94, 46, 22, 28, 'sage') +
      box(118, 46, 22, 28, 'sage') +
      box(142, 46, 22, 28, 'sage') +
      box(170, 46, 22, 28, 'clay') +
      L('M94 36H164') +
      L('M94 36V41M164 36V41') +
      label(129, 28, 'longest = 3') +
      label(110, 102, '0 resets the streak'),
    // Shows: a binary waveform with a long run of 1s highlighted as a plateau of length ~log2(n)
    story:
      L('M18 82H46V42H78V82H100V42H160V82H202') +
      dot(130, 42, 'sage') +
      travel('M100 42H160', 'sage', '2.8s') +
      label(130, 28, 'streak') +
      label(110, 108, 'long runs appear naturally'),
    // Shows: a 1,000-flip strip with a magnified window showing a ? streak of 1s
    guess:
      box(18, 48, 184, 30, 'sand') +
      box(96, 48, 44, 30, 'sage') +
      travel('M24 36H196', 'blue', '3.4s') +
      label(118, 67, '1 1 ? 1') +
      label(110, 106, '1,000 fair coin flips')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int c = 0, b = 0;',
    '    for (int x : a) { c = (x == 1) ? c + 1 : 0; b = max(b, c); }',
    '    return b;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {0}, {1}, {0, 0, 0}, {1, 1, 1, 1}, {1, 1, 0, 1, 1, 1}};',
    '  for (auto& a : fixed) {',
    '    if (findMaxConsecutiveOnes(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 2;',
    '    if (findMaxConsecutiveOnes(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Counting unbroken runs of 1s is the simplest example of tracking a streak that resets on a single break.',
    uses: [
      {
        title: 'Uptime and signal streaks',
        detail: 'Monitoring tools measure the longest stretch of healthy heartbeats or consecutive dropped packets.'
      },
      {
        title: 'Run-length compression',
        detail: 'Bitmaps and scanlines compress long stretches of identical bits by storing the length of each consecutive run.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Humans are famously bad at guessing how long streaks get in random data. In $1{,}000$ fair coin flips, the longest streak of heads is typically around $\\log_2(1{,}000) \\approx 10$ in a row — which is why people who fake coin-flip sequences by hand almost never include long enough runs of `1`s.'
  },
  guessFirst: {
    question: 'If you flip a fair coin $1{,}000$ times and write `1` for heads and `0` for tails, roughly how long is the longest unbroken streak of `1`s you should expect?',
    choices: [
      'About $3$ in a row',
      'About $9$ or $10$ in a row',
      'About $50$ in a row'
    ],
    correctIndex: 1,
    explanation: 'In $n$ fair coin flips, the expected longest run of heads grows like $\\log_2 n$. For $n = 1{,}000$, $\\log_2(1{,}000) \\approx 9.97$, so streaks of $9$ or $10$ consecutive `1`s are completely normal.'
  },
  onlyOneNote: 'A single left-to-right scan already runs in optimal $O(n)$ time and $O(1)$ space by resetting a counter whenever a $0$ breaks the streak.',
  approaches: [
    {
      id: 'streak',
      name: 'Streak counter',
      wasteful: null,
      idea: 'Keep a `cur` counter for the current streak of `1`s and `best` for the longest streak seen so far. Increment `cur` on `1` and reset `cur = 0` on `0`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'cur = 0, best = 0',
        'for each x in nums:',
        '  if x == 1:',
        '    cur = cur + 1',
        '    best = max(best, cur)',
        '  else:',
        '    cur = 0',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int findMaxConsecutiveOnes(const vector<int>& nums) {',
        '    int cur = 0;',
        '    int best = 0;',
        '    for (int x : nums) {',
        '        if (x == 1) {',
        '            ++cur;',
        '            best = max(best, cur);',
        '        } else {',
        '            cur = 0;',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What happens to our count when we see a `1` versus a `0`?',
          answer: 'Add $1$ to the current streak on a `1`, and reset the current streak to $0$ on a `0`.',
          code: [
            'count consecutive 1s, resetting to 0 whenever a 0 appears'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats across the binary array?',
          answer: 'Visit each element `x` in `nums` from left to right.',
          code: [
            'for each x in nums:',
            '  handle x'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do we do with each `x` during the scan?',
          answer: 'Extend the current streak if `x` is `1` (and update our record), or drop the current streak back to `0` if `x` is `0`.',
          code: [
            'for each x in nums:',
            '  extend streak and update record on 1, or reset streak on 0'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is one counter not enough?',
          answer: 'Resetting `cur` on a `0` erases our earlier streak, so we also keep `best` to remember the longest streak seen so far — both starting at $0$.',
          code: [
            'cur = 0, best = 0',
            'for each x in nums:',
            '  extend cur and update best on 1, or reset cur to 0'
          ],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When should we update `best` so a winning streak at the very end is never missed?',
          answer: 'Update `best = max(best, cur)` right after incrementing `cur` on every `1`, instead of waiting for a `0`.',
          code: [
            'cur = 0, best = 0',
            'for each x in nums:',
            '  if x == 1:',
            '    cur = cur + 1',
            '    best = max(best, cur)',
            '  else:',
            '    cur = 0'
          ],
          added: [2, 3, 4, 5, 6]
        },
        {
          label: '6. The edges (empty or all-zero input)',
          question: 'What happens if `nums` is empty or contains only `0`s?',
          answer: 'Because `best` starts at $0$, the loop leaves `best` at $0$ and `return best` gives the right answer automatically.',
          code: [
            'cur = 0, best = 0',
            'for each x in nums:',
            '  if x == 1:',
            '    cur = cur + 1',
            '    best = max(best, cur)',
            '  else:',
            '    cur = 0',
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

        let cur = 0;
        let best = 0;
        let bestStart = -1;
        let bestEnd = -1;
        let curStart = -1;

        steps.push({
          items: snap(),
          say: 'Initialize cur = 0 and best = 0.',
          vars: { n, cur, best },
          pseudoLine: 0,
          cppLine: [5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if (x === 1) {
            if (cur === 0) curStart = i;
            cur += 1;
            if (cur > best) {
              best = cur;
              bestStart = curStart;
              bestEnd = i;
            }
            const sp = {};
            for (let k = curStart; k <= i; k++) sp[k] = 'streak';
            steps.push({
              items: snap(),
              say: `nums[${i}] is 1: streak grows to cur = ${cur}, best = ${best}.`,
              vars: { n, i, cur, best },
              pseudoLine: [3, 4],
              cppLine: [9, 10],
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: sp,
              pointers: { i }
            });
          } else {
            cur = 0;
            curStart = -1;
            steps.push({
              items: snap(),
              say: `nums[${i}] is 0: streak breaks! Reset cur = 0 (best stays ${best}).`,
              vars: { n, i, cur, best },
              pseudoLine: 6,
              cppLine: 12,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              special: { [i]: 'reset' },
              pointers: { i }
            });
          }
        }

        const foundIndices = [];
        if (best > 0 && bestStart >= 0) {
          for (let k = bestStart; k <= bestEnd; k++) foundIndices.push(k);
        }

        steps.push({
          items: snap(),
          say: `Scan complete. Longest streak of 1s is ${best}.`,
          vars: { n, best },
          pseudoLine: 7,
          cppLine: 15,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: foundIndices,
          special: {},
          result: best
        });

        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to reset `cur = 0` when a `0` appears, which counts total `1`s instead of consecutive `1`s.',
    'Only updating `best` when a `0` is encountered, which misses a winning streak that reaches the end of the array.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each element is visited once with a constant-time branch.',
    space: '$O(1)$',
    spaceExplain: 'Only `cur`, `best`, and the loop variable are used.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-consecutive-ones',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-consecutive-ones-in-a-binary-array'
  }
};
