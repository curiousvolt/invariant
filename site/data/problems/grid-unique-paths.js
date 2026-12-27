// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'grid-unique-paths',
  topic: 'dp',
  title: 'Grid unique paths',
  summary: 'You stand in the top left cell of a grid and want to get to the bottom right one. You may only step right or down. How many different paths are there?',
  defaultInput: { rows: 3, cols: 4 },
  extraInputs: [{ rows: 1, cols: 1 }, { rows: 1, cols: 5 }, { rows: 3, cols: 2 }, { rows: 2, cols: 2 }],
  makeInput() {
    return { rows: 2 + Math.floor(Math.random() * 3), cols: 2 + Math.floor(Math.random() * 3) };
  },
  expected({ rows, cols }) {
    // of all moves, choose which ones go down
    let ways = 1;
    for (let k = 1; k < rows; k++) ways = (ways * (cols - 1 + k)) / k;
    return Math.round(ways);
  },
  cppTest: [
    '#include <functional>',
    'int main() {',
    '  function<int(int, int)> walk = [&](int down, int right) -> int {',
    '    if (down == 0 && right == 0) return 1;',
    '    return (down > 0 ? walk(down - 1, right) : 0) + (right > 0 ? walk(down, right - 1) : 0);',
    '  };',
    '  if (countPaths(3, 2) != 3 || countPaths(2, 4) != 4 || countPaths(3, 7) != 28 || countPaths(1, 100) != 1) return 1;',
    '  if (countPaths(17, 17) != 601080390) return 1;',
    '  for (int r = 1; r <= 7; ++r) for (int c = 1; c <= 7; ++c) if (countPaths(r, c) != walk(r - 1, c - 1)) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Stairs in two directions. The table gets a second dimension, and the thinking stays the same.',
    uses: [
      { title: 'Robots in a warehouse', detail: 'How many shortest routes lead from the shelf to the exit? If there are many, robots can avoid each other.' },
      { title: 'City blocks', detail: 'In a town with a square street plan, count the shortest ways from home to work.' }
    ]
  },
  story: {
    title: 'Every cell asks two neighbours',
    text: 'How can you get into a cell? Only from above or from the left. So the number of paths to it is the sum of the numbers in those two cells. In the first row you can only come from the left, and in the first column only from above, so there is exactly one path to each of those cells. Fill in the rest row by row, and the answer stands in the last cell.'
  },
  guessFirst: {
    question: 'There are $4$ paths to the cell above and $6$ paths to the cell on the left. How many are there to this cell?',
    choices: ['$24$', '$11$', '$10$'],
    correctIndex: 2,
    explanation: 'Each path to one of the neighbours becomes one path to this cell, by adding the last step. $4 + 6 = 10$, and no path is counted twice.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'table',
      name: 'A table with the paths to every cell',
      wasteful: null,
      idea: 'Put $1$ into every cell of the first row and the first column. Every other cell is the sum of the one above and the one on the left.',
      hasCallStack: false,
      pseudo: [
        'procedure countPaths(rows, cols):',
        '  paths = array of size rows filled with array of size cols filled with 1',
        '  for r from 1 to rows - 1:',
        '    for c from 1 to cols - 1:',
        '      paths[r][c] = paths[r - 1][c] + paths[r][c - 1]',
        '  return paths[rows - 1][cols - 1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countPaths(int rows, int cols) {',
        '    vector<vector<int>> paths(rows, vector<int>(cols, 1));',
        '    for (int r = 1; r < rows; ++r) {',
        '        for (int c = 1; c < cols; ++c) {',
        '            paths[r][c] = paths[r - 1][c] + paths[r][c - 1];',
        '        }',
        '    }',
        '    return paths[rows - 1][cols - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You are in a cell somewhere in the middle. Where can you have been one step before?',
          answer: 'In the cell above or in the cell on the left.',
          choices: [
            { text: 'Above or on the left', why: 'Steps go only down or right.', right: true },
            { text: 'In any of the four neighbours', why: 'You can never step up or left.' },
            { text: 'In the cell diagonally above', why: 'That is two steps away.' }
          ],
          code: ['paths to a cell = paths to the one above + paths to the one on the left'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you fill the cells?',
          answer: 'Row by row from the top, and in each row from left to right.',
          choices: [
            { text: 'Row by row, from left to right', why: 'Then the cells above and on the left are always done.', right: true },
            { text: 'From the last cell back to the first', why: 'With "paths from the start", the last cell depends on all the others.' },
            { text: 'In any order', why: 'A neighbour could still be missing.' }
          ],
          code: ['for each row from the top:', '  for each cell from the left:', '    add the two neighbours'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Above stands $3$, on the left $1$. What goes into the cell?',
          answer: '$4$.',
          choices: [
            { text: '$4$', why: '$3 + 1$.', right: true },
            { text: '$3$', why: 'Paths are counted. You do not look for the larger number.' },
            { text: '$5$', why: 'The last step is fixed in each group. It adds nothing.' }
          ],
          code: ['for each row from the top:', '  for each cell from the left:', '    paths[r][c] = paths[r - 1][c] + paths[r][c - 1]'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which cells must be filled before the loops?',
          answer: 'The first row and the first column, each with $1$.',
          choices: [
            { text: 'The first row and column, with $1$', why: 'Along an edge there is only the straight way.', right: true },
            { text: 'Only the first cell, with $1$', why: 'The cells on the edge have only one neighbour, so the rule does not fit them.' },
            { text: 'All cells, with $0$', why: 'Then every sum would be $0$.' }
          ],
          code: ['paths = array of size rows filled with array of size cols filled with 1', 'for each row after the first:', '  for each cell after the first:', '    paths[r][c] = paths[r - 1][c] + paths[r][c - 1]', 'return paths[rows - 1][cols - 1]'],
          added: [0, 1, 2, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why do both loops begin at $1$ and not at $0$?',
          answer: 'Row $0$ has nothing above it, and column $0$ nothing on its left. They are filled already.',
          choices: [
            { text: 'The first row and column are done', why: 'For them `r - 1` or `c - 1` would be $-1$.', right: true },
            { text: 'Rows are counted from $1$', why: 'They are counted from $0$ to `rows - 1`.' },
            { text: 'To skip the starting cell only', why: 'The whole edge is skipped.' }
          ],
          code: ['paths = array of size rows filled with array of size cols filled with 1', 'for r from 1 to rows - 1:', '  for c from 1 to cols - 1:', '    paths[r][c] = paths[r - 1][c] + paths[r][c - 1]', 'return paths[rows - 1][cols - 1]'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The grid is a single cell. How many paths are there?',
          answer: 'One: stay where you are. The loops do not run.',
          choices: [
            { text: '$1$', why: 'The first cell is also the last one, and it holds $1$.', right: true },
            { text: '$0$', why: 'Doing nothing is one way.' },
            { text: 'It needs a test of its own', why: 'The table already says $1$.' }
          ],
          code: ['procedure countPaths(rows, cols):', '  paths = array of size rows filled with array of size cols filled with 1', '  for r from 1 to rows - 1:', '    for c from 1 to cols - 1:', '      paths[r][c] = paths[r - 1][c] + paths[r][c - 1]', '  return paths[rows - 1][cols - 1]'],
          added: [0]
        }
      ],
      generateSteps({ rows, cols }) {
        const paths = Array.from({ length: rows }, () => Array(cols).fill(1));
        const known = paths.map((row, r) => row.map((_, c) => r === 0 || c === 0));
        const steps = [];
        let asks = 0;
        const push = (o, active = [], done = []) => steps.push({ items: [], grid: asTiles({ rows: paths.map((row, r) => row.map((v, c) => (known[r][c] ? v : '·'))), active, done }), ...o });
        push({ say: 'Along the top and the left edge there is only the straight way: 1 path to each cell.', vars: { rows, cols }, pseudoLine: 1, cppLine: 4 }, paths.flatMap((row, r) => row.map((_, c) => [r, c])).filter(([r, c]) => !r || !c));
        for (let r = 1; r < rows; r++) for (let c = 1; c < cols; c++) {
          const up = paths[r - 1][c];
          const left = paths[r][c - 1];
          if (asks < 3 && (up !== 1 || left !== 1)) {
            asks++;
            push({
              say: `Now row ${r}, column ${c}.`,
              ask: { q: `Above stands ${up}, on the left ${left}. How many paths lead to this cell?`, choices: [
                { text: `${up + left}`, why: `${up} + ${left}.`, right: true },
                ...others(up + left, [[up * left, 'You come from one or from the other, so add and do not multiply.'], [up + left + 1, 'The last step is fixed in each group. It adds no path.'], [Math.max(up, left), 'The paths over the other neighbour count too.']])
              ] },
              vars: { r, c }, pseudoLine: [2, 3], cppLine: [5, 6]
            }, [[r, c]], [[r - 1, c], [r, c - 1]]);
          }
          paths[r][c] = up + left;
          known[r][c] = true;
          push({ say: `${up} from above and ${left} from the left make ${up + left}.`, vars: { r, c }, pseudoLine: [3, 4], cppLine: [6, 7] }, [[r, c]], [[r - 1, c], [r, c - 1]]);
        }
        const answer = paths[rows - 1][cols - 1];
        push({ say: answer === 1 ? 'There is 1 path.' : `There are ${answer} paths to the last cell.`, vars: { rows, cols }, pseudoLine: 5, cppLine: 10, result: answer }, [[rows - 1, cols - 1]]);
        return steps;
      }
    },
    {
      id: 'one-row',
      name: 'Keep only one row',
      wasteful: 'The table keeps all rows, though each one needs only the row just above it.',
      idea: 'Keep one row and write over it. Before a place is changed it still holds the number from above. The place on its left has been changed already. Add the two.',
      hasCallStack: false,
      pseudo: [
        'procedure countPaths(rows, cols):',
        '  paths = array of size cols filled with 1',
        '  for r from 1 to rows - 1:',
        '    for c from 1 to cols - 1:',
        '      paths[c] = paths[c] + paths[c - 1]',
        '  return paths[cols - 1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countPaths(int rows, int cols) {',
        '    vector<int> paths(cols, 1);',
        '    for (int r = 1; r < rows; ++r) {',
        '        for (int c = 1; c < cols; ++c) {',
        '            paths[c] = paths[c] + paths[c - 1];',
        '        }',
        '    }',
        '    return paths[cols - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You fill row $5$. Which older rows do you still need?',
          answer: 'Only row $4$.',
          choices: [
            { text: 'Only the one just above', why: 'Each cell looks one step up and one step left.', right: true },
            { text: 'All rows above', why: 'Their numbers are already contained in row $4$.' },
            { text: 'None', why: 'The step from above needs the row above.' }
          ],
          code: ['keep one row, and turn it into the next one'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do for each further row of the grid?',
          answer: 'Go through the kept row once, from left to right, and update each place.',
          choices: [
            { text: 'Go through the row once and update it', why: 'After that it stands for the next row of the grid.', right: true },
            { text: 'Make a new row and throw the old one away', why: 'It works, but one row is enough.' },
            { text: 'Update only the last place', why: 'The next row needs all places.' }
          ],
          code: ['for each further row:', '  for each place c from the left:', '    update paths[c]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are at place $c$. What does `paths[c]` hold just before you change it?',
          answer: 'The number of the cell above, from the old row.',
          choices: [
            { text: 'The number of the cell above', why: 'It was written there one row earlier.', right: true },
            { text: 'The number of the cell on the left', why: 'That one is at place $c - 1$.' },
            { text: '$1$, as at the start', why: 'That is so only for the first turn.' }
          ],
          code: ['for each further row:', '  for each place c from the left:', '    paths[c] = paths[c] + paths[c - 1]'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the row hold at the start?',
          answer: 'The first row of the grid: ones everywhere.',
          choices: [
            { text: 'Ones, the first row of the grid', why: 'There is one path to each cell along the top edge.', right: true },
            { text: 'Zeros', why: 'Then all sums would stay $0$.' },
            { text: 'A one, then zeros', why: 'That stands for a row above the grid. It works only if the loop also visits the first row.' }
          ],
          code: ['paths = array of size cols filled with 1', 'for each further row:', '  for each place c from the left:', '    paths[c] = paths[c] + paths[c - 1]', 'return paths[cols - 1]'],
          added: [0, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why must you go from left to right?',
          answer: '`paths[c - 1]` has to belong to the new row already. It is the cell on the left.',
          choices: [
            { text: 'The place on the left must be updated first', why: 'Going the other way, you would add the old number, that of the cell diagonally above.', right: true },
            { text: 'So that no place is used twice', why: 'That was the reason in the knapsack. Here the new value is wanted.' },
            { text: 'The direction makes no difference', why: 'From right to left, the sums come out wrong from the second row on.' }
          ],
          code: ['paths = array of size cols filled with 1', 'for r from 1 to rows - 1:', '  for c from 1 to cols - 1:', '    paths[c] = paths[c] + paths[c - 1]', 'return paths[cols - 1]'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is place $0$ never changed?',
          answer: 'It stands for the first column, and there every cell has exactly one path.',
          choices: [
            { text: 'In the first column the number is always $1$', why: 'You get there only by going straight down.', right: true },
            { text: 'It is forgotten', why: 'It is right as it is.' },
            { text: 'It is the starting cell', why: 'It stands for the first cell of every row.' }
          ],
          code: ['procedure countPaths(rows, cols):', '  paths = array of size cols filled with 1', '  for r from 1 to rows - 1:', '    for c from 1 to cols - 1:', '      paths[c] = paths[c] + paths[c - 1]', '  return paths[cols - 1]'],
          added: [0]
        }
      ],
      generateSteps({ rows, cols }) {
        const paths = Array(cols).fill(1);
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: paths.map((val, id) => ({ id, val })), ...o });
        push({ say: 'The kept row stands for the first row of the grid: 1 path to each cell.', vars: { rows, cols }, pseudoLine: 1, cppLine: 4 });
        for (let r = 1; r < rows; r++) for (let c = 1; c < cols; c++) {
          const up = paths[c];
          const left = paths[c - 1];
          if (asks < 2 && (up !== 1 || left !== 1)) {
            asks++;
            push({
              say: `Row ${r}, place ${c}.`,
              ask: { q: `The place holds ${up}, and the one on its left ${left}. What does it hold afterwards?`, choices: [
                { text: `${up + left}`, why: `${up} from the row above, and ${left} from the left.`, right: true },
                ...others(up + left, [[2 * left, 'The number at the place itself counts too.'], [2 * up, 'Add the place on the left, not the same place again.'], [up + left + 1, 'Add the two numbers, nothing else.'], [left, 'The old number from above must not get lost.']])
              ] },
              vars: { r, c }, pseudoLine: [2, 3], cppLine: [5, 6], active: [c - 1, c]
            });
          }
          paths[c] = up + left;
          push({ say: `${up} + ${left} = ${up + left}.${c === cols - 1 ? ` The row now stands for row ${r} of the grid.` : ''}`, vars: { r, c }, pseudoLine: [3, 4], cppLine: [6, 7], active: [c - 1, c], found: [c] });
        }
        push({ say: `The last place holds the answer: ${paths[cols - 1]}.`, vars: { rows, cols }, pseudoLine: 5, cppLine: 10, found: [cols - 1], result: paths[cols - 1] });
        return steps;
      }
    }
  ],
  slips: [
    'Filling the first row or column with $0$.',
    'Mixing up rows and columns when the table is made.',
    'Returning `paths[rows][cols]`, which is one step outside.'
  ],
  quiz: [
    {
      q: 'How many paths does a grid with $3$ rows and $3$ columns have?',
      choices: [
        { text: '$6$', why: 'The table is 1 1 1, then 1 2 3, then 1 3 6.', right: true },
        { text: '$9$', why: 'That is the number of cells.' },
        { text: '$4$', why: 'Every path has four steps. There are more than four paths.' }
      ]
    },
    {
      q: 'A grid has $2$ rows and $100$ columns. How many paths are there?',
      choices: [
        { text: '$100$', why: 'You go down exactly once, in any of the 100 columns.', right: true },
        { text: '$200$', why: 'That is the number of cells.' },
        { text: '$2^{100}$', why: 'After stepping down, there is no choice left.' }
      ]
    },
    {
      q: 'Each cell now has a cost, and you want the cheapest path. What changes?',
      choices: [
        { text: 'Take the smaller neighbour and add the cost of the cell', why: 'The sum becomes a minimum. The order of the cells stays the same.', right: true },
        { text: 'Always step to the cheaper cell', why: 'A cheap step can lead into a dear region.' },
        { text: 'Multiply the costs of the neighbours', why: 'Costs along a path are added.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Each cell of the grid with $m$ rows and $n$ columns is filled once.',
    space: '$O(n)$',
    spaceExplain: 'One row is kept. The full table needs $O(m \\cdot n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/grid-unique-paths',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/grid-unique-paths'
  }
};
