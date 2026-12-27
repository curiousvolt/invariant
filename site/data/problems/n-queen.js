// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'n-queen',
  topic: 'recursion',
  title: 'N Queen',
  summary: 'Put $n$ queens on a board with $n$ rows and $n$ columns so that no two attack each other. Queens attack along rows, columns and diagonals. Give all solutions. In a board, `Q` is a queen and `.` is an empty cell.',
  defaultInput: { n: 4 },
  extraInputs: [{ n: 1 }, { n: 2 }, { n: 3 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 4) };
  },
  expected({ n }) {
    // one queen in each row and column: go through all orders of the columns
    const out = [];
    const go = (row) => {
      if (row.length < n) {
        for (let c = 0; c < n; c++) if (!row.includes(c)) go([...row, c]);
      } else if (row.every((c, r) => row.every((d, s) => r === s || Math.abs(c - d) !== Math.abs(r - s)))) {
        out.push(row.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - 1 - c)));
      }
    };
    go([]);
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  const int want[] = {0, 1, 0, 0, 2, 10, 4, 40, 92};',
    '  for (int n = 1; n <= 8; ++n) {',
    '    vector<vector<string>> got = solveQueens(n);',
    '    if ((int)got.size() != want[n]) return 1;',
    '    set<vector<string>> seen;',
    '    for (const auto& board : got) {',
    '      if ((int)board.size() != n || !seen.insert(board).second) return 1;',
    '      vector<int> at;',
    '      for (const string& line : board) {',
    '        if ((int)line.size() != n) return 1;',
    '        int queens = 0;',
    '        for (int c = 0; c < n; ++c) {',
    '          if (line[c] == \'Q\') { ++queens; at.push_back(c); }',
    '          else if (line[c] != \'.\') return 1;',
    '        }',
    '        if (queens != 1) return 1;',
    '      }',
    '      for (int r = 0; r < n; ++r) for (int s = 0; s < r; ++s) if (at[r] == at[s] || abs(at[r] - at[s]) == r - s) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'On a normal chessboard there are over $4$ billion ways to put $8$ queens on $64$ cells. Going row by row, a computer needs to try only about $2000$ of them.',
    uses: [
      { title: 'Timetables', detail: 'Lessons, rooms and teachers must not clash. Place one lesson after the other, and go back when nothing fits.' },
      { title: 'Placing things apart', detail: 'Radio masts that would disturb each other must not stand in line.' }
    ]
  },
  story: {
    title: 'Seating guests who quarrel',
    text: 'In each row exactly one queen has to sit. You begin with the first row and choose a seat. In the next row you choose a seat that nobody above attacks, and so on. If a row has no free seat, the fault lies further up. So you go back one row, move that queen to its next free seat, and try again.'
  },
  guessFirst: {
    question: 'Two cells lie on the same diagonal that goes down to the right, such as $(0, 1)$ and $(2, 3)$. What do they have in common?',
    choices: ['Row plus column is the same', 'Row minus column is the same', 'Row times column is the same'],
    correctIndex: 1,
    explanation: 'One step down that diagonal adds $1$ to the row and $1$ to the column. The difference stays: here $-1$.'
  },
  onlyOneNote: 'Instead of the three lists you can also look along the column and both diagonals before each move. It gives the same solutions, but each check takes up to $n$ steps and not just one.',
  approaches: [
    {
      id: 'row-by-row',
      name: 'Row by row, and back if stuck',
      wasteful: null,
      idea: 'A call looks after one row. It tries each column that is not attacked, puts a queen there and calls itself for the next row. Then it takes the queen away again. Three lists say at once whether a column or a diagonal is taken.',
      hasCallStack: true,
      pseudo: [
        'procedure place(r, n, board, cols, down, up, out):',
        '  if r == n:',
        '    append board to out',
        '    return',
        '  for c from 0 to n - 1:',
        '    if not cols[c] and not down[r - c + n] and not up[r + c]:',
        '      put a queen on board[r][c]',
        '      mark cols[c], down[r - c + n] and up[r + c]',
        '      place(r + 1, n, board, cols, down, up, out)',
        '      take the queen from board[r][c]',
        '      free cols[c], down[r - c + n] and up[r + c]',
        'procedure solveQueens(n):',
        '  out = empty list',
        '  board = n rows with n empty cells',
        '  cols, down, up = lists with nothing marked',
        '  place(0, n, board, cols, down, up, out)',
        '  return out'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void place(int r, int n, vector<string>& board, vector<bool>& cols, vector<bool>& down, vector<bool>& up, vector<vector<string>>& out) {',
        '    if (r == n) {',
        '        out.push_back(board);',
        '        return;',
        '    }',
        '    for (int c = 0; c < n; ++c) {',
        '        if (!cols[c] && !down[r - c + n] && !up[r + c]) {',
        '            board[r][c] = \'Q\';',
        '            cols[c] = down[r - c + n] = up[r + c] = true;',
        '            place(r + 1, n, board, cols, down, up, out);',
        '            board[r][c] = \'.\';',
        '            cols[c] = down[r - c + n] = up[r + c] = false;',
        '        }',
        '    }',
        '}',
        '',
        'vector<vector<string>> solveQueens(int n) {',
        '    vector<vector<string>> out;',
        '    vector<string> board(n, string(n, \'.\'));',
        '    vector<bool> cols(n), down(2 * n), up(2 * n);',
        '    place(0, n, board, cols, down, up, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why is it enough to put exactly one queen in each row?',
          answer: 'Two in one row would attack each other, and $n$ queens have to fill $n$ rows.',
          choices: [
            { text: 'Two in a row attack each other, and there are as many rows as queens', why: 'So every row gets exactly one.', right: true },
            { text: 'It is only a rule of thumb, solutions could be missed', why: 'Every solution has exactly one queen in each row.' },
            { text: 'Because queens attack only along rows', why: 'They attack along columns and diagonals as well.' }
          ],
          code: ['put one queen in each row, from top to bottom, and go back when stuck'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'A queen stands in row $r$. What comes next?',
          answer: 'The same task for row $r + 1$, with one more queen on the board.',
          choices: [
            { text: 'The same task for row $r + 1$', why: 'So a call looks after one row.', right: true },
            { text: 'The next column of the same row', why: 'That comes later, after the queen has been taken away again.' },
            { text: 'A test of the whole board', why: 'Only allowed cells were used, so nothing can be wrong.' }
          ],
          code: ['place(r):', '  for each column c of row r:', '    put a queen there', '    place(r + 1)', '    take the queen away'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The call for row $r + 1$ has come back, after success or failure. What do you do?',
          answer: 'In both cases take the queen away and try the next column. You want all solutions.',
          choices: [
            { text: 'Take the queen away and try the next column', why: 'There may be more solutions further to the right.', right: true },
            { text: 'Stop if a solution was found', why: 'All solutions are asked for.' },
            { text: 'Clear the whole board', why: 'The queens in the rows above still belong to calls that wait.' }
          ],
          code: ['place(r):', '  for each column c of row r that is not attacked:', '    put a queen on board[r][c]', '    place(r + 1)', '    take the queen from board[r][c]'],
          added: [1, 2, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What has to be noted so that you can tell at once whether a cell is attacked?',
          answer: 'Which columns are taken, and which diagonals of both directions.',
          choices: [
            { text: 'Taken columns and taken diagonals', why: 'Row plus column names the one kind, row minus column the other.', right: true },
            { text: 'Only the taken columns', why: 'Queens attack diagonally too.' },
            { text: 'All attacked cells as a list', why: 'It would be hard to know which of them to free again.' }
          ],
          code: ['procedure place(r, n, board, cols, down, up, out):', '  for c from 0 to n - 1:', '    if column c and both diagonals are free:', '      put a queen on board[r][c]', '      mark cols[c], down[r - c + n] and up[r + c]', '      place(r + 1, n, board, cols, down, up, out)', '      take the queen from board[r][c]', '      free cols[c], down[r - c + n] and up[r + c]', 'procedure solveQueens(n):', '  out = empty list', '  board = n rows with n empty cells', '  cols, down, up = lists with nothing marked', '  place(0, n, board, cols, down, up, out)', '  return out'],
          added: [0, 4, 7, 8, 9, 10, 11, 12, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'Row minus column can be negative. How can it still be a place in a list?',
          answer: 'Add $n$. Then the smallest value is $1$.',
          choices: [
            { text: 'Add $n$ to it', why: 'All diagonals keep different places.', right: true },
            { text: 'Drop the minus sign', why: 'Then two different diagonals would share one place.' },
            { text: 'Leave out negative ones', why: 'Then attacks along those diagonals would be missed.' }
          ],
          code: ['procedure place(r, n, board, cols, down, up, out):', '  for c from 0 to n - 1:', '    if not cols[c] and not down[r - c + n] and not up[r + c]:', '      put a queen on board[r][c]', '      mark cols[c], down[r - c + n] and up[r + c]', '      place(r + 1, n, board, cols, down, up, out)', '      take the queen from board[r][c]', '      free cols[c], down[r - c + n] and up[r + c]', 'procedure solveQueens(n):', '  out = empty list', '  board = n rows with n empty cells', '  cols, down, up = lists with nothing marked', '  place(0, n, board, cols, down, up, out)', '  return out'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A call begins with $r = n$. What does that mean?',
          answer: 'All rows have a queen. The board is a solution, so write down a copy.',
          choices: [
            { text: 'The board is a solution', why: 'Rows are counted from $0$, so row $n$ no longer exists.', right: true },
            { text: 'The last row is still empty', why: 'The last row is $n - 1$, and it is filled.' },
            { text: 'Nothing fits, so go back', why: 'If nothing fits, the loop just ends. No further call is made.' }
          ],
          code: ['procedure place(r, n, board, cols, down, up, out):', '  if r == n:', '    append board to out', '    return', '  for c from 0 to n - 1:', '    if not cols[c] and not down[r - c + n] and not up[r + c]:', '      put a queen on board[r][c]', '      mark cols[c], down[r - c + n] and up[r + c]', '      place(r + 1, n, board, cols, down, up, out)', '      take the queen from board[r][c]', '      free cols[c], down[r - c + n] and up[r + c]', 'procedure solveQueens(n):', '  out = empty list', '  board = n rows with n empty cells', '  cols, down, up = lists with nothing marked', '  place(0, n, board, cols, down, up, out)', '  return out'],
          added: [1, 2, 3]
        }
      ],
      generateSteps({ n }) {
        const at = [];
        const out = [];
        const steps = [];
        const open = [];
        let asks = 0;
        const hit = (r, c) => at.some((d, s) => d === c || Math.abs(d - c) === r - s);
        const push = (o, active = [], done = []) => steps.push({
          items: [],
          grid: asTiles({ rows: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (at[r] === c ? 'Q' : '.'))), active, done }),
          callStack: open.map((r) => `place(row ${r})`),
          vars: { queens: at.length, solutions: out.length },
          ...o
        });
        const attacked = (r) => Array.from({ length: n }, (_, c) => c).filter((c) => hit(r, c)).map((c) => [r, c]);
        push({ say: `An empty board with ${n} row${n === 1 ? '' : 's'} and ${n} column${n === 1 ? '' : 's'}. Marked cells are attacked.`, pseudoLine: [11, 12, 13, 14, 15], cppLine: [20, 21, 22, 23, 24] });
        const visit = (r) => {
          open.push(r);
          if (r === n) {
            out.push(at.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - 1 - c)));
            push({ say: 'Every row has a queen. Write this board down.', pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] }, at.map((c, s) => [s, c]));
          } else {
            const free = Array.from({ length: n }, (_, c) => c).filter((c) => !hit(r, c));
            if (r > 0 && asks < 3 && (asks !== 1 || free.length === 0)) {
              asks++;
              push({
                say: `Now row ${r}, counted from 0. The queens above stand in column${at.length === 1 ? '' : 's'} ${at.join(', ')}.`,
                ask: { q: `The queens above stand in column${at.length === 1 ? '' : 's'} ${at.join(', ')}. How many cells of row ${r} are free?`, choices: [
                  { text: `${free.length}`, why: free.length ? `Column${free.length === 1 ? '' : 's'} ${free.join(', ')}.` : 'Every cell is attacked along a column or a diagonal.', right: true },
                  ...others(free.length, [[n - at.length, 'Look at the diagonals too, not only at the columns.'], [free.length + 1, 'Check each column and both diagonals once more.'], [free.length + 2, 'Check each column and both diagonals once more.']])
                ] },
                pseudoLine: 1, cppLine: 5
              }, at.map((c, s) => [s, c]));
            }
            if (!free.length) push({ say: `Row ${r} has no free cell. Go back to row ${r - 1}.`, pseudoLine: [4, 5], cppLine: [9, 10] }, [], attacked(r));
            for (const c of free) {
              const marks = attacked(r);
              at.push(c);
              push({ say: `Row ${r}: column ${c} is free. Put a queen there.`, pseudoLine: [4, 5, 6, 7, 8], cppLine: [9, 10, 11, 12, 13] }, [[r, c]], marks);
              visit(r + 1);
              at.pop();
              push({ say: `Take the queen away from row ${r}, column ${c}, and look further to the right.`, pseudoLine: [9, 10], cppLine: [14, 15] }, [[r, c]]);
            }
          }
          open.pop();
        };
        visit(0);
        push({ say: out.length ? `There ${out.length === 1 ? 'is 1 solution' : `are ${out.length} solutions`}.` : 'All ways were tried. There is not a single solution.', pseudoLine: 16, cppLine: 25, result: out.map((b) => [...b]) });
        return steps;
      }
    }
  ],
  slips: [
    'Freeing only the cell and forgetting the marks for the column and the diagonals.',
    'Mixing up the two kinds of diagonals. Row plus column is for the one, row minus column for the other.',
    'Giving the diagonal lists only $n$ places. There are $2n - 1$ diagonals in each direction.'
  ],
  quiz: [
    {
      q: 'Queens stand on $(0, 1)$ and $(1, 3)$. Is the cell $(2, 0)$ free?',
      choices: [
        { text: 'It is free', why: 'Column $0$ is empty. The sums are $1, 4$ and $2$, the differences $-1, -2$ and $2$. All are different.', right: true },
        { text: 'It is attacked by $(0, 1)$', why: 'That queen is two rows up and only one column away.' },
        { text: 'It is attacked by $(1, 3)$', why: 'That queen is one row up and three columns away.' }
      ]
    },
    {
      q: 'For which small $n$ is there not a single solution?',
      choices: [
        { text: '$2$ and $3$', why: 'For $n = 1$ there is one, and from $n = 4$ on there is always at least one.', right: true },
        { text: '$1$ and $2$', why: 'With $n = 1$ one queen stands alone, and that is a solution.' },
        { text: 'All odd $n$', why: 'For $n = 5$ there are $10$ solutions.' }
      ]
    },
    {
      q: 'Only the number of solutions is asked. What can you leave out?',
      choices: [
        { text: 'The board itself', why: 'The three lists are enough. At `r == n` you add $1$.', right: true },
        { text: 'The diagonal lists', why: 'Without them wrong boards would be counted.' },
        { text: 'Taking the queens away again', why: 'Then later tries would start with old marks.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot n!)$',
    timeExplain: 'A rough upper limit: the first row has $n$ columns to choose from, the next at most $n - 1$, and so on. The diagonals rule out most of them.',
    space: '$O(n^2)$',
    spaceExplain: 'The board has $n^2$ cells. The lists and the waiting calls need about $n$. The answer itself is not counted.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/n-queen',
    blog: null
  }
};
