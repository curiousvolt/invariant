import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'leaders-in-an-array',
  topic: 'arrays',
  title: 'Leaders in an Array',
  summary: 'Find every element that is strictly greater than all elements to its right, returned in left-to-right order.',
  defaultNumbers: [16, 17, 4, 3, 5, 2],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 35));
  },
  expected(input) {
    const out = [];
    let maxRight = -Infinity;
    for (let i = input.length - 1; i >= 0; i--) {
      if (input[i] > maxRight) {
        out.push(input[i]);
        maxRight = input[i];
      }
    }
    return out.reverse();
  },
  art: {
    // Shows: a skyline of bars looking right toward the ocean, with unblocked peaks highlighted in sage
    why:
      bars([54, 68, 22, 16, 36, 14], ['', 'sage', '', '', 'sage', 'sage'], { x0: 26, baseY: 102, w: 20, gap: 8 }) +
      L('M64 34H206M148 66H206M176 88H206', 'stroke-dasharray="3 3"') +
      travel('M64 34H206', 'sage', '3.0s') +
      label(110, 120, 'clear view to the right'),
    // Shows: a right-to-left scan arrow raising a running maxRight line over shorter buildings
    story:
      bars([54, 68, 22, 16, 36, 14], ['', 'sage', '', '', 'sage', 'sage'], { x0: 26, baseY: 100, w: 20, gap: 8 }) +
      L('M190 22H34') +
      L('M42 17L34 22L42 27') +
      travel('M190 22H34', 'clay', '3.2s') +
      label(110, 14, 'scan right to left') +
      label(110, 118, 'only beat maxRight'),
    // Shows: 6 bars with a single running maxRight value vs checking all bars to the right
    guess:
      bars([42, 64, 30, 52, 24, 18], ['', 'sage', '', 'sage', '', 'sage'], { x0: 26, baseY: 96, w: 20, gap: 8 }) +
      box(144, 14, 60, 24, 'sand') +
      label(174, 30, '1st..?') +
      dot(176, 78, 'clay') +
      label(110, 116, 'which item is always a leader?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> out;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      bool ok = true;',
    '      for (int j = i + 1; j < n; ++j) if (a[j] >= a[i]) { ok = false; break; }',
    '      if (ok) out.push_back(a[i]);',
    '    }',
    '    return out;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {5}, {16, 17, 4, 3, 5, 2}, {5, 4, 3, 2, 1}, {1, 2, 3, 4}, {7, 7, 7}};',
    '  for (const auto& a : fixed) {',
    '    if (leaders(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 40 - 10;',
    '    if (leaders(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Reversing the direction of a scan turns a quadratic "compare with everything after me" check into a single linear pass.',
    uses: [
      {
        title: 'Ocean-view and skyline visibility',
        detail: 'Buildings along a coast have an unobstructed view to the right precisely when they are taller than every building ahead of them.'
      },
      {
        title: 'Suffix maxima in time series',
        detail: 'In stock or sensor histories, leaders are the points that were never exceeded again afterward — found in one backward sweep.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Whenever a rule asks whether each element beats every element to its right, scanning left-to-right forces you to peek into the unknown future over and over. Flip the direction to right-to-left and the future becomes the past: you only ever need one number — the tallest value seen so far.'
  },
  guessFirst: {
    question: 'In any non-empty array of numbers, which element is **guaranteed** to be a leader, even if it is the smallest number in the entire array?',
    choices: [
      'The rightmost element `nums[n - 1]`, because there are no elements to its right',
      'The leftmost element `nums[0]`, because it starts the scan',
      'No element is guaranteed to be a leader'
    ],
    correctIndex: 0,
    explanation: 'The rightmost element has zero elements to its right, so it is vacuously greater than all of them. That is why every non-empty array has at least one leader.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Check every right neighbor',
      wasteful: null,
      idea: 'For each index `i`, scan every index `j > i` to its right. If no right neighbor is greater than or equal to `nums[i]`, add `nums[i]` to the leaders list.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums, ans = []',
        'for i from 0 to n - 1:',
        '  isLeader = true',
        '  for j from i + 1 to n - 1:',
        '    if nums[j] >= nums[i]:',
        '      isLeader = false',
        '      break',
        '  if isLeader:',
        '    append nums[i] to ans',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> leaders(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> ans;',
        '    for (int i = 0; i < n; ++i) {',
        '        bool isLeader = true;',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (nums[j] >= nums[i]) {',
        '                isLeader = false;',
        '                break;',
        '            }',
        '        }',
        '        if (isLeader) {',
        '            ans.push_back(nums[i]);',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do we directly test the definition of a leader?',
          answer: 'For each element, check every element to its right; if none of them is greater than or equal to it, keep it.',
          code: [
            'keep each element that is strictly greater than everything to its right'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which positions do we test as potential leaders?',
          answer: 'Every index `i` from `0` to `n - 1` in left-to-right order.',
          code: [
            'for i from 0 to n - 1:',
            '  check all elements to the right of i',
            '  if none blocks it, append nums[i] to ans'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which indices lie to the right of `i`?',
          answer: 'Indices `j` from `i + 1` to `n - 1`.',
          code: [
            'for i from 0 to n - 1:',
            '  for j from i + 1 to n - 1:',
            '    check if nums[j] >= nums[i]',
            '  if none blocked it, append nums[i] to ans'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What flag tracks whether `nums[i]` survived all right-side checks?',
          answer: 'Initialize `ans = []` once, and set `isLeader = true` before each inner loop.',
          code: [
            'n = length of nums, ans = []',
            'for i from 0 to n - 1:',
            '  isLeader = true',
            '  for j from i + 1 to n - 1:',
            '    check if nums[j] >= nums[i]',
            '  if isLeader:',
            '    append nums[i] to ans'
          ],
          added: [0, 2, 5, 6]
        },
        {
          label: '5. The decision (strict greater)',
          question: 'What happens if `nums[j] >= nums[i]`?',
          answer: 'Set `isLeader = false` and `break` immediately — even an equal value to the right disqualifies `nums[i]`.',
          code: [
            'n = length of nums, ans = []',
            'for i from 0 to n - 1:',
            '  isLeader = true',
            '  for j from i + 1 to n - 1:',
            '    if nums[j] >= nums[i]:',
            '      isLeader = false',
            '      break',
            '  if isLeader:',
            '    append nums[i] to ans'
          ],
          added: [4, 5, 6]
        },
        {
          label: '6. The edges (last element & empty)',
          question: 'What happens when `i == n - 1` or when `nums` is empty?',
          answer: 'At `i == n - 1`, `j` starts at `n` so the inner loop runs zero times and `isLeader` stays `true`. On an empty array, `ans` is returned empty.',
          code: [
            'n = length of nums, ans = []',
            'for i from 0 to n - 1:',
            '  isLeader = true',
            '  for j from i + 1 to n - 1:',
            '    if nums[j] >= nums[i]:',
            '      isLeader = false',
            '      break',
            '  if isLeader:',
            '    append nums[i] to ans',
            'return ans'
          ],
          added: [9]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const ans = [];
        const leaderIdxs = [];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const snapAns = () => ans.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          trays: [{ label: 'leaders', items: [], active: [] }],
          say: `Start with ${n} numbers. For each index i, scan right to see if anything is >= nums[i].`,
          vars: { n },
          pseudoLine: 0,
          cppLine: [4, 5],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          let isLeader = true;
          let blocker = -1;
          for (let j = i + 1; j < n; j++) {
            const blocked = arr[j].val >= arr[i].val;
            steps.push({
              items: snap(),
              trays: [{ label: 'leaders', items: snapAns(), active: [] }],
              say: blocked
                ? `Compare nums[${i}] (${arr[i].val}) with nums[${j}] (${arr[j].val}). Blocked! Not a leader.`
                : `Compare nums[${i}] (${arr[i].val}) with nums[${j}] (${arr[j].val}). Still clear.`,
              vars: { n, i, j, isLeader: !blocked },
              pseudoLine: blocked ? [4, 5, 6] : 4,
              cppLine: blocked ? [9, 10, 11] : 9,
              active: [i],
              compare: [i, j],
              swapping: [],
              sorted: [...leaderIdxs],
              pointers: { i, j },
              special: {}
            });
            if (blocked) {
              isLeader = false;
              blocker = j;
              break;
            }
          }
          if (isLeader) {
            leaderIdxs.push(i);
            ans.push({ id: `l-${i}`, val: arr[i].val });
            steps.push({
              items: snap(),
              trays: [{ label: 'leaders', items: snapAns(), active: [ans.length - 1] }],
              say: `Nothing to the right beats nums[${i}] (${arr[i].val}). Add ${arr[i].val} to leaders!`,
              vars: { n, i, isLeader: true },
              pseudoLine: [7, 8],
              cppLine: [14, 15],
              active: [i],
              compare: [],
              swapping: [],
              sorted: [...leaderIdxs],
              found: [i],
              pointers: { i },
              special: { [i]: 'lead' }
            });
          } else if (blocker === -1) {
            // unreachable
          }
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: snap(),
          trays: [{ label: 'leaders', items: snapAns(), active: [] }],
          say: `Done! Leaders in order: [${result.join(', ')}].`,
          vars: { n, count: result.length },
          pseudoLine: 9,
          cppLine: 18,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...leaderIdxs],
          special: {},
          result
        });

        return steps;
      }
    },
    {
      id: 'right-to-left',
      name: 'Scan from the right',
      wasteful: 'Re-scanning the entire suffix for every element does $O(n^2)$ comparisons, even though knowing just the maximum to the right is enough.',
      idea: 'Walk backward from `n - 1` down to `0` while tracking `maxRight`. Whenever `nums[i] > maxRight`, record `nums[i]` and update `maxRight`; reverse `ans` at the end.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums, ans = []',
        'maxRight = -infinity',
        'for i from n - 1 down to 0:',
        '  if nums[i] > maxRight:',
        '    append nums[i] to ans',
        '    maxRight = nums[i]',
        'reverse ans',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> leaders(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> ans;',
        '    int maxRight = INT_MIN;',
        '    for (int i = n - 1; i >= 0; --i) {',
        '        if (nums[i] > maxRight) {',
        '            ans.push_back(nums[i]);',
        '            maxRight = nums[i];',
        '        }',
        '    }',
        '    reverse(ans.begin(), ans.end());',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'If we walk from right to left, what single number tells us whether `nums[i]` beats everything to its right?',
          answer: 'The maximum value seen so far on the right (`maxRight`). If `nums[i]` beats `maxRight`, it beats every right neighbor.',
          code: [
            'scan right to left; keep any value greater than maxRight, then reverse'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (backward loop)',
          question: 'Which direction does our single loop travel?',
          answer: 'From `i = n - 1` down to `0`.',
          code: [
            'for i from n - 1 down to 0:',
            '  check if nums[i] is a new record'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `nums[i]` sets a new record from the right, what two things do we update?',
          answer: 'Append `nums[i]` to `ans` and raise `maxRight = nums[i]`.',
          code: [
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial value for `maxRight` guarantees that even a negative rightmost element is picked?',
          answer: 'Initialize `maxRight = -infinity` (`INT_MIN` in C++) along with `ans = []`.',
          code: [
            'n = length of nums, ans = []',
            'maxRight = -infinity',
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (strict inequality)',
          question: 'Why do we check `nums[i] > maxRight` instead of `>=`?',
          answer: 'A leader must be strictly greater than every element to its right — a tie with `maxRight` does not qualify.',
          code: [
            'n = length of nums, ans = []',
            'maxRight = -infinity',
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]'
          ],
          added: [3]
        },
        {
          label: '6. The edges (restoring order & empty input)',
          question: 'In what order were leaders collected, and how do we restore original left-to-right order?',
          answer: 'Scanning right to left collects leaders in reverse order, so call `reverse ans` before returning. On an empty array, the loop does not run and `[]` is returned.',
          code: [
            'n = length of nums, ans = []',
            'maxRight = -infinity',
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]',
            'reverse ans',
            'return ans'
          ],
          added: [6, 7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const ans = [];
        const leaderIdxs = [];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const snapAns = () => ans.map((it) => ({ ...it }));

        let maxRight = -Infinity;

        steps.push({
          items: snap(),
          trays: [{ label: 'leaders', items: [], active: [] }],
          say: 'Initialize `maxRight = -infinity` and scan from right to left.',
          vars: { n, maxRight: '-inf' },
          pseudoLine: [0, 1],
          cppLine: [6, 7, 8],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = n - 1; i >= 0; i--) {
          const isLead = arr[i].val > maxRight;
          if (isLead) {
            maxRight = arr[i].val;
            leaderIdxs.push(i);
            ans.push({ id: `l-${i}`, val: arr[i].val });
            steps.push({
              items: snap(),
              trays: [{ label: 'leaders', items: snapAns(), active: [ans.length - 1] }],
              say: `nums[${i}] = ${arr[i].val} beats maxRight! Record leader and set maxRight = ${maxRight}.`,
              vars: { n, i, maxRight },
              pseudoLine: [3, 4, 5],
              cppLine: [10, 11, 12],
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [...leaderIdxs],
              found: [i],
              pointers: { i },
              special: { [i]: 'lead' }
            });
          } else {
            steps.push({
              items: snap(),
              trays: [{ label: 'leaders', items: snapAns(), active: [] }],
              say: `nums[${i}] = ${arr[i].val} <= maxRight (${maxRight}). Not a leader.`,
              vars: { n, i, maxRight },
              pseudoLine: 3,
              cppLine: 10,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [...leaderIdxs],
              pointers: { i },
              special: {}
            });
          }
        }

        ans.reverse();
        const result = ans.map((it) => it.val);
        steps.push({
          items: snap(),
          trays: [{ label: 'leaders', items: snapAns(), active: [] }],
          say: `Reverse the collected list to restore left-to-right order: [${result.join(', ')}].`,
          vars: { n, count: result.length },
          pseudoLine: [6, 7],
          cppLine: [15, 16],
          active: [],
          compare: [],
          swapping: [],
          sorted: [...leaderIdxs],
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Using `nums[i] >= maxRight` instead of strict `>` — an element equal to a value on its right is not strictly greater.',
    'Forgetting to reverse `ans` after scanning from right to left, which returns the leaders backward.',
    'Initializing `maxRight = 0`, which fails whenever all array elements are negative.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Scanning from right to left visits each element once, and reversing the collected leaders takes at most $O(n)$ time.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the output array, only `maxRight` and the loop index `i` are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/leaders-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/leaders-in-an-array'
  }
};
