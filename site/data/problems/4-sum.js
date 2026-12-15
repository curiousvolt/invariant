import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: '4-sum',
  topic: 'arrays',
  title: '4 Sum',
  summary: 'Find all unique quadruplets `[a, b, c, d]` in an array that add up to `target`, without repeating the same quadruplet twice.',
  defaultInput: { nums: [1, 0, -1, 0, -2, 2], target: 0 },
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 8) - 3);
    const target = Math.random() < 0.2 ? 25 : Math.floor(Math.random() * 7) - 2;
    return { nums, target };
  },
  expected({ nums, target }) {
    const a = [...nums].sort((x, y) => x - y);
    const n = a.length;
    const out = [];
    for (let i = 0; i < n - 3; i++) {
      if (i > 0 && a[i] === a[i - 1]) continue;
      for (let j = i + 1; j < n - 2; j++) {
        if (j > i + 1 && a[j] === a[j - 1]) continue;
        let left = j + 1;
        let right = n - 1;
        while (left < right) {
          const s = a[i] + a[j] + a[left] + a[right];
          if (s < target) left++;
          else if (s > target) right--;
          else {
            out.push([a[i], a[j], a[left], a[right]]);
            while (left < right && a[left] === a[left + 1]) left++;
            while (left < right && a[right] === a[right - 1]) right--;
            left++;
            right--;
          }
        }
      }
    }
    return out;
  },
  art: {
    // Shows: a sorted array with two fixed anchors i and j (blue) and two inward pointers L and R (sage/clay)
    why:
      box(14, 48, 28, 26, 'blue') +
      box(48, 48, 28, 26, 'blue') +
      box(82, 48, 28, 26, 'sage') +
      box(116, 48, 28, 26, '') +
      box(150, 48, 28, 26, '') +
      box(184, 48, 28, 26, 'clay') +
      label(28, 65, '-2') +
      label(62, 65, '-1') +
      label(96, 65, '0') +
      label(130, 65, '0') +
      label(164, 65, '1') +
      label(198, 65, '2') +
      label(28, 36, 'i') +
      label(62, 36, 'j') +
      L('M96 36H134M198 36H160') +
      travel('M96 36H134', 'sage', '2.5s') +
      travel('M198 36H160', 'clay', '2.5s') +
      label(110, 108, 'fix i & j, squeeze L & R'),
    // Shows: a ladder of reductions 4-Sum -> 3-Sum -> 2-Sum (two pointers)
    story:
      box(22, 18, 176, 22, 'blue') +
      label(110, 33, '4-Sum: fix i') +
      box(42, 48, 136, 22, 'sage') +
      label(110, 63, '3-Sum: fix j') +
      box(62, 78, 96, 22, 'clay') +
      label(110, 93, '2-Sum: L & R') +
      travel('M110 40V78', 'clay', '2.6s') +
      label(110, 118, 'peel one anchor per layer'),
    // Shows: array [2, 2, 2, 2] with i at 0 and j at 1, asking why j > i + 1 differs from j > 0
    guess:
      box(26, 44, 36, 28, 'blue') +
      box(70, 44, 36, 28, 'clay') +
      box(114, 44, 36, 28, 'sand') +
      box(158, 44, 36, 28, 'sand') +
      label(44, 62, '2') +
      label(88, 62, '2') +
      label(132, 62, '2') +
      label(176, 62, '2') +
      label(44, 34, 'i') +
      label(88, 34, 'j') +
      dot(88, 82, 'clay', 3.5) +
      label(110, 108, 'target = 8: j > 0 vs j > i + 1?')
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <set>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<int> a, int target) {',
    '    sort(a.begin(), a.end());',
    '    int n = static_cast<int>(a.size());',
    '    set<vector<int>> uniq;',
    '    for (int i = 0; i < n; ++i)',
    '      for (int j = i + 1; j < n; ++j)',
    '        for (int k = j + 1; k < n; ++k)',
    '          for (int l = k + 1; l < n; ++l)',
    '            if (0LL + a[i] + a[j] + a[k] + a[l] == target)',
    '              uniq.insert({a[i], a[j], a[k], a[l]});',
    '    return vector<vector<int>>(uniq.begin(), uniq.end());',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {',
    '    {{}, 0},',
    '    {{1, 2, 3}, 6},',
    '    {{2, 2, 2, 2}, 8},',
    '    {{2, 2, 2, 2, 2}, 8},',
    '    {{1, 2, 3, 4}, 100},',
    '    {{1, 0, -1, 0, -2, 2}, 0},',
    '    {{1000000000, 1000000000, 1000000000, 1000000000}, 0}',
    '  };',
    '  for (const auto& tc : fixed) {',
    '    if (fourSum(tc.first, tc.second) != ref(tc.first, tc.second)) return 1;',
    '  }',
    '  for (int t = 0; t < 60; ++t) {',
    '    int n = rand() % 11;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = (rand() % 9) - 4;',
    '    int target = (rand() % 11) - 5;',
    '    if (fourSum(a, target) != ref(a, target)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '4-Sum shows that $k$-Sum is not a new trick each time — you fix $k - 2$ sorted anchors and let the same two-pointer squeeze handle the last two numbers.',
    uses: [
      {
        title: 'Multi-item bundle matching',
        detail: 'Finding combinations of four components, weights, or adjustments that hit an exact total without duplicate combinations.'
      },
      {
        title: 'General k-Sum reduction',
        detail: 'Every extra element adds one outer loop with a neighbor duplicate guard, reducing $O(n^k)$ brute force to $O(n^{k - 1})$.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Look closely at 4-Sum next to 3-Sum: the inner `left`/`right` loop is identical! Sorting the array once gives you a clean pattern for any $k$: peel off one anchor at a time (skipping equal neighbors after the anchor\'s starting position), and when only two numbers remain, squeeze `left` and `right` in linear time. The one new hazard is integer overflow — adding four 32-bit integers can exceed $2^{31} - 1$, so summing in 64-bit `long long` keeps comparisons exact.'
  },
  guessFirst: {
    question: 'On `nums = [2, 2, 2, 2]` with `target = 8`, what happens if your inner anchor skips duplicates with `if j > 0 and nums[j] == nums[j - 1]: continue` instead of `j > i + 1`?',
    choices: [
      'It skips `j = 1` because `nums[1] == nums[0]`, returning `[]` and missing `[2, 2, 2, 2]`',
      'It returns `[2, 2, 2, 2]` twice',
      'It behaves identically because `i` starts at `0`'
    ],
    correctIndex: 0,
    explanation: 'At `i = 0`, the very first valid choice for `j` is `j = i + 1 = 1`. Using `j > 0` compares `nums[1]` against `nums[0]` (which belongs to `i`, not a previous `j`), wrongly skipping `j = 1`. Using `j > i + 1` only skips values that `j` itself has already tried.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-force',
      name: 'Four nested loops',
      wasteful: null,
      idea: 'Try every 4-tuple of indices `i < j < k < l`. Whenever their sum equals `target`, sort those four numbers and insert them into a set so duplicate quadruplets are removed.',
      hasCallStack: false,
      pseudo: [
        'uniq = empty set of sorted quadruplets',
        'for i from 0 to n - 4:',
        '  for j from i + 1 to n - 3:',
        '    for k from j + 1 to n - 2:',
        '      for l from k + 1 to n - 1:',
        '        if nums[i] + nums[j] + nums[k] + nums[l] == target:',
        '          insert sorted([nums[i], nums[j], nums[k], nums[l]]) into uniq',
        'return list(uniq)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        '#include <set>',
        'using namespace std;',
        '',
        'vector<vector<int>> fourSum(vector<int> nums, int target) {',
        '    int n = static_cast<int>(nums.size());',
        '    set<vector<int>> uniq;',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            for (int k = j + 1; k < n; ++k) {',
        '                for (int l = k + 1; l < n; ++l) {',
        '                    long long s = 0LL + nums[i] + nums[j] + nums[k] + nums[l];',
        '                    if (s == target) {',
        '                        vector<int> q = {nums[i], nums[j], nums[k], nums[l]};',
        '                        sort(q.begin(), q.end());',
        '                        uniq.insert(q);',
        '                    }',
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
          question: 'What is the direct brute-force way to find every unique quadruplet summing to `target`?',
          answer: 'Test every group of four distinct indices, sort any matching group of four values, and keep it in a set.',
          code: [
            'try every 4-tuple of indices; store each sorted matching quadruplet in a set'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (four nested loops)',
          question: 'How do we pick four distinct indices in increasing order?',
          answer: 'Four nested loops with `0 <= i < j < k < l < n`.',
          code: [
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    for k from j + 1 to n - 2:',
            '      for l from k + 1 to n - 1:',
            '        check 4-tuple (i, j, k, l)'
          ],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What sum do we test inside the innermost loop?',
          answer: 'Check whether `nums[i] + nums[j] + nums[k] + nums[l] == target` (using 64-bit arithmetic in C++ so large values cannot overflow).',
          code: [
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    for k from j + 1 to n - 2:',
            '      for l from k + 1 to n - 1:',
            '        if nums[i] + nums[j] + nums[k] + nums[l] == target:',
            '          record sorted quadruplet'
          ],
          added: [4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do we make sure duplicate quadruplets are only kept once?',
          answer: 'Keep a set `uniq` and sort `[nums[i], nums[j], nums[k], nums[l]]` before inserting it.',
          code: [
            'uniq = empty set of sorted quadruplets',
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    for k from j + 1 to n - 2:',
            '      for l from k + 1 to n - 1:',
            '        if nums[i] + nums[j] + nums[k] + nums[l] == target:',
            '          insert sorted([nums[i], nums[j], nums[k], nums[l]]) into uniq'
          ],
          added: [0, 6]
        },
        {
          label: '5. The decision (why sorting the 4 values matters)',
          question: 'Why cannot we insert `[nums[i], nums[j], nums[k], nums[l]]` unsorted into `uniq`?',
          answer: 'Because `[1, 0, -1, 0]` and `[-1, 0, 0, 1]` would look different to the set even though they are the exact same quadruplet.',
          code: [
            'uniq = empty set of sorted quadruplets',
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    for k from j + 1 to n - 2:',
            '      for l from k + 1 to n - 1:',
            '        if nums[i] + nums[j] + nums[k] + nums[l] == target:',
            '          insert sorted([nums[i], nums[j], nums[k], nums[l]]) into uniq'
          ],
          added: [6]
        },
        {
          label: '6. The edges (n < 4 or no answer)',
          question: 'What if `nums` has fewer than 4 elements or no quadruplet matches `target`?',
          answer: 'The loops never match and `return list(uniq)` returns `[]`.',
          code: [
            'uniq = empty set of sorted quadruplets',
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    for k from j + 1 to n - 2:',
            '      for l from k + 1 to n - 1:',
            '        if nums[i] + nums[j] + nums[k] + nums[l] == target:',
            '          insert sorted([nums[i], nums[j], nums[k], nums[l]]) into uniq',
            'return list(uniq)'
          ],
          added: [7]
        }
      ],
      generateSteps({ nums, target }) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const uniq = new Map();
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const sortedQuads = () =>
          Array.from(uniq.values()).sort(
            (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]
          );
        const makeTrays = (activeKey = null) => {
          const list = sortedQuads();
          const items = list.map((q) => ({ id: `q-${q.join(',')}`, val: `[${q.join(',')}]` }));
          const act = activeKey ? items.findIndex((it) => it.id === `q-${activeKey}`) : -1;
          return [{ label: 'quadruplets', items, active: act >= 0 ? [act] : [] }];
        };

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: `Check all 4-tuples (i, j, k, l) summing to target = ${target}.`,
          vars: { n, target },
          pseudoLine: 0,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n - 3; i++) {
          for (let j = i + 1; j < n - 2; j++) {
            for (let k = j + 1; k < n - 1; k++) {
              for (let l = k + 1; l < n; l++) {
                const s = arr[i].val + arr[j].val + arr[k].val + arr[l].val;
                if (s === target) {
                  const quad = [arr[i].val, arr[j].val, arr[k].val, arr[l].val].sort((x, y) => x - y);
                  const key = quad.join(',');
                  const isNew = !uniq.has(key);
                  uniq.set(key, quad);
                  steps.push({
                    items: snap(),
                    trays: makeTrays(key),
                    say: isNew
                      ? `Hit at (${i}, ${j}, ${k}, ${l})! Sum = ${target}. Add [${quad.join(', ')}].`
                      : `Hit at (${i}, ${j}, ${k}, ${l}), but [${quad.join(', ')}] is already recorded.`,
                    vars: { target, i, j, k, l },
                    pseudoLine: [5, 6],
                    cppLine: [13, 16],
                    active: [i, j, k, l],
                    compare: [i, j, k, l],
                    swapping: [],
                    sorted: [],
                    found: [i, j, k, l],
                    pointers: { i, j, k, l },
                    special: {}
                  });
                }
              }
            }
          }
        }

        const result = sortedQuads();
        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: result.length
            ? `Found ${result.length} unique quadruplet${result.length === 1 ? '' : 's'} summing to ${target}.`
            : `No quadruplet sums to ${target}. Return [].`,
          vars: { target, count: result.length },
          pseudoLine: 7,
          cppLine: 22,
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
      wasteful: 'Four nested loops spend $O(n^4)$ time and allocate a deduplication set, whereas sorting once lets two pointers replace the inner two loops in $O(n^3)$ time and $O(1)$ extra space.',
      idea: 'Sort `nums` ascending. Fix `i` (skipping duplicates) and `j` (skipping duplicates with `j > i + 1`), then squeeze `left = j + 1` and `right = n - 1` inward toward `target`.',
      hasCallStack: false,
      pseudo: [
        'sort nums in ascending order',
        'ans = []',
        'for i from 0 to n - 4:',
        '  if i > 0 and nums[i] == nums[i - 1]: continue',
        '  for j from i + 1 to n - 3:',
        '    if j > i + 1 and nums[j] == nums[j - 1]: continue',
        '    left = j + 1, right = n - 1',
        '    while left < right:',
        '      s = nums[i] + nums[j] + nums[left] + nums[right]',
        '      if s < target: left = left + 1',
        '      else if s > target: right = right - 1',
        '      else:',
        '        append [nums[i], nums[j], nums[left], nums[right]] to ans',
        '        skip duplicate nums[left] and nums[right]',
        '        left = left + 1, right = right - 1',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<vector<int>> fourSum(vector<int> nums, int target) {',
        '    sort(nums.begin(), nums.end());',
        '    int n = static_cast<int>(nums.size());',
        '    vector<vector<int>> ans;',
        '    for (int i = 0; i < n - 3; ++i) {',
        '        if (i > 0 && nums[i] == nums[i - 1]) continue;',
        '        for (int j = i + 1; j < n - 2; ++j) {',
        '            if (j > i + 1 && nums[j] == nums[j - 1]) continue;',
        '            int left = j + 1, right = n - 1;',
        '            while (left < right) {',
        '                long long s = 0LL + nums[i] + nums[j] + nums[left] + nums[right];',
        '                if (s < target) ++left;',
        '                else if (s > target) --right;',
        '                else {',
        '                    ans.push_back({nums[i], nums[j], nums[left], nums[right]});',
        '                    while (left < right && nums[left] == nums[left + 1]) ++left;',
        '                    while (left < right && nums[right] == nums[right - 1]) --right;',
        '                    ++left;',
        '                    --right;',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we reuse the 3-Sum sorted two-pointer idea for 4-Sum?',
          answer: 'Sort the array, fix two anchors `i` and `j`, then use two inward pointers `left` and `right` to find the remaining pair.',
          code: [
            'sort nums; fix two anchors i and j, then squeeze left & right to hit target'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two anchors + squeeze)',
          question: 'What loops structure the search?',
          answer: 'Outer loop over `i`, middle loop over `j > i`, and inner `while left < right` over the remaining suffix.',
          code: [
            'sort nums in ascending order',
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    left = j + 1, right = n - 1',
            '    while left < right:',
            '      adjust left and right based on sum'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do `left` and `right` respond to `s = nums[i] + nums[j] + nums[left] + nums[right]`?',
          answer: 'If `s < target`, advance `left`; if `s > target`, retreat `right`; if `s == target`, record the quadruplet and move both pointers.',
          code: [
            'sort nums in ascending order',
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    left = j + 1, right = n - 1',
            '    while left < right:',
            '      s = nums[i] + nums[j] + nums[left] + nums[right]',
            '      if s < target: left = left + 1',
            '      else if s > target: right = right - 1',
            '      else: record quadruplet and move both pointers'
          ],
          added: [5, 6, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What output container do we initialize before the loops?',
          answer: '`ans = []`, because skipping duplicates in sorted order guarantees every appended quadruplet is already unique.',
          code: [
            'sort nums in ascending order',
            'ans = []',
            'for i from 0 to n - 4:',
            '  for j from i + 1 to n - 3:',
            '    left = j + 1, right = n - 1',
            '    while left < right:',
            '      s = nums[i] + nums[j] + nums[left] + nums[right]',
            '      if s < target: left = left + 1',
            '      else if s > target: right = right - 1',
            '      else: record quadruplet and move both pointers'
          ],
          added: [1]
        },
        {
          label: '5. The decision (duplicate guards on i, j, left, right)',
          question: 'Why must `j` check `j > i + 1` instead of `j > 0` when skipping duplicates?',
          answer: 'Because `j` starts at `i + 1`; `nums[i + 1]` is allowed to equal `nums[i]`, so `j` should only skip values that an earlier `j` already tried.',
          code: [
            'sort nums in ascending order',
            'ans = []',
            'for i from 0 to n - 4:',
            '  if i > 0 and nums[i] == nums[i - 1]: continue',
            '  for j from i + 1 to n - 3:',
            '    if j > i + 1 and nums[j] == nums[j - 1]: continue',
            '    left = j + 1, right = n - 1',
            '    while left < right:',
            '      s = nums[i] + nums[j] + nums[left] + nums[right]',
            '      if s < target: left = left + 1',
            '      else if s > target: right = right - 1',
            '      else:',
            '        append [nums[i], nums[j], nums[left], nums[right]] to ans',
            '        skip duplicate nums[left] and nums[right]',
            '        left = left + 1, right = right - 1'
          ],
          added: [3, 5, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (n < 4 & 64-bit sum)',
          question: 'What happens if `n < 4`, and why use `long long` for `s` in C++?',
          answer: 'When `n < 4`, `i < n - 3` is false so we return `[]`. Using `long long` prevents four large integers like $10^9$ from overflowing 32-bit `int`.',
          code: [
            'sort nums in ascending order',
            'ans = []',
            'for i from 0 to n - 4:',
            '  if i > 0 and nums[i] == nums[i - 1]: continue',
            '  for j from i + 1 to n - 3:',
            '    if j > i + 1 and nums[j] == nums[j - 1]: continue',
            '    left = j + 1, right = n - 1',
            '    while left < right:',
            '      s = nums[i] + nums[j] + nums[left] + nums[right]',
            '      if s < target: left = left + 1',
            '      else if s > target: right = right - 1',
            '      else:',
            '        append [nums[i], nums[j], nums[left], nums[right]] to ans',
            '        skip duplicate nums[left] and nums[right]',
            '        left = left + 1, right = right - 1',
            'return ans'
          ],
          added: [15]
        }
      ],
      generateSteps({ nums, target }) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        arr.sort((a, b) => a.val - b.val);
        const n = arr.length;
        const ans = [];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const makeTrays = (activeLast = false) => [
          {
            label: 'quadruplets',
            items: ans.map((q, k) => ({ id: `q-${k}`, val: `[${q.join(',')}]` })),
            active: activeLast && ans.length ? [ans.length - 1] : []
          }
        ];

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: `Sort ascending. Fix anchors i and j, then squeeze L and R toward target = ${target}.`,
          vars: { n, target },
          pseudoLine: [0, 1],
          cppLine: [5, 7],
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, k) => k),
          special: {}
        });

        for (let i = 0; i < n - 3; i++) {
          if (i > 0 && arr[i].val === arr[i - 1].val) continue;
          for (let j = i + 1; j < n - 2; j++) {
            if (j > i + 1 && arr[j].val === arr[j - 1].val) continue;
            let left = j + 1;
            let right = n - 1;
            while (left < right) {
              const s = arr[i].val + arr[j].val + arr[left].val + arr[right].val;
              if (s < target) {
                steps.push({
                  items: snap(),
                  trays: makeTrays(),
                  say: `${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${s} < ${target}. Move L right.`,
                  vars: { target, i, j, L: left, R: right, s },
                  pseudoLine: [8, 9],
                  cppLine: [14, 15],
                  active: [i, j, left, right],
                  compare: [left, right],
                  swapping: [],
                  sorted: [],
                  pointers: { i, j, L: left, R: right },
                  special: {}
                });
                left++;
              } else if (s > target) {
                steps.push({
                  items: snap(),
                  trays: makeTrays(),
                  say: `${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${s} > ${target}. Move R left.`,
                  vars: { target, i, j, L: left, R: right, s },
                  pseudoLine: [8, 10],
                  cppLine: [14, 16],
                  active: [i, j, left, right],
                  compare: [left, right],
                  swapping: [],
                  sorted: [],
                  pointers: { i, j, L: left, R: right },
                  special: {}
                });
                right--;
              } else {
                ans.push([arr[i].val, arr[j].val, arr[left].val, arr[right].val]);
                steps.push({
                  items: snap(),
                  trays: makeTrays(true),
                  say: `Match! ${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${target}. Record and skip duplicates.`,
                  vars: { target, i, j, L: left, R: right, s },
                  pseudoLine: [12, 13, 14],
                  cppLine: [18, 19, 20],
                  active: [i, j, left, right],
                  compare: [],
                  swapping: [],
                  sorted: [],
                  found: [i, j, left, right],
                  pointers: { i, j, L: left, R: right },
                  special: {}
                });
                while (left < right && arr[left].val === arr[left + 1].val) left++;
                while (left < right && arr[right].val === arr[right - 1].val) right--;
                left++;
                right--;
              }
            }
          }
        }

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: ans.length
            ? `Done in $O(n^3)$! Found ${ans.length} unique quadruplet${ans.length === 1 ? '' : 's'}.`
            : `No quadruplet sums to ${target}. Return [].`,
          vars: { target, count: ans.length },
          pseudoLine: 15,
          cppLine: 27,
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
    'Writing `if (j > 0 && nums[j] == nums[j - 1])` instead of `j > i + 1`, which skips valid quadruplets where `nums[i]` and `nums[j]` share the same value (like `[2, 2, 2, 2]`).',
    'Adding four 32-bit `int`s in C++ without promoting to `long long`, causing signed integer overflow on large inputs.',
    'Stopping early when `nums[i] > target` — unlike 3-Sum with target `0`, a negative `target` can be reached by adding more negative numbers, so `nums[i] > target` is NOT safe when `target < 0`.'
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: 'Two nested anchor loops (`i` and `j`) run $O(n^2)$ times, and each runs an $O(n)$ two-pointer sweep.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the output list (and in-place sort), only four pointer indices are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/4-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/4sum'
  }
};
