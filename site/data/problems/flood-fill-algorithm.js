const board = (g, extra) => ({ rows: g.map((row, r) => row.map((val, c) => ({ id: `${r}:${c}`, val }))), ...extra });

export default {
  slug: 'flood-fill-algorithm',
  topic: 'graphs',
  title: 'Flood fill algorithm',
  summary: 'A picture is a grid of colour numbers. Start at the cell in row `sr`, column `sc`, and give the new `color` to that cell and to every cell of the same old colour that is joined to it up, down, left or right. Return the picture.',
  defaultInput: { image: [[1, 1, 0, 2], [1, 0, 1, 1], [1, 1, 1, 0]], sr: 1, sc: 0, color: 7 },
  extraInputs: [{ image: [[3]], sr: 0, sc: 0, color: 3 }, { image: [[0, 0], [0, 0]], sr: 0, sc: 0, color: 0 }, { image: [[1, 0, 1]], sr: 0, sc: 2, color: 5 }],
  makeInput() {
    const image = Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => (Math.random() < 0.62 ? 1 : 0)));
    return { image, sr: Math.floor(Math.random() * 3), sc: Math.floor(Math.random() * 4), color: 7 };
  },
  expected({ image, sr, sc, color }) {
    const old = image[sr][sc];
    const area = image.map((row) => row.map(() => false));
    area[sr][sc] = true;
    for (let more = true; more; ) {
      more = false;
      image.forEach((row, r) => row.forEach((v, c) => {
        if (area[r][c] || v !== old) return;
        if (area[r - 1]?.[c] || area[r + 1]?.[c] || area[r][c - 1] || area[r][c + 1]) area[r][c] = more = true;
      }));
    }
    return image.map((row, r) => row.map((v, c) => (area[r][c] ? color : v)));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> g, int sr, int sc, int color) {',
    '    int n = g.size(), m = g[0].size(), old = g[sr][sc];',
    '    vector<vector<int>> in(n, vector<int>(m, 0));',
    '    in[sr][sc] = 1;',
    '    for (int k = 0; k < n * m; ++k) for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) {',
    '      if (g[r][c] != old) continue;',
    '      if ((r > 0 && in[r - 1][c]) || (r + 1 < n && in[r + 1][c]) || (c > 0 && in[r][c - 1]) || (c + 1 < m && in[r][c + 1])) in[r][c] = 1;',
    '    }',
    '    for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) if (in[r][c]) g[r][c] = color;',
    '    return g;',
    '  };',
    '  if (floodFill({{1, 1, 1}, {1, 1, 0}, {1, 0, 1}}, 1, 1, 2) != vector<vector<int>>{{2, 2, 2}, {2, 2, 0}, {2, 0, 1}}) return 1;',
    '  if (floodFill({{0, 0, 0}, {0, 0, 0}}, 0, 0, 0) != vector<vector<int>>{{0, 0, 0}, {0, 0, 0}}) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 5, m = 1 + rand() % 5;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& row : g) for (int& x : row) x = rand() % 3;',
    '    int r = rand() % n, c = rand() % m, color = rand() % 4;',
    '    if (floodFill(g, r, c, color) != ref(g, r, c, color)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A grid is a graph in disguise: every cell is a node, and its neighbours are the cells beside it. Nobody has to write the edges down.',
    uses: [
      { title: 'The paint bucket', detail: 'Click on one spot in a drawing program and the whole area of that colour changes. This is the code behind it.' },
      { title: 'Opening empty ground', detail: 'In a game with hidden mines, one click on an empty square opens all the empty squares joined to it.' }
    ]
  },
  story: {
    title: 'The new colour is the mark',
    text: 'A walk through a graph must remember where it has been. Here that costs nothing: a painted cell no longer has the old colour, so the walk will not enter it again. This works only while the new colour differs from the old one, and that is the single trap in this task.'
  },
  guessFirst: {
    question: 'The old colour is $1$ and the new colour is also $1$. What would a careless flood fill do?',
    choices: ['It walks between neighbours for ever', 'It leaves the picture as it is and stops', 'It paints the whole picture'],
    correctIndex: 0,
    explanation: 'Painting a cell $1$ does not change it, so it still looks unpainted. Two neighbours then call each other again and again. Check for equal colours before you begin.'
  },
  onlyOneNote: 'You could also use a waiting line, as in breadth first. It paints the same cells in another order and takes the same time. The recursive walk is the shortest to write.',
  approaches: [
    {
      id: 'dfs',
      name: 'Paint, then ask the four neighbours',
      wasteful: null,
      idea: 'Paint the cell, then do the same for the cells above, right, below and left. Stop at the border of the picture and at any cell that does not have the old colour.',
      hasCallStack: true,
      pseudo: [
        'procedure fill(image, r, c, old, color):',
        '  if r < 0 or r >= length of image or c < 0 or c >= length of image[0]:',
        '    return',
        '  if image[r][c] != old:',
        '    return',
        '  image[r][c] = color',
        '  fill(image, r - 1, c, old, color)',
        '  fill(image, r, c + 1, old, color)',
        '  fill(image, r + 1, c, old, color)',
        '  fill(image, r, c - 1, old, color)',
        'procedure floodFill(image, sr, sc, color):',
        '  old = image[sr][sc]',
        '  if old != color:',
        '    fill(image, sr, sc, old, color)',
        '  return image'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void fill(vector<vector<int>>& image, int r, int c, int old, int color) {',
        '    int rows = static_cast<int>(image.size());',
        '    int cols = static_cast<int>(image[0].size());',
        '    if (r < 0 || r >= rows || c < 0 || c >= cols) {',
        '        return;',
        '    }',
        '    if (image[r][c] != old) {',
        '        return;',
        '    }',
        '    image[r][c] = color;',
        '    fill(image, r - 1, c, old, color);',
        '    fill(image, r, c + 1, old, color);',
        '    fill(image, r + 1, c, old, color);',
        '    fill(image, r, c - 1, old, color);',
        '}',
        '',
        'vector<vector<int>> floodFill(vector<vector<int>> image, int sr, int sc, int color) {',
        '    int old = image[sr][sc];',
        '    if (old != color) {',
        '        fill(image, sr, sc, old, color);',
        '    }',
        '    return image;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Water is poured onto one tile of a floor. It flows to a neighbouring tile if that tile is at the same height. How does the wet area grow?',
          answer: 'Each wet tile passes the water to its dry neighbours of the same height, and they do the same.',
          choices: [
            { text: 'Every wet tile passes it on to its neighbours', why: 'One small rule, used by every tile, wets the whole area.', right: true },
            { text: 'All tiles of that height get wet', why: 'Tiles of the same height that are cut off stay dry.' },
            { text: 'Only the tiles next to the first one get wet', why: 'They pass it on as well.' }
          ],
          code: ['paint this cell, then do the same for its neighbours of the old colour'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'You stand on cell $(r, c)$. Which cells do you call next?',
          answer: 'The four beside it: $(r - 1, c)$, $(r, c + 1)$, $(r + 1, c)$ and $(r, c - 1)$.',
          choices: [
            { text: 'The four cells that share a side with it', why: 'The task counts up, down, left and right.', right: true },
            { text: 'All eight cells around it', why: 'Corners do not count here.' },
            { text: 'Every cell of the picture', why: 'Far cells are reached through the neighbours.' }
          ],
          code: ['procedure fill(r, c):', '  paint (r, c)', '  fill the cell above, right, below and left'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Do you paint the cell before or after you call the neighbours?',
          answer: 'Before. Otherwise a neighbour would find the old colour here and call back.',
          choices: [
            { text: 'Before the calls', why: 'The paint is the mark that says "already visited".', right: true },
            { text: 'After the calls', why: 'Two neighbours would call each other without end.' },
            { text: 'It makes no difference', why: 'It decides whether the walk ends at all.' }
          ],
          code: ['procedure fill(image, r, c, color):', '  image[r][c] = color', '  fill(image, r - 1, c, color)', '  fill(image, r, c + 1, color)', '  fill(image, r + 1, c, color)', '  fill(image, r, c - 1, color)'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does every call get the old colour, and not read it from the starting cell?',
          answer: 'The starting cell has been painted by then, so its old colour is gone.',
          choices: [
            { text: 'The starting cell has already been painted', why: 'So keep its colour in `old` before the first stroke.', right: true },
            { text: 'Reading a cell is slow', why: 'It takes one step.' },
            { text: 'Each cell has its own old colour', why: 'All painted cells had the same old colour.' }
          ],
          code: ['procedure fill(image, r, c, old, color):', '  stop if (r, c) is not a cell of the old colour', '  image[r][c] = color', '  fill(image, r - 1, c, old, color)', '  fill(image, r, c + 1, old, color)', '  fill(image, r + 1, c, old, color)', '  fill(image, r, c - 1, old, color)'],
          added: [0, 1, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'A call may land outside the picture. Which test must come first?',
          answer: 'The border test. Only then is it safe to read `image[r][c]`.',
          choices: [
            { text: 'Is the cell inside the picture?', why: 'Reading a cell that does not exist is an error in C++.', right: true },
            { text: 'Does the cell have the old colour?', why: 'You would read outside the picture to find out.' },
            { text: 'Either one, the order is free', why: 'The colour can be read only for a cell that exists.' }
          ],
          code: ['procedure fill(image, r, c, old, color):', '  if r < 0 or r >= length of image or c < 0 or c >= length of image[0]:', '    return', '  if image[r][c] != old:', '    return', '  image[r][c] = color', '  fill(image, r - 1, c, old, color)', '  fill(image, r, c + 1, old, color)', '  fill(image, r + 1, c, old, color)', '  fill(image, r, c - 1, old, color)'],
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The new colour equals the old one. What should the code do?',
          answer: 'Nothing. The picture is already right, and walking would never end, because painting leaves no mark.',
          choices: [
            { text: 'Return the picture as it is', why: 'There is nothing to change.', right: true },
            { text: 'Walk as usual', why: 'Painted cells would look unpainted, and the calls would never stop.' },
            { text: 'Pick another colour', why: 'The task says which colour to use.' }
          ],
          code: ['procedure fill(image, r, c, old, color):', '  if r < 0 or r >= length of image or c < 0 or c >= length of image[0]:', '    return', '  if image[r][c] != old:', '    return', '  image[r][c] = color', '  fill(image, r - 1, c, old, color)', '  fill(image, r, c + 1, old, color)', '  fill(image, r + 1, c, old, color)', '  fill(image, r, c - 1, old, color)', 'procedure floodFill(image, sr, sc, color):', '  old = image[sr][sc]', '  if old != color:', '    fill(image, sr, sc, old, color)', '  return image'],
          added: [10, 11, 12, 13, 14]
        }
      ],
      generateSteps({ image, sr, sc, color }) {
        const g = image.map((row) => [...row]);
        const old = g[sr][sc];
        const stack = [];
        const painted = [];
        const steps = [];
        let asks = 0;
        const push = (o, active = []) => steps.push({ items: [], grid: board(g, { active, done: painted.map((p) => [...p]) }), callStack: [...stack], ...o });
        push({ say: `Start at row ${sr}, column ${sc}. Its colour is ${old}, and the new colour is ${color}.`, vars: { old, color }, pseudoLine: [10, 11, 12], cppLine: [19, 20, 21] }, [[sr, sc]]);
        const ways = [['above', -1, 0, 6, 13], ['on the right', 0, 1, 7, 14], ['below', 1, 0, 8, 15], ['on the left', 0, -1, 9, 16]];
        const fill = (r, c) => {
          stack.push(`fill(${r}, ${c})`);
          g[r][c] = color;
          painted.push([r, c]);
          push({ say: `Row ${r}, column ${c} has the old colour. Paint it ${color}.`, vars: { r, c }, pseudoLine: [3, 5], cppLine: [9, 12] }, [[r, c]]);
          for (const [name, dr, dc, pl, cl] of ways) {
            const [y, x] = [r + dr, c + dc];
            const inside = y >= 0 && y < g.length && x >= 0 && x < g[0].length;
            const go = inside && g[y][x] === old;
            if (asks < 3 && (go || inside)) {
              asks++;
              push({
                say: `From row ${r}, column ${c}, look at the cell ${name}.`,
                ask: { q: `The old colour is ${old}. The cell ${name} holds ${g[y][x]}. What happens there?`, choices: [
                  { text: 'It is painted', why: go ? 'It still has the old colour and shares a side with this cell.' : g[y][x] === color ? 'It has been painted already.' : `${g[y][x]} is not the old colour.`, right: go },
                  { text: 'The call returns at once', why: go ? 'It has the old colour, so it belongs to the area.' : 'It does not have the old colour, so there is nothing to do.', right: !go },
                  { text: 'It takes the old colour', why: 'Cells only ever change from the old colour to the new one.' }
                ] },
                vars: { r: y, c: x }, pseudoLine: pl, cppLine: cl
              }, [[y, x]]);
            }
            if (go) {
              fill(y, x);
            }
          }
          stack.pop();
          push({ say: `All four neighbours of row ${r}, column ${c} are done.${stack.length ? ' Go back.' : ''}`, vars: { r, c }, pseudoLine: 9, cppLine: [16, 17] });
        };
        if (old !== color) fill(sr, sc);
        push({ say: old === color ? 'Both colours are the same, so the picture stays as it is.' : `${painted.length} cell${painted.length === 1 ? ' has' : 's have'} the new colour. Cells that are cut off keep theirs.`, vars: { old, color }, pseudoLine: 14, cppLine: 24, result: g.map((row) => [...row]) });
        return steps;
      }
    }
  ],
  slips: [
    'No check for equal colours. The calls then never end.',
    'Reading `image[r][c]` before checking that the cell exists.',
    'Painting every cell of the old colour, also those that are not joined to the start.'
  ],
  quiz: [
    {
      q: 'The picture is one row: [1, 1, 0, 1]. You fill from the first cell with colour 5. What is the result?',
      choices: [
        { text: '[5, 5, 0, 1]', why: 'The 0 cuts the last cell off.', right: true },
        { text: '[5, 5, 0, 5]', why: 'The last 1 is not joined to the start.' },
        { text: '[5, 1, 0, 1]', why: 'The second cell is joined to the first and has the same colour.' }
      ]
    },
    {
      q: 'A picture has $100$ cells, all of the same colour. How many calls of `fill` are made?',
      choices: [
        { text: 'About $400$', why: 'Each of the 100 cells is painted once and makes 4 calls. Most of them return at once.', right: true },
        { text: 'About $100 \\times 100$', why: 'A cell is painted only once, so it makes its calls only once.' },
        { text: 'Exactly $100$', why: 'Calls that find the border or a painted cell count too.' }
      ]
    },
    {
      q: 'You may not change the picture, but want to know how large the area is. What do you need?',
      choices: [
        { text: 'A separate grid of marks', why: 'Without paint, something else must say which cells have been visited.', right: true },
        { text: 'Nothing more', why: 'Without a mark the walk would go round for ever.' },
        { text: 'A sorted list of the colours', why: 'Order says nothing about which cells are joined.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'In a picture with $n$ rows and $m$ columns, each cell is painted at most once and makes four calls.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'If the area winds through the whole picture, that many calls can be open at once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/flood-fill-algorithm',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/flood-fill-algorithm'
  }
};
