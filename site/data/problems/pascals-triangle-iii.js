import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'pascals-triangle-iii',
  topic: 'arrays',
  title: "Pascal's Triangle III",
  summary: "Find the single entry at row $r$ and column $c$ ($0$-indexed) of Pascal's triangle — equal to $\\binom{r}{c}$ — without building the whole triangle.",
  defaultInput: { r: 6, c: 2 },
  makeInput() {
    const r = Math.floor(Math.random() * 8);
    const c = Math.floor(Math.random() * (r + 1));
    return { r, c };
  },
  expected({ r, c }) {
    if (c < 0 || c > r) return 0;
    const k = Math.min(c, r - c);
    let ans = 1;
    for (let i = 0; i < k; i++) {
      ans = Math.round((ans * (r - i)) / (i + 1));
    }
    return ans;
  },
  art: {
    // Shows: a faded pyramid with one specific cell (r, c) glowing in clay
    why:
      box(98, 12, 24, 16, '') +
      box(82, 32, 24, 16, '') +
      box(114, 32, 24, 16, '') +
      box(66, 52, 24, 16, '') +
      box(98, 52, 24, 16, '') +
      box(130, 52, 24, 16, '') +
      box(50, 72, 24, 18, '') +
      box(82, 72, 24, 18, 'clay') +
      box(114, 72, 24, 18, '') +
      box(146, 72, 24, 18, '') +
      label(94, 85, 'C(r,c)') +
      label(110, 114, 'just one cell at (r, c)'),
    // Shows: two symmetric slots in a row linked by an arc showing C(r, c) == C(r, r - c)
    story:
      box(22, 54, 30, 24, 'sage') +
      box(58, 54, 30, 24, 'clay') +
      box(94, 54, 30, 24, 'sand') +
      box(130, 54, 30, 24, 'clay') +
      box(166, 54, 30, 24, 'sage') +
      label(37, 70, '1') +
      label(73, 70, '4') +
      label(109, 70, '6') +
      label(145, 70, '4') +
      label(181, 70, '1') +
      L('M73 48Q109 20 145 48') +
      travel('M73 48Q109 20 145 48', 'clay', '2.8s') +
      label(110, 108, 'mirror symmetry halves the work'),
    // Shows: two expressions C(100, 98) and C(100, 2) on a balance scale with a ? above
    guess:
      box(26, 36, 72, 32, 'blue') +
      box(122, 36, 72, 32, 'sage') +
      label(62, 56, 'C(100, 98)') +
      label(158, 56, 'C(100, 2)') +
      L('M62 74H158M110 74V96M92 96H128') +
      dot(110, 74, 'clay') +
      label(110, 24, 'how many multiply steps?') +
      label(110, 116, 'pick the shorter side')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <vector>',
    'int main() {',
    '  auto ref = [](int r, int c) {',
    '    if (c < 0 || c > r) return 0LL;',
    '    vector<vector<long long>> tri(r + 1);',
    '    for (int i = 0; i <= r; ++i) {',
    '      tri[i].assign(i + 1, 1);',
    '      for (int j = 1; j < i; ++j) tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];',
    '    }',
    '    return tri[r][c];',
    '  };',
    '  for (int r = 0; r <= 20; ++r) {',
    '    for (int c = 0; c <= r; ++c) {',
    '      if (pascalValue(r, c) != ref(r, c)) return 1;',
    '    }',
    '  }',
    '  if (pascalValue(5, 6) != 0) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Computing one binomial coefficient directly replaces an entire $O(r^2)$ triangle with a handful of multiplications and divisions.',
    uses: [
      {
        title: 'Counting subsets and lattice paths',
        detail: 'Knowing how many $c$-item subsets exist in a pool of $r$ items, or how many shortest paths cross a grid, only needs one entry $\\binom{r}{c}$.'
      },
      {
        title: 'Avoiding factorial overflow',
        detail: 'Computing $r! / (c! (r - c)!)$ directly overflows 64-bit integers at $r = 21$, whereas alternating multiply and divide stays small at every step.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'The textbook formula $\\binom{r}{c} = \\frac{r!}{c!(r-c)!}$ cancels almost all of its own factors: after dividing out $(r - c)!$, only $c$ factors remain in the numerator ($r, r - 1, \\dots, r - c + 1$) and $c$ in the denominator ($1, 2, \\dots, c$). Pairing each numerator factor with the next denominator $1, 2, \\dots, c$ keeps the running product exact and small — and because $\\binom{r}{c} = \\binom{r}{r - c}$, you never need more than $\\lfloor r / 2 \\rfloor$ steps.'
  },
  guessFirst: {
    question: 'To compute $\\binom{100}{98}$ using the direct multiply-and-divide loop with symmetry, how many loop iterations do you need?',
    choices: [
      '$2$ iterations — because $\\binom{100}{98} = \\binom{100}{2} = \\frac{100 \\times 99}{1 \\times 2} = 4{,}950$',
      '$98$ iterations — one for each factor in $98!$',
      '$100$ iterations — one for each row up to $100$'
    ],
    correctIndex: 0,
    explanation: 'Choosing $98$ items to keep out of $100$ is the exact same choice as picking $2$ items to leave out, so $\\binom{100}{98} = \\binom{100}{2}$. Replacing `c` with `min(c, r - c)` shrinks $98$ iterations down to just $2$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'build-triangle',
      name: 'Build triangle to row r',
      wasteful: null,
      idea: 'Build rows `0` through `r` using the upper-neighbor addition rule `tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j]`, then return `tri[r][c]`.',
      hasCallStack: false,
      pseudo: [
        'if c < 0 or c > r: return 0',
        'tri = []',
        'for i from 0 to r:',
        '  row = array of (i + 1) ones',
        '  for j from 1 to i - 1:',
        '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
        '  append row to tri',
        'return tri[r][c]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long pascalValue(int r, int c) {',
        '    if (c < 0 || c > r) return 0;',
        '    vector<vector<long long>> tri;',
        '    for (int i = 0; i <= r; ++i) {',
        '        vector<long long> row(i + 1, 1);',
        '        for (int j = 1; j < i; ++j) {',
        '            row[j] = tri[i - 1][j - 1] + tri[i - 1][j];',
        '        }',
        '        tri.push_back(row);',
        '    }',
        '    return tri[r][c];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the most straightforward way to find the entry at `(r, c)`?',
          answer: 'Build Pascal\'s triangle row by row up to row `r`, then look up column `c` in the last row.',
          code: [
            'build rows 0 through r of the triangle, then read cell (r, c)'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (row loop)',
          question: 'Which rows must we construct to reach row `r`?',
          answer: 'Every row `i` from `0` through `r` inclusive.',
          code: [
            'for i from 0 to r:',
            '  build row i from row i - 1',
            '  append row to tri'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How is each interior column `j` of row `i` filled?',
          answer: 'Start `row` with `i + 1` ones, then set `row[j] = tri[i - 1][j - 1] + tri[i - 1][j]` for `j` from `1` to `i - 1`.',
          code: [
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What structure holds the earlier rows so row `i` can read `tri[i - 1]`?',
          answer: 'A list of rows `tri = []` initialized before the loop.',
          code: [
            'tri = []',
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri'
          ],
          added: [0]
        },
        {
          label: '5. The decision (reading the answer)',
          question: 'Once row `r` is appended to `tri`, where is our answer?',
          answer: 'At `tri[r][c]`, which we return after the loop ends.',
          code: [
            'tri = []',
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri',
            'return tri[r][c]'
          ],
          added: [6]
        },
        {
          label: '6. The edges (out-of-range column)',
          question: 'What if `c < 0` or `c > r`?',
          answer: 'Outside the triangle every entry is `0`, so guard with `if c < 0 or c > r: return 0` at the top.',
          code: [
            'if c < 0 or c > r: return 0',
            'tri = []',
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri',
            'return tri[r][c]'
          ],
          added: [0]
        }
      ],
      generateSteps({ r, c }) {
        const steps = [];
        if (c < 0 || c > r) {
          steps.push({
            items: [],
            grid: { rows: [], active: [], done: [] },
            say: `Column ${c} is outside row ${r}. Return 0.`,
            vars: { r, c },
            pseudoLine: 0,
            cppLine: 4,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        const tri = [];
        const gridRows = [];
        const done = [];
        const snapGrid = () => gridRows.map((row) => row.map((cell) => ({ ...cell })));
        const snapDone = () => done.map((p) => [...p]);

        steps.push({
          items: [],
          grid: { rows: [], active: [], done: [] },
          say: `Target: cell (${r}, ${c}). Build rows 0 through ${r} to reach it.`,
          vars: { r, c },
          pseudoLine: 1,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 0; i <= r; i++) {
          const row = new Array(i + 1).fill(1);
          const gRow = row.map((val, j) => ({ id: `t-${i}-${j}`, val }));
          gridRows.push(gRow);

          for (let j = 1; j < i; j++) {
            row[j] = tri[i - 1][j - 1] + tri[i - 1][j];
            gRow[j] = { id: `t-${i}-${j}`, val: row[j] };
          }
          tri.push(row);

          steps.push({
            items: [],
            grid: {
              rows: snapGrid(),
              active: i === r ? [[r, c]] : row.map((_, j) => [i, j]),
              done: snapDone()
            },
            say: i === r
              ? `Row ${r} built! Read target cell (${r}, ${c}) = ${row[c]}.`
              : `Built row ${i}: [${row.join(', ')}].`,
            vars: { r, c, i },
            pseudoLine: i === r ? 7 : [3, 5, 6],
            cppLine: i === r ? 13 : [7, 9, 11],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });

          for (let j = 0; j <= i; j++) done.push([i, j]);
        }

        const ans = tri[r][c];
        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [[r, c]], done: snapDone() },
          say: `Return tri[${r}][${c}] = ${ans}. Notice how many unused cells we built!`,
          vars: { r, c, ans },
          pseudoLine: 7,
          cppLine: 13,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: ans
        });

        return steps;
      }
    },
    {
      id: 'direct-ncr',
      name: 'Direct nCr product',
      wasteful: 'Building the full triangle computes $\\frac{(r + 1)(r + 2)}{2}$ cells when we only asked for one.',
      idea: 'Use symmetry `k = min(c, r - c)`, start `ans = 1`, and for `i` from `0` to `k - 1`, multiply by `(r - i)` and divide by `(i + 1)`. This computes $\\binom{r}{c}$ in $O(\\min(c, r - c))$ time and $O(1)$ space.',
      hasCallStack: false,
      pseudo: [
        'if c < 0 or c > r: return 0',
        'k = min(c, r - c)',
        'ans = 1',
        'for i from 0 to k - 1:',
        '  ans = ans * (r - i) / (i + 1)',
        'return ans'
      ],
      cpp: [
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long pascalValue(int r, int c) {',
        '    if (c < 0 || c > r) return 0;',
        '    int k = min(c, r - c);',
        '    long long ans = 1;',
        '    for (int i = 0; i < k; ++i) {',
        '        ans = ans * (r - i) / (i + 1);',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we compute $\\binom{r}{c}$ directly without factorials or a table?',
          answer: 'Multiply by the top $k$ numbers counting down from $r$ while dividing by $1, 2, \\dots, k$ one step at a time.',
          code: [
            'multiply by r, r - 1, ... while dividing by 1, 2, ... for min(c, r - c) steps'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (factor loop)',
          question: 'How many numerator/denominator factor pairs do we process?',
          answer: 'One iteration for each `i` from `0` to `k - 1`, where `k = min(c, r - c)`.',
          code: [
            'for i from 0 to k - 1:',
            '  multiply by next top factor and divide by next bottom factor'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At step `i` ($0$-based), what is the numerator factor and what is the denominator factor?',
          answer: 'Numerator is `r - i` (counting down from `r`) and denominator is `i + 1` (counting up from `1`).',
          code: [
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do we set up before the loop?',
          answer: 'Set `k = min(c, r - c)` to pick the shorter side of the symmetric row, and `ans = 1` as the empty product.',
          code: [
            'k = min(c, r - c)',
            'ans = 1',
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (why division is always exact)',
          question: 'Why does `ans * (r - i)` always divide evenly by `i + 1`?',
          answer: 'After step `i`, `ans` equals $\\binom{r}{i + 1}$, which is always an integer — and multiplying before dividing guarantees no fractional truncation.',
          code: [
            'k = min(c, r - c)',
            'ans = 1',
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)'
          ],
          added: [3]
        },
        {
          label: '6. The edges (c = 0, c = r, or out of range)',
          question: 'What happens when `c = 0`, `c = r`, or `c` is outside `0..r`?',
          answer: 'If `c < 0` or `c > r`, return `0`. If `c = 0` or `c = r`, then `k = 0`, the loop skips, and `ans = 1` is returned.',
          code: [
            'if c < 0 or c > r: return 0',
            'k = min(c, r - c)',
            'ans = 1',
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)',
            'return ans'
          ],
          added: [0, 5]
        }
      ],
      generateSteps({ r, c }) {
        const steps = [];
        if (c < 0 || c > r) {
          steps.push({
            items: [{ id: 0, val: 0 }],
            say: `Column ${c} is outside row ${r}. Return 0.`,
            vars: { r, c },
            pseudoLine: 0,
            cppLine: 4,
            active: [0],
            compare: [],
            swapping: [],
            sorted: [],
            special: {},
            result: 0
          });
          return steps;
        }

        const k = Math.min(c, r - c);
        const items = [{ id: 0, val: 1 }];
        const snap = () => items.map((it) => ({ ...it }));
        let ans = 1;

        steps.push({
          items: snap(),
          say: c !== k
            ? `Use symmetry: $\\binom{${r}}{${c}} = \\binom{${r}}{${k}}$, so only $k = ${k}$ steps are needed. Start with ans = 1.`
            : `Compute $\\binom{${r}}{${k}}$ in $k = ${k}$ steps. Start with ans = 1.`,
          vars: { r, c, k, ans: 1 },
          pseudoLine: [1, 2],
          cppLine: [5, 6],
          active: [0],
          compare: [],
          swapping: [],
          sorted: [0],
          special: { 0: 'C(r,0)' }
        });

        for (let i = 0; i < k; i++) {
          const prev = ans;
          ans = Math.round((ans * (r - i)) / (i + 1));
          items.push({ id: i + 1, val: ans });
          steps.push({
            items: snap(),
            say: `Step ${i}: $${prev} \\times \\frac{${r - i}}{${i + 1}} = ${ans}$ (now $\\binom{${r}}{${i + 1}}$).`,
            vars: { r, k, i, ans },
            pseudoLine: [3, 4],
            cppLine: [7, 8],
            active: [i + 1],
            compare: [],
            swapping: [],
            sorted: items.map((_, idx) => idx),
            pointers: { i: i + 1 },
            note: `${prev} * ${r - i} / ${i + 1} = ${ans}`,
            special: { [i + 1]: `C(${r},${i + 1})` }
          });
        }

        steps.push({
          items: snap(),
          say: `Done in ${k} step${k === 1 ? '' : 's'}! $\\binom{${r}}{${c}} = ${ans}$.`,
          vars: { r, c, ans },
          pseudoLine: 5,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: items.map((_, idx) => idx),
          found: [items.length - 1],
          special: { [items.length - 1]: `C(${r},${c})` },
          result: ans
        });

        return steps;
      }
    }
  ],
  slips: [
    'Computing `r! / (c! * (r - c)!)` separately, which overflows 64-bit integers as soon as $r \\ge 21$ even when the final answer is tiny.',
    'Writing `ans *= (r - i) / (i + 1)` instead of `ans = ans * (r - i) / (i + 1)`, causing integer division to truncate before multiplying.',
    'Forgetting `k = min(c, r - c)` and doing $r - 1$ iterations when $\\binom{r}{r - 1}$ only needs $1$.'
  ],
  cost: {
    time: '$O(\\min(c, r - c))$',
    timeExplain: 'Using symmetry, the direct product loop runs at most $\\lfloor r / 2 \\rfloor$ times with $O(1)$ arithmetic per step.',
    space: '$O(1)$',
    spaceExplain: 'Only `k`, `ans`, and the loop index `i` are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pascals-triangle-iii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascals-triangle-first-n-rows'
  }
};
