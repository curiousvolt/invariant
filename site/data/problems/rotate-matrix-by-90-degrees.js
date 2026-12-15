import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'rotate-matrix-by-90-degrees',
  topic: 'arrays',
  title: 'Rotate matrix by 90 degrees',
  summary: 'Rotate an $n \\times n$ square matrix $90^\\circ$ clockwise in place, without allocating a second matrix.',
  defaultInput: [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9]
  ],
  makeInput() {
    const n = 2 + Math.floor(Math.random() * 3);
    const mat = [];
    let v = 1;
    for (let r = 0; r < n; r++) {
      const row = [];
      for (let c = 0; c < n; c++) row.push(v++);
      mat.push(row);
    }
    return mat;
  },
  expected(matrix) {
    const n = matrix.length;
    const out = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        out[c][n - 1 - r] = matrix[r][c];
      }
    }
    return out;
  },
  art: {
    // Shows: a square matrix turning 90 degrees clockwise so the top row becomes the right column
    why:
      box(24, 24, 64, 64, 'sand', 6) +
      box(28, 28, 56, 16, 'sage', 4) +
      label(56, 40, 'top row') +
      L('M96 56Q110 40 124 56') +
      L('M120 50L124 56L117 57') +
      travel('M96 56Q110 40 124 56', 'clay', '2.6s') +
      box(132, 24, 64, 64, 'sand', 6) +
      box(176, 28, 16, 56, 'sage', 4) +
      label(110, 112, 'top row -> right col'),
    // Shows: two reflections (diagonal flip then horizontal flip) combining into a 90-degree clockwise turn
    story:
      box(20, 26, 48, 48, 'blue', 6) +
      L('M22 28L66 72', 'stroke-dasharray="3 3"') +
      label(44, 88, 'transpose') +
      L('M74 50H90') +
      dot(90, 50, 'clay', 3.5) +
      box(96, 26, 48, 48, 'sage', 6) +
      L('M120 28V72', 'stroke-dasharray="3 3"') +
      label(120, 88, 'reverse') +
      L('M150 50H166') +
      dot(166, 50, 'clay', 3.5) +
      box(172, 26, 36, 48, 'clay', 6) +
      label(190, 54, '90°') +
      label(110, 114, '2 flips = 1 rotation'),
    // Shows: a 3x3 grid with upper triangle shaded and a ? asking what happens if you swap every (r, c) instead of only c > r
    guess:
      box(68, 18, 26, 24, 'sand') +
      box(97, 18, 26, 24, 'sage') +
      box(126, 18, 26, 24, 'sage') +
      box(68, 45, 26, 24, 'clay') +
      box(97, 45, 26, 24, 'sand') +
      box(126, 45, 26, 24, 'sage') +
      box(68, 72, 26, 24, 'clay') +
      box(97, 72, 26, 24, 'clay') +
      box(126, 72, 26, 24, 'sand') +
      L('M68 18L152 96', 'stroke-dasharray="3 3"') +
      label(110, 116, 'swap all pairs vs c > r?')
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> m) {',
    '    int n = static_cast<int>(m.size());',
    '    vector<vector<int>> out(n, vector<int>(n));',
    '    for (int r = 0; r < n; ++r)',
    '      for (int c = 0; c < n; ++c) out[c][n - 1 - r] = m[r][c];',
    '    return out;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {',
    '    {},',
    '    {{7}},',
    '    {{1, 2}, {3, 4}},',
    '    {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},',
    '    {{-5, 0, -5}, {2, -1, 2}, {9, 9, -3}}',
    '  };',
    '  for (auto m : fixed) {',
    '    auto want = ref(m);',
    '    rotate(m);',
    '    if (m != want) return 1;',
    '  }',
    '  for (int t = 0; t < 100; ++t) {',
    '    int n = 1 + rand() % 8;',
    '    vector<vector<int>> m(n, vector<int>(n));',
    '    for (int r = 0; r < n; ++r)',
    '      for (int c = 0; c < n; ++c) m[r][c] = (rand() % 41) - 20;',
    '    auto want = ref(m);',
    '    rotate(m);',
    '    if (m != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Decomposing a $90^\\circ$ rotation into two simple reflections turns tricky four-way index juggling into two short, in-place loops.',
    uses: [
      {
        title: 'Image and camera orientation',
        detail: 'Rotating photos or sensor buffers by $90^\\circ$ in place avoids allocating a second multi-megabyte pixel buffer.'
      },
      {
        title: 'Geometric transformations',
        detail: 'Composing reflections (diagonal flip + horizontal flip) is a standard way to build rotations in graphics and linear algebra.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Every rotation in the plane can be written as two reflections across lines meeting at half the rotation angle. For a $90^\\circ$ clockwise turn, reflect first across the main diagonal (`(r, c) <-> (c, r)` — the transpose) and then across the vertical center line (reversing each row). Together they move `(r, c)` to `(c, r)` and then to `(c, n - 1 - r)` using only pairwise swaps.'
  },
  guessFirst: {
    question: 'During the transpose step, suppose you loop `r` from `0` to `n - 1` and `c` from `0` to `n - 1` (instead of `c` from `r + 1` to `n - 1`) and swap `matrix[r][c]` with `matrix[c][r]`. What does the matrix look like at the end?',
    choices: [
      'Unchanged — every off-diagonal pair gets swapped twice and lands right back where it started',
      'Transposed twice into a $180^\\circ$ rotation',
      'Out-of-bounds crash on the last row'
    ],
    correctIndex: 0,
    explanation: 'Visiting both `(r, c)` and `(c, r)` swaps those two cells once when `r < c` and swaps them right back when `r > c`. Restricting the inner loop to `c` from `r + 1` to `n - 1` touches each off-diagonal pair exactly once.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'extra-matrix',
      name: 'Copy to new matrix',
      wasteful: null,
      idea: 'Allocate a fresh $n \\times n$ matrix `out`. Copy each cell `(r, c)` into `out[c][n - 1 - r]`, then copy `out` back into `matrix`.',
      hasCallStack: false,
      pseudo: [
        'out = n x n grid of zeros',
        'for r from 0 to n - 1:',
        '  for c from 0 to n - 1:',
        '    out[c][n - 1 - r] = matrix[r][c]',
        'matrix = out'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void rotate(vector<vector<int>>& matrix) {',
        '    int n = static_cast<int>(matrix.size());',
        '    vector<vector<int>> out(n, vector<int>(n));',
        '    for (int r = 0; r < n; ++r) {',
        '        for (int c = 0; c < n; ++c) {',
        '            out[c][n - 1 - r] = matrix[r][c];',
        '        }',
        '    }',
        '    matrix = out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When a square matrix turns $90^\\circ$ clockwise, where does row `r` go?',
          answer: 'Row `r` becomes column `n - 1 - r` (top row becomes the rightmost column), reading top to bottom.',
          code: [
            'copy each cell (r, c) into its rotated spot in a new matrix'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (nested loops)',
          question: 'How do we visit every cell of the $n \\times n$ matrix?',
          answer: 'Two nested loops: `r` from `0` to `n - 1` and `c` from `0` to `n - 1`.',
          code: [
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    place matrix[r][c] into its new coordinates in out'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the exact destination row and column for `(r, c)`?',
          answer: 'Its old column `c` becomes its new row, and `n - 1 - r` becomes its new column: `out[c][n - 1 - r] = matrix[r][c]`.',
          code: [
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    out[c][n - 1 - r] = matrix[r][c]'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do we write into a separate `out` matrix instead of directly into `matrix`?',
          answer: 'Writing directly into `matrix[c][n - 1 - r]` would overwrite a value we have not read yet, so we allocate `out = n x n grid of zeros` first.',
          code: [
            'out = n x n grid of zeros',
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    out[c][n - 1 - r] = matrix[r][c]'
          ],
          added: [0]
        },
        {
          label: '5. The decision (copy back)',
          question: 'After filling every cell of `out`, how do we finish an in-place API?',
          answer: 'Replace `matrix` with `out` (`matrix = out`).',
          code: [
            'out = n x n grid of zeros',
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    out[c][n - 1 - r] = matrix[r][c]',
            'matrix = out'
          ],
          added: [4]
        },
        {
          label: '6. The edges (0x0 and 1x1)',
          question: 'What happens if `n = 0` or `n = 1`?',
          answer: 'For `n = 0`, both loops skip; for `n = 1`, `out[0][0] = matrix[0][0]`, leaving the single cell unchanged.',
          code: [
            'out = n x n grid of zeros',
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    out[c][n - 1 - r] = matrix[r][c]',
            'matrix = out'
          ],
          added: [1, 2]
        }
      ],
      generateSteps(matrix) {
        const n = matrix.length;
        const out = Array.from({ length: n }, () => new Array(n).fill(0));
        const gridRows = Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, c) => ({ id: `o-${r}-${c}`, val: '·' }))
        );
        const done = [];
        const steps = [];
        const snapGrid = () => gridRows.map((row) => row.map((cell) => ({ ...cell })));
        const snapDone = () => done.map((p) => [...p]);

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: [] },
          say: `Allocate an empty $${n} \\times ${n}$ grid \`out\`. Each cell \`(r, c)\` will land at \`(c, n - 1 - r)\`.`,
          vars: { n },
          pseudoLine: 0,
          cppLine: 5,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const nr = c;
            const nc = n - 1 - r;
            const val = matrix[r][c];
            out[nr][nc] = val;
            gridRows[nr][nc] = { id: `o-${nr}-${nc}`, val };
            steps.push({
              items: [],
              grid: { rows: snapGrid(), active: [[nr, nc]], done: snapDone() },
              say: `Place matrix[${r}][${c}] (${val}) into out[${nr}][${nc}].`,
              vars: { n, r, c, nr, nc },
              pseudoLine: 3,
              cppLine: 8,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              note: `(${r}, ${c}) -> (${nr}, ${nc})`,
              special: {}
            });
            done.push([nr, nc]);
          }
        }

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: snapDone() },
          say: 'Copy `out` back into `matrix`. Rotation complete!',
          vars: { n },
          pseudoLine: 4,
          cppLine: 11,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result: out
        });

        return steps;
      }
    },
    {
      id: 'transpose-reverse',
      name: 'Transpose & reverse rows',
      wasteful: 'Allocating a second $n \\times n$ matrix uses $O(n^2)$ extra memory when two in-place reflections achieve the exact same turn.',
      idea: 'First transpose the matrix in place by swapping `(r, c)` with `(c, r)` for every `c > r`. Then reverse every row from left to right.',
      hasCallStack: false,
      pseudo: [
        'for r from 0 to n - 1:',
        '  for c from r + 1 to n - 1:',
        '    swap matrix[r][c] and matrix[c][r]',
        'for r from 0 to n - 1:',
        '  reverse matrix[r]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void rotate(vector<vector<int>>& matrix) {',
        '    int n = static_cast<int>(matrix.size());',
        '    for (int r = 0; r < n; ++r) {',
        '        for (int c = r + 1; c < n; ++c) {',
        '            swap(matrix[r][c], matrix[c][r]);',
        '        }',
        '    }',
        '    for (int r = 0; r < n; ++r) {',
        '        reverse(matrix[r].begin(), matrix[r].end());',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can two simple in-place flips produce a $90^\\circ$ clockwise rotation?',
          answer: 'Flip across the main diagonal (transpose), then flip each row left-to-right (reverse).',
          code: [
            'transpose the matrix across its main diagonal, then reverse every row'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (two phases)',
          question: 'What are the two separate loop phases?',
          answer: 'Phase 1 loops over upper-triangle pairs `(r, c)` to transpose; Phase 2 loops over every row `r` to reverse it.',
          code: [
            'for r from 0 to n - 1:',
            '  swap upper-triangle pairs in row r',
            'for r from 0 to n - 1:',
            '  reverse matrix[r]'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Inside Phase 1, which two cells get swapped?',
          answer: '`matrix[r][c]` and `matrix[c][r]`, moving each element across the main diagonal.',
          code: [
            'for r from 0 to n - 1:',
            '  for c from r + 1 to n - 1:',
            '    swap matrix[r][c] and matrix[c][r]',
            'for r from 0 to n - 1:',
            '  reverse matrix[r]'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does the transpose inner loop start at `c = r + 1` instead of `c = 0`?',
          answer: 'Diagonal cells (`c == r`) stay put, and starting at `r + 1` ensures each off-diagonal pair is swapped once instead of twice.',
          code: [
            'for r from 0 to n - 1:',
            '  for c from r + 1 to n - 1:',
            '    swap matrix[r][c] and matrix[c][r]',
            'for r from 0 to n - 1:',
            '  reverse matrix[r]'
          ],
          added: [1]
        },
        {
          label: '5. The decision (why order matches 90° clockwise)',
          question: 'Trace cell `(r, c)` through both phases: where does it end up?',
          answer: 'Transpose moves `(r, c) -> (c, r)`; reversing row `c` moves column `r` to `n - 1 - r`, landing at `(c, n - 1 - r)` — exact $90^\\circ$ clockwise.',
          code: [
            'for r from 0 to n - 1:',
            '  for c from r + 1 to n - 1:',
            '    swap matrix[r][c] and matrix[c][r]',
            'for r from 0 to n - 1:',
            '  reverse matrix[r]'
          ],
          added: [2, 4]
        },
        {
          label: '6. The edges (0x0 and 1x1)',
          question: 'Does this work cleanly on $0 \\times 0$ or $1 \\times 1$ matrices?',
          answer: 'Yes: when $n \\le 1$, `c = r + 1` is never `< n` and reversing a $1$-element row is a no-op.',
          code: [
            'for r from 0 to n - 1:',
            '  for c from r + 1 to n - 1:',
            '    swap matrix[r][c] and matrix[c][r]',
            'for r from 0 to n - 1:',
            '  reverse matrix[r]'
          ],
          added: [0, 3]
        }
      ],
      generateSteps(matrix) {
        const n = matrix.length;
        const grid = matrix.map((row, r) =>
          row.map((val, c) => ({ id: `m-${r}-${c}`, val }))
        );
        const steps = [];
        const snapGrid = () => grid.map((row) => row.map((cell) => ({ ...cell })));

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: [] },
          say: `Start with a $${n} \\times ${n}$ matrix. Phase 1: transpose across the main diagonal.`,
          vars: { n, phase: 'transpose' },
          pseudoLine: 0,
          cppLine: 6,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let r = 0; r < n; r++) {
          for (let c = r + 1; c < n; c++) {
            const tmp = grid[r][c];
            grid[r][c] = grid[c][r];
            grid[c][r] = tmp;
            steps.push({
              items: [],
              grid: { rows: snapGrid(), active: [[r, c], [c, r]], done: [] },
              say: `Transpose: swap (${r}, ${c}) and (${c}, ${r}) — values ${grid[c][r].val} and ${grid[r][c].val}.`,
              vars: { n, phase: 'transpose', r, c },
              pseudoLine: [1, 2],
              cppLine: [7, 8],
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              note: `swap (${r}, ${c}) <-> (${c}, ${r})`,
              special: {}
            });
          }
        }

        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: [] },
          say: 'Transpose complete! Phase 2: reverse each row left-to-right.',
          vars: { n, phase: 'reverse' },
          pseudoLine: 3,
          cppLine: 11,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        const done = [];
        const snapDone = () => done.map((p) => [...p]);
        for (let r = 0; r < n; r++) {
          grid[r].reverse();
          const rowCoords = Array.from({ length: n }, (_, c) => [r, c]);
          steps.push({
            items: [],
            grid: { rows: snapGrid(), active: rowCoords, done: snapDone() },
            say: `Reverse row ${r}: [${grid[r].map((cell) => cell.val).join(', ')}].`,
            vars: { n, phase: 'reverse', r },
            pseudoLine: 4,
            cppLine: 12,
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });
          for (let c = 0; c < n; c++) done.push([r, c]);
        }

        const result = grid.map((row) => row.map((cell) => cell.val));
        steps.push({
          items: [],
          grid: { rows: snapGrid(), active: [], done: snapDone() },
          say: 'Rotated $90^\\circ$ clockwise in place using $O(1)$ extra space!',
          vars: { n },
          pseudoLine: 4,
          cppLine: 14,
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
    'Looping `c` from `0` to `n - 1` during transpose instead of `c = r + 1`, which swaps every pair twice and leaves the matrix unchanged.',
    'Reversing columns instead of rows after transposing — that rotates $90^\\circ$ counter-clockwise instead of clockwise.',
    'Trying to copy `matrix[c][n - 1 - r] = matrix[r][c]` directly in place without a buffer, which overwrites unread cells.'
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Transpose touches half the off-diagonal pairs and row reversal touches each cell once.',
    space: '$O(1)$ extra',
    spaceExplain: 'Transpose and reverse both swap elements directly inside `matrix`.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rotate-matrix-by-90-degrees',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/rotate-matrix-90-degrees-clockwise'
  }
};
