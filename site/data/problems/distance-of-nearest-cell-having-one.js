const board = (g, extra) => ({ rows: g.map((row, r) => row.map((val, c) => ({ id: `${r}:${c}`, val }))), ...extra });
const WAYS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

export default {
  slug: 'distance-of-nearest-cell-having-one',
  topic: 'graphs',
  title: 'Distance of nearest cell having one',
  summary: 'A grid holds only $0$s and $1$s, with at least one $1$. For every cell, find how many steps (up, down, left, right) it is from the nearest $1$. A cell that holds a $1$ has the distance $0$.',
  defaultInput: { grid: [[0, 0, 0, 1], [0, 0, 0, 0], [1, 0, 0, 0]] },
  extraInputs: [{ grid: [[1]] }, { grid: [[0, 1, 0]] }, { grid: [[0, 0, 0, 0, 1]] }, { grid: [[1, 1], [1, 1]] }],
  makeInput() {
    const grid = Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => (Math.random() < 0.2 ? 1 : 0)));
    grid[Math.floor(Math.random() * 3)][Math.floor(Math.random() * 4)] = 1;
    return { grid };
  },
  expected({ grid }) {
    const ones = grid.flatMap((row, r) => row.map((v, c) => [v, r, c])).filter(([v]) => v === 1);
    return grid.map((row, r) => row.map((_, c) => Math.min(...ones.map(([, y, x]) => Math.abs(y - r) + Math.abs(x - c)))));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size(), m = g[0].size();',
    '    vector<vector<int>> d(n, vector<int>(m, 1000));',
    '    for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c)',
    '      for (int y = 0; y < n; ++y) for (int x = 0; x < m; ++x) if (g[y][x]) d[r][c] = min(d[r][c], abs(y - r) + abs(x - c));',
    '    return d;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{1}}, {{0, 1, 0}}, {{0, 1, 1, 0}, {1, 1, 0, 0}, {0, 0, 1, 1}}, {{1, 0, 1}, {1, 1, 0}, {1, 0, 0}}, {{0}, {0}, {1}}};',
    '  for (auto& g : fixed) if (nearestOne(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 7, m = 1 + rand() % 7, odds = 2 + rand() % 9;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) x = rand() % odds == 0;',
    '    g[rand() % n][rand() % m] = 1;',
    '    if (nearestOne(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"How far is each cell from the nearest one?" sounds like a search from every cell. Turn it round, and a single search answers it for all.',
    uses: [
      { title: 'Shops on a map', detail: 'For every house, find the distance to the nearest shop with one walk that starts at all the shops.' },
      { title: 'Keeping clear of walls', detail: 'A robot wants to know how far each spot is from the nearest obstacle, so it can stay in the open.' }
    ]
  },
  story: {
    title: 'Ask from the other side',
    text: 'If a cell looks for its nearest $1$, it does not know where to look, and every cell has to search for itself. But the $1$s can all call out at the same moment. The call spreads one cell per second, and each cell notes when it first hears something. That is its answer, whichever $1$ it came from.'
  },
  guessFirst: {
    question: 'The grid has $1{,}000$ zeros and $5$ ones. You want the distance to the nearest one for every cell. How many breadth-first walks are needed?',
    choices: ['$1{,}000$', '$5$', '$1$'],
    correctIndex: 2,
    explanation: 'Put all five ones into the waiting line at the start with distance $0$. The one walk then reaches each cell from whichever one is nearest.'
  },
  onlyOneNote: 'You could start a search from each zero. With $n \\cdot m$ cells that can mean $(n \\cdot m)^2$ steps. Starting from all the ones is no harder to write and looks at each cell once.',
  approaches: [
    {
      id: 'from-all-ones',
      name: 'Breadth first from every one',
      wasteful: null,
      idea: 'Give every $1$ the distance $0$ and put them all into the waiting line. Then spread as usual: a neighbour without a distance gets one more than the current cell.',
      hasCallStack: false,
      pseudo: [
        'procedure nearestOne(grid):',
        '  rows = length of grid',
        '  cols = length of grid[0]',
        '  dist = array of size rows filled with array of size cols filled with -1',
        '  line = empty list',
        '  for r from 0 to rows - 1:',
        '    for c from 0 to cols - 1:',
        '      if grid[r][c] == 1:',
        '        dist[r][c] = 0',
        '        append [r, c] to line',
        '  head = 0',
        '  while head < length of line:',
        '    cell = line[head]',
        '    head = head + 1',
        '    d = dist[cell[0]][cell[1]]',
        '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:',
        '      r = cell[0] + step[0]',
        '      c = cell[1] + step[1]',
        '      if r >= 0 and r < rows and c >= 0 and c < cols:',
        '        if dist[r][c] == -1:',
        '          dist[r][c] = d + 1',
        '          append [r, c] to line',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> nearestOne(vector<vector<int>> grid) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    vector<vector<int>> dist(rows, vector<int>(cols, -1));',
        '    vector<vector<int>> line;',
        '    for (int r = 0; r < rows; ++r) {',
        '        for (int c = 0; c < cols; ++c) {',
        '            if (grid[r][c] == 1) {',
        '                dist[r][c] = 0;',
        '                line.push_back({r, c});',
        '            }',
        '        }',
        '    }',
        '    vector<vector<int>> steps = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        vector<int> cell = line[head];',
        '        head++;',
        '        int d = dist[cell[0]][cell[1]];',
        '        for (auto& step : steps) {',
        '            int r = cell[0] + step[0];',
        '            int c = cell[1] + step[1];',
        '            if (r >= 0 && r < rows && c >= 0 && c < cols) {',
        '                if (dist[r][c] == -1) {',
        '                    dist[r][c] = d + 1;',
        '                    line.push_back({r, c});',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A town has three fountains. For every house you want the distance to the nearest one. Where do you start walking?',
          answer: 'At the fountains, all three at the same time.',
          choices: [
            { text: 'At all the fountains at once', why: 'Every house is first reached from its nearest fountain.', right: true },
            { text: 'At each house, one after the other', why: 'That repeats almost the same walk for every house.' },
            { text: 'At the first fountain, then the second, then the third', why: 'You would have to compare three distances for each house.' }
          ],
          code: ['start from all the ones together; the first visit gives the distance'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After the ones have been put into the line, how does the walk differ from one with a single start?',
          answer: 'Not at all. Take the front cell and spread to its new neighbours.',
          choices: [
            { text: 'It is exactly the same', why: 'Only the beginning of the line is different.', right: true },
            { text: 'It needs one line for each start', why: 'One shared line keeps all of them in step.' },
            { text: 'It runs once for each start', why: 'All the starts are used in one run.' }
          ],
          code: ['line = all cells with a 1', 'while the line has a waiting cell:', '  cell = the front of the line', '  spread to its new neighbours'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The front cell has distance $2$, and the cell to its right has none yet. What does the right cell get?',
          answer: '$3$, one step more, and it joins the line.',
          choices: [
            { text: '$3$', why: 'It is one step further from the same $1$.', right: true },
            { text: '$2$', why: 'Then it would have been reached together with the front cell.' },
            { text: '$1$', why: 'Cells at distance $1$ have all been found earlier.' }
          ],
          code: ['line = all cells with a 1, each at distance 0', 'while the line has a waiting cell:', '  cell = the front of the line', '  d = distance of cell', '  for each neighbour (r, c) without a distance:', '    dist[r][c] = d + 1', '    append [r, c] to line'],
          added: [0, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you have to remember which $1$ a cell was reached from?',
          answer: 'It is not needed. The task asks only for the distance.',
          choices: [
            { text: 'Only the distance is needed', why: 'The nearest one arrives first, whichever it is.', right: true },
            { text: 'It is needed to compare the ones', why: 'Nothing is compared. The first to arrive is the nearest.' },
            { text: 'It is needed to stop', why: 'The walk stops when the line runs out.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'dist = array of size rows filled with array of size cols filled with -1', 'line = all cells with a 1, each at distance 0', 'head = 0', 'while head < length of line:', '  cell = line[head]', '  head = head + 1', '  d = dist[cell[0]][cell[1]]', '  for each neighbour (r, c) without a distance:', '    dist[r][c] = d + 1', '    append [r, c] to line'],
          added: [0, 1, 2, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'A neighbour lies between two $1$s and has already been reached from the left one. Now the right one gets there. What do you do?',
          answer: 'Nothing. It has a distance, and a later visit cannot be shorter.',
          choices: [
            { text: 'Leave it, it already has a distance', why: 'Cells leave the line in order of distance.', right: true },
            { text: 'Take the smaller of the two distances', why: 'It would give the same result, but the first is never larger, so there is nothing to compare.' },
            { text: 'Add the two distances', why: 'You want the nearest one, not both.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'dist = array of size rows filled with array of size cols filled with -1', 'line = all cells with a 1, each at distance 0', 'head = 0', 'while head < length of line:', '  cell = line[head]', '  head = head + 1', '  d = dist[cell[0]][cell[1]]', '  for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '    r = cell[0] + step[0]', '    c = cell[1] + step[1]', '    if r >= 0 and r < rows and c >= 0 and c < cols:', '      if dist[r][c] == -1:', '        dist[r][c] = d + 1', '        append [r, c] to line'],
          added: [9, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Every cell holds a $1$. What does the walk do?',
          answer: 'All cells have the distance $0$ from the start. The walk looks at their neighbours and changes nothing.',
          choices: [
            { text: 'It changes nothing, all distances stay $0$', why: 'Every cell has a distance already.', right: true },
            { text: 'It never ends', why: 'Each cell is in the line once, so the line runs out.' },
            { text: 'It gives neighbours the distance $1$', why: 'They already have $0$.' }
          ],
          code: ['procedure nearestOne(grid):', '  rows = length of grid', '  cols = length of grid[0]', '  dist = array of size rows filled with array of size cols filled with -1', '  line = empty list', '  for r from 0 to rows - 1:', '    for c from 0 to cols - 1:', '      if grid[r][c] == 1:', '        dist[r][c] = 0', '        append [r, c] to line', '  head = 0', '  while head < length of line:', '    cell = line[head]', '    head = head + 1', '    d = dist[cell[0]][cell[1]]', '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '      r = cell[0] + step[0]', '      c = cell[1] + step[1]', '      if r >= 0 and r < rows and c >= 0 and c < cols:', '        if dist[r][c] == -1:', '          dist[r][c] = d + 1', '          append [r, c] to line', '  return dist'],
          added: [0, 4, 5, 6, 7, 8, 9, 22]
        }
      ],
      generateSteps({ grid }) {
        const dist = grid.map((row) => row.map((v) => (v ? 0 : -1)));
        const line = grid.flatMap((row, r) => row.map((v, c) => [r, c, v])).filter((x) => x[2]).map(([r, c]) => [r, c]);
        let head = 0;
        let asks = 0;
        const steps = [];
        const push = (o, active = []) => steps.push({
          items: [],
          grid: board(dist.map((row) => row.map((v) => (v < 0 ? '·' : v))), { active, done: line.slice(0, head).map((p) => [...p]) }),
          trays: [{ label: 'waiting (row,column)', items: line.slice(head).map(([r, c]) => ({ id: `w${r}:${c}`, val: `${r},${c}` })), active: [] }],
          ...o
        });
        push({ say: `The grid shows the distances found so far. ${line.length === 1 ? 'The only 1 gets' : `The ${line.length} ones get`} the distance 0 and ${line.length === 1 ? 'goes' : 'go'} into the line.`, vars: { head }, pseudoLine: [7, 8, 9], cppLine: [10, 11, 12] }, line.map((p) => [...p]));
        while (head < line.length) {
          const [r0, c0] = line[head++];
          const d = dist[r0][c0];
          const near = WAYS.map(([a, b]) => [r0 + a, c0 + b]).filter(([r, c]) => dist[r]?.[c] !== undefined);
          const fresh = near.filter(([r, c]) => dist[r][c] === -1);
          if (asks < 3 && near.length && (asks !== 1 || fresh.length < near.length)) {
            asks++;
            const n = fresh.length;
            const others = [near.length, 0, n + 1].filter((x) => x !== n);
            push({
              say: `Take row ${r0}, column ${c0}. Its distance is ${d}.`,
              ask: { q: `This cell has the distance ${d}. How many of its neighbours get a distance now?`, choices: [
                { text: String(n), why: n ? `${n} of its ${near.length} neighbours ${n === 1 ? 'has' : 'have'} no distance yet.` : 'All its neighbours have one already.', right: true },
                { text: String(others[0]), why: 'Count the neighbours that still show a dot.' },
                { text: String(others.slice(1).find((x) => x !== others[0]) ?? n + 2), why: 'Count the dots directly above, below, left and right.' }
              ] },
              vars: { d, head }, pseudoLine: [12, 13, 14], cppLine: [19, 20, 21]
            }, [[r0, c0]]);
          }
          fresh.forEach(([r, c]) => { dist[r][c] = d + 1; line.push([r, c]); });
          push({ say: fresh.length ? `${fresh.length} new cell${fresh.length > 1 ? 's get' : ' gets'} the distance ${d + 1}.` : `Row ${r0}, column ${c0} has no new neighbour.`, vars: { d, head }, pseudoLine: fresh.length ? [19, 20, 21] : [18, 19], cppLine: fresh.length ? [26, 27, 28] : [25, 26] }, [[r0, c0], ...fresh]);
        }
        push({ say: `The line is used up, and every cell has its distance. The largest is ${Math.max(...dist.flat())}.`, vars: { head }, pseudoLine: 22, cppLine: 33, result: dist.map((row) => [...row]) });
        return steps;
      }
    }
  ],
  slips: [
    'Starting a search from every zero. It is right, but far too slow for a large grid.',
    'Letting one $1$ finish before the next begins.',
    'Forgetting that a cell with a $1$ has the distance $0$, not $1$.'
  ],
  quiz: [
    {
      q: 'The row is [0, 0, 1, 0, 0, 0, 1]. What are the distances?',
      choices: [
        { text: '[2, 1, 0, 1, 2, 1, 0]', why: 'The fifth cell is two steps from both ones.', right: true },
        { text: '[2, 1, 0, 1, 2, 3, 0]', why: 'The sixth cell is right beside the last 1.' },
        { text: '[0, 0, 1, 0, 0, 0, 1]', why: 'That is the grid itself.' }
      ]
    },
    {
      q: 'You are asked for the distance to the nearest $0$ in the same grid. What do you change?',
      choices: [
        { text: 'Start from all cells with a $0$', why: 'Always start from the things everyone is looking for.', right: true },
        { text: 'Subtract the distances from the largest one', why: 'The two distances have nothing to do with each other.' },
        { text: 'Start from all cells with a $1$ and go backwards', why: 'The walk must begin at the cells you measure to.' }
      ]
    },
    {
      q: 'There are no walls here. What could you do if some cells were blocked?',
      choices: [
        { text: 'The same walk, but skip blocked cells', why: 'Breadth first still reaches every cell by a shortest way.', right: true },
        { text: 'Use the difference of rows plus the difference of columns', why: 'That ignores the detour around the blocks.' },
        { text: 'Nothing, it cannot be solved', why: 'It needs only one more test before a cell joins.' }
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
    practice: 'https://takeuforward.org/practice/dsa/distance-of-nearest-cell-having-one',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/distance-of-the-nearest-cell-having-1-in-a-binary-matrix'
  }
};
