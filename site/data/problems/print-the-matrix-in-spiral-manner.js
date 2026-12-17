import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'print-the-matrix-in-spiral-manner',
  topic: 'arrays',
  title: 'Print the matrix in spiral manner',
  summary: 'Read every cell of a grid (a matrix with $m$ rows and $n$ columns) in a clockwise spiral, from the outside to the middle.',
  defaultInput: [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12]
  ],
  makeInput() {
    const rows = 2 + Math.floor(Math.random() * 3);
    const cols = 2 + Math.floor(Math.random() * 3);
    const mat = [];
    let v = 1;
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) row.push(v++);
      mat.push(row);
    }
    return mat;
  },
  expected(matrix) {
    if (!matrix.length || !matrix[0].length) return [];
    const out = [];
    let top = 0;
    let bottom = matrix.length - 1;
    let left = 0;
    let right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
      for (let c = left; c <= right; c++) out.push(matrix[top][c]);
      top++;
      for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
      right--;
      if (top <= bottom) {
        for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
        bottom--;
      }
      if (left <= right) {
        for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
        left++;
      }
    }
    return out;
  },
  art: {
    // Shows: a 4x3 grid with a clockwise spiral path peeling inward from outer cells to center
    why:
      box(46, 18, 128, 86, 'sand', 8) +
      L('M62 34H158V88H62V52H140V70H80') +
      travel('M62 34H158V88H62V52H140V70H80', 'sage', '3.8s') +
      dot(62, 34, 'blue', 4) +
      dot(80, 70, 'clay', 4) +
      label(110, 120, 'peel outer walls inward'),
    // Shows: four shrinking walls (top, right, bottom, left) squeezing a smaller inner rectangle
    story:
      box(34, 18, 152, 84, 'blue', 6) +
      box(62, 38, 96, 44, 'sage', 6) +
      L('M110 10V32M110 108V86M22 60H54M198 60H166', 'stroke-dasharray="3 3"') +
      dot(110, 32, 'clay', 3.5) +
      dot(110, 86, 'clay', 3.5) +
      dot(54, 60, 'clay', 3.5) +
      dot(166, 60, 'clay', 3.5) +
      label(110, 64, 'unvisited box') +
      label(110, 120, '4 walls shrink inward'),
    // Shows: a thin 1x4 strip left in the middle, asking what happens if you walk right then left without checking top <= bottom
    guess:
      box(32, 42, 36, 30, 'sage') +
      box(72, 42, 36, 30, 'sage') +
      box(112, 42, 36, 30, 'sage') +
      box(152, 42, 36, 30, 'sage') +
      L('M44 34H176') +
      L('M176 80H44', 'stroke-dasharray="3 3"') +
      travel('M44 34H176', 'blue', '2.8s') +
      label(110, 24, 'top == bottom') +
      label(110, 108, 'what if you skip the guard?')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& m) {',
    '    if (m.empty() || m[0].empty()) return vector<int>{};',
    '    vector<int> out;',
    '    int t = 0, b = static_cast<int>(m.size()) - 1;',
    '    int l = 0, r = static_cast<int>(m[0].size()) - 1;',
    '    while (t <= b && l <= r) {',
    '      for (int c = l; c <= r; ++c) out.push_back(m[t][c]);',
    '      ++t;',
    '      for (int row = t; row <= b; ++row) out.push_back(m[row][r]);',
    '      --r;',
    '      if (t <= b) { for (int c = r; c >= l; --c) out.push_back(m[b][c]); --b; }',
    '      if (l <= r) { for (int row = b; row >= t; --row) out.push_back(m[row][l]); ++l; }',
    '    }',
    '    return out;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {',
    '    {{1}},',
    '    {{1, 2, 3, 4}},',
    '    {{1}, {2}, {3}},',
    '    {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}},',
    '    {{1, 2}, {3, 4}}',
    '  };',
    '  for (const auto& m : fixed) {',
    '    if (spiralOrder(m) != ref(m)) return 1;',
    '  }',
    '  for (int t = 0; t < 150; ++t) {',
    '    int R = 1 + rand() % 8, C = 1 + rand() % 8;',
    '    vector<vector<int>> m(R, vector<int>(C));',
    '    int v = 1;',
    '    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) m[r][c] = v++;',
    '    if (spiralOrder(m) != ref(m)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Four numbers that mark the edges of what is left are enough to walk a whole spiral.',
    uses: [
      { title: 'Working ring by ring', detail: 'Some picture and grid tasks handle the outer ring first, then the next ring inside it.' },
      { title: 'Shrinking edges', detail: 'Keeping a `top`, `bottom`, `left` and `right` edge and moving them inward is a useful habit for many grid problems.' }
    ]
  },
  story: {
    title: 'Four walls closing in',
    text: 'At first a spiral feels like guiding a small robot that must remember every cell it has visited. But the cells not yet read always form a neat rectangle. So four numbers (`top`, `bottom`, `left`, `right`) can replace a whole map of visited cells.'
  },
  guessFirst: {
    question: 'You read the grid [[1,2,3,4], [5,6,7,8], [9,10,11,12]] in a spiral. After the outer ring, only $6$ and $7$ are left. Your code forgets to check that a bottom row still exists. How does the output end?',
    choices: [
      '$\\dots 6, 7, 6$',
      '$\\dots 6, 7$',
      '$\\dots 6, 7, 7, 6$'
    ],
    correctIndex: 0,
    explanation: 'Reading the top of the small box takes $6$ and $7$, so no row is left. Without the check the code walks "the bottom row" anyway. The right wall has already moved in, so it reads $6$ once more.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'visited-walk',
      name: 'Turn on wall or visited',
      wasteful: null,
      idea: 'Walk one cell at a time: right, down, left, up. Keep a `visited` grid, and turn clockwise whenever the next cell is off the grid or already visited.',
      hasCallStack: false,
      pseudo: [
        'dr = [0, 1, 0, -1], dc = [1, 0, -1, 0]',
        'visited = m x n grid of false',
        'r = 0, c = 0, dir = 0, ans = []',
        'repeat m * n times:',
        '  append matrix[r][c] to ans',
        '  visited[r][c] = true',
        '  nr = r + dr[dir], nc = c + dc[dir]',
        '  if nr, nc is out of bounds or visited[nr][nc]:',
        '    dir = (dir + 1) mod 4',
        '    nr = r + dr[dir], nc = c + dc[dir]',
        '  r = nr, c = nc',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> spiralOrder(const vector<vector<int>>& matrix) {',
        '    if (matrix.empty() || matrix[0].empty()) return {};',
        '    int m = static_cast<int>(matrix.size());',
        '    int n = static_cast<int>(matrix[0].size());',
        '    int dr[4] = {0, 1, 0, -1};',
        '    int dc[4] = {1, 0, -1, 0};',
        '    vector<vector<bool>> visited(m, vector<bool>(n, false));',
        '    vector<int> ans;',
        '    int r = 0, c = 0, dir = 0;',
        '    for (int step = 0; step < m * n; ++step) {',
        '        ans.push_back(matrix[r][c]);',
        '        visited[r][c] = true;',
        '        int nr = r + dr[dir];',
        '        int nc = c + dc[dir];',
        '        if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {',
        '            dir = (dir + 1) % 4;',
        '            nr = r + dr[dir];',
        '            nc = c + dc[dir];',
        '        }',
        '        r = nr;',
        '        c = nc;',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk through a room of floor tiles and must cover all of them in a spiral. What one rule is enough?',
          answer: 'Go straight, and turn right when the next tile is a wall or already walked on.',
          choices: [
            { text: 'Turn clockwise after every step', why: 'You would circle four tiles.' },
            { text: 'Walk each row left to right', why: 'That is reading order, not a spiral.' },
            { text: 'Go straight until blocked, then turn clockwise', why: 'Walls and used tiles steer you inward.', right: true }
          ],
          code: [
            'walk forward cell by cell; turn clockwise when hitting a wall or visited cell'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The grid has `3` rows and `4` columns. How many times does the step repeat?',
          answer: '`12` times: once for every cell, or `m * n` in general.',
          choices: [
            { text: '$12$, once per cell', why: 'Every step records exactly one new cell.', right: true },
            { text: '$4$, once per side', why: 'Each side has several cells.' },
            { text: '$7$, rows plus columns', why: 'That is far fewer than the cells.' }
          ],
          code: [
            'repeat m * n times:',
            '  record matrix[r][c] and mark visited',
            '  step to the next cell (turning if blocked)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand at `(r, c)` with direction `dir`. How do you find the cell ahead?',
          answer: 'Add the direction steps: `nr = r + dr[dir]` and `nc = c + dc[dir]`.',
          choices: [
            { text: 'Add $1$ to both row and column', why: 'That moves diagonally.' },
            { text: 'Add the direction step to row and column', why: 'dr and dc say how each direction changes them.', right: true },
            { text: 'Add $1$ to the column each time', why: 'That only works while heading right.' }
          ],
          code: [
            'repeat m * n times:',
            '  append matrix[r][c] to ans',
            '  visited[r][c] = true',
            '  nr = r + dr[dir], nc = c + dc[dir]',
            '  turn if blocked, then move r = nr, c = nc'
          ],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must you keep between steps?',
          answer: 'The direction steps `dr` and `dc`, the `visited` grid, your position `r, c`, `dir` and `ans`.',
          choices: [
            { text: 'Position, direction and the visited cells', why: 'That is all you need to choose the next cell.', right: true },
            { text: 'Position only', why: 'You would not know which way you are heading.' },
            { text: 'The last value read', why: 'The value does not say where to go.' }
          ],
          code: [
            'dr = [0, 1, 0, -1], dc = [1, 0, -1, 0]',
            'visited = m x n grid of false',
            'r = 0, c = 0, dir = 0, ans = []',
            'repeat m * n times:',
            '  append matrix[r][c] to ans',
            '  visited[r][c] = true',
            '  nr = r + dr[dir], nc = c + dc[dir]',
            '  turn if blocked, then move r = nr, c = nc'
          ],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The cell ahead is already visited. What do you do?',
          answer: 'Set `dir = (dir + 1) mod 4` (the next of the four directions) and compute the cell ahead again.',
          choices: [
            { text: 'Turn around and go back', why: 'All the cells behind you are used.' },
            { text: 'Turn clockwise, then step', why: 'The new direction leads into unvisited cells.', right: true },
            { text: 'Skip over it and keep going', why: 'You would leave the spiral path.' }
          ],
          code: [
            'dr = [0, 1, 0, -1], dc = [1, 0, -1, 0]',
            'visited = m x n grid of false',
            'r = 0, c = 0, dir = 0, ans = []',
            'repeat m * n times:',
            '  append matrix[r][c] to ans',
            '  visited[r][c] = true',
            '  nr = r + dr[dir], nc = c + dc[dir]',
            '  if nr, nc is out of bounds or visited[nr][nc]:',
            '    dir = (dir + 1) mod 4',
            '    nr = r + dr[dir], nc = c + dc[dir]',
            '  r = nr, c = nc'
          ],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'On the very last cell every way is blocked. Why does nothing break?',
          answer: 'The loop has already recorded all `m * n` cells, so it ends before using that next cell.',
          choices: [
            { text: 'The visited grid wraps to the start', why: 'Nothing wraps around.' },
            { text: 'The code jumps back to cell $(0, 0)$', why: 'The code has no line that does that.' },
            { text: 'The loop stops after $m \\cdot n$ cells', why: 'The bad next cell is computed but never read.', right: true }
          ],
          code: [
            'dr = [0, 1, 0, -1], dc = [1, 0, -1, 0]',
            'visited = m x n grid of false',
            'r = 0, c = 0, dir = 0, ans = []',
            'repeat m * n times:',
            '  append matrix[r][c] to ans',
            '  visited[r][c] = true',
            '  nr = r + dr[dir], nc = c + dc[dir]',
            '  if nr, nc is out of bounds or visited[nr][nc]:',
            '    dir = (dir + 1) mod 4',
            '    nr = r + dr[dir], nc = c + dc[dir]',
            '  r = nr, c = nc',
            'return ans'
          ],
          added: [11]
        }
      ],
      generateSteps(matrix) {
        const m = matrix.length;
        const n = m > 0 ? matrix[0].length : 0;
        const gridRows = matrix.map((row, r) => row.map((val, c) => ({ id: `g-${r}-${c}`, val })));
        const dr = [0, 1, 0, -1];
        const dc = [1, 0, -1, 0];
        const names = ['right', 'down', 'left', 'up'];
        const visited = Array.from({ length: m }, () => new Array(n).fill(false));
        const done = [];
        const ans = [];
        const steps = [];
        const trays = (act) => [{ label: 'spiral', items: ans.map((it) => ({ ...it })), active: act ? [ans.length - 1] : [] }];
        const push = (active, o) => steps.push({ items: [], grid: { rows: gridRows, active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });

        push([], { trays: trays(), say: `Start at the top left, heading right, on a $${m} \\times ${n}$ grid.`, vars: { m, n, dir: 'right' }, pseudoLine: [0, 1, 2], cppLine: [7, 8, 9, 11] });

        let r = 0;
        let c = 0;
        let dir = 0;
        let turnsAsked = 0;

        for (let step = 0; step < m * n; step++) {
          const val = matrix[r][c];
          ans.push({ id: `s-${step}`, val });
          visited[r][c] = true;
          const last = step === m * n - 1;
          const old = dir;
          let nr = r + dr[dir];
          let nc = c + dc[dir];
          let turned = false;
          if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {
            dir = (dir + 1) % 4;
            nr = r + dr[dir];
            nc = c + dc[dir];
            turned = true;
          }
          const asked = !last && (step === 0 || (turned && turnsAsked < 2));
          if (asked && turned) turnsAsked++;
          const at = `Read ${val} at row ${r}, column ${c}.`;
          const o = {
            trays: trays(true),
            say: asked ? `${at} You are heading ${names[old]}.` : last ? `${at} That was the last cell.` : turned ? `${at} The way ahead is blocked, so turn and head ${names[dir]}.` : `${at} Step ${names[dir]}.`,
            vars: { r, c, dir: names[asked || last ? old : dir] },
            pseudoLine: asked ? [6, 7] : turned ? [4, 5, 8] : [4, 5, 6],
            cppLine: asked ? [15, 16, 17] : turned ? [13, 14, 18] : [13, 14, 15]
          };
          if (asked) {
            o.ask = {
              q: `You are at row ${r}, column ${c}, heading ${names[old]}. What is your next move?`,
              choices: [
                { text: `Turn clockwise and go ${names[(old + 1) % 4]}`, why: turned ? `The cell ahead (${names[old]}) is off the grid or already read.` : 'The cell straight ahead is still free.', right: turned },
                { text: `Keep going ${names[old]}`, why: turned ? 'The cell that way is off the grid or already read.' : 'The cell ahead is on the grid and not read yet.', right: !turned },
                { text: `Turn anticlockwise and go ${names[(old + 3) % 4]}`, why: 'The spiral is clockwise, so it never turns that way.' }
              ]
            };
          }
          push([[r, c]], o);
          done.push([r, c]);
          r = nr;
          c = nc;
        }

        const result = ans.map((it) => it.val);
        push([], { trays: trays(), say: `All ${m * n} cells are read: [${result.join(', ')}].`, vars: { total: m * n }, pseudoLine: 11, cppLine: 25, result });
        return steps;
      }
    },
    {
      id: 'four-boundaries',
      name: 'Shrinking four walls',
      wasteful: 'A map of visited cells takes memory as big as the grid, although the unread cells always form one shrinking rectangle.',
      idea: 'Keep four walls: `top`, `bottom`, `left`, `right`. Walk the top row, right column, bottom row and left column, moving each wall inward after its walk.',
      hasCallStack: false,
      pseudo: [
        'top = 0, bottom = m - 1',
        'left = 0, right = n - 1, ans = []',
        'while top <= bottom and left <= right:',
        '  for c from left to right: append matrix[top][c]',
        '  top = top + 1',
        '  for r from top to bottom: append matrix[r][right]',
        '  right = right - 1',
        '  if top <= bottom:',
        '    for c from right down to left: append matrix[bottom][c]',
        '    bottom = bottom - 1',
        '  if left <= right:',
        '    for r from bottom down to top: append matrix[r][left]',
        '    left = left + 1',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> spiralOrder(const vector<vector<int>>& matrix) {',
        '    if (matrix.empty() || matrix[0].empty()) return {};',
        '    int top = 0, bottom = static_cast<int>(matrix.size()) - 1;',
        '    int left = 0, right = static_cast<int>(matrix[0].size()) - 1;',
        '    vector<int> ans;',
        '    while (top <= bottom && left <= right) {',
        '        for (int c = left; c <= right; ++c) ans.push_back(matrix[top][c]);',
        '        ++top;',
        '        for (int r = top; r <= bottom; ++r) ans.push_back(matrix[r][right]);',
        '        --right;',
        '        if (top <= bottom) {',
        '            for (int c = right; c >= left; --c) ans.push_back(matrix[bottom][c]);',
        '            --bottom;',
        '        }',
        '        if (left <= right) {',
        '            for (int r = bottom; r >= top; --r) ans.push_back(matrix[r][left]);',
        '            ++left;',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You peel a rectangle of stickers, one edge strip at a time, clockwise. What do you need to know to find the next strip?',
          answer: 'Where the four edges of the remaining rectangle are.',
          choices: [
            { text: 'A list of every sticker already peeled', why: 'The edges already tell you what is gone.' },
            { text: 'The four edges of what is left', why: 'Each strip is one edge, and peeling it moves that edge in.', right: true },
            { text: 'The position of the first sticker', why: 'The starting point does not show how much is left.' }
          ],
          code: [
            'peel top row, right col, bottom row, left col; shrink walls until empty'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'When should you keep peeling?',
          answer: 'While `top <= bottom` and `left <= right`, so at least one cell is left.',
          choices: [
            { text: 'While the walls have not crossed', why: 'Crossed walls mean the rectangle is empty.', right: true },
            { text: 'While `top < bottom`', why: 'A single middle row would be skipped.' },
            { text: 'While either pair has not crossed', why: 'One crossed pair already means no cells are left.' }
          ],
          code: [
            'while top <= bottom and left <= right:',
            '  walk top row, right col, bottom row, left col',
            '  pull each finished wall inward by 1'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You just finished reading the top row. What must change?',
          answer: '`top` goes down by one, written `top++`. Then the right column is walked from `top` to `bottom`.',
          choices: [
            { text: 'Move `bottom` up by one', why: 'The bottom row has not been read.' },
            { text: 'Move `left` in by one', why: 'Only the top row was finished.' },
            { text: 'Move `top` down by one', why: 'That row is done and leaves the rectangle.', right: true }
          ],
          code: [
            'while top <= bottom and left <= right:',
            '  for c from left to right: append matrix[top][c]',
            '  top = top + 1',
            '  for r from top to bottom: append matrix[r][right]',
            '  right = right - 1',
            '  for c from right down to left: append matrix[bottom][c]',
            '  bottom = bottom - 1',
            '  for r from bottom down to top: append matrix[r][left]',
            '  left = left + 1'
          ],
          added: [1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are the four walls at the very start of an `m` by `n` grid?',
          answer: '`top = 0`, `bottom = m - 1`, `left = 0`, `right = n - 1`, with an empty `ans`.',
          choices: [
            { text: 'Rows $0$ and $m$, columns $0$ and $n$', why: 'Row m and column n are outside the grid.' },
            { text: 'Rows $0$ and $m - 1$, columns $0$ and $n - 1$', why: 'These are the outermost rows and columns.', right: true },
            { text: 'All four set to $0$', why: 'Only one cell would be inside.' }
          ],
          code: [
            'top = 0, bottom = m - 1',
            'left = 0, right = n - 1, ans = []',
            'while top <= bottom and left <= right:',
            '  for c from left to right: append matrix[top][c]',
            '  top = top + 1',
            '  for r from top to bottom: append matrix[r][right]',
            '  right = right - 1',
            '  for c from right down to left: append matrix[bottom][c]',
            '  bottom = bottom - 1',
            '  for r from bottom down to top: append matrix[r][left]',
            '  left = left + 1'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The top and right walks are done and a single row had been left. What must you check before walking the bottom?',
          answer: 'Check `top <= bottom`. Before the left column, check `left <= right`.',
          choices: [
            { text: 'Nothing, the `while` line checked it', why: 'That check happened before the walls moved.' },
            { text: 'Whether the grid is square', why: 'Shape alone does not say whether a row is left.' },
            { text: 'Whether a row is still left', why: 'The walls moved during this round and may have crossed.', right: true }
          ],
          code: [
            'top = 0, bottom = m - 1',
            'left = 0, right = n - 1, ans = []',
            'while top <= bottom and left <= right:',
            '  for c from left to right: append matrix[top][c]',
            '  top = top + 1',
            '  for r from top to bottom: append matrix[r][right]',
            '  right = right - 1',
            '  if top <= bottom:',
            '    for c from right down to left: append matrix[bottom][c]',
            '    bottom = bottom - 1',
            '  if left <= right:',
            '    for r from bottom down to top: append matrix[r][left]',
            '    left = left + 1'
          ],
          added: [7, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The grid is one row: `1 x 4`. Which of the four walks read anything?',
          answer: 'Only the top walk. After it `top` is past `bottom`, and the checks stop the rest.',
          choices: [
            { text: 'Only the top walk', why: 'It takes all four cells and leaves no row.', right: true },
            { text: 'Top and bottom walks', why: 'That would read the same row twice.' },
            { text: 'All four walks', why: 'There is only one row to read.' }
          ],
          code: [
            'top = 0, bottom = m - 1',
            'left = 0, right = n - 1, ans = []',
            'while top <= bottom and left <= right:',
            '  for c from left to right: append matrix[top][c]',
            '  top = top + 1',
            '  for r from top to bottom: append matrix[r][right]',
            '  right = right - 1',
            '  if top <= bottom:',
            '    for c from right down to left: append matrix[bottom][c]',
            '    bottom = bottom - 1',
            '  if left <= right:',
            '    for r from bottom down to top: append matrix[r][left]',
            '    left = left + 1',
            'return ans'
          ],
          added: [13]
        }
      ],
      generateSteps(matrix) {
        const m = matrix.length;
        const n = m > 0 ? matrix[0].length : 0;
        const gridRows = matrix.map((row, r) => row.map((val, c) => ({ id: `g-${r}-${c}`, val })));
        const done = [];
        const ans = [];
        const steps = [];
        const trays = (act) => [{ label: 'spiral', items: ans.map((it) => ({ ...it })), active: act ? [ans.length - 1] : [] }];
        const push = (active, o) => steps.push({ items: [], grid: { rows: gridRows, active, done: done.map((p) => [...p]) }, trays: trays(active.length > 0), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });

        let top = 0;
        let bottom = m - 1;
        let left = 0;
        let right = n - 1;
        const vars = () => ({ top, bottom, left, right });
        const read = (r, c, side, pseudoLine, cppLine) => {
          const val = matrix[r][c];
          ans.push({ id: `s-${ans.length}`, val });
          push([[r, c]], { say: `${side}: read ${val}.`, vars: vars(), pseudoLine, cppLine });
          done.push([r, c]);
        };
        let askedTrue = false;
        let askedFalse = false;
        const guard = (isBottom) => {
          const ok = isBottom ? top <= bottom : left <= right;
          if (ok ? askedTrue : askedFalse) return ok;
          if (ok) askedTrue = true;
          else askedFalse = true;
          const side = isBottom ? 'bottom row' : 'left column';
          push([], {
            say: `Next in the round is the ${side}. top = ${top}, bottom = ${bottom}, left = ${left}, right = ${right}.`,
            ask: {
              q: `What should happen with the ${side} now?`,
              choices: [
                { text: isBottom ? 'Walk it from left to right' : 'Walk it from top to bottom', why: 'A clockwise spiral goes the other way on this side.' },
                { text: 'Skip it, nothing is left there', why: ok ? 'The walls have not crossed, so cells remain.' : 'The walls have crossed.', right: !ok },
                { text: isBottom ? 'Walk it from right to left' : 'Walk it from bottom to top', why: ok ? 'The walls have not crossed, and this is the clockwise direction.' : 'The walls have crossed, so these cells were already read.', right: ok }
              ]
            },
            vars: vars(), pseudoLine: isBottom ? 7 : 10, cppLine: isBottom ? 15 : 19
          });
          return ok;
        };

        push([], { say: `Set the four walls: top = 0, bottom = ${bottom}, left = 0, right = ${right}.`, vars: vars(), pseudoLine: [0, 1], cppLine: [5, 6, 7] });

        let first = true;
        while (top <= bottom && left <= right) {
          for (let c = left; c <= right; c++) read(top, c, 'Top row, going right', 3, 9);
          if (first) {
            first = false;
            push([], {
              say: 'The top row is read.',
              ask: {
                q: 'The top row is done. Which wall moves, and which way?',
                choices: [
                  { text: 'bottom moves up by one', why: 'The bottom row has not been read.' },
                  { text: 'right moves left by one', why: 'The right column has not been read yet.' },
                  { text: 'top moves down by one', why: 'The finished row leaves the rectangle.', right: true }
                ]
              },
              vars: vars(), pseudoLine: 4, cppLine: 10
            });
          }
          top++;

          for (let r = top; r <= bottom; r++) read(r, right, 'Right column, going down', 5, 11);
          right--;

          if (guard(true)) {
            for (let c = right; c >= left; c--) read(bottom, c, 'Bottom row, going left', 8, 14);
            bottom--;
          }

          if (guard(false)) {
            for (let r = bottom; r >= top; r--) read(r, left, 'Left column, going up', 11, 18);
            left++;
          }
        }

        const result = ans.map((it) => it.val);
        push([], { say: `The walls have crossed. The spiral order is [${result.join(', ')}].`, vars: vars(), pseudoLine: 13, cppLine: 22, result });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving out `if (top <= bottom)` or `if (left <= right)` before the third or fourth walk, which reads some cells twice on some shapes.',
    'Forgetting `top++` or `right--` after a walk, which reads a corner twice.',
    'Using `top < bottom` in the `while` condition instead of `top <= bottom`, which skips the center of a $3 \\times 3$ grid.'
  ],
  quiz: [
    {
      q: 'What is the spiral order of [[1, 2], [3, 4]]?',
      choices: [
        { text: '$1, 2, 3, 4$', why: 'That reads row by row, not in a spiral.' },
        { text: '$1, 2, 4, 3$', why: 'Right along the top, down, then back left.', right: true },
        { text: '$1, 3, 4, 2$', why: 'That spiral runs anticlockwise.' }
      ]
    },
    {
      q: 'The grid has one column: [[1], [2], [3]]. What does the spiral give?',
      choices: [
        { text: '$1, 2, 3$, each read once', why: 'The top walk takes 1, the right walk takes 2 and 3, and no column is left.', right: true },
        { text: '$1, 2, 3, 2$', why: 'That happens only if the left-column check is left out.' },
        { text: 'Only $1$', why: 'The right-hand walk continues down the column.' }
      ]
    },
    {
      q: 'A $3 \\times 3$ grid holds $1$ to $9$ row by row. Which value is read last?',
      choices: [
        { text: '$9$', why: '9 is a corner, read during the outer ring.' },
        { text: '$4$', why: '4 ends the outer ring, and the center is still left.' },
        { text: '$5$', why: 'The spiral ends in the center.', right: true }
      ]
    }
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Each of the $m \\cdot n$ cells ($m$ rows times $n$ columns) is read once.',
    space: '$O(1)$ extra',
    spaceExplain: 'Four walls need only four numbers, besides the answer list. The robot way needs a visited map of $O(m \\cdot n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-the-matrix-in-spiral-manner',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/spiral-traversal-of-a-matrix'
  }
};
