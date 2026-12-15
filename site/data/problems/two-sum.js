import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'two-sum',
  topic: 'arrays',
  title: 'Two Sum',
  summary: 'Find two distinct indices $i < j$ whose values add up to `target`, or return `[-1, -1]` if no such pair exists.',
  defaultInput: { nums: [2, -3, 11, 7, 15, 4], target: 9 },
  makeInput() {
    for (let attempt = 0; attempt < 30; attempt++) {
      const n = 5 + Math.floor(Math.random() * 3);
      const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 25) - 9);
      let target;
      if (Math.random() < 0.2) {
        target = 40 + Math.floor(Math.random() * 10);
      } else {
        const a = Math.floor(Math.random() * n);
        let b = Math.floor(Math.random() * (n - 1));
        if (b >= a) b++;
        target = nums[a] + nums[b];
      }
      let count = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (nums[i] + nums[j] === target) count++;
        }
      }
      if (count <= 1) return { nums, target };
    }
    return { nums: [3, 3, -1, 8, 12], target: 6 };
  },
  expected({ nums, target }) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
      const need = target - nums[i];
      if (seen.has(need)) return [seen.get(need), i];
      seen.set(nums[i], i);
    }
    return [-1, -1];
  },
  art: {
    // Shows: an array where two matching tiles (2 and 7) arc together to hit target = 9
    why:
      box(18, 56, 28, 26, 'sage') +
      box(52, 56, 28, 26, '') +
      box(86, 56, 28, 26, '') +
      box(120, 56, 28, 26, 'sage') +
      box(154, 56, 28, 26, '') +
      label(32, 73, '2') +
      label(66, 73, '-3') +
      label(100, 73, '11') +
      label(134, 73, '7') +
      label(168, 73, '15') +
      L('M32 50Q83 14 134 50') +
      travel('M32 50Q83 14 134 50', 'clay', '2.8s') +
      label(83, 24, '2 + 7 = 9') +
      label(110, 110, 'find the missing partner'),
    // Shows: current number 7 asking a lookup notebook ("seen") whether complement 2 was already recorded
    story:
      box(22, 34, 56, 36, 'clay') +
      label(50, 56, 'x = 7') +
      L('M78 52H128') +
      L('M122 48L128 52L122 56') +
      travel('M78 52H128', 'blue', '2.4s') +
      label(103, 42, 'need 2?') +
      box(132, 24, 68, 58, 'sage') +
      label(166, 44, 'seen') +
      label(166, 60, '2 -> 0') +
      label(166, 74, '-3 -> 1') +
      label(110, 112, 'one lookup beats a whole scan'),
    // Shows: array [3, 2, 4] with target 6, pointing at 3 and asking why checking before inserting matters
    guess:
      box(34, 42, 42, 32, 'clay') +
      box(88, 42, 42, 32, 'sand') +
      box(142, 42, 42, 32, 'sand') +
      label(55, 62, '3') +
      label(109, 62, '2') +
      label(163, 62, '4') +
      L('M55 36C40 12 70 12 55 36', 'stroke-dasharray="3 3"') +
      dot(55, 18, 'clay', 3.5) +
      label(110, 108, 'target = 6: can 3 pair with itself?')
  },
  cppTest: [
    '#include <vector>',
    '#include <cstdlib>',
    'int main() {',
    '  auto check = [](const vector<int>& a, int target) {',
    '    bool hasPair = false;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n && !hasPair; ++i)',
    '      for (int j = i + 1; j < n; ++j)',
    '        if (a[i] + a[j] == target) hasPair = true;',
    '    vector<int> ans = twoSum(a, target);',
    '    if (!hasPair) return ans == vector<int>{-1, -1};',
    '    if (ans.size() != 2) return false;',
    '    int i = ans[0], j = ans[1];',
    '    return i >= 0 && j > i && j < n && a[i] + a[j] == target;',
    '  };',
    '  if (!check({}, 5)) return 1;',
    '  if (!check({5}, 10)) return 1;',
    '  if (!check({3, 2, 4}, 6)) return 1;',
    '  if (!check({3, 3}, 6)) return 1;',
    '  if (!check({1, 2, 3}, 10)) return 1;',
    '  if (!check({-5, 8, 2, -1}, 3)) return 1;',
    '  if (!check({2, -3, 11, 7, 15, 4}, 9)) return 1;',
    '  for (int t = 0; t < 150; ++t) {',
    '    int n = rand() % 20;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = (rand() % 41) - 20;',
    '    int target = (rand() % 51) - 25;',
    '    if (!check(a, target)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Turning "search forward for a partner" into "ask a hash map if the complement already passed by" drops $O(n^2)$ work to $O(n)$.',
    uses: [
      {
        title: 'Complement lookups in transactions',
        detail: 'Matching offsetting debits and credits or finding pairs of items that fill a budget uses the exact same complement-table pattern.'
      },
      {
        title: 'Building block for k-Sum problems',
        detail: 'Reducing a pair search to a single pass is the foundation for solving 3-Sum, 4-Sum, and subarray-sum problems.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Every brute-force pair search asks the same question over and over: "Does the rest of the array contain `target - nums[i]`?" Flipping the direction — remembering everything you have already seen in a hash table and checking whether `target - nums[i]` is already in your notebook — turns an $O(n)$ scan per element into a single $O(1)$ average lookup.'
  },
  guessFirst: {
    question: 'In the one-pass hash map approach on `nums = [3, 2, 4]` with `target = 6`, what goes wrong if you insert `nums[i]` into the map **before** checking for `target - nums[i]`?',
    choices: [
      'At `i = 0` (`3`), the map immediately finds the `3` you just inserted and wrongly returns `[0, 0]`',
      'The map misses the pair `[1, 2]` because `3` is in the way',
      'Nothing goes wrong because `3 + 3 == 6` is valid'
    ],
    correctIndex: 0,
    explanation: 'The problem requires two *distinct* indices. Checking `seen` *before* inserting `nums[i]` guarantees you only pair `nums[i]` with an earlier index `j < i` — and still allows `[3, 3]` with `target = 6` to return `[0, 1]` on the second `3`.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-force',
      name: 'Check every pair',
      wasteful: null,
      idea: 'Try every pair of indices `i < j` with two nested loops and return `[i, j]` the moment `nums[i] + nums[j] == target`.',
      hasCallStack: false,
      pseudo: [
        'for i from 0 to n - 2:',
        '  for j from i + 1 to n - 1:',
        '    if nums[i] + nums[j] == target:',
        '      return [i, j]',
        'return [-1, -1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> twoSum(const vector<int>& nums, int target) {',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (nums[i] + nums[j] == target) {',
        '                return {i, j};',
        '            }',
        '        }',
        '    }',
        '    return {-1, -1};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the simplest way to find two elements that add up to `target`?',
          answer: 'Test every pair of distinct positions until you find one whose sum equals `target`.',
          code: [
            'try every pair of indices (i, j) and stop when their values sum to target'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'How do we visit every unordered pair once without pairing an element with itself?',
          answer: 'Pick `i` from `0` to `n - 2`, and pair it only with `j` strictly to its right (`i + 1` to `n - 1`).',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    check pair (i, j)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do we compute for each pair `(i, j)`?',
          answer: 'Add `nums[i] + nums[j]` and compare it against `target`.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    check if nums[i] + nums[j] equals target'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do we need any extra arrays or variables besides `i` and `j`?',
          answer: 'No — the two loop indices `i` and `j` are all we need to remember.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    check if nums[i] + nums[j] equals target'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (match found)',
          question: 'What do we do as soon as `nums[i] + nums[j] == target`?',
          answer: 'Return `[i, j]` immediately.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] + nums[j] == target:',
            '      return [i, j]'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (no answer or n < 2)',
          question: 'What if no pair sums to `target`, or `nums` has fewer than 2 elements?',
          answer: 'The loops finish without returning, so fall through to `return [-1, -1]`.',
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] + nums[j] == target:',
            '      return [i, j]',
            'return [-1, -1]'
          ],
          added: [4]
        }
      ],
      generateSteps({ nums, target }) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Search for two indices whose values sum to target = ${target}.`,
          vars: { n, target },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const sum = arr[i].val + arr[j].val;
            const hit = sum === target;
            steps.push({
              items: snap(),
              say: hit
                ? `nums[${i}] (${arr[i].val}) + nums[${j}] (${arr[j].val}) = ${sum} == ${target}. Match!`
                : `Check (${i}, ${j}): ${arr[i].val} + ${arr[j].val} = ${sum} != ${target}.`,
              vars: { target, i, j, sum },
              pseudoLine: 2,
              cppLine: 7,
              active: [i, j],
              compare: [i, j],
              swapping: [],
              sorted: [],
              pointers: { i, j },
              special: {}
            });
            if (hit) {
              steps.push({
                items: snap(),
                say: `Return indices [${i}, ${j}].`,
                vars: { target, i, j },
                pseudoLine: 3,
                cppLine: 8,
                active: [],
                compare: [],
                swapping: [],
                sorted: [],
                found: [i, j],
                special: { [i]: 'i', [j]: 'j' },
                result: [i, j]
              });
              return steps;
            }
          }
        }

        steps.push({
          items: snap(),
          say: `No pair sums to ${target}. Return [-1, -1].`,
          vars: { n, target },
          pseudoLine: 4,
          cppLine: 12,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: [-1, -1]
        });
        return steps;
      }
    },
    {
      id: 'hash-map',
      name: 'Complement hash map',
      wasteful: 'Checking every pair re-scans the rest of the array for each `i`, spending $O(n^2)$ time just to ask whether `target - nums[i]` exists.',
      idea: 'Walk the array once while storing each seen value\'s index in a hash map. At index `i`, check whether `need = target - nums[i]` is already in `seen`; if so, return `[seen[need], i]`.',
      hasCallStack: false,
      pseudo: [
        'seen = empty map (value -> index)',
        'for i from 0 to n - 1:',
        '  need = target - nums[i]',
        '  if need is in seen:',
        '    return [seen[need], i]',
        '  seen[nums[i]] = i',
        'return [-1, -1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'vector<int> twoSum(const vector<int>& nums, int target) {',
        '    unordered_map<int, int> seen;',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        int need = target - nums[i];',
        '        auto it = seen.find(need);',
        '        if (it != seen.end()) {',
        '            return {it->second, i};',
        '        }',
        '        seen[nums[i]] = i;',
        '    }',
        '    return {-1, -1};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When looking at `nums[i]`, what exact partner value would complete `target`?',
          answer: 'Its complement `target - nums[i]`. If we remember every value we already passed, we can check for that partner in one lookup.',
          code: [
            'walk once; for each number check if (target - number) was seen earlier'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single pass)',
          question: 'How many times do we walk through `nums`?',
          answer: 'Just one pass: `i` from `0` to `n - 1`.',
          code: [
            'for i from 0 to n - 1:',
            '  check if partner of nums[i] is already recorded, then record nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What value do we look up in our map at index `i`?',
          answer: 'Compute `need = target - nums[i]` and check whether `need` is already a key in `seen`.',
          code: [
            'for i from 0 to n - 1:',
            '  need = target - nums[i]',
            '  if need is in seen: return its index and i',
            '  seen[nums[i]] = i'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What key and value should our hash map store?',
          answer: 'Map each visited number to its index (`seen[value] = index`) so we can immediately return the index when matched.',
          code: [
            'seen = empty map (value -> index)',
            'for i from 0 to n - 1:',
            '  need = target - nums[i]',
            '  if need is in seen: return its index and i',
            '  seen[nums[i]] = i'
          ],
          added: [0]
        },
        {
          label: '5. The decision (check before insert)',
          question: 'Why must `if need is in seen` come BEFORE `seen[nums[i]] = i`?',
          answer: 'So an element can never pair with itself (like `3 + 3 = 6` using index `0` twice), while two separate `3`s at indices `0` and `1` still match cleanly.',
          code: [
            'seen = empty map (value -> index)',
            'for i from 0 to n - 1:',
            '  need = target - nums[i]',
            '  if need is in seen:',
            '    return [seen[need], i]',
            '  seen[nums[i]] = i'
          ],
          added: [3, 4]
        },
        {
          label: '6. The edges (no answer & negative values)',
          question: 'Does the hash map handle negative numbers, duplicates, and no-answer arrays?',
          answer: 'Yes: hash maps store negative keys natively, checking before inserting handles duplicates, and if the loop finishes we return `[-1, -1]`.',
          code: [
            'seen = empty map (value -> index)',
            'for i from 0 to n - 1:',
            '  need = target - nums[i]',
            '  if need is in seen:',
            '    return [seen[need], i]',
            '  seen[nums[i]] = i',
            'return [-1, -1]'
          ],
          added: [6]
        }
      ],
      generateSteps({ nums, target }) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const seen = new Map();
        const mapItems = [];
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const snapMap = (activeIdx = []) => [
          { label: 'seen (val->idx)', items: mapItems.map((it) => ({ ...it })), active: activeIdx }
        ];

        steps.push({
          items: snap(),
          trays: snapMap(),
          say: `Target is ${target}. Start with an empty \`seen\` map.`,
          vars: { n, target },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const need = target - x;
          if (seen.has(need)) {
            const j = seen.get(need);
            const trayIdx = mapItems.findIndex((it) => it.key === need);
            steps.push({
              items: snap(),
              trays: snapMap(trayIdx >= 0 ? [trayIdx] : []),
              say: `At index ${i} (${x}), need = ${target} - (${x}) = ${need}. Found ${need} in \`seen\` at index ${j}!`,
              vars: { target, i, x, need },
              pseudoLine: [2, 3, 4],
              cppLine: [8, 10, 11],
              active: [i],
              compare: [j, i],
              swapping: [],
              sorted: [],
              found: [j, i],
              pointers: { i },
              special: { [j]: 'seen', [i]: 'match' },
              result: [j, i]
            });
            return steps;
          }

          const existingIdx = mapItems.findIndex((it) => it.key === x);
          if (existingIdx >= 0) {
            mapItems[existingIdx] = { id: mapItems[existingIdx].id, key: x, val: `${x}->${i}` };
          } else {
            mapItems.push({ id: `m-${x}`, key: x, val: `${x}->${i}` });
          }
          seen.set(x, i);
          const actTray = mapItems.findIndex((it) => it.key === x);

          steps.push({
            items: snap(),
            trays: snapMap([actTray]),
            say: `At index ${i} (${x}), need = ${need} is not in \`seen\`. Record ${x} -> ${i}.`,
            vars: { target, i, x, need },
            pseudoLine: [2, 5],
            cppLine: [8, 13],
            active: [i],
            compare: [],
            swapping: [],
            sorted: [],
            pointers: { i },
            special: {}
          });
        }

        steps.push({
          items: snap(),
          trays: snapMap(),
          say: `Reached the end without finding a pair summing to ${target}. Return [-1, -1].`,
          vars: { n, target },
          pseudoLine: 6,
          cppLine: 15,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: [-1, -1]
        });
        return steps;
      }
    }
  ],
  slips: [
    'Inserting `nums[i]` into `seen` before checking for `target - nums[i]`, which lets an element pair with itself when `2 * nums[i] == target`.',
    'Sorting `nums` in place before searching — sorting scrambles the original indices, which this problem asks you to return.',
    'Forgetting to return `[-1, -1]` (or a sentinel) when no pair adds up to `target`.'
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'Each element does one hash lookup and one hash insertion in $O(1)$ average time.',
    space: '$O(n)$',
    spaceExplain: 'In the worst case, the `seen` hash map stores up to $n$ value-to-index entries.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/two-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/two-sum'
  }
};
