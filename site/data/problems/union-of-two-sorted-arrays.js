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
  slug: 'union-of-two-sorted-arrays',
  topic: 'arrays',
  title: 'Union of two sorted arrays',
  summary: 'Given two sorted lists, build one sorted list of every value that appears in either, each only once.',
  defaultInput: { a: [1, 2, 2, 4, 6], b: [2, 3, 5, 6] },
  makeInput() {
    const makeSorted = (len) => {
      const arr = [];
      let cur = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < len; i++) {
        arr.push(cur);
        cur += Math.floor(Math.random() * 3);
      }
      return arr;
    };
    const n = 4 + Math.floor(Math.random() * 2);
    const m = 3 + Math.floor(Math.random() * 3);
    return { a: makeSorted(n), b: makeSorted(m) };
  },
  expected(input) {
    return Array.from(new Set([...input.a, ...input.b])).sort((x, y) => x - y);
  },
  art: {
    // Shows: two sorted lanes merging smoothly into one deduplicated lane at the bottom
    why:
      box(18, 18, 28, 22, 'blue') +
      box(52, 18, 28, 22, 'blue') +
      box(86, 18, 28, 22, 'blue') +
      box(128, 18, 28, 22, 'clay') +
      box(162, 18, 28, 22, 'clay') +
      L('M66 40C66 64 102 64 102 82M158 40C158 64 118 64 118 82') +
      box(34, 82, 152, 24, 'sage') +
      label(110, 98, 'sorted, no duplicates') +
      label(110, 122, 'zip two sorted streams'),
    // Shows: two search-index posting lists feeding a union OR merge
    story:
      box(18, 22, 76, 22, 'blue') +
      box(18, 60, 76, 22, 'clay') +
      label(56, 37, 'doc IDs: A') +
      label(56, 75, 'doc IDs: B') +
      L('M94 33H126M94 71H126M126 33V71M126 52H144') +
      box(144, 38, 60, 28, 'sage') +
      label(174, 56, 'A OR B') +
      label(110, 112, 'search index OR merge'),
    // Shows: an output list with a magnifying dot checking only the very last slot
    guess:
      box(20, 40, 32, 30, 'sage') +
      box(58, 40, 32, 30, 'sage') +
      box(96, 40, 32, 30, 'sage') +
      box(134, 40, 32, 30, 'sand') +
      box(176, 40, 28, 30, 'blue') +
      label(36, 59, '1') +
      label(74, 59, '2') +
      label(112, 59, '4') +
      label(150, 59, '6') +
      label(190, 59, 'x') +
      L('M150 36Q170 18 190 36') +
      dot(150, 36, 'clay') +
      label(110, 104, 'how many slots to check?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, const vector<int>& b) {',
    '    set<int> s(a.begin(), a.end());',
    '    s.insert(b.begin(), b.end());',
    '    return vector<int>(s.begin(), s.end());',
    '  };',
    '  vector<pair<vector<int>, vector<int>>> fixed = {',
    '    {{}, {}},',
    '    {{1, 1, 2}, {}},',
    '    {{}, {3, 3, 5}},',
    '    {{1, 2, 2, 4, 6}, {2, 3, 5, 6}},',
    '    {{-5, -5, 0}, {-5, 0, 2, 2}}',
    '  };',
    '  for (const auto& [a, b] : fixed) {',
    '    if (unionArray(a, b) != ref(a, b)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 20), b(rand() % 20);',
    '    for (int& x : a) x = rand() % 25 - 5;',
    '    for (int& x : b) x = rand() % 25 - 5;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    if (unionArray(a, b) != ref(a, b)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Walking two sorted lists side by side combines them without sorting again.',
    uses: [
      {
        title: 'Either-word searches',
        detail: 'With a sorted list of page numbers for each word, one walk gives the pages that have either word.'
      },
      {
        title: 'Combining sorted logs',
        detail: 'The same walk, keeping repeats, turns two time-ordered logs into one timeline.'
      }
    ]
  },
  story: {
    title: 'Search with OR',
    text: 'A text search index keeps, for each word, a sorted list of the documents that contain it. To answer "cat OR dog" it can walk both lists together, taking the smaller document number each time and listing a document with both words once.'
  },
  guessFirst: {
    question: 'You build the union in order. Before adding a new value, how much of the answer so far must you check to avoid a repeat?',
    choices: [
      'Only the last value',
      'About half of them',
      'All of them'
    ],
    correctIndex: 0,
    explanation: 'You always take the smallest value left, so a new value is never smaller than the last one added. If it is a repeat, it equals that last value.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'ordered-set',
      name: 'Ordered set',
      wasteful: null,
      idea: 'Put every value from both lists into an ordered set, which keeps one copy of each in sorted order. Then copy the set out.',
      hasCallStack: false,
      pseudo: [
        'seen = empty ordered set',
        'for each x in nums1:',
        '  insert x into seen',
        'for each x in nums2:',
        '  insert x into seen',
        'ans = list of all elements in seen',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <set>',
        'using namespace std;',
        '',
        'vector<int> unionArray(const vector<int>& nums1, const vector<int>& nums2) {',
        '    set<int> seen;',
        '    for (int x : nums1) {',
        '        seen.insert(x);',
        '    }',
        '    for (int x : nums2) {',
        '        seen.insert(x);',
        '    }',
        '    return vector<int>(seen.begin(), seen.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two friends each hand you a sorted guest list, and you want every name once, in order. What can do that for you?',
          answer: 'An ordered set: drop every value from both lists into it, then read it out.',
          choices: [
            { text: 'Join the two lists end to end', why: 'Names on both lists appear twice and the order breaks.' },
            { text: 'Drop both lists into an ordered set', why: 'It removes repeats and keeps the order by itself.', right: true },
            { text: 'Keep only names on both lists', why: 'That is the overlap, not everything.' }
          ],
          code: [
            'put all elements of both arrays into an ordered set, then return its items'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'How do both lists get into the set?',
          answer: 'Walk once through `nums1`, then once through `nums2`.',
          choices: [
            { text: 'One walk through each list', why: 'Every value is offered to the set once.', right: true },
            { text: 'Walk the longer list only', why: 'Values found only in the other list would be missed.' },
            { text: 'Walk `nums2` once for every item of `nums1`', why: 'Adding does not need pairs of items.' }
          ],
          code: [
            'for each x in nums1:',
            '  add x to the set',
            'for each x in nums2:',
            '  add x to the set'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens to one item `x`?',
          answer: '`insert x into seen`. If it is already there, nothing changes.',
          choices: [
            { text: 'Add it only if the other list has it too', why: 'The union includes values from either list.' },
            { text: 'Add it to the set', why: 'The set ignores a value it already has.', right: true },
            { text: 'Add it to the end of a plain list', why: 'Repeats would stay in.' }
          ],
          code: [
            'for each x in nums1:',
            '  insert x into seen',
            'for each x in nums2:',
            '  insert x into seen'
          ],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need before the loops and after them?',
          answer: '`seen = empty ordered set` before, and `ans` copied from it at the end.',
          choices: [
            { text: 'A separate set for each list', why: 'The two sets would still have to be combined.' },
            { text: 'A count of the items', why: 'A count does not keep the values.' },
            { text: 'One shared set, then a list copy of it', why: 'One set collects both lists.', right: true }
          ],
          code: [
            'seen = empty ordered set',
            'for each x in nums1:',
            '  insert x into seen',
            'for each x in nums2:',
            '  insert x into seen',
            'ans = list of all elements in seen'
          ],
          added: [0, 5]
        },
        {
          label: '5. The decision (automatic deduplication)',
          question: 'Do you need an `if` check before adding to the set?',
          answer: 'No. An ordered set handles repeats and order on every add.',
          choices: [
            { text: 'Yes, or it will hold repeats', why: 'A set cannot hold the same value twice.' },
            { text: 'No, the set sorts that out', why: 'Adding a value twice has no effect.', right: true },
            { text: 'Yes, or the order will break', why: 'The set keeps itself in order.' }
          ],
          code: [
            'seen = empty ordered set',
            'for each x in nums1:',
            '  insert x into seen',
            'for each x in nums2:',
            '  insert x into seen',
            'ans = list of all elements in seen',
            'return ans'
          ],
          added: [6]
        },
        {
          label: '6. The edges (empty inputs)',
          question: '`nums1` is empty, or both are. What happens?',
          answer: 'That loop runs zero times, and the set holds whatever the other list gave.',
          choices: [
            { text: 'The other list still comes through', why: 'Both empty gives an empty answer.', right: true },
            { text: 'The answer is always empty', why: 'Values in the other list still count.' },
            { text: 'The code fails on the empty list', why: 'A loop over nothing simply does nothing.' }
          ],
          code: [
            'seen = empty ordered set',
            'for each x in nums1:',
            '  insert x into seen',
            'for each x in nums2:',
            '  insert x into seen',
            'ans = list of all elements in seen',
            'return ans'
          ],
          added: [1, 3]
        }
      ],
      generateSteps(input) {
        const a = input.a.map((val, idx) => ({ id: `a-${idx}`, val }));
        const b = input.b.map((val, idx) => ({ id: `b-${idx}`, val }));
        const steps = [];
        const seen = new Set();

        const snapA = () => a.map((it) => ({ ...it }));
        const snapB = () => b.map((it) => ({ ...it }));
        const look = asker(steps, () => ({ items: snapA(), active: [], sorted: [] }));
        const askAdd = (val, extra) => {
          const has = seen.has(val);
          look(
            `The set holds {${[...seen].sort((x, y) => x - y).join(', ')}} and the next value is ${val}. What happens?`,
            [
              pick(`The set gains ${val}`, !has, `${val} is not in it yet.`, `${val} is there already.`),
              pick('The set stays the same', has, 'A set holds one copy of each value.', `${val} is new to the set.`),
              pick(`The set holds ${val} twice`, false, '', 'A set never holds two copies.')
            ],
            `Next value: ${val}.`,
            { vars: { size: seen.size }, ...extra }
          );
        };

        const snapSet = () =>
          Array.from(seen)
            .sort((x, y) => x - y)
            .map((val) => ({ id: `s-${val}`, val }));

        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: [] },
            { label: 'seen', items: [], active: [] }
          ],
          say: 'Start with an empty ordered set `seen`. First insert every value from `nums1`.',
          vars: { n: a.length, m: b.length, size: 0 },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < a.length; i++) {
          const val = a[i].val;
          if (i === 1 || i === 2) {
            askAdd(val, {
              trays: [
                { label: 'nums2', items: snapB(), active: [] },
                { label: 'seen', items: snapSet(), active: [] }
              ],
              active: [i],
              pointers: { i }
            });
          }
          const isNew = !seen.has(val);
          seen.add(val);
          const setItems = snapSet();
          const pos = setItems.findIndex((it) => it.val === val);
          steps.push({
            items: snapA(),
            trays: [
              { label: 'nums2', items: snapB(), active: [] },
              { label: 'seen', items: setItems, active: pos >= 0 ? [pos] : [] }
            ],
            say: isNew
              ? `Insert nums1[${i}] = ${val} into seen.`
              : `nums1[${i}] = ${val} is already in seen, so nothing changes.`,
            vars: { i, x: val, size: seen.size },
            pseudoLine: [1, 2],
            cppLine: [6, 7],
            active: [i],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i + 1 }, (_, k) => k),
            pointers: { i },
            special: {}
          });
        }

        for (let j = 0; j < b.length; j++) {
          const val = b[j].val;
          if (j === 0) {
            askAdd(val, {
              trays: [
                { label: 'nums2', items: snapB(), active: [j] },
                { label: 'seen', items: snapSet(), active: [] }
              ]
            });
          }
          const isNew = !seen.has(val);
          seen.add(val);
          const setItems = snapSet();
          const pos = setItems.findIndex((it) => it.val === val);
          steps.push({
            items: snapA(),
            trays: [
              { label: 'nums2', items: snapB(), active: [j] },
              { label: 'seen', items: setItems, active: pos >= 0 ? [pos] : [] }
            ],
            say: isNew
              ? `Insert nums2[${j}] = ${val} into seen.`
              : `nums2[${j}] = ${val} is already in seen, so nothing changes.`,
            vars: { j, x: val, size: seen.size },
            pseudoLine: [3, 4],
            cppLine: [9, 10],
            active: [],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: a.length }, (_, k) => k),
            special: {}
          });
        }

        const result = Array.from(seen).sort((x, y) => x - y);
        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: [] },
            { label: 'union', items: snapSet(), active: [] }
          ],
          say: `Copy the ordered set into the answer: [${result.join(', ')}].`,
          vars: { size: result.length },
          pseudoLine: [5, 6],
          cppLine: 12,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: a.length }, (_, k) => k),
          special: {},
          result
        });

        return steps;
      }
    },
    {
      id: 'two-pointers',
      name: 'Two pointers',
      wasteful: 'Each add to an ordered set costs about $\\log$ of its size, and it ignores that both lists are already sorted.',
      idea: 'Keep a marker on each list. Take the smaller front value each time, and add it only if it differs from the last value added.',
      hasCallStack: false,
      pseudo: [
        'i = 0, j = 0, ans = []',
        'while i < n and j < m:',
        '  if nums1[i] <= nums2[j]:',
        '    val = nums1[i]; i = i + 1',
        '  else:',
        '    val = nums2[j]; j = j + 1',
        '  if ans is empty or ans.back() != val:',
        '    append val to ans',
        'while i < n:',
        '  if ans is empty or ans.back() != nums1[i]: append nums1[i]',
        '  i = i + 1',
        'while j < m:',
        '  if ans is empty or ans.back() != nums2[j]: append nums2[j]',
        '  j = j + 1',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> unionArray(const vector<int>& nums1, const vector<int>& nums2) {',
        '    int n = static_cast<int>(nums1.size());',
        '    int m = static_cast<int>(nums2.size());',
        '    int i = 0, j = 0;',
        '    vector<int> ans;',
        '    while (i < n && j < m) {',
        '        int val;',
        '        if (nums1[i] <= nums2[j]) {',
        '            val = nums1[i++];',
        '        } else {',
        '            val = nums2[j++];',
        '        }',
        '        if (ans.empty() || ans.back() != val) {',
        '            ans.push_back(val);',
        '        }',
        '    }',
        '    while (i < n) {',
        '        if (ans.empty() || ans.back() != nums1[i]) ans.push_back(nums1[i]);',
        '        ++i;',
        '    }',
        '    while (j < m) {',
        '        if (ans.empty() || ans.back() != nums2[j]) ans.push_back(nums2[j]);',
        '        ++j;',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two sorted queues of numbered tickets. How do you make one sorted list in a single pass?',
          answer: 'Keep taking the smaller front value, and skip it if it matches the last one you added.',
          choices: [
            { text: 'Take from each queue in turn', why: 'Taking in turns can put a big number before a small one.' },
            { text: 'Always take the smaller front one', why: 'The output then only ever goes up.', right: true },
            { text: 'Empty the first queue, then the second', why: 'The result would not be sorted.' }
          ],
          code: [
            'walk both sorted arrays together, taking the smaller front value without repeats'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (main loop)',
          question: 'When can you compare a front value from each list?',
          answer: 'While both still have values: `i < n and j < m`, where $n$ and $m$ are the lengths.',
          choices: [
            { text: 'While either list still has values', why: 'If one list has run out it has no front value to read.' },
            { text: 'For as many turns as the longer list', why: 'The number of turns depends on both lists.' },
            { text: 'While both lists still have values', why: 'A comparison needs two fronts.', right: true }
          ],
          code: [
            'while i < n and j < m:',
            '  pick the smaller of nums1[i] and nums2[j]',
            '  append it if it is not a duplicate'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`nums1[i]` is $2$ and `nums2[j]` is $3$. What happens?',
          answer: 'Take `nums1[i]` and move `i` on. In general take `nums1[i]` if it is not bigger, else take `nums2[j]`.',
          choices: [
            { text: 'Take both and move both', why: 'A value from the list with the $2$ could still come before $3$.' },
            { text: 'Take $2$ and move only `i`', why: 'The $3$ stays in line for a later turn.', right: true },
            { text: 'Take $3$ and move `j`', why: '$2$ is smaller and would then come out of order.' }
          ],
          code: [
            'while i < n and j < m:',
            '  if nums1[i] <= nums2[j]:',
            '    val = nums1[i]; i = i + 1',
            '  else:',
            '    val = nums2[j]; j = j + 1',
            '  append val if not a duplicate'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you set up before the loop?',
          answer: '`i = 0`, `j = 0` and an empty list `ans`.',
          choices: [
            { text: 'Both markers at the end', why: 'Then the values would come out in falling order.' },
            { text: 'Two markers at the start and an empty `ans`', why: 'Sorted lists are read from their smallest values.', right: true },
            { text: 'One marker shared by both lists', why: 'The lists move forward at different speeds.' }
          ],
          code: [
            'i = 0, j = 0, ans = []',
            'while i < n and j < m:',
            '  if nums1[i] <= nums2[j]:',
            '    val = nums1[i]; i = i + 1',
            '  else:',
            '    val = nums2[j]; j = j + 1',
            '  append val if not a duplicate'
          ],
          added: [0]
        },
        {
          label: '5. The decision (deduplicating in $O(1)$)',
          question: 'The next value is $2$ and `ans` already holds $[1, 2]$. How much of `ans` must you check?',
          answer: 'Only the last value, `ans.back()`. The list never goes down, so a repeat can only be there.',
          choices: [
            { text: 'Just the last value', why: 'An equal value can only be at the end.', right: true },
            { text: 'The first value', why: 'The first value is the smallest.' },
            { text: 'Every value in `ans`', why: 'Earlier values are smaller, so this wastes time.' }
          ],
          code: [
            'i = 0, j = 0, ans = []',
            'while i < n and j < m:',
            '  if nums1[i] <= nums2[j]:',
            '    val = nums1[i]; i = i + 1',
            '  else:',
            '    val = nums2[j]; j = j + 1',
            '  if ans is empty or ans.back() != val:',
            '    append val to ans'
          ],
          added: [6, 7]
        },
        {
          label: '6. The edges (leftover tails)',
          question: 'One list runs out while the other still has values. What now?',
          answer: 'Two short loops take the rest, still comparing with `ans.back()` to skip repeats.',
          choices: [
            { text: 'Stop at once', why: 'The remaining values belong in the union.' },
            { text: 'Copy the rest without checking', why: 'The rest can still contain repeats.' },
            { text: 'Take the rest, still skipping repeats', why: 'Nothing is lost and nothing is doubled.', right: true }
          ],
          code: [
            'i = 0, j = 0, ans = []',
            'while i < n and j < m:',
            '  if nums1[i] <= nums2[j]:',
            '    val = nums1[i]; i = i + 1',
            '  else:',
            '    val = nums2[j]; j = j + 1',
            '  if ans is empty or ans.back() != val:',
            '    append val to ans',
            'while i < n:',
            '  if ans is empty or ans.back() != nums1[i]: append nums1[i]',
            '  i = i + 1',
            'while j < m:',
            '  if ans is empty or ans.back() != nums2[j]: append nums2[j]',
            '  j = j + 1',
            'return ans'
          ],
          added: [8, 9, 10, 11, 12, 13, 14]
        }
      ],
      generateSteps(input) {
        const a = input.a.map((val, idx) => ({ id: `a-${idx}`, val }));
        const b = input.b.map((val, idx) => ({ id: `b-${idx}`, val }));
        const n = a.length;
        const m = b.length;
        const ans = [];
        const steps = [];

        const snapA = () => a.map((it) => ({ ...it }));
        const snapB = () => b.map((it) => ({ ...it }));
        const snapAns = () => ans.map((it) => ({ ...it }));

        let i = 0;
        const look = asker(steps, () => ({ items: snapA(), active: [], sorted: [] }));
        let j = 0;

        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: m > 0 ? [0] : [] },
            { label: 'ans', items: [], active: [] }
          ],
          say: 'Start a marker on each list, `i = 0` and `j = 0`, with an empty `ans`.',
          vars: { i, j },
          pseudoLine: 0,
          cppLine: [6, 7],
          active: n > 0 ? [0] : [],
          compare: [],
          swapping: [],
          sorted: [],
          pointers: n > 0 ? { i: 0 } : {},
          special: {}
        });

        while (i < n && j < m) {
          const fromA = a[i].val <= b[j].val;
          const curI = i;
          const curJ = j;
          const val = fromA ? a[i].val : b[j].val;
          const tail = ans.length ? ans[ans.length - 1].val : null;
          look(
            `The front values are ${a[i].val} and ${b[j].val}, and ans ${tail === null ? 'is empty' : 'ends in ' + tail}. What does this turn add?`,
            [
              pick(`Just ${val}`, val !== tail, 'The smaller front value goes in, one copy only.', `ans already ends in ${val}.`),
              pick('Nothing, it is a repeat', val === tail, `The smaller front value is ${val}, which is already at the end of ans.`, `${val} is not in ans yet.`),
              pick(`Both ${a[i].val} and ${b[j].val}`, false, '', 'One turn takes only one front value, or a smaller one could be passed over.')
            ],
            'Compare the two fronts.',
            {
              trays: [
                { label: 'nums2', items: snapB(), active: [j] },
                { label: 'ans', items: snapAns(), active: [] }
              ],
              vars: { i, j },
              active: [i],
              sorted: Array.from({ length: i }, (_, k) => k),
              pointers: { i }
            }
          );
          if (fromA) i++;
          else j++;

          const added = ans.length === 0 || ans[ans.length - 1].val !== val;
          if (added) {
            ans.push({ id: `u-${ans.length}`, val });
          }

          steps.push({
            items: snapA(),
            trays: [
              { label: 'nums2', items: snapB(), active: [curJ] },
              { label: 'ans', items: snapAns(), active: added ? [ans.length - 1] : [] }
            ],
            say: fromA
              ? (added
                  ? `${val} from nums1 is not bigger than ${b[curJ].val}. Add ${val} and move i.`
                  : `${val} from nums1 is taken, but ans already ends in ${val}. Just move i.`)
              : (added
                  ? `${val} from nums2 is smaller than ${a[curI].val}. Add ${val} and move j.`
                  : `${val} from nums2 is taken, but ans already ends in ${val}. Just move j.`),
            vars: { i, j, val },
            pseudoLine: added ? [fromA ? 3 : 5, 7] : [fromA ? 3 : 5, 6],
            cppLine: added ? [fromA ? 11 : 13, 16] : [fromA ? 11 : 13, 15],
            active: [curI],
            compare: [curI],
            swapping: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            pointers: { i: curI },
            special: {}
          });
        }

        while (i < n) {
          const curI = i;
          const val = a[i].val;
          i++;
          const added = ans.length === 0 || ans[ans.length - 1].val !== val;
          if (added) ans.push({ id: `u-${ans.length}`, val });
          steps.push({
            items: snapA(),
            trays: [
              { label: 'nums2', items: snapB(), active: [] },
              { label: 'ans', items: snapAns(), active: added ? [ans.length - 1] : [] }
            ],
            say: added
              ? `Only nums1 is left. Add ${val} to ans.`
              : `The leftover ${val} is already at the end of ans. Skip it.`,
            vars: { i, j },
            pseudoLine: [8, 9, 10],
            cppLine: [19, 20, 21],
            active: [curI],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: i }, (_, k) => k),
            pointers: { i: curI },
            special: {}
          });
        }

        while (j < m) {
          const curJ = j;
          const val = b[j].val;
          j++;
          const added = ans.length === 0 || ans[ans.length - 1].val !== val;
          if (added) ans.push({ id: `u-${ans.length}`, val });
          steps.push({
            items: snapA(),
            trays: [
              { label: 'nums2', items: snapB(), active: [curJ] },
              { label: 'ans', items: snapAns(), active: added ? [ans.length - 1] : [] }
            ],
            say: added
              ? `Only nums2 is left. Add ${val} to ans.`
              : `The leftover ${val} is already at the end of ans. Skip it.`,
            vars: { i, j },
            pseudoLine: [11, 12, 13],
            cppLine: [23, 24, 25],
            active: [],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: n }, (_, k) => k),
            special: {}
          });
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: [] },
            { label: 'ans', items: snapAns(), active: [] }
          ],
          say: `Done! The sorted union is [${result.join(', ')}].`,
          vars: { i, j, len: result.length },
          pseudoLine: 14,
          cppLine: 27,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Reading `ans.back()` before checking `ans.empty()`, which is not allowed on an empty list.',
    'Forgetting the repeat check in the two loops for the leftovers.',
    'Writing branches where no marker moves when the values are equal, so the loop never ends.'
  ],
  quiz: [
    {
      q: 'What is the union of `[1, 1, 2]` and `[2, 2, 3]`?',
      choices: [
        {
          text: '`[1, 2, 3]`',
          why: 'Every value that appears anywhere is listed once.',
          right: true
        },
        {
          text: '`[2]`',
          why: 'That is only what the lists share.'
        },
        {
          text: '`[1, 1, 2, 2, 3]`',
          why: 'The union keeps one copy of each value.'
        }
      ]
    },
    {
      q: 'The first list is empty and the second is `[4, 4, 6]`. What comes out?',
      choices: [
        {
          text: '`[]`',
          why: 'Values from either list count.'
        },
        {
          text: '`[4, 6]`',
          why: 'The leftover loop adds them and skips the second $4$.',
          right: true
        },
        {
          text: '`[4, 4, 6]`',
          why: 'The repeat check applies to leftovers too.'
        }
      ]
    },
    {
      q: 'You leave out the two leftover loops. What happens on `[1, 2]` and `[5, 6]`?',
      choices: [
        {
          text: 'You get `[1, 2, 5, 6]` anyway',
          why: 'The main loop ends as soon as the first list is used up.'
        },
        {
          text: 'You get `[5, 6]`',
          why: 'The smaller values are taken first.'
        },
        {
          text: 'You get `[1, 2]`',
          why: 'The main loop stops once one list runs out, so $5$ and $6$ are never taken.',
          right: true
        }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: '$n$ and $m$ are the two lengths. Each turn of the two-marker way moves one marker on. The ordered-set way takes $O((n + m) \\log(n + m))$.',
    space: '$O(1)$ extra',
    spaceExplain: 'Apart from the answer itself, the two-marker way keeps only a few variables. The ordered-set way needs $O(n + m)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/union-of-two-sorted-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/union-of-two-sorted-arrays'
  }
};
