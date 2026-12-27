// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

const plan = [
  'procedure isThere(table, target):',
  '  m = number of columns in table',
  '  low = 0',
  '  high = number of rows * m - 1',
  '  while low <= high:',
  '    mid = (low + high) // 2',
  '    v = table[mid // m][mid mod m]',
  '    if v == target:',
  '      return true',
  '    if v < target:',
  '      low = mid + 1',
  '    else:',
  '      high = mid - 1',
  '  return false'
];

export default {
  slug: 'search-in-a-2d-matrix',
  topic: 'binary-search',
  title: 'Search in a 2D Matrix',
  summary: 'In a table, each row rises from left to right, and each row begins with a number larger than the last one of the row above. Is a target in the table?',
  defaultInput: { table: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target: 16 },
  extraInputs: [{ table: [[4]], target: 4 }, { table: [[1, 3], [6, 8]], target: 5 }, { table: [[2, 5, 9]], target: 9 }],
  makeInput() {
    const m = 3 + Math.floor(Math.random() * 2);
    let v = 0;
    const table = Array.from({ length: 3 }, () => Array.from({ length: m }, () => (v += 1 + Math.floor(Math.random() * 4))));
    const all = table.flat();
    return { table, target: Math.random() < 0.7 ? all[Math.floor(Math.random() * all.length)] : 1 + Math.floor(Math.random() * v) };
  },
  expected({ table, target }) {
    return table.some((row) => row.includes(target));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = 1 + rand() % 5, m = 1 + rand() % 5, v = -5;',
    '    vector<vector<int>> a(n, vector<int>(m));',
    '    for (auto& r : a) for (int& x : r) x = v += 1 + rand() % 3;',
    '    int target = -6 + rand() % (v + 9);',
    '    bool want = false;',
    '    for (auto& r : a) for (int x : r) want = want || x == target;',
    '    if (isThere(a, target) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A table with $1000$ rows and $1000$ columns looks huge. Read like a book, it is just one long sorted line.',
    uses: [
      { title: 'Pages of a phone book', detail: 'Each page is sorted, and each page goes on where the last one ended.' },
      { title: 'How tables lie in memory', detail: 'A computer often stores a table as one long line, row after row.' }
    ]
  },
  story: {
    title: 'Read the table like a book',
    text: 'Read row after row, from left to right. The numbers rise all the time, also from the end of one row to the start of the next. So the table is one sorted list with rows cut to equal length. Give each cell a number in this reading order. From number $p$ you get the row and the column by dividing: with $m$ columns, the row is $p / m$ rounded down, and the column is the rest.'
  },
  guessFirst: {
    question: 'The table has $4$ columns. Which row and column does place $9$ have, all counted from $0$?',
    choices: ['Row $2$, column $1$', 'Row $1$, column $2$', 'Row $2$, column $2$'],
    correctIndex: 0,
    explanation: '$9 = 2 \\cdot 4 + 1$: two full rows, then one more step.'
  },
  onlyOneNote: 'First searching the right row and then searching in it works just as well. It takes two searches, and reading the table as one line needs only one.',
  approaches: [
    {
      id: 'one-long-line',
      name: 'One long line',
      wasteful: null,
      idea: 'Number the cells in reading order and search by halving. Turn each place into a row and a column when you need the number there.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool isThere(const vector<vector<int>>& table, int target) {',
        '    int m = table[0].size();',
        '    int low = 0;',
        '    int high = (int)table.size() * m - 1;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        int v = table[mid / m][mid % m];',
        '        if (v == target) {',
        '            return true;',
        '        }',
        '        if (v < target) {',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid - 1;',
        '        }',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you notice when you read the table row by row?',
          answer: 'All its numbers form one rising line.',
          choices: [
            { text: 'The numbers rise from the first to the last cell', why: 'Each row goes on above the end of the row before.', right: true },
            { text: 'Each row begins again with small numbers', why: 'It begins with a number larger than all before.' },
            { text: 'Only the first column is sorted', why: 'The rows are sorted too, and they fit together.' }
          ],
          code: ['read row by row, the table is one sorted list'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'An ordinary search by halving over all places.',
          choices: [
            { text: 'Look at the middle place and drop half', why: 'Nothing is different from a search in a list.', right: true },
            { text: 'Search each row by itself', why: 'That does the work for every row.' },
            { text: 'Copy the table into a list first', why: 'Copying alone takes as long as looking at every cell.' }
          ],
          code: ['places 0 to n * m - 1', 'while places are left: look at the middle one, drop half'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the cell of place `mid`?',
          answer: 'Divide by the number of columns.',
          choices: [
            { text: 'Row `mid // m`, column `mid mod m`', why: 'Each full row takes $m$ places.', right: true },
            { text: 'Row `mid mod m`, column `mid // m`', why: 'That swaps the two.' },
            { text: 'Row `mid // n`, column `mid mod n`', why: 'A row has as many cells as there are columns, not rows.' }
          ],
          code: ['places 0 to n * m - 1', 'while places are left:', '  mid = middle place, its cell is (mid // m, mid mod m)', '  compare it with the target and drop half'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The number of columns and the two ends of the search.',
          choices: [
            { text: '`m`, `low` and `high`', why: 'All cells can be worked out from places.', right: true },
            { text: 'Two ends for rows and two for columns', why: 'One line of places needs only two ends.' },
            { text: 'A sorted copy of the table', why: 'It is sorted already.' }
          ],
          code: [...plan.slice(0, 7), '    compare v with the target as in every search by halving', '  return false'],
          added: [1, 2, 3, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle cell holds $11$ and the target is $16$. Which places stay?',
          answer: 'Those behind the middle, also in later rows.',
          choices: [
            { text: 'All places after `mid`', why: 'Everything read before is smaller than $11$.', right: true },
            { text: 'Only the rest of this row', why: 'The target may stand in a later row.' },
            { text: 'Only the later rows', why: 'It may also stand further right in this row.' }
          ],
          code: plan,
          added: [7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the last place in a table with $n$ rows and $m$ columns?',
          answer: '$n \\cdot m - 1$, because places start at $0$.',
          choices: [
            { text: '$n \\cdot m - 1$', why: 'There are $n \\cdot m$ cells, numbered from $0$.', right: true },
            { text: '$n \\cdot m$', why: 'This place would lie in a row that does not exist.' },
            { text: '$n + m - 1$', why: 'Cells are counted by multiplying.' }
          ],
          code: plan,
          added: [3, 4, 13]
        }
      ],
      generateSteps({ table, target }) {
        const m = table[0].length;
        const steps = [];
        let low = 0;
        let high = table.length * m - 1;
        let asks = 0;
        const at = (p) => [Math.floor(p / m), p % m];
        const left = () => Array.from({ length: high - low + 1 }, (_, i) => at(low + i));
        const push = (mid, o) => steps.push({ items: [], grid: cells(table, mid < 0 ? [] : [at(mid)], left()), vars: { target, low, high }, ...o });
        push(-1, { say: `Read row by row, the table is one sorted line with the places 0 to ${high}.`, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const [r, c] = at(mid);
          const v = table[r][c];
          const o = { say: `The middle place is ${mid}: ${mid} = ${r} · ${m} + ${c}, so row ${r}, column ${c}. It holds ${v}.`, pseudoLine: [5, 6], cppLine: [8, 9] };
          if (asks < 3 && high > low) {
            asks++;
            o.ask = ask(`Row ${r}, column ${c} holds ${v}, and you look for ${target}. What now?`,
              ['It is found', v === target ? 'Both are equal.' : `${v} is not ${target}.`, v === target],
              ['Go on with what is read later', v < target ? 'Everything read earlier is smaller still.' : v === target ? 'The target is here already.' : 'Everything read later is larger still.', v < target],
              ['Go on with what is read earlier', v > target ? 'Everything read later is larger still.' : v === target ? 'The target is here already.' : 'Everything read earlier is smaller still.', v > target]);
          }
          push(mid, o);
          if (v === target) {
            push(mid, { say: `${v} is the target.`, pseudoLine: [7, 8], cppLine: [10, 11], result: true });
            return steps;
          }
          if (v < target) low = mid + 1;
          else high = mid - 1;
          push(-1, { say: v < target ? `${v} is too small. Go on behind it.` : `${v} is too large. Go on before it.`, pseudoLine: v < target ? [9, 10] : [11, 12], cppLine: v < target ? [13, 14] : [15, 16] });
        }
        push(-1, { say: `No place is left. ${target} is not in the table.`, pseudoLine: 13, cppLine: 19, result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Dividing by the number of rows instead of columns.',
    'Using this method on a table where a row may begin with a smaller number than the end of the row above.',
    'Setting `high` to $n \\cdot m$.'
  ],
  quiz: [
    {
      q: 'A table has $6$ columns. Which place has row $3$, column $4$?',
      choices: [
        { text: '$22$', why: '$3 \\cdot 6 + 4$.', right: true },
        { text: '$27$', why: 'That is $4 \\cdot 6 + 3$, with row and column swapped.' },
        { text: '$12$', why: '$3 \\cdot 4$ has nothing to do with the place.' }
      ]
    },
    {
      q: 'The table has $1000$ rows and $1000$ columns. About how many looks are needed?',
      choices: [
        { text: 'About $20$', why: 'A million places are halved about $20$ times.', right: true },
        { text: 'About $2000$', why: 'That is a walk along the edge of the table.' },
        { text: 'About $10$', why: 'That is enough for one row only.' }
      ]
    },
    {
      q: 'The rows are `1 4 9` and `5 7 12`. May you use this method?',
      choices: [
        { text: 'You may not', why: 'After $9$ comes $5$, so the line does not rise all the time.', right: true },
        { text: 'You may, both rows are sorted', why: 'The rows also have to fit together.' },
        { text: 'You may, the columns are sorted too', why: 'Another method uses that. The line itself is still not sorted.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log(n \\cdot m))$',
    timeExplain: 'One search by halving over all $n \\cdot m$ places.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-in-a-2d-matrix',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/search-in-sorted-2d-matrix'
  }
};
