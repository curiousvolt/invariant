import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: '3-sum',
  topic: 'arrays',
  title: '3 Sum',
  summary: 'Find every different group of three numbers in a list that adds up to $0$, and list each group only once.',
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
    hook: 'Put the list in order once, and two things get easy: finding pairs, and ignoring repeats.',
    uses: [
      {
        title: 'Amounts that cancel out',
        detail: 'Looking for three entries, some positive and some negative, that add to exactly zero.'
      },
      {
        title: 'Bigger versions',
        detail: 'Hold one number still and the job shrinks to finding two numbers. The same trick works for four or more.'
      }
    ]
  },
  story: {
    title: 'Why sorting helps',
    text: 'In a jumbled list, copies of a number can sit anywhere, so you need a memory of the groups you have already written down. Sort the list first and equal numbers stand side by side. To skip a repeat you only look at the neighbour. Finding the other two numbers then needs just two fingers, one at each end, moving towards each other.'
  },
  guessFirst: {
    question: 'You sorted the numbers from small to large. You hold one number still and look for two bigger or equal ones to its right. The number you are holding is $3$. What should you do?',
    choices: [
      [
        'Skip this one number and try the next',
        'The next number is at least $3$ too, so it fails for the same reason.'
      ],
      'Stop: everything to the right is at least $3$, so no sum can be $0$',
      [
        'Search only from the far right end',
        'The numbers at the far right are the biggest ones, which makes the sum even larger.'
      ]
    ],
    correctIndex: 1,
    explanation: 'The list is sorted, so the two numbers to the right are also positive. Three positive numbers can never add to $0$, now or for any later starting number.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-force',
      name: 'Three nested loops',
      wasteful: null,
      idea: 'Try every group of three positions. When the three numbers add to $0$, put them in order and drop them into a set, which keeps only one copy of each group.',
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
          question: 'You have five number cards and must find every three that add to $0$. What plan can never miss one?',
          answer: 'Try every group of three cards, and keep a list of the good groups without copies.',
          choices: [
            { text: 'Try every group of three', why: 'Every group gets tried, so none can be missed.', right: true },
            { text: 'Try only three cards that are next to each other', why: 'The three numbers can be far apart in the list.' },
            { text: 'Take the three smallest cards', why: 'Their sum is just one of many possible sums.' }
          ],
          code: [
            'check every triple of indices; store each sorted zero-sum triple in a set'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (three nested loops)',
          question: 'How do you list every group of three positions once each? Call the positions $i$, $j$ and $k$.',
          answer: 'Use three loops, one inside another, and always keep $i$ before $j$ and $j$ before $k$.',
          choices: [
            { text: 'One loop that takes positions $i$, $i + 1$, $i + 2$', why: 'Only neighbouring groups would be checked.' },
            { text: 'Three loops, each starting just after the one before', why: 'Every position is used once per group and no group comes up twice.', right: true },
            { text: 'Three loops, each with $i$, $j$, $k$ starting at position $0$', why: 'That reuses the same position and visits each group several times.' }
          ],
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
          question: 'You are holding $-1$, $0$ and $1$. What do you test?',
          answer: 'Whether `nums[i] + nums[j] + nums[k]` equals $0$. Here `nums` is the list.',
          choices: [
            { text: 'Whether the three stored numbers add to $0$', why: 'The task is about the values in the list.', right: true },
            { text: 'Whether $i + j + k$ equals $0$', why: 'Those are positions. You need the numbers stored there.' },
            { text: 'Whether any two of them cancel out', why: 'The third number would still have to be $0$.' }
          ],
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
          question: 'You find `[1, 0, -1]` and later `[0, -1, 1]`. How do you make them count as one group?',
          answer: 'Sort each group of three before adding it to the set `uniq`.',
          choices: [
            { text: 'Sort the three numbers, then add them to a set', why: 'Both become `[-1, 0, 1]`, and a set keeps one copy.', right: true },
            { text: 'Add them to a set exactly as found', why: 'The set sees two different orders as two different entries.' },
            { text: 'Remember only the sum of each group', why: 'Every good group has the same sum, $0$.' }
          ],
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
          question: '`[-1, 0, 1]` is already in the set and you find the same values at new positions. What happens?',
          answer: 'Adding it again changes nothing, so no extra check is needed.',
          choices: [
            { text: 'The search stops there', why: 'Other, different groups may still be waiting.' },
            { text: 'The set ignores it and the loops carry on', why: 'A set keeps one copy of each entry by itself.', right: true },
            { text: 'It is stored a second time', why: 'A set does not keep two equal entries.' }
          ],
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
          question: 'The list has only two numbers. What should come back?',
          answer: 'An empty list, because no group of three exists. The same happens when no group adds to $0$.',
          choices: [
            { text: 'An empty list', why: 'There is nothing to add to the set.', right: true },
            { text: 'An error', why: 'The loops simply find no group to try. Nothing goes wrong.' },
            { text: 'The two numbers', why: 'The answer only holds groups of three.' }
          ],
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
          say: `There are ${n} numbers. Try every group of three positions i, j, k and see whether they add to 0.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n - 2; i++) {
          for (let j = i + 1; j < n - 1; j++) {
            for (let k = j + 1; k < n; k++) {
              const s = arr[i].val + arr[j].val + arr[k].val;
              if (asked < 3) {
                asked++;
                const vals = [arr[i].val, arr[j].val, arr[k].val];
                const saved = uniq.has([...vals].sort((x, y) => x - y).join(','));
                steps.push({
                  items: snap(),
                  trays: makeTrays(),
                  say: `Look at positions ${i}, ${j} and ${k}. The numbers are ${vals.join(', ')}.`,
                  ask: {
                    q: `You picked ${vals.join(', ')}. What do you do with them?`,
                    choices: [
                      { text: 'Save them as a new group', why: s !== 0 ? `They add to ${s}, not 0.` : saved ? 'This group of values is already saved.' : 'They add to 0 and this group is new.', right: s === 0 && !saved },
                      { text: 'Move on: the sum is not 0', why: s !== 0 ? `They add to ${s}.` : 'They do add to 0.', right: s !== 0 },
                      { text: 'Move on: this group is already saved', why: saved ? 'The same three values are already in the set.' : 'The set holds no group with these values yet.', right: saved && s === 0 }
                    ]
                  },
                  vars: { i, j, k },
                  pseudoLine: 4,
                  cppLine: 11,
                  active: [i, j, k],
                  compare: [],
                  swapping: [],
                  sorted: [],
                  pointers: { i, j, k },
                  special: {}
                });
              }
              if (s === 0) {
                const trip = [arr[i].val, arr[j].val, arr[k].val].sort((x, y) => x - y);
                const key = trip.join(',');
                const isNew = !uniq.has(key);
                uniq.set(key, trip);
                steps.push({
                  items: snap(),
                  trays: makeTrays(key),
                  say: isNew
                    ? `Positions ${i}, ${j}, ${k} add to 0. Save [${trip.join(', ')}].`
                    : `Positions ${i}, ${j}, ${k} add to 0, but [${trip.join(', ')}] is already saved.`,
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
            ? `Every group has been tried. Different groups that add to 0: ${result.length}.`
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
      wasteful: 'The third loop searches the list for one exact number, which a set can answer at once.',
      idea: 'Fix the first number at position $i$. Walk $j$ along the rest. The third number you need is $-(nums[i] + nums[j])$; if it is in the set `seen` of numbers already walked past, you have a group.',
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
          question: 'You have picked $-1$ as the first number. What is left to find among the numbers after it?',
          answer: 'Two numbers that add to $1$. That is the classic "two numbers with a given sum" job.',
          choices: [
            { text: 'Two numbers that add to $1$', why: 'They cancel the $-1$ you already hold.', right: true },
            { text: 'Two numbers that add to $-1$', why: 'The whole group would then add to $-2$, not $0$.' },
            { text: 'One number equal to $1$', why: 'A group needs two more numbers, not one.' }
          ],
          code: [
            'fix each nums[i], then use a hash set to find pairs to its right summing to -nums[i]'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'How many loops do you need now?',
          answer: 'Two: one for the first number at $i$, one for the second at $j$. The third is looked up in a set.',
          choices: [
            { text: 'Two loops, with the third number looked up', why: 'A set tells you at once whether a number has been seen.', right: true },
            { text: 'One loop over the whole list', why: 'You still have to pair each first number with each second one.' },
            { text: 'Three loops, with the third one searching', why: 'That is the slow plan you are trying to improve.' }
          ],
          code: [
            'for i from 0 to n - 3:',
            '  for j from i + 1 to n - 1:',
            '    check if -(nums[i] + nums[j]) was already seen after i'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At $j$ you hold the first number $-1$ and the second number $-1$. Which third number do you look up?',
          answer: '`need = -(nums[i] + nums[j])`, here $2$. Look it up first, then add `nums[j]` to `seen`.',
          choices: [
            { text: '$0$', why: '$-1 - 1 + 0$ is $-2$, not $0$.' },
            { text: '$2$', why: '$-1 - 1 + 2$ makes exactly $0$.', right: true },
            { text: '$-2$', why: 'That is the sum of the two you hold. You need its opposite.' }
          ],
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
          question: 'You move on to a new first number. What should happen to `seen`?',
          answer: 'Start it empty again, so it only holds numbers between $i$ and $j$.',
          choices: [
            { text: 'Empty it', why: 'Old entries could point at the first number itself or at positions before it.', right: true },
            { text: 'Keep it and go on filling it', why: 'A position could then be used twice in one group.' },
            { text: 'Fill it with the whole list at once', why: 'The current number could then be picked up as its own partner.' }
          ],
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
          question: '`need` is in `seen`. What do you save so that repeats do not pile up?',
          answer: 'The three numbers in order, inside the set `uniq`.',
          choices: [
            { text: 'The three values, sorted, in a set', why: 'The same group always looks the same, so it is kept once.', right: true },
            { text: 'The three positions', why: 'Different positions can hold the same values, so repeats would slip through.' },
            { text: 'The three values in a plain list', why: 'A plain list happily keeps the same group twice.' }
          ],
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
          question: 'The list is `[0, 0, 0]`. Does this plan find `[0, 0, 0]`?',
          answer: 'Yes. With $i$ on the first zero, the second zero goes into `seen`, and the third one finds it. Under three numbers, the answer is empty.',
          choices: [
            { text: 'It finds it three times in the answer', why: 'The set `uniq` keeps a single copy.' },
            { text: 'It finds it once', why: 'Three different positions are used and one copy is stored.', right: true },
            { text: 'No, because equal values are skipped', why: 'Nothing is skipped here. The set `uniq` removes copies only.' }
          ],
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
          say: 'Fix one number at position i. Walk j along the rest, remembering passed numbers in the set `seen`.',
          vars: { n },
          pseudoLine: 0,
          cppLine: 8,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n - 2; i++) {
          const seen = new Set();
          for (let j = i + 1; j < n; j++) {
            const need = -(arr[i].val + arr[j].val);
            if (asked < 3) {
              asked++;
              const has = seen.has(need);
              steps.push({
                items: snap(),
                trays: makeTrays(Array.from(seen)),
                say: `The first number is ${arr[i].val} and the second is ${arr[j].val}. A third number of ${need} would make 0.`,
                ask: {
                  q: `You need ${need}. Look at the seen row. What now?`,
                  choices: [
                    { text: `Stop trying ${arr[i].val} as the first number`, why: 'Later second numbers may still find a partner.' },
                    { text: `Save a group that uses ${need}`, why: has ? `${need} was seen between the two, so the group is real.` : `${need} is not in the seen row.`, right: has },
                    { text: `Just remember ${arr[j].val} and go on`, why: has ? `${need} is already in the seen row, so a group is ready.` : `There is no partner yet, but ${arr[j].val} may be one later.`, right: !has }
                  ]
                },
                vars: { i, j, need },
                pseudoLine: 4,
                cppLine: 12,
                active: [i, j],
                compare: [],
                swapping: [],
                sorted: [],
                pointers: { i, j },
                special: {}
              });
            }
            if (seen.has(need)) {
              const trip = [arr[i].val, arr[j].val, need].sort((x, y) => x - y);
              const key = trip.join(',');
              uniq.set(key, trip);
              steps.push({
                items: snap(),
                trays: makeTrays(Array.from(seen), key),
                say: `${need} is in seen, so ${arr[i].val}, ${arr[j].val} and ${need} make 0. Save [${trip.join(', ')}].`,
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
            ? `All first numbers tried. Different groups that add to 0: ${result.length}.`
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
      name: 'Sort and two pointers',
      wasteful: 'The set method needs extra memory both for looking numbers up and for removing repeats.',
      idea: 'Sort the list. Fix the first number at $i$, then put a finger `left` just after it and a finger `right` at the end. A sum below $0$ moves `left` up, a sum above $0$ moves `right` down, and equal neighbours are skipped.',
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
          question: 'The list is sorted and you hold one number. You must find two more. What can the order tell you?',
          answer: 'Moving the left finger right makes the sum bigger. Moving the right finger left makes it smaller. Equal numbers sit side by side.',
          choices: [
            { text: 'The answer is always at the two ends', why: 'The ends are only where you start.' },
            { text: 'Which way to move when the sum is wrong', why: 'Too small means go bigger, too big means go smaller.', right: true },
            { text: 'Nothing: you still have to try every pair', why: 'Each sum tells you which finger to move, so most pairs never need trying.' }
          ],
          code: [
            'sort nums; fix each distinct nums[i], then squeeze left & right inward to hit sum 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (anchor + squeeze)',
          question: 'What are the two loops here?',
          answer: 'The outer loop picks the first number at $i$. The inner loop moves `left` and `right` towards each other.',
          choices: [
            { text: 'One picks $i$, one closes in with two fingers', why: 'For every first number, the fingers sweep what is to its right.', right: true },
            { text: 'One moves `left`, a separate one later moves `right`', why: 'Both fingers have to react to the same sum.' },
            { text: 'Three loops over $i$, `left` and `right`', why: 'The fingers never go back, so they share one loop.' }
          ],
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
          question: 'The three numbers add to $-2$. What do you do?',
          answer: 'If the sum is below $0$, move `left` up. If above $0$, move `right` down.',
          choices: [
            { text: 'Move `left` up', why: 'The next number on the left is bigger or equal, so the sum can rise.', right: true },
            { text: 'Move `right` down', why: 'That makes the sum even smaller.' },
            { text: 'Change $i$ right away', why: 'Other pairs for this $i$ may still work.' }
          ],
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
          question: 'No two groups you save will ever be equal here. So what holds the answer?',
          answer: 'A plain list `ans`, because repeats are skipped before they are saved.',
          choices: [
            { text: 'Three separate variables', why: 'There can be many groups.' },
            { text: 'A plain list', why: 'Nothing needs removing, so simply add each group.', right: true },
            { text: 'A set, to remove repeats later', why: 'It would work, but it spends memory on a job already done.' }
          ],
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
          question: 'Sorted list `[-2, -2, 0, 2, 2]`. How do you stop `[-2, 0, 2]` being saved twice?',
          answer: 'Skip a first number equal to the one before it, and after a match step past equal values on both sides.',
          choices: [
            { text: 'Skip equal neighbours for $i$, `left` and `right`', why: 'Each of the three spots is stopped from repeating a value.', right: true },
            { text: 'Skip equal neighbours for $i$ only', why: 'The two fingers could still land on the same pair of values again.' },
            { text: 'Stop after the first group for each $i$', why: 'One first number can belong to several different groups.' }
          ],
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
          question: 'The first number you are about to fix is $1$. What now? And what if the list has fewer than three numbers?',
          answer: 'Stop the outer loop: three positive numbers cannot add to $0$. With fewer than three numbers the loop never runs.',
          choices: [
            { text: 'Stop, and return what you have', why: 'Nothing to the right can bring the sum back to $0$.', right: true },
            { text: 'Carry on, since later numbers may help', why: 'Later numbers are at least $1$, so sums only stay positive.' },
            { text: 'Stop, and return an empty list', why: 'Groups found earlier are still correct.' }
          ],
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
          say: 'First sort the numbers from small to large. Now equal numbers sit together.',
          vars: { n },
          pseudoLine: [0, 1],
          cppLine: [5, 7],
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, k) => k),
          special: {}
        });

        let asked = 0;
        for (let i = 0; i < n - 2; i++) {
          if (i > 0 && arr[i].val === arr[i - 1].val) {
            steps.push({
              items: snap(),
              trays: makeTrays(),
              say: `${arr[i].val} was already used as the first number. Skip it.`,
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
              say: `The first number would be ${arr[i].val}, above 0. Everything after it is at least as big, so stop.`,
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
            let look = null;
            if (asked < 3) {
              asked++;
              const sum = `${arr[i].val} + ${arr[left].val} + ${arr[right].val} = ${s}`;
              look = {
                say: `Add the three numbers: ${sum}.`,
                ask: {
                  q: `The sum is ${s} and you want 0. What is your move?`,
                  choices: [
                    { text: 'Move the right finger one step left', why: s > 0 ? 'The sum is too big, so take a smaller number.' : s < 0 ? 'That would make a sum that is already too small even smaller.' : 'The sum is exactly 0, so save this group first.', right: s > 0 },
                    { text: 'Move the left finger one step right', why: s < 0 ? 'The sum is too small, so take a bigger number.' : s > 0 ? 'That would make a sum that is already too big even bigger.' : 'The sum is exactly 0, so save this group first.', right: s < 0 },
                    { text: 'Save these three as a group', why: s === 0 ? 'They add to exactly 0.' : `They add to ${s}, not 0.`, right: s === 0 }
                  ]
                },
                trays: makeTrays(),
                pseudoLine: 7,
                cppLine: 13,
                found: []
              };
            }
            if (s < 0) {
              steps.push({
                items: snap(),
                trays: makeTrays(),
                say: `${arr[i].val} + ${arr[left].val} + ${arr[right].val} = ${s}, too small. Move the left finger right.`,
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
                say: `${arr[i].val} + ${arr[left].val} + ${arr[right].val} = ${s}, too big. Move the right finger left.`,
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
                say: `${arr[i].val} + ${arr[left].val} + ${arr[right].val} = 0. Save the group and step past equal values.`,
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
              if (look) Object.assign(steps[steps.length - 1], look);
              left++;
              right--;
              continue;
            }
            if (look) Object.assign(steps[steps.length - 1], look);
          }
        }

        steps.push({
          items: snap(),
          trays: makeTrays(),
          say: ans.length
            ? `Done. Different groups that add to 0: ${ans.length}.`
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
    'Skipping repeats only for the first number, and forgetting to skip repeated values at `left` and `right` after finding a group.',
    'Comparing `nums[i]` with the next number instead of the previous one. That skips groups such as `[-1, -1, 2]`, which use the value twice.',
    'Leaving out `left < right` in the loops that skip repeats, so a finger can run past the other one or off the list.'
  ],
  quiz: [
    {
      q: 'The list is `[0, 0, 0, 0]`. What should the answer contain?',
      choices: [
        { text: 'Four groups, one for each zero left out', why: 'Those four groups have identical values, so they count once.' },
        { text: 'Nothing, because the numbers repeat', why: 'Numbers may repeat inside a group if they sit at different positions.' },
        { text: 'One group: `[0, 0, 0]`', why: 'Many position choices give it, but they are all the same group of values.', right: true }
      ]
    },
    {
      q: 'The list is `[1, -1]`. What is the answer?',
      choices: [
        { text: 'An empty list', why: 'A group needs three positions, and there are only two.', right: true },
        { text: '`[1, -1, 0]`', why: 'There is no $0$ in the list, so you cannot use one.' },
        { text: '`[1, -1]`', why: 'The task asks for groups of three.' }
      ]
    },
    {
      q: 'Sorted list `[-4, -1, -1, 0, 1, 2]`. You hold $-4$, with fingers on $-1$ and $2$. The sum is $-3$. What next?',
      choices: [
        { text: 'Move the right finger one step left', why: 'That picks a smaller number, so the sum drops even further.' },
        { text: 'Move the left finger one step right', why: 'The sum is too small, and moving right on the left side gives a bigger number.', right: true },
        { text: 'Move both fingers inward at once', why: 'Both move together only after a sum of exactly $0$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: '$n$ is how many numbers there are. Sorting takes about $n \\log n$ steps. Then each of the $n$ first numbers needs one pass with the two fingers.',
    space: '$O(1)$ extra',
    spaceExplain: 'Apart from the answer list and what sorting itself uses, you keep only three positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/3-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/3sum'
  }
};
