// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'path-with-minimum-effort',
  topic: 'graphs',
  title: 'Path with minimum effort',
  summary: 'A map gives a height for each cell. Walk from the top left cell to the bottom right one, in steps up, down, left or right. The effort of a path is its hardest single step: the largest difference in height between two cells that follow each other. Find the smallest possible effort.',
  defaultInput: { heights: [[1, 2, 2], [3, 8, 2], [5, 3, 5]] },
  extraInputs: [{ heights: [[7]] }, { heights: [[1, 2, 3], [3, 8, 4], [5, 3, 5]] }, { heights: [[4, 9]] }],
  makeInput() {
    return { heights: Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => 1 + Math.floor(Math.random() * 9))) };
  },
  expected({ heights }) {
    // allow steps up to 0, then up to 1, and so on, until the goal can be reached
    const rows = heights.length;
    const cols = heights[0].length;
    for (let limit = 0; ; limit++) {
      const seen = new Set(['0,0']);
      const line = [[0, 0]];
      for (const [r, c] of line) for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (heights[a]?.[b] === undefined || seen.has(`${a},${b}`) || Math.abs(heights[a][b] - heights[r][c]) > limit) continue;
        seen.add(`${a},${b}`);
        line.push([a, b]);
      }
      if (seen.has(`${rows - 1},${cols - 1}`)) return limit;
    }
  },
  cppTest: [
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& h) {',
    '    int n = h.size(), m = h[0].size();',
    '    vector<vector<int>> best(n, vector<int>(m, 1000000));',
    '    best[0][0] = 0;',
    '    for (bool changed = true; changed;) {',
    '      changed = false;',
    '      for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) for (int a = 0; a < n; ++a) for (int b = 0; b < m; ++b) {',
    '        if (abs(a - r) + abs(b - c) != 1) continue;',
    '        int e = max(best[a][b], abs(h[a][b] - h[r][c]));',
    '        if (e < best[r][c]) { best[r][c] = e; changed = true; }',
    '      }',
    '    }',
    '    return best[n - 1][m - 1];',
    '  };',
    '  if (leastEffort({{1, 2, 2}, {3, 8, 2}, {5, 3, 5}}) != 2 || leastEffort({{1, 2, 3}, {3, 8, 4}, {5, 3, 5}}) != 1) return 1;',
    '  if (leastEffort({{5}}) != 0 || leastEffort({{1, 1000000}}) != 999999) return 1;',
    '  for (int t = 0; t < 250; ++t) {',
    '    vector<vector<int>> h(1 + rand() % 5, vector<int>(1 + rand() % 5));',
    '    for (auto& row : h) for (int& x : row) x = 1 + rand() % 15;',
    '    if (leastEffort(h) != ref(h)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Dijkstra\'s algorithm can do more than add lengths. Here a way is only as hard as its hardest step.',
    uses: [
      { title: 'Hiking with a heavy bag', detail: 'A long detour is fine, as long as no single step is too steep.' },
      { title: 'Weakest link', detail: 'A connection is only as good as its worst part. The same method finds the best one.' }
    ]
  },
  story: {
    title: 'Going on with the easiest cell',
    text: 'For each cell remember the smallest effort with which you can get there. From a cell you go to a neighbour. The effort of the longer path is the larger one of two numbers: the effort so far, and the height difference of this step. So it never gets smaller along a path. That is all Dijkstra\'s algorithm needs: always go on with the cell that has the smallest effort, and its value is final.'
  },
  guessFirst: {
    question: 'A path goes over the heights $3, 5, 4, 8, 7$. What is its effort?',
    choices: ['$8$', '$4$', '$5$'],
    correctIndex: 1,
    explanation: 'The steps are $2, 1, 4$ and $1$. The hardest one counts, not the sum and not the difference between start and end.'
  },
  onlyOneNote: 'There is another good way: guess a limit, and check with a simple search whether the goal can be reached with steps up to this limit. Since a higher limit never hurts, binary search finds the smallest one, as in "Koko eating bananas".',
  approaches: [
    {
      id: 'dijkstra-max',
      name: 'Dijkstra with the hardest step',
      wasteful: null,
      idea: 'A min-heap holds (effort, row, column). Take the easiest cell. For each neighbour the new effort is the larger one of the effort so far and the step. If that beats what the neighbour has, note it and push it. When the goal is popped, you are done.',
      hasCallStack: false,
      pseudo: [
        'procedure leastEffort(heights):',
        '  rows = length of heights',
        '  cols = length of heights[0]',
        '  effort = array of size rows filled with array of size cols filled with 1000000000',
        '  effort[0][0] = 0',
        '  heap = empty min-heap',
        '  push (0, 0, 0) onto heap',
        '  while heap is not empty:',
        '    pop the smallest (e, r, c) from heap',
        '    if r == rows - 1 and c == cols - 1:',
        '      return e',
        '    if e > effort[r][c]:',
        '      continue',
        '    for each neighbour (a, b) of (r, c) inside the map:',
        '      step = difference between heights[r][c] and heights[a][b]',
        '      hardest = max(e, step)',
        '      if hardest < effort[a][b]:',
        '        effort[a][b] = hardest',
        '        push (hardest, a, b) onto heap',
        '  return 0'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        '#include <algorithm>',
        '#include <cstdlib>',
        'using namespace std;',
        '',
        'int leastEffort(vector<vector<int>> heights) {',
        '    int rows = static_cast<int>(heights.size());',
        '    int cols = static_cast<int>(heights[0].size());',
        '    vector<vector<int>> effort(rows, vector<int>(cols, 1000000000));',
        '    effort[0][0] = 0;',
        '    priority_queue<vector<int>, vector<vector<int>>, greater<vector<int>>> heap;',
        '    heap.push({0, 0, 0});',
        '    vector<vector<int>> steps = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};',
        '    while (!heap.empty()) {',
        '        int e = heap.top()[0];',
        '        int r = heap.top()[1];',
        '        int c = heap.top()[2];',
        '        heap.pop();',
        '        if (r == rows - 1 && c == cols - 1) {',
        '            return e;',
        '        }',
        '        if (e > effort[r][c]) {',
        '            continue;',
        '        }',
        '        for (auto& s : steps) {',
        '            int a = r + s[0];',
        '            int b = c + s[1];',
        '            if (a >= 0 && a < rows && b >= 0 && b < cols) {',
        '                int hardest = max(e, abs(heights[r][c] - heights[a][b]));',
        '                if (hardest < effort[a][b]) {',
        '                    effort[a][b] = hardest;',
        '                    heap.push({hardest, a, b});',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return 0;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You know the smallest effort to a cell. What do you do with it?',
          answer: 'Use it to find the efforts of its neighbours, beginning with the easiest cell.',
          choices: [
            { text: 'Find the efforts of its neighbours, easiest cell first', why: 'So each effort is final when its cell has its turn.', right: true },
            { text: 'Go to the neighbour with the smallest step', why: 'A small step can lead into a corner with only hard steps.' },
            { text: 'Only steps downwards count', why: 'Up and down cost the same.' }
          ],
          code: ['spread from the start, always going on with the cell that is easiest to reach'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens in each round?',
          answer: 'The cell with the smallest effort is taken from the heap, and its neighbours are checked.',
          choices: [
            { text: 'Take the easiest cell and check its neighbours', why: 'Exactly as in Dijkstra\'s algorithm.', right: true },
            { text: 'Go one row further down', why: 'The best path may go up again in between.' },
            { text: 'Try a whole path', why: 'There are far too many paths.' }
          ],
          code: ['while heap is not empty:', '  pop the smallest (e, r, c) from heap', '  check all neighbours of this cell'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A cell has the effort $3$ and the height $6$. Its neighbour has the height $8$. With what effort do you get there over this cell?',
          answer: 'With $3$. The new step is only $2$, so the hardest one is still the old one.',
          choices: [
            { text: '$3$', why: '$\\max(3, 2)$.', right: true },
            { text: '$5$', why: 'The steps are not added.' },
            { text: '$2$', why: 'The harder step before still belongs to the path.' }
          ],
          code: ['while heap is not empty:', '  pop the smallest (e, r, c) from heap', '  for each neighbour (a, b):', '    hardest = max(e, height difference)', '    if hardest < effort[a][b]:', '      effort[a][b] = hardest', '      push (hardest, a, b) onto heap'],
          added: [2, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does an entry of the heap hold, and in which order?',
          answer: 'The effort first, then the row and the column.',
          choices: [
            { text: 'Effort, row, column', why: 'The heap compares the first part, so the easiest cell is on top.', right: true },
            { text: 'Row, column, effort', why: 'Then the topmost row would come first.' },
            { text: 'Only the effort', why: 'You would not know which cell it belongs to.' }
          ],
          code: ['effort = a table with a huge number in each cell', 'effort[0][0] = 0', 'heap = empty min-heap', 'push (0, 0, 0) onto heap', 'while heap is not empty:', '  pop the smallest (e, r, c) from heap', '  for each neighbour (a, b):', '    hardest = max(e, height difference)', '    if hardest < effort[a][b]:', '      effort[a][b] = hardest', '      push (hardest, a, b) onto heap'],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you return the result?',
          answer: 'When the goal is popped from the heap.',
          choices: [
            { text: 'When the goal is popped', why: 'All other open cells have at least this effort.', right: true },
            { text: 'When the goal is pushed for the first time', why: 'An easier way to it may still turn up.' },
            { text: 'When all cells have been visited', why: 'It is right, but often more work than needed.' }
          ],
          code: ['effort = a table with a huge number in each cell', 'effort[0][0] = 0', 'heap = empty min-heap', 'push (0, 0, 0) onto heap', 'while heap is not empty:', '  pop the smallest (e, r, c) from heap', '  if this is the goal:', '    return e', '  if e > effort[r][c]:', '    continue', '  for each neighbour (a, b):', '    hardest = max(e, height difference)', '    if hardest < effort[a][b]:', '      effort[a][b] = hardest', '      push (hardest, a, b) onto heap'],
          added: [6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The map is a single cell. What comes out?',
          answer: '$0$. The start is the goal, and no step is made.',
          choices: [
            { text: '$0$', why: 'It is the first entry that is popped.', right: true },
            { text: 'The height of the cell', why: 'Only differences count.' },
            { text: 'Nothing, the heap is empty', why: 'The start was pushed.' }
          ],
          code: ['procedure leastEffort(heights):', '  rows = length of heights', '  cols = length of heights[0]', '  effort = array of size rows filled with array of size cols filled with 1000000000', '  effort[0][0] = 0', '  heap = empty min-heap', '  push (0, 0, 0) onto heap', '  while heap is not empty:', '    pop the smallest (e, r, c) from heap', '    if r == rows - 1 and c == cols - 1:', '      return e', '    if e > effort[r][c]:', '      continue', '    for each neighbour (a, b) of (r, c) inside the map:', '      step = difference between heights[r][c] and heights[a][b]', '      hardest = max(e, step)', '      if hardest < effort[a][b]:', '        effort[a][b] = hardest', '        push (hardest, a, b) onto heap', '  return 0'],
          added: [0, 1, 2, 19]
        }
      ],
      generateSteps({ heights }) {
        const rows = heights.length;
        const cols = heights[0].length;
        const effort = heights.map((row) => row.map(() => Infinity));
        const closed = [];
        const steps = [];
        let heap = [];
        let made = 0;
        let asks = 0;
        const push = (o, active = [], done = closed, hot = []) => steps.push({
          items: [],
          grid: asTiles({
            rows: heights.map((row, r) => [...row, ' ', ...effort[r].map((x) => (x === Infinity ? '·' : x))]),
            active: active.flatMap(([r, c]) => [[r, c], [r, c + cols + 1]]),
            done: done.map(([r, c]) => [r, c + cols + 1])
          }),
          trays: [{ label: 'heap', items: heap.map((h) => ({ id: `h${h.id}`, val: `${h.e}: ${h.r},${h.c}` })), active: hot }],
          ...o
        });
        effort[0][0] = 0;
        heap.push({ e: 0, r: 0, c: 0, id: made++ });
        push({ say: 'On the left the heights, on the right the smallest effort so far. The heap holds effort: row, column.', vars: {}, pseudoLine: [1, 2, 3, 4, 5, 6], cppLine: [7, 8, 9, 10, 11, 12, 13] }, [[0, 0]]);
        while (heap.length) {
          const { e, r, c } = heap[0];
          const goal = r === rows - 1 && c === cols - 1;
          const near = [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]].filter(([a, b]) => heights[a]?.[b] !== undefined);
          const pick = near.find(([a, b]) => Math.max(e, Math.abs(heights[a][b] - heights[r][c])) < effort[a][b]);
          if (!goal && e === effort[r][c] && asks < 3 && pick) {
            asks++;
            const [a, b] = pick;
            const step = Math.abs(heights[a][b] - heights[r][c]);
            const value = Math.max(e, step);
            push({
              say: `Row ${r}, column ${c} is the easiest open cell, with effort ${e}.`,
              ask: { q: `The effort here is ${e} and the height ${heights[r][c]}. The neighbour in row ${a}, column ${b} has the height ${heights[a][b]}. With what effort do you get there?`, choices: [
                { text: `${value}`, why: `The step is ${step}. The larger one of ${e} and ${step} counts.`, right: true },
                ...others(value, [[e + step, 'The steps are not added.'], [Math.min(e, step), 'The hardest step counts, not the easiest.'], [value + 1, 'It is just the larger one of two numbers.'], [value + 2, 'It is just the larger one of two numbers.']])
              ] },
              vars: { e, r, c }, pseudoLine: [7, 8], cppLine: [14, 15, 16, 17, 18]
            }, [[r, c]], closed, [0]);
          }
          heap = heap.slice(1);
          if (goal) {
            push({ say: `The goal is popped with the effort ${e}. All open cells are at least as hard.`, vars: { e, r, c }, pseudoLine: [8, 9, 10], cppLine: [15, 16, 17, 18, 19, 20], result: e }, [[r, c]]);
            return steps;
          }
          if (e > effort[r][c]) {
            push({ say: `${e} is an old entry, since this cell has ${effort[r][c]}. Drop it.`, vars: { e, r, c }, pseudoLine: [8, 9, 11, 12], cppLine: [15, 16, 17, 18, 22, 23] }, [[r, c]]);
            continue;
          }
          const news = [];
          for (const [a, b] of near) {
            const value = Math.max(e, Math.abs(heights[a][b] - heights[r][c]));
            if (value < effort[a][b]) { effort[a][b] = value; heap.push({ e: value, r: a, c: b, id: made++ }); news.push([a, b]); }
          }
          heap.sort((x, y) => x.e - y.e || x.r - y.r || x.c - y.c);
          closed.push([r, c]);
          push({ say: news.length ? `Row ${r}, column ${c} improves ${news.length === 1 ? 'one neighbour' : `${news.length} neighbours`}: ${news.map(([a, b]) => effort[a][b]).join(', ')}.` : `Row ${r}, column ${c} improves nothing.`, vars: { e, r, c }, pseudoLine: news.length ? [13, 14, 15, 16, 17, 18] : [13, 14, 15, 16], cppLine: news.length ? [25, 26, 27, 28, 29, 30, 31, 32] : [25, 26, 27, 28, 29, 30] }, news);
        }
        return steps;
      }
    }
  ],
  slips: [
    'Adding the steps. Only the hardest one counts.',
    'Going only right and down. The best path may also go up or left.',
    'Returning when the goal is pushed and not when it is popped.'
  ],
  quiz: [
    {
      q: 'Which rule must hold so that Dijkstra\'s algorithm works?',
      choices: [
        { text: 'A path never gets cheaper when it gets longer', why: 'The largest step can only stay or grow.', right: true },
        { text: 'All steps have the same cost', why: 'Then a simple queue would be enough.' },
        { text: 'You may only go right and down', why: 'It works on any graph.' }
      ]
    },
    {
      q: 'With the limit $5$ the goal can be reached. What do you know about the limit $7$?',
      choices: [
        { text: 'It works too', why: 'All steps that were allowed are still allowed. That is why binary search is possible.', right: true },
        { text: 'It may fail', why: 'A larger limit only adds steps.' },
        { text: 'Nothing', why: 'The path for $5$ is allowed for $7$ as well.' }
      ]
    },
    {
      q: 'What is the smallest effort for the row $[4, 1, 6]$?',
      choices: [
        { text: '$5$', why: 'There is only one path, with the steps $3$ and $5$.', right: true },
        { text: '$8$', why: 'That is the sum of the steps.' },
        { text: '$2$', why: 'The first and the last cell are not neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\cdot n \\cdot \\log(m \\cdot n))$',
    timeExplain: 'Each of the $m \\cdot n$ cells is pushed at most once for each neighbour, and a push or pop takes about $\\log(m \\cdot n)$ steps.',
    space: '$O(m \\cdot n)$',
    spaceExplain: 'The table of efforts and the heap.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/path-with-minimum-effort',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/path-with-minimum-effort'
  }
};
