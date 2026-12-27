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
  slug: 'number-of-islands-ii',
  topic: 'graphs',
  title: 'Number of Islands II',
  summary: 'A sea has $n$ rows and $m$ columns. One after another, cells turn into land. After each new cell, say how many islands there are. (Land touches up, down, left and right.)',
  defaultInput: { n: 3, m: 4, cells: [[0, 0], [0, 2], [2, 1], [0, 1], [0, 0], [1, 1]] },
  extraInputs: [{ n: 1, m: 1, cells: [[0, 0]] }, { n: 2, m: 2, cells: [[0, 0], [1, 1], [0, 1], [1, 0]] }],
  makeInput() {
    return { n: 4, m: 4, cells: Array.from({ length: 7 }, () => [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)]) };
  },
  expected({ n, m, cells: list }) {
    return list.map((_, t) => {
      const land = new Set(list.slice(0, t + 1).map(([r, c]) => r * m + c));
      let count = 0;
      while (land.size) {
        count++;
        const line = [[...land][0]];
        while (line.length) {
          const x = line.pop();
          if (!land.delete(x)) continue;
          if (x % m) line.push(x - 1);
          if (x % m < m - 1) line.push(x + 1);
          line.push(x - m, x + m);
        }
      }
      return count;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 6;',
    '    vector<vector<int>> add(1 + rand() % 25);',
    '    for (auto& a : add) a = {rand() % n, rand() % m};',
    '    vector<int> want;',
    '    vector<vector<int>> g(n, vector<int>(m));',
    '    for (auto& a : add) {',
    '      g[a[0]][a[1]] = 1;',
    '      auto h = g;',
    '      function<void(int, int)> sink = [&](int r, int c) {',
    '        if (r < 0 || c < 0 || r >= n || c >= m || !h[r][c]) return;',
    '        h[r][c] = 0;',
    '        sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1);',
    '      };',
    '      int k = 0;',
    '      for (int r = 0; r < n; ++r) for (int c = 0; c < m; ++c) if (h[r][c]) { ++k; sink(r, c); }',
    '      want.push_back(k);',
    '    }',
    '    if (islandCounts(n, m, add) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Counting the islands once is easy. But the map keeps changing, and you do not want to count from the start each time.',
    uses: [
      { title: 'Growing networks', detail: 'Each new cable joins groups. How many separate groups are left at any moment?' },
      { title: 'Pictures', detail: 'Pixels light up one by one, and you follow how the spots grow together.' }
    ]
  },
  story: {
    title: 'A new cell is an island until it finds neighbours',
    text: 'Turn a cell into land and count one island more. Then look at its four neighbours. For each neighbour that is land and belongs to another island, the two join and the count falls by one. All you need is a quick answer to "do these two belong together?", and that is what a union-find gives.'
  },
  guessFirst: {
    question: 'A new cell touches land on two sides, and both sides belong to the same island. How does the number of islands change?',
    choices: ['It goes up by $1$', 'It stays the same', 'It goes down by $1$'],
    correctIndex: 1,
    explanation: 'One more for the new cell, one less when it joins the island. The second side is the same island already.'
  },
  onlyOneNote: 'Counting all islands again after each new cell gives the same answers, but every count walks over the whole map. The union-find keeps the count up to date.',
  approaches: [
    {
      id: 'join-neighbours',
      name: 'Add one, then join',
      wasteful: null,
      idea: 'For each new cell, add $1$ to the count. Then join it with each land neighbour, and subtract $1$ for every joining of two different islands.',
      hasCallStack: false,
      pseudo: [
        'procedure top(boss, x):',
        '  while boss[x] != x:',
        '    boss[x] = boss[boss[x]]',
        '    x = boss[x]',
        '  return x',
        'procedure islandCounts(n, m, cells):',
        '  boss = array of size n * m filled with -1',
        '  count = 0',
        '  answer = empty list',
        '  for each (r, c) in cells:',
        '    x = r * m + c',
        '    if boss[x] == -1:',
        '      boss[x] = x',
        '      count = count + 1',
        '      for each neighbour y of x on the map:',
        '        if boss[y] != -1:',
        '          a = top(boss, x)',
        '          b = top(boss, y)',
        '          if a != b:',
        '            boss[b] = a',
        '            count = count - 1',
        '    append count to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int top(vector<int>& boss, int x) {',
        '    while (boss[x] != x) {',
        '        boss[x] = boss[boss[x]];',
        '        x = boss[x];',
        '    }',
        '    return x;',
        '}',
        '',
        'vector<int> islandCounts(int n, int m, const vector<vector<int>>& cells) {',
        '    vector<int> boss(n * m, -1);',
        '    int count = 0;',
        '    vector<int> answer;',
        '    int dr[4] = {-1, 1, 0, 0};',
        '    int dc[4] = {0, 0, -1, 1};',
        '    for (const vector<int>& cell : cells) {',
        '        int r = cell[0];',
        '        int c = cell[1];',
        '        int x = r * m + c;',
        '        if (boss[x] == -1) {',
        '            boss[x] = x;',
        '            count++;',
        '            for (int k = 0; k < 4; k++) {',
        '                int a = r + dr[k];',
        '                int b = c + dc[k];',
        '                if (a >= 0 && b >= 0 && a < n && b < m && boss[a * m + b] != -1) {',
        '                    int p = top(boss, x);',
        '                    int q = top(boss, a * m + b);',
        '                    if (p != q) {',
        '                        boss[q] = p;',
        '                        count--;',
        '                    }',
        '                }',
        '            }',
        '        }',
        '        answer.push_back(count);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A new cell of land appears. What is it at first?',
          answer: 'An island of its own.',
          choices: [
            { text: 'One more island', why: 'Afterwards you see which others it touches.', right: true },
            { text: 'A part of the nearest island', why: 'It may touch nothing.' },
            { text: 'Nothing new, until it touches land', why: 'A lonely cell is an island too.' }
          ],
          code: ['a new cell: one island more, then join it with its neighbours'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each new cell: count up, look at its four sides, note the count.',
          choices: [
            { text: 'The same small work for each new cell', why: 'The rest of the map does not change.', right: true },
            { text: 'Count all islands anew', why: 'That is far too much work for one cell.' },
            { text: 'Go over all old cells', why: 'Only the neighbours can touch the new cell.' }
          ],
          code: ['for each new cell:', '  count = count + 1', '  join it with its land neighbours', '  note the count'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A side holds land. When does the count fall?',
          answer: 'Only if that land belongs to a different island.',
          choices: [
            { text: 'When the two belong to different islands', why: 'Then two islands become one.', right: true },
            { text: 'Whenever a side holds land', why: 'Two sides may belong to the same island.' },
            { text: 'When all four sides hold land', why: 'One side is enough to join.' }
          ],
          code: ['for each new cell:', '  count = count + 1', '  for each side with land:', '    if it belongs to another island: join them; count = count - 1', '  note the count'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you know which island a cell belongs to?',
          answer: 'Each cell points to another cell of its island, up to one at the top.',
          choices: [
            { text: '`boss[x]`, and $-1$ for water', why: 'Two cells belong together when they have the same top cell.', right: true },
            { text: 'A number for each island, written into all its cells', why: 'Joining would mean rewriting a whole island.' },
            { text: 'A list of cells for each island', why: 'Searching the lists takes long.' }
          ],
          code: ['procedure top(boss, x):', '  while boss[x] != x:', '    boss[x] = boss[boss[x]]', '    x = boss[x]', '  return x', 'procedure islandCounts(n, m, cells):', '  boss = array of size n * m filled with -1', '  count = 0', 'for each new cell: count up; join with each side; note the count'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The same cell comes a second time. What do you do?',
          answer: 'Nothing but note the count once more.',
          choices: [
            { text: 'Skip the work, note the count', why: 'It is land already.', right: true },
            { text: 'Count one island more', why: 'The map has not changed.' },
            { text: 'Leave it out of the answer', why: 'There is one answer for each entry of the list.' }
          ],
          code: ['procedure top(boss, x):', '  while boss[x] != x:', '    boss[x] = boss[boss[x]]', '    x = boss[x]', '  return x', 'procedure islandCounts(n, m, cells):', '  boss = array of size n * m filled with -1', '  count = 0', '  answer = empty list', '  for each (r, c) in cells:', '    x = r * m + c', '    if boss[x] == -1:', '      boss[x] = x', '      count = count + 1', '      for each neighbour y of x on the map:', '        if boss[y] != -1:', '          a = top(boss, x)', '          b = top(boss, y)', '          if a != b:', '            boss[b] = a', '            count = count - 1', '    append count to answer', '  return answer'],
          added: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do you give each cell one number?',
          answer: 'Row times the number of columns, plus the column.',
          choices: [
            { text: '`r * m + c`', why: 'So no two cells share a number.', right: true },
            { text: '`r + c`', why: 'Cells on the same slanted line would get the same number.' },
            { text: '`r * n + c`', why: 'That fails when there are more columns than rows.' }
          ],
          code: ['procedure top(boss, x):', '  while boss[x] != x:', '    boss[x] = boss[boss[x]]', '    x = boss[x]', '  return x', 'procedure islandCounts(n, m, cells):', '  boss = array of size n * m filled with -1', '  count = 0', '  answer = empty list', '  for each (r, c) in cells:', '    x = r * m + c', '    if boss[x] == -1:', '      boss[x] = x', '      count = count + 1', '      for each neighbour y of x on the map:', '        if boss[y] != -1:', '          a = top(boss, x)', '          b = top(boss, y)', '          if a != b:', '            boss[b] = a', '            count = count - 1', '    append count to answer', '  return answer'],
          added: [9]
        }
      ],
      generateSteps({ n, m, cells: list }) {
        const boss = Array(n * m).fill(-1);
        const top = (x) => (boss[x] === x ? x : top(boss[x]));
        const steps = [];
        const answer = [];
        let count = 0;
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: [], grid: cells(Array.from({ length: n }, (_, r) => Array.from({ length: m }, (__, c) => (boss[r * m + c] < 0 ? '·' : top(r * m + c)))), hot, boss.map((b, x) => [Math.floor(x / m), x % m]).filter((_, x) => boss[x] >= 0)), trays: [tray('answer', answer)], vars: { count }, ...o });
        push({ say: 'Everything is water. Land will show the number of the top cell of its island.', pseudoLine: [6, 7, 8], cppLine: [12, 13, 14, 15, 16] });
        for (const [r, c] of list) {
          const x = r * m + c;
          if (boss[x] >= 0) {
            answer.push(count);
            push({ say: `Row ${r}, column ${c} is land already. The count stays ${count}.`, pseudoLine: 21, cppLine: 37 }, [[r, c]]);
            continue;
          }
          const near = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < m && boss[a * m + b] >= 0);
          const groups = new Set(near.map(([a, b]) => top(a * m + b)));
          const o = { say: `Row ${r}, column ${c} becomes land.`, pseudoLine: [9, 10], cppLine: [17, 18, 19, 20] };
          if (asks < 4 && near.length) {
            asks++;
            o.ask = ask(`There ${count === 1 ? 'is 1 island' : `are ${count} islands`}. The new cell touches ${near.length} land ${near.length === 1 ? 'cell' : 'cells'} from ${groups.size} different ${groups.size === 1 ? 'island' : 'islands'}. How many islands are there afterwards?`, [count + 1 - groups.size, `${count} + 1 - ${groups.size} = ${count + 1 - groups.size}.`, true], [count + 1, 'The new cell joins what it touches.'], [count, 'Count one more for the cell, then one less for each island it touches.'], [count + 2, 'One cell adds at most one island.']);
          }
          push(o, [[r, c]]);
          boss[x] = x;
          count++;
          push({ say: `Count it as an island of its own: ${count}.`, pseudoLine: [11, 12, 13], cppLine: [21, 22, 23] }, [[r, c]]);
          for (const [a, b] of near) {
            const q = top(a * m + b);
            const p = top(x);
            if (p === q) push({ say: `Row ${a}, column ${b} belongs to the same island already.`, pseudoLine: [14, 15], cppLine: [24, 25, 26, 27] }, [[r, c], [a, b]]);
            else {
              boss[q] = p;
              count--;
              push({ say: `Row ${a}, column ${b} belongs to another island. Join them: ${count}.`, pseudoLine: [16, 17, 18, 19, 20], cppLine: [28, 29, 30, 31, 32] }, [[r, c], [a, b]]);
            }
          }
          answer.push(count);
          push({ say: `Note the count ${count}.`, pseudoLine: 21, cppLine: 37 });
        }
        push({ say: `The counts are ${answer.join(', ')}.`, pseudoLine: 22, cppLine: 39, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Subtracting $1$ for each land neighbour, even if two of them belong to the same island.',
    'Counting a cell twice when it comes twice.',
    'Giving cells the number `r * n + c`.'
  ],
  quiz: [
    {
      q: 'By how much can the count change with one new cell?',
      choices: [
        { text: 'From $+1$ down to $-3$', why: 'It adds one and can join up to four islands.', right: true },
        { text: 'Only by $+1$ or $0$', why: 'A cell can also join two or more islands.' },
        { text: 'From $+1$ down to $-4$', why: 'Four islands become one, so $1 - 4 = -3$.' }
      ]
    },
    {
      q: 'Why is a union-find good here?',
      choices: [
        { text: 'Islands only grow together, they never fall apart', why: 'Joining is the only thing it has to do.', right: true },
        { text: 'It can also separate groups again', why: 'That is just what it cannot do.' },
        { text: 'It sorts the cells', why: 'It only tells who belongs together.' }
      ]
    },
    {
      q: 'The map has $1000 \\times 1000$ cells and $10$ cells become land. What costs the most here?',
      choices: [
        { text: 'Setting up the array for all cells', why: 'It has a million entries, and the ten cells need only a few steps each.', right: true },
        { text: 'Joining the ten cells', why: 'That is at most $40$ joinings.' },
        { text: 'Counting all islands after each cell', why: 'This is just what is avoided.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m + k \\log(n \\cdot m))$',
    timeExplain: 'Setting up the array, then at most four joinings for each of the $k$ new cells. In practice each takes only a few steps.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'One entry for each cell.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-islands-ii',
    blog: null
  }
};
