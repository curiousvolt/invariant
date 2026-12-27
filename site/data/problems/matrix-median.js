// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

const plan = [
  'procedure upTo(row, x):',
  '  low = 0',
  '  high = length of row',
  '  while low < high:',
  '    mid = (low + high) // 2',
  '    if row[mid] <= x:',
  '      low = mid + 1',
  '    else:',
  '      high = mid',
  '  return low',
  'procedure median(table):',
  '  need = number of cells // 2 + 1',
  '  low = smallest number in the first column',
  '  high = largest number in the last column',
  '  while low < high:',
  '    x = (low + high) // 2',
  '    count = sum of upTo(row, x) over all rows',
  '    if count >= need:',
  '      high = x',
  '    else:',
  '      low = x + 1',
  '  return low'
];

export default {
  slug: 'matrix-median',
  topic: 'binary-search',
  title: 'Matrix Median',
  summary: 'Each row of a table is sorted, and the table has an odd number of rows and of columns. Find the median: the number that would stand in the middle if all numbers were put in order.',
  defaultInput: { table: [[1, 3, 8], [2, 3, 4], [1, 2, 5]] },
  extraInputs: [{ table: [[7]] }, { table: [[1], [9], [4]] }, { table: [[2, 2, 2], [2, 2, 2], [2, 2, 2]] }],
  makeInput() {
    const m = 3 + 2 * Math.floor(Math.random() * 2);
    return { table: Array.from({ length: 3 }, () => Array.from({ length: m }, () => 1 + Math.floor(Math.random() * 15)).sort((a, b) => a - b)) };
  },
  expected({ table }) {
    const all = table.flat().sort((a, b) => a - b);
    return all[(all.length - 1) / 2];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1500; ++t) {',
    '    int n = 1 + 2 * (rand() % 3), m = 1 + 2 * (rand() % 3);',
    '    vector<vector<int>> a(n, vector<int>(m));',
    '    vector<int> all;',
    '    for (auto& r : a) {',
    '      for (int& x : r) { x = 1 + rand() % 25; all.push_back(x); }',
    '      sort(r.begin(), r.end());',
    '    }',
    '    sort(all.begin(), all.end());',
    '    if (median(a) != all[all.size() / 2]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You never look for the median in the table. You guess a number and count how many are not larger.',
    uses: [
      { title: 'Many sorted lists', detail: 'Each branch of a shop has its own sorted list of sales. What is the middle sale of them all?' },
      { title: 'Halving over values', detail: 'When places are out of order, the values themselves still are in order.' }
    ]
  },
  story: {
    title: 'Halve the values, not the places',
    text: 'The table as a whole is not sorted, so there is no middle place to look at. But ask this of a number $x$: how many numbers in the table are at most $x$? The larger $x$ is, the more there are. With $9$ numbers, the median is the smallest $x$ for which at least $5$ numbers are at most $x$. And counting is quick, since each row is sorted: halving tells you where the numbers up to $x$ end.'
  },
  guessFirst: {
    question: 'A table has $15$ numbers. How many of them must be at most $x$ if $x$ is the median or larger?',
    choices: ['At least $7$', 'At least $8$', 'Exactly $15$'],
    correctIndex: 1,
    explanation: 'The median is number $8$ in order. It and the $7$ before it are at most as large.'
  },
  onlyOneNote: 'Writing all numbers into one list and sorting it is easy but does not use that the rows are sorted. Halving the values does.',
  approaches: [
    {
      id: 'halve-the-values',
      name: 'Halve the values',
      wasteful: null,
      idea: 'Guess a value $x$ and count the numbers up to $x$ in each row. If they are at least half of all plus one, try a smaller value, otherwise a larger one.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int upTo(const vector<int>& row, int x) {',
        '    int low = 0;',
        '    int high = row.size();',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (row[mid] <= x) {',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid;',
        '        }',
        '    }',
        '    return low;',
        '}',
        '',
        'int median(const vector<vector<int>>& table) {',
        '    int need = table.size() * table[0].size() / 2 + 1;',
        '    int low = table[0].front();',
        '    int high = table[0].back();',
        '    for (const vector<int>& row : table) {',
        '        low = min(low, row.front());',
        '        high = max(high, row.back());',
        '    }',
        '    while (low < high) {',
        '        int x = low + (high - low) / 2;',
        '        int count = 0;',
        '        for (const vector<int>& row : table) {',
        '            count += upTo(row, x);',
        '        }',
        '        if (count >= need) {',
        '            high = x;',
        '        } else {',
        '            low = x + 1;',
        '        }',
        '    }',
        '    return low;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you test whether a value $x$ is large enough to be the median?',
          answer: 'Count how many numbers are at most $x$.',
          choices: [
            { text: 'Count the numbers up to $x$ and compare with half', why: 'The median has more than half of all numbers at or below it.', right: true },
            { text: 'Look whether $x$ stands in the middle of the table', why: 'The middle cell has no special meaning here.' },
            { text: 'Compare $x$ with the average', why: 'Average and median can be far apart.' }
          ],
          code: ['median = smallest x with more than half of all numbers at most x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you halve?',
          answer: 'The range of possible values.',
          choices: [
            { text: 'The values between the smallest and the largest number', why: 'The count can only grow with $x$, so one half can always go.', right: true },
            { text: 'The rows of the table', why: 'Rows are not in order among each other.' },
            { text: 'All cells in reading order', why: 'They are not sorted as one line.' }
          ],
          code: ['low = smallest number, high = largest number', 'while low < high:', '  test the value in the middle and drop half'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you count the numbers up to $x$ quickly?',
          answer: 'In each row, find by halving where they end, and add up.',
          choices: [
            { text: 'One short search in each row', why: 'The rows are sorted, so the numbers up to $x$ stand at the front.', right: true },
            { text: 'Look at every cell', why: 'It gives the right number but takes longer.' },
            { text: 'Count in the first row and multiply', why: 'The rows can be very different.' }
          ],
          code: ['low = smallest number, high = largest number', 'while low < high:', '  x = the middle value', '  count = numbers up to x, added over all rows', '  enough: high = x, otherwise low = x + 1'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `need` for $n \\cdot m$ numbers?',
          answer: '$n \\cdot m / 2 + 1$, with the half rounded down.',
          choices: [
            { text: 'The place of the median in order', why: 'For $9$ numbers that is $5$.', right: true },
            { text: 'The number of rows', why: 'Rows only help with counting.' },
            { text: 'The median itself', why: 'It is a number of numbers, not a value.' }
          ],
          code: [...plan.slice(0, 14), '  halve the values between low and high with this count'],
          added: [11, 12, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'The count is large enough. Why is $x$ kept?',
          answer: 'It may be the median itself.',
          choices: [
            { text: '`high = x`, because $x$ may be the smallest that is enough', why: 'Smaller values are still to be tested.', right: true },
            { text: '`high = x - 1`, because $x$ has been tested', why: 'It passed the test, so it could be the answer.' },
            { text: 'Return $x$ at once', why: '$x$ may not even be in the table.' }
          ],
          code: plan,
          added: [17, 18, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Guessed values need not be in the table. Is the final one?',
          answer: 'It is. The count jumps only at numbers that are in the table.',
          choices: [
            { text: 'It always is', why: 'The smallest value that is enough must be one where the count has just grown.', right: true },
            { text: 'Not always, so it must be checked', why: 'Between two numbers of the table the count stays the same.' },
            { text: 'Only if all numbers differ', why: 'Equal numbers only make the jump larger.' }
          ],
          code: plan,
          added: [14, 21]
        }
      ],
      generateSteps({ table }) {
        const total = table.length * table[0].length;
        const need = Math.floor(total / 2) + 1;
        const steps = [];
        let low = Math.min(...table.map((row) => row[0]));
        let high = Math.max(...table.map((row) => row.at(-1)));
        let asks = 0;
        const push = (o, x) => steps.push({ items: [], grid: cells(table, [], x === undefined ? [] : table.flatMap((row, r) => row.map((_, c) => [r, c]).filter(([, c]) => row[c] <= x))), vars: { need, low, high, ...(x === undefined ? {} : { x }) }, ...o });
        push({ say: `${total} ${total === 1 ? 'number' : 'numbers'}, so the median is number ${need} in order. Its value lies between ${low} and ${high}.`, pseudoLine: [11, 12, 13], cppLine: [19, 20, 21, 22, 23, 24] });
        while (low < high) {
          const x = Math.floor((low + high) / 2);
          const per = table.map((row) => row.filter((v) => v <= x).length);
          const count = per.reduce((s, v) => s + v, 0);
          const ok = count >= need;
          const o = { say: `Guess ${x}. The marked numbers are at most ${x}: ${per.join(' + ')} = ${count}.`, pseudoLine: [15, 16], cppLine: [27, 28, 29, 30] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`${count} numbers are at most ${x}, and ${need} are needed. Where is the median?`,
              [`It is ${x} or smaller`, ok ? 'Enough numbers are at or below it. A smaller value may be enough too.' : 'Too few numbers are at or below it.', ok],
              [`It is larger than ${x}`, ok ? 'Number ' + need + ' in order is already among the marked ones.' : 'Number ' + need + ' in order is not among the marked ones.', !ok],
              ['That cannot be said', 'The count tells you the side.']);
          }
          push(o, x);
          if (ok) high = x;
          else low = x + 1;
          push({ say: ok ? `Enough. Go on with values up to ${x}.` : `Too few. Go on with values from ${x + 1}.`, pseudoLine: ok ? [17, 18] : [19, 20], cppLine: ok ? [32, 33] : [34, 35] });
        }
        if (!asks) push({ say: 'The smallest and the largest number are equal.', pseudoLine: 14, cppLine: 26, ask: ask('What does that say about the median?', ['It is this number', 'All numbers are equal.', true], ['It does not exist', 'The middle one of equal numbers is that number.'], ['It is half of this number', 'A median is not halved.']) });
        push({ say: `One value is left. The median is ${low}.`, pseudoLine: 21, cppLine: 38, result: low });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the number in the middle cell of the table.',
    'Counting numbers smaller than $x$ instead of at most $x$.',
    'Setting `need` to half and forgetting the $+ 1$.'
  ],
  quiz: [
    {
      q: 'The rows are `1 2 9` and `3 4 5` and `6 7 8`. What is the median?',
      choices: [
        { text: '$5$', why: 'The numbers $1$ to $9$ appear once each, and the fifth is $5$.', right: true },
        { text: '$4$', why: 'It stands in the middle cell, but only four numbers are at most $4$.' },
        { text: '$9$', why: 'That is the largest number.' }
      ]
    },
    {
      q: 'The values go from $1$ to $1000$. How many guesses are needed at most?',
      choices: [
        { text: 'About $10$', why: 'A thousand values are halved about $10$ times.', right: true },
        { text: 'About $500$', why: 'Half of the values go with every guess.' },
        { text: 'One for each cell', why: 'The number of guesses depends on the values.' }
      ]
    },
    {
      q: 'Why must the rows be sorted for this method?',
      choices: [
        { text: 'So that counting in a row needs only a few looks', why: 'In a mixed row, each number would have to be looked at.', right: true },
        { text: 'So that the median stands in the middle row', why: 'It can stand in any row.' },
        { text: 'So that the values can be halved', why: 'Values are in order anyway.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log m \\cdot \\log v)$',
    timeExplain: 'About $\\log_2 v$ guesses, where $v$ is the range of the values. Each guess searches all $n$ rows by halving.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/matrix-median',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/median-of-a-row-wise-sorted-matrix'
  }
};
