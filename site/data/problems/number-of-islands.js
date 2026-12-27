const board = (g, extra) => ({ rows: g.map((row, r) => row.map((val, c) => ({ id: `${r}:${c}`, val }))), ...extra });

export default {
  slug: 'number-of-islands',
  topic: 'graphs',
  title: 'Number of islands',
  summary: 'In a grid, $1$ is land and $0$ is water. Land cells belong to the same island if they touch at a side or at a corner. Count the islands.',
  defaultInput: { grid: [[1, 1, 0, 0, 1], [0, 0, 0, 0, 1], [0, 1, 0, 0, 0], [1, 0, 0, 1, 1]] },
  extraInputs: [{ grid: [[0]] }, { grid: [[1]] }, { grid: [[1, 0], [0, 1]] }, { grid: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] }],
  makeInput() {
    return { grid: Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => (Math.random() < 0.36 ? 1 : 0))) };
  },
  expected({ grid }) {
    // give each land cell a number and let touching cells agree on the smaller one
    const id = grid.map((row, r) => row.map((v, c) => (v ? r * row.length + c : -1)));
    for (let again = true; again; ) {
      again = false;
      id.forEach((row, r) => row.forEach((v, c) => {
        if (v < 0) return;
        for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1]) {
          const w = id[r + dr]?.[c + dc];
          if (w !== undefined && w >= 0 && w < id[r][c]) { id[r][c] = w; again = true; }
        }
      }));
    }
    return new Set(id.flat().filter((v) => v >= 0)).size;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size(), m = g[0].size();',
    '    vector<vector<int>> id(n, vector<int>(m, -1));',
    '    for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) if (g[r][c]) id[r][c] = r * m + c;',
    '    for (int k = 0; k < n * m; ++k) for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) if (id[r][c] >= 0)',
    '      for (int y = max(0, r - 1); y <= min(n - 1, r + 1); ++y) for (int x = max(0, c - 1); x <= min(m - 1, c + 1); ++x)',
    '        if (id[y][x] >= 0) id[r][c] = min(id[r][c], id[y][x]);',
    '    set<int> s;',
    '    for (auto& row : id) for (int v : row) if (v >= 0) s.insert(v);',
    '    return (int)s.size();',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{0}}, {{1}}, {{1, 0}, {0, 1}}, {{1, 0, 1}}, {{1, 1}, {1, 1}}, {{0, 1}, {1, 0}}, {{1, 1, 1}, {1, 0, 1}, {1, 1, 1}}};',
    '  for (auto& g : fixed) if (countIslands(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 6;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) x = rand() % 3 == 0;',
    '    if (countIslands(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Counting groups takes two parts: a loop that finds a new group, and a walk that uses the whole group up.',
    uses: [
      { title: 'Spots in a picture', detail: 'Count blood cells or stars: every joined patch of bright points is one thing.' },
      { title: 'Groups of friends', detail: 'The same loop and walk count how many separate groups there are in any network.' }
    ]
  },
  story: {
    title: 'Sink what you have counted',
    text: 'A plane flies over the sea, row by row. When it sees land, it adds one to the count and sinks the whole island. Whatever land it sees later must then belong to a new island. The sinking is a flood fill. The flight is just two loops.'
  },
  guessFirst: {
    question: 'The grid is $[1, 0]$ above $[0, 1]$, and corners count as touching. How many islands are there?',
    choices: ['$2$', '$1$', '$0$'],
    correctIndex: 1,
    explanation: 'The two land cells meet at a corner, so they are one island. If only sides counted, there would be two. Always check which rule the task uses.'
  },
  onlyOneNote: 'You could use a waiting line in place of the recursive calls, or join cells with a disjoint set. The plan stays the same: count one, then mark the whole island.',
  approaches: [
    {
      id: 'sink',
      name: 'Find land, count it, sink it',
      wasteful: null,
      idea: 'Look at every cell. If it is land, it belongs to an island that has not been counted. Add one, then turn the whole island into water.',
      hasCallStack: true,
      pseudo: [
        'procedure sink(grid, r, c):',
        '  if r < 0 or r >= length of grid or c < 0 or c >= length of grid[0]:',
        '    return',
        '  if grid[r][c] == 0:',
        '    return',
        '  grid[r][c] = 0',
        '  for dr from -1 to 1:',
        '    for dc from -1 to 1:',
        '      sink(grid, r + dr, c + dc)',
        'procedure countIslands(grid):',
        '  count = 0',
        '  for r from 0 to length of grid - 1:',
        '    for c from 0 to length of grid[0] - 1:',
        '      if grid[r][c] == 1:',
        '        count = count + 1',
        '        sink(grid, r, c)',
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
        '    for (int dr = -1; dr <= 1; ++dr) {',
        '        for (int dc = -1; dc <= 1; ++dc) {',
        '            sink(grid, r + dr, c + dc);',
        '        }',
        '    }',
        '}',
        '',
        'int countIslands(vector<vector<int>> grid) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    int count = 0;',
        '    for (int r = 0; r < rows; ++r) {',
        '        for (int c = 0; c < cols; ++c) {',
        '            if (grid[r][c] == 1) {',
        '                count++;',
        '                sink(grid, r, c);',
        '            }',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You count puddles in a yard, tile by tile. How do you avoid counting one large puddle several times?',
          answer: 'When you find one, count it and dry it completely before you go on.',
          choices: [
            { text: 'Count it, then dry all of it before going on', why: 'What is still wet later must be a new puddle.', right: true },
            { text: 'Count every wet tile', why: 'That gives the number of tiles, not of puddles.' },
            { text: 'Skip tiles beside a puddle', why: 'A puddle can wind around and touch tiles much later.' }
          ],
          code: ['for each piece of land not yet counted: count one, then remove its whole island'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Why must you look at every cell of the grid, and not start one walk?',
          answer: 'One walk covers one island. The others can be anywhere.',
          choices: [
            { text: 'One walk stays on its own island', why: 'It cannot cross water, so other islands need their own start.', right: true },
            { text: 'One walk may miss parts of its island', why: 'The walk reaches every joined cell.' },
            { text: 'To find the largest island', why: 'The size is not asked for.' }
          ],
          code: ['for r from 0 to length of grid - 1:', '  for c from 0 to length of grid[0] - 1:', '    if there is land at (r, c): count one and remove its island'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You find land at $(r, c)$. In which order do you count and sink?',
          answer: 'Add one to the count, then sink the whole island. Once for each island, not for each cell.',
          choices: [
            { text: 'Add one here, then sink without counting', why: 'The first cell found stands for the whole island.', right: true },
            { text: 'Add one for each cell that sinks', why: 'That counts land cells.' },
            { text: 'Sink only this cell and add one', why: 'The next cell of the same island would be counted again.' }
          ],
          code: ['for r from 0 to length of grid - 1:', '  for c from 0 to length of grid[0] - 1:', '    if grid[r][c] == 1:', '      count = count + 1', '      sink(grid, r, c)'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where does the code note that a cell has been visited?',
          answer: 'In the grid itself: the cell becomes $0$, like water.',
          choices: [
            { text: 'In the grid, by turning the land into water', why: 'Then neither the walk nor the loops stop there again.', right: true },
            { text: 'In `count`', why: '`count` is a single number. It cannot tell cells apart.' },
            { text: 'Nowhere, it is not needed', why: 'Two joined cells would call each other for ever.' }
          ],
          code: ['procedure sink(grid, r, c):', '  grid[r][c] = 0', '  sink every neighbour that is land', 'procedure countIslands(grid):', '  count = 0', '  for r from 0 to length of grid - 1:', '    for c from 0 to length of grid[0] - 1:', '      if grid[r][c] == 1:', '        count = count + 1', '        sink(grid, r, c)', '  return count'],
          added: [0, 1, 2, 3, 4, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'The two small loops give `dr` and `dc` the values $-1$, $0$ and $1$. One of the nine pairs is $(0, 0)$, the cell itself. Is that a problem?',
          answer: 'It is not. The cell is already water, so that call returns at once.',
          choices: [
            { text: 'It does no harm, the cell is already water', why: 'It was set to $0$ before the loops.', right: true },
            { text: 'It makes the calls run for ever', why: 'That would happen only if the cell were still land.' },
            { text: 'It counts the island twice', why: '`sink` never touches the count.' }
          ],
          code: ['procedure sink(grid, r, c):', '  if grid[r][c] == 0:', '    return', '  grid[r][c] = 0', '  for dr from -1 to 1:', '    for dc from -1 to 1:', '      sink(grid, r + dr, c + dc)', 'procedure countIslands(grid):', '  count = 0', '  for r from 0 to length of grid - 1:', '    for c from 0 to length of grid[0] - 1:', '      if grid[r][c] == 1:', '        count = count + 1', '        sink(grid, r, c)', '  return count'],
          added: [1, 2, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A land cell sits in the corner of the grid. How many of its eight neighbours exist, and what happens with the others?',
          answer: 'Three exist. The other calls land outside the grid, so the first test sends them back.',
          choices: [
            { text: 'Three, and the border test stops the other calls', why: 'It must come before reading the cell.', right: true },
            { text: 'Eight, the grid goes on at the other side', why: 'The grid has borders. Nothing wraps round.' },
            { text: 'Two, the ones that share a side', why: 'Corners count here, so the diagonal cell is a neighbour too.' }
          ],
          code: ['procedure sink(grid, r, c):', '  if r < 0 or r >= length of grid or c < 0 or c >= length of grid[0]:', '    return', '  if grid[r][c] == 0:', '    return', '  grid[r][c] = 0', '  for dr from -1 to 1:', '    for dc from -1 to 1:', '      sink(grid, r + dr, c + dc)', 'procedure countIslands(grid):', '  count = 0', '  for r from 0 to length of grid - 1:', '    for c from 0 to length of grid[0] - 1:', '      if grid[r][c] == 1:', '        count = count + 1', '        sink(grid, r, c)', '  return count'],
          added: [1, 2]
        }
      ],
      generateSteps({ grid }) {
        const g = grid.map((row) => [...row]);
        const [rows, cols] = [g.length, g[0].length];
        const sunk = [];
        const stack = [];
        const steps = [];
        let count = 0;
        let asks = 0;
        const push = (o, active = []) => steps.push({ items: [], grid: board(g, { active, done: sunk.map((p) => [...p]) }), callStack: [...stack], ...o });
        push({ say: '1 is land and 0 is water. Look at the cells row by row.', vars: { count }, pseudoLine: [9, 10], cppLine: [20, 23] });
        const sink = (r, c) => {
          stack.push(`sink(${r}, ${c})`);
          g[r][c] = 0;
          sunk.push([r, c]);
          push({ say: `Sink row ${r}, column ${c}, then try the cells around it.`, vars: { count, r, c }, pseudoLine: [5, 6, 7, 8], cppLine: [12, 13, 14, 15] }, [[r, c]]);
          for (const dr of [-1, 0, 1]) for (const dc of [-1, 0, 1]) if (g[r + dr]?.[c + dc] === 1) sink(r + dr, c + dc);
          stack.pop();
        };
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (!g[r][c]) continue;
            const around = [-1, 0, 1].flatMap((dr) => [-1, 0, 1].map((dc) => [r + dr, c + dc])).filter(([y, x]) => (y !== r || x !== c) && g[y]?.[x] === 1).length;
            if (asks < 3) {
              asks++;
              push({
                say: `Row ${r}, column ${c} is land. The count is ${count}.`,
                ask: { q: `You find land at row ${r}, column ${c}. Earlier islands have been sunk. What is the count after this whole island is done?`, choices: [
                  { text: String(count + 1), why: 'It is a new island, and it counts once, whatever its size.', right: true },
                  { text: String(count), why: 'Land that is still here cannot belong to an island counted before.' },
                  { text: String(count + (around > 1 ? around + 1 : 2)), why: 'Cells of the same island are not counted one by one.' }
                ] },
                vars: { count, r, c }, pseudoLine: 13, cppLine: 26
              }, [[r, c]]);
            }
            count++;
            push({ say: `A new island. The count is now ${count}.`, vars: { count, r, c }, pseudoLine: [13, 14, 15], cppLine: [26, 27, 28] }, [[r, c]]);
            sink(r, c);
          }
        }
        push({ say: `No land is left. There ${count === 1 ? 'was 1 island' : `were ${count} islands`}.`, vars: { count }, pseudoLine: 16, cppLine: 32, result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Checking only four neighbours when corners count, or eight when they do not. Read the task.',
    'Adding to the count inside `sink`, which counts cells and not islands.',
    'Reading the grid before the border test.'
  ],
  quiz: [
    {
      q: 'The grid is one row: [1, 1, 0, 1]. How many islands are there?',
      choices: [
        { text: '$2$', why: 'The first two cells touch, and the 0 separates the last one.', right: true },
        { text: '$3$', why: 'That is the number of land cells.' },
        { text: '$1$', why: 'Water lies between the second and the fourth cell.' }
      ]
    },
    {
      q: 'You want the size of the largest island. What do you change?',
      choices: [
        { text: 'Let `sink` return how many cells it sank', why: 'One plus the answers of its calls. Keep the largest result.', right: true },
        { text: 'Return `count` for each row', why: 'An island can cover many rows.' },
        { text: 'Sink only half of each island', why: 'Then the rest would be taken for another island.' }
      ]
    },
    {
      q: 'The whole grid is land, with $1{,}000$ rows and $1{,}000$ columns. What is the risk of the recursive walk?',
      choices: [
        { text: 'Up to a million calls may be open at once', why: 'A program can run out of room for its calls. A waiting line avoids that.', right: true },
        { text: 'It counts many islands', why: 'The count is 1. The first walk sinks everything.' },
        { text: 'It visits cells again and again', why: 'A cell that has sunk is not entered a second time.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'With $n$ rows and $m$ columns, the loops look at each cell once, and each land cell sinks once and tries nine calls.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'In the worst case the calls for one huge island are all open at once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-islands',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-islands-8-directions'
  }
};
