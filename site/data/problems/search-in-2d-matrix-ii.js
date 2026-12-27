// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

const plan = [
  'procedure isThere(table, target):',
  '  r = 0',
  '  c = number of columns in table - 1',
  '  while r < number of rows in table and c >= 0:',
  '    v = table[r][c]',
  '    if v == target:',
  '      return true',
  '    if v > target:',
  '      c = c - 1',
  '    else:',
  '      r = r + 1',
  '  return false'
];

export default {
  slug: 'search-in-2d-matrix-ii',
  topic: 'binary-search',
  title: 'Search in a 2D Matrix II',
  summary: 'In a table, each row rises from left to right and each column rises from top to bottom. A row may begin with smaller numbers than the row above ends with. Is a target in the table?',
  defaultInput: { table: [[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], target: 6 },
  extraInputs: [{ table: [[5]], target: 2 }, { table: [[1, 2], [3, 4]], target: 5 }, { table: [[1, 3, 5]], target: 3 }],
  makeInput() {
    const n = 4;
    const table = Array.from({ length: n }, () => Array(n).fill(0));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) table[r][c] = Math.max(table[r - 1]?.[c] ?? 0, table[r][c - 1] ?? 0) + 1 + Math.floor(Math.random() * 4);
    const all = table.flat();
    return { table, target: Math.random() < 0.6 ? all[Math.floor(Math.random() * all.length)] : 1 + Math.floor(Math.random() * all.at(-1)) };
  },
  expected({ table, target }) {
    return table.some((row) => row.includes(target));
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = 1 + rand() % 5, m = 1 + rand() % 5;',
    '    vector<vector<int>> a(n, vector<int>(m));',
    '    for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) a[r][c] = max(r ? a[r - 1][c] : 0, c ? a[r][c - 1] : 0) + rand() % 4;',
    '    int target = rand() % (a[n - 1][m - 1] + 3) - 1;',
    '    bool want = false;',
    '    for (auto& r : a) for (int x : r) want = want || x == target;',
    '    if (isThere(a, target) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'From most corners you have no idea where to go. From one corner, every look tells you exactly.',
    uses: [
      { title: 'Tables of prices', detail: 'Larger and better both cost more. Which size and quality costs exactly this much?' },
      { title: 'Two sorted lists', detail: 'All sums of two sorted lists form such a table. The same walk finds a pair with a given sum.' }
    ]
  },
  story: {
    title: 'The corner with two directions',
    text: 'In the upper left corner, both ways lead to larger numbers. A number that is too small there does not tell you which way to go. But in the upper right corner, left means smaller and down means larger. If the number is too large, everything below it in this column is larger still: drop the column. If it is too small, everything to its left in this row is smaller still: drop the row. Each look removes a whole line.'
  },
  guessFirst: {
    question: 'In the upper right corner stands $11$, and you look for $6$. What can you drop at once?',
    choices: ['The first row', 'The last column', 'Nothing yet'],
    correctIndex: 1,
    explanation: 'The column goes on downwards with even larger numbers, so $6$ cannot be in it.'
  },
  onlyOneNote: 'Searching each row by halving also works, but it looks at every row. The walk from the corner uses the order of the columns as well.',
  approaches: [
    {
      id: 'corner-walk',
      name: 'Walk from the upper right corner',
      wasteful: null,
      idea: 'Start at the upper right. If the number is too large, go left. If it is too small, go down.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool isThere(const vector<vector<int>>& table, int target) {',
        '    int r = 0;',
        '    int c = (int)table[0].size() - 1;',
        '    while (r < (int)table.size() && c >= 0) {',
        '        int v = table[r][c];',
        '        if (v == target) {',
        '            return true;',
        '        }',
        '        if (v > target) {',
        '            c--;',
        '        } else {',
        '            r++;',
        '        }',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why is the upper right corner a good start?',
          answer: 'From there, one way leads to smaller numbers and the other to larger ones.',
          choices: [
            { text: 'Left is smaller, down is larger', why: 'So every comparison tells you where to go.', right: true },
            { text: 'The largest number stands there', why: 'The largest stands in the lower right corner.' },
            { text: 'Both ways lead to larger numbers', why: 'That is so in the upper left corner, and there you would not know where to go.' }
          ],
          code: ['start where left means smaller and down means larger'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compare one number and drop a row or a column.',
          choices: [
            { text: 'One comparison, one line less', why: 'The part that is left becomes smaller each time.', right: true },
            { text: 'One comparison, half of the table less', why: 'Only one row or one column can be ruled out.' },
            { text: 'Search a whole row', why: 'One number per row can be enough.' }
          ],
          code: ['start in the upper right corner', 'while inside the table: compare, then drop a row or a column'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The number is too large. What do you drop?',
          answer: 'Its column. Go one step to the left.',
          choices: [
            { text: 'The column', why: 'Below, the numbers are even larger.', right: true },
            { text: 'The row', why: 'Smaller numbers stand further left in this row.' },
            { text: 'Both', why: 'The target may be in the row.' }
          ],
          code: ['start in the upper right corner', 'while inside the table:', '  equal: found', '  too large: go left', '  too small: go down'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the cell where you stand.',
          choices: [
            { text: '`r` and `c`', why: 'Everything above and to the right has been ruled out.', right: true },
            { text: 'All cells that were seen', why: 'The walk never comes back to one.' },
            { text: 'The smallest number seen', why: 'It is not needed for any decision.' }
          ],
          code: [...plan.slice(0, 5), '    equal: found; too large: c = c - 1; too small: r = r + 1', '  return false'],
          added: [1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'You stand on $5$ and look for $6$. Why can $6$ not be further left in this row?',
          answer: 'The row rises to the right, so on the left there are only numbers up to $5$.',
          choices: [
            { text: 'On the left the numbers are not larger than $5$', why: 'So the whole row is out: its right part was ruled out before.', right: true },
            { text: 'Because $6$ is an even number', why: 'Only the size counts.' },
            { text: 'It can be there', why: 'Then the row would not be sorted.' }
          ],
          code: plan,
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do you know that the target is missing?',
          answer: 'The walk leaves the table on the left or at the bottom.',
          choices: [
            { text: 'When no row or no column is left', why: 'Every line was dropped for a good reason.', right: true },
            { text: 'When a number appears twice', why: 'Equal numbers are allowed and mean nothing.' },
            { text: 'When the walk goes down twice in a row', why: 'It may go down many times.' }
          ],
          code: plan,
          added: [3, 11]
        }
      ],
      generateSteps({ table, target }) {
        const n = table.length;
        const steps = [];
        let [r, c, asks] = [0, table[0].length - 1, 0];
        const rest = () => table.flatMap((row, a) => row.map((_, b) => [a, b])).filter(([a, b]) => a >= r && b <= c);
        const inside = () => r < n && c >= 0;
        const push = (o) => steps.push({ items: [], grid: cells(table, inside() ? [[r, c]] : [], rest()), vars: { target }, ...o });
        push({ say: `Look for ${target}. Start in the upper right corner. The marked part can still hold it.`, pseudoLine: [1, 2], cppLine: [4, 5] });
        while (inside()) {
          const v = table[r][c];
          if (asks < 4) {
            asks++;
            push({
              say: `Row ${r}, column ${c} holds ${v}.`, pseudoLine: [3, 4], cppLine: [6, 7],
              ask: ask(`You stand on ${v} and look for ${target}. What now?`,
                ['It is found', v === target ? 'Both are equal.' : `${v} is not ${target}.`, v === target],
                ['Drop the column and go left', v > target ? 'Below, the numbers are even larger.' : v === target ? 'The target is here.' : 'Below, the numbers are larger, and that is what you need.', v > target],
                ['Drop the row and go down', v < target ? 'To the left, the numbers are even smaller.' : v === target ? 'The target is here.' : 'To the left, the numbers are smaller, and that is what you need.', v < target])
            });
          }
          if (v === target) {
            push({ say: `${v} is the target.`, pseudoLine: [5, 6], cppLine: [8, 9], result: true });
            return steps;
          }
          if (v > target) c--;
          else r++;
          push({ say: v > target ? `${v} is too large. Drop its column.` : `${v} is too small. Drop its row.`, pseudoLine: v > target ? [7, 8] : [9, 10], cppLine: v > target ? [11, 12] : [13, 14] });
        }
        push({ say: `Nothing is left of the table. ${target} is not in it.`, pseudoLine: 11, cppLine: 17, result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Starting in the upper left or lower right corner. Both ways then lead in the same direction.',
    'Treating the table as one long sorted line. Here a row may begin with a small number again.',
    'Dropping the row when the number is too large.'
  ],
  quiz: [
    {
      q: 'Which other corner would work as well?',
      choices: [
        { text: 'The lower left one', why: 'There, up means smaller and right means larger.', right: true },
        { text: 'The upper left one', why: 'Both ways lead to larger numbers.' },
        { text: 'The lower right one', why: 'Both ways lead to smaller numbers.' }
      ]
    },
    {
      q: 'The table has $n$ rows and $m$ columns. How many looks at most?',
      choices: [
        { text: '$n + m - 1$', why: 'Each miss takes away a row or a column, and one row and one column are needed for the last look.', right: true },
        { text: '$n \\cdot m$', why: 'That is looking at every cell.' },
        { text: '$\\log(n \\cdot m)$', why: 'That works only if the table is one long sorted line.' }
      ]
    },
    {
      q: 'You stand on a number equal to the target. Could the target stand in the table a second time?',
      choices: [
        { text: 'It could, but the question is already answered', why: 'One find is enough for "is it there?".', right: true },
        { text: 'It could not', why: 'In `1 2` over `2 3`, the $2$ stands twice.' },
        { text: 'It could, so the walk must go on', why: 'Only counting would need that.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each look removes one row or one column.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-in-2d-matrix-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/search-in-a-row-and-column-wise-sorted-matrix'
  }
};
