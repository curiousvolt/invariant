const board = (g, extra) => ({ rows: g.map((row, r) => row.map((val, c) => ({ id: `${r}:${c}`, val }))), ...extra });

export default {
  slug: 'rotten-oranges',
  topic: 'graphs',
  title: 'Rotten Oranges',
  summary: 'In a grid, $0$ is an empty cell, $1$ a fresh orange and $2$ a rotten one. Each minute, every rotten orange spoils the fresh ones beside it: up, down, left and right. How many minutes pass until none is fresh? Return $-1$ if some orange never spoils.',
  defaultInput: { grid: [[2, 1, 1, 0], [0, 1, 0, 1], [1, 1, 1, 2]] },
  extraInputs: [{ grid: [[0]] }, { grid: [[1]] }, { grid: [[2]] }, { grid: [[2, 0, 1]] }, { grid: [[2, 1, 1, 1, 2]] }],
  makeInput() {
    const pick = () => { const x = Math.random(); return x < 0.2 ? 0 : x < 0.82 ? 1 : 2; };
    return { grid: Array.from({ length: 3 }, () => Array.from({ length: 4 }, pick)) };
  },
  expected({ grid }) {
    // play it minute by minute on a fresh copy
    let g = grid.map((row) => [...row]);
    for (let minute = 0; ; minute++) {
      if (!g.flat().includes(1)) return minute;
      const next = g.map((row, r) => row.map((v, c) => (v === 1 && [g[r - 1]?.[c], g[r + 1]?.[c], g[r][c - 1], g[r][c + 1]].includes(2) ? 2 : v)));
      if (JSON.stringify(next) === JSON.stringify(g)) return -1;
      g = next;
    }
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> g) {',
    '    int n = g.size(), m = g[0].size();',
    '    for (int minute = 0;; ++minute) {',
    '      bool fresh = false, changed = false;',
    '      vector<vector<int>> h = g;',
    '      for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) if (g[r][c] == 1) {',
    '        fresh = true;',
    '        if ((r > 0 && g[r - 1][c] == 2) || (r + 1 < n && g[r + 1][c] == 2) || (c > 0 && g[r][c - 1] == 2) || (c + 1 < m && g[r][c + 1] == 2)) { h[r][c] = 2; changed = true; }',
    '      }',
    '      if (!fresh) return minute;',
    '      if (!changed) return -1;',
    '      g = h;',
    '    }',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{0}}, {{1}}, {{2}}, {{2, 1, 1}, {1, 1, 0}, {0, 1, 1}}, {{2, 1, 1}, {0, 1, 1}, {1, 0, 1}}, {{0, 2}}, {{2, 1, 1, 1, 2}}};',
    '  for (auto& g : fixed) if (minutesToRot(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 6;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) { int k = rand() % 10; x = k < 2 ? 0 : k < 8 ? 1 : 2; }',
    '    if (minutesToRot(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When something spreads from several places at once, put all of them into the waiting line before you start.',
    uses: [
      { title: 'Fire and water', detail: 'Given the places where a fire has started, find when each spot is reached.' },
      { title: 'News in a network', detail: 'If five people know something and tell their friends each day, this walk says on which day everyone knows.' }
    ]
  },
  story: {
    title: 'Many ripples on one pond',
    text: 'Throw two stones into a pond at the same moment. Each makes a ring, and any leaf on the water is moved by the ring that arrives first. You do not need to follow the rings one after the other. Breadth first with several starts lets them all grow together, and each cell is reached by the nearest start.'
  },
  guessFirst: {
    question: 'Five cells in a row hold $2, 1, 1, 1, 2$. After how many minutes is everything rotten?',
    choices: ['$3$', '$4$', '$2$'],
    correctIndex: 2,
    explanation: 'Both ends spread at the same time. After one minute only the middle one is fresh, and after two minutes it is gone too. Following one end alone would give $3$.'
  },
  onlyOneNote: 'You could also go over the whole grid again for every minute. In a long winding grid that means very many rounds over all cells. The waiting line touches each orange only once.',
  approaches: [
    {
      id: 'many-starts',
      name: 'Breadth first from all rotten oranges',
      wasteful: null,
      idea: 'Put all rotten oranges into the waiting line with time $0$. Take them out one by one. Each spoils its fresh neighbours, which join the line with a time one minute later. The last time is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure minutesToRot(grid):',
        '  line = empty list',
        '  fresh = 0',
        '  for r from 0 to length of grid - 1:',
        '    for c from 0 to length of grid[0] - 1:',
        '      if grid[r][c] == 2:',
        '        append [r, c, 0] to line',
        '      if grid[r][c] == 1:',
        '        fresh = fresh + 1',
        '  minutes = 0',
        '  head = 0',
        '  while head < length of line:',
        '    cell = line[head]',
        '    head = head + 1',
        '    minutes = cell[2]',
        '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:',
        '      r = cell[0] + step[0]',
        '      c = cell[1] + step[1]',
        '      if r >= 0 and r < length of grid and c >= 0 and c < length of grid[0]:',
        '        if grid[r][c] == 1:',
        '          grid[r][c] = 2',
        '          fresh = fresh - 1',
        '          append [r, c, minutes + 1] to line',
        '  if fresh > 0:',
        '    return -1',
        '  return minutes'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int minutesToRot(vector<vector<int>> grid) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    vector<vector<int>> line;',
        '    int fresh = 0;',
        '    for (int r = 0; r < rows; ++r) {',
        '        for (int c = 0; c < cols; ++c) {',
        '            if (grid[r][c] == 2) {',
        '                line.push_back({r, c, 0});',
        '            }',
        '            if (grid[r][c] == 1) {',
        '                fresh++;',
        '            }',
        '        }',
        '    }',
        '    vector<vector<int>> steps = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};',
        '    int minutes = 0;',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        vector<int> cell = line[head];',
        '        head++;',
        '        minutes = cell[2];',
        '        for (auto& step : steps) {',
        '            int r = cell[0] + step[0];',
        '            int c = cell[1] + step[1];',
        '            if (r >= 0 && r < rows && c >= 0 && c < cols) {',
        '                if (grid[r][c] == 1) {',
        '                    grid[r][c] = 2;',
        '                    fresh--;',
        '                    line.push_back({r, c, minutes + 1});',
        '                }',
        '            }',
        '        }',
        '    }',
        '    if (fresh > 0) {',
        '        return -1;',
        '    }',
        '    return minutes;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Three oranges are rotten at the start. How do you find out when a certain fresh one spoils?',
          answer: 'It spoils when the nearest rotten one has spread to it. So let all three spread at the same time.',
          choices: [
            { text: 'Let all three spread together, minute by minute', why: 'Whichever is nearest arrives first by itself.', right: true },
            { text: 'Let the first one spread until it is finished, then the second', why: 'An orange near the second would get a time that is too late.' },
            { text: 'Take the average distance to the three', why: 'One nearby rotten orange is enough.' }
          ],
          code: ['start from all rotten oranges at once and spread one minute at a time'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'All rotten oranges wait in a line. What do you do with the one at the front?',
          answer: 'Spoil its fresh neighbours and put them at the end of the line.',
          choices: [
            { text: 'Spoil its fresh neighbours and add them at the end', why: 'They will spread in turn, a minute later.', right: true },
            { text: 'Remove it from the grid', why: 'It stays where it is. Only its turn is over.' },
            { text: 'Put it back at the end', why: 'Its neighbours are spoiled after one turn, so it has nothing more to do.' }
          ],
          code: ['line = all rotten oranges', 'while the line has a waiting orange:', '  cell = the front of the line', '  spoil its fresh neighbours and append them to line'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'An orange that spoiled at minute $3$ spoils its neighbour. Which time does the neighbour get?',
          answer: '$4$, one minute later. So store the time together with the cell.',
          choices: [
            { text: '$4$', why: 'Spreading by one cell takes one minute.', right: true },
            { text: '$3$', why: 'The neighbour was still fresh at minute $3$.' },
            { text: 'The number of oranges spoiled so far', why: 'Many can spoil in the same minute.' }
          ],
          code: ['line = all rotten oranges, each with time 0', 'while the line has a waiting orange:', '  cell = the front of the line', '  minutes = cell[2]', '  for each neighbour (r, c) that is fresh:', '    grid[r][c] = 2', '    append [r, c, minutes + 1] to line'],
          added: [0, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'At the end you must know whether any orange is still fresh. What is a cheap way?',
          answer: 'Count the fresh ones at the start and take one off each time an orange spoils.',
          choices: [
            { text: 'Keep a count of fresh oranges', why: 'It is $0$ at the end exactly when all have spoiled.', right: true },
            { text: 'Compare the time with the size of the grid', why: 'The time does not tell you whether some orange was cut off.' },
            { text: 'See whether the line is empty', why: 'The line always runs out, also when some orange cannot be reached.' }
          ],
          code: ['line = all rotten oranges, each with time 0', 'fresh = number of fresh oranges', 'minutes = 0', 'head = 0', 'while head < length of line:', '  cell = line[head]', '  head = head + 1', '  minutes = cell[2]', '  for each neighbour (r, c) that is fresh:', '    grid[r][c] = 2', '    fresh = fresh - 1', '    append [r, c, minutes + 1] to line'],
          added: [1, 2, 3, 4, 5, 6, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'A fresh orange lies between two rotten ones. Both would spoil it in the same minute. What prevents it from joining the line twice?',
          answer: 'The first one turns it into a $2$ at once. The second one no longer finds a fresh orange there.',
          choices: [
            { text: 'It becomes $2$ as soon as it joins', why: 'Only cells with a $1$ are taken.', right: true },
            { text: 'The line removes copies by itself', why: 'A list keeps whatever you add.' },
            { text: 'Two rotten ones never share a neighbour', why: 'They often do.' }
          ],
          code: ['line = all rotten oranges, each with time 0', 'fresh = number of fresh oranges', 'minutes = 0', 'head = 0', 'while head < length of line:', '  cell = line[head]', '  head = head + 1', '  minutes = cell[2]', '  for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '    r = cell[0] + step[0]', '    c = cell[1] + step[1]', '    if (r, c) is inside the grid:', '      if grid[r][c] == 1:', '        grid[r][c] = 2', '        fresh = fresh - 1', '        append [r, c, minutes + 1] to line'],
          added: [8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The grid has no orange at all. What is returned?',
          answer: '$0$. Nothing is fresh, so no time has to pass. The line is empty and `minutes` stays $0$.',
          choices: [
            { text: '$0$', why: 'Already at the start no orange is fresh.', right: true },
            { text: '$-1$', why: 'That is only for oranges that stay fresh.' },
            { text: 'An error, since the line is empty', why: 'The loop is simply skipped.' }
          ],
          code: ['procedure minutesToRot(grid):', '  line = empty list', '  fresh = 0', '  for r from 0 to length of grid - 1:', '    for c from 0 to length of grid[0] - 1:', '      if grid[r][c] == 2:', '        append [r, c, 0] to line', '      if grid[r][c] == 1:', '        fresh = fresh + 1', '  minutes = 0', '  head = 0', '  while head < length of line:', '    cell = line[head]', '    head = head + 1', '    minutes = cell[2]', '    for each step in [[-1, 0], [0, 1], [1, 0], [0, -1]]:', '      r = cell[0] + step[0]', '      c = cell[1] + step[1]', '      if r >= 0 and r < length of grid and c >= 0 and c < length of grid[0]:', '        if grid[r][c] == 1:', '          grid[r][c] = 2', '          fresh = fresh - 1', '          append [r, c, minutes + 1] to line', '  if fresh > 0:', '    return -1', '  return minutes'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 18, 23, 24, 25]
        }
      ],
      generateSteps({ grid }) {
        const g = grid.map((row) => [...row]);
        const line = [];
        let fresh = 0;
        g.forEach((row, r) => row.forEach((v, c) => { if (v === 2) line.push([r, c, 0]); if (v === 1) fresh++; }));
        let head = 0;
        let minutes = 0;
        let asks = 0;
        const steps = [];
        const push = (o, active = []) => steps.push({
          items: [],
          grid: board(g, { active, done: line.slice(0, head).map(([r, c]) => [r, c]) }),
          trays: [{ label: 'waiting (row,column)', items: line.slice(head).map(([r, c]) => ({ id: `w${r}:${c}`, val: `${r},${c}` })), active: [] }],
          ...o
        });
        push({ say: `${line.length} rotten and ${fresh} fresh. All rotten oranges go into the line with time 0.`, vars: { fresh, minutes }, pseudoLine: [5, 6, 7, 8], cppLine: [10, 11, 13, 14] }, line.map(([r, c]) => [r, c]));
        while (head < line.length) {
          const [r0, c0, t] = line[head++];
          minutes = t;
          const hit = [[-1, 0], [0, 1], [1, 0], [0, -1]].map(([a, b]) => [r0 + a, c0 + b]).filter(([r, c]) => g[r]?.[c] === 1);
          if (asks < 3 && (hit.length || asks === 0)) {
            asks++;
            push({
              say: `Take the orange at row ${r0}, column ${c0}. It spoiled at minute ${t}.`,
              ask: { q: `This orange spoiled at minute ${t}. How many oranges does it spoil now, and with which time?`, choices: [
                { text: hit.length ? `${hit.length}, with time ${t + 1}` : 'None', why: hit.length ? `${hit.length} neighbour${hit.length > 1 ? 's are' : ' is'} still fresh, and spreading takes a minute.` : 'None of its neighbours is fresh.', right: true },
                { text: hit.length ? `${hit.length}, with time ${t}` : `1, with time ${t + 1}`, why: hit.length ? 'Spreading takes one minute.' : 'There is no fresh orange beside it.' },
                { text: `${hit.length ? hit.length + 1 : 4}, with time ${t + 1}`, why: 'Only fresh oranges beside it count, not empty or rotten cells.' }
              ] },
              vars: { fresh, minutes }, pseudoLine: [12, 13, 14], cppLine: [22, 23, 24]
            }, [[r0, c0]]);
          }
          hit.forEach(([r, c]) => { g[r][c] = 2; fresh--; line.push([r, c, t + 1]); });
          push({ say: hit.length ? `Row ${r0}, column ${c0} spoils ${hit.length} neighbour${hit.length > 1 ? 's' : ''} at minute ${t + 1}. Still fresh: ${fresh}.` : `Row ${r0}, column ${c0} has no fresh neighbour.`, vars: { fresh, minutes }, pseudoLine: hit.length ? [19, 20, 21, 22] : [18, 19], cppLine: hit.length ? [29, 30, 31, 32] : [28, 29] }, [[r0, c0], ...hit]);
        }
        const result = fresh > 0 ? -1 : minutes;
        push({ say: fresh > 0 ? `The line is empty, but ${fresh} orange${fresh > 1 ? 's are' : ' is'} still fresh. Return -1.` : `Nothing is fresh any more. The last time was ${minutes}.`, vars: { fresh, minutes }, pseudoLine: fresh > 0 ? [23, 24] : 25, cppLine: fresh > 0 ? [37, 38] : 40, result });
        return steps;
      }
    }
  ],
  slips: [
    'Starting a separate walk from each rotten orange. All of them must start together.',
    'Returning the time without checking for oranges that were never reached.',
    'Counting one minute too many, because the last oranges in the line are given a turn as well.'
  ],
  quiz: [
    {
      q: 'The row is [2, 0, 1]. What is the answer?',
      choices: [
        { text: '$-1$', why: 'The empty cell stops the spread, so the last orange stays fresh.', right: true },
        { text: '$2$', why: 'Nothing spreads across an empty cell.' },
        { text: '$1$', why: 'The fresh orange is not beside the rotten one.' }
      ]
    },
    {
      q: 'The row is [1, 2, 1, 1]. What is the answer?',
      choices: [
        { text: '$2$', why: 'Both neighbours spoil after one minute, and the last cell after two.', right: true },
        { text: '$3$', why: 'The two sides spread at the same time.' },
        { text: '$1$', why: 'The last cell is two steps away.' }
      ]
    },
    {
      q: 'Why are the times in the waiting line never out of order?',
      choices: [
        { text: 'New cells go to the end, and their time is one more than the front', why: 'So the line holds at most two different times, the smaller one first.', right: true },
        { text: 'The line is sorted after each step', why: 'Nothing is sorted. The order comes by itself.' },
        { text: 'The grid is read row by row', why: 'That only decides the order of the starts, which all have time 0.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'With $n$ rows and $m$ columns, each cell joins the line at most once and looks at four neighbours.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'The waiting line can hold every cell.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rotten-oranges',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/rotting-oranges'
  }
};
