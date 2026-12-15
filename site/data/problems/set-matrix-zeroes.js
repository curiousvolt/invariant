import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'set-matrix-zeroes',
  topic: 'arrays',
  title: 'Set Matrix Zeroes',
  summary: 'If any cell in an $m \\times n$ matrix is $0$, set its entire row and entire column to $0$ in place.',
  defaultInput: [
    [1, 2, 3, 4],
    [5, 0, 7, 8],
    [0, 10, 11, 12]
  ],
  makeInput() {
    const m = 2 + Math.floor(Math.random() * 3);
    const n = 2 + Math.floor(Math.random() * 3);
    const mat = [];
    for (let r = 0; r < m; r++) {
      const row = [];
      for (let c = 0; c < n; c++) {
        if (Math.random() < 0.18) row.push(0);
        else {
          let v = Math.floor(Math.random() * 19) - 9;
          if (v === 0) v = 1;
          row.push(v);
        }
      }
      mat.push(row);
    }
    return mat;
  },
  expected(matrix) {
    const m = matrix.length;
    const n = m > 0 ? matrix[0].length : 0;
    const rowZ = new Array(m).fill(false);
    const colZ = new Array(n).fill(false);
    for (let r = 0; r < m; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 0) {
          rowZ[r] = true;
          colZ[c] = true;
        }
      }
    }
    return matrix.map((row, r) => row.map((v, c) => (rowZ[r] || colZ[c] ? 0 : v)));
  },
  art: {
    // Shows: a 4x3 grid with a clay zero cell sending horizontal and vertical beams to zero its row and column
    why:
      box(42, 16, 136, 84, 'sand', 6) +
      box(46, 46, 128, 22, 'sage', 4) +
      box(86, 20, 28, 76, 'sage', 4) +
      box(86, 46, 28, 22, 'clay', 4) +
      label(100, 61, '0') +
      travel('M100 57H170', 'clay', '2.4s') +
      travel('M100 57V94', 'clay', '2.4s') +
      label(110, 116, 'one 0 clears its row & col'),
    // Shows: the first row and first column highlighted as built-in sticky-note markers plus a separate col0 badge
    story:
      box(46, 22, 128, 76, 'sand', 6) +
      box(50, 26, 120, 18, 'blue', 4) +
      box(50, 46, 24, 48, 'sage', 4) +
      box(14, 46, 26, 22, 'clay', 4) +
      label(27, 61, 'c0') +
      label(110, 39, 'col markers') +
      label(122, 74, 'interior') +
      L('M40 57H50') +
      label(110, 114, 'reuse row 0 & col 0 as flags'),
    // Shows: a grid with a newly written 0 spreading to another row, asking what happens if you zero immediately during the scan
    guess:
      box(48, 20, 124, 74, 'sand', 6) +
      box(54, 26, 26, 20, 'clay', 4) +
      label(67, 40, '0') +
      box(84, 26, 26, 20, 'clay', 4) +
      label(97, 40, '0*') +
      box(114, 26, 26, 20, 'clay', 4) +
      label(127, 40, '0*') +
      L('M97 48V86M127 48V86', 'stroke-dasharray="3 3"') +
      dot(97, 86, 'clay', 3.5) +
      dot(127, 86, 'clay', 3.5) +
      label(110, 112, 'what if you zero on sight?')
  },
  cppTest: [
    '#include <vector>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> m) {',
    '    if (m.empty() || m[0].empty()) return m;',
    '    int R = static_cast<int>(m.size()), C = static_cast<int>(m[0].size());',
    '    vector<bool> rz(R, false), cz(C, false);',
    '    for (int r = 0; r < R; ++r)',
    '      for (int c = 0; c < C; ++c)',
    '        if (m[r][c] == 0) { rz[r] = true; cz[c] = true; }',
    '    for (int r = 0; r < R; ++r)',
    '      for (int c = 0; c < C; ++c)',
    '        if (rz[r] || cz[c]) m[r][c] = 0;',
    '    return m;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {',
    '    {},',
    '    {{0}},',
    '    {{5}},',
    '    {{1, 2}, {0, 3}},',
    '    {{1, 0}, {2, 3}},',
    '    {{0, 1}, {2, 3}},',
    '    {{-1, -2, -3}, {-4, -5, -6}},',
    '    {{1, 2, 3, 4}, {5, 0, 7, 8}, {0, 10, 11, 12}}',
    '  };',
    '  for (auto m : fixed) {',
    '    auto want = ref(m);',
    '    setZeroes(m);',
    '    if (m != want) return 1;',
    '  }',
    '  for (int t = 0; t < 120; ++t) {',
    '    int R = 1 + rand() % 7, C = 1 + rand() % 7;',
    '    vector<vector<int>> m(R, vector<int>(C));',
    '    for (int r = 0; r < R; ++r)',
    '      for (int c = 0; c < C; ++c)',
    '        m[r][c] = (rand() % 6 == 0) ? 0 : ((rand() % 19) - 9);',
    '    auto want = ref(m);',
    '    setZeroes(m);',
    '    if (m != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Separating "mark what needs changing" from "apply the changes" prevents a chain reaction — and hiding markers inside the matrix border cuts extra memory to $O(1)$.',
    uses: [
      {
        title: 'Two-phase grid updates',
        detail: 'Simulations and cellular automata read the current state before writing the next state so new edits never corrupt unread neighbors.'
      },
      {
        title: 'In-place metadata storage',
        detail: 'Reusing cells whose values are already doomed to become $0$ is a classic way to store flags with zero extra allocation.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Why can row `0` and column `0` safely act as scratchpads? Because if any cell `(r, c)` is `0`, then `matrix[r][0]` and `matrix[0][c]` were going to be overwritten with `0` anyway! The only wrinkle is corner `(0, 0)`, which belongs to both row `0` and column `0` — so one extra boolean `col0` breaks the tie.'
  },
  guessFirst: {
    question: 'Suppose you scan a matrix containing a single `0` at `(0, 0)` and immediately zero out its row and column on the spot as you go. What happens by the time the scan finishes?',
    choices: [
      'Every single cell in the entire matrix turns into `0`',
      'Only row `0` and column `0` become `0`',
      'Only cells after `(0, 0)` in row `0` become `0`'
    ],
    correctIndex: 0,
    explanation: 'Zeroing row `0` writes brand-new `0`s into every column `1..n - 1`. When the scan visits those newly written `0`s, it cannot tell them apart from original `0`s and wipes out every column in the matrix!'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'marker-arrays',
      name: 'Row & col marker arrays',
      wasteful: null,
      idea: 'Keep two boolean arrays `rowZero[m]` and `colZero[n]`. Pass 1 scans the matrix and marks `rowZero[r]` and `colZero[c]` whenever `matrix[r][c] == 0`. Pass 2 zeroes every cell whose row or column is marked.',
      hasCallStack: false,
      pseudo: [
        'rowZero = array of m false, colZero = array of n false',
        'for r from 0 to m - 1:',
        '  for c from 0 to n - 1:',
        '    if matrix[r][c] == 0:',
        '      rowZero[r] = true, colZero[c] = true',
        'for r from 0 to m - 1:',
        '  for c from 0 to n - 1:',
        '    if rowZero[r] or colZero[c]:',
        '      matrix[r][c] = 0'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void setZeroes(vector<vector<int>>& matrix) {',
        '    if (matrix.empty() || matrix[0].empty()) return;',
        '    int m = static_cast<int>(matrix.size());',
        '    int n = static_cast<int>(matrix[0].size());',
        '    vector<bool> rowZero(m, false);',
        '    vector<bool> colZero(n, false);',
        '    for (int r = 0; r < m; ++r) {',
        '        for (int c = 0; c < n; ++c) {',
        '            if (matrix[r][c] == 0) {',
        '                rowZero[r] = true;',
        '                colZero[c] = true;',
        '            }',
        '        }',
        '    }',
        '    for (int r = 0; r < m; ++r) {',
        '        for (int c = 0; c < n; ++c) {',
        '            if (rowZero[r] || colZero[c]) {',
        '                matrix[r][c] = 0;',
        '            }',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do we stop newly written zeros from triggering extra zeroing?',
          answer: 'Do it in two passes: first record which rows and columns contain an original zero, then wipe those rows and columns afterward.',
          code: [
            'pass 1: note every row and col that has a 0; pass 2: zero marked rows and cols'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two full scans)',
          question: 'What loops drive the two passes?',
          answer: 'Two identical nested scans over all `r` in `0..m - 1` and `c` in `0..n - 1` — one to mark, one to overwrite.',
          code: [
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    mark row r and col c if matrix[r][c] == 0',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    zero matrix[r][c] if its row or col was marked'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `matrix[r][c] == 0` in Pass 1, what do we record?',
          answer: 'Set both `rowZero[r] = true` and `colZero[c] = true`.',
          code: [
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      rowZero[r] = true, colZero[c] = true',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    zero matrix[r][c] if its row or col was marked'
          ],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What marker arrays do we allocate before Pass 1?',
          answer: '`rowZero` of length `m` (all `false`) and `colZero` of length `n` (all `false`).',
          code: [
            'rowZero = array of m false, colZero = array of n false',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      rowZero[r] = true, colZero[c] = true',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    zero matrix[r][c] if its row or col was marked'
          ],
          added: [0]
        },
        {
          label: '5. The decision (Pass 2 condition)',
          question: 'When does Pass 2 overwrite `matrix[r][c]` with `0`?',
          answer: 'Whenever `rowZero[r] or colZero[c]` is true.',
          code: [
            'rowZero = array of m false, colZero = array of n false',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      rowZero[r] = true, colZero[c] = true',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if rowZero[r] or colZero[c]:',
            '      matrix[r][c] = 0'
          ],
          added: [7, 8]
        },
        {
          label: '6. The edges (no zeros & empty matrix)',
          question: 'What if the matrix has no zeros at all, or is empty?',
          answer: 'If empty, return early. If there are no zeros, both marker arrays stay all `false` and Pass 2 leaves every cell untouched.',
          code: [
            'rowZero = array of m false, colZero = array of n false',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      rowZero[r] = true, colZero[c] = true',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if rowZero[r] or colZero[c]:',
            '      matrix[r][c] = 0'
          ],
          added: [0]
        }
      ],
      generateSteps(matrix) {
        const m = matrix.length;
        const n = m > 0 ? matrix[0].length : 0;
        const grid = matrix.map((row, r) =>
          row.map((val, c) => ({ id: `z-${r}-${c}`, val }))
        );
        const rowZero = new Array(m).fill(false);
        const colZero = new Array(n).fill(false);
        const steps = [];
        const snapGrid = () => grid.map((row) => row.map((cell) => ({ ...cell })));
        const makeTrays = (actR = [], actC = []) => [
          {
            label: 'rowZero',
            items: rowZero.map((flag, r) => ({ id: `rz-${r}`, val: flag ? 'T' : 'F' })),
            active: actR
          },
          {
            label: 'colZero',
            items: colZero.map((flag, c) => ({ id: `cz-${c}`, val: flag ? 'T' : 'F' })),
            active: actC
          }
        ];

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: [] },
          trays: makeTrays(),
          say: `Pass 1: scan the $${m} \\times ${n}$ matrix and record which rows and columns contain a 0.`,
          vars: { m, n, pass: 1 },
          pseudoLine: 0,
          cppLine: [7, 8],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (grid[r][c].val === 0) {
              rowZero[r] = true;
              colZero[c] = true;
              steps.push({
                items: [],
                grid: { rows: snapGrid(), active: [[r, c]], done: [] },
                trays: makeTrays([r], [c]),
                say: `Found 0 at (${r}, ${c}): mark rowZero[${r}] = T and colZero[${c}] = T.`,
                vars: { pass: 1, r, c },
                pseudoLine: [3, 4],
                cppLine: [11, 12, 13],
                active: [],
                compare: [],
                swapping: [],
                sorted: [],
                special: {}
              });
            }
          }
        }

        const done = [];
        const snapDone = () => done.map((p) => [...p]);
        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: [] },
          trays: makeTrays(),
          say: 'Pass 2: zero every cell whose row or column is marked T.',
          vars: { m, n, pass: 2 },
          pseudoLine: 5,
          cppLine: 17,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (rowZero[r] || colZero[c]) {
              const was = grid[r][c].val;
              grid[r][c] = { id: grid[r][c].id, val: 0 };
              done.push([r, c]);
              if (was !== 0) {
                steps.push({
                  items: [],
                  grid: { rows: snapGrid(), active: [[r, c]], done: snapDone() },
                  trays: makeTrays(rowZero[r] ? [r] : [], colZero[c] ? [c] : []),
                  say: `Cell (${r}, ${c}) is in a marked row/col: change ${was} to 0.`,
                  vars: { pass: 2, r, c },
                  pseudoLine: [7, 8],
                  cppLine: [19, 20],
                  active: [],
                  compare: [],
                  swapping: [],
                  sorted: [],
                  special: {}
                });
              }
            }
          }
        }

        const result = grid.map((row) => row.map((cell) => cell.val));
        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: snapDone() },
          trays: makeTrays(),
          say: 'All marked rows and columns have been set to 0!',
          vars: { m, n },
          pseudoLine: 8,
          cppLine: 24,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result
        });

        return steps;
      }
    },
    {
      id: 'first-row-col-markers',
      name: 'First row & col as markers',
      wasteful: 'Separate `rowZero` and `colZero` arrays use $O(m + n)$ extra memory even though row `0` and column `0` can hold those exact same flags.',
      idea: 'Use `matrix[r][0]` to mark row `r` and `matrix[0][c]` ($c > 0$) to mark column `c`, plus one boolean `col0` for column `0`. Zero interior cells first, then row `0` (if `matrix[0][0] == 0`), then column `0` (if `col0`).',
      hasCallStack: false,
      pseudo: [
        'col0 = false',
        'for r from 0 to m - 1:',
        '  for c from 0 to n - 1:',
        '    if matrix[r][c] == 0:',
        '      matrix[r][0] = 0',
        '      if c == 0: col0 = true else: matrix[0][c] = 0',
        'for r from 1 to m - 1:',
        '  for c from 1 to n - 1:',
        '    if matrix[r][0] == 0 or matrix[0][c] == 0:',
        '      matrix[r][c] = 0',
        'if matrix[0][0] == 0: set all of row 0 to 0',
        'if col0: set all of col 0 to 0'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void setZeroes(vector<vector<int>>& matrix) {',
        '    if (matrix.empty() || matrix[0].empty()) return;',
        '    int m = static_cast<int>(matrix.size());',
        '    int n = static_cast<int>(matrix[0].size());',
        '    bool col0 = false;',
        '    for (int r = 0; r < m; ++r) {',
        '        for (int c = 0; c < n; ++c) {',
        '            if (matrix[r][c] == 0) {',
        '                matrix[r][0] = 0;',
        '                if (c == 0) col0 = true;',
        '                else matrix[0][c] = 0;',
        '            }',
        '        }',
        '    }',
        '    for (int r = 1; r < m; ++r) {',
        '        for (int c = 1; c < n; ++c) {',
        '            if (matrix[r][0] == 0 || matrix[0][c] == 0) {',
        '                matrix[r][c] = 0;',
        '            }',
        '        }',
        '    }',
        '    if (matrix[0][0] == 0) {',
        '        for (int c = 0; c < n; ++c) matrix[0][c] = 0;',
        '    }',
        '    if (col0) {',
        '        for (int r = 0; r < m; ++r) matrix[r][0] = 0;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where can we store the row and column flags without allocating extra arrays?',
          answer: 'Store each row\'s flag in column `0` (`matrix[r][0]`) and each column\'s flag in row `0` (`matrix[0][c]`), with one extra boolean `col0` for column `0`.',
          code: [
            'store row flags in col 0 and col flags in row 0 (plus col0), then zero interior, row 0, and col 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (mark pass + interior pass)',
          question: 'Why must we zero the interior (`r >= 1, c >= 1`) BEFORE zeroing row `0` and column `0`?',
          answer: 'Because row `0` and column `0` hold our markers — wiping them first would erase the flags needed by the interior cells.',
          code: [
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    record zeros into row 0, col 0, and col0',
            'for r from 1 to m - 1:',
            '  for c from 1 to n - 1:',
            '    zero interior cell if its border marker is 0'
          ],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When `matrix[r][c] == 0`, which two markers get updated?',
          answer: 'Always set `matrix[r][0] = 0`; if `c == 0` set `col0 = true`, otherwise set `matrix[0][c] = 0`.',
          code: [
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      matrix[r][0] = 0',
            '      if c == 0: col0 = true else: matrix[0][c] = 0',
            'for r from 1 to m - 1:',
            '  for c from 1 to n - 1:',
            '    if matrix[r][0] == 0 or matrix[0][c] == 0:',
            '      matrix[r][c] = 0'
          ],
          added: [2, 3, 4, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does `matrix[0][0]` alone fail to distinguish "row 0 has a zero" from "col 0 has a zero"?',
          answer: 'Corner `(0, 0)` sits in both row `0` and col `0`. Keeping `matrix[0][0]` for row `0` and initializing `col0 = false` for col `0` separates them.',
          code: [
            'col0 = false',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      matrix[r][0] = 0',
            '      if c == 0: col0 = true else: matrix[0][c] = 0',
            'for r from 1 to m - 1:',
            '  for c from 1 to n - 1:',
            '    if matrix[r][0] == 0 or matrix[0][c] == 0:',
            '      matrix[r][c] = 0'
          ],
          added: [0]
        },
        {
          label: '5. The decision (order of border cleanup)',
          question: 'Between zeroing row `0` and zeroing column `0`, which MUST come first?',
          answer: 'Row `0` must come first (checking `matrix[0][0] == 0`), because zeroing column `0` overwrites `matrix[0][0]` with `0`.',
          code: [
            'col0 = false',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      matrix[r][0] = 0',
            '      if c == 0: col0 = true else: matrix[0][c] = 0',
            'for r from 1 to m - 1:',
            '  for c from 1 to n - 1:',
            '    if matrix[r][0] == 0 or matrix[0][c] == 0:',
            '      matrix[r][c] = 0',
            'if matrix[0][0] == 0: set all of row 0 to 0',
            'if col0: set all of col 0 to 0'
          ],
          added: [10, 11]
        },
        {
          label: '6. The edges (1-row, 1-col, empty)',
          question: 'What happens on a $1 \\times n$ or $m \\times 1$ matrix?',
          answer: 'The interior loop (`r >= 1, c >= 1`) runs 0 times, and the final two border checks handle row `0` and col `0` cleanly.',
          code: [
            'col0 = false',
            'for r from 0 to m - 1:',
            '  for c from 0 to n - 1:',
            '    if matrix[r][c] == 0:',
            '      matrix[r][0] = 0',
            '      if c == 0: col0 = true else: matrix[0][c] = 0',
            'for r from 1 to m - 1:',
            '  for c from 1 to n - 1:',
            '    if matrix[r][0] == 0 or matrix[0][c] == 0:',
            '      matrix[r][c] = 0',
            'if matrix[0][0] == 0: set all of row 0 to 0',
            'if col0: set all of col 0 to 0'
          ],
          added: [6, 7]
        }
      ],
      generateSteps(matrix) {
        const m = matrix.length;
        const n = m > 0 ? matrix[0].length : 0;
        const grid = matrix.map((row, r) =>
          row.map((val, c) => ({ id: `i-${r}-${c}`, val }))
        );
        const steps = [];
        const snapGrid = () => grid.map((row) => row.map((cell) => ({ ...cell })));
        let col0 = false;

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: [] },
          say: 'Use row 0 and col 0 as built-in markers, plus `col0 = false` for column 0.',
          vars: { m, n, col0: 'false' },
          pseudoLine: 0,
          cppLine: 7,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (grid[r][c].val === 0) {
              grid[r][0] = { id: grid[r][0].id, val: 0 };
              if (c === 0) {
                col0 = true;
              } else {
                grid[0][c] = { id: grid[0][c].id, val: 0 };
              }
              steps.push({
                items: [],
                grid: {
                  rows: snapGrid(),
                  active: c === 0 ? [[r, c], [r, 0]] : [[r, c], [r, 0], [0, c]],
                  done: []
                },
                say: c === 0
                  ? `Zero at (${r}, 0): mark matrix[${r}][0] = 0 and set col0 = true.`
                  : `Zero at (${r}, ${c}): stamp markers at (${r}, 0) and (0, ${c}).`,
                vars: { r, c, col0: String(col0) },
                pseudoLine: [3, 4, 5],
                cppLine: c === 0 ? [10, 11, 12] : [10, 11, 13],
                active: [],
                compare: [],
                swapping: [],
                sorted: [],
                special: {}
              });
            }
          }
        }

        const done = [];
        const snapDone = () => done.map((p) => [...p]);
        for (let r = 1; r < m; r++) {
          for (let c = 1; c < n; c++) {
            if (grid[r][0].val === 0 || grid[0][c].val === 0) {
              const was = grid[r][c].val;
              grid[r][c] = { id: grid[r][c].id, val: 0 };
              done.push([r, c]);
              if (was !== 0) {
                steps.push({
                  items: [],
                  grid: { rows: snapGrid(), active: [[r, c]], done: snapDone() },
                  say: `Interior (${r}, ${c}): border marker is 0, so change ${was} to 0.`,
                  vars: { r, c, col0: String(col0) },
                  pseudoLine: [8, 9],
                  cppLine: [19, 20],
                  active: [],
                  compare: [],
                  swapping: [],
                  sorted: [],
                  special: {}
                });
              }
            }
          }
        }

        if (m > 0 && n > 0 && grid[0][0].val === 0) {
          for (let c = 0; c < n; c++) {
            grid[0][c] = { id: grid[0][c].id, val: 0 };
            done.push([0, c]);
          }
          steps.push({
            items: [],
            grid: {
              rows: snapGrid(),
              active: Array.from({ length: n }, (_, c) => [0, c]),
              done: snapDone()
            },
            say: 'matrix[0][0] == 0, so zero out all of row 0.',
            vars: { col0: String(col0) },
            pseudoLine: 10,
            cppLine: [24, 25],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
        }

        if (col0) {
          for (let r = 0; r < m; r++) {
            grid[r][0] = { id: grid[r][0].id, val: 0 };
            done.push([r, 0]);
          }
          steps.push({
            items: [],
            grid: {
              rows: snapGrid(),
              active: Array.from({ length: m }, (_, r) => [r, 0]),
              done: snapDone()
            },
            say: 'col0 is true, so zero out all of column 0.',
            vars: { col0: 'true' },
            pseudoLine: 11,
            cppLine: [27, 28],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
        }

        const result = grid.map((row) => row.map((cell) => cell.val));
        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: snapDone() },
          say: 'Done in place using $O(1)$ extra space!',
          vars: { m, n, col0: String(col0) },
          pseudoLine: 11,
          cppLine: 30,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Zeroing rows and columns immediately while scanning, which turns newly written `0`s into triggers that wipe out the whole matrix.',
    'Zeroing column `0` before checking `matrix[0][0] == 0` for row `0` — that overwrites `matrix[0][0]` and falsely zeroes row `0`.',
    'Using `matrix[0][0]` for both row `0` and column `0` without a separate `col0` flag.'
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Two full passes over the matrix plus two short border sweeps touch each cell a constant number of times.',
    space: '$O(1)$ extra',
    spaceExplain: 'Reusing row `0` and column `0` as markers requires only one extra boolean `col0`.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/set-matrix-zeroes',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/set-matrix-zeroes'
  }
};
