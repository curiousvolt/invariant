import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'second-largest-element',
  topic: 'arrays',
  title: 'Second Largest Element',
  summary: 'Find the second largest distinct value in an array in one pass, or return -1 if fewer than two distinct values exist.',
  defaultNumbers: [12, 35, 1, 10, 34, 35],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    if (Math.random() < 0.15) {
      const v = 2 + Math.floor(Math.random() * 30);
      return Array.from({ length: n }, () => v);
    }
    const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 45));
    if (Math.random() < 0.45) {
      const mx = Math.max(...nums);
      nums[Math.floor(Math.random() * n)] = mx;
    }
    return nums;
  },
  expected(input) {
    let first = -Infinity;
    let second = -Infinity;
    for (const x of input) {
      if (x > first) {
        second = first;
        first = x;
      } else if (x > second && x < first) {
        second = x;
      }
    }
    return second === -Infinity ? -1 : second;
  },
  art: {
    // Shows: bars with the tallest bar in sage, the runner-up in clay, and a demotion arrow between them
    why:
      bars([24, 66, 14, 28, 54, 66], ['', 'sage', '', '', 'clay', 'sage'], { x0: 26, baseY: 102, w: 20, gap: 8 }) +
      L('M64 26Q100 10 148 38', 'stroke-dasharray="3 3"') +
      dot(148, 38, 'clay') +
      label(110, 118, '2nd distinct height'),
    // Shows: two podium steps (1st and 2nd) where a new champion pushes the old 1st down to 2nd
    story:
      box(32, 46, 56, 46, 'clay') +
      box(112, 26, 56, 66, 'sage') +
      L('M140 20Q100 6 60 40') +
      L('M66 39L60 40L62 34') +
      travel('M140 20Q100 6 60 40', 'clay', '3.0s') +
      label(140, 62, '1st') +
      label(60, 72, '2nd') +
      label(110, 114, 'demote old 1st'),
    // Shows: a small knockout bracket leading to 1st and a side pool of players who lost to 1st
    guess:
      L('M28 24H56V44H28M56 34H88') +
      L('M28 64H56V84H28M56 74H88') +
      L('M88 34V74M88 54H126') +
      dot(126, 54, 'sage') +
      box(144, 34, 56, 40, 'sand') +
      label(172, 58, '?') +
      label(110, 112, '1,024 players -> 1st & 2nd')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int f = INT_MIN, s = INT_MIN;',
    '    for (int x : a) {',
    '      if (x > f) { s = f; f = x; }',
    '      else if (x > s && x < f) { s = x; }',
    '    }',
    '    return s == INT_MIN ? -1 : s;',
    '  };',
    '  vector<vector<int>> fixed = {{5}, {4, 4, 4}, {12, 35, 1, 10, 34, 35}, {1, 2}, {2, 1}, {10, 10, 5}};',
    '  for (auto& a : fixed) {',
    '    if (secondLargestElement(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 35;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 40;',
    '    if (secondLargestElement(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Tracking a runner-up alongside a champion teaches how to handle ties and state demotions without a second sort.',
    uses: [
      {
        title: 'Leaderboards and runner-up margins',
        detail: 'Scoring systems often need both the top score and the gap to second place, ignoring duplicate top ties.'
      },
      {
        title: 'Streaming top-k tracking',
        detail: 'Maintaining two variables in one pass is the smallest case of keeping the top-$k$ distinct items in a data stream.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'In 1883, Lewis Carroll complained that single-elimination lawn tennis tournaments often gave second prize to the wrong player. Later mathematicians turned that observation into a tight bound: because the true second-best player can only have lost to the eventual champion, you can find both the 1st and 2nd best items in just $n + \\lceil \\log_2 n \\rceil - 2$ comparisons.'
  },
  guessFirst: {
    question: 'In a knockout tournament of $1{,}024$ players with distinct strengths, what is the minimum number of matches needed in the worst case to find **both** the champion and the true runner-up?',
    choices: [
      '$1{,}032$ matches',
      '$1{,}535$ matches',
      '$2{,}045$ matches'
    ],
    correctIndex: 0,
    explanation: 'Crowning the champion takes $1{,}023$ matches. The champion played $\\log_2(1{,}024) = 10$ matches, so only those $10$ defeated opponents could possibly be the true runner-up. Finding the best among $10$ takes $9$ more matches: $1{,}023 + 9 = 1{,}032$ total.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'sort',
      name: 'Sort & scan back',
      wasteful: null,
      idea: 'Sort the array in ascending order, then walk backward from $n - 2$ until you find the first value strictly smaller than the maximum.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'sort nums in ascending order',
        'largest = nums[n - 1]',
        'for i from n - 2 down to 0:',
        '  if nums[i] < largest:',
        '    return nums[i]',
        'return -1'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int secondLargestElement(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    sort(nums.begin(), nums.end());',
        '    int largest = nums[n - 1];',
        '    for (int i = n - 2; i >= 0; --i) {',
        '        if (nums[i] < largest) {',
        '            return nums[i];',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why cannot we just sort and return `nums[n - 2]`?',
          answer: 'Duplicates at the top make `nums[n - 2]` equal to `nums[n - 1]`, so we must skip ties to find the first strictly smaller value.',
          code: [
            'sort ascending, then walk backward to find the first value smaller than the last'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (backward loop)',
          question: 'After sorting, which direction do we scan to find the runner-up?',
          answer: 'Walk backward from right to left so the very first value smaller than the maximum is guaranteed to be the second largest.',
          code: [
            'sort nums in ascending order',
            'for each earlier index i from right to left:',
            '  check nums[i]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do we check at each step of the backward scan?',
          answer: 'Compare `nums[i]` against the maximum value to see if we have stepped past all duplicates of the top score.',
          code: [
            'sort nums in ascending order',
            'for each earlier index i from right to left:',
            '  check if nums[i] is smaller than the largest value'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What value should we store before starting the backward scan?',
          answer: 'Save `largest = nums[n - 1]` so we have a clear target to compare every earlier item against.',
          code: [
            'sort nums in ascending order',
            'largest = nums[n - 1]',
            'for each earlier index i from right to left:',
            '  check if nums[i] is smaller than largest'
          ],
          added: [1, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'What do we do the moment `nums[i] < largest`?',
          answer: 'Return `nums[i]` immediately — because the array is sorted, no earlier element can be larger than it.',
          code: [
            'sort nums in ascending order',
            'largest = nums[n - 1]',
            'for each earlier index i from right to left:',
            '  if nums[i] < largest:',
            '    return nums[i]'
          ],
          added: [3, 4]
        },
        {
          label: '6. The edges (bounds & all equal)',
          question: 'Where does $i$ start and stop, and what if every element is identical (or $n = 1$)?',
          answer: 'Start $i$ at $n - 2$ and stop at $0$. If the loop finishes without finding a smaller value, return `-1`.',
          code: [
            'sort nums in ascending order',
            'largest = nums[n - 1]',
            'for i from n - 2 down to 0:',
            '  if nums[i] < largest:',
            '    return nums[i]',
            'return -1'
          ],
          added: [2, 5]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${n} numbers. First sort the array in ascending order.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 1; i++) {
          let minIdx = i;
          for (let j = i + 1; j < n; j++) {
            if (arr[j].val < arr[minIdx].val) minIdx = j;
          }
          if (minIdx !== i) {
            const tmp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = tmp;
            steps.push({
              items: snap(),
              say: `Sorting step: place ${arr[i].val} at index ${i}.`,
              vars: { n },
              pseudoLine: 0,
              cppLine: 6,
              active: [],
              compare: [],
              swapping: [i, minIdx],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              special: {}
            });
          }
        }

        const allSorted = Array.from({ length: n }, (_, k) => k);
        const largest = arr[n - 1].val;
        steps.push({
          items: snap(),
          say: `Sorted! Largest is ${largest} at index ${n - 1}. Now scan left for a smaller value.`,
          vars: { n, largest },
          pseudoLine: 1,
          cppLine: 7,
          active: [n - 1],
          compare: [],
          swapping: [],
          sorted: allSorted,
          special: { [n - 1]: '1st' }
        });

        for (let i = n - 2; i >= 0; i--) {
          const smaller = arr[i].val < largest;
          steps.push({
            items: snap(),
            say: smaller
              ? `nums[${i}] (${arr[i].val}) < ${largest}. Found second largest!`
              : `nums[${i}] (${arr[i].val}) == ${largest}. Skip duplicate.`,
            vars: { n, largest, i },
            pseudoLine: 3,
            cppLine: 9,
            active: [i],
            compare: [i, n - 1],
            swapping: [],
            sorted: allSorted,
            special: { [n - 1]: '1st' },
            pointers: { i }
          });

          if (smaller) {
            steps.push({
              items: snap(),
              say: `Return ${arr[i].val} as the second largest element.`,
              vars: { n, largest, second: arr[i].val },
              pseudoLine: 4,
              cppLine: 10,
              active: [],
              compare: [],
              swapping: [],
              sorted: allSorted,
              found: [i],
              special: { [n - 1]: '1st', [i]: '2nd' },
              result: arr[i].val
            });
            return steps;
          }
        }

        steps.push({
          items: snap(),
          say: 'All elements are equal. Return -1.',
          vars: { n, largest },
          pseudoLine: 5,
          cppLine: 13,
          active: [],
          compare: [],
          swapping: [],
          sorted: allSorted,
          special: { [n - 1]: '1st' },
          result: -1
        });
        return steps;
      }
    },
    {
      id: 'two-pass',
      name: 'Two passes',
      wasteful: 'Sorting takes $O(n \\log n)$ time just to order elements we never read.',
      idea: 'Use one pass to find `largest`, then a second pass to find the biggest value that is strictly smaller than `largest`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'first = -infinity',
        'for each x in nums: first = max(first, x)',
        'second = -infinity',
        'for each x in nums:',
        '  if x > second and x < first:',
        '    second = x',
        'return -1 if second == -infinity else second'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int secondLargestElement(const vector<int>& nums) {',
        '    int first = INT_MIN;',
        '    for (int x : nums) first = max(first, x);',
        '    int second = INT_MIN;',
        '    for (int x : nums) {',
        '        if (x > second && x < first) {',
        '            second = x;',
        '        }',
        '    }',
        '    return second == INT_MIN ? -1 : second;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do two simple scans avoid sorting?',
          answer: 'Scan once to learn the maximum, then scan again ignoring anything equal to that maximum.',
          code: [
            'pass 1: find the largest value',
            'pass 2: find the largest value strictly less than that'
          ],
          added: [0, 1]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'What loops do the two passes need?',
          answer: 'Two separate loops over `nums`: the first finds `first`, and the second searches for `second`.',
          code: [
            'for each x in nums: update first',
            'for each x in nums:',
            '  update second if x qualifies'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What work happens on each element `x` during pass 1 and pass 2?',
          answer: 'Pass 1 keeps `max(first, x)`; pass 2 checks whether `x` is below `first` and beats `second`.',
          code: [
            'for each x in nums: first = max(first, x)',
            'for each x in nums:',
            '  check if x is between second and first'
          ],
          added: [0, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial values ensure negative numbers work and let us detect when no second value exists?',
          answer: 'Initialize both `first` and `second` to $-\\infty$ (`INT_MIN` in C++) before their respective passes.',
          code: [
            'first = -infinity',
            'for each x in nums: first = max(first, x)',
            'second = -infinity',
            'for each x in nums:',
            '  check if x is between second and first'
          ],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'What exact condition updates `second` in pass 2?',
          answer: 'Update `second = x` only when `x > second and x < first`, which skips duplicates of `first`.',
          code: [
            'first = -infinity',
            'for each x in nums: first = max(first, x)',
            'second = -infinity',
            'for each x in nums:',
            '  if x > second and x < first:',
            '    second = x'
          ],
          added: [4, 5]
        },
        {
          label: '6. The edges (no second distinct value)',
          question: 'What should we return if all elements are equal or `nums` has fewer than two items?',
          answer: 'Then `second` never changes from $-\\infty$, so return `-1` when `second == -infinity`, and `second` otherwise.',
          code: [
            'first = -infinity',
            'for each x in nums: first = max(first, x)',
            'second = -infinity',
            'for each x in nums:',
            '  if x > second and x < first:',
            '    second = x',
            'return -1 if second == -infinity else second'
          ],
          added: [6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let first = -Infinity;
        let firstIdx = -1;
        for (let i = 0; i < n; i++) {
          if (arr[i].val > first) {
            first = arr[i].val;
            firstIdx = i;
          }
          steps.push({
            items: snap(),
            say: `Pass 1: check nums[${i}] (${arr[i].val}), current first = ${first}.`,
            vars: { n, i, first },
            pseudoLine: 1,
            cppLine: 7,
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: firstIdx >= 0 ? { [firstIdx]: '1st' } : {},
            pointers: { i }
          });
        }

        let second = -Infinity;
        let secondIdx = -1;
        steps.push({
          items: snap(),
          say: `Pass 1 complete (first = ${first}). Now pass 2 looks for the largest value < ${first}.`,
          vars: { n, first, second: '-inf' },
          pseudoLine: 2,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: { [firstIdx]: '1st' }
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const ok = x > second && x < first;
          steps.push({
            items: snap(),
            say: ok
              ? `Pass 2: nums[${i}] (${x}) is < ${first} and > ${second === -Infinity ? '-inf' : second}. Update second = ${x}.`
              : `Pass 2: nums[${i}] (${x}) does not beat second.`,
            vars: { n, i, first, second: second === -Infinity ? '-inf' : second },
            pseudoLine: 4,
            cppLine: 10,
            active: [i],
            compare: [i],
            swapping: [],
            sorted: [],
            special: {
              [firstIdx]: '1st',
              ...(secondIdx >= 0 && secondIdx !== firstIdx ? { [secondIdx]: '2nd' } : {})
            },
            pointers: { i }
          });
          if (ok) {
            second = x;
            secondIdx = i;
          }
        }

        const ans = second === -Infinity ? -1 : second;
        steps.push({
          items: snap(),
          say: ans === -1 ? 'No second distinct value found. Return -1.' : `Second largest is ${ans}.`,
          vars: { n, first, second: ans },
          pseudoLine: 6,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: secondIdx >= 0 ? [secondIdx] : [],
          special: {
            [firstIdx]: '1st',
            ...(secondIdx >= 0 ? { [secondIdx]: '2nd' } : {})
          },
          result: ans
        });

        return steps;
      }
    },
    {
      id: 'one-pass',
      name: 'One pass',
      wasteful: 'The two-pass scan walks the whole array twice when one pass can maintain both leaders together.',
      idea: 'Keep `first` and `second`. Whenever a value beats `first`, demote the old `first` down to `second`; otherwise, let it challenge `second` if it is strictly smaller than `first`.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'first = -infinity, second = -infinity',
        'for each x in nums:',
        '  if x > first:',
        '    second = first',
        '    first = x',
        '  else if x > second and x < first:',
        '    second = x',
        'return -1 if second == -infinity else second'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        'using namespace std;',
        '',
        'int secondLargestElement(const vector<int>& nums) {',
        '    int first = INT_MIN;',
        '    int second = INT_MIN;',
        '    for (int x : nums) {',
        '        if (x > first) {',
        '            second = first;',
        '            first = x;',
        '        } else if (x > second && x < first) {',
        '            second = x;',
        '        }',
        '    }',
        '    return second == INT_MIN ? -1 : second;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we update both 1st and 2nd place in a single pass?',
          answer: 'When a newcomer beats 1st place, 1st place slides down to 2nd place; otherwise the newcomer only challenges 2nd place.',
          code: [
            'track first and second; demote first to second when a new champion arrives'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many times do we walk through `nums`?',
          answer: 'Just one loop over every element `x` in `nums`.',
          code: [
            'for each x in nums:',
            '  update first and second with x'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two ways a new number `x` can change the leaderboard?',
          answer: 'Either `x` beats `first` (demoting old `first` to `second`), or `x` sits between `second` and `first` (taking `second`).',
          code: [
            'for each x in nums:',
            '  if x beats first: demote first to second, then set first = x',
            '  otherwise if x beats second (without tying first): set second = x'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `first` and `second` start as before the loop?',
          answer: 'Start both `first` and `second` at $-\\infty$ so any real element can beat them, and so an unchanged `second` signals no runner-up.',
          code: [
            'first = -infinity, second = -infinity',
            'for each x in nums:',
            '  if x beats first: demote first to second, then set first = x',
            '  otherwise if x beats second (without tying first): set second = x'
          ],
          added: [0]
        },
        {
          label: '5. The decision (conditions & update order)',
          question: 'Why must `second = first` run before `first = x`, and why check `x < first` in `else if`?',
          answer: 'Copying `first` into `second` first saves the old champion before overwriting `first`; checking `x < first` stops a duplicate of `first` from overwriting `second`.',
          code: [
            'first = -infinity, second = -infinity',
            'for each x in nums:',
            '  if x > first:',
            '    second = first',
            '    first = x',
            '  else if x > second and x < first:',
            '    second = x'
          ],
          added: [2, 3, 4, 5, 6]
        },
        {
          label: '6. The edges (fewer than two distinct values)',
          question: 'What if the array is empty, has one item, or has all identical values?',
          answer: 'In all those cases `second` remains $-\\infty$, so return `-1` if `second == -infinity`, otherwise return `second`.',
          code: [
            'first = -infinity, second = -infinity',
            'for each x in nums:',
            '  if x > first:',
            '    second = first',
            '    first = x',
            '  else if x > second and x < first:',
            '    second = x',
            'return -1 if second == -infinity else second'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let first = -Infinity;
        let second = -Infinity;
        let firstIdx = -1;
        let secondIdx = -1;

        steps.push({
          items: snap(),
          say: 'Initialize both first and second to -infinity.',
          vars: { n, first: '-inf', second: '-inf' },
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
          const tags = () => {
            const sp = {};
            if (firstIdx >= 0) sp[firstIdx] = '1st';
            if (secondIdx >= 0 && secondIdx !== firstIdx) sp[secondIdx] = '2nd';
            return sp;
          };

          if (x > first) {
            second = first;
            secondIdx = firstIdx;
            first = x;
            firstIdx = i;
            steps.push({
              items: snap(),
              say: `nums[${i}] (${x}) > first. Demote old first to second (${second === -Infinity ? '-inf' : second}) and set first = ${first}.`,
              vars: { n, i, first, second: second === -Infinity ? '-inf' : second },
              pseudoLine: [3, 4],
              cppLine: [9, 10],
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              special: tags(),
              pointers: { i }
            });
          } else if (x > second && x < first) {
            second = x;
            secondIdx = i;
            steps.push({
              items: snap(),
              say: `nums[${i}] (${x}) is between second and first. Update second = ${second}.`,
              vars: { n, i, first, second },
              pseudoLine: 6,
              cppLine: 12,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              special: tags(),
              pointers: { i }
            });
          } else {
            steps.push({
              items: snap(),
              say: x === first
                ? `nums[${i}] (${x}) equals first. Ignore tie so second stays distinct.`
                : `nums[${i}] (${x}) <= second. No change.`,
              vars: { n, i, first, second: second === -Infinity ? '-inf' : second },
              pseudoLine: 5,
              cppLine: 11,
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              special: tags(),
              pointers: { i }
            });
          }
        }

        const ans = second === -Infinity ? -1 : second;
        const finalTags = {};
        if (firstIdx >= 0) finalTags[firstIdx] = '1st';
        if (secondIdx >= 0 && secondIdx !== firstIdx) finalTags[secondIdx] = '2nd';

        steps.push({
          items: snap(),
          say: ans === -1 ? 'No distinct second largest exists. Return -1.' : `Done in one pass! Second largest is ${ans}.`,
          vars: { n, first, second: ans },
          pseudoLine: 7,
          cppLine: 15,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: secondIdx >= 0 ? [secondIdx] : [],
          special: finalTags,
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `x < first` in the `else if` branch. When the maximum appears twice, the second copy overwrites `second` with `first`.',
    'Updating `first = x` before `second = first`, which loses the old champion instead of demoting it.',
    'Returning `INT_MIN` (or `-infinity`) instead of `-1` when all elements are equal.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The one-pass approach inspects each element once with constant-time comparisons.',
    space: '$O(1)$',
    spaceExplain: 'Only `first`, `second`, and the loop variable are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/second-largest-element',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/second-largest-element'
  }
};
