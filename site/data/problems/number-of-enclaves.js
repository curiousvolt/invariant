const board = (g, extra) => ({ rows: g.map((row, r) => row.map((val, c) => ({ id: `${r}:${c}`, val }))), ...extra });
const WAYS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

export default {
  slug: 'number-of-enclaves',
  topic: 'graphs',
  title: 'Number of enclaves',
  summary: 'In a grid, $1$ is land and $0$ is water. You may walk up, down, left and right over land. Count the land cells from which you can never reach the edge of the grid.',
  defaultInput: { grid: [[0, 0, 0, 1, 0], [1, 1, 0, 1, 0], [0, 0, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 0, 0, 0]] },
  extraInputs: [{ grid: [[1]] }, { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }, { grid: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] }],
  makeInput() {
    return { grid: Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => (Math.random() < 0.42 ? 1 : 0))) };
  },
  expected({ grid }) {
    // a cell is free if it is on the edge or beside a free cell
    const free = grid.map((row, r) => row.map((v, c) => v === 1 && (r === 0 || c === 0 || r === grid.length - 1 || c === row.length - 1)));
    for (let again = true; again; ) {
      again = false;
      grid.forEach((row, r) => row.forEach((v, c) => {
        if (v && !free[r][c] && WAYS.some(([a, b]) => free[r + a]?.[c + b])) free[r][c] = again = true;
      }));
    }
    return grid.flat().filter((v, i) => v && !free.flat()[i]).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size(), m = g[0].size(), left = 0;',
    '    vector<vector<int>> f(n + 2, vector<int>(m + 2, 1));',
    '    for (int r = 1; r <= n; ++r) for (int c = 1; c <= m; ++c) f[r][c] = 0;',
    '    for (int k = 0; k < n * m; ++k) for (int r = 1; r <= n; ++r) for (int c = 1; c <= m; ++c)',
    '      if (g[r - 1][c - 1] && (f[r - 1][c] || f[r + 1][c] || f[r][c - 1] || f[r][c + 1])) f[r][c] = 1;',
    '    for (int r = 1; r <= n; ++r) for (int c = 1; c <= m; ++c) left += g[r - 1][c - 1] && !f[r][c];',
    '    return left;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{1}}, {{0}}, {{0, 0, 0}, {0, 1, 0}, {0, 0, 0}}, {{0, 0, 0, 0}, {1, 0, 1, 0}, {0, 1, 1, 0}, {0, 0, 0, 0}}, {{0, 0, 0, 1}, {0, 1, 1, 0}, {0, 1, 1, 0}, {0, 0, 0, 1}, {0, 1, 1, 0}}, {{1, 1, 1}, {1, 1, 1}, {1, 1, 1}}};',
    '  for (auto& g : fixed) if (countEnclosed(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 7, m = 1 + rand() % 7;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) x = rand() % 10 < 5;',
    '    if (countEnclosed(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not ask each cell whether it can get out. Start outside, remove everyone who can, and count who is left.',
    uses: [
      { title: 'Go and other board games', detail: 'Stones that are closed in on all sides are captured. The same walk finds which groups still have a way out.' },
      { title: 'Holes in a shape', detail: 'Fill a drawing from its border. Whatever the paint does not reach is a hole inside a closed line.' }
    ]
  },
  story: {
    title: 'Flood from the shore',
    text: 'Finding the closed-in cells directly is awkward: a cell is closed in only if every way out fails, and you would have to try them all. The opposite is easy. A cell can get out exactly when it is joined to land on the edge. So walk inwards from the edge, wipe out what you find, and count what remains.'
  },
  guessFirst: {
    question: 'A grid has $6$ rows and $8$ columns and is all land. How many land cells are closed in?',
    choices: ['$0$', '$24$', '$48$'],
    correctIndex: 0,
    explanation: 'From every cell you can walk over land to the edge. $24$ is the number of cells that are not on the edge themselves, but they are not cut off.'
  },
  onlyOneNote: 'You could walk from each land cell and see whether it reaches the edge. That repeats the same walk many times. Starting from the edge visits each cell once. A waiting line works as well as the recursive walk.',
  approaches: [
    {
      id: 'from-the-edge',
      name: 'Sink everything joined to the edge',
      wasteful: null,
      idea: 'For every land cell on the edge, sink all the land joined to it. The land that is left cannot reach the edge, so count it.',
      hasCallStack: true,
      pseudo: [
        'procedure sink(grid, r, c):',
        '  if r < 0 or r >= length of grid or c < 0 or c >= length of grid[0]:',
        '    return',
        '  if grid[r][c] == 0:',
        '    return',
        '  grid[r][c] = 0',
        '  sink(grid, r - 1, c)',
        '  sink(grid, r, c + 1)',
        '  sink(grid, r + 1, c)',
        '  sink(grid, r, c - 1)',
        'procedure countEnclosed(grid):',
        '  rows = length of grid',
        '  cols = length of grid[0]',
        '  for r from 0 to rows - 1:',
        '    sink(grid, r, 0)',
        '    sink(grid, r, cols - 1)',
        '  for c from 0 to cols - 1:',
        '    sink(grid, 0, c)',
        '    sink(grid, rows - 1, c)',
        '  count = 0',
        '  for r from 0 to rows - 1:',
        '    for c from 0 to cols - 1:',
        '      count = count + grid[r][c]',
        '  return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void sink(vector<vector<int>>& grid, int r, int c) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    if (r < 0 || r >= rows || c < 0 || c >= cols) {',
        '        return;',
        '    }',
        '    if (grid[r][c] == 0) {',
        '        return;',
        '    }',
        '    grid[r][c] = 0;',
        '    sink(grid, r - 1, c);',
        '    sink(grid, r, c + 1);',
        '    sink(grid, r + 1, c);',
        '    sink(grid, r, c - 1);',
        '}',
        '',
        'int countEnclosed(vector<vector<int>> grid) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    for (int r = 0; r < rows; ++r) {',
        '        sink(grid, r, 0);',
        '        sink(grid, r, cols - 1);',
        '    }',
        '    for (int c = 0; c < cols; ++c) {',
        '        sink(grid, 0, c);',
        '        sink(grid, rows - 1, c);',
        '    }',
        '    int count = 0;',
        '    for (int r = 0; r < rows; ++r) {',
        '        for (int c = 0; c < cols; ++c) {',
        '            count += grid[r][c];',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to know who is locked inside a building at night. What is easier than testing every room?',
          answer: 'Walk in from the open doors and mark every room you can get to. The unmarked rooms are locked in.',
          choices: [
            { text: 'Walk in from the doors and mark what you reach', why: 'One walk settles it for all rooms.', right: true },
            { text: 'From each room, try to find a way out', why: 'Neighbouring rooms would repeat the same search.' },
            { text: 'Mark the rooms that have no door to the street', why: 'Such a room may still lead out through another.' }
          ],
          code: ['remove all land joined to the edge; count the land that is left'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'From which cells do you start the sinking?',
          answer: 'From every land cell in the first and last row and in the first and last column.',
          choices: [
            { text: 'From all cells on the four sides', why: 'Every way out goes through one of them.', right: true },
            { text: 'From the four corners', why: 'Land can touch the edge anywhere.' },
            { text: 'From every land cell', why: 'Then nothing at all would be left.' }
          ],
          code: ['for r from 0 to rows - 1: start at (r, first column) and (r, last column)', 'for c from 0 to cols - 1: start at (first row, c) and (last row, c)', 'count the land that is left'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does `sink` do with a land cell?',
          answer: 'It turns the cell into water and goes on to its four neighbours. It is a flood fill.',
          choices: [
            { text: 'It makes the cell water and goes on to its neighbours', why: 'Everything joined to the edge disappears.', right: true },
            { text: 'It makes only this cell water', why: 'Land behind it can get out as well and must go too.' },
            { text: 'It adds one to the count', why: 'These are the cells that do not count.' }
          ],
          code: ['procedure sink(grid, r, c):', '  grid[r][c] = 0', '  sink the four neighbours that are land', 'for r from 0 to rows - 1:', '  sink(grid, r, 0)', '  sink(grid, r, cols - 1)', 'for c from 0 to cols - 1:', '  sink(grid, 0, c)', '  sink(grid, rows - 1, c)', 'count the land that is left'],
          added: [0, 1, 2, 4, 5, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After the sinking, how do you get the answer?',
          answer: 'Go over the grid once more and add up all the $1$s that are left.',
          choices: [
            { text: 'Add up the numbers in the grid', why: 'Land is $1$ and water is $0$, so the sum is the number of land cells.', right: true },
            { text: 'Count how many cells were sunk', why: 'Those are the ones that can get out.' },
            { text: 'Count the walks that were started', why: 'That has nothing to do with the cells inside.' }
          ],
          code: ['procedure sink(grid, r, c):', '  grid[r][c] = 0', '  sink the four neighbours that are land', 'procedure countEnclosed(grid):', '  rows = length of grid', '  cols = length of grid[0]', '  for r from 0 to rows - 1:', '    sink(grid, r, 0)', '    sink(grid, r, cols - 1)', '  for c from 0 to cols - 1:', '    sink(grid, 0, c)', '    sink(grid, rows - 1, c)', '  count = 0', '  for r from 0 to rows - 1:', '    for c from 0 to cols - 1:', '      count = count + grid[r][c]', '  return count'],
          added: [3, 4, 5, 12, 13, 14, 15, 16]
        },
        {
          label: '5. The decision (condition)',
          question: 'The loops call `sink` for every edge cell, also for water. What makes that harmless?',
          answer: '`sink` returns at once when the cell is $0$.',
          choices: [
            { text: '`sink` returns at once on water', why: 'So the loops need no test of their own.', right: true },
            { text: 'Water on the edge never happens', why: 'It is very common.' },
            { text: 'Water turns into land and back', why: 'Nothing ever becomes land here.' }
          ],
          code: ['procedure sink(grid, r, c):', '  if grid[r][c] == 0:', '    return', '  grid[r][c] = 0', '  sink(grid, r - 1, c)', '  sink(grid, r, c + 1)', '  sink(grid, r + 1, c)', '  sink(grid, r, c - 1)', 'procedure countEnclosed(grid):', '  rows = length of grid', '  cols = length of grid[0]', '  for r from 0 to rows - 1:', '    sink(grid, r, 0)', '    sink(grid, r, cols - 1)', '  for c from 0 to cols - 1:', '    sink(grid, 0, c)', '    sink(grid, rows - 1, c)', '  count = 0', '  for r from 0 to rows - 1:', '    for c from 0 to cols - 1:', '      count = count + grid[r][c]', '  return count'],
          added: [1, 2, 4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The grid has a single row. What is the answer, whatever it holds?',
          answer: '$0$. Every cell lies on the edge, so all land is sunk.',
          choices: [
            { text: '$0$', why: 'In one row every cell is an edge cell.', right: true },
            { text: 'The number of land cells', why: 'They are all on the edge and can get out.' },
            { text: 'It depends on the water between them', why: 'A cell on the edge needs no way through others.' }
          ],
          code: ['procedure sink(grid, r, c):', '  if r < 0 or r >= length of grid or c < 0 or c >= length of grid[0]:', '    return', '  if grid[r][c] == 0:', '    return', '  grid[r][c] = 0', '  sink(grid, r - 1, c)', '  sink(grid, r, c + 1)', '  sink(grid, r + 1, c)', '  sink(grid, r, c - 1)', 'procedure countEnclosed(grid):', '  rows = length of grid', '  cols = length of grid[0]', '  for r from 0 to rows - 1:', '    sink(grid, r, 0)', '    sink(grid, r, cols - 1)', '  for c from 0 to cols - 1:', '    sink(grid, 0, c)', '    sink(grid, rows - 1, c)', '  count = 0', '  for r from 0 to rows - 1:', '    for c from 0 to cols - 1:', '      count = count + grid[r][c]', '  return count'],
          added: [1, 2]
        }
      ],
      generateSteps({ grid }) {
        const g = grid.map((row) => [...row]);
        const [rows, cols] = [g.length, g[0].length];
        const sunk = [];
        const stack = [];
        const steps = [];
        let asks = 0;
        const push = (o, active = []) => steps.push({ items: [], grid: board(g, { active, done: sunk.map((p) => [...p]) }), callStack: [...stack], ...o });
        push({ say: '1 is land and 0 is water. Start from the land on the four sides.', vars: { rows, cols }, pseudoLine: [10, 11, 12], cppLine: [19, 20, 21] });
        const sink = (r, c, pl, cl) => {
          stack.push(`sink(${r}, ${c})`);
          g[r][c] = 0;
          sunk.push([r, c]);
          push({ say: `Row ${r}, column ${c} is joined to the edge. Sink it and try its four neighbours.`, vars: { r, c }, pseudoLine: pl, cppLine: cl }, [[r, c]]);
          for (const [a, b] of WAYS) if (g[r + a]?.[c + b] === 1) sink(r + a, c + b, [5, 6, 7, 8, 9], [12, 13, 14, 15, 16]);
          stack.pop();
        };
        const from = (r, c, pl, cl) => {
          if (g[r][c] !== 1) return;
          push({ say: `Row ${r}, column ${c} is land on the edge. Start there.`, vars: { r, c }, pseudoLine: pl, cppLine: cl }, [[r, c]]);
          sink(r, c, [5, 6, 7, 8, 9], [12, 13, 14, 15, 16]);
        };
        for (let r = 0; r < rows; r++) { from(r, 0, [13, 14], [22, 23]); from(r, cols - 1, [13, 15], [22, 24]); }
        for (let c = 0; c < cols; c++) { from(0, c, [16, 17], [26, 27]); from(rows - 1, c, [16, 18], [26, 28]); }
        const count = g.flat().reduce((a, b) => a + b, 0);
        const all = grid.flat().reduce((a, b) => a + b, 0);
        asks++;
        push({
          say: 'All land that touches the edge, directly or through other land, has been sunk.',
          ask: { q: 'Every cell joined to the edge has been sunk. What is the answer now?', choices: [
            { text: 'The number of 1s still in the grid', why: 'They could not be reached from the edge, so they cannot reach it either.', right: true },
            { text: 'The number of cells that were sunk', why: 'Those are the cells that can get out.' },
            { text: 'The number of separate groups that are left', why: 'The task counts cells, not groups.' }
          ] },
          vars: { rows, cols }, pseudoLine: 19, cppLine: 30
        });
        const left = g.flatMap((row, r) => row.map((v, c) => [v, r, c])).filter(([v]) => v).map(([, r, c]) => [r, c]);
        push({ say: `Of ${all} land cell${all === 1 ? '' : 's'}, ${count} ${count === 1 ? 'is' : 'are'} closed in.`, vars: { count }, pseudoLine: [20, 21, 22, 23], cppLine: [31, 32, 33, 36], result: count }, left);
        return steps;
      }
    }
  ],
  slips: [
    'Counting islands and not cells.',
    'Removing only the edge cells themselves and forgetting the land joined to them.',
    'Checking the first and last row but not the first and last column.'
  ],
  quiz: [
    {
      q: 'The rows are [0, 1, 0], [0, 1, 0], [0, 0, 0]. How many cells are closed in?',
      choices: [
        { text: '$0$', why: 'The middle cell reaches the edge through the cell above it.', right: true },
        { text: '$1$', why: 'The middle cell is not cut off: the cell above it is land on the edge.' },
        { text: '$2$', why: 'The upper cell stands on the edge itself.' }
      ]
    },
    {
      q: 'Another task: change every group of $0$s that is closed in by $1$s into $1$s. How do you begin?',
      choices: [
        { text: 'Mark the 0s that are joined to the edge', why: 'All other 0s are closed in and can be changed. It is the same trick.', right: true },
        { text: 'Change every 0 that is not on the edge', why: 'Some of them lead to the edge.' },
        { text: 'Change every 0 with a 1 on each side', why: 'A closed-in group can have several 0s side by side.' }
      ]
    },
    {
      q: 'Why does starting from the edge save so much work?',
      choices: [
        { text: 'Each cell is sunk at most once in the whole run', why: 'Walks from different edge cells never repeat what is already sunk.', right: true },
        { text: 'The edge has more land than the middle', why: 'That need not be so.' },
        { text: 'The inner cells are never looked at', why: 'They are looked at in the final count.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'With $n$ rows and $m$ columns, each cell is sunk at most once and then looked at once more in the count.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'For one long winding island that many calls can be open at once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-enclaves',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-enclaves'
  }
};
