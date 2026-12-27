// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'surrounded-regions',
  topic: 'graphs',
  title: 'Surrounded Regions',
  summary: 'A board holds `X` and `O`. A group of `O` that touches is captured if no part of it lies on the edge of the board. Turn all captured `O` into `X`.',
  defaultInput: { board: ['XXXXX', 'XOOXO', 'XXOXO', 'XOXXX', 'XOXOX'] },
  extraInputs: [{ board: ['O'] }, { board: ['XXX', 'XOX', 'XXX'] }, { board: ['OOO', 'OOO', 'OOO'] }],
  makeInput() {
    const C = 4 + Math.floor(Math.random() * 2);
    return { board: Array.from({ length: 4 }, () => Array.from({ length: C }, () => (Math.random() < 0.5 ? 'O' : 'X')).join('')) };
  },
  expected({ board }) {
    const R = board.length;
    const C = board[0].length;
    const safe = board.map((row, r) => [...row].map((x, c) => x === 'O' && (r === 0 || c === 0 || r === R - 1 || c === C - 1)));
    for (let k = 0; k < R * C; k++) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (board[r][c] === 'O' && (safe[r - 1]?.[c] || safe[r + 1]?.[c] || safe[r][c - 1] || safe[r][c + 1])) safe[r][c] = true;
    }
    return safe.map((row) => row.map((ok) => (ok ? 'O' : 'X')).join(''));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](vector<vector<char>> b) {',
    '    int R = b.size(), C = b[0].size();',
    '    vector<vector<int>> s(R, vector<int>(C));',
    '    for (int k = 0; k <= R * C; ++k) for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) if (b[r][c] == \'O\') {',
    '      if (r == 0 || c == 0 || r == R - 1 || c == C - 1) s[r][c] = 1;',
    '      else if (s[r - 1][c] || s[r + 1][c] || s[r][c - 1] || s[r][c + 1]) s[r][c] = 1;',
    '    }',
    '    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) b[r][c] = s[r][c] ? \'O\' : \'X\';',
    '    return b;',
    '  };',
    '  for (int t = 0; t < 400; ++t) {',
    '    int R = 1 + rand() % 7, C = 1 + rand() % 7;',
    '    vector<vector<char>> b(R, vector<char>(C));',
    '    for (auto& r : b) for (char& x : r) x = rand() % 100 < 55 ? \'O\' : \'X\';',
    '    auto want = ref(b);',
    '    capture(b);',
    '    if (b != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'It is hard to see who is surrounded. It is easy to see who has a way out.',
    uses: [
      { title: 'The game of Go', detail: 'Stones without a way out are taken off the board.' },
      { title: 'Lakes and the sea', detail: 'Water that is joined to the edge of the map is sea. Everything else is a lake.' }
    ]
  },
  story: {
    title: 'Ask the opposite question',
    text: 'For a group in the middle you would have to follow every branch before you could say "captured". One forgotten branch may lead to the edge. So turn the question round. Start at the edge and mark everything that can be reached from there. Whatever is not marked at the end has no way out.'
  },
  guessFirst: {
    question: 'An `O` in the middle touches another `O` that lies on the edge. Is it captured?',
    choices: ['Yes, it lies in the middle', 'No, its group reaches the edge', 'Only if four `X` stand around it'],
    correctIndex: 1,
    explanation: 'The group counts as a whole. One cell on the edge saves all the others.'
  },
  onlyOneNote: 'Following every group from the inside and undoing the change when it reaches the edge also works. Starting from the edge needs no undoing, so only this way is shown.',
  approaches: [
    {
      id: 'from-the-edge',
      name: 'Mark from the edge inwards',
      wasteful: null,
      idea: 'Start at every `O` on the edge and mark all `O` that can be reached from it. Then go over the board once: unmarked `O` become `X`, marked ones become `O` again.',
      hasCallStack: false,
      pseudo: [
        'procedure mark(board, r, c):',
        '  if (r, c) is outside the board or board[r][c] != \'O\':',
        '    return',
        '  board[r][c] = \'S\'',
        '  mark(board, r - 1, c)',
        '  mark(board, r + 1, c)',
        '  mark(board, r, c - 1)',
        '  mark(board, r, c + 1)',
        'procedure capture(board):',
        '  for each cell (r, c) on the edge of the board:',
        '    mark(board, r, c)',
        '  for each cell (r, c) of the board:',
        '    if board[r][c] == \'O\':',
        '      board[r][c] = \'X\'',
        '    else if board[r][c] == \'S\':',
        '      board[r][c] = \'O\'',
        '  return board'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void mark(vector<vector<char>>& board, int r, int c) {',
        '    if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size() || board[r][c] != \'O\') {',
        '        return;',
        '    }',
        '    board[r][c] = \'S\';',
        '    mark(board, r - 1, c);',
        '    mark(board, r + 1, c);',
        '    mark(board, r, c - 1);',
        '    mark(board, r, c + 1);',
        '}',
        '',
        'void capture(vector<vector<char>>& board) {',
        '    int R = board.size();',
        '    int C = board[0].size();',
        '    for (int c = 0; c < C; c++) {',
        '        mark(board, 0, c);',
        '        mark(board, R - 1, c);',
        '    }',
        '    for (int r = 0; r < R; r++) {',
        '        mark(board, r, 0);',
        '        mark(board, r, C - 1);',
        '    }',
        '    for (int r = 0; r < R; r++) {',
        '        for (int c = 0; c < C; c++) {',
        '            if (board[r][c] == \'O\') {',
        '                board[r][c] = \'X\';',
        '            } else if (board[r][c] == \'S\') {',
        '                board[r][c] = \'O\';',
        '            }',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which groups are easy to recognise as free?',
          answer: 'Those with a cell on the edge. So look for the free ones and capture the rest.',
          choices: [
            { text: 'Groups that reach the edge', why: 'You can start right there and follow them inwards.', right: true },
            { text: 'Large groups', why: 'A large group can still be captured.' },
            { text: 'Groups in the corner of a ring of `X`', why: 'Seeing that needs a full search first.' }
          ],
          code: ['everything reachable from an O on the edge is free; the rest is captured'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two passes do you need?',
          answer: 'One that marks the free cells from the edge, and one that changes the board.',
          choices: [
            { text: 'First mark, then change', why: 'Only when all free cells are known can the others be captured.', right: true },
            { text: 'Change while you mark', why: 'A cell might be captured before its way out has been found.' },
            { text: 'One pass per group', why: 'Groups that are not free need no walk at all.' }
          ],
          code: ['mark all O that can be reached from the edge', 'go over the board: capture every O that is not marked'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand on a free `O`. Whom do you mark next?',
          answer: 'All `O` above, below, left and right of it.',
          choices: [
            { text: 'Its four neighbours, if they hold an `O`', why: 'They belong to the same group.', right: true },
            { text: 'All eight cells around it', why: 'Corners do not count as touching.' },
            { text: 'Only the neighbour further inside', why: 'The group can bend in any direction.' }
          ],
          code: ['mark(cell):', '  if it is an O: mark it and go on with its four neighbours', 'call mark for each cell on the edge', 'go over the board: capture every O that is not marked'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you mark a cell without a second board?',
          answer: 'Write a third sign into it, such as `S` for safe.',
          choices: [
            { text: 'Write an `S` into the cell', why: 'It is no longer an `O`, so it is not visited twice, and later it can be told apart.', right: true },
            { text: 'Write an `X`', why: 'Then you could not turn it back.' },
            { text: 'Leave it and remember the number of marked cells', why: 'You would not know which cells they are.' }
          ],
          code: ['procedure mark(board, r, c):', '  if (r, c) is outside the board or board[r][c] != \'O\':', '    return', '  board[r][c] = \'S\'', '  mark(board, r - 1, c)', '  mark(board, r + 1, c)', '  mark(board, r, c - 1)', '  mark(board, r, c + 1)', 'call mark for each cell on the edge', 'go over the board: capture every O that is not marked'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'In the second pass you meet an `O`, an `S` and an `X`. What becomes of them?',
          answer: '`O` becomes `X`, `S` becomes `O` again, and `X` stays.',
          choices: [
            { text: '`X`, `O`, `X`', why: 'An `O` that is still there was never reached from the edge.', right: true },
            { text: '`X`, `X`, `X`', why: 'The `S` was free and must come back as `O`.' },
            { text: '`O`, `O`, `X`', why: 'Then nothing would be captured.' }
          ],
          code: ['procedure mark(board, r, c):', '  if (r, c) is outside the board or board[r][c] != \'O\':', '    return', '  board[r][c] = \'S\'', '  mark(board, r - 1, c)', '  mark(board, r + 1, c)', '  mark(board, r, c - 1)', '  mark(board, r, c + 1)', 'procedure capture(board):', '  for each cell (r, c) on the edge of the board:', '    mark(board, r, c)', '  for each cell (r, c) of the board:', '    if board[r][c] == \'O\':', '      board[r][c] = \'X\'', '    else if board[r][c] == \'S\':', '      board[r][c] = \'O\'', '  return board'],
          added: [8, 9, 10, 11, 12, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The board has only two rows. What can be captured?',
          answer: 'Nothing. Every cell lies on the edge.',
          choices: [
            { text: 'Nothing', why: 'Each `O` is marked in the first pass.', right: true },
            { text: 'Every `O` without a neighbour', why: 'It lies on the edge and is free.' },
            { text: 'Only the corners', why: 'They lie on the edge as well.' }
          ],
          code: ['procedure mark(board, r, c):', '  if (r, c) is outside the board or board[r][c] != \'O\':', '    return', '  board[r][c] = \'S\'', '  mark(board, r - 1, c)', '  mark(board, r + 1, c)', '  mark(board, r, c - 1)', '  mark(board, r, c + 1)', 'procedure capture(board):', '  for each cell (r, c) on the edge of the board:', '    mark(board, r, c)', '  for each cell (r, c) of the board:', '    if board[r][c] == \'O\':', '      board[r][c] = \'X\'', '    else if board[r][c] == \'S\':', '      board[r][c] = \'O\'', '  return board'],
          added: [1, 2, 9, 10]
        }
      ],
      generateSteps({ board: given }) {
        const board = given.map((row) => [...row]);
        const R = board.length;
        const C = board[0].length;
        const steps = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: [], grid: cells(board, hot, board.flatMap((row, r) => row.map((x, c) => [r, c]).filter(([, c]) => row[c] === 'S'))), vars: { marked: board.flat().filter((x) => x === 'S').length }, ...o });
        push({ say: 'Look for every O that has a way to the edge. It will be marked with S, for safe.', pseudoLine: [9, 10], cppLine: [17, 18, 19, 21, 22, 23] });
        const edge = [];
        for (let c = 0; c < C; c++) edge.push([0, c], [R - 1, c]);
        for (let r = 0; r < R; r++) edge.push([r, 0], [r, C - 1]);
        const near = ([r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => board[a]?.[b] === 'O');
        for (const [r, c] of edge) {
          if (board[r][c] !== 'O') continue;
          board[r][c] = 'S';
          push({ say: `Row ${r}, column ${c} is an O on the edge. Mark it.`, pseudoLine: 3, cppLine: 7 }, [[r, c]]);
          let line = [[r, c]];
          while (line.length) {
            const next = [];
            for (const p of line) for (const [a, b] of near(p)) {
              board[a][b] = 'S';
              next.push([a, b]);
            }
            if (next.length) push({ say: `${next.length} more ${next.length === 1 ? 'O touches' : 'O touch'} what was marked. Mark ${next.length === 1 ? 'it' : 'them'} too.`, pseudoLine: [4, 5, 6, 7], cppLine: [8, 9, 10, 11] }, next);
            line = next;
          }
        }
        const rest = board.flatMap((row, r) => row.map((x, c) => [r, c]).filter(([, c]) => row[c] === 'O'));
        const safe = board.flat().filter((x) => x === 'S').length;
        push({
          say: 'The whole edge has been checked.', pseudoLine: [11, 16], cppLine: [25, 26],
          ask: ask(`${safe} ${safe === 1 ? 'cell is' : 'cells are'} marked with S, and ${rest.length} ${rest.length === 1 ? 'O is' : 'O are'} left without a mark. How many cells are captured?`, [`${rest.length}`, rest.length ? 'They could not be reached from the edge.' : 'Every O has a way to the edge.', true], [`${safe}`, 'The marked ones are the free ones.'], [`${rest.length + safe}`, 'The marked ones are free.'], [`${rest.length + 1}`, 'Count the O that are left.'], [`${rest.length + 2}`, 'Count the O that are left.'])
        }, rest);
        if (rest.length) {
          for (const [r, c] of rest) board[r][c] = 'X';
          push({ say: `Capture every O without a mark: ${rest.length} ${rest.length === 1 ? 'cell becomes' : 'cells become'} X.`, pseudoLine: [12, 13], cppLine: [27, 28] }, rest);
        }
        board.forEach((row) => row.forEach((x, c) => x === 'S' && (row[c] = 'O')));
        push({ say: 'Turn every S back into O. Done.', pseudoLine: [14, 15], cppLine: [29, 30], result: board.map((row) => row.join('')) });
        return steps;
      }
    }
  ],
  slips: [
    'Capturing a cell because it is not on the edge itself. Its group may still reach the edge.',
    'Forgetting one of the four sides of the board.',
    'Forgetting to turn the marks back into `O`.'
  ],
  quiz: [
    {
      q: 'A group of $10$ cells touches the edge with a single one of them. How many are captured?',
      choices: [
        { text: 'None', why: 'One way out is enough for the whole group.', right: true },
        { text: '$9$', why: 'The group is judged as a whole.' },
        { text: '$10$', why: 'It reaches the edge, so it is free.' }
      ]
    },
    {
      q: 'Why does marking a cell also protect against endless walking?',
      choices: [
        { text: 'It is no longer an `O`, so it is not entered again', why: 'Two neighbours cannot send each other back and forth.', right: true },
        { text: 'The board becomes smaller', why: 'Its size never changes.' },
        { text: 'Marked cells lie on the edge', why: 'Many of them lie inside.' }
      ]
    },
    {
      q: 'An `O` touches the edge group only at a corner. Is it free because of that?',
      choices: [
        { text: 'It is not', why: 'Only up, down, left and right count as touching.', right: true },
        { text: 'It is', why: 'Corners do not join cells here.' },
        { text: 'Only if it is on the edge too', why: 'Then it is free on its own, and the corner has nothing to do with it.' }
      ]
    }
  ],
  cost: {
    time: '$O(R \\cdot C)$',
    timeExplain: 'Each cell is marked at most once and looked at once more in the second pass.',
    space: '$O(R \\cdot C)$',
    spaceExplain: 'In the worst case the open calls reach through the whole board.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/surrounded-regions',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/surrounded-regions'
  }
};
