import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: '4-sum',
  topic: 'arrays',
  title: '4 Sum',
  summary: 'Find every different group of four numbers in a list that adds up to a given `target`, and list each group only once.',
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
      label(110, 108, 'fix i & j, squeeze L & R'),
    // Shows: a ladder of reductions 4-Sum -> 3-Sum -> 2-Sum (two pointers)
    story:
      box(22, 18, 176, 22, 'blue') +
      label(110, 33, '4-Sum: fix i') +
      box(42, 48, 136, 22, 'sage') +
      label(110, 63, '3-Sum: fix j') +
      box(62, 78, 96, 22, 'clay') +
      label(110, 93, '2-Sum: L & R') +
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
    hook: 'Once you can find three numbers, four is not a new idea: hold one more number still and use the same two fingers.',
    uses: [
      {
        title: 'Exact totals',
        detail: 'Picking four parts, weights or amounts that add up to exactly the total you need.'
      },
      {
        title: 'Any group size',
        detail: 'Each extra number adds one more outer loop, and each loop skips repeated values the same way.'
      }
    ]
  },
  story: {
    title: 'The same move, one layer deeper',
    text: 'Put 4 Sum next to 3 Sum and the inner part is the same: two fingers closing in. Sort once, hold numbers still one at a time, and when only two are left to find, let the fingers do it. There is one new danger. Four large numbers can add up to more than a normal C++ `int` can hold, so the sum is kept in `long long`, a bigger number type.'
  },
  guessFirst: {
    question: 'The list is `[2, 2, 2, 2]` and the target is $8$. A friend skips a second number whenever it equals the number just before it in the list, even if that one is held as the first number. What do they get?',
    choices: [
      [
        'The same group twice',
        'Skipping too much cannot create extra copies.'
      ],
      [
        'The one correct group',
        'Every possible second number has a $2$ just before it, so all of them are skipped.'
      ],
      'Nothing: they skip the only group there is'
    ],
    correctIndex: 2,
    explanation: 'The second number starts right after the first. A rule that skips it because it matches the first one throws away real answers. Only compare with values the second spot has already tried.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-force',
      name: 'Four nested loops',
      wasteful: null,
      idea: 'Try every group of four positions. When the four numbers add to the target, put them in order and drop them into a set, which keeps one copy of each group.',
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
          question: 'You have six price tags and want every set of four that costs exactly the budget. What can never miss one?',
          answer: 'Try every set of four, and keep the good ones without copies.',
          choices: [
            { text: 'Try every set of four', why: 'Every set gets tried, so none can be missed.', right: true },
            { text: 'Try the four cheapest, then the four dearest', why: 'The right total may sit anywhere in between.' },
            { text: 'Keep adding tags in list order until the total is reached', why: 'That only ever checks tags that stand next to each other.' }
          ],
          code: [
            'try every 4-tuple of indices; store each sorted matching quadruplet in a set'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (four nested loops)',
          question: 'How do you pick four positions once each? Call them $i$, $j$, $k$ and $l$.',
          answer: 'Four loops, one inside another, keeping $i$ before $j$ before $k$ before $l$.',
          choices: [
            { text: 'Four loops, each starting after the one before', why: 'Each position is used once and each set comes up once.', right: true },
            { text: 'Four loops, each starting from position $0$', why: 'One position could be used four times.' },
            { text: 'One loop that takes four neighbours at a time', why: 'The four numbers can be spread out.' }
          ],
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
          question: 'You hold four numbers. What do you test?',
          answer: 'Whether they add to `target`. In C++ the sum is kept in `long long` so big numbers fit.',
          choices: [
            { text: 'Whether the sum is at least `target`', why: 'The task asks for an exact total.' },
            { text: 'Whether the four stored numbers add to `target`', why: 'This is exactly what the task asks.', right: true },
            { text: 'Whether the positions add to `target`', why: 'Positions say where the numbers are, not what they are.' }
          ],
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
          question: 'The same four values can turn up at different positions. How do you keep one copy?',
          answer: 'Sort the four values and add them to the set `uniq`.',
          choices: [
            { text: 'Sort them and add them to a set', why: 'The same values always look the same, so one copy stays.', right: true },
            { text: 'Add them unsorted to a set', why: 'Two orders of the same values count as different entries.' },
            { text: 'Keep a list of the sums', why: 'Every good group has the same sum.' }
          ],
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
          question: 'You found `[1, 0, -1, 0]` and later `[-1, 0, 0, 1]`. What makes them count once?',
          answer: 'Sorting turns both into `[-1, 0, 0, 1]`, which the set stores once.',
          choices: [
            { text: 'Sorting both before adding them', why: 'They then become the same list.', right: true },
            { text: 'A set notices it without help', why: 'A set compares lists in order, and these two orders differ.' },
            { text: 'Comparing their first numbers', why: 'Different groups can start with the same number.' }
          ],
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
          question: 'The list has only three numbers. What should come back?',
          answer: 'An empty list. The same happens when no four numbers reach the target.',
          choices: [
            { text: 'An error', why: 'The loops just find no set of four to try.' },
            { text: 'An empty list', why: 'There is no group of four at all.', right: true },
            { text: 'The three numbers, plus a zero', why: 'You cannot invent a number that is not in the list.' }
          ],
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
          say: `Try every group of four positions i, j, k, l and see whether the numbers add to ${target}.`,
          vars: { n, target },
          pseudoLine: 0,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n - 3; i++) {
          for (let j = i + 1; j < n - 2; j++) {
            for (let k = j + 1; k < n - 1; k++) {
              for (let l = k + 1; l < n; l++) {
                const s = arr[i].val + arr[j].val + arr[k].val + arr[l].val;
                if (asked < 3) {
                  asked++;
                  const vals = [arr[i].val, arr[j].val, arr[k].val, arr[l].val];
                  const saved = uniq.has([...vals].sort((x, y) => x - y).join(','));
                  steps.push({
                    items: snap(),
                    trays: makeTrays(),
                    say: `Look at positions ${i}, ${j}, ${k} and ${l}. The numbers are ${vals.join(', ')}.`,
                    ask: {
                      q: `You picked ${vals.join(', ')} and the target is ${target}. What do you do?`,
                      choices: [
                        { text: 'Move on: the total is not the target', why: s !== target ? `They add to ${s}.` : 'They do add to the target.', right: s !== target },
                        { text: 'Save them as a new group', why: s !== target ? `They add to ${s}, not ${target}.` : saved ? 'This group of values is already saved.' : 'The total is right and the group is new.', right: s === target && !saved },
                        { text: 'Move on: this group is already saved', why: saved ? 'The same four values are already in the set.' : 'The set holds no group with these values yet.', right: saved && s === target }
                      ]
                    },
                    vars: { target, i, j, k, l },
                    pseudoLine: 5,
                    cppLine: 12,
                    active: [i, j, k, l],
                    compare: [],
                    swapping: [],
                    sorted: [],
                    pointers: { i, j, k, l },
                    special: {}
                  });
                }
                if (s === target) {
                  const quad = [arr[i].val, arr[j].val, arr[k].val, arr[l].val].sort((x, y) => x - y);
                  const key = quad.join(',');
                  const isNew = !uniq.has(key);
                  uniq.set(key, quad);
                  steps.push({
                    items: snap(),
                    trays: makeTrays(key),
                    say: isNew
                      ? `Positions ${i}, ${j}, ${k}, ${l} add to ${target}. Save [${quad.join(', ')}].`
                      : `Positions ${i}, ${j}, ${k}, ${l} add to ${target}, but [${quad.join(', ')}] is already saved.`,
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
            ? `Every group has been tried. Different groups that add to ${target}: ${result.length}.`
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
      name: 'Sort and two pointers',
      wasteful: 'Four nested loops try every group one by one and need a set to remove repeats.',
      idea: 'Sort the list. Fix two numbers at $i$ and $j$, then move a finger `left` (just after $j$) and a finger `right` (at the end) towards each other until they hit the target.',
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
          question: 'You already know how to find three numbers in a sorted list. How does that help with four?',
          answer: 'Hold two numbers still, and let two fingers find the other two.',
          choices: [
            { text: 'Hold two still, and close in on the other two', why: 'The last two numbers are found in one pass.', right: true },
            { text: 'Find three, then search for the fourth', why: 'The first three have no single target to aim at.' },
            { text: 'Split the list in half and take two from each', why: 'All four numbers could come from the same half.' }
          ],
          code: [
            'sort nums; fix two anchors i and j, then squeeze left & right to hit target'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two anchors + squeeze)',
          question: 'What are the loops here?',
          answer: 'One over $i$, one inside it over $j$, and inside that a loop that moves `left` and `right` while `left` is before `right`.',
          choices: [
            { text: 'One loop for $i$ and $j$ moving together', why: 'Each $i$ must be tried with every later $j$.' },
            { text: 'Two loops for $i$ and $j$, then two closing fingers', why: 'Every pair of fixed numbers gets one sweep.', right: true },
            { text: 'Four loops, one for each number', why: 'The last two numbers share one loop.' }
          ],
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
          question: 'The four numbers add to less than the target. What moves?',
          answer: 'Too small: move `left` up. Too big: move `right` down. Exactly right: save the group and move both.',
          choices: [
            { text: '`left` moves up', why: 'It takes a bigger or equal number, so the sum can rise.', right: true },
            { text: '`right` moves down', why: 'That takes a smaller number, so the sum drops.' },
            { text: '`j` moves on at once', why: 'Other pairs for this $j$ may still reach the target.' }
          ],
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
          question: 'Repeats are skipped before anything is saved. So what holds the groups?',
          answer: 'A plain list `ans`.',
          choices: [
            { text: 'A plain list', why: 'Each group arrives only once, so nothing needs removing.', right: true },
            { text: 'A set, in case of copies', why: 'The skipping rules already stop copies.' },
            { text: 'Four variables', why: 'There can be many groups.' }
          ],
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
          question: 'Why is the second number skipped only when `j > i + 1` and it equals `nums[j - 1]`?',
          answer: 'At `j = i + 1` the number before is the one held at $i$, and using equal values there is allowed.',
          choices: [
            { text: 'To save one comparison', why: 'Without it, real groups are lost.' },
            { text: 'So the first try of $j$ is never skipped', why: 'Only values that $j$ has already tried are skipped.', right: true },
            { text: 'Because `nums[0]` can never repeat', why: 'It can. The rule is about what $j$ has tried before.' }
          ],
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
          question: 'Four numbers near one billion are added. What can go wrong in C++?',
          answer: 'The sum is too big for `int`, so `s` is a `long long`. With fewer than four numbers the loops never run.',
          choices: [
            { text: 'The sum overflows an `int`', why: 'An `int` stops at about $2$ billion.', right: true },
            { text: 'Sorting stops working', why: 'Sorting only compares numbers, it does not add them.' },
            { text: 'The fingers skip each other', why: 'The loop rule `left < right` handles that.' }
          ],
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
          say: `Sort from small to large. Hold two numbers at i and j, then close in with fingers L and R. Target: ${target}.`,
          vars: { n, target },
          pseudoLine: [0, 1],
          cppLine: [5, 7],
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, k) => k),
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n - 3; i++) {
          if (i > 0 && arr[i].val === arr[i - 1].val) continue;
          for (let j = i + 1; j < n - 2; j++) {
            if (j > i + 1 && arr[j].val === arr[j - 1].val) continue;
            let left = j + 1;
            let right = n - 1;
            while (left < right) {
              const s = arr[i].val + arr[j].val + arr[left].val + arr[right].val;
              let look = null;
              if (asked < 3) {
                asked++;
                look = {
                  say: `Add the four numbers: ${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${s}. The target is ${target}.`,
                  ask: {
                    q: `The sum is ${s} and you want ${target}. What is your move?`,
                    choices: [
                      { text: 'Save these four as a group', why: s === target ? 'They add to exactly the target.' : `They add to ${s}, not ${target}.`, right: s === target },
                      { text: 'Move the left finger one step right', why: s < target ? 'The sum is too small, so take a bigger number.' : s > target ? 'That would make a sum that is already too big even bigger.' : 'The sum is exactly right, so save this group first.', right: s < target },
                      { text: 'Move the right finger one step left', why: s > target ? 'The sum is too big, so take a smaller number.' : s < target ? 'That would make a sum that is already too small even smaller.' : 'The sum is exactly right, so save this group first.', right: s > target }
                    ]
                  },
                  trays: makeTrays(),
                  pseudoLine: 8,
                  cppLine: 14,
                  found: []
                };
              }
              if (s < target) {
                steps.push({
                  items: snap(),
                  trays: makeTrays(),
                  say: `${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${s}, too small. Move the left finger right.`,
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
                  say: `${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${s}, too big. Move the right finger left.`,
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
                  say: `Match! ${arr[i].val} + ${arr[j].val} + ${arr[left].val} + ${arr[right].val} = ${target}. Save the group and step past equal values.`,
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
                if (look) Object.assign(steps[steps.length - 1], look);
                left++;
                right--;
                continue;
              }
              if (look) Object.assign(steps[steps.length - 1], look);
            }
          }
        }

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: ans.length
            ? `Done. Different groups that add to ${target}: ${ans.length}.`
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
    'Writing `j > 0 && nums[j] == nums[j - 1]` instead of `j > i + 1`. It skips groups where the first two numbers are equal, such as `[2, 2, 2, 2]`.',
    'Adding four `int` values in C++ without `long long`, so large numbers overflow.',
    'Stopping as soon as `nums[i] > target`. With a negative target, adding more negative numbers can still bring the sum down to it.'
  ],
  quiz: [
    {
      q: 'The list is `[2, 2, 2, 2, 2]` and the target is $8$. How many groups are in the answer?',
      choices: [
        { text: 'Five, one for each $2$ left out', why: 'Those five groups have identical values.' },
        { text: 'One', why: 'All the choices of positions give the same four values.', right: true },
        { text: 'None, since every number repeats', why: 'Equal values may be used when they sit at different positions.' }
      ]
    },
    {
      q: 'The list is `[1, 2, 3]` and the target is $6$. What is the answer?',
      choices: [
        { text: '`[1, 2, 3, 0]`', why: 'There is no $0$ in the list.' },
        { text: 'An empty list', why: 'A group needs four positions, and there are only three.', right: true },
        { text: '`[1, 2, 3]`', why: 'The task asks for four numbers.' }
      ]
    },
    {
      q: 'A friend adds the rule "stop when the first number is bigger than the target". What happens on `[-4, -3, -2, -1]` with target $-10$?',
      choices: [
        { text: 'They miss the answer', why: '$-4$ is bigger than $-10$, so they stop, yet all four add to $-10$.', right: true },
        { text: 'They still find it, only faster', why: 'The rule fires before any group is tried.' },
        { text: 'They report it twice', why: 'Stopping early cannot add copies.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: '$n$ is how many numbers there are. Two loops choose the first two numbers, about $n^2$ choices, and each needs one pass with the two fingers.',
    space: '$O(1)$ extra',
    spaceExplain: 'Apart from the answer list and what sorting itself uses, you keep only four positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/4-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/4sum'
  }
};
