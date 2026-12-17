import { L, box, dot, travel, label } from '../../js/art.js';

// A choice whose correctness depends on the data: one reason when right, one when wrong.
const pick = (text, right, yes, no) => ({ text, why: right ? yes : no, right });

// Adds a "what happens next?" step before the first few decisions of a run.
const asker = (steps, base, max = 3) => {
  let used = 0;
  return (q, choices, say, extra = {}) => {
    if (used >= max) return;
    used += 1;
    steps.push({ ...base(), say, ask: { q, choices }, pseudoLine: -1, cppLine: -1, compare: [], swapping: [], special: {}, ...extra });
  };
};

export default {
  slug: 'maximum-consecutive-ones',
  topic: 'arrays',
  title: 'Maximum Consecutive Ones',
  summary: 'In a list of 0s and 1s, find the length of the longest unbroken run of 1s.',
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
      label(130, 28, 'streak') +
      label(110, 108, 'long runs appear naturally'),
    // Shows: a 1,000-flip strip with a magnified window showing a ? streak of 1s
    guess:
      box(18, 48, 184, 30, 'sand') +
      box(96, 48, 44, 30, 'sage') +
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
    hook: 'This is the simplest case of tracking a streak that one bad item breaks.',
    uses: [
      {
        title: 'Uptime streaks',
        detail: 'A monitor can record the longest stretch of successful checks in a row.'
      },
      {
        title: 'Run-length coding',
        detail: 'Some image and file formats store a long stretch of the same bit as one count.'
      }
    ]
  },
  story: {
    title: 'Luck comes in streaks',
    text: 'People tend to expect random results to switch back and forth more than they really do. In $1{,}000$ fair coin flips the longest run of heads is usually around $9$. Sequences made up by hand tend to have runs that are too short.'
  },
  guessFirst: {
    question: 'You flip a fair coin $1{,}000$ times and write `1` for heads and `0` for tails. About how long is the longest run of `1`s?',
    choices: [
      'About $3$ in a row',
      'About $9$ in a row',
      'About $50$ in a row'
    ],
    correctIndex: 1,
    explanation: 'A run of a given length gets half as likely with each extra flip, but there are about $1{,}000$ places for it to start. Those balance near $9$ heads in a row.'
  },
  onlyOneNote: 'One left-to-right pass is enough, using a current count that goes back to zero at every `0`. Every value has to be read at least once in the worst case, so there is no faster exact way.',
  approaches: [
    {
      id: 'streak',
      name: 'Streak counter',
      wasteful: null,
      idea: 'Keep `cur`, the run of 1s you are in now, and `best`, the longest run so far. A 1 adds to `cur`, and a 0 sets `cur` back to 0.',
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
          question: 'You tick off days in a row that you exercised. One day you skip. What happens to the count?',
          answer: 'A `1` adds one to the current run, and a `0` sets the current run back to zero.',
          choices: [
            { text: 'It goes down by one', why: 'One skipped day ends the whole run, not just one day of it.' },
            { text: 'It stays and keeps growing later', why: 'That counts all the good days, not days in a row.' },
            { text: 'It drops back to zero', why: 'A run has to be unbroken, so it starts over.', right: true }
          ],
          code: [
            'count consecutive 1s, resetting to 0 whenever a 0 appears'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The list of 0s and 1s can be very long. What do you repeat?',
          answer: 'Visit each value `x` in `nums` from left to right.',
          choices: [
            { text: 'Handle one value at a time, left to right', why: 'Each value either extends the run or ends it.', right: true },
            { text: 'Count all the 1s first', why: 'The total does not show how they are grouped.' },
            { text: 'Start a new count from every position', why: 'That reads the same values over and over.' }
          ],
          code: [
            'for each x in nums:',
            '  handle x'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You read one value $x$. What can one turn of the loop do?',
          answer: 'If it is `1`, grow the current run. If it is `0`, end it.',
          choices: [
            { text: 'Add $x$ to a running total', why: 'Adding never resets, so it counts every 1 in the list.' },
            { text: 'Compare $x$ with the value at the end', why: 'The end of the list says nothing about this run.' },
            { text: 'Grow the run on a 1, end it on a 0', why: 'These are the only two values there can be.', right: true }
          ],
          code: [
            'for each x in nums:',
            '  extend streak and update record on 1, or reset streak on 0'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The list is $[1,1,1,0,1]$. After the `0` you set `cur` to zero. Is one counter enough?',
          answer: 'No. You also need `best`, or the run of three is forgotten.',
          choices: [
            { text: 'No, also keep the longest run so far', why: '`cur` can be reset safely once the record is stored.', right: true },
            { text: 'Yes, `cur` alone gives the answer', why: 'At the end `cur` is $1$, not $3$.' },
            { text: 'No, keep a count of the zeros', why: 'The number of zeros does not give the length of any run.' }
          ],
          code: [
            'cur = 0, best = 0',
            'for each x in nums:',
            '  extend cur and update best on 1, or reset cur to 0'
          ],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The list ends in $1, 1, 1$ with no `0` after it. When should `best` be updated?',
          answer: 'Right after each `1`, not only when a `0` arrives.',
          choices: [
            { text: 'Only when a `0` ends the run', why: 'A run that reaches the end would never be recorded.' },
            { text: 'Only when `cur` is reset at the start', why: '`cur` is $0$ then, so nothing is learned.' },
            { text: 'Right after `cur` grows', why: 'The record is then up to date even if the list ends mid-run.', right: true }
          ],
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
          question: 'The list is all zeros, or empty. What should come back?',
          answer: '$0$. `best` starts at $0$ and nothing raises it.',
          choices: [
            { text: '$-1$, as no run exists', why: 'The longest run of 1s simply has length $0$.' },
            { text: '$1$, the smallest run', why: 'There is no 1 to make a run of length $1$.' },
            { text: '$0$, the value `best` started with', why: 'A 1 is never read, so the record is never raised.', right: true }
          ],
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
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        let cur = 0;
        let best = 0;
        let bestStart = -1;
        let bestEnd = -1;
        let curStart = -1;

        steps.push({
          items: snap(),
          say: 'Start with cur = 0 (this run) and best = 0 (longest run).',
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
          look(
            `cur is ${cur}, best is ${best}, and you read ${x}. What do you do?`,
            [
              pick('Set cur back to 0', x !== 1, 'A 0 breaks the run.', 'A 1 continues the run.'),
              pick('Grow cur by 1, then check best', x === 1, 'The run is one longer, and may be a new record.', 'A 0 cannot extend a run of 1s.'),
              pick('Grow best by 1 and leave cur', false, '', 'best is the longest run, so it only changes by copying a longer cur.')
            ],
            `Next is position ${i}.`,
            { vars: { n, i, cur, best }, active: [i], pointers: { i } }
          );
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
              say: `A 1: this run is now ${cur} long, and the longest is ${best}.`,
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
              say: `A 0 ends the run. cur goes back to 0 and best stays ${best}.`,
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
          say: `Done. The longest run of 1s is ${best}.`,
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
    'Forgetting `cur = 0` on a `0`, which counts all the 1s instead of those in a row.',
    'Updating `best` only when a `0` arrives, which misses a run that reaches the end.'
  ],
  quiz: [
    {
      q: 'Code that updates `best` only when it meets a `0` runs on $[1, 1, 1]$. What does it return?',
      choices: [
        {
          text: '$0$',
          why: 'A `0` never arrives, so the run of three is never written into `best`.',
          right: true
        },
        {
          text: '$3$',
          why: 'That needs an update on each 1, or one more check after the loop.'
        },
        {
          text: '$1$',
          why: '`best` is not touched at all here.'
        }
      ]
    },
    {
      q: 'What is the answer for $[1, 0, 1, 1, 0, 1]$?',
      choices: [
        {
          text: '$4$',
          why: 'That is the total number of 1s, and they are not all next to each other.'
        },
        {
          text: '$1$',
          why: 'Positions $2$ and $3$ form a longer run.'
        },
        {
          text: '$2$',
          why: 'The longest unbroken run is the pair in the middle.',
          right: true
        }
      ]
    },
    {
      q: 'The list is empty. What should the method do?',
      choices: [
        {
          text: 'Fail, as there is no first item',
          why: 'The loop never reads a first item on its own.'
        },
        {
          text: 'Return $0$',
          why: 'The loop runs zero times and `best` is still $0$.',
          right: true
        },
        {
          text: 'Return $1$',
          why: 'There are no 1s to make a run.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ values is read once, with a fixed amount of work.',
    space: '$O(1)$',
    spaceExplain: 'Only `cur`, `best` and the current position are kept, however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-consecutive-ones',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/maximum-consecutive-ones-in-a-binary-array'
  }
};
