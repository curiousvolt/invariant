// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'unique-paths-ii',
  topic: 'dp',
  title: 'Unique paths II',
  summary: 'In a grid, $0$ is a free cell and $1$ is blocked. You go from the top left cell to the bottom right one and may only step right or down, never onto a blocked cell. How many different paths are there?',
  defaultInput: { grid: [[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0]] },
  extraInputs: [{ grid: [[0]] }, { grid: [[1]] }, { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }, { grid: [[0, 0, 0], [0, 0, 1], [0, 1, 0]] }, { grid: [[0, 1, 0]] }],
  makeInput() {
    const rows = 3;
    const cols = 3 + Math.floor(Math.random() * 2);
    const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (Math.random() < 0.2 ? 1 : 0)));
    grid[0][0] = 0;
    grid[rows - 1][cols - 1] = 0;
    return { grid };
  },
  expected({ grid }) {
    // walk every path
    const go = (r, c) => {
      if (r >= grid.length || c >= grid[0].length || grid[r][c] === 1) return 0;
      return r === grid.length - 1 && c === grid[0].length - 1 ? 1 : go(r + 1, c) + go(r, c + 1);
    };
    return go(0, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size(), m = g[0].size();',
    '    function<int(int, int)> go = [&](int r, int c) -> int {',
    '      if (r >= n || c >= m || g[r][c]) return 0;',
    '      return r == n - 1 && c == m - 1 ? 1 : go(r + 1, c) + go(r, c + 1);',
    '    };',
    '    return go(0, 0);',
    '  };',
    '  if (countPaths({{0, 0, 0}, {0, 1, 0}, {0, 0, 0}}) != 2 || countPaths({{0, 0, 0}, {0, 0, 1}, {0, 1, 0}}) != 0) return 1;',
    '  if (countPaths({{1}}) != 0 || countPaths({{0}}) != 1 || countPaths({{0, 1, 0}}) != 0 || countPaths({{0}, {1}, {0}}) != 0) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<vector<int>> g(1 + rand() % 6, vector<int>(1 + rand() % 6));',
    '    int odds = 3 + rand() % 6;',
    '    for (auto& row : g) for (int& x : row) x = rand() % odds == 0;',
    '    if (countPaths(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One new rule, one new line. If your table is well built, extra conditions are cheap.',
    uses: [
      { title: 'Closed roads', detail: 'Some crossings are closed today. How many shortest routes are left?' },
      { title: 'Broken cells', detail: 'A chip has faulty spots. Engineers count how many ways around them remain.' }
    ]
  },
  story: {
    title: 'A blocked cell counts zero',
    text: 'No path leads to a blocked cell. So write $0$ into it, and everything else takes care of itself: its neighbours below and to the right add this $0$ and get nothing from there. Only the edges need more care than before. Once a cell on the edge is blocked, all cells behind it on that edge are cut off too.'
  },
  guessFirst: {
    question: 'In a grid with $3$ rows and $3$ columns, only the second cell of the first row is blocked. How many of the $6$ paths are left?',
    choices: ['$3$', '$5$', '$2$'],
    correctIndex: 0,
    explanation: 'The first step can only go down. From there a grid with $2$ rows and $3$ columns is left, and that has $3$ paths.'
  },
  onlyOneNote: 'As in "Grid unique paths", a single row would be enough. The table is shown here because it is easier to see how a blocked cell cuts off what lies behind it.',
  approaches: [
    {
      id: 'table',
      name: 'The same table with zeros at blocked cells',
      wasteful: null,
      idea: 'Go through the cells row by row. A blocked cell gets $0$. The start gets $1$. Every other cell adds the number from above and the one from the left, if those cells exist.',
      hasCallStack: false,
      pseudo: [
        'procedure countPaths(grid):',
        '  rows = length of grid',
        '  cols = length of grid[0]',
        '  paths = array of size rows filled with array of size cols filled with 0',
        '  for r from 0 to rows - 1:',
        '    for c from 0 to cols - 1:',
        '      if grid[r][c] == 1:',
        '        continue',
        '      if r == 0 and c == 0:',
        '        paths[r][c] = 1',
        '      if r > 0:',
        '        paths[r][c] = paths[r][c] + paths[r - 1][c]',
        '      if c > 0:',
        '        paths[r][c] = paths[r][c] + paths[r][c - 1]',
        '  return paths[rows - 1][cols - 1]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countPaths(vector<vector<int>> grid) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    vector<vector<int>> paths(rows, vector<int>(cols, 0));',
        '    for (int r = 0; r < rows; ++r) {',
        '        for (int c = 0; c < cols; ++c) {',
        '            if (grid[r][c] == 1) {',
        '                continue;',
        '            }',
        '            if (r == 0 && c == 0) {',
        '                paths[r][c] = 1;',
        '            }',
        '            if (r > 0) {',
        '                paths[r][c] += paths[r - 1][c];',
        '            }',
        '            if (c > 0) {',
        '                paths[r][c] += paths[r][c - 1];',
        '            }',
        '        }',
        '    }',
        '    return paths[rows - 1][cols - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How many paths lead to a blocked cell?',
          answer: 'None, since you may not step on it.',
          choices: [
            { text: 'None', why: 'So its number is $0$, whatever its neighbours hold.', right: true },
            { text: 'As many as to its neighbours together', why: 'That is the rule for free cells.' },
            { text: 'One', why: 'Even one would let paths run through it.' }
          ],
          code: ['add the neighbours as before, but a blocked cell counts zero'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Do the loops change, compared with the grid without blocked cells?',
          answer: 'The order stays the same. But now they visit the edges too, because these are not always $1$.',
          choices: [
            { text: 'Same order, but the edges are visited too', why: 'A blocked cell on the edge cuts off those behind it.', right: true },
            { text: 'They must go around the blocked cells', why: 'All cells are visited. The blocked ones just keep their $0$.' },
            { text: 'They run twice', why: 'One walk is enough.' }
          ],
          code: ['for each cell, row by row from the top left:', '  a blocked cell gets 0', '  any other gets the sum of the one above and the one on the left'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The cell above is blocked, and $3$ paths lead to the cell on the left. How many lead to this free cell?',
          answer: '$3$: nothing from above, $3$ from the left.',
          choices: [
            { text: '$3$', why: '$0 + 3$.', right: true },
            { text: '$0$', why: 'Only the way from above is closed.' },
            { text: '$4$', why: 'The blocked cell adds nothing.' }
          ],
          code: ['for each cell, row by row from the top left:', '  if grid[r][c] == 1:', '    continue', '  paths[r][c] = paths[r][c] + paths[r - 1][c]', '  paths[r][c] = paths[r][c] + paths[r][c - 1]'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the table hold at the start this time?',
          answer: 'Zeros. Only cells that can really be reached get more.',
          choices: [
            { text: 'Zeros', why: 'A blocked cell is then simply skipped.', right: true },
            { text: 'Ones, as before', why: 'Then blocked cells and those behind them would count as reached.' },
            { text: 'The grid itself', why: 'The table counts paths. The grid says what is blocked.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'paths = array of size rows filled with array of size cols filled with 0', 'for each cell, row by row from the top left:', '  if grid[r][c] == 1:', '    continue', '  if it is the start: paths[r][c] = 1', '  add the number from above and the one from the left', 'return paths[rows - 1][cols - 1]'],
          added: [0, 1, 2, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why are there tests like `r > 0`?',
          answer: 'In the first row there is no cell above. Reading it would be an error.',
          choices: [
            { text: 'The first row has nothing above it', why: 'The same goes for the first column and `c > 0`.', right: true },
            { text: 'To leave out blocked cells', why: 'That is done by the first test.' },
            { text: 'To count the start only once', why: 'The start has a test of its own.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'paths = array of size rows filled with array of size cols filled with 0', 'for each cell, row by row from the top left:', '  if grid[r][c] == 1:', '    continue', '  if r == 0 and c == 0:', '    paths[r][c] = 1', '  if r > 0:', '    paths[r][c] = paths[r][c] + paths[r - 1][c]', '  if c > 0:', '    paths[r][c] = paths[r][c] + paths[r][c - 1]', 'return paths[rows - 1][cols - 1]'],
          added: [6, 7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The starting cell itself is blocked. What comes out?',
          answer: '$0$. It is skipped before it can get its $1$, so all other cells stay $0$ too.',
          choices: [
            { text: '$0$', why: 'The test for blocked cells comes first.', right: true },
            { text: '$1$', why: 'The line that sets the $1$ is never reached.' },
            { text: 'The number of paths without the first cell', why: 'Every path has to begin there.' }
          ],
          code: ['procedure countPaths(grid):', '  rows = length of grid', '  cols = length of grid[0]', '  paths = array of size rows filled with array of size cols filled with 0', '  for r from 0 to rows - 1:', '    for c from 0 to cols - 1:', '      if grid[r][c] == 1:', '        continue', '      if r == 0 and c == 0:', '        paths[r][c] = 1', '      if r > 0:', '        paths[r][c] = paths[r][c] + paths[r - 1][c]', '      if c > 0:', '        paths[r][c] = paths[r][c] + paths[r][c - 1]', '  return paths[rows - 1][cols - 1]'],
          added: [4, 5]
        }
      ],
      generateSteps({ grid }) {
        const rows = grid.length;
        const cols = grid[0].length;
        const paths = grid.map((row) => row.map(() => 0));
        const known = grid.map((row) => row.map(() => false));
        const steps = [];
        let asks = 0;
        const push = (o, active = [], done = []) => steps.push({ items: [], grid: asTiles({ rows: paths.map((row, r) => row.map((v, c) => (grid[r][c] ? 'X' : known[r][c] ? v : '·'))), active, done }), ...o });
        push({ say: 'X marks a blocked cell. No cell has a number yet.', vars: { rows, cols }, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          if (grid[r][c]) {
            push({ say: 'This cell is blocked. It keeps 0, so nothing passes on from here.', vars: { r, c }, pseudoLine: [6, 7], cppLine: [9, 10] }, [[r, c]]);
            continue;
          }
          const from = [];
          if (r) from.push([r - 1, c]);
          if (c) from.push([r, c - 1]);
          const up = r ? paths[r - 1][c] : 0;
          const left = c ? paths[r][c - 1] : 0;
          const value = !r && !c ? 1 : up + left;
          if (r && c && asks < 3 && (grid[r - 1][c] || grid[r][c - 1] || up + left > 2)) {
            asks++;
            const a = grid[r - 1][c] ? 'The cell above is blocked' : `Above stands ${up}`;
            const b = grid[r][c - 1] ? 'the cell on the left is blocked' : `on the left ${left}`;
            push({
              say: `Now row ${r}, column ${c}.`,
              ask: { q: `${a}, ${b}. How many paths lead to this cell?`, choices: [
                { text: `${value}`, why: `${up} + ${left}. A blocked cell gives 0.`, right: true },
                ...others(value, [[value + 1, 'A blocked cell adds nothing, and neither does the last step.'], [Math.max(0, value - 1), 'Add the numbers of both neighbours.'], [value + 2, 'Add the numbers of both neighbours.']])
              ] },
              vars: { r, c }, pseudoLine: [4, 5], cppLine: [7, 8]
            }, [[r, c]], from);
          }
          paths[r][c] = value;
          known[r][c] = true;
          push({ say: !r && !c ? 'The start: there is 1 way to be here.' : r && c ? `${up} from above and ${left} from the left make ${value}.` : r ? `On the left edge only the cell above counts: ${value}.` : `In the top row only the cell on the left counts: ${value}.`, vars: { r, c }, pseudoLine: !r && !c ? [8, 9] : [...(r ? [10, 11] : []), ...(c ? [12, 13] : [])], cppLine: !r && !c ? [12, 13] : [...(r ? [15, 16] : []), ...(c ? [18, 19] : [])] }, [[r, c]], from);
        }
        const answer = paths[rows - 1][cols - 1];
        push({ say: answer === 1 ? 'There is 1 path.' : `There are ${answer} paths.`, vars: { rows, cols }, pseudoLine: 14, cppLine: 23, result: answer }, [[rows - 1, cols - 1]]);
        return steps;
      }
    }
  ],
  slips: [
    'Filling the first row and column with $1$ without looking for blocked cells there.',
    'Mixing up the grid and the table. In the grid, $1$ means blocked.',
    'Forgetting that the start or the end can be blocked.'
  ],
  quiz: [
    {
      q: 'In the first row, the third of $5$ cells is blocked. Which numbers does the first row get?',
      choices: [
        { text: '$1, 1, 0, 0, 0$', why: 'Behind the block, the cells of the first row can no longer be reached.', right: true },
        { text: '$1, 1, 0, 1, 1$', why: 'The fourth cell can only be reached from the third.' },
        { text: '$1, 1, 1, 1, 1$', why: 'That is so without the block.' }
      ]
    },
    {
      q: 'The last cell is blocked. What is the answer?',
      choices: [
        { text: '$0$', why: 'Nobody may step onto the goal.', right: true },
        { text: 'The sum of the two cells before it', why: 'That would be right for a free cell.' },
        { text: '$-1$', why: 'The number of paths is asked for, and there are none.' }
      ]
    },
    {
      q: 'You may now step up and left as well. Does this table still work?',
      choices: [
        { text: 'It does not, cells would then depend on each other in circles', why: 'There is no order any more in which both neighbours are done first.', right: true },
        { text: 'It does, just add all four neighbours', why: 'Some of them have no number yet when they are needed.' },
        { text: 'It does, if you run it twice', why: 'Without a direction, paths could also go round and round.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Each cell of the grid with $m$ rows and $n$ columns is visited once.',
    space: '$O(m \\cdot n)$',
    spaceExplain: 'The table has one number for each cell.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/unique-paths-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/unique-paths-ii-obstacles'
  }
};
