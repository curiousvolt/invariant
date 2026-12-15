import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'intersection-of-two-sorted-arrays',
  topic: 'arrays',
  title: 'Intersection of two sorted arrays',
  summary: 'Find all elements shared by two sorted arrays, matching duplicates one-to-one in sorted order.',
  defaultInput: { a: [1, 2, 2, 3, 5], b: [2, 2, 3, 4, 5] },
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
    const m = 4 + Math.floor(Math.random() * 2);
    return { a: makeSorted(n), b: makeSorted(m) };
  },
  expected(input) {
    const { a, b } = input;
    const out = [];
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] < b[j]) i++;
      else if (b[j] < a[i]) j++;
      else {
        out.push(a[i]);
        i++;
        j++;
      }
    }
    return out;
  },
  art: {
    // Shows: two sorted rows with matching pairs linked vertically into a sage intersection row
    why:
      box(18, 16, 26, 22) +
      box(50, 16, 26, 22, 'sage') +
      box(82, 16, 26, 22, 'sage') +
      box(114, 16, 26, 22) +
      box(146, 16, 26, 22, 'sage') +
      box(50, 56, 26, 22, 'sage') +
      box(82, 56, 26, 22, 'sage') +
      box(114, 56, 26, 22) +
      box(146, 56, 26, 22, 'sage') +
      box(178, 56, 26, 22) +
      L('M63 38V56M95 38V56M159 38V56', 'stroke-dasharray="3 3"') +
      dot(63, 47, 'sage', 3.5) +
      dot(95, 47, 'sage', 3.5) +
      dot(159, 47, 'sage', 3.5) +
      travel('M63 38V56', 'sage', '2.6s') +
      label(110, 108, 'pair matching values 1-to-1'),
    // Shows: two search posting lists intersecting into an AND result
    story:
      box(16, 22, 74, 22, 'blue') +
      box(16, 60, 74, 22, 'clay') +
      label(53, 37, 'term A docs') +
      label(53, 75, 'term B docs') +
      L('M90 33H124M90 71H124M124 33V71M124 52H142') +
      box(142, 38, 62, 28, 'sage') +
      label(173, 56, 'A AND B') +
      travel('M90 71H124V52H142', 'clay', '2.8s') +
      label(110, 112, 'search index AND merge'),
    // Shows: two pointers i and j pointing at unequal values (2 vs 5) with a question on which pointer moves
    guess:
      box(22, 22, 30, 26, 'blue') +
      box(58, 22, 30, 26) +
      box(94, 22, 30, 26) +
      label(37, 39, '2') +
      label(73, 39, '5') +
      label(109, 39, '9') +
      box(22, 66, 30, 26, 'clay') +
      box(58, 66, 30, 26) +
      box(94, 66, 30, 26) +
      label(37, 83, '5') +
      label(73, 83, '7') +
      label(109, 83, '9') +
      box(142, 36, 62, 38, 'sand') +
      label(173, 59, 'move ?') +
      L('M52 35H142M52 79H142', 'stroke-dasharray="3 3"') +
      label(110, 118, '2 < 5: which pointer advances?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, const vector<int>& b) {',
    '    vector<int> out;',
    '    size_t i = 0, j = 0;',
    '    while (i < a.size() && j < b.size()) {',
    '      if (a[i] < b[j]) ++i;',
    '      else if (b[j] < a[i]) ++j;',
    '      else { out.push_back(a[i]); ++i; ++j; }',
    '    }',
    '    return out;',
    '  };',
    '  vector<pair<vector<int>, vector<int>>> fixed = {',
    '    {{}, {}},',
    '    {{1, 2, 3}, {}},',
    '    {{1, 2, 2, 3, 5}, {2, 2, 3, 4, 5}},',
    '    {{1, 2, 3}, {4, 5, 6}},',
    '    {{2, 2, 2}, {2, 2}}',
    '  };',
    '  for (const auto& [a, b] : fixed) {',
    '    if (intersectionArray(a, b) != ref(a, b)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 20), b(rand() % 20);',
    '    for (int& x : a) x = rand() % 18;',
    '    for (int& x : b) x = rand() % 18;',
    '    sort(a.begin(), a.end());',
    '    sort(b.begin(), b.end());',
    '    if (intersectionArray(a, b) != ref(a, b)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Walking two sorted lists in lockstep lets you find shared items in linear time without building a hash table.',
    uses: [
      {
        title: 'Multi-word search queries (AND)',
        detail: 'To find pages containing both "solar" and "eclipse", a search engine intersects two sorted lists of document IDs using two pointers.'
      },
      {
        title: 'Database sort-merge joins',
        detail: 'When two tables are already sorted on a join key, matching rows are paired in a single linear sweep.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Whenever you type a two-word search query, the engine looks up a sorted list of document IDs for each word and runs a sorted intersection. Because both lists are ordered, whichever pointer sits on the smaller ID can never match anything left in the other list — so it safely steps forward, skipping non-matching documents in one pass.'
  },
  guessFirst: {
    question: 'In the two-pointer scan, suppose `nums1[i] = 2` and `nums2[j] = 5`. Why is it safe to advance `i` and never look at `nums1[i]` again?',
    choices: [
      'Everything left in `nums2` is $\\ge 5$, so `2` can never match any later element in `nums2`',
      'Because `nums1` is always shorter than `nums2`',
      'We only advance `i` temporarily and come back to `2` later'
    ],
    correctIndex: 0,
    explanation: 'Since `nums2` is sorted in non-decreasing order, every element from index `j` onward is at least `5`. The value `2` is strictly smaller than all of them, so it can safely be discarded.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-visited',
      name: 'Nested scan + visited',
      wasteful: null,
      idea: 'For each item in `nums1`, scan `nums2` for an unused matching item. Mark matched slots in a `visited` array so each element of `nums2` is paired at most once.',
      hasCallStack: false,
      pseudo: [
        'visited = array of m false values',
        'ans = []',
        'for i from 0 to n - 1:',
        '  for j from 0 to m - 1:',
        '    if nums1[i] == nums2[j] and not visited[j]:',
        '      append nums1[i] to ans',
        '      visited[j] = true',
        '      break',
        '    if nums2[j] > nums1[i]:',
        '      break',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> intersectionArray(const vector<int>& nums1, const vector<int>& nums2) {',
        '    int n = static_cast<int>(nums1.size());',
        '    int m = static_cast<int>(nums2.size());',
        '    vector<bool> visited(m, false);',
        '    vector<int> ans;',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = 0; j < m; ++j) {',
        '            if (nums1[i] == nums2[j] && !visited[j]) {',
        '                ans.push_back(nums1[i]);',
        '                visited[j] = true;',
        '                break;',
        '            }',
        '            if (nums2[j] > nums1[i]) {',
        '                break;',
        '            }',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we match elements of `nums1` with `nums2` without reusing the same slot of `nums2` twice?',
          answer: 'For each item in `nums1`, look for an unused equal item in `nums2` and mark that slot as used.',
          code: [
            'for each item in nums1, match it with one unused equal item in nums2'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'What two loops drive the search?',
          answer: 'An outer loop over `i` in `nums1` and an inner loop over `j` in `nums2`.',
          code: [
            'for i from 0 to n - 1:',
            '  for j from 0 to m - 1:',
            '    check if nums1[i] matches an unused nums2[j]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `nums1[i]` matches an unused `nums2[j]`, what three things happen?',
          answer: 'Append `nums1[i]` to `ans`, mark `visited[j] = true`, and `break` to move on to the next `i`.',
          code: [
            'for i from 0 to n - 1:',
            '  for j from 0 to m - 1:',
            '    if nums1[i] == nums2[j] and not visited[j]:',
            '      append nums1[i] to ans',
            '      visited[j] = true',
            '      break'
          ],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What arrays do we create before the loops begin?',
          answer: 'Create `visited` of length $m$ filled with `false`, and an empty list `ans = []`.',
          code: [
            'visited = array of m false values',
            'ans = []',
            'for i from 0 to n - 1:',
            '  for j from 0 to m - 1:',
            '    if nums1[i] == nums2[j] and not visited[j]:',
            '      append nums1[i] to ans',
            '      visited[j] = true',
            '      break'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (early exit)',
          question: 'Because `nums2` is sorted, when can the inner loop stop early even without a match?',
          answer: 'The moment `nums2[j] > nums1[i]`, every later element in `nums2` is even larger, so `break` immediately.',
          code: [
            'visited = array of m false values',
            'ans = []',
            'for i from 0 to n - 1:',
            '  for j from 0 to m - 1:',
            '    if nums1[i] == nums2[j] and not visited[j]:',
            '      append nums1[i] to ans',
            '      visited[j] = true',
            '      break',
            '    if nums2[j] > nums1[i]:',
            '      break'
          ],
          added: [8, 9]
        },
        {
          label: '6. The edges (empty or disjoint)',
          question: 'What happens if either array is empty or they share no elements?',
          answer: 'Nothing is appended to `ans`, so returning `ans` at the end cleanly gives `[]`.',
          code: [
            'visited = array of m false values',
            'ans = []',
            'for i from 0 to n - 1:',
            '  for j from 0 to m - 1:',
            '    if nums1[i] == nums2[j] and not visited[j]:',
            '      append nums1[i] to ans',
            '      visited[j] = true',
            '      break',
            '    if nums2[j] > nums1[i]:',
            '      break',
            'return ans'
          ],
          added: [10]
        }
      ],
      generateSteps(input) {
        const a = input.a.map((val, idx) => ({ id: `a-${idx}`, val }));
        const b = input.b.map((val, idx) => ({ id: `b-${idx}`, val }));
        const n = a.length;
        const m = b.length;
        const visited = new Array(m).fill(false);
        const ans = [];
        const steps = [];

        const snapA = () => a.map((it) => ({ ...it }));
        const snapB = () =>
          b.map((it, idx) => ({
            id: it.id,
            val: visited[idx] ? `${it.val}*` : it.val
          }));
        const snapAns = () => ans.map((it) => ({ ...it }));

        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: [] },
            { label: 'ans', items: [], active: [] }
          ],
          say: 'Initialize `visited` to all false (* marks a used slot in `nums2`) and `ans = []`.',
          vars: { n, m },
          pseudoLine: [0, 1],
          cppLine: [6, 7],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          for (let j = 0; j < m; j++) {
            if (a[i].val === b[j].val && !visited[j]) {
              visited[j] = true;
              ans.push({ id: `x-${ans.length}`, val: a[i].val });
              steps.push({
                items: snapA(),
                trays: [
                  { label: 'nums2', items: snapB(), active: [j] },
                  { label: 'ans', items: snapAns(), active: [ans.length - 1] }
                ],
                say: `nums1[${i}] (${a[i].val}) matches unused nums2[${j}]. Append ${a[i].val}, mark used, and break.`,
                vars: { i, j, match: a[i].val },
                pseudoLine: [4, 5, 6, 7],
                cppLine: [10, 11, 12, 13],
                active: [i],
                compare: [i],
                swapping: [],
                sorted: [],
                found: [i],
                pointers: { i },
                special: {}
              });
              break;
            }
            if (b[j].val > a[i].val) {
              steps.push({
                items: snapA(),
                trays: [
                  { label: 'nums2', items: snapB(), active: [j] },
                  { label: 'ans', items: snapAns(), active: [] }
                ],
                say: `nums2[${j}] (${b[j].val}) > nums1[${i}] (${a[i].val}). Stop early for i = ${i}.`,
                vars: { i, j },
                pseudoLine: [8, 9],
                cppLine: [15, 16],
                active: [i],
                compare: [i],
                swapping: [],
                sorted: [],
                pointers: { i },
                special: {}
              });
              break;
            }
          }
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: [] },
            { label: 'ans', items: snapAns(), active: [] }
          ],
          say: `Done! Intersection is [${result.join(', ')}].`,
          vars: { len: result.length },
          pseudoLine: 10,
          cppLine: 20,
          active: [],
          compare: [],
          swapping: [],
          sorted: Array.from({ length: n }, (_, k) => k),
          special: {},
          result
        });

        return steps;
      }
    },
    {
      id: 'two-pointers',
      name: 'Two pointers',
      wasteful: 'Scanning `nums2` from the start for every element of `nums1` re-checks smaller values that can never match again and needs an extra `visited` array.',
      idea: 'Keep pointer `i` on `nums1` and `j` on `nums2`. Advance whichever pointer sits on the smaller value; when they match, append the value and advance both.',
      hasCallStack: false,
      pseudo: [
        'i = 0, j = 0, ans = []',
        'while i < n and j < m:',
        '  if nums1[i] < nums2[j]:',
        '    i = i + 1',
        '  else if nums2[j] < nums1[i]:',
        '    j = j + 1',
        '  else:',
        '    append nums1[i] to ans',
        '    i = i + 1',
        '    j = j + 1',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> intersectionArray(const vector<int>& nums1, const vector<int>& nums2) {',
        '    int n = static_cast<int>(nums1.size());',
        '    int m = static_cast<int>(nums2.size());',
        '    int i = 0, j = 0;',
        '    vector<int> ans;',
        '    while (i < n && j < m) {',
        '        if (nums1[i] < nums2[j]) {',
        '            ++i;',
        '        } else if (nums2[j] < nums1[i]) {',
        '            ++j;',
        '        } else {',
        '            ans.push_back(nums1[i]);',
        '            ++i;',
        '            ++j;',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can two pointers find all shared elements in a single sweep?',
          answer: 'Compare the front elements of both arrays: move the smaller one forward, or record a match and move both.',
          code: [
            'walk both sorted arrays together: advance the smaller, or record a match and advance both'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (while loop)',
          question: 'When can no more matches possibly exist?',
          answer: 'As soon as either array runs out, so loop `while i < n and j < m`.',
          code: [
            'while i < n and j < m:',
            '  compare nums1[i] and nums2[j]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the three possible comparison outcomes between `nums1[i]` and `nums2[j]`?',
          answer: '`nums1[i]` is smaller, `nums2[j]` is smaller, or they are equal.',
          code: [
            'while i < n and j < m:',
            '  if nums1[i] < nums2[j]: move i forward',
            '  else if nums2[j] < nums1[i]: move j forward',
            '  else: record match and move both'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do we initialize before the loop?',
          answer: 'Set `i = 0`, `j = 0`, and `ans = []`.',
          code: [
            'i = 0, j = 0, ans = []',
            'while i < n and j < m:',
            '  if nums1[i] < nums2[j]: move i forward',
            '  else if nums2[j] < nums1[i]: move j forward',
            '  else: record match and move both'
          ],
          added: [0]
        },
        {
          label: '5. The decision (one-to-one matching)',
          question: 'Why do we advance BOTH `i` and `j` on a match?',
          answer: 'Advancing both consumes that exact pair once, so duplicates are matched one-to-one without needing a `visited` array.',
          code: [
            'i = 0, j = 0, ans = []',
            'while i < n and j < m:',
            '  if nums1[i] < nums2[j]:',
            '    i = i + 1',
            '  else if nums2[j] < nums1[i]:',
            '    j = j + 1',
            '  else:',
            '    append nums1[i] to ans',
            '    i = i + 1',
            '    j = j + 1'
          ],
          added: [2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (leftover tails)',
          question: 'Unlike union, why do we NOT need cleanup loops after `while i < n and j < m`?',
          answer: 'Any leftover elements in one array have nothing left to pair with in the exhausted array, so return `ans` immediately.',
          code: [
            'i = 0, j = 0, ans = []',
            'while i < n and j < m:',
            '  if nums1[i] < nums2[j]:',
            '    i = i + 1',
            '  else if nums2[j] < nums1[i]:',
            '    j = j + 1',
            '  else:',
            '    append nums1[i] to ans',
            '    i = i + 1',
            '    j = j + 1',
            'return ans'
          ],
          added: [10]
        }
      ],
      generateSteps(input) {
        const a = input.a.map((val, idx) => ({ id: `a-${idx}`, val }));
        const b = input.b.map((val, idx) => ({ id: `b-${idx}`, val }));
        const n = a.length;
        const m = b.length;
        const ans = [];
        const matchedA = [];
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
          say: 'Place `i = 0` at the start of `nums1` and `j = 0` at the start of `nums2`.',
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
          const curI = i;
          const curJ = j;
          if (a[i].val < b[j].val) {
            i++;
            steps.push({
              items: snapA(),
              trays: [
                { label: 'nums2', items: snapB(), active: [curJ] },
                { label: 'ans', items: snapAns(), active: [] }
              ],
              say: `nums1[${curI}] (${a[curI].val}) < nums2[${curJ}] (${b[curJ].val}). Advance i to ${i}.`,
              vars: { i, j },
              pseudoLine: [2, 3],
              cppLine: [9, 10],
              active: [curI],
              compare: [curI],
              swapping: [],
              sorted: [...matchedA],
              pointers: { i: curI },
              special: {}
            });
          } else if (b[j].val < a[i].val) {
            j++;
            steps.push({
              items: snapA(),
              trays: [
                { label: 'nums2', items: snapB(), active: [curJ] },
                { label: 'ans', items: snapAns(), active: [] }
              ],
              say: `nums2[${curJ}] (${b[curJ].val}) < nums1[${curI}] (${a[curI].val}). Advance j to ${j}.`,
              vars: { i, j },
              pseudoLine: [4, 5],
              cppLine: [11, 12],
              active: [curI],
              compare: [curI],
              swapping: [],
              sorted: [...matchedA],
              pointers: { i: curI },
              special: {}
            });
          } else {
            const val = a[i].val;
            ans.push({ id: `x-${ans.length}`, val });
            matchedA.push(curI);
            i++;
            j++;
            steps.push({
              items: snapA(),
              trays: [
                { label: 'nums2', items: snapB(), active: [curJ] },
                { label: 'ans', items: snapAns(), active: [ans.length - 1] }
              ],
              say: `Match! nums1[${curI}] == nums2[${curJ}] == ${val}. Append ${val} and advance both i and j.`,
              vars: { i, j, match: val },
              pseudoLine: [6, 7, 8, 9],
              cppLine: [13, 14, 15, 16],
              active: [curI],
              compare: [curI],
              swapping: [],
              sorted: [...matchedA],
              found: [curI],
              pointers: { i: curI },
              special: {}
            });
          }
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: snapA(),
          trays: [
            { label: 'nums2', items: snapB(), active: [] },
            { label: 'ans', items: snapAns(), active: [] }
          ],
          say: `One array finished, so no more matches exist. Intersection: [${result.join(', ')}].`,
          vars: { i, j, len: result.length },
          pseudoLine: 10,
          cppLine: 19,
          active: [],
          compare: [],
          swapping: [],
          sorted: [...matchedA],
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Advancing only `i` (and forgetting `j`) on a match, which pairs the same element of `nums2` with multiple copies in `nums1`.',
    'Adding cleanup loops after the `while` loop — leftover elements in one array cannot belong to the intersection.',
    'Forgetting the `visited` flag in the brute-force approach, which double-counts a single copy in `nums2`.'
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Every iteration advances at least one pointer (`i`, `j`, or both), so each element is inspected at most once.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the output array, only two index variables `i` and `j` are used.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/intersection-of-two-sorted-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/intersection-of-two-arrays'
  }
};
