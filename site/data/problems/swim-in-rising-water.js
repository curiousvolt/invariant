// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'swim-in-rising-water',
  topic: 'graphs',
  title: 'Swim in Rising Water',
  summary: 'A square map has $n$ rows and $n$ columns. Each cell has its own height, from $0$ to $n^2 - 1$. It rains: at time $t$ the water stands at height $t$. You can swim between neighbouring cells if both are under water, and swimming takes no time. When can you first get from the top left cell to the bottom right one?',
  defaultInput: { grid: [[3, 1, 6], [2, 8, 4], [5, 0, 7]] },
  extraInputs: [{ grid: [[0]] }, { grid: [[0, 2], [1, 3]] }, { grid: [[3, 2], [0, 1]] }],
  makeInput() {
    const all = Array.from({ length: 9 }, (_, i) => i);
    for (let i = 8; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return { grid: [all.slice(0, 3), all.slice(3, 6), all.slice(6, 9)] };
  },
  expected({ grid }) {
    // for each time, flood from the start and look whether the goal gets wet
    const n = grid.length;
    for (let t = 0; ; t++) {
      if (grid[0][0] > t) continue;
      const seen = new Set([0]);
      for (const x of seen) {
        const [r, c] = [Math.floor(x / n), x % n];
        for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (grid[a]?.[b] <= t) seen.add(a * n + b);
      }
      if (seen.has(n * n - 1)) return t;
    }
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size();',
    '    vector<vector<int>> best(n, vector<int>(n, 1000000));',
    '    best[0][0] = g[0][0];',
    '    for (bool changed = true; changed;) {',
    '      changed = false;',
    '      for (int r = 0; r < n; ++r) for (int c = 0; c < n; ++c) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) {',
    '        if (abs(a - r) + abs(b - c) != 1) continue;',
    '        int t = max(best[a][b], g[r][c]);',
    '        if (t < best[r][c]) { best[r][c] = t; changed = true; }',
    '      }',
    '    }',
    '    return best[n - 1][n - 1];',
    '  };',
    '  if (swimTime({{0, 2}, {1, 3}}) != 3 || swimTime({{0}}) != 0) return 1;',
    '  if (swimTime({{0, 1, 2, 3, 4}, {24, 23, 22, 21, 5}, {12, 13, 14, 15, 16}, {11, 17, 18, 19, 20}, {10, 9, 8, 7, 6}}) != 16) return 1;',
    '  for (int t = 0; t < 250; ++t) {',
    '    int n = 1 + rand() % 5;',
    '    vector<int> all;',
    '    for (int i = 0; i < n * n; ++i) all.push_back(i);',
    '    for (int i = n * n - 1; i > 0; --i) swap(all[i], all[rand() % (i + 1)]);',
    '    vector<vector<int>> g(n, vector<int>(n));',
    '    for (int i = 0; i < n * n; ++i) g[i / n][i % n] = all[i];',
    '    if (swimTime(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not search for a path at all. Just let the water rise, and notice the moment when start and goal lie in the same lake.',
    uses: [
      { title: 'Floods', detail: 'At which water level do two parts of a town become cut off, or two lakes one?' },
      { title: 'Adding in order', detail: 'Many tasks become easy if you add cells or roads from small to large and join groups on the way.' }
    ]
  },
  story: {
    title: 'Puddles that grow together',
    text: 'At time $0$ only the lowest cell is wet. At time $1$ one more gets wet, and so on: every height exists just once, so there is exactly one new cell each time. A new wet cell joins the lakes of its wet neighbours into one. As soon as the first and the last cell belong to the same lake, you can swim across. That moment is the answer. The groups are kept in a disjoint set.'
  },
  guessFirst: {
    question: 'The top left cell has the height $7$. What is the earliest possible answer?',
    choices: ['$0$', '$7$', '$8$'],
    correctIndex: 1,
    explanation: 'Before time $7$ your own cell is not under water, so you cannot start.'
  },
  onlyOneNote: 'Dijkstra\'s algorithm works as well: a path costs as much as its highest cell, as in "Path with minimum effort". It takes about the same time. The way shown here needs no heap.',
  approaches: [
    {
      id: 'rising-water',
      name: 'Let the water rise and join the lakes',
      wasteful: null,
      idea: 'Note for each height where its cell is. Go through the times $0, 1, 2, \\dots$ At time $t$ the cell with the height $t$ gets wet: join it with each neighbour that is not higher. After that, check whether the first and the last cell have the same leader.',
      hasCallStack: false,
      pseudo: [
        'procedure leader(parent, x):',
        '  while parent[x] != x:',
        '    parent[x] = parent[parent[x]]',
        '    x = parent[x]',
        '  return x',
        'procedure swimTime(grid):',
        '  n = length of grid',
        '  parent = empty list',
        '  for x from 0 to n * n - 1:',
        '    append x to parent',
        '  place = array of size n * n filled with 0',
        '  for r from 0 to n - 1:',
        '    for c from 0 to n - 1:',
        '      t = grid[r][c]',
        '      place[t] = r * n + c',
        '  for t from 0 to n * n - 1:',
        '    r = floor(place[t] / n)',
        '    c = place[t] % n',
        '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:',
        '      a = r + step[0]',
        '      b = c + step[1]',
        '      if a >= 0 and a < n and b >= 0 and b < n:',
        '        if grid[a][b] < t:',
        '          other = leader(parent, a * n + b)',
        '          mine = leader(parent, place[t])',
        '          parent[other] = mine',
        '    if leader(parent, 0) == leader(parent, n * n - 1):',
        '      return t',
        '  return n * n - 1'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int leader(vector<int>& parent, int x) {',
        '    while (parent[x] != x) {',
        '        parent[x] = parent[parent[x]];',
        '        x = parent[x];',
        '    }',
        '    return x;',
        '}',
        '',
        'int swimTime(vector<vector<int>> grid) {',
        '    int n = static_cast<int>(grid.size());',
        '    vector<int> parent;',
        '    for (int x = 0; x < n * n; ++x) {',
        '        parent.push_back(x);',
        '    }',
        '    vector<int> place(n * n, 0);',
        '    for (int r = 0; r < n; ++r) {',
        '        for (int c = 0; c < n; ++c) {',
        '            int t = grid[r][c];',
        '            place[t] = r * n + c;',
        '        }',
        '    }',
        '    vector<vector<int>> steps = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};',
        '    for (int t = 0; t < n * n; ++t) {',
        '        int r = place[t] / n;',
        '        int c = place[t] % n;',
        '        for (auto& step : steps) {',
        '            int a = r + step[0];',
        '            int b = c + step[1];',
        '            if (a >= 0 && a < n && b >= 0 && b < n && grid[a][b] < t) {',
        '                int other = leader(parent, a * n + b);',
        '                int mine = leader(parent, place[t]);',
        '                parent[other] = mine;',
        '            }',
        '        }',
        '        if (leader(parent, 0) == leader(parent, n * n - 1)) {',
        '            return t;',
        '        }',
        '    }',
        '    return n * n - 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When can you swim from the start to the goal?',
          answer: 'As soon as both lie in the same lake.',
          choices: [
            { text: 'As soon as both lie in the same lake', why: 'Swimming takes no time, so nothing else matters.', right: true },
            { text: 'As soon as both are under water', why: 'There may be dry land between them.' },
            { text: 'When all cells are under water', why: 'Often a few wet cells are enough.' }
          ],
          code: ['let the water rise until start and goal lie in the same lake'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What changes from one time to the next?',
          answer: 'Exactly one more cell gets wet, the one with the height $t$.',
          choices: [
            { text: 'One more cell gets wet', why: 'Every height from $0$ to $n^2 - 1$ exists once.', right: true },
            { text: 'One more row gets wet', why: 'The heights are spread over the map.' },
            { text: 'All neighbours of the lake get wet', why: 'Only cells that are low enough do.' }
          ],
          code: ['for t from 0 to n * n - 1:', '  the cell with height t gets wet', '  are start and goal in the same lake? then return t'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'With which cells is the new wet cell joined?',
          answer: 'With each neighbour that is wet already, so with a smaller height.',
          choices: [
            { text: 'With each neighbour that is wet already', why: 'So one cell can join up to four lakes.', right: true },
            { text: 'With all four neighbours', why: 'Dry ones cannot be reached yet.' },
            { text: 'With the cell that got wet just before', why: 'It can lie quite far away.' }
          ],
          code: ['for t from 0 to n * n - 1:', '  for each neighbour of the cell with height t:', '    if grid[a][b] < t:', '      join the two lakes', '  are start and goal in the same lake? then return t'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you find the cell with the height $t$ without searching?',
          answer: 'Note at the start for each height where its cell is.',
          choices: [
            { text: 'With a list from height to cell', why: 'One walk over the map fills it.', right: true },
            { text: 'By looking through the map at each time', why: 'It works, but takes $n^2$ steps each time.' },
            { text: 'It is always next to the last one', why: 'The heights are in no order.' }
          ],
          code: ['parent = each cell is a lake of its own', 'place = for each height the number of its cell', 'for t from 0 to n * n - 1:', '  for each neighbour of the cell place[t]:', '    if grid[a][b] < t:', '      join the two lakes', '  are start and goal in the same lake? then return t'],
          added: [0, 1, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you see that two cells lie in the same lake?',
          answer: 'Their groups have the same leader.',
          choices: [
            { text: 'They have the same leader', why: 'That is the question a disjoint set answers quickly.', right: true },
            { text: 'They have the same `parent`', why: 'In a group the way to the leader can have several steps.' },
            { text: 'They have the same height', why: 'All heights are different.' }
          ],
          code: ['parent = each cell is a lake of its own', 'place = for each height the number of its cell', 'for t from 0 to n * n - 1:', '  for each neighbour of the cell place[t]:', '    if grid[a][b] < t:', '      other = leader(parent, a * n + b)', '      mine = leader(parent, place[t])', '      parent[other] = mine', '  if leader(parent, 0) == leader(parent, n * n - 1):', '    return t'],
          added: [5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do row $r$ and column $c$ become a single number?',
          answer: '$r \\cdot n + c$. Dividing by $n$ gives the row back, and the remainder is the column.',
          choices: [
            { text: '$r \\cdot n + c$', why: 'With $n = 3$, row $2$ and column $1$ become $7$.', right: true },
            { text: '$r + c$', why: 'Then row $0$, column $1$ and row $1$, column $0$ would be the same.' },
            { text: '$r \\cdot c$', why: 'Then the whole first row would become $0$.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    parent[x] = parent[parent[x]]', '    x = parent[x]', '  return x', 'procedure swimTime(grid):', '  n = length of grid', '  parent = empty list', '  for x from 0 to n * n - 1:', '    append x to parent', '  place = array of size n * n filled with 0', '  for r from 0 to n - 1:', '    for c from 0 to n - 1:', '      t = grid[r][c]', '      place[t] = r * n + c', '  for t from 0 to n * n - 1:', '    r = floor(place[t] / n)', '    c = place[t] % n', '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '      a = r + step[0]', '      b = c + step[1]', '      if a >= 0 and a < n and b >= 0 and b < n:', '        if grid[a][b] < t:', '          other = leader(parent, a * n + b)', '          mine = leader(parent, place[t])', '          parent[other] = mine', '    if leader(parent, 0) == leader(parent, n * n - 1):', '      return t', '  return n * n - 1'],
          added: [14, 16, 17, 23]
        }
      ],
      generateSteps({ grid }) {
        const n = grid.length;
        const parent = Array.from({ length: n * n }, (_, x) => x);
        const lead = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
        const place = [];
        grid.forEach((row, r) => row.forEach((h, c) => { place[h] = r * n + c; }));
        const steps = [];
        let asks = 0;
        const spot = (x) => [Math.floor(x / n), x % n];
        const wet = (t) => place.slice(0, t + 1);
        const push = (o, t, active = []) => steps.push({ items: [], grid: asTiles({ rows: grid.map((row) => [...row]), active: active.map(spot), done: wet(t).map(spot) }), trays: [{ label: 'lakes', items: [...new Set(wet(t).map(lead))].map((l) => ({ id: `l${l}`, val: wet(t).filter((x) => lead(x) === l).map((x) => grid[Math.floor(x / n)][x % n]).join(' ') })), active: [] }], ...o });
        push({ say: 'The numbers are heights. Nothing is under water yet. Below, each lake is shown by the heights of its cells.', vars: { n }, pseudoLine: [6, 7, 8, 9, 10, 11, 12, 13, 14], cppLine: [12, 13, 14, 15, 17, 18, 19, 20, 21] }, -1);
        for (let t = 0; t < n * n; t++) {
          const x = place[t];
          const [r, c] = spot(x);
          const near = [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]].filter(([a, b]) => grid[a]?.[b] < t);
          if (n > 1 && near.length && asks < 3) {
            asks++;
            const lakes = new Set(near.map(([a, b]) => lead(a * n + b))).size;
            const before = new Set(wet(t - 1).map(lead)).size;
            const after = before - lakes + 1;
            push({
              say: `Time ${t}: the cell with the height ${t} gets wet.`,
              ask: { q: `There ${before === 1 ? 'is 1 lake' : `are ${before} lakes`}, and the cell with the height ${t} touches ${before === 1 ? 'it' : lakes === 1 ? 'one of them' : `${lakes} of them`}. How many lakes are there afterwards?`, choices: [
                { text: `${after}`, why: lakes === 1 ? 'The lake only grows by one cell.' : `${lakes} lakes and the new cell become one.`, right: true },
                { text: `${before + 1 === after ? after + 1 : before + 1}`, why: 'That would be so if it touched no lake.' },
                { text: `${lakes > 1 ? before : before + 2}`, why: lakes > 1 ? 'It joins lakes, so their number gets smaller.' : 'One new cell can never make two new lakes.' }
              ] },
              vars: { t }, pseudoLine: [15, 16, 17], cppLine: [25, 26, 27]
            }, t - 1, [x]);
          }
          for (const [a, b] of near) parent[lead(a * n + b)] = lead(x);
          const met = t >= grid[0][0] && t >= grid[n - 1][n - 1] && lead(0) === lead(n * n - 1);
          push({ say: near.length ? `Time ${t}: the cell joins the wet neighbour${near.length === 1 ? '' : 's'} ${near.map(([a, b]) => grid[a][b]).join(' and ')}.` : `Time ${t}: this cell has no wet neighbour. It is a lake of its own.`, vars: { t }, pseudoLine: near.length ? [18, 19, 20, 21, 22, 23, 24, 25] : [18, 19, 20, 21, 22], cppLine: near.length ? [28, 29, 30, 31, 32, 33, 34] : [28, 29, 30, 31] }, t, [x]);
          if (met) {
            push({ say: `The first and the last cell now lie in the same lake. The answer is ${t}.`, vars: { t }, pseudoLine: [26, 27], cppLine: [37, 38], result: t }, t, [0, n * n - 1]);
            return steps;
          }
        }
        return steps;
      }
    }
  ],
  slips: [
    'Checking only whether start and goal are under water.',
    'Joining the new cell with dry neighbours too.',
    'Mixing up the height of a cell and its number $r \\cdot n + c$.'
  ],
  quiz: [
    {
      q: 'The map is $[[0, 2], [1, 3]]$. What is the answer?',
      choices: [
        { text: '$3$', why: 'The goal itself has the height $3$.', right: true },
        { text: '$2$', why: 'The goal is still dry then.' },
        { text: '$1$', why: 'Only the left column is wet at that time.' }
      ]
    },
    {
      q: 'Can the answer be smaller than the height of the goal?',
      choices: [
        { text: 'It cannot', why: 'The goal must be under water, and so must the start.', right: true },
        { text: 'It can, if the way there is low', why: 'You cannot swim into a dry cell.' },
        { text: 'It can, if the start is low', why: 'Both ends must be wet.' }
      ]
    },
    {
      q: 'Now several cells may have the same height. What do you change?',
      choices: [
        { text: 'Sort the cells by height, and wet all cells of a height before you check', why: 'The rest stays as it is.', right: true },
        { text: 'Nothing', why: '`place[t]` can hold only one cell.' },
        { text: 'It can no longer be solved like this', why: 'Sorting replaces the list of places.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2 \\log n)$',
    timeExplain: 'Each of the $n^2$ cells looks at four neighbours. Finding a leader takes about $\\log n$ steps on average, since the ways are made shorter each time.',
    space: '$O(n^2)$',
    spaceExplain: 'The leaders and the place of each height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/swim-in-rising-water',
    blog: null
  }
};
