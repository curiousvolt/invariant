import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'rotate-matrix-by-90-degrees',
  topic: 'arrays',
  title: 'Rotate matrix by 90 degrees',
  summary: 'Turn a square grid with $n$ rows and $n$ columns a quarter turn to the right ($90^\\circ$ clockwise) inside the same grid.',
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
    hook: 'Two simple flips, done one after the other, make a quarter turn.',
    uses: [
      { title: 'Turning photos', detail: 'A picture is a grid of pixels. Turning it upright is this rotation.' },
      { title: 'Building turns from flips', detail: 'Graphics and geometry often make a rotation by combining two mirror flips.' }
    ]
  },
  story: {
    title: 'Two mirrors make a turn',
    text: 'Flipping across one mirror line and then another gives a rotation. For a quarter turn to the right, first flip across the diagonal from top left to bottom right (this is called the transpose). Then flip left to right by reversing each row. Only pairs of cells are swapped.'
  },
  guessFirst: {
    question: 'To flip a square photo across its diagonal you swap pixel `(r, c)` with `(c, r)`. You do this for **every** `r` and **every** `c`. What does the photo look like at the end?',
    choices: [
      'Turned upside down',
      'Flipped as you wanted',
      'Exactly as it started'
    ],
    correctIndex: 2,
    explanation: 'Each pair is swapped once when the loop reaches `(r, c)` and swapped back when it reaches `(c, r)`. Looping `c` from `r + 1` visits each pair only once.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'extra-matrix',
      name: 'Copy to new matrix',
      wasteful: null,
      idea: 'Make a second empty grid `out`. Copy the value at row `r`, column `c` to row `c`, column `n - 1 - r`, then put `out` back into `matrix`.',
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
          question: 'You turn a sheet of squared paper a quarter turn to the right. Where does the top row end up?',
          answer: 'It becomes the rightmost column, read from top to bottom.',
          choices: [
            { text: 'As the left column', why: 'That happens when you turn to the left.' },
            { text: 'As the bottom row', why: 'That needs a half turn.' },
            { text: 'As the right column', why: 'The top edge swings round to the right.', right: true }
          ],
          code: [
            'copy each cell (r, c) into its rotated spot in a new matrix'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which cells must be copied into the new grid?',
          answer: 'Every cell: `r` and `c` each run from `0` to `n - 1`.',
          choices: [
            { text: 'Only the outer ring', why: 'The inner cells move too.' },
            { text: 'All $n^2$ cells', why: 'Each cell has one new place.', right: true },
            { text: 'Only cells above the diagonal', why: 'This way copies, so none can be skipped.' }
          ],
          code: [
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    place matrix[r][c] into its new coordinates in out'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In a `3 x 3` grid, where does the value at row `0`, column `1` go?',
          answer: 'To row `1`, column `2`, by the rule `out[c][n - 1 - r]`.',
          choices: [
            { text: 'Row $1$, column $2$', why: 'The old column becomes the new row.', right: true },
            { text: 'Row $1$, column $0$', why: 'That is where a left turn puts it.' },
            { text: 'Row $2$, column $1$', why: 'Rows and columns do not move like that.' }
          ],
          code: [
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    out[c][n - 1 - r] = matrix[r][c]'
          ],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why not write the new value straight into `matrix`?',
          answer: 'It would cover a value you have not read yet, so a second grid `out` is used.',
          choices: [
            { text: 'C++ does not allow it', why: 'Writing to the same grid is allowed.' },
            { text: 'It would change the size of the grid', why: 'The size stays the same.' },
            { text: 'It would erase a value still needed', why: 'The target cell may not have been copied yet.', right: true }
          ],
          code: [
            'out = n x n grid of zeros',
            'for r from 0 to n - 1:',
            '  for c from 0 to n - 1:',
            '    out[c][n - 1 - r] = matrix[r][c]'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: '`out` is full. What is left to do?',
          answer: 'Put it back: `matrix = out`, so the caller sees the turned grid.',
          choices: [
            { text: 'Nothing, `out` is the answer', why: 'The caller only has matrix.' },
            { text: 'Copy `out` back into `matrix`', why: 'The task wants matrix itself to change.', right: true },
            { text: 'Turn `out` once more', why: 'It is already turned once.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens to a grid with a single cell?',
          answer: 'It is copied to the same spot, so nothing changes.',
          choices: [
            { text: 'It moves to column $1$', why: 'There is no column 1.' },
            { text: 'The loops never run', why: 'With n = 1 each loop runs once.' },
            { text: 'It stays the same', why: 'Its new place is row 0, column 0.', right: true }
          ],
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
        const gridRows = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => ({ id: `o-${r}-${c}`, val: '·' })));
        const done = [];
        const steps = [];
        const push = (active, o) => steps.push({ items: [], grid: { rows: gridRows.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push([], { say: `Make an empty $${n} \\times ${n}$ grid called out. We fill it cell by cell.`, vars: { n }, pseudoLine: 0, cppLine: 5 });

        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const nr = c;
            const nc = n - 1 - r;
            const val = matrix[r][c];
            if (asks < 3) {
              asks++;
              const wrong = [];
              for (const [a, b, why] of [[n - 1 - c, r, 'That is where a turn to the left puts it.'], [c, r, 'That only flips across the diagonal.'], [r, n - 1 - c, 'That only mirrors left to right.'], [n - 1 - r, n - 1 - c, 'That is a half turn.'], [r, c, 'That leaves it where it was.']]) {
                const text = `Row ${a}, column ${b}`;
                if (wrong.length < 2 && !(a === nr && b === nc) && !wrong.some((w) => w.text === text)) wrong.push({ text, why });
              }
              const list = [{ text: `Row ${nr}, column ${nc}`, why: 'The old column becomes the row, and the old row is counted from the right.', right: true }, ...wrong];
              const k = asks % list.length;
              push([], { say: `Next is ${val}, from row ${r}, column ${c}.`, ask: { q: `In the turned $${n} \\times ${n}$ grid, where does the value from row ${r}, column ${c} go?`, choices: list.slice(k).concat(list.slice(0, k)) }, vars: { n, r, c }, pseudoLine: 3, cppLine: 8 });
            }
            out[nr][nc] = val;
            gridRows[nr][nc] = { id: `o-${nr}-${nc}`, val };
            push([[nr, nc]], { say: `${val} from (${r}, ${c}) goes to (${nr}, ${nc}).`, vars: { n, r, c, nr, nc }, pseudoLine: 3, cppLine: 8, note: `(${r}, ${c}) -> (${nr}, ${nc})` });
            done.push([nr, nc]);
          }
        }

        push([], { say: 'Copy out back into matrix. The turn is complete.', vars: { n }, pseudoLine: 4, cppLine: 11, result: out });
        return steps;
      }
    },
    {
      id: 'transpose-reverse',
      name: 'Transpose & reverse rows',
      wasteful: 'A second grid takes as much memory as the first, when swapping cells in two passes gives the same turn.',
      idea: 'First transpose in place: swap row `r`, column `c` with row `c`, column `r` for every `c > r`. Then reverse each row.',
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
          question: 'You may only swap or mirror the grid, never copy it. Which two moves give a quarter turn to the right?',
          answer: 'Flip across the main diagonal (transpose), then reverse every row.',
          choices: [
            { text: 'Transpose, then reverse each row', why: 'Each cell lands exactly where the turn puts it.', right: true },
            { text: 'Transpose, then reverse each column', why: 'That turns the grid to the left.' },
            { text: 'Reverse each row, then reverse each column', why: 'That gives a half turn.' }
          ],
          code: [
            'transpose the matrix across its main diagonal, then reverse every row'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many separate passes does the plan need, and what does each do?',
          answer: 'Two: one swaps pairs across the diagonal, the next reverses row after row.',
          choices: [
            { text: 'One pass doing both at once', why: 'A row could be reversed before all its swaps happen.' },
            { text: 'One pass for every cell pair', why: 'Two loops cover all pairs and rows.' },
            { text: 'One pass of swaps, one of row reversals', why: 'The second flip needs the first to be complete.', right: true }
          ],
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
          question: 'In the first pass you stand at row `0`, column `2`. Which cell is its partner?',
          answer: 'Row `2`, column `0`: the same two numbers swapped round.',
          choices: [
            { text: 'Row $2$, column $0$', why: 'It is the mirror cell across the diagonal.', right: true },
            { text: 'Row $0$, column $0$', why: 'That mirrors left to right, which comes later.' },
            { text: 'Row $2$, column $2$', why: 'That is a cell on the diagonal.' }
          ],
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
          question: 'Where should the inner loop over `c` begin?',
          answer: 'At `r + 1`, so each pair is swapped once and the diagonal is left alone.',
          choices: [
            { text: 'At $0$', why: 'Every pair would be swapped back again.' },
            { text: 'At $r + 1$', why: 'Only cells above the diagonal start a swap.', right: true },
            { text: 'At $1$', why: 'Some pairs would still be swapped twice.' }
          ],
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
          label: '5. The decision (condition)',
          question: 'A value starts at `(r, c)`. After the transpose and the row reversal, where is it?',
          answer: 'At `(c, n - 1 - r)`, the right place for a quarter turn to the right.',
          choices: [
            { text: '$(c, n - 1 - r)$', why: 'Transpose gives (c, r), and reversing the row moves column r.', right: true },
            { text: '$(n - 1 - c, r)$', why: 'That is a turn to the left.' },
            { text: '$(r, n - 1 - c)$', why: 'That skips the transpose.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'What do the loops do for a `1 x 1` grid?',
          answer: 'There is no swap, and reversing a one-cell row changes nothing.',
          choices: [
            { text: 'The one cell is swapped out of range', why: 'The inner loop does not run.' },
            { text: 'Nothing changes', why: 'There is no pair to swap.', right: true },
            { text: 'The code needs a special case', why: 'The normal loops already work.' }
          ],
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
        const grid = matrix.map((row, r) => row.map((val, c) => ({ id: `m-${r}-${c}`, val })));
        const done = [];
        const steps = [];
        const push = (active, o) => steps.push({ items: [], grid: { rows: grid.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push([], { say: `First step: flip the $${n} \\times ${n}$ grid across its main diagonal.`, vars: { n, phase: 'transpose' }, pseudoLine: 0, cppLine: 6 });

        for (let r = 0; r < n; r++) {
          for (let c = r + 1; c < n; c++) {
            if (asks < 2) {
              asks++;
              const list = [
                { text: `The cell at row ${c}, column ${r}`, why: 'The transpose swaps the row and column numbers.', right: true },
                { text: `The cell at row ${r}, column ${r}`, why: 'Diagonal cells stay where they are.' },
                { text: `The cell at row ${c}, column ${c}`, why: 'Diagonal cells stay where they are.' }
              ];
              const k = asks % 3;
              push([[r, c]], { say: `Look at row ${r}, column ${c}.`, ask: { q: `In the diagonal flip, which cell swaps with row ${r}, column ${c}?`, choices: list.slice(k).concat(list.slice(0, k)) }, vars: { n, phase: 'transpose', r, c }, pseudoLine: [1, 2], cppLine: [7, 8] });
            }
            const tmp = grid[r][c];
            grid[r][c] = grid[c][r];
            grid[c][r] = tmp;
            push([[r, c], [c, r]], { say: `Swap (${r}, ${c}) with (${c}, ${r}): ${grid[c][r].val} and ${grid[r][c].val} change places.`, vars: { n, phase: 'transpose', r, c }, pseudoLine: [1, 2], cppLine: [7, 8], note: `swap (${r}, ${c}) <-> (${c}, ${r})` });
          }
        }

        push([], {
          say: 'The diagonal flip is finished.',
          ask: {
            q: 'The grid is now flipped across the diagonal. What finishes a quarter turn to the right?',
            choices: [
              { text: 'Reverse the order of the rows', why: 'That turns the grid to the left.' },
              { text: 'Reverse the numbers in each row', why: 'This puts every value in its turned place.', right: true },
              { text: 'Flip across the diagonal again', why: 'That gives back the original grid.' }
            ]
          },
          vars: { n, phase: 'reverse' }, pseudoLine: 3, cppLine: 11
        });

        for (let r = 0; r < n; r++) {
          grid[r].reverse();
          push(Array.from({ length: n }, (_, c) => [r, c]), { say: `Reverse row ${r}: [${grid[r].map((cell) => cell.val).join(', ')}].`, vars: { n, phase: 'reverse', r }, pseudoLine: 4, cppLine: 12 });
          for (let c = 0; c < n; c++) done.push([r, c]);
        }

        const result = grid.map((row) => row.map((cell) => cell.val));
        push([], { say: 'The grid is turned, using no second grid.', vars: { n }, pseudoLine: 4, cppLine: 14, result });
        return steps;
      }
    }
  ],
  slips: [
    'Looping `c` from `0` in the transpose, which swaps every pair twice and changes nothing.',
    'Reversing each column after the transpose instead of each row, which turns the grid to the left.',
    'Writing `matrix[c][n - 1 - r] = matrix[r][c]` straight into the same grid, which overwrites values not yet read.'
  ],
  quiz: [
    {
      q: 'You turn [[1, 2], [3, 4]] a quarter turn to the right. What do you get?',
      choices: [
        { text: '[[3, 1], [4, 2]]', why: 'The bottom-left 3 moves to the top left.', right: true },
        { text: '[[2, 4], [1, 3]]', why: 'That is a turn to the left.' },
        { text: '[[1, 3], [2, 4]]', why: 'That is only the transpose.' }
      ]
    },
    {
      q: 'What does the method do to a $1 \\times 1$ grid such as [[7]]?',
      choices: [
        { text: 'Turns it into an empty grid', why: 'The method never removes cells.' },
        { text: 'Reads outside the grid', why: 'The inner loop starts at 1 and does not run.' },
        { text: 'Leaves it as [[7]]', why: 'There is no pair to swap, and a one-cell row reverses to itself.', right: true }
      ]
    },
    {
      q: 'You apply the quarter turn four times in a row. What do you get?',
      choices: [
        { text: 'The original grid', why: 'Four quarter turns make a full circle.', right: true },
        { text: 'The grid upside down', why: 'That is what two turns give.' },
        { text: 'The transpose of the grid', why: 'A transpose is a flip, not a turn.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'There are $n^2$ cells, and each is handled a fixed number of times.',
    space: '$O(1)$ extra',
    spaceExplain: 'The transpose and reverse way swaps inside the grid. The copying way needs a second grid, $O(n^2)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rotate-matrix-by-90-degrees',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/rotate-matrix-90-degrees-clockwise'
  }
};
