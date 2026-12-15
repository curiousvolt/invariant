import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'pascals-triangle-i',
  topic: 'arrays',
  title: "Pascal's Triangle I",
  summary: 'Generate the first $n$ rows of Pascal\'s triangle, where each border entry is $1$ and every interior entry is the sum of the two entries directly above it.',
  defaultInput: 5,
  makeInput() {
    return 3 + Math.floor(Math.random() * 4);
  },
  expected(numRows) {
    const tri = [];
    for (let r = 0; r < numRows; r++) {
      const row = new Array(r + 1).fill(1);
      for (let c = 1; c < r; c++) {
        row[c] = tri[r - 1][c - 1] + tri[r - 1][c];
      }
      tri.push(row);
    }
    return tri;
  },
  art: {
    // Shows: a 4-row centered pyramid where two blue parent cells add down into one sage child cell
    why:
      box(98, 12, 24, 20, 'sage') +
      label(110, 26, '1') +
      box(82, 36, 24, 20, 'sage') +
      box(114, 36, 24, 20, 'sage') +
      label(94, 50, '1') +
      label(126, 50, '1') +
      box(66, 60, 24, 20, 'blue') +
      box(98, 60, 24, 20, 'blue') +
      box(130, 60, 24, 20, 'sage') +
      label(78, 74, '1') +
      label(110, 74, '2') +
      label(142, 74, '1') +
      box(50, 86, 24, 20, 'sage') +
      box(82, 86, 24, 20, 'clay') +
      box(114, 86, 24, 20, 'sage') +
      box(146, 86, 24, 20, 'sage') +
      label(62, 100, '1') +
      label(94, 100, '3') +
      label(126, 100, '3') +
      label(158, 100, '1') +
      L('M78 80L94 86M110 80L94 86') +
      travel('M78 80L94 86', 'clay', '2.4s') +
      label(110, 122, '1 + 2 = 3 below'),
    // Shows: branching left/right paths down a pegboard where counts at each peg match Pascal's triangle
    story:
      dot(110, 18, 'blue', 4) +
      dot(90, 42, 'sage', 4) +
      dot(130, 42, 'sage', 4) +
      dot(70, 66, 'sage', 4) +
      dot(110, 66, 'clay', 4) +
      dot(150, 66, 'sage', 4) +
      dot(50, 90, 'sage', 4) +
      dot(90, 90, 'sage', 4) +
      dot(130, 90, 'sage', 4) +
      dot(170, 90, 'sage', 4) +
      L('M110 18L90 42L70 66L50 90M110 18L130 42L150 66L170 90M90 42L110 66L90 90M130 42L110 66L130 90', 'stroke-dasharray="2 2"') +
      travel('M110 18L90 42L110 66L130 90', 'clay', '3.0s') +
      label(110, 114, 'paths to each peg'),
    // Shows: rows 0..3 with their row sums (1, 2, 4, 8) leading to a ? for row 10
    guess:
      box(24, 18, 44, 20, 'sage') +
      label(46, 32, 'sum 1') +
      box(24, 44, 62, 20, 'sage') +
      label(55, 58, 'sum 2') +
      box(24, 70, 82, 20, 'sage') +
      label(65, 84, 'sum 4') +
      L('M114 54H138') +
      box(138, 38, 66, 32, 'sand') +
      label(171, 58, 'row 10: ?') +
      dot(114, 54, 'blue') +
      label(110, 114, 'each row doubles the last')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](int n) {',
    '    vector<vector<int>> tri;',
    '    for (int r = 0; r < n; ++r) {',
    '      vector<int> row(r + 1, 1);',
    '      for (int c = 1; c < r; ++c) row[c] = tri[r - 1][c - 1] + tri[r - 1][c];',
    '      tri.push_back(row);',
    '    }',
    '    return tri;',
    '  };',
    '  for (int n = 0; n <= 20; ++n) {',
    '    if (generate(n) != ref(n)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Each entry in Pascal\'s triangle counts how many ways you can choose $c$ items out of $r$, turning combinatorics into simple addition.',
    uses: [
      {
        title: 'Counting combinations and paths',
        detail: 'Entry $(r, c)$ equals $\\binom{r}{c}$ — the number of ways to pick $c$ steps right out of $r$ total steps on a grid.'
      },
      {
        title: 'Binomial expansion coefficients',
        detail: 'Row $r$ gives the exact coefficients of $(a + b)^r$: for example, row $4$ is $1, 4, 6, 4, 1$.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'The triangle of binomial coefficients was studied independently in India, Persia, China, and Europe centuries before it became known in the West as Pascal\'s triangle. Its central rule — adding two neighbors above to form the number below — is the exact identity $\\binom{r}{c} = \\binom{r-1}{c-1} + \\binom{r-1}{c}$: to choose $c$ items from $r$, either include the last item (and choose $c - 1$ from the rest) or skip it (and choose $c$ from the rest).'
  },
  guessFirst: {
    question: 'Row $0$ is `[1]` (sum $1$), row $1$ is `[1, 1]` (sum $2$), row $2$ is `[1, 2, 1]` (sum $4$). What is the sum of all numbers in row $10$?',
    choices: [
      '$1{,}024$ ($2^{10}$)',
      '$100$ ($10^2$)',
      '$55$ ($1 + 2 + \\dots + 10$)'
    ],
    correctIndex: 0,
    explanation: 'Every number in row $r$ contributes once to the cell down-left and once to the cell down-right in row $r + 1$, so each row\'s sum is exactly double the previous row\'s sum. Starting at $1 = 2^0$, row $10$ sums to $2^{10} = 1{,}024$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'row-addition',
      name: 'Add previous row',
      wasteful: null,
      idea: 'Build the triangle from row $0$ to row $n - 1$. Fill each row with $r + 1$ ones, then set every interior slot `c` ($1 \\le c < r$) to `tri[r - 1][c - 1] + tri[r - 1][c]`.',
      hasCallStack: false,
      pseudo: [
        'tri = []',
        'for r from 0 to numRows - 1:',
        '  row = array of (r + 1) ones',
        '  for c from 1 to r - 1:',
        '    row[c] = tri[r - 1][c - 1] + tri[r - 1][c]',
        '  append row to tri',
        'return tri'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> generate(int numRows) {',
        '    vector<vector<int>> tri;',
        '    for (int r = 0; r < numRows; ++r) {',
        '        vector<int> row(r + 1, 1);',
        '        for (int c = 1; c < r; ++c) {',
        '            row[c] = tri[r - 1][c - 1] + tri[r - 1][c];',
        '        }',
        '        tri.push_back(row);',
        '    }',
        '    return tri;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How is each new row built from the row right above it?',
          answer: 'Put `1` at both ends, and fill every middle spot by adding the two numbers directly above it.',
          code: [
            'build each row with 1s on the edges and sums of upper pairs inside'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'How many rows do we construct?',
          answer: 'One iteration per row `r` from `0` to `numRows - 1`.',
          code: [
            'for r from 0 to numRows - 1:',
            '  build row r with r + 1 entries',
            '  append row to tri'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which columns in row `r` are interior cells (not the `1`s on the edges)?',
          answer: 'Columns `c` from `1` to `r - 1` inclusive.',
          code: [
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    fill row[c] from row r - 1',
            '  append row to tri'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where do we keep earlier rows so row `r` can read `tri[r - 1]`?',
          answer: 'Start with `tri = []` before the outer loop and append each finished `row` to `tri`.',
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    fill row[c] from row r - 1',
            '  append row to tri'
          ],
          added: [0]
        },
        {
          label: '5. The decision (recurrence formula)',
          question: 'Which two indices in `tri[r - 1]` sit directly above column `c`?',
          answer: 'Column `c - 1` (up-left) and column `c` (up-right): `row[c] = tri[r - 1][c - 1] + tri[r - 1][c]`.',
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    row[c] = tri[r - 1][c - 1] + tri[r - 1][c]',
            '  append row to tri'
          ],
          added: [4]
        },
        {
          label: '6. The edges (rows 0, 1 & numRows = 0)',
          question: 'Why does the inner loop never read `tri[-1]` on row $0$ or row $1$?',
          answer: 'For `r = 0` and `r = 1`, `c` starts at `1` which is already not `< r`, so the inner loop runs zero times and leaves `[1]` and `[1, 1]` untouched.',
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    row[c] = tri[r - 1][c - 1] + tri[r - 1][c]',
            '  append row to tri',
            'return tri'
          ],
          added: [6]
        }
      ],
      generateSteps(numRows) {
        const tri = [];
        const gridRows = [];
        const done = [];
        const steps = [];

        const snapGrid = () => gridRows.map((row) => row.map((cell) => ({ ...cell })));
        const snapDone = () => done.map((p) => [...p]);

        steps.push({
          items: [],
          grid: { rows: [], active: [], done: [] },
          say: `Build the first ${numRows} rows of Pascal's triangle, starting from row 0.`,
          vars: { numRows },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < numRows; r++) {
          const row = new Array(r + 1).fill(1);
          const gRow = row.map((val, c) => ({ id: `p-${r}-${c}`, val }));
          gridRows.push(gRow);

          steps.push({
            items: [],
            grid: {
              rows: snapGrid(),
              active: r === 0 ? [[0, 0]] : [[r, 0], [r, r]],
              done: snapDone()
            },
            say: r === 0
              ? 'Row 0 has a single 1.'
              : `Start row ${r} with ${r + 1} slots (1 at both borders).`,
            vars: { numRows, r },
            pseudoLine: [1, 2],
            cppLine: [5, 6],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });

          done.push([r, 0]);
          if (r > 0) done.push([r, r]);

          for (let c = 1; c < r; c++) {
            const left = tri[r - 1][c - 1];
            const right = tri[r - 1][c];
            row[c] = left + right;
            gRow[c] = { id: `p-${r}-${c}`, val: row[c] };

            steps.push({
              items: [],
              grid: {
                rows: snapGrid(),
                active: [[r - 1, c - 1], [r - 1, c], [r, c]],
                done: snapDone()
              },
              say: `Row ${r}, col ${c}: add upper neighbors $${left} + ${right} = ${row[c]}$.`,
              vars: { numRows, r, c, val: row[c] },
              pseudoLine: [3, 4],
              cppLine: [7, 8],
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              note: `tri[${r}][${c}] = ${left} + ${right} = ${row[c]}`,
              special: {}
            });
            done.push([r, c]);
          }

          tri.push(row);
        }

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: snapDone() },
          say: `All ${numRows} rows of Pascal's triangle are complete!`,
          vars: { numRows },
          pseudoLine: 6,
          cppLine: 12,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: tri
        });

        return steps;
      }
    },
    {
      id: 'binomial-formula',
      name: 'Row-by-row multiplier',
      wasteful: 'Adding pairs from the previous row forces you to store and read row $r - 1$ before computing row $r$, whereas the binomial multiplier generates any row directly on its own.',
      idea: 'Generate each row $r$ independently: start `val = 1`, and for each column `c` from `1` to `r`, update `val = val * (r - c + 1) / c` using $\\binom{r}{c} = \\binom{r}{c-1} \\cdot \\frac{r - c + 1}{c}$.',
      hasCallStack: false,
      pseudo: [
        'tri = []',
        'for r from 0 to numRows - 1:',
        '  row = [1]',
        '  val = 1',
        '  for c from 1 to r:',
        '    val = val * (r - c + 1) / c',
        '    append val to row',
        '  append row to tri',
        'return tri'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> generate(int numRows) {',
        '    vector<vector<int>> tri;',
        '    for (int r = 0; r < numRows; ++r) {',
        '        vector<int> row = {1};',
        '        long long val = 1;',
        '        for (int c = 1; c <= r; ++c) {',
        '            val = val * (r - c + 1) / c;',
        '            row.push_back(static_cast<int>(val));',
        '        }',
        '        tri.push_back(row);',
        '    }',
        '    return tri;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you generate row $r$ from left to right without looking at row $r - 1$?',
          answer: 'Start at `1` and multiply by the shrinking fraction `(r - c + 1) / c` at each step across the row.',
          code: [
            'for each row r, start at 1 and step across using val = val * (r - c + 1) / c'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Which rows do we generate?',
          answer: 'Every row `r` from `0` to `numRows - 1`.',
          code: [
            'for r from 0 to numRows - 1:',
            '  generate row r independently',
            '  append row to tri'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'After placing the opening `1`, which columns do we compute?',
          answer: 'Columns `c` from `1` to `r` inclusive, appending each new `val` to `row`.',
          code: [
            'for r from 0 to numRows - 1:',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do we reset at the start of every row `r`?',
          answer: 'Start `tri = []` once, and reset `row = [1]` and `val = 1` at the start of each row `r`.',
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = [1]',
            '  val = 1',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri'
          ],
          added: [0, 2, 3]
        },
        {
          label: '5. The decision (multiply before divide)',
          question: 'Why must we compute `val * (r - c + 1)` BEFORE dividing by `c`?',
          answer: 'Because `(r - c + 1) / c` may not be an integer on its own, whereas `val * (r - c + 1)` is always an exact multiple of `c` (it equals $c \\cdot \\binom{r}{c}$).',
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = [1]',
            '  val = 1',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri'
          ],
          added: [5]
        },
        {
          label: '6. The edges (row 0 & overflow)',
          question: 'What happens on row `0`, and why use `long long` for `val` in C++?',
          answer: 'On row `0`, `c` starts at `1 > 0` so the inner loop skips and `row` stays `[1]`. Using `long long` prevents `val * (r - c + 1)` from overflowing before the division by `c`.',
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = [1]',
            '  val = 1',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri',
            'return tri'
          ],
          added: [8]
        }
      ],
      generateSteps(numRows) {
        const tri = [];
        const gridRows = [];
        const done = [];
        const steps = [];

        const snapGrid = () => gridRows.map((row) => row.map((cell) => ({ ...cell })));
        const snapDone = () => done.map((p) => [...p]);

        steps.push({
          items: [],
          grid: { rows: [], active: [], done: [] },
          say: `Generate ${numRows} rows directly using $\\binom{r}{c} = \\binom{r}{c-1} \\cdot \\frac{r - c + 1}{c}$.`,
          vars: { numRows },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < numRows; r++) {
          const row = [1];
          let val = 1;
          const gRow = [{ id: `b-${r}-0`, val: 1 }];
          gridRows.push(gRow);

          steps.push({
            items: [],
            grid: { rows: snapGrid(), active: [[r, 0]], done: snapDone() },
            say: `Row ${r}: start with val = 1 at col 0.`,
            vars: { numRows, r, c: 0, val: 1 },
            pseudoLine: [2, 3],
            cppLine: [6, 7],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
          done.push([r, 0]);

          for (let c = 1; c <= r; c++) {
            const prev = val;
            val = Math.round((val * (r - c + 1)) / c);
            row.push(val);
            gRow.push({ id: `b-${r}-${c}`, val });

            steps.push({
              items: [],
              grid: { rows: snapGrid(), active: [[r, c]], done: snapDone() },
              say: `Row ${r}, col ${c}: $${prev} \\times \\frac{${r - c + 1}}{${c}} = ${val}$.`,
              vars: { numRows, r, c, val },
              pseudoLine: [5, 6],
              cppLine: [9, 10],
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              note: `${prev} * (${r} - ${c} + 1) / ${c} = ${val}`,
              special: {}
            });
            done.push([r, c]);
          }

          tri.push(row);
        }

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: snapDone() },
          say: `Done! Generated all ${numRows} rows directly with the binomial multiplier.`,
          vars: { numRows },
          pseudoLine: 8,
          cppLine: 14,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: tri
        });

        return steps;
      }
    }
  ],
  slips: [
    'Writing `val *= (r - c + 1) / c` in C++ — integer division truncates `(r - c + 1) / c` to $0$ whenever $c > r - c + 1$. Always multiply first: `val = val * (r - c + 1) / c`.',
    'Starting the interior loop at `c = 0` instead of `c = 1`, which accesses `tri[r - 1][-1]` out of bounds.',
    'Using `c <= r` instead of `c < r` in the row-addition loop, which reads past the end of `tri[r - 1]`.'
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'The first $n$ rows contain $1 + 2 + \\dots + n = \\frac{n(n + 1)}{2}$ entries, and each entry is computed in $O(1)$ time.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the triangle returned as output, only a few loop variables are needed.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pascals-triangle-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascals-triangle-first-n-rows'
  }
};
