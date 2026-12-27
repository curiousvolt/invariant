// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

const plan = [
  'procedure bestRow(table):',
  '  n = number of rows in table',
  '  m = number of columns in table',
  '  r = 0',
  '  c = m - 1',
  '  best = -1',
  '  while r < n and c >= 0:',
  '    if table[r][c] == 1:',
  '      best = r',
  '      c = c - 1',
  '    else:',
  '      r = r + 1',
  '  return best'
];

export default {
  slug: "find-row-with-maximum-1's",
  topic: 'binary-search',
  title: "Find the Row with the Most 1's",
  summary: 'A table holds only $0$ and $1$, and in each row all zeros stand before all ones. Which row has the most ones? If several do, take the first of them. If there is no $1$ at all, the answer is $-1$.',
  defaultInput: { table: [[0, 0, 0, 1], [0, 0, 1, 1], [0, 0, 0, 0], [0, 1, 1, 1]] },
  extraInputs: [{ table: [[0, 0], [0, 0]] }, { table: [[1]] }, { table: [[0, 1, 1], [0, 1, 1]] }],
  makeInput() {
    const m = 4 + Math.floor(Math.random() * 2);
    return { table: Array.from({ length: 4 }, () => {
      const zeros = Math.floor(Math.random() * (m + 1));
      return Array.from({ length: m }, (_, c) => (c < zeros ? 0 : 1));
    }) };
  },
  expected({ table }) {
    const counts = table.map((row) => row.reduce((s, x) => s + x, 0));
    const most = Math.max(...counts);
    return most === 0 ? -1 : counts.indexOf(most);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int n = 1 + rand() % 7, m = 1 + rand() % 7, most = 0, want = -1;',
    '    vector<vector<int>> a(n, vector<int>(m));',
    '    for (int r = 0; r < n; ++r) {',
    '      int zeros = rand() % (m + 1);',
    '      for (int c = zeros; c < m; ++c) a[r][c] = 1;',
    '      if (m - zeros > most) { most = m - zeros; want = r; }',
    '    }',
    '    if (bestRow(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You could count the ones in every row. But the best row so far already tells you which cells you may skip.',
    uses: [
      { title: 'Who started first?', detail: 'Each row is a person, each column an hour, and $1$ means "already there". The row with the most ones came first.' },
      { title: 'A corner as a starting point', detail: 'In tables with an order in rows, a walk from a corner often saves nearly all the work.' }
    ]
  },
  story: {
    title: 'Only ask for more',
    text: 'Start in the upper right corner. If there is a $1$, this row is the best so far, so step left and ask: does it have one more? When you meet a $0$, this row cannot get better. Go down one row, but stay in the same column. The next row is interesting only if it has a $1$ even here, for then it has more ones than the best so far. So you never look at a cell to the right again.'
  },
  guessFirst: {
    question: 'The best row so far has $3$ ones. In a new row, which cell decides whether it is better?',
    choices: ['The last cell', 'The fourth cell from the right', 'The first cell'],
    correctIndex: 1,
    explanation: 'All ones stand on the right. With a $1$ in the fourth cell from the right, the row has at least $4$ ones.'
  },
  onlyOneNote: 'You could also search the first $1$ in each row by halving. That takes $n \\cdot \\log m$ steps. The walk from the corner is simpler and never needs more than $n + m$.',
  approaches: [
    {
      id: 'corner-walk',
      name: 'Walk from the upper right corner',
      wasteful: null,
      idea: 'Start at the upper right. On a $1$, remember the row and go left. On a $0$, go down.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestRow(const vector<vector<int>>& table) {',
        '    int n = table.size();',
        '    int m = table[0].size();',
        '    int r = 0;',
        '    int c = m - 1;',
        '    int best = -1;',
        '    while (r < n && c >= 0) {',
        '        if (table[r][c] == 1) {',
        '            best = r;',
        '            c--;',
        '        } else {',
        '            r++;',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The best row so far has $k$ ones. When is another row better?',
          answer: 'When it has a $1$ even at place $k + 1$ from the right.',
          choices: [
            { text: 'When its place $k + 1$ from the right holds a $1$', why: 'Then all places to the right of it hold ones as well.', right: true },
            { text: 'When its last place holds a $1$', why: 'That shows only one single $1$.' },
            { text: 'When it stands further down', why: 'The place of the row says nothing about its ones.' }
          ],
          code: ['a row beats the best only if it has a 1 one place further left'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at one cell, then go left or down.',
          choices: [
            { text: 'One look, one step', why: 'Each step leaves a column or a row behind for good.', right: true },
            { text: 'Count all ones of a row', why: 'Most of these cells tell you nothing new.' },
            { text: 'Compare each row with each other', why: 'Comparing with the best so far is enough.' }
          ],
          code: ['start in the upper right corner', 'while inside the table: look at the cell, go left or down'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You see a $1$. What do you do?',
          answer: 'This row is the best so far. Go left to see whether it has more.',
          choices: [
            { text: 'Remember the row and go left', why: 'It has a $1$ where all earlier rows had none.', right: true },
            { text: 'Remember the row and go down', why: 'The row may have even more ones.' },
            { text: 'Stop, the row is found', why: 'A later row can still be better.' }
          ],
          code: ['start in the upper right corner', 'while inside the table:', '  a 1: remember this row, go left', '  a 0: go down'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The present cell and the best row so far.',
          choices: [
            { text: '`r`, `c` and `best`', why: 'How many ones the best row has can be seen from `c`.', right: true },
            { text: 'The number of ones of each row', why: 'Most of these numbers are never found out, and that is the gain.' },
            { text: 'The sum of all ones', why: 'It says nothing about single rows.' }
          ],
          code: [...plan.slice(0, 7), '    a 1: best = r, go left; a 0: go down', '  return best'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'You see a $0$ and go down. Why do you not go back to the right?',
          answer: 'A $1$ further right would not make the new row better.',
          choices: [
            { text: 'The new row must beat the best, so it needs a $1$ right here', why: 'Cells to the right show at most as many ones as the best row has.', right: true },
            { text: 'There are only zeros on the right', why: 'There may be ones, but they are not enough.' },
            { text: 'The table ends there', why: 'You could go back, it is only useless.' }
          ],
          code: plan,
          added: [7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Two rows have equally many ones. Which one is returned?',
          answer: 'The upper one.',
          choices: [
            { text: 'The first of them', why: 'The later row has a $0$ in the column that is asked for, so it does not replace the first.', right: true },
            { text: 'The last of them', why: 'Being equal is not enough to replace the best.' },
            { text: 'Neither, the answer is $-1$', why: '$-1$ means that there is no $1$ at all.' }
          ],
          code: plan,
          added: [5, 6, 12]
        }
      ],
      generateSteps({ table }) {
        const n = table.length;
        const m = table[0].length;
        const steps = [];
        const seen = [];
        let [r, c, best, asks] = [0, m - 1, -1, 0];
        const push = (o, here = true) => steps.push({ items: [], grid: cells(table, here && r < n && c >= 0 ? [[r, c]] : [], [...seen]), vars: { best, row: r, column: c }, ...o });
        push({ say: 'Start in the upper right corner.', pseudoLine: [3, 4, 5], cppLine: [6, 7, 8] });
        while (r < n && c >= 0) {
          const one = table[r][c] === 1;
          if (asks < 3) {
            asks++;
            push({
              say: `Look at row ${r}, column ${c}.`, pseudoLine: [6, 7], cppLine: [9, 10],
              ask: ask(`The cell in row ${r}, column ${c} holds ${table[r][c]}. Where do you go?`,
                ['To the left', one ? 'This row is the best so far. See whether it has more.' : 'Left of a 0 there are only zeros.', one],
                ['Down', one ? 'This row may have even more ones.' : 'This row cannot beat the best, so try the next one.', !one],
                ['To the right', 'Cells on the right cannot show a better row.'])
            });
          }
          seen.push([r, c]);
          if (one) {
            best = r;
            push({ say: `A 1. Row ${r} is the best so far, with at least ${m - c} ${m - c === 1 ? 'one' : 'ones'}. Go left.`, pseudoLine: [7, 8, 9], cppLine: [10, 11, 12] });
            c--;
          } else {
            push({ say: `A 0. Row ${r} ${best === r ? 'has no more ones' : best < 0 ? 'has no ones at all' : `does not beat row ${best}`}. Go down.`, pseudoLine: [10, 11], cppLine: [13, 14] });
            r++;
          }
        }
        push({ say: best < 0 ? 'There is no 1 in the whole table.' : `${c < 0 ? 'Row ' + best + ' is full of ones' : 'All rows are done'}. The answer is row ${best}.`, pseudoLine: 12, cppLine: 17, result: best }, false);
        return steps;
      }
    }
  ],
  slips: [
    'Starting in the upper left corner. A $0$ there tells you neither to go right nor down.',
    'Going back to the right end in each new row.',
    'Replacing the best row when another one is only equal.'
  ],
  quiz: [
    {
      q: 'The table has $1000$ rows and $1000$ columns. How many cells are looked at, at most?',
      choices: [
        { text: 'Fewer than $2000$', why: 'Each look goes one step left or one step down.', right: true },
        { text: 'About $1\\,000\\,000$', why: 'That is counting every cell.' },
        { text: 'Exactly $1000$', why: 'Both directions together can take nearly $2000$ steps.' }
      ]
    },
    {
      q: 'The rows are `0 1 1`, `0 0 1`, `1 1 1`. Which cells of the second row are looked at?',
      choices: [
        { text: 'Only the first one', why: 'After two ones in the first row, the walk stands in column $0$.', right: true },
        { text: 'All three', why: 'The walk never goes back to the right.' },
        { text: 'Only the last one', why: 'The last column was left behind in the first row.' }
      ]
    },
    {
      q: 'What if the zeros and ones in a row were mixed?',
      choices: [
        { text: 'The walk could miss the best row', why: 'A $1$ would no longer show that all cells to its right hold ones.', right: true },
        { text: 'It would still work', why: 'It relies on the order inside each row.' },
        { text: 'It would never end', why: 'Each step still goes left or down.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each step leaves one row or one column behind.',
    space: '$O(1)$',
    spaceExplain: 'Three numbers.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/find-row-with-maximum-1's",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/find-the-row-with-maximum-1s-in-a-sorted-binary-matrix'
  }
};
