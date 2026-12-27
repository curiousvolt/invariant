// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'word-search',
  topic: 'recursion',
  title: 'Word Search',
  summary: 'Letters stand in a grid. Can a given word be spelled by walking from cell to cell, up, down, left or right, without using a cell twice?',
  defaultInput: { board: ['ABCE', 'SFCS', 'ADEE'], word: 'SEE' },
  extraInputs: [{ board: ['A'], word: 'A' }, { board: ['AB', 'CD'], word: 'ABDC' }, { board: ['AB', 'CD'], word: 'ABA' }, { board: ['AB'], word: 'C' }],
  makeInput() {
    const R = 3;
    const C = 3 + Math.floor(Math.random() * 2);
    const board = Array.from({ length: R }, () => Array.from({ length: C }, () => 'ABCD'[Math.floor(Math.random() * 4)]).join(''));
    const len = 3 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.3) return { board, word: Array.from({ length: len }, () => 'ABCD'[Math.floor(Math.random() * 4)]).join('') };
    let r = Math.floor(Math.random() * R);
    let c = Math.floor(Math.random() * C);
    const seen = new Set([`${r},${c}`]);
    let word = board[r][c];
    while (word.length < len) {
      const next = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C && !seen.has(`${a},${b}`));
      if (!next.length) break;
      [r, c] = next[Math.floor(Math.random() * next.length)];
      seen.add(`${r},${c}`);
      word += board[r][c];
    }
    return { board, word };
  },
  expected({ board, word }) {
    let paths = [];
    board.forEach((row, r) => [...row].forEach((x, c) => x === word[0] && paths.push([[r, c]])));
    for (const letter of word.slice(1)) {
      paths = paths.flatMap((p) => {
        const [r, c] = p[p.length - 1];
        return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => board[a]?.[b] === letter && !p.some(([x, y]) => x === a && y === b)).map((q) => [...p, q]);
      });
    }
    return paths.length > 0;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<vector<char>>& b, const string& w) {',
    '    int R = b.size(), C = b[0].size();',
    '    vector<vector<int>> paths;',
    '    for (int i = 0; i < R * C; ++i) if (b[i / C][i % C] == w[0]) paths.push_back({i});',
    '    for (int k = 1; k < (int)w.size(); ++k) {',
    '      vector<vector<int>> next;',
    '      for (auto& p : paths) for (int j = 0; j < R * C; ++j) {',
    '        int a = p.back();',
    '        if (abs(a / C - j / C) + abs(a % C - j % C) != 1 || b[j / C][j % C] != w[k]) continue;',
    '        bool used = false;',
    '        for (int q : p) if (q == j) used = true;',
    '        if (!used) { auto n = p; n.push_back(j); next.push_back(n); }',
    '      }',
    '      paths = next;',
    '    }',
    '    return !paths.empty();',
    '  };',
    '  vector<vector<char>> b = {{\'A\', \'B\', \'C\', \'E\'}, {\'S\', \'F\', \'C\', \'S\'}, {\'A\', \'D\', \'E\', \'E\'}};',
    '  if (!wordExists(b, "ABCCED") || !wordExists(b, "SEE") || wordExists(b, "ABCB")) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int R = 1 + rand() % 4, C = 1 + rand() % 4;',
    '    vector<vector<char>> g(R, vector<char>(C));',
    '    for (auto& row : g) for (char& x : row) x = \'A\' + rand() % 3;',
    '    string w;',
    '    int n = 1 + rand() % 6;',
    '    for (int i = 0; i < n; ++i) w += char(\'A\' + rand() % 3);',
    '    auto copy = g;',
    '    if (wordExists(g, w) != ref(copy, w)) return 1;',
    '    if (g != copy) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Finding a word in a letter puzzle is like walking in a maze: follow the letters, and when you are stuck, go back to the last crossing.',
    uses: [
      { title: 'Letter games', detail: 'Games where you drag a finger across neighbouring letters check a word in exactly this way.' },
      { title: 'Walking robots', detail: 'A robot that must pass certain signs in order, without crossing its own path, solves the same puzzle.' }
    ]
  },
  story: {
    title: 'Mark it, walk on, wipe the mark',
    text: 'The walk must not step on a cell twice, so it leaves a mark on each cell it uses. But a mark is only valid for the present attempt. When the attempt fails, the mark is wiped away, because another path may need that very cell. This "do, try, undo" is the heart of all backtracking.'
  },
  guessFirst: {
    question: 'The grid has one single row: `A B`. Can you spell `ABA`?',
    choices: ['Yes, go right and back again', 'No', 'Yes, if you start at `B`'],
    correctIndex: 1,
    explanation: 'Going back would use the cell with the `A` a second time, and that is not allowed.'
  },
  onlyOneNote: 'Each path has to be tried step by step. There are ways to give up earlier, but the walk with marks is the one idea behind them all.',
  approaches: [
    {
      id: 'walk-and-mark',
      name: 'Walk, mark, undo',
      wasteful: null,
      idea: 'Start at every cell. If its letter is the one you need, mark it and look for the next letter in the four neighbours. If none of them leads to the end, remove the mark and go back.',
      hasCallStack: true,
      pseudo: [
        'procedure walk(r, c, i, board, word):',
        '  if i == length of word:',
        '    return true',
        '  if (r, c) is outside the board or board[r][c] != word[i]:',
        '    return false',
        '  keep = board[r][c]',
        '  board[r][c] = \'#\'',
        '  found = walk(r - 1, c, i + 1, board, word) or walk(r + 1, c, i + 1, board, word) or walk(r, c - 1, i + 1, board, word) or walk(r, c + 1, i + 1, board, word)',
        '  board[r][c] = keep',
        '  return found',
        'procedure wordExists(board, word):',
        '  for r from 0 to length of board - 1:',
        '    for c from 0 to length of board[0] - 1:',
        '      if walk(r, c, 0, board, word):',
        '        return true',
        '  return false'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'bool walk(int r, int c, int i, vector<vector<char>>& board, const string& word) {',
        '    if (i == (int)word.size()) {',
        '        return true;',
        '    }',
        '    if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size() || board[r][c] != word[i]) {',
        '        return false;',
        '    }',
        '    char keep = board[r][c];',
        '    board[r][c] = \'#\';',
        '    bool found = walk(r - 1, c, i + 1, board, word) || walk(r + 1, c, i + 1, board, word) || walk(r, c - 1, i + 1, board, word) || walk(r, c + 1, i + 1, board, word);',
        '    board[r][c] = keep;',
        '    return found;',
        '}',
        '',
        'bool wordExists(vector<vector<char>>& board, const string& word) {',
        '    for (int r = 0; r < (int)board.size(); r++) {',
        '        for (int c = 0; c < (int)board[0].size(); c++) {',
        '            if (walk(r, c, 0, board, word)) {',
        '                return true;',
        '            }',
        '        }',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand on the right first letter. What is the question now?',
          answer: 'Does one of the four neighbours start the rest of the word?',
          choices: [
            { text: 'Can the rest of the word be spelled from a neighbour?', why: 'The same question with a shorter word and a new place.', right: true },
            { text: 'Is the last letter near?', why: 'You need every letter in between as well.' },
            { text: 'Is the word in the same row?', why: 'The walk may turn at every step.' }
          ],
          code: ['find the first letter, then look for the rest of the word from its neighbours'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is tried at every cell of the path?',
          answer: 'The four neighbours: up, down, left, right.',
          choices: [
            { text: 'All four neighbours', why: 'The next letter can lie in any direction.', right: true },
            { text: 'All cells of the grid', why: 'The next letter must touch the present one.' },
            { text: 'Only right and down', why: 'Words may run in any direction and bend.' }
          ],
          code: ['start at each cell:', '  if the letter fits, try the four neighbours for the next letter'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you make sure that no cell is used twice?',
          answer: 'Write a special sign into the cell while it is part of the path. It fits no letter.',
          choices: [
            { text: 'Put a sign like `#` into the cell while it is in use', why: 'Coming back, the walk finds no fitting letter there.', right: true },
            { text: 'Remember only the cell before', why: 'A path can also run in a circle back to an earlier cell.' },
            { text: 'Delete the row', why: 'Other cells of the row are still needed.' }
          ],
          code: ['procedure walk(r, c, i, board, word):', '  if (r, c) is outside the board or board[r][c] != word[i]:', '    return false', '  keep = board[r][c]', '  board[r][c] = \'#\'', '  found = walk(r - 1, c, i + 1, board, word) or walk(r + 1, c, i + 1, board, word) or walk(r, c - 1, i + 1, board, word) or walk(r, c + 1, i + 1, board, word)'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Four neighbours have been tried without success. What must happen before you go back?',
          answer: 'Put the letter back into the cell.',
          choices: [
            { text: 'Restore the letter', why: 'Another path may come through this cell later.', right: true },
            { text: 'Leave the sign there', why: 'Then later paths would see a wall that does not exist.' },
            { text: 'Clear the whole grid', why: 'Only this one cell was changed by this call.' }
          ],
          code: ['procedure walk(r, c, i, board, word):', '  if (r, c) is outside the board or board[r][c] != word[i]:', '    return false', '  keep = board[r][c]', '  board[r][c] = \'#\'', '  found = walk(r - 1, c, i + 1, board, word) or walk(r + 1, c, i + 1, board, word) or walk(r, c - 1, i + 1, board, word) or walk(r, c + 1, i + 1, board, word)', '  board[r][c] = keep', '  return found'],
          added: [6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the word complete?',
          answer: 'When there is no letter left to look for: `i` equals the length of the word.',
          choices: [
            { text: 'When $i$ equals the length of the word', why: 'All letters have found their cell.', right: true },
            { text: 'When the path has reached the edge', why: 'The edge has no meaning for the word.' },
            { text: 'When $i$ is the last position', why: 'That letter still has to be found.' }
          ],
          code: ['procedure walk(r, c, i, board, word):', '  if i == length of word:', '    return true', '  if (r, c) is outside the board or board[r][c] != word[i]:', '    return false', '  keep = board[r][c]', '  board[r][c] = \'#\'', '  found = walk(r - 1, c, i + 1, board, word) or walk(r + 1, c, i + 1, board, word) or walk(r, c - 1, i + 1, board, word) or walk(r, c + 1, i + 1, board, word)', '  board[r][c] = keep', '  return found', 'for each cell (r, c): if walk(r, c, 0, board, word), return true', 'return false'],
          added: [1, 2, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is `i == length` tested before "outside the board"?',
          answer: 'After the last letter the walk still steps to a neighbour, and that may lie outside. The word is complete all the same.',
          choices: [
            { text: 'The word may end right at the edge', why: 'In a grid with one cell, every neighbour lies outside.', right: true },
            { text: 'It is faster', why: 'Speed is not the point. The other order can give a wrong answer.' },
            { text: 'The order does not matter', why: 'For the word `A` in a grid with the single letter `A` it does.' }
          ],
          code: ['procedure walk(r, c, i, board, word):', '  if i == length of word:', '    return true', '  if (r, c) is outside the board or board[r][c] != word[i]:', '    return false', '  keep = board[r][c]', '  board[r][c] = \'#\'', '  found = walk(r - 1, c, i + 1, board, word) or walk(r + 1, c, i + 1, board, word) or walk(r, c - 1, i + 1, board, word) or walk(r, c + 1, i + 1, board, word)', '  board[r][c] = keep', '  return found', 'procedure wordExists(board, word):', '  for r from 0 to length of board - 1:', '    for c from 0 to length of board[0] - 1:', '      if walk(r, c, 0, board, word):', '        return true', '  return false'],
          added: [1, 2, 3, 4]
        }
      ],
      generateSteps({ board, word }) {
        const R = board.length;
        const C = board[0].length;
        const steps = [];
        const path = [];
        const open = [];
        let asks = 0;
        const inPath = (r, c) => path.some(([a, b]) => a === r && b === c);
        const push = (o, active = []) => steps.push({
          items: [], grid: cells(board.map((row, r) => [...row].map((x, c) => (inPath(r, c) ? `(${x})` : x))), active, path.map((p) => [...p])),
          trays: [tray('word', [...word], path.length < word.length ? [path.length] : [])], callStack: open.map(([r, c, i]) => `walk(row ${r}, col ${c}, letter ${i})`), vars: { found: path.length, wanted: path.length < word.length ? word[path.length] : 'done' }, ...o
        });
        push({ say: `Look for the word ${word}. Cells in use are shown in brackets.`, pseudoLine: [11, 12], cppLine: [19, 20] });
        const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        let tries = 0;
        const walk = (r, c, i) => {
          open.push([r, c, i]);
          path.push([r, c]);
          tries++;
          const last = i === word.length - 1;
          const which = word.length === 1 ? 'the whole word' : last ? 'the last letter' : i ? `letter ${i + 1} of the word` : 'the first letter';
          push({ say: `Row ${r}, column ${c} holds ${word[i]}, ${which}. Mark the cell.`, pseudoLine: [5, 6], cppLine: [11, 12] }, [[r, c]]);
          let ok = last;
          if (last) push({ say: 'No letter is left to look for. The word is complete.', pseudoLine: [1, 2], cppLine: [5, 6] });
          else {
            const near = DIRS.map(([a, b]) => [r + a, c + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C);
            const fits = near.filter(([a, b]) => board[a][b] === word[i + 1] && !inPath(a, b));
            if (asks < 3 && tries <= 14) {
              asks++;
              const loose = near.filter(([a, b]) => board[a][b] === word[i + 1]).length;
              push({
                say: `Now look at the neighbours of row ${r}, column ${c}.`, pseudoLine: 7, cppLine: 13,
                ask: ask(`The next letter is ${word[i + 1]}. How many neighbours of the last marked cell can be used?`,
                  [`${fits.length}`, fits.length ? `Only up, down, left and right count, and a marked cell is not free.` : `None of them is a free ${word[i + 1]}.`, true],
                  [`${loose}`, 'One of these cells is marked already.'],
                  [`${near.length}`, `They must also hold the letter ${word[i + 1]}.`],
                  [`${fits.length + 1}`, 'Cells that touch only at a corner do not count, and neither do marked ones.'],
                  [`${fits.length + 2}`, 'Look only up, down, left and right.'])
              }, near);
            }
            for (const [a, b] of fits) {
              if (walk(a, b, i + 1)) {
                ok = true;
                break;
              }
            }
            if (!ok) {
              if (!fits.length) push({ say: `No free neighbour holds ${word[i + 1]}.`, pseudoLine: [3, 4], cppLine: [8, 9] }, [[r, c]]);
              path.pop();
              push({ say: `Row ${r}, column ${c} leads nowhere. Take the mark away and go back.`, pseudoLine: [8, 9], cppLine: [14, 15] }, [[r, c]]);
              path.push([r, c]);
            }
          }
          if (!ok) path.pop();
          open.pop();
          return ok;
        };
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          if (board[r][c] !== word[0]) continue;
          if (walk(r, c, 0)) {
            push({ say: `${word} has been found.`, pseudoLine: [13, 14], cppLine: [21, 22], vars: { found: word.length }, result: true });
            return steps;
          }
        }
        if (!asks) push({ say: `No cell holds ${word[0]}.`, pseudoLine: [11, 12], cppLine: [19, 20], ask: ask(`The word begins with ${word[0]}, and no cell can start it. What is the answer?`, ['false', 'Without a first letter there is no path.', true], ['true', 'The first letter must be somewhere.'], ['Start at the second letter', 'The word must be complete.']) });
        push({ say: `Every start has been tried. ${word} is not in the grid.`, pseudoLine: 15, cppLine: 26, result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving the mark in a cell after a failed attempt. Later paths then miss a cell they need.',
    'Counting corners as neighbours. Only up, down, left and right are allowed.',
    'Asking for the letter before checking that the cell lies inside the grid.'
  ],
  quiz: [
    {
      q: 'In the grid `A B` over `C D`, can you spell `ABDC`?',
      choices: [
        { text: 'It can be done', why: 'Right, down, left: each cell once.', right: true },
        { text: 'It cannot, because `C` lies under `A`', why: 'The path reaches C from D.' },
        { text: 'Only with a diagonal step', why: 'From B you go straight down to D.' }
      ]
    },
    {
      q: 'The first letter of the word stands in three cells. How many starts have to be tried at most?',
      choices: [
        { text: 'Three', why: 'Each of them could be the start of the word.', right: true },
        { text: 'One, the first that is found', why: 'It may lead nowhere while another works.' },
        { text: 'All cells of the grid', why: 'The other cells fail at once, at their first letter.' }
      ]
    },
    {
      q: 'Why is the mark removed even when the search will go on elsewhere?',
      choices: [
        { text: 'Another path may need this cell', why: 'The mark belongs only to the present attempt.', right: true },
        { text: 'To save memory', why: 'One sign per cell costs nothing.' },
        { text: 'Because the letter has changed', why: 'It has not. The mark only covers it.' }
      ]
    }
  ],
  cost: {
    time: '$O(R \\cdot C \\cdot 3^L)$',
    timeExplain: 'There are $R \\cdot C$ starts. From each cell of a path at most three directions are new, and a word has $L$ letters.',
    space: '$O(L)$',
    spaceExplain: 'One open call for each letter. The marks are kept in the grid itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/word-search',
    blog: null
  }
};
