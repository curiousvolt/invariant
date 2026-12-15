import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'rearrange-array-elements-by-sign',
  topic: 'arrays',
  title: 'Rearrange array elements by sign',
  summary: 'Reorder an array with equal positives and negatives so signs alternate starting with a positive, keeping relative order within each sign.',
  defaultNumbers: [3, 1, -2, -5, 2, -4],
  makeInput() {
    const half = Math.random() < 0.5 ? 3 : 4;
    const arr = [];
    for (let i = 0; i < half; i++) {
      arr.push(1 + Math.floor(Math.random() * 19));
      arr.push(-(1 + Math.floor(Math.random() * 19)));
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
    const ans = new Array(input.length);
    let posIdx = 0;
    let negIdx = 1;
    for (const x of input) {
      if (x > 0) {
        ans[posIdx] = x;
        posIdx += 2;
      } else {
        ans[negIdx] = x;
        negIdx += 2;
      }
    }
    return ans;
  },
  art: {
    // Shows: positives jumping to even slots (0, 2, 4) in sage and negatives jumping to odd slots (1, 3, 5) in clay
    why:
      box(14, 70, 28, 28, 'sage') +
      box(48, 70, 28, 28, 'clay') +
      box(82, 70, 28, 28, 'sage') +
      box(116, 70, 28, 28, 'clay') +
      box(150, 70, 28, 28, 'sage') +
      box(184, 70, 28, 28, 'clay') +
      label(28, 88, '+') +
      label(62, 88, '-') +
      label(96, 88, '+') +
      label(130, 88, '-') +
      label(164, 88, '+') +
      label(198, 88, '-') +
      L('M28 66Q62 28 96 66Q130 28 164 66') +
      L('M62 66Q96 36 130 66Q164 36 198 66', 'stroke-dasharray="3 3"') +
      travel('M28 66Q62 28 96 66Q130 28 164 66', 'sage', '3.0s') +
      label(110, 118, 'even slots +, odd slots -'),
    // Shows: a conveyor belt routing + items to lane 0,2,4 and - items to lane 1,3,5 in one pass
    story:
      box(16, 44, 42, 26, 'blue') +
      label(37, 61, 'input') +
      L('M58 52C88 52 94 28 124 28M58 62C88 62 94 86 124 86') +
      travel('M58 52C88 52 94 28 124 28', 'sage', '2.8s') +
      travel('M58 62C88 62 94 86 124 86', 'clay', '3.2s') +
      box(124, 16, 80, 24, 'sage') +
      box(124, 74, 80, 24, 'clay') +
      label(164, 32, '0, 2, 4 ...') +
      label(164, 90, '1, 3, 5 ...') +
      label(110, 118, 'direct stride-2 placement'),
    // Shows: the 4th positive number heading to an unknown output slot ?
    guess:
      box(18, 24, 28, 24, 'sage') +
      box(52, 24, 28, 24, 'sage') +
      box(86, 24, 28, 24, 'sage') +
      box(120, 24, 28, 24, 'blue') +
      label(32, 40, '+1') +
      label(66, 40, '+2') +
      label(100, 40, '+3') +
      label(134, 40, '+4') +
      L('M134 48V78') +
      dot(134, 78, 'clay') +
      box(94, 78, 80, 26, 'sand') +
      label(134, 95, 'index = ?') +
      label(110, 120, 'where does the 4th positive go?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> pos, neg;',
    '    for (int x : a) { if (x > 0) pos.push_back(x); else neg.push_back(x); }',
    '    vector<int> out(a.size());',
    '    for (size_t i = 0; i < pos.size(); ++i) { out[2 * i] = pos[i]; out[2 * i + 1] = neg[i]; }',
    '    return out;',
    '  };',
    '  vector<vector<int>> fixed = {',
    '    {},',
    '    {1, -1},',
    '    {-1, 1},',
    '    {3, 1, -2, -5, 2, -4},',
    '    {-5, -2, -1, 4, 8, 9}',
    '  };',
    '  for (const auto& a : fixed) {',
    '    if (rearrangeArray(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    int half = 1 + rand() % 15;',
    '    vector<int> a;',
    '    for (int i = 0; i < half; ++i) {',
    '      a.push_back(1 + rand() % 50);',
    '      a.push_back(-(1 + rand() % 50));',
    '    }',
    '    for (int i = static_cast<int>(a.size()) - 1; i > 0; --i) swap(a[i], a[rand() % (i + 1)]);',
    '    if (rearrangeArray(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When each category has a known stride in the output, two write pointers place every item straight into its final slot in one pass.',
    uses: [
      {
        title: 'Interleaving stereo audio channels',
        detail: 'Left and right audio samples are written into even ($0, 2, 4, \\dots$) and odd ($1, 3, 5, \\dots$) buffer slots using stride-$2$ pointers.'
      },
      {
        title: 'Fair round-robin scheduling',
        detail: 'Alternating two queues of tasks while preserving FIFO order within each queue uses the exact same even/odd slot mapping.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Audio mixers, graphics framebuffers, and packet interleavers constantly merge two streams into alternating slots. Instead of collecting both streams into temporary buffers and then zipping them together, a stride-$2$ write pointer lets each arriving sample land directly in its final even or odd address.'
  },
  guessFirst: {
    question: 'In a $0$-indexed output array that starts with a positive number and alternates `+`, `-`, `+`, `-`, $\\dots$, what index does the $4\\text{th}$ positive number (in arrival order) always land on?',
    choices: [
      'Index $6$ (even indices $0, 2, 4, 6, \\dots$)',
      'Index $4$',
      'It depends on where the negative numbers appear in the input'
    ],
    correctIndex: 0,
    explanation: 'The $k\\text{th}$ positive number ($1$-indexed) always goes to index $2(k - 1)$, regardless of where negative numbers sit in the input. For $k = 4$, that is $2 \\times 3 = 6$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'two-buckets',
      name: 'Split & interleave',
      wasteful: null,
      idea: 'Split the input into two separate arrays `pos` and `neg` (preserving order), then interleave them back into `ans` at indices `2 * i` and `2 * i + 1`.',
      hasCallStack: false,
      pseudo: [
        'pos = [], neg = []',
        'for each x in nums:',
        '  if x > 0: append x to pos',
        '  else: append x to neg',
        'ans = array of size n',
        'for i from 0 to n / 2 - 1:',
        '  ans[2 * i] = pos[i]',
        '  ans[2 * i + 1] = neg[i]',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> rearrangeArray(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> pos, neg;',
        '    for (int x : nums) {',
        '        if (x > 0) pos.push_back(x);',
        '        else neg.push_back(x);',
        '    }',
        '    vector<int> ans(n);',
        '    for (int i = 0; i < n / 2; ++i) {',
        '        ans[2 * i] = pos[i];',
        '        ans[2 * i + 1] = neg[i];',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the simplest way to keep the order of positives and negatives while alternating them?',
          answer: 'Separate positives and negatives into two lists, then zip them back together one pair at a time.',
          code: [
            'split into pos and neg lists, then interleave them into ans'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two passes)',
          question: 'What are the two loops we need?',
          answer: 'First loop scans `nums` to fill `pos` and `neg`; second loop zips `pos[i]` and `neg[i]` into `ans`.',
          code: [
            'for each x in nums:',
            '  put x into pos or neg',
            'for i from 0 to n / 2 - 1:',
            '  place pos[i] and neg[i] into ans'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where do `pos[i]` and `neg[i]` go in the second loop?',
          answer: '`pos[i]` goes to even slot `2 * i` and `neg[i]` goes to odd slot `2 * i + 1`.',
          code: [
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]'
          ],
          added: [1, 2, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What containers do we initialize before each pass?',
          answer: 'Start `pos = []` and `neg = []` before pass 1, and allocate `ans` of size `n` before pass 2.',
          code: [
            'pos = [], neg = []',
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'ans = array of size n',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]'
          ],
          added: [0, 4]
        },
        {
          label: '5. The decision (sign check)',
          question: 'Why does appending in order automatically preserve relative order?',
          answer: 'Both `pos` and `neg` receive items in the exact order we meet them, and zipping reads them from index `0` onward.',
          code: [
            'pos = [], neg = []',
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'ans = array of size n',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]'
          ],
          added: [2, 3]
        },
        {
          label: '6. The edges (loop bound & empty)',
          question: 'Why does the second loop stop at `n / 2 - 1`?',
          answer: 'There are exactly `n / 2` pairs, and each iteration writes two slots (`2 * i` and `2 * i + 1`). For `n = 0`, both loops run zero times and return `[]`.',
          code: [
            'pos = [], neg = []',
            'for each x in nums:',
            '  if x > 0: append x to pos',
            '  else: append x to neg',
            'ans = array of size n',
            'for i from 0 to n / 2 - 1:',
            '  ans[2 * i] = pos[i]',
            '  ans[2 * i + 1] = neg[i]',
            'return ans'
          ],
          added: [5, 8]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const pos = [];
        const neg = [];
        const ans = Array.from({ length: n }, (_, k) => ({ id: `r-${k}`, val: '_' }));
        const steps = [];

        const snap = () => arr.map((it) => ({ ...it }));
        const snapPos = () => pos.map((it) => ({ ...it }));
        const snapNeg = () => neg.map((it) => ({ ...it }));
        const snapAns = () => ans.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          trays: [
            { label: 'pos', items: [], active: [] },
            { label: 'neg', items: [], active: [] }
          ],
          say: 'Pass 1: separate positive and negative numbers into two lists.',
          vars: { n },
          pseudoLine: 0,
          cppLine: [4, 5],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if (x > 0) {
            pos.push({ id: `p-${pos.length}`, val: x });
            steps.push({
              items: snap(),
              trays: [
                { label: 'pos', items: snapPos(), active: [pos.length - 1] },
                { label: 'neg', items: snapNeg(), active: [] }
              ],
              say: `nums[${i}] = ${x} > 0, so append ${x} to pos.`,
              vars: { i, x },
              pseudoLine: [1, 2],
              cppLine: [6, 7],
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: {}
            });
          } else {
            neg.push({ id: `n-${neg.length}`, val: x });
            steps.push({
              items: snap(),
              trays: [
                { label: 'pos', items: snapPos(), active: [] },
                { label: 'neg', items: snapNeg(), active: [neg.length - 1] }
              ],
              say: `nums[${i}] = ${x} < 0, so append ${x} to neg.`,
              vars: { i, x },
              pseudoLine: [1, 3],
              cppLine: [6, 8],
              active: [i],
              compare: [],
              swapping: [],
              sorted: [],
              pointers: { i },
              special: {}
            });
          }
        }

        for (let i = 0; i < n / 2; i++) {
          ans[2 * i] = { id: `r-${2 * i}`, val: pos[i].val };
          ans[2 * i + 1] = { id: `r-${2 * i + 1}`, val: neg[i].val };
          steps.push({
            items: snap(),
            trays: [
              { label: 'pos', items: snapPos(), active: [i] },
              { label: 'neg', items: snapNeg(), active: [i] },
              { label: 'ans', items: snapAns(), active: [2 * i, 2 * i + 1] }
            ],
            say: `Pass 2: write pos[${i}] = ${pos[i].val} at slot ${2 * i} and neg[${i}] = ${neg[i].val} at slot ${2 * i + 1}.`,
            vars: { i, '2i': 2 * i, '2i+1': 2 * i + 1 },
            pseudoLine: [6, 7],
            cppLine: [12, 13],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: snap(),
          trays: [{ label: 'ans', items: snapAns(), active: [] }],
          say: `Done! Rearranged array: [${result.join(', ')}].`,
          vars: { n },
          pseudoLine: 8,
          cppLine: 15,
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
      id: 'one-pass',
      name: 'One-pass write pointers',
      wasteful: 'Building two intermediate `pos` and `neg` arrays does an extra pass and allocates extra buffers when we already know the exact destination index of every element.',
      idea: 'Allocate `ans` of size `n` with `posIdx = 0` and `negIdx = 1`. Scan `nums` once: positives go to `ans[posIdx]` (`posIdx += 2`) and negatives go to `ans[negIdx]` (`negIdx += 2`).',
      hasCallStack: false,
      pseudo: [
        'n = length of nums',
        'ans = array of size n',
        'posIdx = 0, negIdx = 1',
        'for each x in nums:',
        '  if x > 0:',
        '    ans[posIdx] = x',
        '    posIdx = posIdx + 2',
        '  else:',
        '    ans[negIdx] = x',
        '    negIdx = negIdx + 2',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> rearrangeArray(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> ans(n);',
        '    int posIdx = 0, negIdx = 1;',
        '    for (int x : nums) {',
        '        if (x > 0) {',
        '            ans[posIdx] = x;',
        '            posIdx += 2;',
        '        } else {',
        '            ans[negIdx] = x;',
        '            negIdx += 2;',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we place each number directly into its final slot in a single pass?',
          answer: 'Keep an even pointer for positives (`0, 2, 4, ...`) and an odd pointer for negatives (`1, 3, 5, ...`), advancing the matching pointer by $2$ on each element.',
          code: [
            'write positives to even slots (0, 2, 4...) and negatives to odd slots (1, 3, 5...)'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (single loop)',
          question: 'How many times do we walk through `nums`?',
          answer: 'Just one pass over every element `x` in `nums`.',
          code: [
            'for each x in nums:',
            '  place x into its next slot in ans'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does the destination differ for a positive `x` vs a negative `x`?',
          answer: 'Positive `x` writes to `ans[posIdx]` and jumps `posIdx` by $2$; negative `x` writes to `ans[negIdx]` and jumps `negIdx` by $2$.',
          code: [
            'for each x in nums:',
            '  if x > 0: write x at posIdx and advance posIdx by 2',
            '  else: write x at negIdx and advance negIdx by 2'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What output array and write pointers must be initialized before the loop?',
          answer: 'Allocate `ans` of size `n`, and start `posIdx = 0` (first even slot) and `negIdx = 1` (first odd slot).',
          code: [
            'n = length of nums',
            'ans = array of size n',
            'posIdx = 0, negIdx = 1',
            'for each x in nums:',
            '  if x > 0: write x at posIdx and advance posIdx by 2',
            '  else: write x at negIdx and advance negIdx by 2'
          ],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (stride-2 updates)',
          question: 'Why do `posIdx` and `negIdx` never collide or overwrite each other?',
          answer: '`posIdx` only ever visits even indices and `negIdx` only ever visits odd indices, so the two streams stay completely disjoint.',
          code: [
            'n = length of nums',
            'ans = array of size n',
            'posIdx = 0, negIdx = 1',
            'for each x in nums:',
            '  if x > 0:',
            '    ans[posIdx] = x',
            '    posIdx = posIdx + 2',
            '  else:',
            '    ans[negIdx] = x',
            '    negIdx = negIdx + 2'
          ],
          added: [4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (bounds & empty input)',
          question: 'Why do `posIdx` and `negIdx` never step out of bounds during the loop?',
          answer: 'Since there are `n / 2` positives and `n / 2` negatives, `posIdx` writes `0, 2, ..., n - 2` and `negIdx` writes `1, 3, ..., n - 1`. On an empty input, the loop does not run and `[]` is returned.',
          code: [
            'n = length of nums',
            'ans = array of size n',
            'posIdx = 0, negIdx = 1',
            'for each x in nums:',
            '  if x > 0:',
            '    ans[posIdx] = x',
            '    posIdx = posIdx + 2',
            '  else:',
            '    ans[negIdx] = x',
            '    negIdx = negIdx + 2',
            'return ans'
          ],
          added: [10]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const ans = Array.from({ length: n }, (_, k) => ({ id: `r-${k}`, val: '_' }));
        const steps = [];

        const snap = () => arr.map((it) => ({ ...it }));
        const snapAns = () => ans.map((it) => ({ ...it }));

        let posIdx = 0;
        let negIdx = 1;

        steps.push({
          items: snap(),
          trays: [{ label: 'ans', items: snapAns(), active: [] }],
          say: 'Allocate `ans` of size $n$ with `posIdx = 0` (even slots) and `negIdx = 1` (odd slots).',
          vars: { n, posIdx, negIdx },
          pseudoLine: [0, 1, 2],
          cppLine: [4, 5, 6],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i < n; i++) {
          const x = arr[i].val;
          if (x > 0) {
            const slot = posIdx;
            ans[slot] = { id: `r-${slot}`, val: x };
            posIdx += 2;
            steps.push({
              items: snap(),
              trays: [{ label: 'ans', items: snapAns(), active: [slot] }],
              say: `nums[${i}] = ${x} > 0. Write ${x} to ans[${slot}] and advance posIdx to ${posIdx}.`,
              vars: { n, i, x, posIdx, negIdx },
              pseudoLine: [4, 5, 6],
              cppLine: [8, 9, 10],
              active: [i],
              compare: [],
              swapping: [],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              pointers: { i },
              special: {}
            });
          } else {
            const slot = negIdx;
            ans[slot] = { id: `r-${slot}`, val: x };
            negIdx += 2;
            steps.push({
              items: snap(),
              trays: [{ label: 'ans', items: snapAns(), active: [slot] }],
              say: `nums[${i}] = ${x} < 0. Write ${x} to ans[${slot}] and advance negIdx to ${negIdx}.`,
              vars: { n, i, x, posIdx, negIdx },
              pseudoLine: [7, 8, 9],
              cppLine: [11, 12, 13],
              active: [i],
              compare: [],
              swapping: [],
              sorted: Array.from({ length: i + 1 }, (_, k) => k),
              pointers: { i },
              special: {}
            });
          }
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: snap(),
          trays: [{ label: 'ans', items: snapAns(), active: [] }],
          say: `Done in one pass! Rearranged array: [${result.join(', ')}].`,
          vars: { n, posIdx, negIdx },
          pseudoLine: 10,
          cppLine: 16,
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
    'Advancing `posIdx` or `negIdx` by $1$ instead of $2$, which immediately collides with the opposite sign\'s slots.',
    'Trying to swap elements in place without care — naive in-place swaps break the relative order of positives or negatives.',
    'Starting `negIdx` at `0` instead of `1`, which puts negatives first instead of positives first.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The one-pass write-pointer approach visits each element once and writes it directly to its final index.',
    space: '$O(n)$',
    spaceExplain: 'Allocating the output array `ans` of size $n$ preserves relative order in linear time without extra temporary buckets.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rearrange-array-elements-by-sign',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/rearrange-array-elements-by-sign'
  }
};
