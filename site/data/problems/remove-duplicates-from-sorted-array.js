import { L, box, dot, travel, label } from '../../js/art.js';

// A choice whose correctness depends on the data: one reason when right, one when wrong.
const pick = (text, right, yes, no) => ({ text, why: right ? yes : no, right });

// Adds a "what happens next?" step before the first few decisions of a run.
const asker = (steps, base, max = 3) => {
  let used = 0;
  return (q, choices, say, extra = {}) => {
    if (used >= max) return;
    used += 1;
    steps.push({ ...base(), say, ask: { q, choices }, pseudoLine: -1, cppLine: -1, compare: [], swapping: [], special: {}, ...extra });
  };
};

export default {
  slug: 'remove-duplicates-from-sorted-array',
  topic: 'arrays',
  title: 'Remove duplicates from sorted array',
  summary: 'In a sorted list, move one copy of each value to the front, in the same list, and return how many different values there are.',
  defaultNumbers: [1, 1, 2, 2, 2, 3, 4, 4],
  breakIt: false,
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    const nums = [];
    let cur = 1 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      if (i > 0 && Math.random() >= 0.55) {
        cur += 1 + Math.floor(Math.random() * 4);
      }
      nums.push(cur);
    }
    return nums;
  },
  expected(input) {
    return new Set(input).size;
  },
  art: {
    // Shows: sorted blocks with duplicates packed into a clean sage prefix [0..k-1] and ignored tail
    why:
      box(16, 48, 28, 30, 'sage') +
      box(48, 48, 28, 30, 'sage') +
      box(80, 48, 28, 30, 'sage') +
      box(112, 48, 28, 30, 'sage') +
      L('M146 36V90', 'stroke-dasharray="4 3"') +
      box(154, 48, 24, 30) +
      box(182, 48, 24, 30) +
      label(78, 28, 'k unique items') +
      label(180, 28, 'ignored'),
    // Shows: slow write pointer i and fast read pointer j skipping equal neighbors on a sorted row
    story:
      box(18, 48, 30, 30, 'sage') +
      box(54, 48, 30, 30, 'sage') +
      box(90, 48, 30, 30, 'clay') +
      box(126, 48, 30, 30, 'clay') +
      box(162, 48, 30, 30, 'sage') +
      L('M177 42Q130 16 105 42') +
      travel('M177 42Q130 16 105 42', 'sage', '3.0s') +
      label(69, 96, 'i') +
      label(177, 96, 'j') +
      label(110, 118, 'std::unique pattern'),
    // Shows: packed prefix [1, 2, 3] and two mysterious tail boxes labeled ? ?
    guess:
      box(20, 48, 30, 30, 'sage') +
      box(54, 48, 30, 30, 'sage') +
      box(88, 48, 30, 30, 'sage') +
      L('M124 36V90', 'stroke-dasharray="4 3"') +
      box(132, 48, 30, 30, 'sand') +
      box(166, 48, 30, 30, 'sand') +
      label(35, 67, '1') +
      label(69, 67, '2') +
      label(103, 67, '3') +
      label(147, 67, '?') +
      label(181, 67, '?') +
      label(110, 112, 'what stays in the tail?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto check = [](vector<int> a) {',
    '    auto b = a;',
    '    b.erase(unique(b.begin(), b.end()), b.end());',
    '    int k = removeDuplicates(a);',
    '    if (k != (int)b.size()) return false;',
    '    for (int i = 0; i < k; ++i) if (a[i] != b[i]) return false;',
    '    return true;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {5}, {2, 2, 2}, {1, 2, 3}, {1, 1, 2, 2, 2, 3, 4, 4}};',
    '  for (auto& a : fixed) if (!check(a)) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    int cur = -10;',
    '    for (int& x : a) { cur += rand() % 3; x = cur; }',
    '    if (!check(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sorting puts equal values side by side, so two position markers can remove repeats with no extra storage.',
    uses: [
      {
        title: 'Cleaning sorted records',
        detail: 'A sorted list of ids can be thinned to one of each in a single pass.'
      },
      {
        title: 'Sort, then remove repeats',
        detail: 'This is a common way to get the different values of a list without building a set.'
      }
    ]
  },
  story: {
    title: 'The same idea in C++',
    text: 'The C++ standard library has `std::unique`, which removes repeats that sit next to each other. It does not shrink the list. It packs the kept values at the front and returns where they end, so you can ignore or erase the rest.'
  },
  guessFirst: {
    question: 'You run the two-marker method on `[1, 1, 2, 2, 3]`. It returns $3$ and the front is `[1, 2, 3]`. What is left in the last two slots?',
    choices: [
      '`0, 0`',
      '`2, 3`',
      '`1, 2`'
    ],
    correctIndex: 1,
    explanation: 'Only the first three slots are ever written. Slots $3$ and $4$ are never touched, so they still hold $2$ and $3$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'set-copy',
      name: 'Set & copy back',
      wasteful: null,
      idea: 'Put every value into an ordered set, which keeps one copy of each in sorted order. Then copy them back to the front.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'uniq = empty ordered set',
        'for each x in nums:',
        '  insert x into uniq',
        'i = 0',
        'for each x in uniq:',
        '  nums[i] = x',
        '  i = i + 1',
        'return i'
      ],
      cpp: [
        '#include <vector>',
        '#include <set>',
        'using namespace std;',
        '',
        'int removeDuplicates(vector<int>& nums) {',
        '    set<int> uniq(nums.begin(), nums.end());',
        '    int i = 0;',
        '    for (int x : uniq) {',
        '        nums[i++] = x;',
        '    }',
        '    return i;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have a club list with repeated names and a box that refuses a name it already holds. How do you get each name once?',
          answer: 'Put everything into an ordered set, then copy the set back to the front of `nums`.',
          choices: [
            { text: 'Drop every item into the box, then copy the box out', why: 'The box throws away repeats for you.', right: true },
            { text: 'Cross out every name that appears twice', why: 'That removes both copies, so the name disappears.' },
            { text: 'Keep only the first and last items', why: 'The values in between would be lost.' }
          ],
          code: [
            'insert all elements into a set, copy them back to nums, return the count'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'Which two walks are needed?',
          answer: 'One over `nums` to fill `uniq`, then one over `uniq` to write back.',
          choices: [
            { text: 'Fill the set, then write it back', why: 'The set must be complete before it is copied.', right: true },
            { text: 'Compare each item with every other item', why: 'The set already checks for repeats.' },
            { text: 'Write back first, then fill the set', why: 'There is nothing to write yet.' }
          ],
          code: [
            'for each x in nums:',
            '  add x to uniq',
            'for each x in uniq:',
            '  write x into nums'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In the second loop, how does each value find the next front slot?',
          answer: 'Write `nums[i] = x`, then add one to `i`.',
          choices: [
            { text: 'Write at `i`, then advance `i`', why: 'Each value lands right after the one before.', right: true },
            { text: 'Advance `i`, then write at `i`', why: 'With `i` starting at $0$, slot $0$ would be skipped.' },
            { text: 'Write every value at slot $0$', why: 'Each value would replace the last one.' }
          ],
          code: [
            'for each x in nums:',
            '  insert x into uniq',
            'for each x in uniq:',
            '  nums[i] = x',
            '  i = i + 1'
          ],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (the set)',
          question: 'Why use an **ordered** set and not one in random order?',
          answer: 'It drops repeats and also keeps the values sorted.',
          choices: [
            { text: 'It keeps one copy of each, in sorted order', why: 'Both things the answer needs are handled at once.', right: true },
            { text: 'It counts how often each value appears', why: 'A set only says whether a value is there.' },
            { text: 'It gives the values back in any order, which is fine', why: 'The answer must be in sorted order.' }
          ],
          code: [
            'uniq = empty ordered set',
            'for each x in nums:',
            '  insert x into uniq',
            'for each x in uniq:',
            '  nums[i] = x',
            '  i = i + 1'
          ],
          added: [0]
        },
        {
          label: '5. The decision (where writing starts)',
          question: 'Where should the writing position `i` start?',
          answer: 'At $0$, so the values overwrite the front of the list.',
          choices: [
            { text: 'At position $0$', why: 'The answer starts at the very front.', right: true },
            { text: 'At $1$, leaving the first item', why: 'The first slot would not be filled from the set.' },
            { text: 'After the last item', why: 'That would write past the end of the list.' }
          ],
          code: [
            'uniq = empty ordered set',
            'for each x in nums:',
            '  insert x into uniq',
            'i = 0',
            'for each x in uniq:',
            '  nums[i] = x',
            '  i = i + 1'
          ],
          added: [3]
        },
        {
          label: '6. The edges (return count & empty input)',
          question: 'What should be returned, and what if the list is empty?',
          answer: 'Return `i`, which by then equals the number of different values. For an empty list it is $0$.',
          choices: [
            { text: 'Return `i`, the number written', why: 'It counts exactly the different values.', right: true },
            { text: 'Return the length of `nums`', why: 'That still counts the repeats.' },
            { text: 'Return `i - 1`, the last slot used', why: 'The count is one more than the last position.' }
          ],
          code: [
            'uniq = empty ordered set',
            'for each x in nums:',
            '  insert x into uniq',
            'i = 0',
            'for each x in uniq:',
            '  nums[i] = x',
            '  i = i + 1',
            'return i'
          ],
          added: [7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        const seen = new Set();
        const uniqItems = [];
        steps.push({
          items: snap(),
          say: `Start with ${n} sorted numbers. Put each value into a set called uniq.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let idx = 0; idx < n; idx++) {
          const v = arr[idx].val;
          const isNew = !seen.has(v);
          if (idx > 0) {
            look(
              `The set holds {${[...seen].join(', ')}} and the next value is ${v}. What happens to the set?`,
              [
                pick(`It gains ${v}`, isNew, `${v} is not in it yet.`, `${v} is there already.`),
                pick('It stays the same', !isNew, 'A set holds one copy of each value.', `${v} is new to the set.`),
                pick(`It holds a second copy of ${v}`, false, '', 'A set never holds two copies.')
              ],
              `Next is position ${idx}.`,
              { vars: { n, uniqSize: seen.size }, active: [idx] }
            );
          }
          if (isNew) {
            seen.add(v);
            uniqItems.push(arr[idx]);
          }
          steps.push({
            items: snap(),
            say: isNew
              ? `Add ${v} to uniq. It now holds ${uniqItems.length}.`
              : `${v} is already in uniq, so nothing changes.`,
            vars: { n, uniqSize: uniqItems.length },
            pseudoLine: 2,
            cppLine: 5,
            active: [idx],
            compare: [],
            swapping: [],
            sorted: [],
            special: isNew ? { [idx]: 'new' } : {}
          });
        }

        for (let i = 0; i < uniqItems.length; i++) {
          arr[i] = { id: arr[i].id, val: uniqItems[i].val };
          steps.push({
            items: snap(),
            say: `Write ${arr[i].val} at position ${i}.`,
            vars: { n, i },
            pseudoLine: 5,
            cppLine: 8,
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            special: {},
            pointers: { i }
          });
        }

        const k = uniqItems.length;
        steps.push({
          items: snap(),
          say: `Done. There are ${k} different values, now at the front.`,
          vars: { n, k },
          pseudoLine: 7,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: k }, (_, idx) => idx),
          found: Array.from({ length: k }, (_, idx) => idx),
          special: {},
          result: k
        });

        return steps;
      }
    },
    {
      id: 'two-pointers',
      name: 'Two pointers',
      wasteful: 'The set takes extra memory, and ignores that equal values already sit next to each other in a sorted list.',
      idea: 'Keep `i` on the last different value kept. Walk `j` forward, and when `nums[j]` differs, move `i` on and copy it there.',
      hasCallStack: false,
      vizMode: 'standard',
      pseudo: [
        'n = length of nums',
        'if n == 0: return 0',
        'i = 0',
        'for j from 1 to n - 1:',
        '  if nums[j] != nums[i]:',
        '    i = i + 1',
        '    nums[i] = nums[j]',
        'return i + 1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int removeDuplicates(vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    if (n == 0) return 0;',
        '    int i = 0;',
        '    for (int j = 1; j < n; ++j) {',
        '        if (nums[j] != nums[i]) {',
        '            ++i;',
        '            nums[i] = nums[j];',
        '        }',
        '    }',
        '    return i + 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The cards are already sorted, so equal ones are touching. How do you spot a new value?',
          answer: 'Scan forward until you see a value different from the last one you kept.',
          choices: [
            { text: 'Compare with the last value kept', why: 'Sorted order means a repeat can only match that one.', right: true },
            { text: 'Compare with the first value only', why: 'Later repeats of other values would slip through.' },
            { text: 'Compare with every value kept so far', why: 'Older values are smaller and cannot show up again.' }
          ],
          code: [
            'keep slow pointer i on the last unique value; advance j until a new value appears'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which marker walks across the rest of the list?',
          answer: 'A fast marker `j`, visiting every later position.',
          choices: [
            { text: 'The fast marker `j`', why: 'Every item has to be looked at once.', right: true },
            { text: 'The slow marker `i`', why: '`i` moves only when a new value is kept.' },
            { text: 'A marker from the back', why: 'That would meet the values in falling order.' }
          ],
          code: [
            'for each remaining index j:',
            '  compare nums[j] against nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`j` finds a new value. Which two steps pack it in?',
          answer: 'Move `i` on first, then copy `nums[j]` into `nums[i]`.',
          choices: [
            { text: 'Move `i` on, then copy the value there', why: 'The kept values stay safe.', right: true },
            { text: 'Swap it with the first item', why: 'The front would no longer be sorted.' },
            { text: 'Copy to `nums[i]`, then move `i`', why: 'That writes over the last value you kept.' }
          ],
          code: [
            'for each remaining index j:',
            '  when nums[j] is new: advance i and copy nums[j] into nums[i]'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where does `i` start, and what else do you store?',
          answer: 'Store the length `n`, and start `i = 0`, since `nums[0]` is always kept.',
          choices: [
            { text: 'Start `i` at $0$', why: 'The first value can never be a repeat.', right: true },
            { text: 'Start `i` at the end', why: 'Kept values belong at the front.' },
            { text: 'Start `i` at $1$', why: 'Position $1$ may be a repeat of the first value.' }
          ],
          code: [
            'n = length of nums',
            'i = 0',
            'for each remaining index j:',
            '  when nums[j] is new: advance i and copy nums[j] into nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: '`nums[i]` is $2$ and `nums[j]` is $2$. What is the test for a new value?',
          answer: '`nums[j] != nums[i]`, meaning they are not equal. Here they are equal, so skip.',
          choices: [
            { text: 'Keep it when the two differ', why: 'A different value in a sorted list has not been seen before.', right: true },
            { text: 'Keep it when `nums[j] == nums[i]`', why: 'That keeps the repeats and drops the new values.' },
            { text: 'Keep it when `j` differs from `i`', why: 'Positions differ almost always, even for equal values.' }
          ],
          code: [
            'n = length of nums',
            'i = 0',
            'for each remaining index j:',
            '  if nums[j] != nums[i]:',
            '    i = i + 1',
            '    nums[i] = nums[j]'
          ],
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (empty array, bounds & off by one)',
          question: 'What about an empty list, where does `j` run, and why return `i + 1`?',
          answer: 'Return $0$ if `n == 0`. Run `j` from `1` to `n - 1`, and return `i + 1`, since positions start at $0$.',
          choices: [
            { text: 'Return `i + 1`, after guarding the empty list', why: 'Positions $0$ to `i` hold `i + 1` values.', right: true },
            { text: 'Return `i`, the last position', why: 'With one kept value `i` is $0$ but the count is $1$.' },
            { text: 'Return `j`, the last one read', why: '`j` counts everything read, repeats included.' }
          ],
          code: [
            'n = length of nums',
            'if n == 0: return 0',
            'i = 0',
            'for j from 1 to n - 1:',
            '  if nums[j] != nums[i]:',
            '    i = i + 1',
            '    nums[i] = nums[j]',
            'return i + 1'
          ],
          added: [1, 3, 7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snap(), active: [], sorted: [] }));

        if (n === 0) {
          steps.push({
            items: snap(),
            say: 'The list is empty. Return 0.',
            vars: { n: 0 },
            pseudoLine: 1,
            cppLine: 5,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        let i = 0;
        steps.push({
          items: snap(),
          say: `The first value, ${arr[0].val}, is always kept, so i = 0.`,
          vars: { n, i },
          pseudoLine: 2,
          cppLine: 6,
          active: [0],
          compare: [],
          swapping: [],
          sorted: [0],
          special: {},
          pointers: { i: 0 }
        });

        for (let j = 1; j < n; j++) {
          const diff = arr[j].val !== arr[i].val;
          look(
            `The last kept value is ${arr[i].val} and j reads ${arr[j].val}. What do you do?`,
            [
              pick(`Skip it, leaving i alone`, !diff, 'It is a repeat of the value just kept.', 'This value has not been kept yet.'),
              pick(`Move i on and write ${arr[j].val} there`, diff, 'It is new, so it takes the next front slot.', 'It is already kept, so this would keep it twice.'),
              pick('Move i on but write nothing', false, '', 'That would count a slot that was never given a new value.')
            ],
            `Now look at position ${j}.`,
            { vars: { n, i, j }, active: [j], sorted: Array.from({ length: i + 1 }, (_, k) => k), pointers: { i, j } }
          );
          steps.push({
            items: snap(),
            say: diff
              ? `${arr[j].val} differs from the last kept value, ${arr[i].val}. It is new.`
              : `${arr[j].val} equals the last kept value. Skip it.`,
            vars: { n, i, j },
            pseudoLine: 4,
            cppLine: 8,
            active: [j],
            compare: [i, j],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            special: {},
            pointers: { i, j }
          });

          if (diff) {
            i++;
            arr[i] = { id: arr[i].id, val: arr[j].val };
            steps.push({
              items: snap(),
              say: `Move i to ${i} and write ${arr[i].val} there.`,
              vars: { n, i, j },
              pseudoLine: [5, 6],
              cppLine: [9, 10],
              active: [i],
              compare: [],
              swapping: [],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              special: { [i]: 'unique' },
              pointers: { i, j }
            });
          }
        }

        const k = i + 1;
        steps.push({
          items: snap(),
          say: `Done. Return i + 1 = ${k}.`,
          vars: { n, i, k },
          pseudoLine: 7,
          cppLine: 13,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: k }, (_, idx) => idx),
          found: Array.from({ length: k }, (_, idx) => idx),
          special: {},
          result: k
        });

        return steps;
      }
    }
  ],
  slips: [
    'Returning `i` instead of `i + 1`, which is one short.',
    'Writing `nums[i] = nums[j]` before moving `i`, which overwrites a kept value.',
    'Forgetting the empty-list check, so the code returns $1$ for a list with nothing in it.'
  ],
  quiz: [
    {
      q: 'Every item is the same, $[5, 5, 5, 5]$. What is returned?',
      choices: [
        {
          text: '$1$',
          why: 'There is one different value, kept in slot $0$.',
          right: true
        },
        {
          text: '$4$',
          why: 'That counts every copy.'
        },
        {
          text: '$0$',
          why: 'There is one value in the list, and it counts.'
        }
      ]
    },
    {
      q: 'Why does this method need the list to be sorted? Think of $[1, 2, 1]$.',
      choices: [
        {
          text: 'It would report $3$ instead of $2$',
          why: 'The two $1$s are apart, and only the last kept value is compared.',
          right: true
        },
        {
          text: 'It would report $1$',
          why: 'The $2$ differs from $1$, so more than one value is kept.'
        },
        {
          text: 'It would still report $2$',
          why: 'The second $1$ is compared with $2$ and looks new.'
        }
      ]
    },
    {
      q: 'What comes back for an empty list?',
      choices: [
        {
          text: '$0$',
          why: 'There are no values, so there are no different values.',
          right: true
        },
        {
          text: '$1$',
          why: 'That happens only if the empty check is left out.'
        },
        {
          text: '$-1$',
          why: 'The task returns a count, and a count of nothing is $0$.'
        }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The two-marker way reads each of the $n$ items once. The ordered-set way takes $O(n \\log n)$.',
    space: '$O(1)$',
    spaceExplain: 'The two-marker way keeps only `i` and `j`. The set can grow to $O(n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/remove-duplicates-from-sorted-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/remove-duplicates-from-a-sorted-array-in-place'
  }
};
