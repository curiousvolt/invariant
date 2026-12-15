import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'majority-element-i',
  topic: 'arrays',
  title: 'Majority Element-I',
  summary: 'Find the element that appears strictly more than $\\lfloor n / 2 \\rfloor$ times in an array where such a majority is guaranteed to exist.',
  defaultNumbers: [2, 1, 2, 3, 2],
  makeInput() {
    const n = Math.random() < 0.5 ? 5 : 7;
    const maj = 1 + Math.floor(Math.random() * 9);
    const majCount = Math.floor(n / 2) + 1 + Math.floor(Math.random() * 2);
    const arr = [];
    for (let i = 0; i < Math.min(n, majCount); i++) arr.push(maj);
    while (arr.length < n) {
      let x = 1 + Math.floor(Math.random() * 9);
      if (x === maj) x = (x % 9) + 1;
      arr.push(x);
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
    let cand = 0;
    let count = 0;
    for (const x of input) {
      if (count === 0) {
        cand = x;
        count = 1;
      } else if (x === cand) {
        count++;
      } else {
        count--;
      }
    }
    return cand;
  },
  art: {
    // Shows: unequal pairs cancelling out in clay/blue while the extra majority token survives in sage
    why:
      box(18, 22, 26, 26, 'sage') +
      box(50, 22, 26, 26, 'clay') +
      L('M22 26L72 44M72 26L22 44', 'stroke-dasharray="2 2"') +
      box(90, 22, 26, 26, 'sage') +
      box(122, 22, 26, 26, 'blue') +
      L('M94 26L144 44M144 26L94 44', 'stroke-dasharray="2 2"') +
      box(168, 22, 32, 26, 'sage') +
      label(184, 39, 'maj') +
      L('M184 48V82') +
      dot(184, 82, 'sage') +
      travel('M184 48V82', 'sage', '2.8s') +
      label(110, 102, 'unequal pairs cancel,') +
      label(110, 116, 'the majority survives'),
    // Shows: a stream of votes passing through one tiny counter box (candidate + count)
    story:
      box(16, 40, 22, 22, 'sage') +
      box(42, 40, 22, 22, 'clay') +
      box(68, 40, 22, 22, 'sage') +
      L('M92 51H124') +
      travel('M92 51H124', 'sage', '2.6s') +
      box(124, 28, 80, 46, 'sand') +
      label(164, 48, 'cand, cnt') +
      label(164, 64, '2 numbers') +
      label(110, 108, 'constant-memory stream vote'),
    // Shows: 99 items in two groups (> half vs < half) with a ? surviving after pairing
    guess:
      box(18, 24, 96, 26, 'sage') +
      label(66, 41, '50+ copies') +
      box(122, 24, 80, 26, 'clay') +
      label(162, 41, '< 50 others') +
      L('M66 50L110 74M162 50L110 74') +
      box(68, 74, 84, 28, 'sand') +
      label(110, 92, 'who is left?') +
      dot(110, 74, 'blue') +
      label(110, 118, 'pair every different item')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a) {',
    '    sort(a.begin(), a.end());',
    '    return a[a.size() / 2];',
    '  };',
    '  vector<vector<int>> fixed = {{7}, {2, 2, 1}, {2, 1, 2, 3, 2}, {-1, -1, 2, -1, 3}, {5, 5, 5, 5}};',
    '  for (const auto& a : fixed) {',
    '    if (majorityElement(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int n = 1 + rand() % 35;',
    '    int maj = rand() % 30 - 10;',
    '    int cnt = n / 2 + 1 + (rand() % max(1, n - n / 2));',
    '    if (cnt > n) cnt = n;',
    '    vector<int> a(cnt, maj);',
    '    while (static_cast<int>(a.size()) < n) a.push_back(rand() % 30 - 10);',
    '    for (int i = n - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (majorityElement(a) != maj) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Cancelling unequal pairs lets you find a strict majority in a stream of millions of items while remembering only two numbers.',
    uses: [
      {
        title: 'Consensus in fault-tolerant systems',
        detail: 'When multiple replicas return a result and more than half are healthy, a majority vote extracts the true answer in $O(1)$ memory.'
      },
      {
        title: 'Heavy-hitter detection in data streams',
        detail: 'Network routers generalize pair-cancellation to spot the few dominant traffic flows without storing every IP address.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Imagine every item in the array as a voter holding a colored flag. Whenever two voters with different flags meet, they both sit down and cancel each other out. Because the majority color holds strictly more than half the room, even if every single rival teams up against it, at least one majority flag is guaranteed to remain standing at the end.'
  },
  guessFirst: {
    question: 'Suppose an array has $99$ items and one value appears at least $50$ times. If you repeatedly delete any two **different** elements until all remaining elements are equal, which value is left?',
    choices: [
      'Always the majority element, no matter which unequal pairs you delete',
      'Whichever element appeared first in the array',
      'It depends on the order in which pairs are deleted'
    ],
    correctIndex: 0,
    explanation: 'Every deleted pair removes at most $1$ copy of the majority element and at least $1$ non-majority element. Since there are at most $49$ non-majority items, at most $49$ pairs can ever be removed — leaving at least $50 - 49 = 1$ copy of the majority element.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Count each element',
      wasteful: null,
      idea: 'For each position `i`, scan the entire array to count how many times `nums[i]` appears. Return the first element whose count exceeds $\\lfloor n / 2 \\rfloor$.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'for i from 0 to n - 1:',
        '  count = 0',
        '  for j from 0 to n - 1:',
        '    if nums[j] == nums[i]:',
        '      count = count + 1',
        '  if count > n / 2:',
        '    return nums[i]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int majorityElement(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        int count = 0;',
        '        for (int j = 0; j < n; ++j) {',
        '            if (nums[j] == nums[i]) {',
        '                ++count;',
        '            }',
        '        }',
        '        if (count > n / 2) {',
        '            return nums[i];',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the most straightforward way to test whether an element is the majority?',
          answer: 'Pick an element, count all its occurrences in the array, and check if the count is more than half the length.',
          code: [
            'for each element, count its occurrences and return it if count > n / 2'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which candidates do we test?',
          answer: 'Try each index `i` from `0` to `n - 1`.',
          code: [
            'for i from 0 to n - 1:',
            '  count how many items equal nums[i]',
            '  if count > n / 2, return nums[i]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we count all occurrences of `nums[i]`?',
          answer: 'Run an inner loop `j` from `0` to `n - 1` and increment `count` whenever `nums[j] == nums[i]`.',
          code: [
            'for i from 0 to n - 1:',
            '  for j from 0 to n - 1:',
            '    if nums[j] == nums[i]:',
            '      count = count + 1',
            '  if count > n / 2, return nums[i]'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where must `count` be reset so counts do not bleed between candidates?',
          answer: 'Store `n = length of nums` once, and reset `count = 0` at the start of every outer iteration `i`.',
          code: [
            'n = length of nums',
            'for i from 0 to n - 1:',
            '  count = 0',
            '  for j from 0 to n - 1:',
            '    if nums[j] == nums[i]:',
            '      count = count + 1',
            '  if count > n / 2, return nums[i]'
          ],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do we stop and return `nums[i]`?',
          answer: 'After the inner scan finishes, if `count > n / 2`, return `nums[i]` immediately.',
          code: [
            'n = length of nums',
            'for i from 0 to n - 1:',
            '  count = 0',
            '  for j from 0 to n - 1:',
            '    if nums[j] == nums[i]:',
            '      count = count + 1',
            '  if count > n / 2:',
            '    return nums[i]'
          ],
          added: [6, 7]
        },
        {
          label: '6. The edges (strict half & single item)',
          question: 'Why is the condition strictly `count > n / 2` (using integer division)?',
          answer: 'For $n = 1$, $n / 2 = 0$, so `count = 1 > 0` returns `nums[0]`. For $n = 4$, $n / 2 = 2$, so a majority needs at least $3$ copies.',
          code: [
            'n = length of nums',
            'for i from 0 to n - 1:',
            '  count = 0',
            '  for j from 0 to n - 1:',
            '    if nums[j] == nums[i]:',
            '      count = count + 1',
            '  if count > n / 2:',
            '    return nums[i]'
          ],
          added: [6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const half = Math.floor(n / 2);
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with $n = ${n}$ items. We need a value appearing strictly more than $\\lfloor ${n}/2 \\rfloor = ${half}$ times.`,
          vars: { n, half },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          let count = 0;
          const matches = [];
          for (let j = 0; j < n; j++) {
            if (arr[j].val === arr[i].val) {
              count++;
              matches.push(j);
            }
          }
          const wins = count > half;
          steps.push({
            items: snap(),
            say: wins
              ? `Count occurrences of nums[${i}] = ${arr[i].val}: found ${count} (> ${half}). Majority found!`
              : `Count occurrences of nums[${i}] = ${arr[i].val}: found ${count} (<= ${half}). Try next.`,
            vars: { n, i, val: arr[i].val, count },
            pseudoLine: wins ? [6, 7] : 6,
            cppLine: wins ? [12, 13] : 12,
            active: [i],
            compare: matches,
            swapping: [],
            sorted: [],
            found: wins ? matches : [],
            pointers: { i },
            special: {},
            ...(wins ? { result: arr[i].val } : {})
          });
          if (wins) return steps;
        }

        return steps;
      }
    },
    {
      id: 'hash-map',
      name: 'Frequency map',
      wasteful: 'Recounting the whole array for every element takes $O(n^2)$ time when a frequency table tallies every value in one pass.',
      idea: 'Walk through `nums` once, incrementing `freq[x]` in a hash map. As soon as any value reaches a count greater than $\\lfloor n / 2 \\rfloor$, return it.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'freq = empty map',
        'for each x in nums:',
        '  freq[x] = freq[x] + 1',
        '  if freq[x] > n / 2:',
        '    return x'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'int majorityElement(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    unordered_map<int, int> freq;',
        '    for (int x : nums) {',
        '        if (++freq[x] > n / 2) {',
        '            return x;',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we avoid counting the same value over and over?',
          answer: 'Keep a tally sheet (`freq` map) as we scan once, and stop as soon as any value crosses $n / 2$.',
          code: [
            'tally each value in a map during one scan and return the first count > n / 2'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many passes over `nums` do we need?',
          answer: 'Just one loop visiting every element `x` in `nums`.',
          code: [
            'for each x in nums:',
            '  update the count of x',
            '  check if x is now the majority'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we update the tally for `x`?',
          answer: 'Increment `freq[x] = freq[x] + 1` (treating unseen keys as $0$).',
          code: [
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            '  check if freq[x] > n / 2'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do we set up before the loop?',
          answer: 'Store `n = length of nums` and create `freq = empty map`.',
          code: [
            'n = length of nums',
            'freq = empty map',
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            '  check if freq[x] > n / 2'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (early return)',
          question: 'Do we need a second loop over `freq` after the scan?',
          answer: 'No — the moment `freq[x] > n / 2`, no other element can ever beat it, so return `x` immediately.',
          code: [
            'n = length of nums',
            'freq = empty map',
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            '  if freq[x] > n / 2:',
            '    return x'
          ],
          added: [4, 5]
        },
        {
          label: '6. The edges (single element)',
          question: 'What if `nums` has only $1$ element?',
          answer: '`n / 2` is $0$, so after incrementing `freq[x]` to $1$, `1 > 0` triggers on the first step and returns `nums[0]`.',
          code: [
            'n = length of nums',
            'freq = empty map',
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            '  if freq[x] > n / 2:',
            '    return x'
          ],
          added: [4]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const half = Math.floor(n / 2);
        const steps = [];
        const freq = new Map();
        const snap = () => arr.map((it) => ({ ...it }));
        const snapFreq = () =>
          Array.from(freq.entries()).map(([k, v]) => ({ id: `f-${k}`, val: `${k}:${v}` }));

        steps.push({
          items: snap(),
          trays: [{ label: 'freq', items: [], active: [] }],
          say: `Initialize an empty frequency map. First value to exceed $${half}$ wins.`,
          vars: { n, half },
          pseudoLine: [0, 1],
          cppLine: [5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const nextCnt = (freq.get(x) || 0) + 1;
          freq.set(x, nextCnt);
          const fItems = snapFreq();
          const fIdx = fItems.findIndex((it) => it.id === `f-${x}`);
          const wins = nextCnt > half;

          steps.push({
            items: snap(),
            trays: [{ label: 'freq', items: fItems, active: [fIdx] }],
            say: wins
              ? `nums[${i}] = ${x} brings freq[${x}] to ${nextCnt} (> ${half}). Return ${x}!`
              : `nums[${i}] = ${x} brings freq[${x}] to ${nextCnt} (<= ${half}). Keep scanning.`,
            vars: { n, i, x, count: nextCnt },
            pseudoLine: wins ? [3, 4, 5] : [3, 4],
            cppLine: wins ? [8, 9] : 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            found: wins ? [i] : [],
            pointers: { i },
            special: {},
            ...(wins ? { result: x } : {})
          });

          if (wins) return steps;
        }

        return steps;
      }
    },
    {
      id: 'voting',
      name: 'Pair cancellation (voting)',
      wasteful: 'Storing a full frequency map uses $O(n)$ extra memory, even though cancelling unequal pairs needs only two integers.',
      idea: 'Track one `candidate` and a `count`. Whenever `count == 0`, adopt the current value as `candidate`; add $1$ when `x == candidate` and subtract $1$ when `x != candidate`.',
      hasCallStack: false,
      pseudo: [
        'candidate = 0, count = 0',
        'for each x in nums:',
        '  if count == 0:',
        '    candidate = x',
        '    count = 1',
        '  else if x == candidate:',
        '    count = count + 1',
        '  else:',
        '    count = count - 1',
        'return candidate'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int majorityElement(const vector<int>& nums) {',
        '    int candidate = 0;',
        '    int count = 0;',
        '    for (int x : nums) {',
        '        if (count == 0) {',
        '            candidate = x;',
        '            count = 1;',
        '        } else if (x == candidate) {',
        '            ++count;',
        '        } else {',
        '            --count;',
        '        }',
        '    }',
        '    return candidate;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can two variables find the majority without storing any counts per value?',
          answer: 'Let matching items strengthen the current candidate and different items cancel it out; whenever its lead hits $0$, pick the next item as the new candidate.',
          code: [
            'keep one candidate and a lead count; same values add 1, different values cancel 1'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many passes does pair cancellation need when a majority is guaranteed?',
          answer: 'One single pass over every element `x` in `nums`.',
          code: [
            'for each x in nums:',
            '  update candidate and count using x'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the three cases for each element `x`?',
          answer: 'No active candidate (`count == 0`), `x` agrees with `candidate`, or `x` disagrees and cancels one vote.',
          code: [
            'for each x in nums:',
            '  if count == 0: adopt x as candidate with count = 1',
            '  else if x == candidate: add 1 to count',
            '  else: subtract 1 from count'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What initial values start the vote before the first element?',
          answer: 'Start `candidate = 0` and `count = 0` so the very first element immediately becomes `candidate`.',
          code: [
            'candidate = 0, count = 0',
            'for each x in nums:',
            '  if count == 0: adopt x as candidate with count = 1',
            '  else if x == candidate: add 1 to count',
            '  else: subtract 1 from count'
          ],
          added: [0]
        },
        {
          label: '5. The decision (exact updates)',
          question: 'Why does decrementing `count` act just like deleting two unequal elements?',
          answer: 'Each mismatch removes one copy of `candidate` (via `count - 1`) together with the current non-matching `x`, so any prefix where `count` returns to $0$ has at most half of its items equal to the majority.',
          code: [
            'candidate = 0, count = 0',
            'for each x in nums:',
            '  if count == 0:',
            '    candidate = x',
            '    count = 1',
            '  else if x == candidate:',
            '    count = count + 1',
            '  else:',
            '    count = count - 1'
          ],
          added: [2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (guarantee & return)',
          question: 'Why can we return `candidate` directly at the end without a second verification pass?',
          answer: 'Because the problem guarantees a strict majority exists, no other value can survive all pair cancellations — so `candidate` is certain to be the majority.',
          code: [
            'candidate = 0, count = 0',
            'for each x in nums:',
            '  if count == 0:',
            '    candidate = x',
            '    count = 1',
            '  else if x == candidate:',
            '    count = count + 1',
            '  else:',
            '    count = count - 1',
            'return candidate'
          ],
          added: [9]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        let candidate = 0;
        let count = 0;

        steps.push({
          items: snap(),
          say: 'Start with `count = 0` (no active candidate yet).',
          vars: { n, candidate: '-', count },
          pseudoLine: 0,
          cppLine: [4, 5],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if (count === 0) {
            candidate = x;
            count = 1;
            steps.push({
              items: snap(),
              say: `count is 0, so adopt nums[${i}] = ${x} as the new candidate (count = 1).`,
              vars: { n, i, candidate, count },
              pseudoLine: [2, 3, 4],
              cppLine: [7, 8, 9],
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: { [i]: 'cand' }
            });
          } else if (x === candidate) {
            count++;
            steps.push({
              items: snap(),
              say: `nums[${i}] = ${x} matches candidate ${candidate}. Increment count to ${count}.`,
              vars: { n, i, candidate, count },
              pseudoLine: [5, 6],
              cppLine: [10, 11],
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: { [i]: '+1' }
            });
          } else {
            count--;
            steps.push({
              items: snap(),
              say: `nums[${i}] = ${x} differs from candidate ${candidate}. Cancel one vote: count becomes ${count}.`,
              vars: { n, i, candidate, count },
              pseudoLine: [7, 8],
              cppLine: [12, 13],
              active: [i],
              compare: [i],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: { [i]: '-1' }
            });
          }
        }

        const winners = [];
        for (let i = 0; i < n; i++) {
          if (arr[i].val === candidate) winners.push(i);
        }

        steps.push({
          items: snap(),
          say: `End of scan! The surviving candidate is ${candidate}.`,
          vars: { n, candidate, count },
          pseudoLine: 9,
          cppLine: 16,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          found: winners,
          special: {},
          result: candidate
        });

        return steps;
      }
    }
  ],
  slips: [
    'Assuming `candidate` is always a majority even in problems where no majority is guaranteed — if a majority is not guaranteed, you need a second pass to verify `count(candidate) > n / 2`.',
    'Updating `candidate = x` when `count == 0` but forgetting to set `count = 1`, which immediately loses the new candidate on the next step.',
    'Checking `count >= n / 2` instead of strictly `count > n / 2`: for $n = 4$, two copies is only half, not a strict majority.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Pair cancellation inspects each element exactly once with constant-time integer updates.',
    space: '$O(1)$',
    spaceExplain: 'Only `candidate` and `count` are stored regardless of array size.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/majority-element-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/majority-element-n-by-2'
  }
};
