// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'minimum-falling-path-sum',
  topic: 'dp',
  title: 'Minimum Falling Path Sum',
  summary: 'A table of numbers has $n$ rows and $m$ columns. A path starts anywhere in the first row and goes down to the last. From a cell you step to the row below: straight down, or one column to the left or right. Find the smallest possible sum of a path.',
  defaultInput: { table: [[2, 1, 3], [6, 5, 4], [7, 8, 9], [1, 7, 6]] },
  extraInputs: [{ table: [[5]] }, { table: [[-19, 57], [-40, -5]] }, { table: [[3, 1, 2]] }],
  makeInput() {
    const m = 3 + Math.floor(Math.random() * 2);
    return { table: Array.from({ length: 4 }, () => Array.from({ length: m }, () => Math.floor(Math.random() * 20) - 5)) };
  },
  expected({ table }) {
    const go = (r, c) => (r === table.length ? 0 : table[r][c] + Math.min(...[c - 1, c, c + 1].filter((x) => r + 1 === table.length || table[r + 1][x] !== undefined).map((x) => go(r + 1, x))));
    return Math.min(...table[0].map((_, c) => go(0, c)));
  },
  cppTest: [
    '#include <climits>',
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 7, m = 1 + rand() % 6;',
    '    vector<vector<int>> a(n, vector<int>(m));',
    '    for (auto& r : a) for (int& x : r) x = rand() % 60 - 25;',
    '    function<int(int, int)> go = [&](int r, int c) {',
    '      if (r == n - 1) return a[r][c];',
    '      int b = INT_MAX;',
    '      for (int d = c - 1; d <= c + 1; ++d) if (d >= 0 && d < m) b = min(b, go(r + 1, d));',
    '      return b + a[r][c];',
    '    };',
    '    int want = INT_MAX;',
    '    for (int c = 0; c < m; ++c) want = min(want, go(0, c));',
    '    if (smallestPath(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A drop runs down a rough wall and may drift a little to the side. Which way is the easiest?',
    uses: [
      { title: 'Cutting pictures', detail: 'To make a picture narrower, some programs remove the line of pixels from top to bottom that is noticed least.' },
      { title: 'Plans with small changes', detail: 'Each day you may shift your schedule by at most one hour.' }
    ]
  },
  story: {
    title: 'Ask the row above',
    text: 'Stand on a cell. The path came from one of at most three cells above. If each of those already knows the smallest sum that leads to it, take the smallest and add your own number. The first row knows its sums at once. Go down row by row, and the last row holds the best sum for every possible end.'
  },
  guessFirst: {
    question: 'The sums above a cell are $8$ (left), $6$ (straight) and $7$ (right). The cell holds $5$. What is its smallest sum?',
    choices: ['$12$', '$11$', '$26$'],
    correctIndex: 1,
    explanation: 'The smallest of the three is $6$, and $6 + 5 = 11$.'
  },
  onlyOneNote: 'Trying all paths takes up to $3^n$ steps. Filling in the sums row by row is the one good way.',
  approaches: [
    {
      id: 'row-by-row',
      name: 'Fill in the sums row by row',
      wasteful: null,
      idea: 'For each cell, add its number to the smallest of the up to three sums above it. The answer is the smallest sum in the last row.',
      hasCallStack: false,
      pseudo: [
        'procedure smallestPath(table):',
        '  sum = copy of table[0]',
        '  m = length of sum',
        '  for r from 1 to length of table - 1:',
        '    next = array of size m filled with 0',
        '    for c from 0 to m - 1:',
        '      best = sum[c]',
        '      if c > 0:',
        '        best = min(best, sum[c - 1])',
        '      if c < m - 1:',
        '        best = min(best, sum[c + 1])',
        '      next[c] = table[r][c] + best',
        '    sum = next',
        '  return smallest value in sum'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int smallestPath(const vector<vector<int>>& table) {',
        '    vector<int> sum = table[0];',
        '    int m = sum.size();',
        '    for (int r = 1; r < (int)table.size(); r++) {',
        '        vector<int> next(m, 0);',
        '        for (int c = 0; c < m; c++) {',
        '            int best = sum[c];',
        '            if (c > 0) {',
        '                best = min(best, sum[c - 1]);',
        '            }',
        '            if (c < m - 1) {',
        '                best = min(best, sum[c + 1]);',
        '            }',
        '            next[c] = table[r][c] + best;',
        '        }',
        '        sum = next;',
        '    }',
        '    return *min_element(sum.begin(), sum.end());',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know for each cell?',
          answer: 'The smallest sum of a path that ends there.',
          choices: [
            { text: 'The best sum that leads to this cell', why: 'Then the next row can build on it.', right: true },
            { text: 'The number of paths to it', why: 'Only sums are asked.' },
            { text: 'Its smallest neighbour below', why: 'A small neighbour can lead into a dear area.' }
          ],
          code: ['sum(cell) = smallest sum of a path from the first row to this cell'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you fill in the sums?',
          answer: 'From the first row down to the last.',
          choices: [
            { text: 'Row by row, from top to bottom', why: 'Each row needs only the row above.', right: true },
            { text: 'Column by column', why: 'A cell also needs the column to its right.' },
            { text: 'From small numbers to large ones', why: 'Paths follow rows, not sizes.' }
          ],
          code: ['sums of the first row = its numbers', 'for each further row: compute its sums from the row above'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you get the sum of one cell?',
          answer: 'Its own number plus the smallest of the three sums above.',
          choices: [
            { text: '`table[r][c]` plus the smallest of `sum[c - 1]`, `sum[c]`, `sum[c + 1]`', why: 'One of these cells came before.', right: true },
            { text: '`table[r][c]` plus the smallest number above', why: 'You need sums of whole paths, not single numbers.' },
            { text: 'The smallest number of the row', why: 'The path must be able to reach it.' }
          ],
          code: ['sums of the first row = its numbers', 'for each further row, for each cell:', '  sum = its number + the smallest of the up to three sums above'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How many rows of sums must be stored?',
          answer: 'One old row and the new one that is being filled.',
          choices: [
            { text: 'Two rows', why: 'Older rows are never looked at again.', right: true },
            { text: 'All rows', why: 'It works, but wastes memory.' },
            { text: 'One, changed from left to right', why: 'You would overwrite `sum[c - 1]` before the next cell needs it.' }
          ],
          code: ['procedure smallestPath(table):', '  sum = copy of table[0]', '  m = length of sum', '  for r from 1 to length of table - 1:', '    next = array of size m filled with 0', '    best = smallest of the up to three sums above', '      next[c] = table[r][c] + best', '    sum = next', '  return smallest value in sum'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'A cell lies in the first or last column. What changes?',
          answer: 'Only two cells above exist.',
          choices: [
            { text: 'Leave out the neighbour that does not exist', why: 'The two tests on `c` do that.', right: true },
            { text: 'Go round to the other side', why: 'The table is no ring.' },
            { text: 'Such cells cannot be on a path', why: 'They can.' }
          ],
          code: ['procedure smallestPath(table):', '  sum = copy of table[0]', '  m = length of sum', '  for r from 1 to length of table - 1:', '    next = array of size m filled with 0', '    for c from 0 to m - 1:', '      best = sum[c]', '      if c > 0:', '        best = min(best, sum[c - 1])', '      if c < m - 1:', '        best = min(best, sum[c + 1])', '      next[c] = table[r][c] + best', '    sum = next', '  return smallest value in sum'],
          added: [5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Where do you find the answer?',
          answer: 'In the last row: the smallest of its sums.',
          choices: [
            { text: 'The smallest sum of the last row', why: 'The path may end in any column.', right: true },
            { text: 'The last sum of the last row', why: 'Every column may be the end.' },
            { text: 'The smallest sum of the whole table', why: 'Paths that have not reached the bottom do not count.' }
          ],
          code: ['procedure smallestPath(table):', '  sum = copy of table[0]', '  m = length of sum', '  for r from 1 to length of table - 1:', '    next = array of size m filled with 0', '    for c from 0 to m - 1:', '      best = sum[c]', '      if c > 0:', '        best = min(best, sum[c - 1])', '      if c < m - 1:', '        best = min(best, sum[c + 1])', '      next[c] = table[r][c] + best', '    sum = next', '  return smallest value in sum'],
          added: [1, 13]
        }
      ],
      generateSteps({ table }) {
        const n = table.length;
        const m = table[0].length;
        const sums = [[...table[0]]];
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells(table.map((row, r) => [...row, '', ...row.map((_, c) => sums[r]?.[c] ?? '·')]), hot, from), ...o });
        push({ say: 'Left are the numbers, right the smallest sums. In the first row they are equal.', pseudoLine: [1, 2], cppLine: [5, 6] }, table[0].map((_, c) => [0, m + 1 + c]));
        for (let r = 1; r < n; r++) {
          sums.push(Array(m).fill('·'));
          push({ say: `Now row ${r}. It needs only the sums of row ${r - 1}.`, pseudoLine: [3, 4], cppLine: [7, 8] }, [], table[0].map((_, c) => [r - 1, m + 1 + c]));
          for (let c = 0; c < m; c++) {
            const up = [c - 1, c, c + 1].filter((x) => x >= 0 && x < m);
            const best = Math.min(...up.map((x) => sums[r - 1][x]));
            const right = best + table[r][c];
            if (asks < 3 && up.length > 1 && (r + c) % 2) {
              asks++;
              push({ say: `The cell in row ${r}, column ${c} holds ${table[r][c]}.`, pseudoLine: 5, cppLine: 9, ask: ask(`The sums above are ${up.map((x) => sums[r - 1][x]).join(', ')}, and the cell holds ${table[r][c]}. What is its smallest sum?`, [right, `${best} + (${table[r][c]}) = ${right}.`, true], ...up.map((x) => [sums[r - 1][x] + table[r][c], 'A smaller sum stands above.']), [right + 1, 'Add the number to the smallest sum above.'], [right + 2, 'Add the number to the smallest sum above.']) }, [[r, c]], up.map((x) => [r - 1, m + 1 + x]));
            }
            sums[r][c] = right;
            push({ say: `The smallest sum above is ${best}. Together with ${table[r][c]} that makes ${right}.`, pseudoLine: 11, cppLine: 17 }, [[r, c], [r, m + 1 + c]], up.map((x) => [r - 1, m + 1 + x]));
          }
        }
        const best = Math.min(...sums[n - 1]);
        push({ say: `The smallest sum in the last row is ${best}.`, pseudoLine: 13, cppLine: 21, result: best }, [[n - 1, m + 1 + sums[n - 1].indexOf(best)]]);
        return steps;
      }
    }
  ],
  slips: [
    'Always stepping to the smallest number below. A small step can lead to dear ones.',
    'Overwriting the old row while it is still needed.',
    'Reading outside the table in the first or last column.'
  ],
  quiz: [
    {
      q: 'May the numbers be negative?',
      choices: [
        { text: 'They may', why: 'Every path is still compared, so nothing changes.', right: true },
        { text: 'They may not', why: 'Nothing in the method needs positive numbers.' },
        { text: 'Only in the first row', why: 'The place does not matter.' }
      ]
    },
    {
      q: 'How many cells does a path visit in a table with $n$ rows?',
      choices: [
        { text: '$n$', why: 'Exactly one in each row.', right: true },
        { text: 'Up to $n \\cdot m$', why: 'It always goes down, never sideways within a row.' },
        { text: '$n + m$', why: 'It takes one cell from each row.' }
      ]
    },
    {
      q: 'You also want to know the path itself. What do you store?',
      choices: [
        { text: 'For each cell, from which of the three cells above it came', why: 'Then you can go back from the best end.', right: true },
        { text: 'Only the sums of the last row', why: 'They show the end, but not the way there.' },
        { text: 'All paths', why: 'There are far too many.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'Each cell looks at three sums at most.',
    space: '$O(m)$',
    spaceExplain: 'Two rows of sums.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-falling-path-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/minimum-falling-path-sum'
  }
};
