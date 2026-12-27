const board = (g, extra) => ({ rows: g.map((row, r) => row.map((val, c) => ({ id: `${r}:${c}`, val }))), ...extra });
const WAYS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

export default {
  slug: 'shortest-path-with-minimum-effort',
  topic: 'graphs',
  title: 'Shortest Distance in a Binary Maze',
  summary: 'In a grid, $1$ is a free cell and $0$ is a wall. You may step up, down, left or right onto free cells. Find the fewest steps from `source` to `target`, both given as [row, column] and both free. Return $-1$ if there is no way.',
  defaultInput: { grid: [[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 0, 1], [0, 1, 1, 1]], source: [0, 0], target: [3, 2] },
  extraInputs: [{ grid: [[1]], source: [0, 0], target: [0, 0] }, { grid: [[1, 0, 1]], source: [0, 0], target: [0, 2] }, { grid: [[1, 1], [1, 1]], source: [1, 1], target: [0, 0] }],
  makeInput() {
    const grid = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => (Math.random() < 0.7 ? 1 : 0)));
    grid[0][0] = 1;
    grid[3][3] = 1;
    return { grid, source: [0, 0], target: [3, 3] };
  },
  expected({ grid, source, target }) {
    // lower the distances until nothing changes any more
    const d = grid.map((row) => row.map(() => Infinity));
    d[source[0]][source[1]] = 0;
    for (let again = true; again; ) {
      again = false;
      grid.forEach((row, r) => row.forEach((v, c) => {
        if (!v) return;
        const best = 1 + Math.min(...WAYS.map(([a, b]) => d[r + a]?.[c + b] ?? Infinity));
        if (best < d[r][c]) { d[r][c] = best; again = true; }
      }));
    }
    const got = d[target[0]][target[1]];
    return got === Infinity ? -1 : got;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g, vector<int> s, vector<int> e) {',
    '    int n = g.size(), m = g[0].size();',
    '    vector<vector<int>> d(n, vector<int>(m, 1000));',
    '    d[s[0]][s[1]] = 0;',
    '    for (int k = 0; k < n * m; ++k) for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) if (g[r][c]) {',
    '      if (r > 0) d[r][c] = min(d[r][c], d[r - 1][c] + 1);',
    '      if (r + 1 < n) d[r][c] = min(d[r][c], d[r + 1][c] + 1);',
    '      if (c > 0) d[r][c] = min(d[r][c], d[r][c - 1] + 1);',
    '      if (c + 1 < m) d[r][c] = min(d[r][c], d[r][c + 1] + 1);',
    '    }',
    '    int x = d[e[0]][e[1]];',
    '    return x >= 1000 ? -1 : x;',
    '  };',
    '  if (fewestSteps({{1}}, {0, 0}, {0, 0}) != 0) return 1;',
    '  if (fewestSteps({{1, 0, 1}}, {0, 0}, {0, 2}) != -1) return 1;',
    '  if (fewestSteps({{1, 1, 1, 1}, {1, 1, 0, 1}, {1, 1, 1, 1}, {1, 1, 0, 0}, {1, 0, 0, 1}}, {0, 1}, {2, 2}) != 3) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 6;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) x = rand() % 10 < 7;',
    '    vector<int> s = {rand() % n, rand() % m}, e = {rand() % n, rand() % m};',
    '    g[s[0]][s[1]] = g[e[0]][e[1]] = 1;',
    '    if (fewestSteps(g, s, e) != ref(g, s, e)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'If every step costs the same, you need no clever search for the shortest path. Breadth first finds it by itself.',
    uses: [
      { title: 'Moves in a puzzle', detail: 'Positions are nodes and moves are edges. The fewest moves to a goal is a breadth-first search, on a board, a cube or a knight.' },
      { title: 'Robots in a hall', detail: 'A robot on a floor of tiles asks for the fewest tiles to its shelf, with other shelves as walls.' }
    ]
  },
  story: {
    title: 'The first visit is the shortest',
    text: 'Think of water filling a maze from one point. After one second it is one cell away, after two seconds two cells away. When a cell gets wet for the first time, the time on the clock is its shortest distance. Any other way in arrives at the same time or later. So a cell never needs to be looked at twice.'
  },
  guessFirst: {
    question: 'Depth first also finds a way from the start to the goal. Why is it not enough here?',
    choices: ['It may find a long way round first', 'It may miss the goal', 'It cannot cope with walls'],
    correctIndex: 0,
    explanation: 'Depth first follows one direction as far as it goes. The first way it finds can be a big detour. To be sure of the shortest one, you would have to compare all ways, and there can be a huge number.'
  },
  onlyOneNote: 'For steps with different costs you need Dijkstra\'s algorithm. When every step costs $1$, the plain waiting line already hands out the cells in order of distance, so nothing better is needed.',
  approaches: [
    {
      id: 'bfs',
      name: 'Breadth first with distances',
      wasteful: null,
      idea: 'Give the start the distance $0$ and put it into the waiting line. Each free neighbour without a distance gets one more than the current cell and joins the line. Read off the distance of the target.',
      hasCallStack: false,
      pseudo: [
        'procedure fewestSteps(grid, source, target):',
        '  rows = length of grid',
        '  cols = length of grid[0]',
        '  dist = array of size rows filled with (array of size cols filled with -1)',
        '  line = [source]',
        '  dist[source[0]][source[1]] = 0',
        '  head = 0',
        '  while head < length of line:',
        '    cell = line[head]',
        '    head = head + 1',
        '    d = dist[cell[0]][cell[1]]',
        '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:',
        '      r = cell[0] + step[0]',
        '      c = cell[1] + step[1]',
        '      if r >= 0 and r < rows and c >= 0 and c < cols:',
        '        if grid[r][c] == 1 and dist[r][c] == -1:',
        '          dist[r][c] = d + 1',
        '          append [r, c] to line',
        '  return dist[target[0]][target[1]]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int fewestSteps(vector<vector<int>> grid, vector<int> source, vector<int> target) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    vector<vector<int>> dist(rows, vector<int>(cols, -1));',
        '    vector<vector<int>> line = {source};',
        '    vector<vector<int>> steps = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};',
        '    dist[source[0]][source[1]] = 0;',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        vector<int> cell = line[head];',
        '        head++;',
        '        int d = dist[cell[0]][cell[1]];',
        '        for (auto& step : steps) {',
        '            int r = cell[0] + step[0];',
        '            int c = cell[1] + step[1];',
        '            if (r >= 0 && r < rows && c >= 0 && c < cols) {',
        '                if (grid[r][c] == 1 && dist[r][c] == -1) {',
        '                    dist[r][c] = d + 1;',
        '                    line.push_back({r, c});',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return dist[target[0]][target[1]];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You know all cells that are exactly $3$ steps from the start. How do you get those that are $4$ steps away?',
          answer: 'They are the free neighbours of those cells that have not been reached before.',
          choices: [
            { text: 'Their free neighbours that were not reached before', why: 'If they had been closer, you would have reached them already.', right: true },
            { text: 'All their neighbours', why: 'Some of them are only $2$ steps away.' },
            { text: 'All cells in the next row', why: 'Steps can go in all four directions.' }
          ],
          code: ['spread from the start, one step at a time; the first visit gives the distance'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which cell should you spread from next?',
          answer: 'The one that has waited longest. It has the smallest distance of all that wait.',
          choices: [
            { text: 'The one that has waited longest', why: 'Cells join in order of distance, so they must also leave in that order.', right: true },
            { text: 'The one found last', why: 'That is depth first, and the distances can come out too large.' },
            { text: 'The one nearest to the target', why: 'You do not know that yet, because of the walls.' }
          ],
          code: ['line = [source]', 'while the line has a waiting cell:', '  cell = the front of the line', '  spread to its new neighbours'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The current cell has distance $5$. A free neighbour has no distance yet. What happens to the neighbour?',
          answer: 'It gets the distance $6$ and joins the end of the line.',
          choices: [
            { text: 'It gets $6$ and joins the line', why: 'One more step from a cell at distance $5$.', right: true },
            { text: 'It gets $5$ and joins the line', why: 'A step costs $1$.' },
            { text: 'It gets $6$ but does not join', why: 'Then cells behind it would never be reached.' }
          ],
          code: ['line = [source]', 'while the line has a waiting cell:', '  cell = the front of the line', '  d = distance of cell', '  for each free neighbour (r, c) without a distance:', '    dist[r][c] = d + 1', '    append [r, c] to line'],
          added: [3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: '`dist` starts with $-1$ everywhere. What two jobs does it do?',
          answer: 'It stores the distances, and $-1$ says "not reached yet". So no separate marks are needed.',
          choices: [
            { text: 'It holds the distance and shows what is not reached yet', why: 'One table does the work of two.', right: true },
            { text: 'It holds the distance and the way back', why: 'The way back is not stored here.' },
            { text: 'It holds the distance and marks the walls', why: 'The walls are in `grid`. A wall and an unreached cell both have $-1$.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'dist = array of size rows filled with (array of size cols filled with -1)', 'line = [source]', 'dist[source[0]][source[1]] = 0', 'head = 0', 'while head < length of line:', '  cell = line[head]', '  head = head + 1', '  d = dist[cell[0]][cell[1]]', '  for each free neighbour (r, c) without a distance:', '    dist[r][c] = d + 1', '    append [r, c] to line'],
          added: [0, 1, 2, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'A free neighbour already has the distance $4$, and you are at a cell with distance $5$. What do you do?',
          answer: 'Leave it. $6$ would be worse than $4$, and an earlier distance is never larger.',
          choices: [
            { text: 'Leave it as it is', why: 'Whoever came first came by a shortest way.', right: true },
            { text: 'Set it to $6$', why: 'That would replace a short way by a longer one.' },
            { text: 'Put it into the line again', why: 'It has had its turn or is still waiting for it.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'dist = array of size rows filled with (array of size cols filled with -1)', 'line = [source]', 'dist[source[0]][source[1]] = 0', 'head = 0', 'while head < length of line:', '  cell = line[head]', '  head = head + 1', '  d = dist[cell[0]][cell[1]]', '  for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '    r = cell[0] + step[0]', '    c = cell[1] + step[1]', '    if r >= 0 and r < rows and c >= 0 and c < cols:', '      if grid[r][c] == 1 and dist[r][c] == -1:', '        dist[r][c] = d + 1', '        append [r, c] to line'],
          added: [10, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Walls cut the target off. What does the last line return?',
          answer: '$-1$. The target was never reached, so its entry still has the starting value.',
          choices: [
            { text: '$-1$, without any extra test', why: 'The starting value was chosen so that it is the right answer here.', right: true },
            { text: '$0$', why: '$0$ is only the distance of the start.' },
            { text: 'It never gets there, the loop goes on', why: 'Each cell joins at most once, so the line runs out.' }
          ],
          code: ['procedure fewestSteps(grid, source, target):', '  rows = length of grid', '  cols = length of grid[0]', '  dist = array of size rows filled with (array of size cols filled with -1)', '  line = [source]', '  dist[source[0]][source[1]] = 0', '  head = 0', '  while head < length of line:', '    cell = line[head]', '    head = head + 1', '    d = dist[cell[0]][cell[1]]', '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '      r = cell[0] + step[0]', '      c = cell[1] + step[1]', '      if r >= 0 and r < rows and c >= 0 and c < cols:', '        if grid[r][c] == 1 and dist[r][c] == -1:', '          dist[r][c] = d + 1', '          append [r, c] to line', '  return dist[target[0]][target[1]]'],
          added: [0, 18]
        }
      ],
      generateSteps({ grid, source, target }) {
        const dist = grid.map((row) => row.map(() => -1));
        const line = [[...source]];
        dist[source[0]][source[1]] = 0;
        let head = 0;
        let asks = 0;
        const steps = [];
        const cells = () => grid.map((row, r) => row.map((v, c) => (v === 0 ? '#' : dist[r][c] >= 0 ? dist[r][c] : '·')));
        const push = (o, active = []) => steps.push({
          items: [],
          grid: board(cells(), { active, done: line.slice(0, head).map((p) => [...p]) }),
          trays: [{ label: 'waiting (row,column)', items: line.slice(head).map(([r, c]) => ({ id: `w${r}:${c}`, val: `${r},${c}` })), active: [] }],
          ...o
        });
        push({ say: `# is a wall and a dot is not reached yet. The start gets the distance 0. The target is row ${target[0]}, column ${target[1]}.`, vars: { head }, pseudoLine: [3, 4, 5, 6], cppLine: [6, 7, 9, 10] }, [[...source]]);
        while (head < line.length) {
          const [r0, c0] = line[head++];
          const d = dist[r0][c0];
          const fresh = WAYS.map(([a, b]) => [r0 + a, c0 + b]).filter(([r, c]) => grid[r]?.[c] === 1 && dist[r][c] === -1);
          if (asks < 3 && fresh.length && head !== 2) {
            asks++;
            push({
              say: `Take row ${r0}, column ${c0}, at distance ${d}.`,
              ask: { q: `This cell is at distance ${d}. Which number do its free neighbours without a number get?`, choices: [
                { text: String(d + 1), why: 'They are one step further than this cell.', right: true },
                { text: String(d + 2), why: 'It takes one step to get there, not two.' },
                { text: String(line.length), why: line.length === d + 1 ? 'It is one step more.' : 'That is how many cells have been found so far, not a distance.' }
              ].map((x, i) => (i === 2 && line.length <= d + 2 ? { text: 'They stay without a number', why: 'They have just been reached, so they get one.' } : x)) },
              vars: { d, head }, pseudoLine: [8, 9, 10], cppLine: [12, 13, 14]
            }, [[r0, c0]]);
          }
          fresh.forEach(([r, c]) => { dist[r][c] = d + 1; line.push([r, c]); });
          push({ say: fresh.length ? `From distance ${d}: ${fresh.length} new cell${fresh.length > 1 ? 's get' : ' gets'} the distance ${d + 1}.` : `Row ${r0}, column ${c0} has no new neighbour.`, vars: { d, head }, pseudoLine: fresh.length ? [15, 16, 17] : [14, 15], cppLine: fresh.length ? [19, 20, 21] : [18, 19] }, [[r0, c0], ...fresh]);
        }
        const result = dist[target[0]][target[1]];
        push({ say: result < 0 ? 'The target was never reached, so the answer is -1.' : `The target has the distance ${result}.`, vars: { head }, pseudoLine: 18, cppLine: 26, result }, [[...target]]);
        return steps;
      }
    }
  ],
  slips: [
    'Using depth first. It finds a way, but not always the shortest.',
    'Marking a cell only when it leaves the line, so it may join several times.',
    'Mixing up row and column, or reading a cell before the border test.'
  ],
  quiz: [
    {
      q: 'Source and target are the same cell. What is the answer?',
      choices: [
        { text: '$0$', why: 'You are already there, and the start gets the distance 0.', right: true },
        { text: '$1$', why: 'You do not have to move.' },
        { text: '$-1$', why: 'That means there is no way at all.' }
      ]
    },
    {
      q: 'You also want the path itself. What do you store for each cell?',
      choices: [
        { text: 'The cell from which it was reached', why: 'Follow these notes back from the target to the start.', right: true },
        { text: 'All cells at the same distance', why: 'They are not on the path.' },
        { text: 'The number of its neighbours', why: 'It does not say where you came from.' }
      ]
    },
    {
      q: 'Now you may also step to the four diagonal cells. What changes in the code?',
      choices: [
        { text: 'Only the list of steps', why: 'Four more pairs such as [1, 1]. Each step still costs 1.', right: true },
        { text: 'You need a different algorithm', why: 'All steps still cost the same, so breadth first is right.' },
        { text: 'The distances grow by 2 for a diagonal step', why: 'A diagonal step is one step.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'With $n$ rows and $m$ columns, each cell joins the line once and looks at four neighbours.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'One distance for each cell, and the waiting line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/shortest-path-with-minimum-effort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/shortest-distance-binary-maze'
  }
};
