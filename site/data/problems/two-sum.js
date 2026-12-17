import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'two-sum',
  topic: 'arrays',
  title: 'Two Sum',
  summary: 'Find two different positions $i < j$ whose numbers add up to `target`, or return `[-1, -1]` if there is no such pair.',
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
    hook: 'Instead of searching ahead for a partner, ask whether the partner has already gone past.',
    uses: [
      { title: 'Matching amounts', detail: 'Finding two entries that add up to a given total, such as two prices that use up a gift card exactly.' },
      { title: 'A step towards bigger sums', detail: 'Finding three or four numbers with a given total builds on the same idea of looking for what is missing.' }
    ]
  },
  story: {
    title: 'Remember what went past',
    text: 'Checking every pair keeps asking "is `target - nums[i]` somewhere else in the list?". A hash map is a notebook where you can look up a number almost instantly. Write down each number as you pass it, and one quick look replaces a whole search.'
  },
  guessFirst: {
    question: 'You walk down a queue looking for two people whose ages add to $6$. The ages are $3, 2, 4$. You write each age in your notebook **before** looking for its partner. What goes wrong at the first person?',
    choices: [
      'The pair $2$ and $4$ can no longer be found',
      'Nothing, since $3 + 3 = 6$',
      'The person aged $3$ is paired with themselves'
    ],
    correctIndex: 2,
    explanation: 'You have just written down $3$, so looking for $6 - 3 = 3$ finds it. Look first and write after, and only earlier people can be partners.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-force',
      name: 'Check every pair',
      wasteful: null,
      idea: 'Try every pair of positions `i < j` and return `[i, j]` as soon as the two numbers add up to `target`.',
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
          question: 'You have price tags and want two that total exactly your gift card. What plan cannot miss a pair?',
          answer: 'Try every tag with every other tag.',
          choices: [
            { text: 'Try each tag with each later one', why: 'Every pair is tested once.', right: true },
            { text: 'Try only neighbouring tags', why: 'The two tags may be far apart.' },
            { text: 'Take the two biggest tags', why: 'The biggest pair need not give the total.' }
          ],
          code: [
            'try every pair of indices (i, j) and stop when their values sum to target'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you go through the pairs without testing one twice or pairing a number with itself?',
          answer: 'Choose `i`, then try only `j` to its right, from `i + 1`.',
          choices: [
            { text: 'Let $j$ start at $0$', why: 'Each pair is tested twice, and i pairs with itself.' },
            { text: 'Let $j$ start at $i$', why: 'The first test would use one number twice.' },
            { text: 'Let $j$ start at $i + 1$', why: 'Each pair then appears once, with two different positions.', right: true }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    check pair (i, j)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are looking at the pair `(i, j)`. What exactly do you test?',
          answer: 'Whether `nums[i] + nums[j]` equals `target`.',
          choices: [
            { text: 'The sum of the two numbers', why: 'That is what has to match the target.', right: true },
            { text: 'The sum of the two positions', why: 'Positions are not the values.' },
            { text: 'Whether the two numbers are equal', why: 'Equal numbers need not add to the target.' }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    check if nums[i] + nums[j] equals target'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Besides the list and the target, what must you keep track of?',
          answer: 'Only the two positions `i` and `j`.',
          choices: [
            { text: 'All the sums tried so far', why: 'A failed sum is never needed again.' },
            { text: 'The two positions', why: 'They say which pair is being tested.', right: true },
            { text: 'A copy of the list', why: 'The list is only read.' }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    check if nums[i] + nums[j] equals target'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The pair at positions `1` and `3` adds up to the target. What do you do?',
          answer: 'Return `[1, 3]` at once: the positions, not the numbers.',
          choices: [
            { text: 'Return the positions $[1, 3]$', why: 'The task asks where the two numbers are.', right: true },
            { text: 'Return the two numbers', why: 'The caller wants positions.' },
            { text: 'Note it and keep testing', why: 'One pair is all that is asked for.' }
          ],
          code: [
            'for i from 0 to n - 2:',
            '  for j from i + 1 to n - 1:',
            '    if nums[i] + nums[j] == target:',
            '      return [i, j]'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Every pair has been tried and none worked. What happens?',
          answer: 'Return `[-1, -1]`. A list with fewer than two numbers ends up here too.',
          choices: [
            { text: 'Return $[0, 0]$', why: 'That claims position 0 is used twice.' },
            { text: 'Return $[-1, -1]$', why: '-1 is never a real position, so it means no pair.', right: true },
            { text: 'Return the closest pair', why: 'Only an exact total counts.' }
          ],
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
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push({ say: `Find two positions whose numbers add up to ${target}.`, vars: { n, target }, pseudoLine: 0, cppLine: 5 });

        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const a = arr[i].val;
            const b = arr[j].val;
            const sum = a + b;
            const hit = sum === target;
            const lastPair = i === n - 2 && j === n - 1;
            const asked = asks < 3;
            const step = {
              say: asked ? `Look at positions ${i} and ${j}: the numbers are ${a} and ${b}.` : `${a} + (${b}) = ${sum}, ${hit ? 'which is the target.' : `not ${target}.`}`,
              vars: asked ? { target, i, j } : { target, i, j, sum },
              pseudoLine: 2, cppLine: 7, active: [i, j], compare: [i, j], pointers: { i, j }
            };
            if (asked) {
              asks++;
              step.ask = {
                q: `The numbers are ${a} and ${b}, and you want a total of ${target}. What now?`,
                choices: [
                  { text: `Return [${i}, ${j}]`, why: hit ? 'They add up to the target.' : `They add up to ${sum}, not ${target}.`, right: hit },
                  { text: 'Try the next pair', why: hit ? 'This pair already works.' : lastPair ? 'There is no pair left.' : `${sum} is not ${target}, and pairs remain.`, right: !hit && !lastPair },
                  { text: 'Return [-1, -1]', why: hit ? 'This pair works.' : lastPair ? 'This was the last pair and none worked.' : 'There are still pairs to try.', right: !hit && lastPair }
                ]
              };
            }
            push(step);
            if (hit) {
              push({ say: `Return the positions [${i}, ${j}].`, vars: { target, i, j }, pseudoLine: 3, cppLine: 8, found: [i, j], special: { [i]: 'i', [j]: 'j' }, result: [i, j] });
              return steps;
            }
          }
        }

        push({ say: `No pair adds up to ${target}, so return [-1, -1].`, vars: { n, target }, pseudoLine: 4, cppLine: 12, result: [-1, -1] });
        return steps;
      }
    },
    {
      id: 'hash-map',
      name: 'Complement hash map',
      wasteful: 'Checking every pair searches the rest of the list again for each number, just to find one particular partner.',
      idea: 'Walk the list once, keeping a map `seen` from each number to its position. At each number, first check whether `target - nums[i]` is in `seen`.',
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
          question: 'You hold a tag worth `4` and your card is `10`. Which other tag are you looking for, and how can you know if you have passed it?',
          answer: 'The `6` tag. Keep a note of every tag passed and look it up.',
          choices: [
            { text: 'Try every earlier tag again', why: 'That repeats the slow search.' },
            { text: 'Look up another $4$', why: '4 + 4 does not make 10.' },
            { text: 'Look up $6$ among the tags already noted', why: 'Only one partner can complete the total.', right: true }
          ],
          code: [
            'walk once; for each number check if (target - number) was seen earlier'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many times do you walk along the list?',
          answer: 'Once. At each number you look up its partner, then note the number.',
          choices: [
            { text: 'Two walks, one per number of the pair', why: 'The partner is found from the notes.' },
            { text: 'One walk', why: 'A pair is found when you reach its second member.', right: true },
            { text: 'One walk for each number', why: 'The map replaces those repeated walks.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  check if partner of nums[i] is already recorded, then record nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The target is `9` and you are at a `7`. What do you look up?',
          answer: '`need = 9 - 7 = 2`, to see if `2` is already in `seen`.',
          choices: [
            { text: '$2$', why: 'It is exactly what is missing.', right: true },
            { text: '$7$', why: 'That asks for another copy of the number itself.' },
            { text: '$16$', why: 'Subtract the number from the target, do not add.' }
          ],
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
          question: 'What should the map store for each number you pass?',
          answer: 'The number as the key and its position as the value.',
          choices: [
            { text: 'The number only', why: 'You could not say where the partner was.' },
            { text: 'The running sum', why: 'A running sum does not identify a partner.' },
            { text: 'The number and its position', why: 'You search by number and must answer with a position.', right: true }
          ],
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
          label: '5. The decision (condition)',
          question: 'At each number, do you first look or first write it into the map?',
          answer: 'Look first, so a number can never pair with itself.',
          choices: [
            { text: 'Write first, then look', why: 'A number could find itself.' },
            { text: 'Look first, then write', why: 'Only earlier positions can be found.', right: true },
            { text: 'The order does not matter', why: 'With target 6, a single 3 would match itself.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'The walk ends without a match. What do you return?',
          answer: '`[-1, -1]`. Negative numbers need no special care.',
          choices: [
            { text: 'The last two positions', why: 'Their total was not the target.' },
            { text: 'An empty map', why: 'The answer is a pair of positions.' },
            { text: '$[-1, -1]$', why: 'There is no such pair.', right: true }
          ],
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
        const tray = (act = []) => [{ label: 'seen (val->idx)', items: mapItems.map((it) => ({ ...it })), active: act }];
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), trays: tray(), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push({ say: `The target is ${target}. The map seen starts empty.`, vars: { n, target }, pseudoLine: 0, cppLine: 5 });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const need = target - x;
          const hit = seen.has(need);
          if (asks < 3) {
            asks++;
            push({
              say: `Position ${i} holds ${x}.`,
              ask: {
                q: `You are at ${x} and want a total of ${target}. Check the seen row. What now?`,
                choices: [
                  { text: `Note ${x} and move on`, why: hit ? `The partner ${need} is already in seen.` : `The partner ${need} is not in seen yet.`, right: !hit },
                  { text: 'Answer now with a pair', why: hit ? `The partner ${need} is in seen.` : `The partner ${need} is not in seen.`, right: hit },
                  { text: 'Search ahead for the partner', why: 'A later partner will find this number in seen, so there is no need.' }
                ]
              },
              vars: { target, i, x }, pseudoLine: 3, cppLine: 10, active: [i], pointers: { i }
            });
          }
          if (hit) {
            const j = seen.get(need);
            const trayIdx = mapItems.findIndex((it) => it.key === need);
            push({ trays: tray(trayIdx >= 0 ? [trayIdx] : []), say: `The partner of ${x} is ${need}, and it is in seen at position ${j}. Return [${j}, ${i}].`, vars: { target, i, x, need }, pseudoLine: [2, 3, 4], cppLine: [8, 10, 11], active: [i], compare: [j, i], found: [j, i], pointers: { i }, special: { [j]: 'seen', [i]: 'match' }, result: [j, i] });
            return steps;
          }
          const at = mapItems.findIndex((it) => it.key === x);
          if (at >= 0) mapItems[at] = { id: mapItems[at].id, key: x, val: `${x}->${i}` };
          else mapItems.push({ id: `m-${x}`, key: x, val: `${x}->${i}` });
          seen.set(x, i);
          push({ trays: tray([mapItems.findIndex((it) => it.key === x)]), say: `${need} is not in seen. Note that ${x} is at position ${i}.`, vars: { target, i, x, need }, pseudoLine: [2, 5], cppLine: [8, 13], active: [i], pointers: { i } });
        }

        push({ say: `No pair adds up to ${target}, so return [-1, -1].`, vars: { n, target }, pseudoLine: 6, cppLine: 15, result: [-1, -1] });
        return steps;
      }
    }
  ],
  slips: [
    'Writing `nums[i]` into `seen` before looking for `target - nums[i]`, so a number can pair with itself.',
    'Sorting the list first. The positions change, and the task asks for the original positions.',
    'Forgetting to return `[-1, -1]` when no pair exists.'
  ],
  quiz: [
    {
      q: 'What is the answer for `nums = [3, 3]` and `target = 6`?',
      choices: [
        { text: '[0, 0]', why: 'One position cannot be used twice.' },
        { text: '[-1, -1]', why: 'There are two separate 3s, and they add to 6.' },
        { text: '[0, 1]', why: 'The second 3 finds the first one in the map.', right: true }
      ]
    },
    {
      q: 'What is the answer for `nums = [5]` and `target = 10`?',
      choices: [
        { text: '[0, 0]', why: 'The same number cannot be used twice.' },
        { text: '[-1, -1]', why: 'There is only one position, and a pair needs two.', right: true },
        { text: '[0]', why: 'The answer must be two positions.' }
      ]
    },
    {
      q: 'For `nums = [4, 1, 5]` and `target = 8`, what comes back?',
      choices: [
        { text: '[-1, -1]', why: '4 + 4 would reuse one position, and no other pair makes 8.', right: true },
        { text: '[0, 0]', why: 'The same position cannot be used twice.' },
        { text: '[1, 2]', why: '1 + 5 is 6, not 8.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'With the hash map, each of the $n$ numbers needs one look-up and one insert, each quick on average. Checking every pair takes $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'The map may end up holding every number. Checking pairs needs only $O(1)$ memory.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/two-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/two-sum'
  }
};
