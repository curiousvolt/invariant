// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'triangle',
  topic: 'dp',
  title: 'Triangle: Smallest Path Sum',
  summary: 'Numbers stand in a triangle: one in the first row, two in the second, and so on. From a number at place $j$ you may step down to place $j$ or $j + 1$ of the next row. Find the smallest sum from the top to the bottom row.',
  defaultInput: { triangle: [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]] },
  extraInputs: [{ triangle: [[-10]] }, { triangle: [[1], [2, 3]] }, { triangle: [[1], [5, 2], [9, 9, 1], [1, 9, 9, 9]] }],
  makeInput() {
    return { triangle: Array.from({ length: 4 }, (_, r) => Array.from({ length: r + 1 }, () => Math.floor(Math.random() * 15) - 3)) };
  },
  expected({ triangle }) {
    const go = (r, j) => (r === triangle.length ? 0 : triangle[r][j] + Math.min(go(r + 1, j), go(r + 1, j + 1)));
    return go(0, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 10;',
    '    vector<vector<int>> a(n);',
    '    for (int r = 0; r < n; ++r) for (int j = 0; j <= r; ++j) a[r].push_back(rand() % 60 - 20);',
    '    function<int(int, int)> go = [&](int r, int j) {',
    '      return a[r][j] + (r == n - 1 ? 0 : min(go(r + 1, j), go(r + 1, j + 1)));',
    '    };',
    '    if (smallestSum(a) != go(0, 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'From the top you see two ways, then four, then eight. From the bottom you see only one question at a time.',
    uses: [
      { title: 'Choosing in stages', detail: 'Each stage leaves you two follow-up choices, and only the total counts.' },
      { title: 'Working backwards', detail: 'If you know how things end, every earlier choice becomes easy.' }
    ]
  },
  story: {
    title: 'Start at the bottom',
    text: 'Going down from the top, you do not know which side pays off later. So begin at the bottom row, where nothing is left to decide. One row up, each number has two sums below it: take the smaller and add yourself. Row by row the sums move up, and every row is one shorter. At the top there is a single number left: the answer.'
  },
  guessFirst: {
    question: 'A number $6$ has the finished sums $4$ and $1$ below it. What is its own sum?',
    choices: ['$10$', '$7$', '$11$'],
    correctIndex: 1,
    explanation: 'It steps to the smaller one: $6 + 1 = 7$.'
  },
  onlyOneNote: 'You could also go from the top down, but then you must handle the edges of each row and search the last row at the end. From the bottom up both problems disappear.',
  approaches: [
    {
      id: 'bottom-up',
      name: 'Go from the bottom to the top',
      wasteful: null,
      idea: 'Begin with the bottom row as sums. For each row above, add to each number the smaller of the two sums below it.',
      hasCallStack: false,
      pseudo: [
        'procedure smallestSum(triangle):',
        '  n = length of triangle',
        '  sum = copy of triangle[n - 1]',
        '  for r from n - 2 down to 0:',
        '    for j from 0 to r:',
        '      sum[j] = triangle[r][j] + min(sum[j], sum[j + 1])',
        '  return sum[0]'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int smallestSum(const vector<vector<int>>& triangle) {',
        '    int n = triangle.size();',
        '    vector<int> sum = triangle[n - 1];',
        '    for (int r = n - 2; r >= 0; r--) {',
        '        for (int j = 0; j <= r; j++) {',
        '            sum[j] = triangle[r][j] + min(sum[j], sum[j + 1]);',
        '        }',
        '    }',
        '    return sum[0];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know for each number?',
          answer: 'The smallest sum from it down to the bottom.',
          choices: [
            { text: 'The best sum from here to the bottom', why: 'For the top, that is the answer.', right: true },
            { text: 'The sum of its whole row', why: 'A path takes one number from each row.' },
            { text: 'Whether it is smaller than its neighbour', why: 'The neighbour is another path.' }
          ],
          code: ['sum(number) = smallest sum from this number down to the bottom'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which row do you begin?',
          answer: 'In the last one, where the sums are the numbers themselves.',
          choices: [
            { text: 'In the bottom row, and then upwards', why: 'Each row needs only the row below.', right: true },
            { text: 'In the first row, always taking the smaller step', why: 'A small step can lead to large numbers.' },
            { text: 'In the middle', why: 'Neither the way up nor the way down is known there.' }
          ],
          code: ['sums of the last row = its numbers', 'for each row above, from bottom to top: compute its sums'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does one number do?',
          answer: 'It adds the smaller of the two sums below it.',
          choices: [
            { text: '`triangle[r][j] + min(sum[j], sum[j + 1])`', why: 'These are the two places you can step to.', right: true },
            { text: '`triangle[r][j] + sum[j] + sum[j + 1]`', why: 'You go only one of the two ways.' },
            { text: '`triangle[r][j]` plus the smallest sum of the whole row below', why: 'You cannot step that far to the side.' }
          ],
          code: ['sums of the last row = its numbers', 'for each row above, from bottom to top:', '  for each place j: sum = its number + the smaller of the sums at j and j + 1 below'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Is one row of sums enough?',
          answer: 'It is, if you fill it from left to right.',
          choices: [
            { text: 'One row: place $j$ needs `sum[j]` and `sum[j + 1]`, and both are still old', why: 'After that, nobody needs the old `sum[j]` again.', right: true },
            { text: 'One row, filled from right to left', why: 'Then `sum[j + 1]` would be overwritten too early.' },
            { text: 'You need the whole triangle again', why: 'Older rows are finished.' }
          ],
          code: ['procedure smallestSum(triangle):', '  n = length of triangle', '  sum = copy of triangle[n - 1]', '  for r from n - 2 down to 0:', '    each place takes its number + the smaller of its two sums below', '  return sum[0]'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which places does row $r$ have?',
          answer: 'The places $0$ to $r$.',
          choices: [
            { text: '`j` from $0$ to $r$', why: 'Row $0$ has one number, row $1$ has two.', right: true },
            { text: '`j` from $0$ to $n - 1$', why: 'Upper rows are shorter.' },
            { text: '`j` from $1$ to $r$', why: 'Places start at $0$.' }
          ],
          code: ['procedure smallestSum(triangle):', '  n = length of triangle', '  sum = copy of triangle[n - 1]', '  for r from n - 2 down to 0:', '    for j from 0 to r:', '      sum[j] = triangle[r][j] + min(sum[j], sum[j + 1])', '  return sum[0]'],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The triangle has a single row. What happens?',
          answer: 'The loop does not run, and the number is the answer.',
          choices: [
            { text: '`sum[0]` is the number itself', why: 'With $n = 1$ the loop would start at $-1$, so it is skipped.', right: true },
            { text: 'There is no answer', why: 'One number is a path.' },
            { text: 'The answer is $0$', why: 'The number itself counts.' }
          ],
          code: ['procedure smallestSum(triangle):', '  n = length of triangle', '  sum = copy of triangle[n - 1]', '  for r from n - 2 down to 0:', '    for j from 0 to r:', '      sum[j] = triangle[r][j] + min(sum[j], sum[j + 1])', '  return sum[0]'],
          added: [2, 6]
        }
      ],
      generateSteps({ triangle }) {
        const n = triangle.length;
        const shown = triangle.map((row) => [...row]);
        const steps = [];
        let asks = 0;
        let low = n - 1;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells(shown, hot, from), vars: { 'sums from row': low }, ...o });
        push({ say: 'In the bottom row each number is its own sum. The rows above still show the plain numbers.', pseudoLine: [1, 2], cppLine: [5, 6] }, triangle[n - 1].map((_, j) => [n - 1, j]));
        for (let r = n - 2; r >= 0; r--) {
          push({ say: `Go up to row ${r}.`, pseudoLine: 3, cppLine: 7 }, triangle[r].map((_, j) => [r, j]), triangle[r + 1].map((_, j) => [r + 1, j]));
          for (let j = 0; j <= r; j++) {
            const [a, b] = [shown[r + 1][j], shown[r + 1][j + 1]];
            const x = triangle[r][j];
            const s = x + Math.min(a, b);
            if (asks < 3 && (j === r || r === 0)) {
              asks++;
              push({ say: `Place ${j} of row ${r} holds ${x}.`, pseudoLine: 4, cppLine: 8, ask: ask(`The number is ${x}, and the sums below it are ${a} and ${b}. What does it become?`, [s, `${x} + (${Math.min(a, b)}) = ${s}.`, true], [x + Math.max(a, b), 'Step to the smaller sum.'], [x + a + b, 'Only one of the two ways is taken.'], [s + 1, 'Add the smaller sum.'], [s + 2, 'Add the smaller sum.']) }, [[r, j]], [[r + 1, j], [r + 1, j + 1]]);
            }
            shown[r][j] = s;
            push({ say: `${x} + (${Math.min(a, b)}) = ${s}.`, pseudoLine: 5, cppLine: 9 }, [[r, j]], [[r + 1, j], [r + 1, j + 1]]);
          }
          low = r;
        }
        push({ say: `The top now holds the smallest sum: ${shown[0][0]}.`, pseudoLine: 6, cppLine: 12, result: shown[0][0] }, [[0, 0]]);
        return steps;
      }
    }
  ],
  slips: [
    'Always stepping to the smaller number from the top.',
    'Filling the single row of sums from right to left.',
    'Letting `j` run too far in the shorter rows.'
  ],
  quiz: [
    {
      q: 'Why do you not have to search for the smallest value at the end?',
      choices: [
        { text: 'All paths meet at the single number at the top', why: 'So its sum is the answer.', right: true },
        { text: 'The last row is sorted', why: 'It is not, and it does not have to be.' },
        { text: 'The loop stops at the smallest value', why: 'It stops at row $0$.' }
      ]
    },
    {
      q: 'How many paths does a triangle with $n$ rows have?',
      choices: [
        { text: '$2^{n - 1}$', why: 'Each of the $n - 1$ steps has two choices.', right: true },
        { text: '$n$', why: 'That is the number of ends, but many paths lead to the same end.' },
        { text: '$n^2$', why: 'Two choices per step multiply.' }
      ]
    },
    {
      q: 'You go from the top down instead. What gets harder?',
      choices: [
        { text: 'The numbers at the edges have only one number above them, and the end must be searched', why: 'From the bottom up every number has two sums below.', right: true },
        { text: 'There are more numbers to look at', why: 'The number of cells is the same.' },
        { text: 'It can no longer be done with sums', why: 'It works, with a little more care.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'The triangle has $n (n + 1) / 2$ numbers, and each is looked at once.',
    space: '$O(n)$',
    spaceExplain: 'One row of sums.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/triangle',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/triangle-minimum-path-sum'
  }
};
