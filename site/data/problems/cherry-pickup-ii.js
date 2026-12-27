// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure mostCherries(grid):',
  '  best[a][b] = -infinity for all a, b; best[0][m - 1] = grid[0][0] + grid[0][m - 1]',
  '  for each row r from 1 to n - 1:',
  '    for each pair of columns a, b:',
  '      from = largest best[c][d] with c next to or equal to a, d next to or equal to b',
  '      next[a][b] = from + grid[r][a] + (0 if a = b, else grid[r][b])',
  '    best = next',
  '  return the largest value in best'
];
const show = (v) => (v === -Infinity ? '-∞' : v);

export default {
  slug: 'cherry-pickup-ii',
  topic: 'dp',
  title: 'Cherry pickup II',
  summary: 'Each cell of a grid holds some cherries. Robot $1$ starts in the top left corner, robot $2$ in the top right corner. In each step both go down one row, straight or one column to the left or right. Each takes all cherries of its cell. If both are on the same cell, the cherries count once. How many cherries can they collect together?',
  defaultInput: { grid: [[3, 1, 1], [2, 5, 1], [1, 5, 5]] },
  extraInputs: [{ grid: [[1, 2], [3, 4]] }, { grid: [[4, 1, 6]] }, { grid: [[1, 0, 2], [0, 9, 0]] }, { grid: [[1, 1], [2, 0], [0, 3]] }],
  makeInput() {
    const m = 2 + Math.floor(Math.random() * 2);
    return { grid: Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => Array.from({ length: m }, () => Math.floor(Math.random() * 10))) };
  },
  expected({ grid }) {
    // Try every pair of ways.
    const [n, m] = [grid.length, grid[0].length];
    const go = (r, a, b) => {
      if (a < 0 || b < 0 || a >= m || b >= m) return -Infinity;
      const here = grid[r][a] + (a === b ? 0 : grid[r][b]);
      if (r === n - 1) return here;
      let more = -Infinity;
      for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) more = Math.max(more, go(r + 1, a + x, b + y));
      return here + more;
    };
    return go(0, 0, m - 1);
  },
  cppTest: [
    '#include <cstdlib>',
    'int slow(const vector<vector<int>>& g, int r, int a, int b) {',
    '  int m = g[0].size();',
    '  if (a < 0 || b < 0 || a >= m || b >= m) return -1000000;',
    '  int here = g[r][a] + (a == b ? 0 : g[r][b]);',
    '  if (r + 1 == (int)g.size()) return here;',
    '  int more = -1000000;',
    '  for (int x = -1; x <= 1; ++x) for (int y = -1; y <= 1; ++y) more = max(more, slow(g, r + 1, a + x, b + y));',
    '  return here + more;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 5, m = 2 + rand() % 4;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) x = rand() % 10;',
    '    if (mostCherries(g) != slow(g, 0, 0, m - 1)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two robots can get in each other\'s way. If you plan one after the other, you easily miss the best plan.',
    uses: [
      { title: 'Two at the same time', detail: 'Two drivers or two cleaning robots share the work. Plan both together, not one by one.' },
      { title: 'A pair as the state', detail: 'If two things influence each other, the state is the pair of both places.' }
    ]
  },
  story: {
    title: 'Two friends in the orchard',
    text: 'Two friends walk through an orchard, row by row, side by side. After each row they stop and write into a table: "If you stand in column $a$ and I stand in column $b$, how many cherries can we have at most by now?" For the next row they look at each pair of columns and ask: "Where could we both have been one row above?" There are at most $3$ places for each of them, so at most $9$ pairs. They take the best of these and add the cherries they stand on. If both stand under the same tree, they pick it only once.'
  },
  guessFirst: {
    question: 'Each robot may move in $3$ ways. How many moves can both make together in one step?',
    choices: ['$9$', '$6$', '$3$'],
    correctIndex: 0,
    explanation: 'Each move of the first can go with each move of the second: $3 \\cdot 3 = 9$.'
  },
  onlyOneNote: 'You can also start in the last row and work upwards, or write it as a recursion that remembers its results. The state is the same: the row and both columns.',
  approaches: [
    {
      id: 'both-columns-at-once',
      name: 'Row by row, for all pairs of columns',
      wasteful: null,
      idea: 'Both robots are always in the same row. So a table with a place for each pair of columns is enough. Go from row to row.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int mostCherries(vector<vector<int>> grid) {',
        '    int n = grid.size(), m = grid[0].size();',
        '    const int none = -1000000000;',
        '    vector<vector<int>> best(m, vector<int>(m, none));',
        '    best[0][m - 1] = grid[0][0] + grid[0][m - 1];',
        '    for (int r = 1; r < n; r++) {',
        '        vector<vector<int>> next(m, vector<int>(m, none));',
        '        for (int a = 0; a < m; a++) {',
        '            for (int b = 0; b < m; b++) {',
        '                int from = none;',
        '                for (int c = max(0, a - 1); c <= min(m - 1, a + 1); c++) {',
        '                    for (int d = max(0, b - 1); d <= min(m - 1, b + 1); d++) {',
        '                        from = max(from, best[c][d]);',
        '                    }',
        '                }',
        '                if (from == none) continue;',
        '                next[a][b] = from + grid[r][a] + (a == b ? 0 : grid[r][b]);',
        '            }',
        '        }',
        '        best = next;',
        '    }',
        '    int answer = 0;',
        '    for (auto& row : best) answer = max(answer, *max_element(row.begin(), row.end()));',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What describes the situation of both robots?',
          answer: 'The row, and the column of each robot.',
          choices: [
            { text: 'One row and two columns', why: 'Both go down one row in each step, so they always share the row.', right: true },
            { text: 'Two rows and two columns', why: 'The rows are always the same.' },
            { text: 'Only the column of the first robot', why: 'Then you do not know what the other one takes.' }
          ],
          code: ['for each row, and each pair of columns: the most cherries so far'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each row, fill in a new table with all pairs of columns.',
          choices: [
            { text: 'One table of pairs per row', why: 'Each table needs only the one before.', right: true },
            { text: 'First all ways of robot $1$, then those of robot $2$', why: 'The best way of the first may take the cherries that both need.' },
            { text: 'One walk per cell', why: 'A cell alone does not tell where the other robot is.' }
          ],
          code: ['for each row:', '  for each pair of columns a, b:', '    find the best way to be there'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which pairs of the row above lead to $(a, b)$?',
          answer: 'Those where each robot is at most one column away.',
          choices: [
            { text: 'Up to $9$ pairs, each column at most $1$ away', why: 'Take the best one of them.', right: true },
            { text: 'Only $(a, b)$ itself', why: 'The robots may also go diagonally.' },
            { text: 'All pairs', why: 'A robot cannot jump over columns.' }
          ],
          code: ['for each row:', '  for each pair of columns a, b:', '    from = best pair in the row above that is next to (a, b)', '    next[a][b] = from + cherries of both cells'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which tables do you need?',
          answer: 'The one of the row above and the one you fill in.',
          choices: [
            { text: 'Two: `best` and `next`', why: 'Older rows are never needed again.', right: true },
            { text: 'One for each row', why: 'That is more than you need for the number.' },
            { text: 'One per robot', why: 'The robots must be planned together.' }
          ],
          code: [plan[0], '  best = table for row 0', plan[2], plan[3], plan[4], '      next[a][b] = from + cherries of both cells', plan[6], plan[7]],
          added: [0, 1, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'What do you add if $a = b$?',
          answer: 'The cherries of the cell once.',
          choices: [
            { text: '`grid[r][a]` once', why: 'The cherries can be taken only once.', right: true },
            { text: '`grid[r][a]` twice', why: 'The second robot finds an empty cell.' },
            { text: 'Nothing, this is not allowed', why: 'Both may stand on one cell.' }
          ],
          code: [plan[0], '  best = table for row 0', ...plan.slice(2)],
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What stands in the table for row $0$?',
          answer: 'One number, at $(0, m - 1)$. All other pairs are impossible.',
          choices: [
            { text: 'One number, the rest minus infinity', why: 'The robots start in the corners and nowhere else.', right: true },
            { text: 'Zeros', why: 'Then the robots could start anywhere.' },
            { text: 'The sum of each two cells', why: 'That would allow every start, too.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ grid }) {
        const steps = [];
        const [n, m] = [grid.length, grid[0].length];
        let best = Array.from({ length: m }, () => Array(m).fill(-Infinity));
        best[0][m - 1] = grid[0][0] + grid[0][m - 1];
        let asks = 0;
        const all = (n - 1) * m * m;
        const row = (list) => list.map(show).join(', ');
        // The picture: the orchard on the left, the table of pairs on the right.
        const push = (r, a, b, table, pair, o) => {
          const high = Math.max(n, m + 1);
          const rows = Array.from({ length: high }, (_, i) => [
            ...grid[0].map((_, j) => ({ id: `g${i}-${j}`, val: i < n ? grid[i][j] : '' })),
            { id: `gap${i}`, val: '' },
            ...Array.from({ length: m + 1 }, (_, j) => ({ id: `t${i}-${j}`, val: i > m ? '' : i === 0 ? (j ? `b=${j - 1}` : '') : j ? (table[i - 1][j - 1] === undefined ? '·' : show(table[i - 1][j - 1])) : `a=${i - 1}` }))
          ]);
          steps.push({ items: [], grid: { rows, active: [...(r < 0 ? [] : a === b ? [[r, a]] : [[r, a], [r, b]]), ...(pair ? [[pair[0] + 1, m + 2 + pair[1]]] : [])], done: [] }, ...o });
        };
        const first = { say: `Row 0: the robots stand in the corners and have ${grid[0][0]} + ${grid[0][m - 1]} = ${best[0][m - 1]}.`, pseudoLine: 1, cppLine: [7, 8], vars: { row: 0 } };
        if (n === 1) first.ask = ask('There is only one row. How many cherries do they get?', [best[0][m - 1], 'The robots cannot move at all.', true], [grid[0].reduce((s, x) => s + x, 0), 'They take only the two corners.'], [Math.max(...grid[0]), 'Both robots take something.'], [best[0][m - 1] + 1, 'Add the two corners.']);
        push(0, 0, m - 1, best, [0, m - 1], first);
        let count = 0;
        for (let r = 1; r < n; r++) {
          const next = Array.from({ length: m }, () => Array(m).fill(undefined));
          for (let a = 0; a < m; a++) {
            for (let b = 0; b < m; b++) {
              let from = -Infinity;
              for (let c = Math.max(0, a - 1); c <= Math.min(m - 1, a + 1); c++) for (let d = Math.max(0, b - 1); d <= Math.min(m - 1, b + 1); d++) from = Math.max(from, best[c][d]);
              const take = grid[r][a] + (a === b ? 0 : grid[r][b]);
              const o = { say: from === -Infinity ? `Row ${r}, columns ${a} and ${b}: the robots cannot be here yet.` : `Row ${r}, columns ${a} and ${b}: ${from} from above, plus ${a === b ? `${take}, counted once` : `${grid[r][a]} + ${grid[r][b]}`}.`, pseudoLine: [3, 4], cppLine: [11, 12, 13, 14, 15, 16], vars: { row: r, a, b, from: show(from) } };
              count++;
              if (from > -Infinity && asks < 3 && (count === 1 || a === b || count > all / 2) && (asks < 2 || r === n - 1)) {
                asks++;
                o.ask = ask(`What goes into the table for a = ${a}, b = ${b}?`, [from + take, a === b ? 'Both robots stand on the same cell, so it counts once.' : 'The best pair above plus both cells.', true], ...(a === b ? [[from + 2 * take, 'The cherries of one cell can be taken only once.']] : [[from + grid[r][a], 'The other robot takes cherries as well.']]), [take, 'The rows above are missing.'], [from, 'The cherries of this row are missing.'], [from + take + 1, 'Add once more.'], [from + take + 2, 'Add once more.']);
              }
              push(r, a, b, best, null, o);
              next[a][b] = from + take;
              push(r, a, b, next, [a, b], { say: from === -Infinity ? 'So the place stays at -∞.' : `That makes ${from + take}.`, pseudoLine: 5, cppLine: from === -Infinity ? 19 : 20, vars: { row: r, a, b, from: show(from) } });
            }
          }
          best = next;
          push(-1, 0, 0, best, null, { say: `Row ${r} is done. The table is now ${best.map((x) => `(${row(x)})`).join(' ')}.`, pseudoLine: 6, cppLine: 23, vars: { row: r } });
        }
        const result = Math.max(...best.flat());
        const at = best.flat().indexOf(result);
        push(n - 1, Math.floor(at / m), at % m, best, [Math.floor(at / m), at % m], { say: `The largest number in the table is ${result}. So many cherries can they get together.`, pseudoLine: 7, cppLine: [25, 26, 27], vars: { row: n - 1 }, result });
        return steps;
      }
    }
  ],
  slips: [
    'Finding the best way for one robot first and then for the other one.',
    'Counting a cell twice when both robots stand on it.',
    'Starting with zeros instead of minus infinity. Then impossible places look possible.'
  ],
  quiz: [
    {
      q: 'Why does one row index suffice for two robots?',
      choices: [
        { text: 'Both go down exactly one row in each step', why: 'So they are always in the same row.', right: true },
        { text: 'Because they start in the same column', why: 'They start in different columns.' },
        { text: 'Because only one robot moves', why: 'Both move.' }
      ]
    },
    {
      q: 'A grid has $5$ columns. How many places does the table have?',
      choices: [
        { text: '$25$', why: 'One for each pair of columns.', right: true },
        { text: '$10$', why: 'That would be two lists, one per robot. You need pairs.' },
        { text: '$5$', why: 'That is enough for one robot only.' }
      ]
    },
    {
      q: 'Can it be best that both robots stand on the same cell?',
      choices: [
        { text: 'It can, for example on the way to a good row below', why: 'It is allowed, so the table must hold this pair as well.', right: true },
        { text: 'It cannot, for the cell counts once', why: 'The next rows can make up for that.' },
        { text: 'It is forbidden', why: 'The task allows it.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m^2)$',
    timeExplain: 'For each of $n$ rows there are $m^2$ pairs, with at most $9$ looks each.',
    space: '$O(m^2)$',
    spaceExplain: 'Two tables of pairs.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/cherry-pickup-ii',
    blog: null
  }
};
