import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'set-matrix-zeroes',
  topic: 'arrays',
  title: 'Set Matrix Zeroes',
  summary: 'In a grid with $m$ rows and $n$ columns, wherever there is a $0$, turn its whole row and whole column into $0$, inside the same grid.',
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
    hook: 'Note what has to change first, and change it afterwards, so your own edits do not fool you.',
    uses: [
      { title: 'Updating a grid in two steps', detail: 'Simulations often read the whole current state before writing the next one, so new values do not disturb old ones.' },
      { title: 'Storing notes in spare space', detail: 'A cell that is going to be overwritten anyway can hold a note until then.' }
    ]
  },
  story: {
    title: 'The border as a notepad',
    text: 'Why can row $0$ and column $0$ hold the notes? If cell `(r, c)` is $0$, then `matrix[r][0]` and `matrix[0][c]` were going to become $0$ anyway. The one catch is the corner `(0, 0)`, which belongs to both, so one extra true or false value, `col0`, settles it.'
  },
  guessFirst: {
    question: 'A grid has a single $0$ in its top left corner. You scan it row by row, and every time you meet a $0$ you wipe its row and column **at once**. What is left at the end?',
    choices: [
      'Only the top row and left column are zero',
      'Only the top row is zero',
      'Nothing but zeros'
    ],
    correctIndex: 2,
    explanation: 'Wiping row $0$ writes new zeros into every column. The scan then meets them, cannot tell them from the original one, and wipes those columns too.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'marker-arrays',
      name: 'Row & col marker arrays',
      wasteful: null,
      idea: 'Keep two lists of true or false, `rowZero` and `colZero`. First mark the row and column of every `0`. Then zero every cell whose row or column is marked.',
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
          question: 'Some lights in a grid are faulty. Each fault switches off its whole row and column. How do you avoid mistaking switched-off lights for faults?',
          answer: 'First write down where the faults are, then switch off the rows and columns.',
          choices: [
            { text: 'Switch off as soon as you find one', why: 'New dark lights would look like faults.' },
            { text: 'Switch off only the rows first, then look again', why: 'The second look would see the dark rows as faults.' },
            { text: 'Note all faults first, then switch off', why: 'Nothing changes while you are still looking.', right: true }
          ],
          code: [
            'pass 1: note every row and col that has a 0; pass 2: zero marked rows and cols'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many times do you go over the grid?',
          answer: 'Twice: once to mark, once to change.',
          choices: [
            { text: 'Once', why: 'Cells already passed may need to change later.' },
            { text: 'Twice', why: 'Marking must finish before changing starts.', right: true },
            { text: 'Once for every zero', why: 'The marks collect all zeros in one pass.' }
          ],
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
          question: 'In the first pass you find a `0` at row `1`, column `2`. What do you write down?',
          answer: '`rowZero[1] = true` and `colZero[2] = true`.',
          choices: [
            { text: 'Row $1$ only', why: 'Its column must be wiped too.' },
            { text: 'The pair $(1, 2)$ as one cell', why: 'The whole row and column are affected.' },
            { text: 'Row $1$ and column $2$', why: 'Both its row and its column must be wiped.', right: true }
          ],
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
          question: 'What must exist before the first pass?',
          answer: '`rowZero` with `m` entries and `colZero` with `n` entries, all `false`.',
          choices: [
            { text: 'One mark per row and one per column', why: 'That is m + n true or false values.', right: true },
            { text: 'A second copy of the grid', why: 'The marks alone are enough.' },
            { text: 'One mark for the whole grid', why: 'You need to know which rows and columns.' }
          ],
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
          label: '5. The decision (condition)',
          question: 'In the second pass, when does a cell become `0`?',
          answer: 'When its row **or** its column is marked.',
          choices: [
            { text: 'When its row and column are both marked', why: 'Most cells that should be wiped would be missed.' },
            { text: 'When the cell was already $0$', why: 'Then nothing would change at all.' },
            { text: 'When its row or column is marked', why: 'Either one is enough.', right: true }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'The grid contains no `0`. What happens?',
          answer: 'Nothing is marked, so the second pass changes nothing.',
          choices: [
            { text: 'Nothing changes', why: 'Every mark stays false.', right: true },
            { text: 'Everything becomes $0$', why: 'All the marks stay false.' },
            { text: 'The second pass cannot run', why: 'It runs and finds nothing to change.' }
          ],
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
        const grid = matrix.map((row, r) => row.map((val, c) => ({ id: `z-${r}-${c}`, val })));
        const rowZero = new Array(m).fill(false);
        const colZero = new Array(n).fill(false);
        const done = [];
        const steps = [];
        const trays = (actR = [], actC = []) => [
          { label: 'rowZero', items: rowZero.map((flag, r) => ({ id: `rz-${r}`, val: flag ? 'T' : 'F' })), active: actR },
          { label: 'colZero', items: colZero.map((flag, c) => ({ id: `cz-${c}`, val: flag ? 'T' : 'F' })), active: actC }
        ];
        const push = (active, o) => steps.push({ items: [], grid: { rows: grid.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, trays: trays(), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });

        push([], { say: `First pass: scan the $${m} \\times ${n}$ grid and note which rows and columns hold a 0.`, vars: { m, n, pass: 1 }, pseudoLine: 0, cppLine: [7, 8] });

        let asked = false;
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (grid[r][c].val !== 0) continue;
            if (!asked) {
              asked = true;
              push([[r, c]], {
                say: `There is a 0 at row ${r}, column ${c}.`,
                ask: {
                  q: `You find a 0 at row ${r}, column ${c} during the first pass. What do you do?`,
                  choices: [
                    { text: `Zero row ${r} and column ${c} right now`, why: 'The new zeros would be mistaken for original ones.' },
                    { text: `Mark row ${r} only`, why: 'Its column has to be wiped too.' },
                    { text: `Mark row ${r} and column ${c}`, why: 'Note it now and change cells later.', right: true }
                  ]
                },
                vars: { pass: 1, r, c }, pseudoLine: 3, cppLine: 11
              });
            }
            rowZero[r] = true;
            colZero[c] = true;
            push([[r, c]], { trays: trays([r], [c]), say: `0 at (${r}, ${c}): mark row ${r} and column ${c}.`, vars: { pass: 1, r, c }, pseudoLine: [3, 4], cppLine: [11, 12, 13] });
          }
        }

        push([], { say: 'Second pass: zero each cell whose row or column is marked T.', vars: { m, n, pass: 2 }, pseudoLine: 5, cppLine: 17 });

        let asks = 0;
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            const hit = rowZero[r] || colZero[c];
            const was = grid[r][c].val;
            if (was !== 0 && asks < 3) {
              asks++;
              push([[r, c]], {
                say: `Row ${r}, column ${c} holds ${was}.`,
                ask: {
                  q: `rowZero[${r}] is ${rowZero[r] ? 'T' : 'F'} and colZero[${c}] is ${colZero[c] ? 'T' : 'F'}. What happens to the ${was}?`,
                  choices: [
                    { text: `It stays ${was}`, why: hit ? 'One marked line is enough to wipe it.' : 'Neither its row nor its column is marked.', right: !hit },
                    { text: 'It becomes 0', why: hit ? 'Its row or column is marked.' : 'Neither mark is set.', right: hit },
                    { text: 'Its row and column get new marks', why: 'Marks are only set from original zeros, in the first pass.' }
                  ]
                },
                vars: { pass: 2, r, c }, pseudoLine: 7, cppLine: 19
              });
            }
            if (!hit) continue;
            grid[r][c] = { id: grid[r][c].id, val: 0 };
            done.push([r, c]);
            if (was !== 0) push([[r, c]], { trays: trays(rowZero[r] ? [r] : [], colZero[c] ? [c] : []), say: `(${r}, ${c}) is in a marked line, so ${was} becomes 0.`, vars: { pass: 2, r, c }, pseudoLine: [7, 8], cppLine: [19, 20] });
          }
        }

        const result = grid.map((row) => row.map((cell) => cell.val));
        push([], { say: 'Every marked row and column is now zero.', vars: { m, n }, pseudoLine: 8, cppLine: 24, result });
        return steps;
      }
    },
    {
      id: 'first-row-col-markers',
      name: 'First row & col as markers',
      wasteful: 'Two extra marker lists use memory that grows with the grid, while row 0 and column 0 can hold the same notes.',
      idea: 'Use `matrix[r][0]` as the note for row `r`, `matrix[0][c]` as the note for column `c`, and one extra value `col0` for column `0`. Fill the inside first, then row `0`, then column `0`.',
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
          question: 'You have a grid and no spare paper. Where could you write down which rows and columns to wipe?',
          answer: 'In the grid itself: in the first cell of each row and each column, plus one extra value `col0`.',
          choices: [
            { text: 'In any cell that holds a small number', why: 'You would lose values you still need.' },
            { text: 'In the first row and first column', why: 'Those cells will be zero anyway if their line is marked.', right: true },
            { text: 'Nowhere, scan again for every cell', why: 'Once cells change, the original zeros are lost.' }
          ],
          code: [
            'store row flags in col 0 and col flags in row 0 (plus col0), then zero interior, row 0, and col 0'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The notes are in row `0` and column `0`. Which part of the grid must be filled first?',
          answer: 'The inside (`r >= 1`, `c >= 1`), while the notes are still intact.',
          choices: [
            { text: 'The inside, before the border', why: 'The border still holds the notes.', right: true },
            { text: 'Row $0$ and column $0$', why: 'That would destroy the notes the inside needs.' },
            { text: 'Any order gives the same result', why: 'Wiping the border first changes what the inside reads.' }
          ],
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
          question: 'You find a `0` at row `2`, column `3`. Which cells take the notes?',
          answer: '`matrix[2][0]` and `matrix[0][3]` are set to `0`.',
          choices: [
            { text: '$(0, 2)$ and $(3, 0)$', why: 'Row and column numbers are swapped.' },
            { text: '$(2, 0)$ and $(0, 3)$', why: 'The start of its row and the top of its column.', right: true },
            { text: '$(2, 3)$ again', why: 'That records nothing new.' }
          ],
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
          question: 'Why is the extra value `col0` needed?',
          answer: 'Cell `(0, 0)` cannot stand for both row `0` and column `0`, so `col0` covers column `0`.',
          choices: [
            { text: 'To count how many zeros there are', why: 'The method never counts zeros.' },
            { text: 'To remember the last column', why: 'Column notes are kept in row 0.' },
            { text: 'The corner cannot serve two lines', why: 'It notes row 0, and col0 notes column 0.', right: true }
          ],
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
          label: '5. The decision (condition)',
          question: 'After the inside is done, which do you wipe first: row `0` or column `0`?',
          answer: 'Row `0`. Wiping column `0` first would put a `0` in the corner and mislead the row check.',
          choices: [
            { text: 'Column $0$', why: 'It changes the corner, which row 0 relies on.' },
            { text: 'Row $0$', why: 'Its note, the corner, is still untouched.', right: true },
            { text: 'It does not matter', why: 'Column 0 includes the note for row 0.' }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'The grid is a single row. What does the inside loop do?',
          answer: 'It runs zero times, and the two border checks do all the work.',
          choices: [
            { text: 'Nothing, the border checks handle it', why: 'There is no row 1.', right: true },
            { text: 'It wipes the row twice', why: 'It starts at row 1, which does not exist.' },
            { text: 'It reads outside the grid', why: 'The loop condition is false at once.' }
          ],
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
        const grid = matrix.map((row, r) => row.map((val, c) => ({ id: `i-${r}-${c}`, val })));
        const done = [];
        const steps = [];
        let col0 = false;
        const push = (active, o) => steps.push({ items: [], grid: { rows: grid.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });

        push([], { say: 'Row 0 and column 0 will hold the notes. col0 starts as false.', vars: { m, n, col0: 'false' }, pseudoLine: 0, cppLine: 7 });

        let asked = false;
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (grid[r][c].val !== 0) continue;
            if (!asked) {
              asked = true;
              push([[r, c]], {
                say: `There is a 0 at row ${r}, column ${c}.`,
                ask: {
                  q: `You find a 0 at (${r}, ${c}). Where do you note it?`,
                  choices: [
                    { text: `In (${r}, 0) and in col0`, why: c === 0 ? 'Column 0 has its own note, col0.' : `col0 is only for zeros in column 0, and this is column ${c}.`, right: c === 0 },
                    { text: `In (${r}, 0) and (0, ${c})`, why: c === 0 ? 'Cell (0, 0) notes row 0, not column 0.' : 'The start of its row and the top of its column.', right: c !== 0 },
                    { text: `Wipe row ${r} and column ${c} now`, why: 'New zeros would be mistaken for original ones.' }
                  ]
                },
                vars: { r, c, col0: String(col0) }, pseudoLine: 3, cppLine: 10
              });
            }
            grid[r][0] = { id: grid[r][0].id, val: 0 };
            if (c === 0) col0 = true;
            else grid[0][c] = { id: grid[0][c].id, val: 0 };
            push(c === 0 ? [[r, c], [r, 0]] : [[r, c], [r, 0], [0, c]], { say: c === 0 ? `Zero in column 0: set (${r}, 0) to 0 and col0 to true.` : `Zero at (${r}, ${c}): note it in (${r}, 0) and (0, ${c}).`, vars: { r, c, col0: String(col0) }, pseudoLine: [3, 4, 5], cppLine: c === 0 ? [10, 11, 12] : [10, 11, 13] });
          }
        }

        let asks = 0;
        for (let r = 1; r < m; r++) {
          for (let c = 1; c < n; c++) {
            const a = grid[r][0].val;
            const b = grid[0][c].val;
            const hit = a === 0 || b === 0;
            const was = grid[r][c].val;
            if (was !== 0 && asks < 2) {
              asks++;
              push([[r, c]], {
                say: `Inside cell (${r}, ${c}) holds ${was}.`,
                ask: {
                  q: `The notes for this cell are ${a} at the start of its row and ${b} at the top of its column. What happens to the ${was}?`,
                  choices: [
                    { text: 'It becomes 0', why: hit ? 'One of its notes is 0.' : 'Neither note is 0.', right: hit },
                    { text: `It stays ${was}`, why: hit ? 'One 0 note is enough to wipe it.' : 'Neither note is 0.', right: !hit },
                    { text: 'The notes get changed instead', why: 'The notes are only read in this pass.' }
                  ]
                },
                vars: { r, c, col0: String(col0) }, pseudoLine: 8, cppLine: 19
              });
            }
            if (!hit) continue;
            grid[r][c] = { id: grid[r][c].id, val: 0 };
            done.push([r, c]);
            if (was !== 0) push([[r, c]], { say: `(${r}, ${c}) has a 0 note, so ${was} becomes 0.`, vars: { r, c, col0: String(col0) }, pseudoLine: [8, 9], cppLine: [19, 20] });
          }
        }

        push([], {
          say: 'The inside is finished. The border is next.',
          ask: {
            q: 'Only row 0 and column 0 are left. In which order do you handle them?',
            choices: [
              { text: 'Column 0 first, then row 0', why: 'Wiping column 0 changes the corner that row 0 depends on.' },
              { text: 'Zero both, whatever the notes say', why: 'They are wiped only if their notes say so.' },
              { text: 'Row 0 first, then column 0', why: 'The corner is read before column 0 can change it.', right: true }
            ]
          },
          vars: { col0: String(col0) }, pseudoLine: 10, cppLine: 24
        });

        if (m > 0 && n > 0 && grid[0][0].val === 0) {
          for (let c = 0; c < n; c++) {
            grid[0][c] = { id: grid[0][c].id, val: 0 };
            done.push([0, c]);
          }
          push(Array.from({ length: n }, (_, c) => [0, c]), { say: 'The corner is 0, so wipe all of row 0.', vars: { col0: String(col0) }, pseudoLine: 10, cppLine: [24, 25] });
        }

        if (col0) {
          for (let r = 0; r < m; r++) {
            grid[r][0] = { id: grid[r][0].id, val: 0 };
            done.push([r, 0]);
          }
          push(Array.from({ length: m }, (_, r) => [r, 0]), { say: 'col0 is true, so wipe all of column 0.', vars: { col0: 'true' }, pseudoLine: 11, cppLine: [27, 28] });
        }

        const result = grid.map((row) => row.map((cell) => cell.val));
        push([], { say: 'Done, with only one extra true or false value.', vars: { m, n, col0: String(col0) }, pseudoLine: 11, cppLine: 30, result });
        return steps;
      }
    }
  ],
  slips: [
    'Wiping rows and columns while still scanning, so new zeros cause more wiping.',
    'Zeroing column `0` before looking at `matrix[0][0]` for row `0`. This overwrites the corner and wipes row `0` wrongly.',
    'Using `matrix[0][0]` as the note for both row `0` and column `0`, without the extra `col0`.'
  ],
  quiz: [
    {
      q: 'What does [[1, 0, 3]] become?',
      choices: [
        { text: '[[1, 0, 3]]', why: 'The row with the 0 must be wiped.' },
        { text: '[[0, 0, 0]]', why: 'There is one row, and it holds a 0.', right: true },
        { text: '[[0, 0, 3]]', why: 'The whole row is wiped, not just part of it.' }
      ]
    },
    {
      q: 'A $3 \\times 3$ grid has zeros at `(0, 0)` and `(1, 1)` only. How many cells are not zero at the end?',
      choices: [
        { text: '$1$', why: 'Only the cell in row 2, column 2 is outside the wiped rows and columns.', right: true },
        { text: '$0$', why: 'Row 2 and column 2 hold no original zero.' },
        { text: '$4$', why: 'Two rows and two columns are wiped, which leaves one cell.' }
      ]
    },
    {
      q: 'The grid has no zero at all. What does the method do?',
      choices: [
        { text: 'Wipes the first row and column', why: 'They are wiped only if their notes say so.' },
        { text: 'Leaves every cell unchanged', why: 'Without zeros, nothing gets marked.', right: true },
        { text: 'Fails, as there is nothing to mark', why: 'Empty notes are fine.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Each of the $m \\cdot n$ cells is looked at a fixed number of times.',
    space: '$O(1)$ extra',
    spaceExplain: 'The border method adds one true or false value. Two separate marker lists need $O(m + n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/set-matrix-zeroes',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/set-matrix-zeroes'
  }
};
