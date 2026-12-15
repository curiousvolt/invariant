import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: '3-sum',
  topic: 'arrays',
  title: '3 Sum',
  summary: 'Find all unique triplets `[a, b, c]` in an array that add up to $0$, without repeating the same triplet twice.',
  defaultInput: [-1, 0, 1, 2, -1, -4],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.2) {
      return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 5));
    }
    return Array.from({ length: n }, () => Math.floor(Math.random() * 9) - 4);
  },
  expected(nums) {
    const a = [...nums].sort((x, y) => x - y);
    const n = a.length;
    const out = [];
    for (let i = 0; i < n - 2; i++) {
      if (i > 0 && a[i] === a[i - 1]) continue;
      let left = i + 1;
      let right = n - 1;
      while (left < right) {
        const s = a[i] + a[left] + a[right];
        if (s < 0) left++;
        else if (s > 0) right--;
        else {
          out.push([a[i], a[left], a[right]]);
          while (left < right && a[left] === a[left + 1]) left++;
          while (left < right && a[right] === a[right - 1]) right--;
          left++;
          right--;
        }
      }
    }
    return out;
  },
  art: {
    // Shows: a sorted row where one fixed anchor i (blue) pairs with two inward-moving pointers left and right (sage) to hit 0
    why:
      box(16, 48, 28, 26, 'blue') +
      box(50, 48, 28, 26, 'sage') +
      box(84, 48, 28, 26, '') +
      box(118, 48, 28, 26, '') +
      box(152, 48, 28, 26, '') +
      box(186, 48, 28, 26, 'sage') +
      label(30, 65, '-4') +
      label(64, 65, '-1') +
      label(98, 65, '-1') +
      label(132, 65, '0') +
      label(166, 65, '1') +
      label(200, 65, '2') +
      L('M64 36H110M200 36H154') +
      travel('M64 36H110', 'sage', '2.6s') +
      travel('M200 36H154', 'clay', '2.6s') +
      label(30, 34, 'i') +
      label(110, 108, 'fix i, squeeze left & right'),
    // Shows: duplicate neighbors being hopped over by curved skip arcs so each triplet is emitted once
    story:
      box(22, 50, 32, 26, 'sage') +
      box(60, 50, 32, 26, 'sand') +
      box(98, 50, 32, 26, 'sand') +
      box(136, 50, 32, 26, 'clay') +
      label(38, 67, '-1') +
      label(76, 67, '-1') +
      label(114, 67, '-1') +
      label(152, 67, '0') +
      L('M38 44Q95 14 152 44') +
      L('M146 43L152 44L149 38') +
      travel('M38 44Q95 14 152 44', 'clay', '2.8s') +
      label(110, 108, 'sorting puts duplicates side by side'),
    // Shows: a sorted array starting at [1, 2, 3, 4] with anchor i = 1 and a ? asking if any triplet can sum to 0
    guess:
      box(30, 44, 34, 28, 'clay') +
      box(72, 44, 34, 28, 'sand') +
      box(114, 44, 34, 28, 'sand') +
      box(156, 44, 34, 28, 'sand') +
      label(47, 62, '1') +
      label(89, 62, '2') +
      label(131, 62, '3') +
      label(173, 62, '4') +
      dot(47, 32, 'clay', 4) +
      label(110, 26, 'nums[i] > 0 -> sum = 0?') +
      label(110, 106, 'can three positives add to 0?')
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <set>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a) {',
    '    sort(a.begin(), a.end());',
    '    int n = static_cast<int>(a.size());',
    '    set<vector<int>> uniq;',
    '    for (int i = 0; i < n; ++i)',
    '      for (int j = i + 1; j < n; ++j)',
    '        for (int k = j + 1; k < n; ++k)',
    '          if (a[i] + a[j] + a[k] == 0) uniq.insert({a[i], a[j], a[k]});',
    '    return vector<vector<int>>(uniq.begin(), uniq.end());',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {0, 0},',
    '    {0, 0, 0},',
    '    {0, 0, 0, 0},',
    '    {1, 2, 3, 4},',
    '    {-1, 0, 1, 2, -1, -4},',
    '    {-2, 0, 1, 1, 2}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (threeSum(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 80; ++t) {',
    '    int n = rand() % 14;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = (rand() % 11) - 5;',
    '    if (threeSum(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sorting once unlocks two superpowers at the same time: a linear two-pointer pair search and effortless duplicate skipping without a hash set.',
    uses: [
      {
        title: 'Zero-sum balancing and reconciliation',
        detail: 'Finding three adjustments or entries that cancel out to zero uses the exact same anchor-plus-two-pointers squeeze.'
      },
      {
        title: 'Template for k-Sum problems',
        detail: 'Fixing one element and reducing 3-Sum to sorted Two-Sum is the same recursive reduction that powers 4-Sum and general $k$-Sum.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'In an unsorted array, duplicates can hide anywhere, so you need a set of sorted triplets just to avoid printing `[-1, 0, 1]` twice. Sorting the array first puts identical values right next to each other: skipping duplicates becomes a one-line neighbor check (`nums[i] == nums[i - 1]`), and the remaining two-number search runs in $O(n)$ with two inward pointers.'
  },
  guessFirst: {
    question: 'After sorting `nums` in ascending order, suppose the outer anchor `nums[i]` is already strictly positive (`nums[i] > 0`). What can we safely do?',
    choices: [
      'Stop the entire outer loop immediately — every element to the right is also $> 0$, so no triplet can ever sum to $0$',
      'Skip only `nums[i]` and keep checking larger `i`',
      'Move `right` to the left until `nums[right]` becomes negative'
    ],
    correctIndex: 0,
    explanation: 'Because the array is sorted, `nums[i] <= nums[left] <= nums[right]`. Once `nums[i] > 0`, all three numbers are strictly positive, so their sum is strictly greater than $0$ for every remaining choice.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-force',
      name: 'Three nested loops',
      wasteful: null,
      idea: 'Try every index triple `i < j < k`. Whenever `nums[i] + nums[j] + nums[k] == 0`, sort those three numbers and insert the triplet into a set so duplicates are removed.',
      hasCallStack: false,
      pseudo: [
        'uniq = empty set of sorted triplets',
        'for i from 0 to n - 3:',
        '  for j from i + 1 to n - 2:',
        '    for k from j + 1 to n - 1:',
        '      if nums[i] + nums[j] + nums[k] == 0:',
        '        insert sorted([nums[i], nums[j], nums[k]]) into uniq',
        'return list(uniq)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        '#include <set>',
        'using namespace std;',
        '',
        'vector<vector<int>> threeSum(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    set<vector<int>> uniq;',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            for (int k = j + 1; k < n; ++k) {',
        '                if (nums[i] + nums[j] + nums[k] == 0) {',
        '                    vector<int> t = {nums[i], nums[j], nums[k]};',
        '                    sort(t.begin(), t.end());',
        '                    uniq.insert(t);',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return vector<vector<int>>(uniq.begin(), uniq.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the most direct way to find all unique zero-sum triplets?',
          answer: 'Test every group of three distinct indices, and keep each matching triplet in a set so repeats are dropped.',
          code: [
            'check every triple of indices; store each sorted zero-sum triple in a set'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (three nested loops)',
          question: 'How do we visit every combination of 3 distinct positions without repeating index combinations?',
          answer: 'Use three nested loops with `0 <= i < j < k < n`.',
          code: [
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 2:',
            '    for k from j + 1 to n - 1:',
            '      check triple (i, j, k)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What condition tells us `(i, j, k)` is a valid triplet?',
          answer: '`nums[i] + nums[j] + nums[k] == 0`.',
          code: [
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 2:',
            '    for k from j + 1 to n - 1:',
            '      if nums[i] + nums[j] + nums[k] == 0:',
            '        record triplet'
          ],
          added: [3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do we sort each triplet before inserting it into `uniq`?',
          answer: 'Because `[-1, 0, 1]` and `[0, 1, -1]` are the same triplet; sorting them to `[-1, 0, 1]` lets the set `uniq` recognize duplicates.',
          code: [
            'uniq = empty set of sorted triplets',
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 2:',
            '    for k from j + 1 to n - 1:',
            '      if nums[i] + nums[j] + nums[k] == 0:',
            '        insert sorted([nums[i], nums[j], nums[k]]) into uniq'
          ],
          added: [0, 5]
        },
        {
          label: '5. The decision (deduplication)',
          question: 'What if the same value appears at different indices and forms the same triplet again?',
          answer: 'Inserting the sorted triplet into `uniq` silently ignores it if it is already present.',
          code: [
            'uniq = empty set of sorted triplets',
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 2:',
            '    for k from j + 1 to n - 1:',
            '      if nums[i] + nums[j] + nums[k] == 0:',
            '        insert sorted([nums[i], nums[j], nums[k]]) into uniq'
          ],
          added: [5]
        },
        {
          label: '6. The edges (fewer than 3 elements or no match)',
          question: 'What if `n < 3` or no triplet sums to `0`?',
          answer: 'The loops run 0 times (or never insert), and `return list(uniq)` returns an empty list `[]`.',
          code: [
            'uniq = empty set of sorted triplets',
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 2:',
            '    for k from j + 1 to n - 1:',
            '      if nums[i] + nums[j] + nums[k] == 0:',
            '        insert sorted([nums[i], nums[j], nums[k]]) into uniq',
            'return list(uniq)'
          ],
          added: [6]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const uniq = new Map();
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const sortedTrips = () =>
          Array.from(uniq.values()).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
        const makeTrays = (activeKey = null) => {
          const list = sortedTrips();
          const items = list.map((t) => ({ id: `t-${t.join(',')}`, val: `[${t.join(',')}]` }));
          const act = activeKey ? items.findIndex((it) => it.id === `t-${activeKey}`) : -1;
          return [{ label: 'triplets', items, active: act >= 0 ? [act] : [] }];
        };

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: `Check all index triples (i, j, k) with $n = ${n}$ to find sums equal to 0.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 2; i++) {
          for (let j = i + 1; j < n - 1; j++) {
            for (let k = j + 1; k < n; k++) {
              const s = arr[i].val + arr[j].val + arr[k].val;
              if (s === 0) {
                const trip = [arr[i].val, arr[j].val, arr[k].val].sort((x, y) => x - y);
                const key = trip.join(',');
                const isNew = !uniq.has(key);
                uniq.set(key, trip);
                steps.push({
                  items: snap(),
                  trays: makeTrays(key),
                  say: isNew
                    ? `Hit! (${i}, ${j}, ${k}) -> ${arr[i].val} + ${arr[j].val} + ${arr[k].val} = 0. Add [${trip.join(', ')}].`
                    : `Hit at (${i}, ${j}, ${k}), but [${trip.join(', ')}] is already in the set.`,
                  vars: { i, j, k, sum: 0 },
                  pseudoLine: [4, 5],
                  cppLine: [11, 14],
                  active: [i, j, k],
                  compare: [i, j, k],
                  swapping: [],
                  sorted: [],
                  found: [i, j, k],
                  pointers: { i, j, k },
                  special: {}
                });
              }
            }
          }
        }

        const result = sortedTrips();
        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: result.length
            ? `Found ${result.length} unique zero-sum triplet${result.length === 1 ? '' : 's'}.`
            : 'No triplet sums to 0. Return [].',
          vars: { count: result.length },
          pseudoLine: 6,
          cppLine: 19,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result
        });
        return steps;
      }
    },
    {
      id: 'hash-set',
      name: 'Fix one + hash set',
      wasteful: 'The third loop scans the remaining array for `-(nums[i] + nums[j])`, spending $O(n^3)$ time when a hash set can answer that lookup in $O(1)$.',
      idea: 'Fix `i`, then scan `j` from `i + 1` to `n - 1` with a fresh `seen` set. If `need = -(nums[i] + nums[j])` is in `seen`, record the sorted triplet; otherwise add `nums[j]` to `seen`.',
      hasCallStack: false,
      pseudo: [
        'uniq = empty set of sorted triplets',
        'for i from 0 to n - 3:',
        '  seen = empty set',
        '  for j from i + 1 to n - 1:',
        '    need = -(nums[i] + nums[j])',
        '    if need is in seen:',
        '      insert sorted([nums[i], nums[j], need]) into uniq',
        '    add nums[j] to seen',
        'return list(uniq)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        '#include <set>',
        '#include <unordered_set>',
        'using namespace std;',
        '',
        'vector<vector<int>> threeSum(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    set<vector<int>> uniq;',
        '    for (int i = 0; i < n; ++i) {',
        '        unordered_set<int> seen;',
        '        for (int j = i + 1; j < n; ++j) {',
        '            int need = -(nums[i] + nums[j]);',
        '            if (seen.count(need)) {',
        '                vector<int> t = {nums[i], nums[j], need};',
        '                sort(t.begin(), t.end());',
        '                uniq.insert(t);',
        '            }',
        '            seen.insert(nums[j]);',
        '        }',
        '    }',
        '    return vector<vector<int>>(uniq.begin(), uniq.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Once we fix the first number `nums[i]`, what smaller problem is left for the rest of the array?',
          answer: 'Two Sum with target `-nums[i]` — which we can solve in one pass with a hash set.',
          code: [
            'fix each nums[i], then use a hash set to find pairs to its right summing to -nums[i]'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'How many nested loops do we need now?',
          answer: 'Two loops: outer `i` fixes the first element, and inner `j` walks `i + 1..n - 1` looking up complements.',
          code: [
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 1:',
            '    check if -(nums[i] + nums[j]) was already seen after i'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At index `j`, what exact third number do we look for in `seen`?',
          answer: '`need = -(nums[i] + nums[j])`. Check `seen` first, then insert `nums[j]` into `seen`.',
          code: [
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 1:',
            '    need = -(nums[i] + nums[j])',
            '    if need is in seen: record sorted triplet',
            '    add nums[j] to seen'
          ],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must `seen` be reset to an empty set for every new `i`?',
          answer: 'Elements before `i` (or `nums[i]` itself) must not be reused in a triplet anchored at `i`; resetting `seen` keeps only elements strictly between `i` and `j`.',
          code: [
            'uniq = empty set of sorted triplets',
            'for i from 0 to n - 3:',
            '  seen = empty set',
            '  for j from i + 1 to n - 1:',
            '    need = -(nums[i] + nums[j])',
            '    if need is in seen: record sorted triplet',
            '    add nums[j] to seen'
          ],
          added: [0, 2]
        },
        {
          label: '5. The decision (recording unique triplets)',
          question: 'How do we avoid duplicate triplets when `need` is found?',
          answer: 'Sort `[nums[i], nums[j], need]` and insert it into `uniq`.',
          code: [
            'uniq = empty set of sorted triplets',
            'for i from 0 to n - 3:',
            '  seen = empty set',
            '  for j from i + 1 to n - 1:',
            '    need = -(nums[i] + nums[j])',
            '    if need is in seen:',
            '      insert sorted([nums[i], nums[j], need]) into uniq',
            '    add nums[j] to seen'
          ],
          added: [5, 6]
        },
        {
          label: '6. The edges (n < 3 or all zeros)',
          question: 'What happens on `[0, 0, 0, 0]` or an array of length 2?',
          answer: 'For `[0, 0, 0, 0]`, `seen` only holds values between `i` and `j` so three distinct indices form `[0, 0, 0]` and `uniq` keeps one copy. For `n < 3`, `return list(uniq)` returns `[]`.',
          code: [
            'uniq = empty set of sorted triplets',
            'for i from 0 to n - 3:',
            '  seen = empty set',
            '  for j from i + 1 to n - 1:',
            '    need = -(nums[i] + nums[j])',
            '    if need is in seen:',
            '      insert sorted([nums[i], nums[j], need]) into uniq',
            '    add nums[j] to seen',
            'return list(uniq)'
          ],
          added: [8]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const uniq = new Map();
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const sortedTrips = () =>
          Array.from(uniq.values()).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
        const makeTrays = (seenList, activeKey = null) => {
          const list = sortedTrips();
          const tripItems = list.map((t) => ({ id: `t-${t.join(',')}`, val: `[${t.join(',')}]` }));
          const act = activeKey ? tripItems.findIndex((it) => it.id === `t-${activeKey}`) : -1;
          return [
            { label: 'seen (between i and j)', items: seenList.map((v, k) => ({ id: `s-${k}-${v}`, val: v })), active: [] },
            { label: 'triplets', items: tripItems, active: act >= 0 ? [act] : [] }
          ];
        };

        steps.push({
          items: snap(),
          trays: makeTrays([]),
          say: 'Fix each index `i` and use a `seen` set for the remaining elements.',
          vars: { n },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 2; i++) {
          const seen = new Set();
          for (let j = i + 1; j < n; j++) {
            const need = -(arr[i].val + arr[j].val);
            if (seen.has(need)) {
              const trip = [arr[i].val, arr[j].val, need].sort((x, y) => x - y);
              const key = trip.join(',');
              uniq.set(key, trip);
              steps.push({
                items: snap(),
                trays: makeTrays(Array.from(seen), key),
                say: `Anchor i=${i} (${arr[i].val}), j=${j} (${arr[j].val}): need = ${need} is in seen! Record [${trip.join(', ')}].`,
                vars: { i, j, need },
                pseudoLine: [4, 5, 6],
                cppLine: [12, 13, 16],
                active: [i, j],
                compare: [i, j],
                swapping: [],
                sorted: [],
                found: [i, j],
                pointers: { i, j },
                special: {}
              });
            }
            seen.add(arr[j].val);
          }
        }

        const result = sortedTrips();
        steps.push({
          items: snap(),
          trays: makeTrays([]),
          say: result.length
            ? `Done in $O(n^2)$! Found ${result.length} unique triplet${result.length === 1 ? '' : 's'}.`
            : 'No triplet sums to 0. Return [].',
          vars: { count: result.length },
          pseudoLine: 8,
          cppLine: 21,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result
        });
        return steps;
      }
    },
    {
      id: 'sort-two-pointers',
      name: 'Sort & two pointers',
      wasteful: 'The hash-set approach allocates extra sets for both lookups and deduplicating triplets, even though sorting once lets two pointers do both in $O(1)$ extra space.',
      idea: 'Sort `nums` ascending. Fix `i` (skipping duplicate values), then squeeze `left = i + 1` and `right = n - 1` inward. Move `left` up when sum $< 0$, `right` down when sum $> 0$, and skip duplicate values after every match.',
      hasCallStack: false,
      pseudo: [
        'sort nums in ascending order',
        'ans = []',
        'for i from 0 to n - 3:',
        '  if i > 0 and nums[i] == nums[i - 1]: continue',
        '  if nums[i] > 0: break',
        '  left = i + 1, right = n - 1',
        '  while left < right:',
        '    s = nums[i] + nums[left] + nums[right]',
        '    if s < 0: left = left + 1',
        '    else if s > 0: right = right - 1',
        '    else:',
        '      append [nums[i], nums[left], nums[right]] to ans',
        '      skip duplicate nums[left] and nums[right]',
        '      left = left + 1, right = right - 1',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<vector<int>> threeSum(vector<int> nums) {',
        '    sort(nums.begin(), nums.end());',
        '    int n = static_cast<int>(nums.size());',
        '    vector<vector<int>> ans;',
        '    for (int i = 0; i < n - 2; ++i) {',
        '        if (i > 0 && nums[i] == nums[i - 1]) continue;',
        '        if (nums[i] > 0) break;',
        '        int left = i + 1, right = n - 1;',
        '        while (left < right) {',
        '            int s = nums[i] + nums[left] + nums[right];',
        '            if (s < 0) ++left;',
        '            else if (s > 0) --right;',
        '            else {',
        '                ans.push_back({nums[i], nums[left], nums[right]});',
        '                while (left < right && nums[left] == nums[left + 1]) ++left;',
        '                while (left < right && nums[right] == nums[right - 1]) --right;',
        '                ++left;',
        '                --right;',
        '            }',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does sorting `nums` eliminate both the hash set and the duplicate-triplet set?',
          answer: 'In a sorted array, moving `left` right increases the sum, moving `right` left decreases it, and equal values sit side by side so we can hop right over duplicates.',
          code: [
            'sort nums; fix each distinct nums[i], then squeeze left & right inward to hit sum 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (anchor + squeeze)',
          question: 'What are the two nested loops?',
          answer: 'Outer loop picks anchor `i` from `0` to `n - 3`; inner `while left < right` squeezes two pointers across the suffix `i + 1..n - 1`.',
          code: [
            'sort nums in ascending order',
            'for i from 0 to n - 3:',
            '  left = i + 1, right = n - 1',
            '  while left < right:',
            '    adjust left and right based on sum'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `s = nums[i] + nums[left] + nums[right]` is too small or too large, which pointer moves?',
          answer: 'If `s < 0`, move `left = left + 1` to raise the sum; if `s > 0`, move `right = right - 1` to lower it.',
          code: [
            'sort nums in ascending order',
            'for i from 0 to n - 3:',
            '  left = i + 1, right = n - 1',
            '  while left < right:',
            '    s = nums[i] + nums[left] + nums[right]',
            '    if s < 0: left = left + 1',
            '    else if s > 0: right = right - 1',
            '    else: record triplet and move both pointers'
          ],
          added: [4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What output list do we initialize before the outer loop?',
          answer: '`ans = []` — because we skip duplicates in place, we can append straight to a plain list.',
          code: [
            'sort nums in ascending order',
            'ans = []',
            'for i from 0 to n - 3:',
            '  left = i + 1, right = n - 1',
            '  while left < right:',
            '    s = nums[i] + nums[left] + nums[right]',
            '    if s < 0: left = left + 1',
            '    else if s > 0: right = right - 1',
            '    else: record triplet and move both pointers'
          ],
          added: [1]
        },
        {
          label: '5. The decision (skipping duplicates)',
          question: 'Where do duplicates need to be skipped so no triplet is emitted twice?',
          answer: 'In two places: skip `i` if `i > 0 and nums[i] == nums[i - 1]`, and after recording a match, advance `left` and `right` past any repeated copies of their values.',
          code: [
            'sort nums in ascending order',
            'ans = []',
            'for i from 0 to n - 3:',
            '  if i > 0 and nums[i] == nums[i - 1]: continue',
            '  left = i + 1, right = n - 1',
            '  while left < right:',
            '    s = nums[i] + nums[left] + nums[right]',
            '    if s < 0: left = left + 1',
            '    else if s > 0: right = right - 1',
            '    else:',
            '      append [nums[i], nums[left], nums[right]] to ans',
            '      skip duplicate nums[left] and nums[right]',
            '      left = left + 1, right = right - 1'
          ],
          added: [3, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (positive anchor & n < 3)',
          question: 'When can the outer loop stop early, and what if `n < 3`?',
          answer: 'If `nums[i] > 0`, `break` immediately because three positive numbers cannot sum to `0`. If `n < 3`, the loop skips and returns `[]`.',
          code: [
            'sort nums in ascending order',
            'ans = []',
            'for i from 0 to n - 3:',
            '  if i > 0 and nums[i] == nums[i - 1]: continue',
            '  if nums[i] > 0: break',
            '  left = i + 1, right = n - 1',
            '  while left < right:',
            '    s = nums[i] + nums[left] + nums[right]',
            '    if s < 0: left = left + 1',
            '    else if s > 0: right = right - 1',
            '    else:',
            '      append [nums[i], nums[left], nums[right]] to ans',
            '      skip duplicate nums[left] and nums[right]',
            '      left = left + 1, right = right - 1',
            'return ans'
          ],
          added: [4, 14]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        arr.sort((a, b) => a.val - b.val);
        const n = arr.length;
        const ans = [];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const makeTrays = (activeLast = false) => [
          {
            label: 'triplets',
            items: ans.map((t, k) => ({ id: `a-${k}`, val: `[${t.join(',')}]` })),
            active: activeLast && ans.length ? [ans.length - 1] : []
          }
        ];

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: 'Sort the array ascending so two pointers can squeeze toward 0 and duplicates sit together.',
          vars: { n },
          pseudoLine: [0, 1],
          cppLine: [5, 7],
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, k) => k),
          special: {}
        });

        for (let i = 0; i < n - 2; i++) {
          if (i > 0 && arr[i].val === arr[i - 1].val) {
            steps.push({
              items: snap(),
              trays: makeTrays(),
              say: `Skip duplicate anchor nums[${i}] = ${arr[i].val}.`,
              vars: { i },
              pseudoLine: 3,
              cppLine: 9,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: {}
            });
            continue;
          }
          if (arr[i].val > 0) {
            steps.push({
              items: snap(),
              trays: makeTrays(),
              say: `Anchor nums[${i}] = ${arr[i].val} > 0. No later triplet can sum to 0 — stop early.`,
              vars: { i },
              pseudoLine: 4,
              cppLine: 10,
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: {}
            });
            break;
          }

          let left = i + 1;
          let right = n - 1;
          while (left < right) {
            const s = arr[i].val + arr[left].val + arr[right].val;
            if (s < 0) {
              steps.push({
                items: snap(),
                trays: makeTrays(),
                say: `${arr[i].val} + ${arr[left].val} + ${arr[right].val} = ${s} < 0. Move left right.`,
                vars: { i, left, right, s },
                pseudoLine: [7, 8],
                cppLine: [13, 14],
                active: [i, left, right],
                compare: [left, right],
                swapping: [],
                sorted: [],
                pointers: { i, L: left, R: right },
                special: {}
              });
              left++;
            } else if (s > 0) {
              steps.push({
                items: snap(),
                trays: makeTrays(),
                say: `${arr[i].val} + ${arr[left].val} + ${arr[right].val} = ${s} > 0. Move right left.`,
                vars: { i, left, right, s },
                pseudoLine: [7, 9],
                cppLine: [13, 15],
                active: [i, left, right],
                compare: [left, right],
                swapping: [],
                sorted: [],
                pointers: { i, L: left, R: right },
                special: {}
              });
              right--;
            } else {
              ans.push([arr[i].val, arr[left].val, arr[right].val]);
              steps.push({
                items: snap(),
                trays: makeTrays(true),
                say: `Match! ${arr[i].val} + ${arr[left].val} + ${arr[right].val} = 0. Record triplet and skip duplicates.`,
                vars: { i, left, right, s: 0 },
                pseudoLine: [11, 12, 13],
                cppLine: [17, 18, 19],
                active: [i, left, right],
                compare: [],
                swapping: [],
                sorted: [],
                found: [i, left, right],
                pointers: { i, L: left, R: right },
                special: {}
              });
              while (left < right && arr[left].val === arr[left + 1].val) left++;
              while (left < right && arr[right].val === arr[right - 1].val) right--;
              left++;
              right--;
            }
          }
        }

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: ans.length
            ? `Done! Found ${ans.length} unique zero-sum triplet${ans.length === 1 ? '' : 's'} with $O(1)$ extra space.`
            : 'No zero-sum triplet exists. Return [].',
          vars: { count: ans.length },
          pseudoLine: 14,
          cppLine: 25,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: ans
        });
        return steps;
      }
    }
  ],
  slips: [
    'Skipping duplicates only on `i` and forgetting to skip duplicate `left` and `right` values after recording a match.',
    'Checking `nums[i] == nums[i + 1]` instead of `nums[i] == nums[i - 1]` — that skips valid triplets like `[-1, -1, 2]` where the anchor value is used twice.',
    'Forgetting `left < right` inside the duplicate-skipping `while` loops, which can walk past the array bounds.'
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Sorting takes $O(n \\log n)$, and each of the $n$ anchors runs a linear $O(n)$ two-pointer sweep.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the output list (and in-place sort), only pointers `i`, `left`, and `right` are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/3-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/3sum'
  }
};
