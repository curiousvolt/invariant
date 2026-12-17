import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'majority-element-i',
  topic: 'arrays',
  title: 'Majority Element-I',
  summary: 'Find the value that fills more than half of the list. The problem promises that such a value exists.',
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
    hook: 'You can find the value that holds more than half of a very long stream while remembering only two numbers.',
    uses: [
      { title: 'Agreeing between copies', detail: 'Several computers work out the same answer. If more than half of them agree on the right one, a majority vote picks it out.' },
      { title: 'Very frequent items in a stream', detail: 'The same cancelling idea, with a few more counters, can spot items that show up very often in data too long to store.' }
    ]
  },
  story: {
    title: 'A room of voters',
    text: 'Picture every item as a person holding a colored flag. When two people with different flags meet, both sit down. The majority color has more than half the room, so even if everyone else pairs up against it, at least one of its flags is still standing at the end.'
  },
  guessFirst: {
    question: 'A box holds $99$ balls and at least $50$ of them are red. You keep throwing out two balls of **different** colors until only one color is left. Which color is it?',
    choices: [
      'Always red, whichever pairs you pick',
      'The color of the first ball you took',
      'It depends on the order you pick the pairs'
    ],
    correctIndex: 0,
    explanation: 'Each throw removes at most one red ball and at least one other ball. There are at most $49$ other balls, so at most $49$ red balls can be lost. At least one red ball stays.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Count each element',
      wasteful: null,
      idea: 'Pick each position `i` in turn, count how often its value appears in the whole list, and return it once the count is more than half of $n$, the length.',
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
          question: 'You have a pile of votes and want to know if one name has more than half. What is a plan that cannot be fooled?',
          answer: 'Take one name, count every vote for it, and compare with half the pile. Try the next name if it falls short.',
          choices: [
            { text: 'Look at which name is on top of the pile', why: 'One vote says nothing about how many others match it.' },
            { text: 'Count one name fully, then try the next', why: 'Every vote is counted, so the number is exact.', right: true },
            { text: 'Read the first half and take the leader', why: 'The other half can change who is ahead.' }
          ],
          code: [
            'for each element, count its occurrences and return it if count > n / 2'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The first name you count falls short of half. What do you do again?',
          answer: 'Move to the next position `i` and count that value from the start.',
          choices: [
            { text: 'Raise the limit and count the same name', why: 'The limit is fixed at half the length.' },
            { text: 'Delete that name and stop', why: 'Another value may still be the majority.' },
            { text: 'Pick the next position and count its value', why: 'The same test is repeated for each position until one passes.', right: true }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  count how many items equal nums[i]',
            '  if count > n / 2, return nums[i]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are testing the value at position `i`. Which part of the list must you look through to count it?',
          answer: 'All of it: `j` runs from `0` to `n - 1`, and `count` goes up when `nums[j] == nums[i]`.',
          choices: [
            { text: 'The whole list', why: 'Copies can sit before or after position i.', right: true },
            { text: 'Only the items after `i`', why: 'Copies before i would be missed, so the count is too low.' },
            { text: 'Only the neighbours of `i`', why: 'Copies can be anywhere, not just next to each other.' }
          ],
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
          question: 'You move from testing one value to the next. What happens to `count`?',
          answer: 'It goes back to `0` for every new `i`. The length `n` is stored once.',
          choices: [
            { text: 'Keep adding to it', why: 'Votes for different values would be mixed together.' },
            { text: 'Set it to the old count minus 1', why: 'The old count belongs to a different value.' },
            { text: 'Reset it to 0', why: 'Each value is counted on its own.', right: true }
          ],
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
          question: 'A list has $6$ items and your count for one value is $3$. Is it the majority?',
          answer: 'It is not. The count must be more than `n / 2`, and only then do you return the value.',
          choices: [
            { text: 'It is not, it needs at least $4$', why: 'Three out of six is exactly half, and you need more than half.', right: true },
            { text: 'It is, since half is enough', why: 'The majority has to be more than half.' },
            { text: 'It is, if no other value has $4$', why: 'Being the biggest group is not the same as being more than half.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has a single item. Does the test `count > n / 2` still work?',
          answer: 'Yes it does: `count` becomes `1`, which is more than half of `1`, so that item is returned.',
          choices: [
            { text: 'It fails: there is nothing to compare with', why: 'The loop compares the item with itself and counts it.' },
            { text: 'It works: $1$ is more than half of $1$', why: 'The item is returned at the first test.', right: true },
            { text: 'It needs a special line for one item', why: 'The normal test already covers it.' }
          ],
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
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push({ say: `There are $n = ${n}$ items. We want a value that appears more than ${half} times (half of ${n}, rounded down).`, vars: { n, half }, pseudoLine: 0, cppLine: 4 });

        for (let i = 0; i < n; i++) {
          const v = arr[i].val;
          const matches = [];
          for (let j = 0; j < n; j++) if (arr[j].val === v) matches.push(j);
          const count = matches.length;
          const wins = count > half;
          const step = { say: `Count the value at position ${i}, which is ${v}. It appears ${count} time${count === 1 ? '' : 's'}.`, vars: { n, i, val: v, count }, pseudoLine: 6, cppLine: 12, active: [i], compare: matches, pointers: { i } };
          if (asks < 3) {
            asks++;
            step.ask = {
              q: `The value ${v} appears ${count} time${count === 1 ? '' : 's'} in a list of ${n}. What now?`,
              choices: [
                { text: `Move on and test another position`, why: wins ? `${count} is more than half of ${n}, so you are done.` : `${count} is not more than half of ${n}.`, right: !wins },
                { text: `Return the value ${v}`, why: wins ? `${count} is more than half of ${n}.` : `It needs at least ${half + 1} copies.`, right: wins },
                { text: `Return its count, ${count}`, why: 'The task asks for the value, not for how often it appears.' }
              ]
            };
          }
          push(step);
          if (wins) {
            push({ say: `${count} is more than half of ${n}, so return ${v}.`, vars: { n, i, val: v, count }, pseudoLine: 7, cppLine: 13, found: matches, pointers: { i }, result: v });
            return steps;
          }
        }
        return steps;
      }
    },
    {
      id: 'hash-map',
      name: 'Frequency map',
      wasteful: 'Counting from scratch for every position reads the same items again and again, while one tally sheet can count all values in a single pass.',
      idea: 'Walk through `nums` once and keep a tally (a hash map called `freq`) of how often each value has appeared. Return a value as soon as its tally passes half of $n$, the length.',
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
          question: 'You count votes read out one at a time and hear each only once. How do you avoid recounting?',
          answer: 'Keep a tally sheet with one line per name, and add a mark as each vote is read.',
          choices: [
            { text: 'Keep one running tally for each name', why: 'Every vote is handled once and never read again.', right: true },
            { text: 'Remember only the latest name', why: 'Earlier votes would be lost.' },
            { text: 'Ask for the whole pile again per name', why: 'That is the recounting we want to avoid.' }
          ],
          code: [
            'tally each value in a map during one scan and return the first count > n / 2'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many times do you need to go through the list now?',
          answer: 'Once. Each value `x` updates its own tally.',
          choices: [
            { text: 'Once per different value', why: 'The map counts all values in the same walk.' },
            { text: 'Once, updating a tally at each item', why: 'All counts grow side by side in one walk.', right: true },
            { text: 'Once per item', why: 'That is the slow method again.' }
          ],
          code: [
            'for each x in nums:',
            '  update the count of x',
            '  check if x is now the majority'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You read the value `7` and the sheet has no line for `7` yet. What is its new tally?',
          answer: 'It is `1`. A missing value counts as `0`, then you add one.',
          choices: [
            { text: '$7$', why: 'The tally counts how often the value appeared, not the value itself.' },
            { text: '$0$', why: 'You have just seen it once.' },
            { text: '$1$', why: 'A missing line starts at 0 and gets one mark.', right: true }
          ],
          code: [
            'for each x in nums:',
            '  freq[x] = freq[x] + 1',
            '  check if freq[x] > n / 2'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must exist before the first item is read?',
          answer: 'The length `n` and an empty map `freq`.',
          choices: [
            { text: 'The majority value', why: 'That is what you are trying to find.' },
            { text: 'An empty tally and the length', why: 'The tally records counts and the length gives the limit.', right: true },
            { text: 'A sorted copy of the list', why: 'A tally does not care about order.' }
          ],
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
          label: '5. The decision (condition)',
          question: 'The list has $5$ items and the tally for `4` just reached $3$, with two items unread. What now?',
          answer: 'Return `4` at once. More than half is taken, so no other value can match it.',
          choices: [
            { text: 'Return $4$ right away', why: 'It holds more than half, so the unread items cannot change that.', right: true },
            { text: 'Read the rest, then pick the biggest tally', why: 'That works, but the other two items cannot change the answer.' },
            { text: 'Keep going until the tally is $5$', why: 'A majority does not need every item.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is just `[9]`. When does the function return?',
          answer: 'On the first item: `freq[9]` becomes `1`, which is more than half of `1`.',
          choices: [
            { text: 'Never, the tally needs $2$', why: 'Half of 1 is 0.5, and 1 is already above that.' },
            { text: 'After the loop, with $-1$', why: 'The test inside the loop passes first.' },
            { text: 'On the first item', why: '1 is more than half of 1, so the test passes.', right: true }
          ],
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
        const tray = (key) => {
          const items = Array.from(freq.entries()).map(([k, v]) => ({ id: `f-${k}`, val: `${k}:${v}` }));
          return [{ label: 'freq', items, active: key === undefined ? [] : [items.findIndex((it) => it.id === `f-${key}`)] }];
        };
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push({ trays: tray(), say: `Start with an empty tally. The first value counted more than ${half} times wins.`, vars: { n, half }, pseudoLine: [0, 1], cppLine: [5, 6] });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const count = (freq.get(x) || 0) + 1;
          freq.set(x, count);
          const wins = count > half;
          const seen = Array.from({ length: i + 1 }, (_, k) => k);
          const step = { trays: tray(x), say: `Position ${i} holds ${x}. Its tally is now ${count}.`, vars: { n, i, x, count }, pseudoLine: 3, cppLine: 8, active: [i], sorted: seen, pointers: { i } };
          if (asks < 3) {
            asks++;
            step.ask = {
              q: `The tally for ${x} is now ${count}, and the list has ${n} items. What now?`,
              choices: [
                { text: `Return ${x}`, why: wins ? `${count} is more than half of ${n}.` : `${x} needs a tally of at least ${half + 1}.`, right: wins },
                { text: 'Read the next item', why: wins ? 'Nothing later can change the answer.' : `${count} is not yet more than half of ${n}.`, right: !wins },
                { text: 'Stop: there is no majority', why: 'A majority is promised, and the walk is not finished anyway.' }
              ]
            };
          }
          push(step);
          if (wins) {
            push({ trays: tray(x), say: `${count} is more than ${half}, so return ${x}.`, vars: { n, i, x, count }, pseudoLine: [4, 5], cppLine: [8, 9], active: [i], sorted: seen, found: [i], pointers: { i }, result: x });
            return steps;
          }
        }
        return steps;
      }
    },
    {
      id: 'voting',
      name: 'Pair cancellation (voting)',
      wasteful: 'The tally sheet can grow as long as the list, while cancelling unequal pairs needs only two numbers.',
      idea: 'Keep one `candidate` and a `count`. When `count` is `0`, take the current value as the candidate. A matching value adds `1` and a different value takes away `1`.',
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
          question: 'Two teams send players in one by one, and each player removes one from the other team. One team has more than half of all players. What is left at the end?',
          answer: 'Only players of the bigger team, so one counter and one team name are enough to follow it.',
          choices: [
            { text: 'Someone from whichever team came first', why: 'The order changes when players leave, not which side has spares.' },
            { text: 'Someone from the bigger team', why: 'The smaller side runs out before the bigger side does.', right: true },
            { text: 'Nobody', why: 'That needs both teams to be the same size.' }
          ],
          code: [
            'keep one candidate and a lead count; same values add 1, different values cancel 1'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How often do you need to walk the list to keep this up?',
          answer: 'Once, updating the candidate and count at each value `x`.',
          choices: [
            { text: 'One walk per different value', why: 'There is only one candidate at a time.' },
            { text: 'Two walks: sort first, then count', why: 'Cancelling works in any order.' },
            { text: 'One walk, updating at every item', why: 'Each item either joins the lead or cancels part of it.', right: true }
          ],
          code: [
            'for each x in nums:',
            '  update candidate and count using x'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The candidate is `4` with count `2`. The next value is `9`. What happens?',
          answer: 'The `9` cancels one `4`, so the count drops to `1`.',
          choices: [
            { text: 'The count drops to $1$', why: 'A different value cancels one vote.', right: true },
            { text: '$9$ takes over as candidate', why: 'A new candidate is taken only when the count is 0.' },
            { text: 'The count rises to $3$', why: 'Only a matching value adds to the count.' }
          ],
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
          question: 'What do the two values start as, before the first item?',
          answer: '`candidate = 0` and `count = 0`. The zero count makes the first item the candidate.',
          choices: [
            { text: 'A count of $1$ for candidate $0$', why: 'That gives 0 a vote it never received.' },
            { text: 'The candidate set to the biggest value', why: 'Size has nothing to do with how often a value appears.' },
            { text: 'A count of $0$', why: 'The first item then takes over at once, whatever the candidate held.', right: true }
          ],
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
          label: '5. The decision (condition)',
          question: 'The count has just hit `0` and you read `6`. What should you do?',
          answer: 'Make `6` the candidate with count `1`.',
          choices: [
            { text: 'Take $6$ as candidate with count $1$', why: 'Nothing is in the lead, so the current item starts a new one.', right: true },
            { text: 'Keep the old candidate at count $-1$', why: 'The count never goes below 0.' },
            { text: 'Stop, there is no majority', why: 'Everything so far cancelled, and the rest may still hold the majority.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'You reach the end. Can you return `candidate` without counting it again?',
          answer: 'You can here, because a majority is promised and it cannot be cancelled away.',
          choices: [
            { text: 'Return it only if the count is above $n / 2$', why: 'The count is only the lead left after cancelling, not the number of copies.' },
            { text: 'Return it, since a majority is promised', why: 'The majority has more copies than all others together, so it survives.', right: true },
            { text: 'Return the first item instead', why: 'The first item may be in the minority.' }
          ],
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
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;
        let candidate = 0;
        let count = 0;

        push({ say: 'Start with count = 0, so nobody is in the lead yet.', vars: { n, candidate: '-', count }, pseudoLine: 0, cppLine: [4, 5] });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          const empty = count === 0;
          const same = !empty && x === candidate;
          if (asks < 3) {
            asks++;
            push({
              say: empty ? `The count is 0. The next value, at position ${i}, is ${x}.` : `The candidate is ${candidate} with count ${count}. The next value, at position ${i}, is ${x}.`,
              ask: {
                q: `What should happen with this ${x}?`,
                choices: [
                  { text: 'Add 1 to the count', why: same ? `${x} matches the candidate.` : empty ? 'There is no candidate to support yet.' : `${x} is not ${candidate}.`, right: same },
                  { text: `Make ${x} the candidate, count 1`, why: empty ? 'The count is 0, so the current value takes over.' : 'A new candidate is taken only when the count is 0.', right: empty },
                  { text: 'Take 1 off the count', why: empty ? 'The count cannot go below 0.' : same ? 'This value supports the candidate.' : `A different value cancels one vote for ${candidate}.`, right: !empty && !same }
                ]
              },
              vars: { n, i, candidate: i === 0 ? '-' : candidate, count }, pseudoLine: 1, cppLine: 6, active: [i], pointers: { i }
            });
          }
          if (empty) {
            candidate = x;
            count = 1;
            push({ say: `The count is 0, so ${x} becomes the candidate with count 1.`, vars: { n, i, candidate, count }, pseudoLine: [2, 3, 4], cppLine: [7, 8, 9], active: [i], pointers: { i }, special: { [i]: 'cand' } });
          } else if (same) {
            count++;
            push({ say: `${x} matches the candidate, so the count goes up to ${count}.`, vars: { n, i, candidate, count }, pseudoLine: [5, 6], cppLine: [10, 11], active: [i], compare: [i], pointers: { i }, special: { [i]: '+1' } });
          } else {
            count--;
            push({ say: `${x} is different from ${candidate}, so they cancel. The count drops to ${count}.`, vars: { n, i, candidate, count }, pseudoLine: [7, 8], cppLine: [12, 13], active: [i], compare: [i], pointers: { i }, special: { [i]: '-1' } });
          }
        }

        const winners = [];
        for (let i = 0; i < n; i++) if (arr[i].val === candidate) winners.push(i);
        push({ say: `The walk is over. The candidate left standing is ${candidate}.`, vars: { n, candidate, count }, pseudoLine: 9, cppLine: 16, found: winners, result: candidate });
        return steps;
      }
    }
  ],
  slips: [
    'Trusting `candidate` when no majority is promised. Then you need a second pass that counts it and checks `count > n / 2` ($n$ is the length).',
    'Setting `candidate = x` when `count == 0` but forgetting `count = 1`, so the new candidate is dropped at once.',
    'Writing `count >= n / 2`. Two copies out of four is only half, not more than half.'
  ],
  quiz: [
    {
      q: 'Someone breaks the promise and runs the voting method on [3, 1, 3, 1], which has no majority. What happens?',
      choices: [
        { text: 'It returns $3$, although $3$ is not a majority', why: 'The last pair cancels, but `candidate` still holds 3 and is returned unchecked.', right: true },
        { text: 'It returns $-1$', why: 'The voting code has no check that could return -1.' },
        { text: 'It loops until a majority appears', why: 'It makes exactly one pass and stops.' }
      ]
    },
    {
      q: 'The list is just [8]. What does the voting method do?',
      choices: [
        { text: 'Returns $0$, the starting candidate', why: 'The first item replaces the starting value straight away.' },
        { text: 'Adopts $8$ and returns it', why: 'The count starts at 0, so 8 becomes the candidate. One item out of one is a majority.', right: true },
        { text: 'Finds nothing, as there is no pair to cancel', why: 'Cancelling is not needed. Whatever survives is returned.' }
      ]
    },
    {
      q: 'You run voting on [5, 5, 5, 2, 2, 2, 2]. The count for 5 climbs to 3 early on. What comes out at the end?',
      choices: [
        { text: '$5$, because it led first', why: 'An early lead can be cancelled away completely.' },
        { text: 'Neither, because they cancel fully', why: 'There are four 2s and three 5s, so one 2 is left over.' },
        { text: '$2$, because the lead of 5 gets cancelled', why: 'Three 2s bring the count to 0, then the fourth 2 takes over.', right: true }
      ]
    }
  ],
  history: 'Robert S. Boyer and J Strother Moore came up with the voting method around 1980. It is usually called the Boyer-Moore majority vote, and their paper about it, named MJRTY, was published in 1991.',
  cost: {
    time: '$O(n)$',
    timeExplain: 'Voting looks at each of the $n$ items once. Counting each value by rescanning the list takes $O(n^2)$, which means the work grows with the square of the length.',
    space: '$O(1)$',
    spaceExplain: 'Voting keeps only `candidate` and `count`. The frequency map needs $O(n)$ memory, which grows with the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/majority-element-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/majority-element-n-by-2'
  }
};
