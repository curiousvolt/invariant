// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const SOLVED = [[5, 3, 4, 6, 7, 8, 9, 1, 2], [6, 7, 2, 1, 9, 5, 3, 4, 8], [1, 9, 8, 3, 4, 2, 5, 6, 7], [8, 5, 9, 7, 6, 1, 4, 2, 3], [4, 2, 6, 8, 5, 3, 7, 9, 1], [7, 1, 3, 9, 2, 4, 8, 5, 6], [9, 6, 1, 5, 3, 7, 2, 8, 4], [2, 8, 7, 4, 1, 9, 6, 3, 5], [3, 4, 5, 2, 8, 6, 1, 7, 9]];

// All fillings of the empty cells, checked only at the end of each row, column and box (up to `limit` of them).
const solutions = (board, limit) => {
  const whole = (list) => new Set(list).size === 9;
  const empty = board.flatMap((row, r) => row.flatMap((x, c) => (x ? [] : [[r, c]])));
  const b = board.map((r) => [...r]);
  const out = [];
  const go = (k) => {
    if (out.length >= limit) return;
    if (k === empty.length) {
      const nine = [...Array(9).keys()];
      const boxes = nine.map((q) => nine.map((i) => b[Math.floor(q / 3) * 3 + Math.floor(i / 3)][(q % 3) * 3 + (i % 3)]));
      if (b.every(whole) && nine.every((c) => whole(b.map((r) => r[c]))) && boxes.every(whole)) out.push(b.map((r) => [...r]));
      return;
    }
    const [r, c] = empty[k];
    for (let d = 1; d <= 9; d++) {
      if (b[r].includes(d) || b.some((row) => row[c] === d)) continue;
      b[r][c] = d;
      go(k + 1);
      b[r][c] = 0;
    }
  };
  go(0);
  return out;
};

export default {
  slug: 'sudoko-solver',
  topic: 'recursion',
  title: 'Sudoku Solver',
  summary: 'Fill a Sudoku: every row, every column and every $3 \\times 3$ box must hold each of the digits $1$ to $9$ once. The given puzzle has exactly one solution.',
  defaultInput: { board: [[3, 4, 2, 7, 1, 5, 6, 8, 9], [7, 1, 9, 8, 6, 3, 4, 2, 5], [8, 6, 5, 4, 2, 9, 3, 7, 1], [5, 3, 6, 1, 7, 8, 2, 9, 4], [2, 9, 7, 5, 3, 4, 1, 6, 8], [1, 8, 4, 6, 9, 2, 5, 3, 7], [6, 7, 0, 0, 4, 1, 9, 5, 2], [9, 0, 1, 2, 8, 6, 7, 4, 3], [4, 2, 0, 9, 5, 0, 8, 1, 6]] },
  makeInput() {
    const base = SOLVED.map((r) => [...r]);
    const swap = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    const full = base.map((r) => r.map((x) => swap[x - 1]));
    for (;;) {
      const board = full.map((r) => [...r]);
      const top = Math.floor(Math.random() * 3) * 3;
      const count = 4 + Math.floor(Math.random() * 3);
      for (let k = 0; k < count; k++) board[top + Math.floor(Math.random() * 3)][Math.floor(Math.random() * 9)] = 0;
      if (solutions(board, 2).length === 1) return { board };
    }
  },
  expected({ board }) {
    return solutions(board, 1)[0];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto good = [](const vector<vector<int>>& b) {',
    '    for (int i = 0; i < 9; ++i) {',
    '      int row = 0, col = 0, box = 0;',
    '      for (int j = 0; j < 9; ++j) { row |= 1 << b[i][j]; col |= 1 << b[j][i]; box |= 1 << b[i / 3 * 3 + j / 3][i % 3 * 3 + j % 3]; }',
    '      if (row != 1022 || col != 1022 || box != 1022) return false;',
    '    }',
    '    return true;',
    '  };',
    '  vector<vector<int>> hard = {{5, 3, 0, 0, 7, 0, 0, 0, 0}, {6, 0, 0, 1, 9, 5, 0, 0, 0}, {0, 9, 8, 0, 0, 0, 0, 6, 0}, {8, 0, 0, 0, 6, 0, 0, 0, 3}, {4, 0, 0, 8, 0, 3, 0, 0, 1}, {7, 0, 0, 0, 2, 0, 0, 0, 6}, {0, 6, 0, 0, 0, 0, 2, 8, 0}, {0, 0, 0, 4, 1, 9, 0, 0, 5}, {0, 0, 0, 0, 8, 0, 0, 7, 9}};',
    '  auto given = hard;',
    '  if (!solve(hard) || !good(hard)) return 1;',
    '  for (int r = 0; r < 9; ++r) for (int c = 0; c < 9; ++c) if (given[r][c] && given[r][c] != hard[r][c]) return 1;',
    '  auto full = hard;',
    '  if (!solve(full) || full != hard) return 1;',
    '  for (int t = 0; t < 30; ++t) {',
    '    auto b = hard;',
    '    for (int k = 0; k < 45; ++k) b[rand() % 9][rand() % 9] = 0;',
    '    auto start = b;',
    '    if (!solve(b) || !good(b)) return 1;',
    '    for (int r = 0; r < 9; ++r) for (int c = 0; c < 9; ++c) if (start[r][c] && start[r][c] != b[r][c]) return 1;',
    '  }',
    '  vector<vector<int>> stuck(9, vector<int>(9, 0));',
    '  for (int c = 0; c < 8; ++c) stuck[0][c] = c + 1;',
    '  stuck[5][8] = 9;',
    '  if (solve(stuck)) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Write a digit in pencil, go on, and rub it out when it turns out wrong. A computer solves Sudokus just like that, only it never gets tired.',
    uses: [
      { title: 'Making a timetable', detail: 'Put a lesson into a free hour, go on with the next, and take it back when a later lesson no longer fits.' },
      { title: 'Seating guests', detail: 'Some guests must not share a table. Seat one after the other and move someone when you get stuck.' }
    ]
  },
  story: {
    title: 'Pencil and eraser',
    text: 'The method does not know any clever Sudoku trick. It only knows the three rules and two actions: write and erase. A wrong digit is noticed late, when some other cell has no digit left. Then the eraser goes back to the last cell that still has another choice. In the end nothing is overlooked, because every digit gets its chance.'
  },
  guessFirst: {
    question: 'A cell has the digits $1$ to $4$ in its row, $4$ to $7$ in its column and $8$ in its box. What can go into it?',
    choices: ['$8$ or $9$', 'Only $9$', 'Nothing'],
    correctIndex: 1,
    explanation: 'Row, column and box together forbid $1$ to $8$. Only $9$ is left.'
  },
  onlyOneNote: 'Human tricks fill many cells without guessing, but a hard puzzle needs trying in the end. Trying with an eraser is the one method that always works.',
  approaches: [
    {
      id: 'write-and-erase',
      name: 'Write, go on, erase',
      wasteful: null,
      idea: 'Find an empty cell. Try the digits $1$ to $9$ that are allowed there. Write one and solve the rest. If that fails, erase it and try the next digit. If no digit works, an earlier cell was wrong.',
      hasCallStack: true,
      pseudo: [
        'procedure allowed(board, r, c, d):',
        '  for i from 0 to 8:',
        '    if board[r][i] == d or board[i][c] == d:',
        '      return false',
        '    if board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d:',
        '      return false',
        '  return true',
        'procedure solve(board):',
        '  for r from 0 to 8:',
        '    for c from 0 to 8:',
        '      if board[r][c] == 0:',
        '        for d from 1 to 9:',
        '          if allowed(board, r, c, d):',
        '            board[r][c] = d',
        '            if solve(board):',
        '              return true',
        '            board[r][c] = 0',
        '        return false',
        '  return true'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool allowed(const vector<vector<int>>& board, int r, int c, int d) {',
        '    for (int i = 0; i < 9; i++) {',
        '        if (board[r][i] == d || board[i][c] == d) {',
        '            return false;',
        '        }',
        '        if (board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d) {',
        '            return false;',
        '        }',
        '    }',
        '    return true;',
        '}',
        '',
        'bool solve(vector<vector<int>>& board) {',
        '    for (int r = 0; r < 9; r++) {',
        '        for (int c = 0; c < 9; c++) {',
        '            if (board[r][c] == 0) {',
        '                for (int d = 1; d <= 9; d++) {',
        '                    if (allowed(board, r, c, d)) {',
        '                        board[r][c] = d;',
        '                        if (solve(board)) {',
        '                            return true;',
        '                        }',
        '                        board[r][c] = 0;',
        '                    }',
        '                }',
        '                return false;',
        '            }',
        '        }',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You write a digit into an empty cell. What is the rest of the task?',
          answer: 'The same puzzle with one empty cell fewer.',
          choices: [
            { text: 'A Sudoku with one empty cell fewer', why: 'So the same procedure can solve it.', right: true },
            { text: 'Only the row of that cell', why: 'The digit also touches a column and a box.' },
            { text: 'A new puzzle that must be checked from the start', why: 'All other digits still fit. Only the new one was added.' }
          ],
          code: ['write an allowed digit into an empty cell, then solve the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is tried for one empty cell?',
          answer: 'The digits $1$ to $9$, one after the other, as long as they are allowed.',
          choices: [
            { text: 'Each digit from $1$ to $9$ that the rules allow', why: 'One of them is right, but you do not know which.', right: true },
            { text: 'Only the smallest allowed digit', why: 'It may turn out wrong later.' },
            { text: 'Every empty cell with the digit $1$', why: 'You work on one cell at a time.' }
          ],
          code: ['find an empty cell', 'for each digit d from 1 to 9:', '  if d is allowed there, write it and solve the rest'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When is a digit allowed in a cell?',
          answer: 'When it is not in the same row, not in the same column and not in the same box.',
          choices: [
            { text: 'When row, column and box do not have it yet', why: 'All three rules must hold.', right: true },
            { text: 'When its row does not have it yet', why: 'Column and box count as well.' },
            { text: 'When it appears fewer than nine times in the grid', why: 'It could still stand twice in a row.' }
          ],
          code: ['procedure allowed(board, r, c, d):', '  for i from 0 to 8:', '    if board[r][i] == d or board[i][c] == d:', '      return false', '    if board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d:', '      return false', '  return true', 'find an empty cell', 'for each digit d from 1 to 9:', '  if d is allowed there, write it and solve the rest'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you find the box of a cell with the row $r$ and the column $c$, counted from $0$?',
          answer: 'It begins at row `r / 3 * 3` and column `c / 3 * 3`, with whole-number division.',
          choices: [
            { text: 'At `r / 3 * 3` and `c / 3 * 3`', why: 'Row $7$ gives $7 / 3 = 2$ and $2 \\times 3 = 6$, the first row of the last boxes.', right: true },
            { text: 'At `r - 3` and `c - 3`', why: 'For row $0$ that would be outside the grid.' },
            { text: 'At `r % 3` and `c % 3`', why: 'That is the place inside the box, not where it begins.' }
          ],
          code: ['procedure allowed(board, r, c, d):', '  for i from 0 to 8:', '    if board[r][i] == d or board[i][c] == d:', '      return false', '    if board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d:', '      return false', '  return true', 'procedure solve(board):', '  for r from 0 to 8:', '    for c from 0 to 8:', '      if board[r][c] == 0:', '        for d from 1 to 9:', '          if allowed(board, r, c, d):', '            board[r][c] = d'],
          added: [7, 8, 9, 10, 11, 12, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'The rest cannot be solved with the digit you wrote. What do you do?',
          answer: 'Erase it and try the next digit.',
          choices: [
            { text: 'Set the cell back to $0$ and try the next digit', why: 'The mistake may be this digit.', right: true },
            { text: 'Say that the puzzle has no solution', why: 'Another digit in this cell may work.' },
            { text: 'Keep it and change another cell', why: 'Nothing fits with it, so it has to go.' }
          ],
          code: ['procedure allowed(board, r, c, d):', '  for i from 0 to 8:', '    if board[r][i] == d or board[i][c] == d:', '      return false', '    if board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d:', '      return false', '  return true', 'procedure solve(board):', '  for r from 0 to 8:', '    for c from 0 to 8:', '      if board[r][c] == 0:', '        for d from 1 to 9:', '          if allowed(board, r, c, d):', '            board[r][c] = d', '            if solve(board):', '              return true', '            board[r][c] = 0'],
          added: [14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'None of the nine digits works in this cell. What does that mean?',
          answer: 'An earlier digit is wrong. Return false, so the call before erases its digit.',
          choices: [
            { text: 'Go back: some earlier digit is wrong', why: 'The call before gets "false" and tries its next digit.', right: true },
            { text: 'Leave the cell empty and go on', why: 'A solved puzzle has no empty cell.' },
            { text: 'Start again with an empty grid', why: 'Only the last choice has to be changed first.' }
          ],
          code: ['procedure allowed(board, r, c, d):', '  for i from 0 to 8:', '    if board[r][i] == d or board[i][c] == d:', '      return false', '    if board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d:', '      return false', '  return true', 'procedure solve(board):', '  for r from 0 to 8:', '    for c from 0 to 8:', '      if board[r][c] == 0:', '        for d from 1 to 9:', '          if allowed(board, r, c, d):', '            board[r][c] = d', '            if solve(board):', '              return true', '            board[r][c] = 0', '        return false', '  return true'],
          added: [17, 18]
        }
      ],
      generateSteps({ board: given }) {
        const board = given.map((r) => [...r]);
        const steps = [];
        const mine = [];
        const open = [];
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: [], grid: cells(board.map((r) => r.map((x) => (x === 0 ? '·' : x))), active, mine.map((p) => [...p])), callStack: open.map(([r, c]) => `solve: row ${r}, col ${c}`), vars: { written: mine.length, empty: board.flat().filter((x) => x === 0).length }, ...o
        });
        const allowed = (r, c, d) => !board[r].includes(d) && !board.some((row) => row[c] === d) && !board.slice(r - (r % 3), r - (r % 3) + 3).some((row) => row.slice(c - (c % 3), c - (c % 3) + 3).includes(d));
        push({ say: `${board.flat().filter((x) => x === 0).length} cells are empty. Go through them row by row.`, pseudoLine: [8, 9, 10], cppLine: [16, 17, 18] });
        const solve = () => {
          const r = board.findIndex((row) => row.includes(0));
          if (r < 0) {
            push({ say: 'No cell is empty any more. The puzzle is solved.', pseudoLine: 18, cppLine: 32 });
            return true;
          }
          const c = board[r].indexOf(0);
          open.push([r, c]);
          const free = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => allowed(r, c, d));
          if (asks < 3) {
            asks++;
            push({
              say: `The next empty cell is row ${r}, column ${c}, counted from 0.`, pseudoLine: [1, 2, 3, 4, 5, 6], cppLine: [4, 5, 6, 8, 9, 12],
              ask: ask(`Look at row ${r}, column ${c} and the box of the empty cell. Which digits are allowed?`,
                [free.length ? free.join(', ') : 'None', free.length ? 'All others stand in the row, the column or the box.' : 'Row, column and box have all nine digits.', true],
                ...[1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !free.includes(d)).map((d) => [[...free, d].sort().join(', '), `The ${d} is in the ${board[r].includes(d) ? 'row' : board.some((row) => row[c] === d) ? 'column' : 'box'} already.`]))
            }, [[r, c]]);
          }
          for (const d of free) {
            board[r][c] = d;
            mine.push([r, c]);
            push({ say: `Row ${r}, column ${c}: ${free.length === 1 ? `only ${d} is allowed` : `${free.join(' and ')} are allowed. Try ${d}`}. Write it.`, pseudoLine: [12, 13], cppLine: [20, 21] }, [[r, c]]);
            if (solve()) {
              open.pop();
              return true;
            }
            mine.pop();
            board[r][c] = 0;
            push({ say: `With ${d} in row ${r}, column ${c} the rest cannot be solved. Erase it.`, pseudoLine: 16, cppLine: 25 }, [[r, c]]);
          }
          push({ say: `No ${free.length ? 'other ' : ''}digit works in row ${r}, column ${c}. An earlier digit must be wrong. Go back.`, pseudoLine: 17, cppLine: 28 }, [[r, c]]);
          open.pop();
          return false;
        };
        solve();
        push({ say: 'Every call answers "true", and the full grid is the result.', pseudoLine: [14, 15], cppLine: [22, 23], result: board.map((r) => [...r]) });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to erase the digit when the rest fails. It then blocks other cells.',
    'Checking row and column but not the box.',
    'Going on with the next cell when no digit fits, instead of returning false.'
  ],
  quiz: [
    {
      q: 'In which box does the cell in row $4$, column $8$ lie, counted from $0$?',
      choices: [
        { text: 'In the one that begins at row $3$, column $6$', why: '4 / 3 is 1 and 8 / 3 is 2, both times 3.', right: true },
        { text: 'In the one that begins at row $4$, column $8$', why: 'Boxes begin at the rows and columns 0, 3 and 6.' },
        { text: 'In the one that begins at row $1$, column $2$', why: 'That is the place of the cell inside its box.' }
      ]
    },
    {
      q: 'Only one digit is allowed in a cell, and the rest still fails. What happens?',
      choices: [
        { text: 'The digit is erased and the call returns false', why: 'Then an earlier cell tries another digit.', right: true },
        { text: 'The digit stays, because it is the only one', why: 'It is the only one only as long as the earlier digits stay.' },
        { text: 'The puzzle has no solution', why: 'That is certain only when the very first cell has run out of digits.' }
      ]
    },
    {
      q: 'When does the procedure return true without writing anything?',
      choices: [
        { text: 'When no cell is empty', why: 'Then nothing is left to do.', right: true },
        { text: 'When a cell has only one allowed digit', why: 'It still has to be written.' },
        { text: 'When a row is full', why: 'Other rows may have gaps.' }
      ]
    }
  ],
  cost: {
    time: '$O(9^m)$',
    timeExplain: 'With $m$ empty cells there are at most $9$ choices for each. The rules cut off nearly all of them.',
    space: '$O(m)$',
    spaceExplain: 'One open call for each cell that has been filled.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sudoko-solver',
    blog: null
  }
};
