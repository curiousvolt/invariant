// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure walk(maze, r, c, path, out):',
  '  if (r, c) is outside or maze[r][c] == 0:',
  '    return',
  '  if (r, c) is the last cell:',
  '    append path to out',
  '    return',
  '  maze[r][c] = 0',
  '  for each step in D, L, R, U:',
  '    walk(maze, cell after step, path + step, out)',
  '  maze[r][c] = 1',
  'out = empty list',
  'walk(maze, 0, 0, "", out)'
];

export default {
  slug: 'rat-in-a-maze',
  topic: 'recursion',
  title: 'Rat in a Maze',
  summary: 'A rat stands in the upper left cell of a square maze and wants to reach the lower right one. It may step down, left, right and up, only onto cells with a $1$, and onto each cell at most once. Write down all paths as texts of D, L, R and U.',
  defaultInput: { maze: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] },
  extraInputs: [{ maze: [[1]] }, { maze: [[1, 0], [0, 1]] }, { maze: [[1, 1], [1, 1]] }, { maze: [[0, 1], [1, 1]] }],
  makeInput() {
    const maze = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => (Math.random() < 0.75 ? 1 : 0)));
    maze[0][0] = 1;
    maze[2][2] = 1;
    return { maze };
  },
  expected({ maze }) {
    // grow all paths at once, step by step, and sort them at the end
    const n = maze.length;
    if (!maze[0][0]) return [];
    let paths = [{ text: '', cells: ['0,0'] }];
    const out = [];
    while (paths.length) {
      const next = [];
      for (const p of paths) {
        const [r, c] = p.cells.at(-1).split(',').map(Number);
        if (r === n - 1 && c === n - 1) { out.push(p.text); continue; }
        for (const [t, a, b] of [['D', r + 1, c], ['L', r, c - 1], ['R', r, c + 1], ['U', r - 1, c]]) {
          if (maze[a]?.[b] && !p.cells.includes(`${a},${b}`)) next.push({ text: p.text + t, cells: [...p.cells, `${a},${b}`] });
        }
      }
      paths = next;
    }
    return out.sort();
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  vector<vector<int>> open3(3, vector<int>(3, 1)), open4(4, vector<int>(4, 1));',
    '  if (allPaths(open3).size() != 12 || allPaths(open4).size() != 184) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 4;',
    '    vector<vector<int>> m(n, vector<int>(n));',
    '    for (auto& r : m) for (int& x : r) x = rand() % 4 > 0;',
    '    vector<string> got = allPaths(m);',
    '    if (!is_sorted(got.begin(), got.end()) || adjacent_find(got.begin(), got.end()) != got.end()) return 1;',
    '    for (const string& p : got) {',
    '      vector<vector<int>> left = m;',
    '      int r = 0, c = 0;',
    '      if (!left[0][0]) return 1;',
    '      left[0][0] = 0;',
    '      for (char x : p) {',
    "        r += (x == 'D') - (x == 'U'); c += (x == 'R') - (x == 'L');",
    '        if (r < 0 || c < 0 || r >= n || c >= n || !left[r][c]) return 1;',
    '        left[r][c] = 0;',
    '      }',
    '      if (r != n - 1 || c != n - 1) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'At each crossing, try one way to its end, come back and try the next. But do not run in circles.',
    uses: [
      { title: 'Robots', detail: 'A cleaning robot plans ways around chairs and walls.' },
      { title: 'Marks that are wiped off', detail: 'Mark a place while you use it and free it when you go back. Many puzzles are solved like that.' }
    ]
  },
  story: {
    title: 'Close the door behind you',
    text: 'When the rat enters a cell, it closes it, so that the present path cannot come back. Then it tries all four directions, each to the very end. When it leaves the cell to go back, it opens it again: another path may want to use it. If the rat always tries down, left, right, up in this order, the paths come out in alphabetical order.'
  },
  guessFirst: {
    question: 'All cells of a $2 \\times 2$ maze are open. How many paths are there?',
    choices: ['$1$', '$2$', '$4$'],
    correctIndex: 1,
    explanation: 'Down and right, or right and down.'
  },
  onlyOneNote: 'Asking for the shortest path would be a different question, answered best by searching in rings. For all paths, each one has to be walked.',
  approaches: [
    {
      id: 'walk-and-come-back',
      name: 'Walk, mark and come back',
      wasteful: null,
      idea: 'Close the cell, try all four steps, then open it again. Write down the path when the last cell is reached.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(vector<vector<int>>& maze, int r, int c, const string& path, vector<string>& out) {',
        '    int n = maze.size();',
        '    if (r < 0 || c < 0 || r == n || c == n || maze[r][c] == 0) {',
        '        return;',
        '    }',
        '    if (r == n - 1 && c == n - 1) {',
        '        out.push_back(path);',
        '        return;',
        '    }',
        '    maze[r][c] = 0;',
        '    walk(maze, r + 1, c, path + "D", out);',
        '    walk(maze, r, c - 1, path + "L", out);',
        '    walk(maze, r, c + 1, path + "R", out);',
        '    walk(maze, r - 1, c, path + "U", out);',
        '    maze[r][c] = 1;',
        '}',
        '',
        'vector<string> allPaths(vector<vector<int>> maze) {',
        '    vector<string> out;',
        '    walk(maze, 0, 0, "", out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand in a cell. How do you find all paths from here?',
          answer: 'Try each direction and find all paths from the next cell.',
          choices: [
            { text: 'Go one step in each direction, one after the other', why: 'Every path begins with one of these steps.', right: true },
            { text: 'Go straight towards the exit', why: 'That finds one path at most.' },
            { text: 'Go only down and right', why: 'Some paths must also go up or left.' }
          ],
          code: ['from each cell, try all four steps to the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same search from the neighbouring cell.',
          choices: [
            { text: 'The search from the next cell', why: 'So a call hands the rest to another call.', right: true },
            { text: 'The search from the first cell', why: 'It would start over for ever.' },
            { text: 'A look at every cell of the maze', why: 'Cells are visited along paths.' }
          ],
          code: ['walk(r, c, path):', '  for each step: walk(cell after step, path + step)'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What must happen before the four steps are tried?',
          answer: 'The cell is closed.',
          choices: [
            { text: 'Mark the cell as used', why: 'Otherwise the path could run in circles.', right: true },
            { text: 'Write the path down', why: 'It is not finished yet.' },
            { text: 'Mark the neighbours as used', why: 'Then you could not step onto them.' }
          ],
          code: ['walk(r, c, path):', '  close the cell', '  for each step: walk(cell after step, path + step)', '  open the cell again'],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call know?',
          answer: 'Its cell and the path that led there.',
          choices: [
            { text: '`r`, `c` and `path`', why: 'The used cells are marked in the maze itself.', right: true },
            { text: 'Only the length of the path', why: 'The steps themselves are asked.' },
            { text: 'All paths found so far', why: 'They are written down but not read.' }
          ],
          code: [plan[0], '  stop at walls and at the last cell', ...plan.slice(6)],
          added: [0, 1, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a call return at once?',
          answer: 'Outside the maze, on a wall or on a cell of the present path.',
          choices: [
            { text: 'When the cell is outside or holds $0$', why: 'Walls and used cells both hold $0$.', right: true },
            { text: 'When the cell is far from the exit', why: 'A path may lead away first.' },
            { text: 'When a neighbour holds $0$', why: 'Other neighbours may be open.' }
          ],
          code: plan,
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is the cell set back to $1$ at the end?',
          answer: 'Another path may go through it.',
          choices: [
            { text: 'So that later paths can use it', why: 'The mark is meant only for the present path.', right: true },
            { text: 'So that the maze has no walls', why: 'Only cells that were open are opened again.' },
            { text: 'It makes no difference', why: 'Then many paths would be missed.' }
          ],
          code: plan,
          added: [6, 9]
        }
      ],
      generateSteps({ maze: given }) {
        const maze = given.map((row) => [...row]);
        const n = maze.length;
        const steps = [];
        const out = [];
        const open = [];
        const way = [];
        let asks = 0;
        const grid = (active) => ({ rows: given.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val: val ? (way.some(([a, b]) => a === r && b === c) ? '•' : ' ') : '#' }))), active, done: way.map((p) => [...p]) });
        const push = (active, path, o) => steps.push({ items: [], grid: grid(active), trays: [{ label: 'found', items: out.map((val) => ({ id: val, val })), active: [] }], callStack: [...open], vars: { path: path || '(empty)' }, ...o });
        push([[0, 0]], '', { say: 'The rat stands in the upper left cell. Cells with # are walls.', pseudoLine: [10, 11], cppLine: [22, 23] });
        const names = { D: 'down', L: 'left', R: 'right', U: 'up' };
        const walk = (r, c, path) => {
          open.push(`walk(${r}, ${c})`);
          if (maze[r][c] === 0) {
            push([[r, c]], path, { say: 'The first cell is a wall. There is no path.', pseudoLine: [1, 2], cppLine: [6, 7] });
          } else if (r === n - 1 && c === n - 1) {
            out.push(path);
            push([[r, c]], path, { say: `The last cell is reached.${path ? ` Write down ${path}.` : ' The path has no steps.'}`, pseudoLine: [3, 4, 5], cppLine: [9, 10, 11] });
          } else {
            maze[r][c] = 0;
            way.push([r, c]);
            push([[r, c]], path, { say: `Enter row ${r}, column ${c} and close it for this path.`, pseudoLine: 6, cppLine: 13 });
            for (const [t, a, b, line] of [['D', r + 1, c, 14], ['L', r, c - 1, 15], ['R', r, c + 1, 16], ['U', r - 1, c, 17]]) {
              const inside = a >= 0 && b >= 0 && a < n && b < n;
              const free = inside && maze[a][b] === 1;
              const used = inside && !free && way.some(([x, y]) => x === a && y === b);
              if (asks < 4 && (asks < 2 || used)) {
                asks++;
                push(inside ? [[a, b]] : [[r, c]], path, { say: `Look ${names[t]} from row ${r}, column ${c}.`, pseudoLine: [7, 8], cppLine: line,
                  ask: ask(`Can the rat step ${names[t]}?`,
                    ['It can', free ? 'The cell is open and not yet on this path.' : 'This step is not possible.', free],
                    [inside ? 'It cannot, this cell is on its path already' : 'It cannot, the maze ends there', !inside ? 'The step would lead outside.' : used ? 'Each cell may be used once in a path.' : 'The cell has not been used by this path.', !inside || used],
                    ['It cannot, a wall is there', inside && !free && !used ? 'A cell with # is never entered.' : 'There is no wall in this place.', inside && !free && !used]) });
              }
              if (free) {
                push([[a, b]], path + t, { say: `Step ${names[t]}.`, pseudoLine: [7, 8], cppLine: line });
                walk(a, b, path + t);
              }
            }
            way.pop();
            maze[r][c] = 1;
            push([[r, c]], path, { say: `All four directions are done. Open row ${r}, column ${c} again and go back.`, pseudoLine: 9, cppLine: 18 });
          }
          open.pop();
        };
        walk(0, 0, '');
        push([], '', { say: out.length ? (out[0] ? `${out.length} ${out.length === 1 ? 'path was' : 'paths were'} found: ${out.join(', ')}.` : 'One path was found, and it has no steps.') : 'No path was found.', pseudoLine: 11, cppLine: 24, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Not opening the cell again. Later paths then find it closed.',
    'Not closing the cell at all. The rat then runs back and forth for ever.',
    'Forgetting that the first cell itself may be a wall.'
  ],
  quiz: [
    {
      q: 'Why do the paths come out in alphabetical order?',
      choices: [
        { text: 'The steps are tried in the order D, L, R, U', why: 'At every crossing, the smaller letter comes first.', right: true },
        { text: 'They are sorted at the end', why: 'The plan has no sorting.' },
        { text: 'Shorter paths are found first', why: 'A long path that begins with D comes before a short one with R.' }
      ]
    },
    {
      q: 'The maze has $n \\times n$ cells. How long can one path be at most?',
      choices: [
        { text: '$n^2 - 1$ steps', why: 'Each cell is used at most once.', right: true },
        { text: '$2n - 2$ steps', why: 'That is the shortest possible path.' },
        { text: 'There is no limit', why: 'Used cells are closed.' }
      ]
    },
    {
      q: 'What does a cell with $0$ mean during the search?',
      choices: [
        { text: 'A wall or a cell of the present path', why: 'Both must not be entered, so one mark is enough.', right: true },
        { text: 'Always a wall', why: 'Used cells are set to $0$ for a while.' },
        { text: 'A cell from which no path leads on', why: 'That is not marked anywhere.' }
      ]
    }
  ],
  cost: {
    time: '$O(3^{n^2})$',
    timeExplain: 'At worst, each of the $n^2$ cells offers three ways on. Walls and closed cells make it far less.',
    space: '$O(n^2)$',
    spaceExplain: 'A path can use every cell, with one waiting call each.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rat-in-a-maze',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/rat-in-a-maze'
  }
};
