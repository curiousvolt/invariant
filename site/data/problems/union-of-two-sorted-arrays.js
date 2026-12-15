import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'union-of-two-sorted-arrays',
  topic: 'arrays',
  title: 'Union of two sorted arrays',
  summary: 'Combine two sorted arrays into one sorted list containing every distinct value that appears in either array.',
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
      travel('M66 40C66 64 102 64 102 82', 'blue', '3.0s') +
      travel('M158 40C158 64 118 64 118 82', 'clay', '3.4s') +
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
      travel('M94 33H126V52H144', 'sage', '2.8s') +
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
    hook: 'Merging two sorted lists without duplicates is the exact engine behind database joins, search-engine OR queries, and external merge steps.',
    uses: [
      {
        title: 'Search engine OR queries',
        detail: 'Each word stores a sorted list of document IDs; finding documents with word A OR word B walks both lists once in lockstep.'
      },
      {
        title: 'Combining sorted log files',
        detail: 'When two servers emit timestamped events in order, a two-pointer merge produces one clean timeline without re-sorting.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Inverted indexes in full-text search engines store sorted lists of document IDs for every word. Answering an OR query like "cat OR dog" uses this exact two-pointer union walk: both lists are scanned once from left to right, advancing whichever pointer sits on the smaller document ID and deduplicating documents that contain both words.'
  },
  guessFirst: {
    question: 'When building the sorted union with two pointers, how many elements already inside `ans` do you need to check before appending a new value `x` to guarantee no duplicates?',
    choices: [
      'Only the very last element `ans.back()` (just $1$ comparison)',
      'A binary search over all of `ans` ($O(\\log k)$ comparisons)',
      'Every element already in `ans` ($O(k)$ comparisons)'
    ],
    correctIndex: 0,
    explanation: 'Because we always pick the smallest remaining element from two sorted arrays, the candidate `x` can never be smaller than `ans.back()`. Therefore, if `x` already appeared in `ans`, it can only be equal to `ans.back()`.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'ordered-set',
      name: 'Ordered set',
      wasteful: null,
      idea: 'Insert every element from `nums1` and `nums2` into an ordered set, which automatically removes duplicates and keeps everything sorted, then copy the set into an output array.',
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
          question: 'What data structure removes duplicates and keeps items sorted for us automatically?',
          answer: 'An ordered set — drop every value from both arrays into it, then read the set out in order.',
          code: [
            'put all elements of both arrays into an ordered set, then return its items'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two loops)',
          question: 'How do we feed both input arrays into the set?',
          answer: 'Walk once through `nums1`, then walk once through `nums2`.',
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
          question: 'What operation runs on each item `x`?',
          answer: 'Call `insert x into seen`; if `x` is already present, the set ignores the duplicate.',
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
          question: 'What container holds the unique sorted values as we scan?',
          answer: 'Create `seen = empty ordered set` before the loops, and collect `ans` at the end.',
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
          question: 'Do we need an `if` check before inserting into `seen`?',
          answer: 'No — the ordered set handles both uniqueness and sorting internally on every insertion.',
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
          question: 'What if `nums1` or `nums2` (or both) are empty?',
          answer: 'The empty loop simply runs zero times, and returning the set contents produces the right list (or an empty list).',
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
              : `nums1[${i}] = ${val} is already in seen — duplicate ignored.`,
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
              : `nums2[${j}] = ${val} is already in seen — duplicate ignored.`,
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
      wasteful: 'Inserting into an ordered set pays $O(\\log(n + m))$ per item and ignores that both input arrays are already sorted.',
      idea: 'Walk pointer `i` on `nums1` and pointer `j` on `nums2`. At each step take the smaller front value and append it to `ans` only if `ans` is empty or its last value differs.',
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
          question: 'Since both arrays are already sorted, how can we build the union in one sweep?',
          answer: 'Always take the smaller front value from the two arrays, skipping it if it matches the last value we appended.',
          code: [
            'walk both sorted arrays together, taking the smaller front value without repeats'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (main loop)',
          question: 'When can we compare a front element from `nums1` with a front element from `nums2`?',
          answer: 'While both arrays still have unvisited elements (`i < n and j < m`).',
          code: [
            'while i < n and j < m:',
            '  pick the smaller of nums1[i] and nums2[j]',
            '  append it if it is not a duplicate'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which pointer advances after we compare `nums1[i]` and `nums2[j]`?',
          answer: 'If `nums1[i] <= nums2[j]`, take `nums1[i]` and advance `i`; otherwise take `nums2[j]` and advance `j`.',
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
          question: 'What pointers and output list do we initialize before the loop?',
          answer: 'Start `i = 0`, `j = 0`, and an empty list `ans = []`.',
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
          question: 'How do we check if `val` is already in `ans` without scanning all of `ans`?',
          answer: 'Because `ans` is built in non-decreasing order, `val` can only match `ans.back()`. Append only if `ans` is empty or `ans.back() != val`.',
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
          question: 'What happens when one array finishes before the other?',
          answer: 'Run two small cleanup loops to drain any remaining elements from `nums1` or `nums2`, still checking `ans.back()` to skip duplicates.',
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
        let j = 0;

        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: m > 0 ? [0] : [] },
            { label: 'ans', items: [], active: [] }
          ],
          say: 'Start pointers `i = 0` on `nums1` and `j = 0` on `nums2`, with an empty `ans`.',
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
                  ? `nums1[${curI}] (${val}) <= nums2[${curJ}] (${b[curJ].val}). Append ${val} and advance i.`
                  : `nums1[${curI}] (${val}) <= nums2[${curJ}] (${b[curJ].val}), but ${val} equals ans.back(). Skip and advance i.`)
              : (added
                  ? `nums2[${curJ}] (${val}) < nums1[${curI}] (${a[curI].val}). Append ${val} and advance j.`
                  : `nums2[${curJ}] (${val}) < nums1[${curI}] (${a[curI].val}), but ${val} equals ans.back(). Skip and advance j.`),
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
              ? `Drain leftover nums1[${curI}] = ${val} into ans.`
              : `Leftover nums1[${curI}] = ${val} matches ans.back(). Skip.`,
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
              ? `Drain leftover nums2[${curJ}] = ${val} into ans.`
              : `Leftover nums2[${curJ}] = ${val} matches ans.back(). Skip.`,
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
    'Calling `ans.back()` before checking `ans.empty()`, which crashes on the very first insertion.',
    'Forgetting the duplicate check inside the two leftover-tail `while` loops, letting repeated tail values slip into `ans`.',
    'Advancing both `i` and `j` when `nums1[i] == nums2[j]` is fine, but advancing only one works too — just make sure both branches advance at least one pointer to avoid an infinite loop.'
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each step of the two-pointer scan advances either `i` or `j` by $1$, visiting every element of both arrays once.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the output array itself, only two index pointers `i` and `j` are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/union-of-two-sorted-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/union-of-two-sorted-arrays'
  }
};
