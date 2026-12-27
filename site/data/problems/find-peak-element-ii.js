// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right).slice(0, 2)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

const plan = [
  'procedure peak(table):',
  '  low = 0',
  '  high = number of columns in table - 1',
  '  while low <= high:',
  '    mid = (low + high) // 2',
  '    r = row of the largest number in column mid',
  '    left = table[r][mid - 1], or -1 if there is none',
  '    right = table[r][mid + 1], or -1 if there is none',
  '    if left > table[r][mid]:',
  '      high = mid - 1',
  '    else if right > table[r][mid]:',
  '      low = mid + 1',
  '    else:',
  '      return [r, mid]'
];

export default {
  slug: 'find-peak-element-ii',
  topic: 'binary-search',
  title: 'Find Peak Element II',
  summary: 'In a table of positive numbers, no two neighbours are equal. A peak is larger than the numbers above, below, left and right of it. Outside the table everything counts as $-1$. Find the row and column of a peak. (If there are several, any of them counts. This lesson returns the one its method finds.)',
  defaultInput: { table: [[10, 20, 15, 21, 13], [21, 30, 14, 25, 32], [7, 16, 42, 19, 40]] },
  extraInputs: [{ table: [[5]] }, { table: [[1, 4], [3, 2]] }, { table: [[1, 2, 3, 4]] }],
  makeInput() {
    const m = 4 + Math.floor(Math.random() * 2);
    const pool = Array.from({ length: 40 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { table: Array.from({ length: 3 }, () => Array.from({ length: m }, () => pool.pop())) };
  },
  expected({ table }) {
    // The same choice written as a call on a range of columns, then checked against the meaning of a peak.
    const at = (r, c) => table[r]?.[c] ?? -1;
    const look = (from, to) => {
      const c = Math.floor((from + to) / 2);
      const column = table.map((row) => row[c]);
      const r = column.indexOf(Math.max(...column));
      if (at(r, c - 1) > at(r, c)) return look(from, c - 1);
      if (at(r, c + 1) > at(r, c)) return look(c + 1, to);
      return [r, c];
    };
    const [r, c] = look(0, table[0].length - 1);
    return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].every(([a, b]) => at(a, b) < at(r, c)) ? [r, c] : 'no peak';
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 6;',
    '    vector<int> pool;',
    '    for (int i = 1; i <= n * m; ++i) pool.push_back(i);',
    '    for (int i = n * m - 1; i > 0; --i) swap(pool[i], pool[rand() % (i + 1)]);',
    '    vector<vector<int>> a(n, vector<int>(m));',
    '    for (int i = 0; i < n * m; ++i) a[i / m][i % m] = pool[i];',
    '    vector<int> p = peak(a);',
    '    if (p.size() != 2 || p[0] < 0 || p[0] >= n || p[1] < 0 || p[1] >= m) return 1;',
    '    int v = a[p[0]][p[1]];',
    '    auto at = [&](int r, int c) { return r < 0 || c < 0 || r >= n || c >= m ? -1 : a[r][c]; };',
    '    if (at(p[0] - 1, p[1]) >= v || at(p[0] + 1, p[1]) >= v || at(p[0], p[1] - 1) >= v || at(p[0], p[1] + 1) >= v) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Going uphill step by step works on a map, too. But the way may wind through the whole map. Can you jump?',
    uses: [
      { title: 'Maps of heights', detail: 'Find a hilltop without looking at each point.' },
      { title: 'Pictures', detail: 'The brightest point of a spot is a peak among its neighbours.' }
    ]
  },
  story: {
    title: 'The largest of a column looks left and right',
    text: 'Take the middle column and find its largest number. Up and down it has no larger neighbour. So only left and right matter. If both are smaller, it is a peak. If the left one is larger, there must be a peak on the left side: climb on from there, and you never cross the middle column again, for all its numbers are smaller than what you have reached. So the right half can go.'
  },
  guessFirst: {
    question: 'The largest number of the middle column is $15$. On its left stands $30$, on its right $25$. Where is surely a peak?',
    choices: ['Only on the left', 'On the left, and also on the right', 'Nowhere for sure'],
    correctIndex: 1,
    explanation: 'Both sides climb above the whole middle column, so both hold a peak. You may choose either.'
  },
  onlyOneNote: 'Walking uphill from cell to cell also ends at a peak, but the way can be as long as the table is large. Halving the columns is the one idea that is faster.',
  approaches: [
    {
      id: 'halve-the-columns',
      name: 'Halve the columns',
      wasteful: null,
      idea: 'In the middle column, find the largest number. If a neighbour to the left or right is larger, keep that side. Otherwise it is a peak.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> peak(const vector<vector<int>>& table) {',
        '    int n = table.size();',
        '    int m = table[0].size();',
        '    int low = 0;',
        '    int high = m - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        int r = 0;',
        '        for (int i = 1; i < n; i++) {',
        '            if (table[i][mid] > table[r][mid]) {',
        '                r = i;',
        '            }',
        '        }',
        '        int left = mid > 0 ? table[r][mid - 1] : -1;',
        '        int right = mid < m - 1 ? table[r][mid + 1] : -1;',
        '        if (left > table[r][mid]) {',
        '            high = mid - 1;',
        '        } else if (right > table[r][mid]) {',
        '            low = mid + 1;',
        '        } else {',
        '            return {r, mid};',
        '        }',
        '    }',
        '    return {-1, -1};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you know about the largest number of a column?',
          answer: 'It is larger than the numbers above and below it.',
          choices: [
            { text: 'Above and below it nothing is larger', why: 'So only its left and right neighbours can stop it from being a peak.', right: true },
            { text: 'It is a peak', why: 'A neighbour in the row can be larger.' },
            { text: 'It is the largest number of its row', why: 'Only the column was compared.' }
          ],
          code: ['the largest number of a column needs only a look to the left and to the right'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the middle column of what is left and drop half of the columns.',
          choices: [
            { text: 'Look at the middle column, keep one side', why: 'Like the search for a peak in a list, with a whole column in place of one number.', right: true },
            { text: 'Go to the largest neighbour', why: 'That is walking step by step.' },
            { text: 'Halve rows and columns at the same time', why: 'A quarter of the table need not hold a peak.' }
          ],
          code: ['while columns are left:', '  find the largest number of the middle column', '  it is a peak, or one side can be dropped'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left neighbour is larger. What do you keep?',
          answer: 'The columns on the left.',
          choices: [
            { text: 'The left side', why: 'From this neighbour you can climb, and never back over the smaller middle column.', right: true },
            { text: 'The right side', why: 'It may hold a peak too, but you have no proof.' },
            { text: 'Both sides', why: 'Then nothing would be gained.' }
          ],
          code: ['while columns are left:', '  r = row of the largest number in the middle column', '  left neighbour larger: keep the left columns', '  right neighbour larger: keep the right columns', '  otherwise: it is a peak'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must you take the largest number of the column and not just any?',
          answer: 'Only then can no way uphill lead back over the middle column.',
          choices: [
            { text: 'Because all numbers of the column are then below the neighbour', why: 'A climb from there cannot cross the column.', right: true },
            { text: 'Because it is always a peak', why: 'It need not be one.' },
            { text: 'Because it is found quickly', why: 'It takes a look at the whole column.' }
          ],
          code: [...plan.slice(0, 8), '    a larger neighbour decides the side; without one it is a peak'],
          added: [1, 2, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Both neighbours are larger. What does the plan do?',
          answer: 'It goes left. That is allowed, for a peak lies there too.',
          choices: [
            { text: 'It keeps the left side', why: 'Both sides hold a peak, so one is enough.', right: true },
            { text: 'It keeps the side with the larger neighbour', why: 'That would work too, but the plan tests the left one first.' },
            { text: 'It stops without a result', why: 'There is always a peak.' }
          ],
          code: plan,
          added: [8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The middle column is the first one. What is its left neighbour?',
          answer: 'It counts as $-1$, so it is never larger.',
          choices: [
            { text: '$-1$', why: 'All numbers in the table are positive.', right: true },
            { text: 'The last column', why: 'The table is no ring.' },
            { text: 'The number itself', why: 'It would not be larger either, but the rule says $-1$.' }
          ],
          code: plan,
          added: [6, 7, 12, 13]
        }
      ],
      generateSteps({ table }) {
        const n = table.length;
        const steps = [];
        let [low, high, asks] = [0, table[0].length - 1, 0];
        const column = (c) => table.map((_, r) => [r, c]);
        const rest = () => Array.from({ length: high - low + 1 }, (_, i) => column(low + i)).flat();
        const push = (hot, o) => steps.push({ items: [], grid: cells(table, hot, rest()), vars: { low, high }, ...o });
        push([], { say: `${n} ${n === 1 ? 'row' : 'rows'} and ${high + 1} ${high ? 'columns' : 'column'}. Halve the columns.`, pseudoLine: [1, 2], cppLine: [6, 7] });
        for (;;) {
          const mid = Math.floor((low + high) / 2);
          let r = 0;
          for (let i = 1; i < n; i++) if (table[i][mid] > table[r][mid]) r = i;
          const v = table[r][mid];
          const left = mid > 0 ? table[r][mid - 1] : -1;
          const right = table[r][mid + 1] ?? -1;
          push(column(mid), { say: `Look at column ${mid}. Its largest number is ${v}, in row ${r}.`, pseudoLine: [4, 5], cppLine: [9, 10, 11, 12, 13] });
          const o = { say: `On its left stands ${left}, on its right ${right}.${left < 0 || right < 0 ? ' (-1 means outside.)' : ''}`, pseudoLine: [6, 7], cppLine: [16, 17] };
          const both = left > v && right > v;
          if (asks < 3 && !both) {
            asks++;
            o.ask = ask(`${v} is the largest of its column. Left of it stands ${left}, right of it ${right}. What now?`,
              ['It is a peak', left < v && right < v ? 'All four neighbours are smaller.' : 'A neighbour is larger.', left < v && right < v],
              ['Keep the columns on the left', left > v ? 'It goes uphill to the left.' : 'It does not go uphill to the left.', left > v],
              ['Keep the columns on the right', right > v ? 'It goes uphill to the right.' : 'It does not go uphill to the right.', right > v]);
          }
          push([[r, mid]], o);
          if (left > v) high = mid - 1;
          else if (right > v) low = mid + 1;
          else {
            push([[r, mid]], { say: `${v} is larger than all its neighbours. It is a peak.`, pseudoLine: [12, 13], cppLine: [22, 23], result: [r, mid] });
            return steps;
          }
          push([], { say: left > v ? `${left} on the left is larger. Keep the left columns.` : `${right} on the right is larger. Keep the right columns.`, pseudoLine: left > v ? [8, 9] : [10, 11], cppLine: left > v ? [18, 19] : [20, 21] });
        }
      }
    }
  ],
  slips: [
    'Taking any number of the middle column instead of the largest.',
    'Comparing only with the left and right neighbour of a number that is not the largest of its column.',
    'Forgetting the edge, where one neighbour is missing.'
  ],
  quiz: [
    {
      q: 'The table has $1000$ rows and $1000$ columns. About how many numbers are looked at?',
      choices: [
        { text: 'About $10\\,000$', why: 'About $10$ columns of $1000$ numbers each.', right: true },
        { text: 'About $20$', why: 'Each round reads a whole column.' },
        { text: 'A million', why: 'That is the whole table.' }
      ]
    },
    {
      q: 'The table has $5$ rows and a million columns. What would you halve?',
      choices: [
        { text: 'The columns', why: 'About $20$ rounds with $5$ numbers each.', right: true },
        { text: 'The rows', why: 'Then each round would read a million numbers.' },
        { text: 'It makes no difference', why: 'The cost of one round is the length of the line you read.' }
      ]
    },
    {
      q: 'Does the largest number of the whole table always count as a peak?',
      choices: [
        { text: 'It does', why: 'Nothing is larger, so its neighbours are smaller.', right: true },
        { text: 'It does not, if it stands in a corner', why: 'Outside everything counts as $-1$.' },
        { text: 'Only if it stands in the middle column', why: 'Its place does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log m)$',
    timeExplain: 'About $\\log_2 m$ columns are looked at, each with $n$ numbers.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-peak-element-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/find-peak-element-2d-matrix'
  }
};
