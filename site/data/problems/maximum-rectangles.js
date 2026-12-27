// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'maximum-rectangles',
  topic: 'stacks-queues',
  title: 'Maximum Rectangles',
  summary: 'A table holds only $0$ and $1$. Find the largest rectangle that consists only of ones, and return how many cells it has.',
  defaultInput: { grid: [[1, 0, 1, 0, 0], [1, 0, 1, 1, 1], [1, 1, 1, 1, 1], [1, 0, 0, 1, 0]] },
  extraInputs: [{ grid: [[0]] }, { grid: [[1]] }, { grid: [[1, 1], [1, 1]] }],
  makeInput() {
    const R = 3;
    const C = 3 + Math.floor(Math.random() * 2);
    return { grid: Array.from({ length: R }, () => Array.from({ length: C }, () => (Math.random() < 0.68 ? 1 : 0))) };
  },
  expected({ grid }) {
    let best = 0;
    const R = grid.length;
    const C = grid[0].length;
    for (let a = 0; a < R; a++) for (let b = a; b < R; b++) for (let c = 0; c < C; c++) for (let d = c; d < C; d++) {
      if (grid.slice(a, b + 1).every((row) => row.slice(c, d + 1).every((x) => x === 1))) best = Math.max(best, (b - a + 1) * (d - c + 1));
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int R = g.size(), C = g[0].size(), best = 0;',
    '    for (int a = 0; a < R; ++a) for (int c = 0; c < C; ++c) for (int b = a; b < R; ++b) for (int d = c; d < C; ++d) {',
    '      bool ok = true;',
    '      for (int i = a; i <= b && ok; ++i) for (int j = c; j <= d; ++j) if (!g[i][j]) { ok = false; break; }',
    '      if (ok) best = max(best, (b - a + 1) * (d - c + 1));',
    '    }',
    '    return best;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{1, 0, 1, 0, 0}, {1, 0, 1, 1, 1}, {1, 1, 1, 1, 1}, {1, 0, 0, 1, 0}}, {{0}}, {{1}}, {{1, 1, 1}}, {{1}, {1}, {0}, {1}}};',
    '  for (auto& f : fixed) if (largestRectangle(f) != ref(f)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int R = 1 + rand() % 6, C = 1 + rand() % 6, p = 50 + rand() % 45;',
    '    vector<vector<int>> g(R, vector<int>(C));',
    '    for (auto& r : g) for (int& x : r) x = rand() % 100 < p;',
    '    if (largestRectangle(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Put your eye level with a row and look up: the ones above it stand there like the bars of a chart.',
    uses: [
      { title: 'Free space on a wall', detail: 'A wall with sockets and switches is a grid of free and blocked fields. How large a picture fits?' },
      { title: 'Empty places in a car park', detail: 'Find the largest block of free places for a fair or a building site.' }
    ]
  },
  story: {
    title: 'A flat problem folded into a line',
    text: 'Every rectangle stands with its lowest row on some row of the table. Seen from that row, each column is a bar: so many ones stand on top of each other without a gap. The largest rectangle that stands on this row is the largest rectangle in that chart. So a question about a surface becomes a few questions about a line, and those you can solve already.'
  },
  guessFirst: {
    question: 'One column of the table reads, from top to bottom, `1 1 0 1 1`. How high is its bar in the last row?',
    choices: ['$4$', '$2$', '$5$'],
    correctIndex: 1,
    explanation: 'Only the ones without a gap count. The $0$ cuts the bar off, and two ones stand on the last row.'
  },
  onlyOneNote: 'Trying all rectangles needs far too many steps. Row by row with the chart is the one clear improvement, and it rests on a lesson of its own: "Largest rectangle in a histogram".',
  approaches: [
    {
      id: 'bars',
      name: 'One chart for each row',
      wasteful: null,
      idea: 'Go down row by row and keep the height of the bar in each column. For each row, find the largest rectangle in this chart with a list of waiting bars.',
      hasCallStack: false,
      pseudo: [
        'procedure bestInChart(heights):',
        '  n = length of heights',
        '  best = 0',
        '  waiting = empty list',
        '  for right from 0 to n:',
        '    while waiting is not empty and (right == n or heights[waiting[length of waiting - 1]] >= heights[right]):',
        '      h = heights[waiting[length of waiting - 1]]',
        '      waiting.pop_back()',
        '      left = -1',
        '      if waiting is not empty:',
        '        left = waiting[length of waiting - 1]',
        '      best = max(best, h * (right - left - 1))',
        '    append right to waiting',
        '  return best',
        'procedure largestRectangle(grid):',
        '  heights = array of size length of grid[0] filled with 0',
        '  best = 0',
        '  for each row in grid:',
        '    for c from 0 to length of row - 1:',
        '      if row[c] == 1:',
        '        heights[c] = heights[c] + 1',
        '      else:',
        '        heights[c] = 0',
        '    best = max(best, bestInChart(heights))',
        '  return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int bestInChart(const vector<int>& heights) {',
        '    int n = heights.size();',
        '    int best = 0;',
        '    vector<int> waiting;',
        '    for (int right = 0; right <= n; right++) {',
        '        while (!waiting.empty() && (right == n || heights[waiting.back()] >= heights[right])) {',
        '            int h = heights[waiting.back()];',
        '            waiting.pop_back();',
        '            int left = -1;',
        '            if (!waiting.empty()) {',
        '                left = waiting.back();',
        '            }',
        '            best = max(best, h * (right - left - 1));',
        '        }',
        '        waiting.push_back(right);',
        '    }',
        '    return best;',
        '}',
        '',
        'int largestRectangle(const vector<vector<int>>& grid) {',
        '    vector<int> heights(grid[0].size(), 0);',
        '    int best = 0;',
        '    for (const vector<int>& row : grid) {',
        '        for (int c = 0; c < (int)row.size(); c++) {',
        '            if (row[c] == 1) {',
        '                heights[c]++;',
        '            } else {',
        '                heights[c] = 0;',
        '            }',
        '        }',
        '        best = max(best, bestInChart(heights));',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Every rectangle of ones has a lowest row. How does that help?',
          answer: 'Look at one row at a time and find the best rectangle that stands on it.',
          choices: [
            { text: 'You can treat one lowest row after the other', why: 'Each rectangle is then found at exactly one row.', right: true },
            { text: 'The largest one always stands on the last row', why: 'It can stand anywhere.' },
            { text: 'Each row holds only one rectangle', why: 'Many can stand on the same row.' }
          ],
          code: ['for each row: find the largest rectangle that stands on it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do for each row?',
          answer: 'Bring the bars up to date, then solve the chart.',
          choices: [
            { text: 'Update the heights, then find the best rectangle in the chart', why: 'The heights of the row above are almost right already.', right: true },
            { text: 'Count the ones in the row', why: 'They may have gaps, and height is missing.' },
            { text: 'Compare the row with the next one', why: 'The bars already hold what lies above.' }
          ],
          code: ['for each row from top to bottom:', '  update the height of each bar', '  find the largest rectangle in this chart'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The bar in a column has the height $3$, and the next row has a $0$ there. How high is the bar now?',
          answer: '$0$. Nothing can stand on a $0$.',
          choices: [
            { text: '$0$', why: 'A rectangle on this row cannot use that column at all.', right: true },
            { text: '$3$', why: 'The ones above no longer reach down to this row.' },
            { text: '$2$', why: 'A $0$ does not shorten the bar, it ends it.' }
          ],
          code: ['procedure largestRectangle(grid):', '  heights = array of size length of grid[0] filled with 0', 'for each row from top to bottom:', '    for c from 0 to length of row - 1:', '      if row[c] == 1:', '        heights[c] = heights[c] + 1', '      else:', '        heights[c] = 0', '  find the largest rectangle in this chart'],
          added: [0, 1, 3, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is carried from one row to the next?',
          answer: 'The heights of the bars and the best result so far.',
          choices: [
            { text: '`heights` and `best`', why: 'Then the rows above never have to be read again.', right: true },
            { text: 'The whole table above', why: 'The heights sum it up.' },
            { text: 'The rectangle found last', why: 'Only its size may be the best so far.' }
          ],
          code: ['procedure largestRectangle(grid):', '  heights = array of size length of grid[0] filled with 0', '  best = 0', '  for each row in grid:', '    for c from 0 to length of row - 1:', '      if row[c] == 1:', '        heights[c] = heights[c] + 1', '      else:', '        heights[c] = 0', '  best = larger of best and the best rectangle in this chart'],
          added: [2, 3, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'In the chart, a bar of height $3$ has its nearest lower bars at the positions $1$ and $5$. How large is its rectangle?',
          answer: 'It spans the positions $2, 3, 4$: $3 \\times 3 = 9$.',
          choices: [
            { text: '$9$', why: 'The width is $5 - 1 - 1 = 3$.', right: true },
            { text: '$12$', why: 'One of the two borders would be counted as well.' },
            { text: '$3$', why: 'The neighbours are at least as high, so it can be wider than one column.' }
          ],
          code: ['procedure bestInChart(heights):', '  n = length of heights', '  best = 0', '  waiting = empty list', '  for right from 0 to n:', '    while waiting is not empty and (right == n or heights[waiting[length of waiting - 1]] >= heights[right]):', '      h = heights[waiting[length of waiting - 1]]', '      waiting.pop_back()', '      left = -1', '      if waiting is not empty:', '        left = waiting[length of waiting - 1]', '      best = max(best, h * (right - left - 1))', '    append right to waiting', '  return best', 'procedure largestRectangle(grid):', '  heights = array of size length of grid[0] filled with 0', '  best = 0', '  for each row in grid:', '    for c from 0 to length of row - 1:', '      if row[c] == 1:', '        heights[c] = heights[c] + 1', '      else:', '        heights[c] = 0', '    best = max(best, bestInChart(heights))', '  return best'],
          added: [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 23, 24]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The table has only zeros. What comes out?',
          answer: 'All heights stay $0$, so every rectangle has the size $0$.',
          choices: [
            { text: '$0$', why: 'Height $0$ times any width is $0$.', right: true },
            { text: '$1$', why: 'There is not a single one in the table.' },
            { text: 'An error', why: 'Bars of height $0$ are handled like all others.' }
          ],
          code: ['procedure bestInChart(heights):', '  n = length of heights', '  best = 0', '  waiting = empty list', '  for right from 0 to n:', '    while waiting is not empty and (right == n or heights[waiting[length of waiting - 1]] >= heights[right]):', '      h = heights[waiting[length of waiting - 1]]', '      waiting.pop_back()', '      left = -1', '      if waiting is not empty:', '        left = waiting[length of waiting - 1]', '      best = max(best, h * (right - left - 1))', '    append right to waiting', '  return best', 'procedure largestRectangle(grid):', '  heights = array of size length of grid[0] filled with 0', '  best = 0', '  for each row in grid:', '    for c from 0 to length of row - 1:', '      if row[c] == 1:', '        heights[c] = heights[c] + 1', '      else:', '        heights[c] = 0', '    best = max(best, bestInChart(heights))', '  return best'],
          added: [15, 16, 24]
        }
      ],
      generateSteps({ grid }) {
        const steps = [];
        const C = grid[0].length;
        const heights = Array(C).fill(0);
        let best = 0;
        let spot = null;
        let asks = 0;
        const box = (s) => (s ? Array.from({ length: s.h }, (_, a) => Array.from({ length: s.to - s.from + 1 }, (__, b) => [s.r - a, s.from + b])).flat() : []);
        const push = (r, o, hot = []) => steps.push({ items: [], grid: cells(grid, hot, box(spot)), trays: [tray('heights of the bars', heights)], vars: { row: r, best }, ...o });
        push(0, { say: 'Go down row by row. Before the first row, all bars have the height 0.', pseudoLine: [15, 16], cppLine: [24, 25] });
        const chart = () => {
          let top = { size: 0 };
          for (let a = 0; a < C; a++) for (let b = a, h = Infinity; b < C; b++) {
            h = Math.min(h, heights[b]);
            if (h * (b - a + 1) > top.size) top = { size: h * (b - a + 1), h, from: a, to: b };
          }
          return top;
        };
        grid.forEach((row, r) => {
          const line = row.map((_, c) => [r, c]);
          const old = [...heights];
          row.forEach((x, c) => (heights[c] = x ? heights[c] + 1 : 0));
          if (asks < 2 && r > 0) {
            asks++;
            const now = [...heights];
            heights.splice(0, C, ...old);
            push(r, {
              say: `Row ${r} is ${row.join(' ')}. The bars were ${old.join(', ')}.`, pseudoLine: [18, 19, 20, 21, 22], cppLine: [27, 28, 29, 30, 31],
              ask: ask(`The bars were ${old.join(', ')}, and the next row is ${row.join(' ')}. How high are they now?`,
                [now.join(', '), 'A 1 makes the bar one higher, a 0 ends it.', true], [old.map((h, c) => h + row[c]).join(', '), 'Under a 0 the bar falls to 0.'], [row.join(', '), 'The ones above still stand there.'], [old.map((h) => h + 1).join(', '), 'Only a 1 makes a bar higher.'], [old.join(', '), 'The new row changes the bars.'])
            }, line);
            heights.splice(0, C, ...now);
          }
          push(r, { say: `Row ${r}: the bars are now ${heights.join(', ')}.`, pseudoLine: [18, 19, 20, 21, 22], cppLine: [27, 28, 29, 30, 31] }, line);
          const top = chart();
          push(r, { say: top.size ? `The best rectangle standing on row ${r} is ${top.h} high and ${top.to - top.from + 1} wide: ${top.size} ${top.size === 1 ? 'cell' : 'cells'}.` : `Nothing stands on row ${r}.`, pseudoLine: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], cppLine: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20] }, box(top.size ? { ...top, r } : null));
          if (top.size > best) {
            best = top.size;
            spot = { ...top, r };
            push(r, { say: `That is the best so far: ${best}.`, pseudoLine: 23, cppLine: 34 }, box(spot));
          }
        });
        if (!asks) push(0, { say: 'All rows are done.', pseudoLine: 23, cppLine: 34, ask: ask('The table has a single row. What is the best rectangle?', ['The longest run of ones', 'All bars have the height 0 or 1.', true], ['The number of ones', 'They must stand side by side.'], ['Always 1', 'Several ones side by side form a longer one.']) });
        push(grid.length - 1, { say: best ? `The largest rectangle has ${best} ${best === 1 ? 'cell' : 'cells'}.` : 'There is not a single 1. The answer is 0.', pseudoLine: 24, cppLine: 36, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Letting a bar keep its height under a $0$. It has to fall to $0$.',
    'Forgetting the bars that still wait when the chart ends.',
    'Looking only for squares. A long flat rectangle can be larger.'
  ],
  quiz: [
    {
      q: 'A row of the table is `1 1 1 1` and the row above it is `0 0 0 0`. What is the best rectangle standing on this row?',
      choices: [
        { text: '$4$', why: 'Four bars of height 1.', right: true },
        { text: '$1$', why: 'The bars stand side by side and belong together.' },
        { text: '$8$', why: 'The row above has no ones.' }
      ]
    },
    {
      q: 'The heights are $2, 1, 2$. What is the largest rectangle in this chart?',
      choices: [
        { text: '$3$', why: 'Height 1 over all three columns.', right: true },
        { text: '$4$', why: 'The two high bars are not neighbours.' },
        { text: '$5$', why: 'The bars together do not form a rectangle.' }
      ]
    },
    {
      q: 'Why can the rows above the current one be forgotten?',
      choices: [
        { text: 'The heights hold all that matters about them', why: 'How many ones stand on this row without a gap.', right: true },
        { text: 'They have no large rectangles', why: 'Their best size is noted in `best`.' },
        { text: 'They are all zeros', why: 'They may hold many ones.' }
      ]
    }
  ],
  cost: {
    time: '$O(R \\cdot C)$',
    timeExplain: 'For each of the $R$ rows, the chart with $C$ bars takes about $C$ steps, because each bar waits once.',
    space: '$O(C)$',
    spaceExplain: 'The heights and the waiting bars.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-rectangles',
    blog: null
  }
};
