import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'print-the-matrix-in-spiral-manner',
  topic: 'arrays',
  title: 'Print the matrix in spiral manner',
  summary: 'Read every cell of an $m \\times n$ matrix in clockwise spiral order, peeling inward layer by layer from the outer border.',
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
    hook: 'Tracking four shrinking boundaries turns a winding 2D path into four simple straight loops with zero extra grid memory.',
    uses: [
      {
        title: 'Image and raster scanning',
        detail: 'Graphics tools and laser cutters sometimes process a rectangular frame from the perimeter inward layer by layer.'
      },
      {
        title: 'Boundary-shrinking invariants',
        detail: 'Maintaining a shrinking `[top..bottom] x [left..right]` box is a core technique for in-place matrix rotations and layered DP.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'At first glance, walking a spiral feels like steering a tiny robot that must remember every cell it has stepped on and turn right whenever it bumps into a wall or its own trail. The four-wall insight notices that the unvisited region is always a clean rectangle — so four integers (`top`, `bottom`, `left`, `right`) replace the entire `visited` grid.'
  },
  guessFirst: {
    question: 'On a rectangular $3 \\times 4$ matrix, after peeling the outer ring you are left with a single middle row (`top == bottom`). What happens if you forget the `if top <= bottom` guard before walking the bottom row right-to-left?',
    choices: [
      'The middle row gets read twice — once left-to-right and again right-to-left',
      'The loop stops early and misses the middle row',
      'Nothing goes wrong because `left <= right` is still true'
    ],
    correctIndex: 0,
    explanation: 'Walking the top row already read that single remaining row and incremented `top`, making `top > bottom`. Without checking `if top <= bottom`, the bottom-row loop would immediately walk back across those exact same cells in reverse.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'visited-walk',
      name: 'Turn on wall or visited',
      wasteful: null,
      idea: 'Walk one cell at a time using four clockwise directions (right, down, left, up) and a `visited` grid. Whenever the next cell is out of bounds or already visited, turn $90^\\circ$ clockwise.',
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
          question: 'If you walked through the matrix like a tiny robot, what single rule keeps you moving in a spiral?',
          answer: 'Step straight ahead; whenever the next cell is a wall or already visited, turn $90^\\circ$ clockwise.',
          code: [
            'walk forward cell by cell; turn clockwise when hitting a wall or visited cell'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (cell loop)',
          question: 'How many total steps does the robot take to visit every cell once?',
          answer: 'Exactly `m * n` steps — one per cell in the matrix.',
          code: [
            'repeat m * n times:',
            '  record matrix[r][c] and mark visited',
            '  step to the next cell (turning if blocked)'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do we compute the candidate next cell `(nr, nc)`?',
          answer: 'Add the current direction offsets: `nr = r + dr[dir]`, `nc = c + dc[dir]`.',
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
          question: 'What tables and state variables do we initialize before the loop?',
          answer: 'Direction arrays `dr = [0, 1, 0, -1]` and `dc = [1, 0, -1, 0]` (right, down, left, up), a `visited` grid, `r = 0, c = 0, dir = 0`, and `ans = []`.',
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
          label: '5. The decision (turning clockwise)',
          question: 'When is `(nr, nc)` blocked, and how do we rotate `dir` clockwise?',
          answer: 'It is blocked if `nr` or `nc` is out of bounds or `visited[nr][nc]` is true. Rotate with `dir = (dir + 1) mod 4` and recompute `(nr, nc)`.',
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
          label: '6. The edges (1x1 and empty)',
          question: 'Why does checking `m * n` steps handle $1 \\times 1$, single-row, and single-column matrices cleanly?',
          answer: 'On the very last cell, even though `(nr, nc)` is out of bounds or visited after turning, the loop terminates immediately afterward and returns `ans`.',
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
        const gridRows = matrix.map((row, r) =>
          row.map((val, c) => ({ id: `g-${r}-${c}`, val }))
        );
        const dr = [0, 1, 0, -1];
        const dc = [1, 0, -1, 0];
        const dirNames = ['right', 'down', 'left', 'up'];
        const visited = Array.from({ length: m }, () => new Array(n).fill(false));
        const done = [];
        const ans = [];
        const steps = [];

        const snapAns = () => ans.map((it) => ({ ...it }));
        const snapDone = () => done.map((p) => [...p]);

        steps.push({
          items: [],
          grid: { rows: gridRows, active: [], done: [] },
          trays: [{ label: 'spiral', items: [], active: [] }],
          say: `Start at (0, 0) heading right on a $${m} \\times ${n}$ matrix.`,
          vars: { m, n, dir: 'right' },
          pseudoLine: [0, 1, 2],
          cppLine: [7, 8, 9, 11],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        let r = 0;
        let c = 0;
        let dir = 0;

        for (let step = 0; step < m * n; step++) {
          const val = matrix[r][c];
          ans.push({ id: `s-${step}`, val });
          visited[r][c] = true;

          let nr = r + dr[dir];
          let nc = c + dc[dir];
          let turned = false;
          if (nr < 0 || nr >= m || nc < 0 || nc >= n || visited[nr][nc]) {
            dir = (dir + 1) % 4;
            nr = r + dr[dir];
            nc = c + dc[dir];
            turned = true;
          }

          steps.push({
            items: [],
            grid: { rows: gridRows, active: [[r, c]], done: snapDone() },
            trays: [{ label: 'spiral', items: snapAns(), active: [ans.length - 1] }],
            say: turned && step < m * n - 1
              ? `Visit (${r}, ${c}) = ${val}. Ahead is blocked, so turn ${dirNames[dir]}.`
              : `Visit (${r}, ${c}) = ${val} and step ${dirNames[dir]}.`,
            vars: { r, c, dir: dirNames[dir] },
            pseudoLine: turned ? [4, 5, 8] : [4, 5, 6],
            cppLine: turned ? [13, 14, 18] : [13, 14, 15],
            active: [],
            compare: [],
            swapping: [],
            sorted: [],
            special: {}
          });

          done.push([r, c]);
          r = nr;
          c = nc;
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: [],
          grid: { rows: gridRows, active: [], done: snapDone() },
          trays: [{ label: 'spiral', items: snapAns(), active: [] }],
          say: `All ${m * n} cells visited! Spiral order: [${result.join(', ')}].`,
          vars: { total: m * n },
          pseudoLine: 11,
          cppLine: 25,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result
        });

        return steps;
      }
    },
    {
      id: 'four-boundaries',
      name: 'Shrinking four walls',
      wasteful: 'Keeping an $m \\times n$ `visited` matrix uses $O(mn)$ extra memory, even though the unvisited cells always form one shrinking rectangle.',
      idea: 'Maintain four walls `top`, `bottom`, `left`, `right`. Repeatedly walk the top row, right column, bottom row (if `top <= bottom`), and left column (if `left <= right`), pulling each wall inward by $1$.',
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
          question: 'How can we trace a spiral without a `visited` grid?',
          answer: 'Peel off the four borders of the remaining rectangle (top, right, bottom, left) and shrink the rectangle inward after each border.',
          code: [
            'peel top row, right col, bottom row, left col; shrink walls until empty'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (layer loop)',
          question: 'When is there still at least one unvisited cell inside our four walls?',
          answer: 'Whenever `top <= bottom` and `left <= right`.',
          code: [
            'while top <= bottom and left <= right:',
            '  walk top row, right col, bottom row, left col',
            '  pull each finished wall inward by 1'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What exact range does each of the four straight walks cover?',
          answer: 'Top: `left..right` then `top++`; Right: `top..bottom` then `right--`; Bottom: `right..left` then `bottom--`; Left: `bottom..top` then `left++`.',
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
          question: 'Where do the four boundary walls start?',
          answer: '`top = 0`, `bottom = m - 1`, `left = 0`, `right = n - 1`, along with `ans = []`.',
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
          label: '5. The decision (single-row & single-col guards)',
          question: 'Why must we re-check `if top <= bottom` before the bottom walk and `if left <= right` before the left walk?',
          answer: 'Because `top` increased and `right` decreased mid-iteration — on a thin strip (1 row or 1 column left), those walls may have already crossed.',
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
          label: '6. The edges (1x1, 1xn, mx1)',
          question: 'Trace a $1 \\times 4$ matrix: which of the four walks run?',
          answer: 'Only the top-row walk runs (`top` becomes `1 > bottom = 0`), so the right loop runs 0 times, `if top <= bottom` is false, and the left loop runs 0 times. Return `ans`.',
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
        const gridRows = matrix.map((row, r) =>
          row.map((val, c) => ({ id: `g-${r}-${c}`, val }))
        );
        const done = [];
        const ans = [];
        const steps = [];

        const snapAns = () => ans.map((it) => ({ ...it }));
        const snapDone = () => done.map((p) => [...p]);

        let top = 0;
        let bottom = m - 1;
        let left = 0;
        let right = n - 1;

        steps.push({
          items: [],
          grid: { rows: gridRows, active: [], done: [] },
          trays: [{ label: 'spiral', items: [], active: [] }],
          say: `Set the four walls: top = 0, bottom = ${bottom}, left = 0, right = ${right}.`,
          vars: { top, bottom, left, right },
          pseudoLine: [0, 1],
          cppLine: [5, 6, 7],
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        while (top <= bottom && left <= right) {
          for (let c = left; c <= right; c++) {
            const val = matrix[top][c];
            ans.push({ id: `s-${ans.length}`, val });
            steps.push({
              items: [],
              grid: { rows: gridRows, active: [[top, c]], done: snapDone() },
              trays: [{ label: 'spiral', items: snapAns(), active: [ans.length - 1] }],
              say: `Top row (right): read matrix[${top}][${c}] = ${val}.`,
              vars: { top, bottom, left, right },
              pseudoLine: 3,
              cppLine: 9,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              special: {}
            });
            done.push([top, c]);
          }
          top++;

          for (let r = top; r <= bottom; r++) {
            const val = matrix[r][right];
            ans.push({ id: `s-${ans.length}`, val });
            steps.push({
              items: [],
              grid: { rows: gridRows, active: [[r, right]], done: snapDone() },
              trays: [{ label: 'spiral', items: snapAns(), active: [ans.length - 1] }],
              say: `Right column (down): read matrix[${r}][${right}] = ${val}.`,
              vars: { top, bottom, left, right },
              pseudoLine: 5,
              cppLine: 11,
              active: [],
              compare: [],
              swapping: [],
              sorted: [],
              special: {}
            });
            done.push([r, right]);
          }
          right--;

          if (top <= bottom) {
            for (let c = right; c >= left; c--) {
              const val = matrix[bottom][c];
              ans.push({ id: `s-${ans.length}`, val });
              steps.push({
                items: [],
                grid: { rows: gridRows, active: [[bottom, c]], done: snapDone() },
                trays: [{ label: 'spiral', items: snapAns(), active: [ans.length - 1] }],
                say: `Bottom row (left): read matrix[${bottom}][${c}] = ${val}.`,
                vars: { top, bottom, left, right },
                pseudoLine: 8,
                cppLine: 14,
                active: [],
                compare: [],
                swapping: [],
                sorted: [],
                special: {}
              });
              done.push([bottom, c]);
            }
            bottom--;
          }

          if (left <= right) {
            for (let r = bottom; r >= top; r--) {
              const val = matrix[r][left];
              ans.push({ id: `s-${ans.length}`, val });
              steps.push({
                items: [],
                grid: { rows: gridRows, active: [[r, left]], done: snapDone() },
                trays: [{ label: 'spiral', items: snapAns(), active: [ans.length - 1] }],
                say: `Left column (up): read matrix[${r}][${left}] = ${val}.`,
                vars: { top, bottom, left, right },
                pseudoLine: 11,
                cppLine: 18,
                active: [],
                compare: [],
                swapping: [],
                sorted: [],
                special: {}
              });
              done.push([r, left]);
            }
            left++;
          }
        }

        const result = ans.map((it) => it.val);
        steps.push({
          items: [],
          grid: { rows: gridRows, active: [], done: snapDone() },
          trays: [{ label: 'spiral', items: snapAns(), active: [] }],
          say: `Walls met! Complete spiral order: [${result.join(', ')}].`,
          vars: { top, bottom, left, right },
          pseudoLine: 13,
          cppLine: 22,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Omitting `if (top <= bottom)` before the bottom-row walk or `if (left <= right)` before the left-column walk, which duplicates cells on non-square matrices.',
    'Updating `top++` before reading the top row, or forgetting to decrement `right` after the right column, which reads corners twice.',
    'Checking `top < bottom` instead of `top <= bottom`, which skips the center cell of an odd-sized square matrix.'
  ],
  cost: {
    time: '$O(m \\cdot n)$',
    timeExplain: 'Each of the $m \\cdot n$ cells is appended to the output exactly once.',
    space: '$O(1)$ extra',
    spaceExplain: 'Shrinking four walls needs only `top`, `bottom`, `left`, and `right` besides the output array.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-the-matrix-in-spiral-manner',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/spiral-traversal-of-a-matrix'
  }
};
