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
  slug: 'intersection-of-two-sorted-arrays',
  topic: 'arrays',
  title: 'Intersection of two sorted arrays',
  summary: 'Given two sorted lists, list the values they share. A value shared twice is listed twice.',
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
      L('M124 35H134V46H142M124 79H134V64H142', 'stroke-dasharray="3 3"') +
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
    hook: 'Walking two sorted lists side by side finds what they share without building a lookup table.',
    uses: [
      {
        title: 'Both-word searches',
        detail: 'With a sorted list of page numbers for each word, one walk gives the pages that have both.'
      },
      {
        title: 'Matching database rows',
        detail: 'A sort-merge join pairs rows from two tables that are sorted on the same column.'
      }
    ]
  },
  story: {
    title: 'Search with AND',
    text: 'A text search index keeps, for each word, a sorted list of the documents that contain it. To answer a search for both words it can walk the two lists together. The smaller document number cannot appear later in the other list, so its marker moves on.'
  },
  guessFirst: {
    question: 'Both lists are sorted. Your marker in the first is on a $2$ and your marker in the second is on a $5$. What can you safely do?',
    choices: [
      'Move past the $2$ for good',
      'Move past the $5$ for good',
      'Keep both and look further ahead'
    ],
    correctIndex: 0,
    explanation: 'Everything from here on in the second list is at least $5$, so the $2$ can never find a partner. The $5$ might still match a later value in the first list.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute-visited',
      name: 'Nested scan + visited',
      wasteful: null,
      idea: 'For each value in `nums1`, search `nums2` for an equal value that has not been used yet, and mark it as used.',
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
          question: 'You and a friend each hold cards, and you pair up equal ones. How do you stop one card being paired twice?',
          answer: 'For each item in `nums1`, find an unused equal item in `nums2` and mark it as used.',
          choices: [
            { text: 'Pair each card with an unused equal one', why: 'A marked card cannot be taken again.', right: true },
            { text: 'Count any card you can see in both hands', why: 'One card could then be matched again and again.' },
            { text: 'Pair cards that sit at the same position', why: 'Equal values are often at different positions.' }
          ],
          code: [
            'for each item in nums1, match it with one unused equal item in nums2'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'Which loops do the searching?',
          answer: 'An outer loop over $i$ in `nums1`, and inside it a loop over $j$ in `nums2`.',
          choices: [
            { text: 'Two separate loops, one per list', why: 'Each item of the first list needs its own search.' },
            { text: 'One loop over both lists at once', why: 'That only compares items at the same position.' },
            { text: 'A search of `nums2` for each item of `nums1`', why: 'That is one loop inside another.', right: true }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  for j from 0 to m - 1:',
            '    check if nums1[i] matches an unused nums2[j]'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`nums1[i]` equals an unused `nums2[j]`. What three things happen?',
          answer: 'Add the value to `ans`, set `visited[j] = true`, and `break` to move to the next $i$.',
          choices: [
            { text: 'Record it and keep searching `nums2`', why: 'The same item could then pair twice.' },
            { text: 'Record it without marking the slot', why: 'The next equal item would take the same partner.' },
            { text: 'Record it, mark slot $j$, stop searching', why: 'One item of `nums1` makes at most one pair.', right: true }
          ],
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
          question: 'What do you create before the loops?',
          answer: '`visited`, with $m$ entries all `false` where $m$ is the length of `nums2`, and an empty list `ans`.',
          choices: [
            { text: 'One `visited` flag per item of `nums1`', why: 'The flags must show which slots of `nums2` are used.' },
            { text: 'A single flag for the whole list', why: 'You need to know which slot was used.' },
            { text: 'A flag per slot of `nums2`, and `ans`', why: 'Both are needed by the loops.', right: true }
          ],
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
          question: 'You want a $3$ and you reach a $5$ in `nums2`. What can you conclude?',
          answer: 'Every later value is at least as big, so stop with `break`.',
          choices: [
            { text: 'Stop this search', why: 'The list is sorted, so no $3$ can follow.', right: true },
            { text: 'Keep going to the end', why: 'Values only go up, so this finds nothing.' },
            { text: 'Stop the whole program', why: 'Later values of `nums1` may still match.' }
          ],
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
          question: 'One list is empty, or they share nothing. What comes out?',
          answer: 'Nothing is added, so `ans` is returned empty.',
          choices: [
            { text: 'The shorter list', why: 'Its values are not shared.' },
            { text: 'A list holding $-1$', why: 'The task returns the shared values, and there are none.' },
            { text: 'An empty list', why: 'A pair was never found.', right: true }
          ],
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

        const look = asker(steps, () => ({ items: snapA(), active: [], sorted: [] }));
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
          say: 'No slot of `nums2` is used yet (a * will mark a used one), and `ans` is empty.',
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
            const take = a[i].val === b[j].val && !visited[j];
            const stop = !take && b[j].val > a[i].val;
            look(
              `You want a partner for ${a[i].val} and you reach ${b[j].val}${visited[j] ? ', already used' : ''}. What now?`,
              [
                pick('Pair them and mark that slot used', take, 'The values are equal and the slot is free.', visited[j] ? 'That slot already has a partner.' : 'The values are different.'),
                pick('Stop searching for this item', stop, `The list only goes up from ${b[j].val}, so no ${a[i].val} can follow.`, take ? 'This is a match.' : `A later slot could still hold ${a[i].val}.`),
                pick('Move on to the next slot', !take && !stop, 'This one cannot be used, but a later one might.', take ? 'This is a match.' : `Later values are even bigger than ${a[i].val}.`)
              ],
              `Searching nums2 for ${a[i].val}.`,
              {
                trays: [
                  { label: 'nums2', items: snapB(), active: [j] },
                  { label: 'ans', items: snapAns(), active: [] }
                ],
                vars: { i, j },
                active: [i],
                pointers: { i }
              }
            );
            if (take) {
              visited[j] = true;
              ans.push({ id: `x-${ans.length}`, val: a[i].val });
              steps.push({
                items: snapA(),
                trays: [
                  { label: 'nums2', items: snapB(), active: [j] },
                  { label: 'ans', items: snapAns(), active: [ans.length - 1] }
                ],
                say: `${a[i].val} finds an unused partner at position ${j}. Record it and mark the slot.`,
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
                say: `${b[j].val} is bigger than ${a[i].val}, so stop searching for ${a[i].val}.`,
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
          cppLine: 19,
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
      wasteful: 'Starting the search at the front of `nums2` each time looks again at small values that can no longer match, and needs a `visited` list.',
      idea: 'Keep a marker on each list. Move the one on the smaller value. When the two are equal, record it and move both.',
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
          question: 'Two sorted hands of cards, and you look at the lowest of each. What do you do to find all pairs in one pass?',
          answer: 'Move past the smaller one. If they are equal, record a match and move both.',
          choices: [
            { text: 'Discard the higher card', why: 'The higher card may still match a later one.' },
            { text: 'Discard the lower card, or pair two equal ones', why: 'A lower card has nothing left to match.', right: true },
            { text: 'Discard one card from each hand every time', why: 'That only pairs cards at the same position.' }
          ],
          code: [
            'walk both sorted arrays together: advance the smaller, or record a match and advance both'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (while loop)',
          question: 'When can no more matches appear?',
          answer: 'When either list runs out, so loop `while i < n and j < m`.',
          choices: [
            { text: 'After the first mismatch', why: 'Later values can still match.' },
            { text: 'Once either list is used up', why: 'A pair needs a value from each.', right: true },
            { text: 'When both lists run out', why: 'Once one is empty there is nothing to pair with.' }
          ],
          code: [
            'while i < n and j < m:',
            '  compare nums1[i] and nums2[j]'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Comparing `nums1[i]` with `nums2[j]` can end in how many ways, and which?',
          answer: 'Three: the first is smaller, the second is smaller, or they are equal.',
          choices: [
            { text: 'Two: equal or different', why: 'When different, you must know which side to move.' },
            { text: 'Three: smaller, bigger, equal', why: 'Each calls for a different move.', right: true },
            { text: 'Four, including both smaller', why: 'Two values cannot both be smaller than each other.' }
          ],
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
          question: 'What do you set up before the loop?',
          answer: '`i = 0`, `j = 0` and `ans = []`.',
          choices: [
            { text: 'A `visited` list as before', why: 'Moving past a used value does that job.' },
            { text: 'Markers at the start and an empty `ans`', why: 'That is all the loop uses.', right: true },
            { text: 'A copy of `nums2`', why: 'Nothing changes `nums2`.' }
          ],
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
          question: 'On a match, why move **both** markers?',
          answer: 'That uses up the pair, so each copy is matched once, with no `visited` list.',
          choices: [
            { text: 'Moving one is enough', why: 'The one left behind could pair again with another copy.' },
            { text: 'Both of these copies are now used up', why: 'Neither may be counted again.', right: true },
            { text: 'To skip all copies of that value', why: 'Each step passes just one copy in each list.' }
          ],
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
          question: 'The loop ends and one list still has values. Why is there no extra loop, unlike union?',
          answer: 'Those leftovers have nothing to pair with, so return `ans`.',
          choices: [
            { text: 'They cannot be shared', why: 'The other list has no values left.', right: true },
            { text: 'They were already checked', why: 'They were never compared, but they need not be.' },
            { text: 'They should be added anyway', why: 'Then values from only one list would get in.' }
          ],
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
        const look = asker(steps, () => ({ items: snapA(), active: [], sorted: [] }));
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
          const x = a[i].val;
          const y = b[j].val;
          look(
            `The fronts are ${x} in nums1 and ${y} in nums2. What is the move?`,
            [
              pick('Move i only', x < y, `${x} is smaller and has nothing left to match.`, x === y ? 'This is a match, so both copies are used.' : `${x} is bigger and may still match later.`),
              pick('Move j only', y < x, `${y} is smaller and has nothing left to match.`, x === y ? 'This is a match, so both copies are used.' : `${y} is bigger and may still match later.`),
              pick(`Record ${x} and move both`, x === y, 'The two fronts are equal.', 'The two fronts are not equal.')
            ],
            'Compare the two fronts.',
            {
              trays: [
                { label: 'nums2', items: snapB(), active: [j] },
                { label: 'ans', items: snapAns(), active: [] }
              ],
              vars: { i, j },
              active: [i],
              sorted: [...matchedA],
              pointers: { i }
            }
          );
          if (a[i].val < b[j].val) {
            i++;
            steps.push({
              items: snapA(),
              trays: [
                { label: 'nums2', items: snapB(), active: [curJ] },
                { label: 'ans', items: snapAns(), active: [] }
              ],
              say: `${a[curI].val} is smaller than ${b[curJ].val}. Move i to ${i}.`,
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
              say: `${b[curJ].val} is smaller than ${a[curI].val}. Move j to ${j}.`,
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
              say: `Both fronts are ${val}. Record it and move i and j.`,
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
    'Moving only one marker on a match, so one copy gets paired again.',
    'Adding loops for the leftovers. Leftover values cannot be shared.',
    'Leaving out the `visited` check in the first method, which counts one copy twice.'
  ],
  quiz: [
    {
      q: 'What is the intersection of `[2, 2, 2]` and `[2, 2]`?',
      choices: [
        {
          text: '`[2]`',
          why: 'Two separate pairs can be made.'
        },
        {
          text: '`[2, 2]`',
          why: 'Each pair uses one copy from each list, and there are two such pairs.',
          right: true
        },
        {
          text: '`[2, 2, 2]`',
          why: 'The third $2$ has no partner left.'
        }
      ]
    },
    {
      q: 'The lists are `[1, 3, 5]` and `[2, 4, 6]`. What comes out?',
      choices: [
        {
          text: '`[]`',
          why: 'The lists have no value in common.',
          right: true
        },
        {
          text: '`[1, 2, 3, 4, 5, 6]`',
          why: 'That is the union.'
        },
        {
          text: '`[1]`',
          why: '$1$ is only in the first list.'
        }
      ]
    },
    {
      q: 'On a match someone moves only `i`. What happens with `[4, 4]` and `[4]`?',
      choices: [
        {
          text: 'The result is `[4]`',
          why: '`j` stays on the same $4$, so the next item matches it too.'
        },
        {
          text: 'The loop never ends',
          why: '`i` still moves on, so the list runs out.'
        },
        {
          text: 'The result is `[4, 4]`',
          why: 'The single $4$ is used twice.',
          right: true
        }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: '$n$ and $m$ are the two lengths. Each turn of the two-marker way moves at least one marker on. Searching with `visited` can take $O(n \\cdot m)$.',
    space: '$O(1)$ extra',
    spaceExplain: 'Apart from the answer, the two-marker way keeps only two positions. The `visited` way needs $O(m)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/intersection-of-two-sorted-arrays',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/intersection-of-two-arrays'
  }
};
