import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'remove-duplicates-from-sorted-array',
  topic: 'arrays',
  title: 'Remove duplicates from sorted array',
  summary: 'Pack the unique elements of a sorted array into the front in place and return the count k of unique values.',
  defaultNumbers: [1, 1, 2, 2, 2, 3, 4, 4],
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
    hook: 'Because equal values sit side by side in a sorted array, two index pointers can deduplicate in place without any hash table.',
    uses: [
      {
        title: 'Sorted index and log deduplication',
        detail: 'Search engines and time-series stores merge sorted key lists and collapse adjacent duplicates in a single streaming pass.'
      },
      {
        title: 'The sort + unique idiom',
        detail: 'Sorting followed by in-place duplicate packing uses $O(1)$ extra memory instead of allocating a separate set.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'This exact two-pointer scan is what `std::unique` does in the C++ Standard Library. Rather than shrinking the underlying array in memory, it packs unique elements into the front `[0, k)` in one $O(n)$ pass and returns an iterator to the new logical end, leaving the caller to ignore or `erase` the leftover tail.'
  },
  guessFirst: {
    question: 'You run the in-place two-pointer algorithm on `[1, 1, 2, 2, 3]`, which returns `k = 3` and packs `[1, 2, 3]` into the front. What sits in the last two slots `nums[3..4]`?',
    choices: [
      'Zeros: `[1, 2, 3, 0, 0]`',
      'The leftover original values `[2, 3]`',
      'The deleted duplicates `[1, 2]`'
    ],
    correctIndex: 1,
    explanation: 'The algorithm only overwrites `nums[0..2]` with `[1, 2, 3]`. Slots `nums[3]` and `nums[4]` are never touched, so they still hold their original `[2, 3]` values.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'set-copy',
      name: 'Set & copy back',
      wasteful: null,
      idea: 'Insert every element into an ordered set (or a unique list), then copy the unique values back into the front of `nums` and return the count.',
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
          question: 'What is the most direct way to remove duplicates using a helper container?',
          answer: 'Put all elements into an ordered set so duplicates disappear, then copy the set back into the front of `nums`.',
          code: [
            'insert all elements into a set, copy them back to nums, return the count'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'What two loops move values into the set and then back into `nums`?',
          answer: 'First loop over every item in `nums` to fill `uniq`; then loop over every item in `uniq` to write it back.',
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
          question: 'Inside the second loop, how do we place each unique value in the next front slot?',
          answer: 'Write `nums[i] = x` and increment `i = i + 1` so the next unique value lands right after it.',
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
          question: 'Why use an ordered set instead of a plain list or unsorted set?',
          answer: 'An ordered set automatically drops duplicates on insert and keeps the remaining values in sorted order.',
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
          question: 'Where should write index `i` start before copying `uniq` back into `nums`?',
          answer: 'Start `i = 0` so unique values overwrite the front of `nums` starting at slot `0`.',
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
          question: 'What should we return, and does it still work if `nums` is empty?',
          answer: 'Return `i`: after writing `k` items at `0 .. k - 1`, `i` equals `k`. When `nums` is empty, `uniq` is empty and `return i` gives `0`.',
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

        const seen = new Set();
        const uniqItems = [];
        steps.push({
          items: snap(),
          say: `Start with ${n} sorted numbers. Collect unique values into a set.`,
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
          if (isNew) {
            seen.add(v);
            uniqItems.push(arr[idx]);
          }
          steps.push({
            items: snap(),
            say: isNew
              ? `Insert ${v} into uniq (unique count = ${uniqItems.length}).`
              : `${v} is already in uniq; ignore duplicate.`,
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
            say: `Write unique value ${arr[i].val} into nums[${i}].`,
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
          say: `Done! Return k = ${k} unique elements packed in nums[0..${Math.max(0, k - 1)}].`,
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
      wasteful: 'The set approach uses $O(n)$ extra memory and ignores the fact that duplicates are already adjacent in a sorted array.',
      idea: 'Keep slow pointer `i` at the last unique item placed (`0`). Scan `j` from `1` to `n - 1`; whenever `nums[j] != nums[i]`, advance `i` and write `nums[i] = nums[j]`.',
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
          question: 'How does sorted order let us spot duplicates without a set?',
          answer: 'Equal values always sit side by side in a sorted array, so we scan forward until we see a value different from the last unique one we kept.',
          code: [
            'keep slow pointer i on the last unique value; advance j until a new value appears'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which pointer scans across the rest of the array?',
          answer: 'Fast pointer `j` walks across every remaining position from left to right.',
          code: [
            'for each remaining index j:',
            '  compare nums[j] against nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `j` spots a new unique value, what two steps pack it into the front?',
          answer: 'First advance `i` to the next slot, then copy `nums[j]` into `nums[i]` (advancing first avoids overwriting the previous unique value).',
          code: [
            'for each remaining index j:',
            '  when nums[j] is new: advance i and copy nums[j] into nums[i]'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where does slow pointer `i` start, and what else do we store?',
          answer: 'Store length `n`, and start `i = 0` because `nums[0]` is always the first unique value.',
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
          question: 'What exact check tells us `nums[j]` is a new unique value?',
          answer: 'Check `nums[j] != nums[i]`. When true, set `i = i + 1` and then `nums[i] = nums[j]`; when equal, skip it.',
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
          question: 'What if `nums` is empty, where does `j` run, and why return `i + 1` instead of `i`?',
          answer: 'Guard `if n == 0: return 0`. Run `j` from `1` to `n - 1`, and return `i + 1` because `i` is the 0-based index of the last unique item.',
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

        if (n === 0) {
          steps.push({
            items: snap(),
            say: 'Empty array has 0 unique elements. Return 0.',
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
          say: `nums[0] (${arr[0].val}) is the first unique value, so set i = 0.`,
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
          steps.push({
            items: snap(),
            say: diff
              ? `nums[${j}] (${arr[j].val}) != nums[${i}] (${arr[i].val}). Found a new unique value!`
              : `nums[${j}] (${arr[j].val}) == nums[${i}] (${arr[i].val}). Skip duplicate.`,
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
              say: `Advance i to ${i} and copy ${arr[i].val} into nums[${i}].`,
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
          say: `Scan complete! Return k = i + 1 = ${k} unique elements in nums[0..${i}].`,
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
    'Returning `i` instead of `i + 1` (off by one, since `i` is the 0-based index of the last unique item).',
    'Writing `nums[i] = nums[j]` before incrementing `i`, which overwrites the previous unique value.',
    'Forgetting the `n == 0` guard before setting `i = 0` and returning `i + 1` (which would return `1` on an empty array).'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Fast pointer `j` visits each element once, and `i` only moves forward.',
    space: '$O(1)$',
    spaceExplain: 'Unique values are packed in place using only `i` and `j`.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/remove-duplicates-from-sorted-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/remove-duplicates-from-a-sorted-array-in-place'
  }
};
