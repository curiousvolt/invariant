// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'count-square-submatrices-with-all-one',
  topic: 'dp',
  title: 'Count Square Submatrices with All Ones',
  summary: 'A grid holds only $0$s and $1$s. Count all squares of any size that contain only $1$s. Squares may overlap, and each place counts by itself.',
  defaultInput: { grid: [[1, 1, 1, 0], [1, 1, 1, 1], [0, 1, 1, 1]] },
  extraInputs: [{ grid: [[0]] }, { grid: [[1]] }, { grid: [[1, 1], [1, 1]] }, { grid: [[1, 0, 1, 1], [1, 1, 1, 1], [1, 1, 1, 0]] }],
  makeInput() {
    const cols = 3 + Math.floor(Math.random() * 2);
    return { grid: Array.from({ length: 3 }, () => Array.from({ length: cols }, () => (Math.random() < 0.82 ? 1 : 0))) };
  },
  expected({ grid }) {
    // look at every square, cell by cell
    let count = 0;
    for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[0].length; c++) for (let size = 1; r + size <= grid.length && c + size <= grid[0].length; size++) {
      if (grid.slice(r, r + size).every((row) => row.slice(c, c + size).every((x) => x === 1))) count++;
    }
    return count;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size(), m = g[0].size(), count = 0;',
    '    for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) for (int size = 1; r + size <= n && c + size <= m; ++size) {',
    '      bool all = true;',
    '      for (int i = r; i < r + size; ++i) for (int j = c; j < c + size; ++j) all = all && g[i][j];',
    '      count += all;',
    '    }',
    '    return count;',
    '  };',
    '  if (countSquares({{1, 1, 1}, {1, 1, 1}, {0, 1, 1}}) != 11 || countSquares({{1, 0, 1, 1}, {1, 1, 1, 1}, {1, 1, 1, 0}}) != 13) return 1;',
    '  if (countSquares({{1, 1}, {1, 1}}) != 5 || countSquares({{0}}) != 0 || countSquares({{1, 1, 1}}) != 3) return 1;',
    '  for (int t = 0; t < 250; ++t) {',
    '    vector<vector<int>> g(1 + rand() % 8, vector<int>(1 + rand() % 8));',
    '    int odds = 2 + rand() % 10;',
    '    for (auto& row : g) for (int& x : row) x = rand() % odds != 0;',
    '    if (countSquares(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One number in each cell answers two questions: how large is the largest square here, and how many are there.',
    uses: [
      { title: 'Finding room', detail: 'Where on a plan does a square building of a given size fit? The same table shows all places at once.' },
      { title: 'Looking at pictures', detail: 'Programs that search for solid areas in a black and white picture work with such tables.' }
    ]
  },
  story: {
    title: 'The weakest neighbour decides',
    text: 'Look at squares whose bottom right corner is a certain cell. If a square of size $3$ ends here, then squares of size $2$ must end at the cell above, at the cell on the left and at the cell diagonally between them. So the smallest of these three numbers limits you, and you get one more than that. And if the largest square here has size $3$, then squares of size $1, 2$ and $3$ all end here. So this number is also a count.'
  },
  guessFirst: {
    question: 'The largest square of $1$s that ends in a certain cell has size $4$. How many squares of $1$s end in this cell, of any size?',
    choices: ['$1$', '$16$', '$4$'],
    correctIndex: 2,
    explanation: 'The squares of size $1, 2, 3$ and $4$ with this cell as their bottom right corner all lie inside the large one.'
  },
  onlyOneNote: 'You could also test each square cell by cell. That reads the same cells over and over. With $300$ rows and columns it takes far too long.',
  approaches: [
    {
      id: 'corner-table',
      name: 'The largest square that ends in each cell',
      wasteful: null,
      idea: '`size[r][c]` is the side of the largest square of $1$s with its bottom right corner in this cell. It is one more than the smallest of the three neighbours above, on the left and diagonally above. The sum of all these numbers is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure countSquares(grid):',
        '  rows = length of grid',
        '  cols = length of grid[0]',
        '  size = array of size rows filled with array of size cols filled with 0',
        '  count = 0',
        '  for r from 0 to rows - 1:',
        '    for c from 0 to cols - 1:',
        '      if grid[r][c] == 1:',
        '        size[r][c] = 1',
        '        if r > 0 and c > 0:',
        '          low = min(size[r - 1][c], size[r][c - 1])',
        '          size[r][c] = min(low, size[r - 1][c - 1]) + 1',
        '        count = count + size[r][c]',
        '  return count'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int countSquares(vector<vector<int>> grid) {',
        '    int rows = static_cast<int>(grid.size());',
        '    int cols = static_cast<int>(grid[0].size());',
        '    vector<vector<int>> size(rows, vector<int>(cols, 0));',
        '    int count = 0;',
        '    for (int r = 0; r < rows; ++r) {',
        '        for (int c = 0; c < cols; ++c) {',
        '            if (grid[r][c] == 1) {',
        '                size[r][c] = 1;',
        '                if (r > 0 && c > 0) {',
        '                    int low = min(size[r - 1][c], size[r][c - 1]);',
        '                    size[r][c] = min(low, size[r - 1][c - 1]) + 1;',
        '                }',
        '                count += size[r][c];',
        '            }',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you make sure that every square is counted exactly once?',
          answer: 'Count each one at its bottom right corner. Every square has exactly one.',
          choices: [
            { text: 'Count it at its bottom right corner', why: 'So the total is the sum over all cells.', right: true },
            { text: 'Count it at each of its cells', why: 'A square of size $2$ would count four times.' },
            { text: 'Count only the largest squares', why: 'All sizes count.' }
          ],
          code: ['for each cell: how many squares have their bottom right corner here?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do at each cell?',
          answer: 'Find the size of the largest square that ends there, and add it to the count.',
          choices: [
            { text: 'Find the largest square that ends here, and add its size', why: 'A size of $3$ stands for three squares.', right: true },
            { text: 'Try all sizes from this cell on', why: 'It is right, but reads the same cells many times.' },
            { text: 'Add the $1$ or $0$ of the cell', why: 'That counts only squares of size $1$.' }
          ],
          code: ['for each cell, row by row:', '  find the largest square that ends here', '  add its size to the count'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The cell holds $1$. The three neighbours have the sizes $3$, $2$ and $2$. Which size does this cell get?',
          answer: '$3$: one more than the smallest of them.',
          choices: [
            { text: '$3$', why: '$\\min(3, 2, 2) + 1$.', right: true },
            { text: '$4$', why: 'For size $4$ all three neighbours would need size $3$.' },
            { text: '$2$', why: 'The new cell completes a square that is one larger.' }
          ],
          code: ['for each cell, row by row:', '  low = the smallest size of the three neighbours above, left and between', '  size[r][c] = low + 1', '  count = count + size[r][c]'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is the third neighbour, diagonally above, needed too?',
          answer: 'The squares of the other two do not cover the far corner.',
          choices: [
            { text: 'The top left corner of the new square is covered only by it', why: 'The one above and the one on the left leave this cell out.', right: true },
            { text: 'It is not needed, it is only a check', why: 'If only the corner is $0$, the other two can be large and the square is still broken.' },
            { text: 'It is the largest of the three', why: 'It can also be the smallest.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'size = array of size rows filled with array of size cols filled with 0', 'count = 0', 'for each cell, row by row:', '  low = min(size[r - 1][c], size[r][c - 1])', '  size[r][c] = min(low, size[r - 1][c - 1]) + 1', '  count = count + size[r][c]', 'return count'],
          added: [0, 1, 2, 3, 5, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The cell holds $0$. What do you do?',
          answer: 'Nothing. Its size stays $0$, since no square of $1$s can end there.',
          choices: [
            { text: 'Leave its size at $0$', why: 'Its neighbours below and to the right will then see the $0$.', right: true },
            { text: 'Give it one more than the smallest neighbour', why: 'That would count squares with a $0$ in the corner.' },
            { text: 'Stop the row', why: 'Further right there can be $1$s again.' }
          ],
          code: ['rows = length of grid', 'cols = length of grid[0]', 'size = array of size rows filled with array of size cols filled with 0', 'count = 0', 'for each cell, row by row:', '  if grid[r][c] == 1:', '    low = min(size[r - 1][c], size[r][c - 1])', '    size[r][c] = min(low, size[r - 1][c - 1]) + 1', '    count = count + size[r][c]', 'return count'],
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A $1$ stands in the first row. Which size does it get?',
          answer: '$1$. Above it is nothing, so a larger square cannot end there.',
          choices: [
            { text: '$1$', why: 'The same is true for the first column.', right: true },
            { text: 'One more than the cell on the left', why: 'That would be a wide rectangle and not a square.' },
            { text: '$0$', why: 'The cell itself is a square of size $1$.' }
          ],
          code: ['procedure countSquares(grid):', '  rows = length of grid', '  cols = length of grid[0]', '  size = array of size rows filled with array of size cols filled with 0', '  count = 0', '  for r from 0 to rows - 1:', '    for c from 0 to cols - 1:', '      if grid[r][c] == 1:', '        size[r][c] = 1', '        if r > 0 and c > 0:', '          low = min(size[r - 1][c], size[r][c - 1])', '          size[r][c] = min(low, size[r - 1][c - 1]) + 1', '        count = count + size[r][c]', '  return count'],
          added: [5, 6, 8, 9]
        }
      ],
      generateSteps({ grid }) {
        const rows = grid.length;
        const cols = grid[0].length;
        const size = grid.map((row) => row.map(() => 0));
        const known = grid.map((row) => row.map(() => false));
        const steps = [];
        let count = 0;
        let asks = 0;
        const push = (o, active = [], done = []) => steps.push({
          items: [],
          grid: asTiles({ rows: grid.map((row, r) => [...row, ' ', ...size[r].map((v, c) => (known[r][c] ? v : '·'))]), active: active.map(([r, c]) => [r, c + cols + 1]), done: done.map(([r, c]) => [r, c + cols + 1]) }),
          ...o
        });
        push({ say: 'On the left the grid, on the right the sizes, still empty.', vars: { count }, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 8] });
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          known[r][c] = true;
          if (!grid[r][c]) {
            push({ say: 'Here is a 0. No square ends in this cell.', vars: { r, c, count }, pseudoLine: 7, cppLine: 11 }, [[r, c]]);
            continue;
          }
          const inside = r > 0 && c > 0;
          const near = inside ? [size[r - 1][c], size[r][c - 1], size[r - 1][c - 1]] : [];
          const s = inside ? Math.min(...near) + 1 : 1;
          const from = inside ? [[r - 1, c], [r, c - 1], [r - 1, c - 1]] : [];
          if (inside && asks < 3 && new Set(near).size > 1) {
            asks++;
            known[r][c] = false;
            push({
              say: `This cell holds a 1. Its neighbours have the sizes ${near.join(', ')}.`,
              ask: { q: `The sizes above, on the left and diagonally above are ${near.join(', ')}. What is the size here?`, choices: [
                { text: `${s}`, why: `The smallest is ${s - 1}, and one comes on top.`, right: true },
                ...others(s, [[Math.max(...near) + 1, 'The weakest neighbour decides, not the strongest.'], [s - 1, 'The cell itself makes the square one larger.'], [s + 1, 'One more than the smallest, not two.']])
              ] },
              vars: { r, c, count }, pseudoLine: [7, 8, 9], cppLine: [11, 12, 13]
            }, [[r, c]], from);
            known[r][c] = true;
          }
          size[r][c] = s;
          count += s;
          push({ say: inside ? `The smallest neighbour has ${s - 1}, so the size is ${s}. Add ${s}.` : 'On the edge a 1 has the size 1. Add 1.', vars: { r, c, count }, pseudoLine: inside ? [9, 10, 11, 12] : [7, 8, 9, 12], cppLine: inside ? [13, 14, 15, 17] : [11, 12, 13, 17] }, [[r, c]], from);
        }
        push({ say: `The sizes add up to ${count}. That is the number of squares.`, vars: { count }, pseudoLine: 13, cppLine: 21, result: count });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the largest of the three neighbours.',
    'Leaving out the diagonal neighbour.',
    'Counting each cell once and not with its size.'
  ],
  quiz: [
    {
      q: 'A grid with $3$ rows and $3$ columns holds only $1$s. How many squares are there?',
      choices: [
        { text: '$14$', why: '9 of size 1, 4 of size 2 and 1 of size 3.', right: true },
        { text: '$9$', why: 'Those are only the single cells.' },
        { text: '$10$', why: 'The four squares of size 2 are missing.' }
      ]
    },
    {
      q: 'You want the area of the largest square of $1$s. What do you do with the same table?',
      choices: [
        { text: 'Take the largest size and multiply it by itself', why: 'The size is the side of the square.', right: true },
        { text: 'Take the sum of all sizes', why: 'That is the number of squares.' },
        { text: 'Take the largest size', why: 'That is the side, not the area.' }
      ]
    },
    {
      q: 'All three neighbours have the size $2$, but the cell itself is $0$. What is its size?',
      choices: [
        { text: '$0$', why: 'A square of 1s cannot end in a 0.', right: true },
        { text: '$3$', why: 'That would be right if the cell held a 1.' },
        { text: '$2$', why: 'The sizes of the neighbours belong to other squares.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Each cell of the grid with $m$ rows and $n$ columns looks at three neighbours.',
    space: '$O(m \\cdot n)$',
    spaceExplain: 'The table has one size for each cell.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-square-submatrices-with-all-one',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/count-square-submatrices-with-all-ones'
  }
};
