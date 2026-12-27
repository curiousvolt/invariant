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
  slug: 'making-a-large-island',
  topic: 'graphs',
  title: 'Making a large island',
  summary: 'A square map holds $1$ for land and $0$ for water. You may turn at most one cell of water into land. How large can the largest island become? (Land touches up, down, left and right.)',
  defaultInput: { map: [[1, 1, 0, 0], [0, 0, 1, 0], [1, 1, 0, 1], [1, 0, 0, 1]] },
  extraInputs: [{ map: [[0]] }, { map: [[1, 1], [1, 1]] }, { map: [[1, 0], [0, 1]] }],
  makeInput() {
    return { map: Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => (Math.random() < 0.45 ? 1 : 0))) };
  },
  expected({ map }) {
    const n = map.length;
    const largest = (m) => {
      const seen = new Set();
      let best = 0;
      const size = (r, c) => (m[r]?.[c] && !seen.has(r * n + c) ? (seen.add(r * n + c), 1 + size(r + 1, c) + size(r - 1, c) + size(r, c + 1) + size(r, c - 1)) : 0);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) best = Math.max(best, size(r, c));
      return best;
    };
    let best = largest(map);
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) best = Math.max(best, largest(map.map((row, a) => row.map((x, b) => (a === r && b === c ? 1 : x)))));
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 6;',
    '    vector<vector<int>> g(n, vector<int>(n));',
    '    for (auto& r : g) for (int& x : r) x = rand() % 100 < 45;',
    '    auto largest = [&](vector<vector<int>> h) {',
    '      function<int(int, int)> size = [&](int r, int c) {',
    '        if (r < 0 || c < 0 || r >= n || c >= n || !h[r][c]) return 0;',
    '        h[r][c] = 0;',
    '        return 1 + size(r + 1, c) + size(r - 1, c) + size(r, c + 1) + size(r, c - 1);',
    '      };',
    '      int b = 0;',
    '      for (int r = 0; r < n; ++r) for (int c = 0; c < n; ++c) b = max(b, size(r, c));',
    '      return b;',
    '    };',
    '    int want = largest(g);',
    '    for (int r = 0; r < n; ++r) for (int c = 0; c < n; ++c) if (!g[r][c]) {',
    '      auto h = g;',
    '      h[r][c] = 1;',
    '      want = max(want, largest(h));',
    '    }',
    '    if (largestIsland(g) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You may build one single bridge stone. Where do you put it so that the most land hangs together?',
    uses: [
      { title: 'One repair', detail: 'Which single broken link, once repaired, joins the most computers?' },
      { title: 'Prepare, then ask', detail: 'Measure once, and then answer many "what if" questions at once.' }
    ]
  },
  story: {
    title: 'Give each island a name and a size',
    text: 'You could try each cell of water and measure the new island every time. But the islands do not change, so measure each only once. Write its name into all its cells and note its size. Then a cell of water only has to look at its four neighbours: which names do I touch? The new island has $1$ plus the sizes of these islands, and each name counts once.'
  },
  guessFirst: {
    question: 'A cell of water touches land above and to the left. Both belong to the same island of size $5$. How large does the island become?',
    choices: ['$11$', '$6$', '$5$'],
    correctIndex: 1,
    explanation: 'The island counts once: $5 + 1 = 6$.'
  },
  onlyOneNote: 'Trying each cell and measuring again gives the same answer, but a walk over the whole map for each cell of water is slow.',
  approaches: [
    {
      id: 'names-and-sizes',
      name: 'Name the islands, then try each cell',
      wasteful: null,
      idea: 'Give every island a number and note its size. For each cell of water, add up the sizes of the different islands around it, plus $1$.',
      hasCallStack: false,
      pseudo: [
        'procedure paint(map, r, c, name):',
        '  if (r, c) is outside the map or map[r][c] != 1:',
        '    return 0',
        '  map[r][c] = name',
        '  return 1 + the paint of all four neighbours with name',
        'procedure largestIsland(map):',
        '  size = [0, 0]',
        '  best = 0',
        '  for each cell (r, c) with map[r][c] == 1:',
        '    append paint(map, r, c, length of size) to size',
        '    best = max(best, last of size)',
        '  for each cell (r, c) with map[r][c] == 0:',
        '    names = different names of its four neighbours',
        '    total = 1 + sum of size[name] for each name in names',
        '    best = max(best, total)',
        '  return best'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <set>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int paint(vector<vector<int>>& map, int r, int c, int name) {',
        '    int n = map.size();',
        '    if (r < 0 || c < 0 || r >= n || c >= n || map[r][c] != 1) {',
        '        return 0;',
        '    }',
        '    map[r][c] = name;',
        '    return 1 + paint(map, r - 1, c, name) + paint(map, r + 1, c, name) + paint(map, r, c - 1, name) + paint(map, r, c + 1, name);',
        '}',
        '',
        'int largestIsland(vector<vector<int>> map) {',
        '    int n = map.size();',
        '    vector<int> size = {0, 0};',
        '    int best = 0;',
        '    for (int r = 0; r < n; r++) {',
        '        for (int c = 0; c < n; c++) {',
        '            if (map[r][c] == 1) {',
        '                int cells = paint(map, r, c, size.size());',
        '                size.push_back(cells);',
        '                best = max(best, cells);',
        '            }',
        '        }',
        '    }',
        '    int dr[4] = {-1, 1, 0, 0};',
        '    int dc[4] = {0, 0, -1, 1};',
        '    for (int r = 0; r < n; r++) {',
        '        for (int c = 0; c < n; c++) {',
        '            if (map[r][c] == 0) {',
        '                set<int> names;',
        '                for (int k = 0; k < 4; k++) {',
        '                    int a = r + dr[k];',
        '                    int b = c + dc[k];',
        '                    if (a >= 0 && b >= 0 && a < n && b < n) {',
        '                        names.insert(map[a][b]);',
        '                    }',
        '                }',
        '                int total = 1;',
        '                for (int name : names) {',
        '                    total += size[name];',
        '                }',
        '                best = max(best, total);',
        '            }',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A cell of water becomes land. How large is the new island?',
          answer: '$1$ plus the sizes of all different islands it touches.',
          choices: [
            { text: '$1$ plus the islands around it', why: 'The new cell joins them all.', right: true },
            { text: '$1$ plus the number of land neighbours', why: 'Whole islands join, not just their nearest cells.' },
            { text: 'The size of the largest neighbour plus $1$', why: 'The smaller ones join as well.' }
          ],
          code: ['new size = 1 + sizes of the different islands around the cell'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two passes do you make?',
          answer: 'First measure all islands, then try each cell of water.',
          choices: [
            { text: 'Measure once, then try', why: 'The sizes are the same for every trial.', right: true },
            { text: 'Try each cell and measure anew each time', why: 'That repeats the same work very often.' },
            { text: 'Try only cells next to the largest island', why: 'Joining several smaller ones may give more.' }
          ],
          code: ['pass 1: name each island and note its size', 'pass 2: for each cell of water: 1 + sizes of the islands around it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does a cell know at once which island it belongs to?',
          answer: 'The name of the island is written into the cell.',
          choices: [
            { text: 'Paint all cells of an island with its number', why: 'One look at a neighbour is enough.', right: true },
            { text: 'Walk over the island and search the cell', why: 'That is the slow work you want to avoid.' },
            { text: 'By its row and column', why: 'They say nothing about islands.' }
          ],
          code: ['for each new island: paint its cells with a number and note the size', 'for each cell of water: read the numbers of its neighbours and add the sizes'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do the names start at $2$?',
          answer: 'Because $0$ and $1$ already mean water and unnamed land.',
          choices: [
            { text: '$0$ and $1$ are taken', why: 'And with `size[0] = 0`, water around a cell adds nothing.', right: true },
            { text: 'The first two islands are left out', why: 'Every island gets a name.' },
            { text: 'To save memory', why: 'It costs two more entries.' }
          ],
          code: ['procedure paint(map, r, c, name):', '  if (r, c) is outside the map or map[r][c] != 1:', '    return 0', '  map[r][c] = name', '  return 1 + the paint of all four neighbours with name', 'name all islands and note their sizes', 'for each cell of water: 1 + the sizes of the different names around it'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Two neighbours carry the same name. What do you do?',
          answer: 'Count this island once.',
          choices: [
            { text: 'Collect the names in a set', why: 'A set holds each name once.', right: true },
            { text: 'Add its size twice', why: 'The island would be counted double.' },
            { text: 'Leave the island out', why: 'It still joins.' }
          ],
          code: ['procedure paint(map, r, c, name):', '  if (r, c) is outside the map or map[r][c] != 1:', '    return 0', '  map[r][c] = name', '  return 1 + the paint of all four neighbours with name', 'procedure largestIsland(map):', '  size = [0, 0]', '  best = 0', '  for each cell (r, c) with map[r][c] == 1:', '    append paint(map, r, c, length of size) to size', '    best = max(best, last of size)', '  for each cell (r, c) with map[r][c] == 0:', '    names = different names of its four neighbours', '    total = 1 + sum of size[name] for each name in names', '    best = max(best, total)', '  return best'],
          added: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The map has no water at all. What is the answer?',
          answer: 'The whole map. The second pass has nothing to do.',
          choices: [
            { text: '$n \\cdot n$', why: 'That is why `best` is also set in the first pass.', right: true },
            { text: '$0$', why: 'That would happen if only the second pass set `best`.' },
            { text: '$n \\cdot n + 1$', why: 'There is no cell to add.' }
          ],
          code: ['procedure paint(map, r, c, name):', '  if (r, c) is outside the map or map[r][c] != 1:', '    return 0', '  map[r][c] = name', '  return 1 + the paint of all four neighbours with name', 'procedure largestIsland(map):', '  size = [0, 0]', '  best = 0', '  for each cell (r, c) with map[r][c] == 1:', '    append paint(map, r, c, length of size) to size', '    best = max(best, last of size)', '  for each cell (r, c) with map[r][c] == 0:', '    names = different names of its four neighbours', '    total = 1 + sum of size[name] for each name in names', '    best = max(best, total)', '  return best'],
          added: [10]
        }
      ],
      generateSteps({ map: given }) {
        const n = given.length;
        const map = given.map((row) => [...row]);
        const size = [0, 0];
        let best = 0;
        const steps = [];
        let asks = 0;
        const near = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n);
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells(map, hot, from), trays: [tray('sizes', size.slice(2).map((s, i) => `${i + 2}: ${s}`))], vars: { best }, ...o });
        push({ say: 'Pass 1: give each island a number, starting with 2, because 0 and 1 are taken.', pseudoLine: [6, 7], cppLine: [15, 16, 17] });
        const paint = (r, c, name) => {
          if (map[r]?.[c] !== 1) return 0;
          map[r][c] = name;
          return 1 + paint(r - 1, c, name) + paint(r + 1, c, name) + paint(r, c - 1, name) + paint(r, c + 1, name);
        };
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
          if (map[r][c] !== 1) continue;
          const name = size.length;
          const s = paint(r, c, name);
          size.push(s);
          best = Math.max(best, s);
          push({ say: `Island ${name} has ${s} ${s === 1 ? 'cell' : 'cells'}.`, pseudoLine: [8, 9, 10], cppLine: [18, 19, 20, 21, 22, 23] }, map.flatMap((row, a) => row.map((x, b) => [a, b]).filter(([, b]) => row[b] === name)));
        }
        push({ say: 'Pass 2: try each cell of water.', pseudoLine: [11, 12], cppLine: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37] });
        let waters = 0;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
          if (map[r][c]) continue;
          waters++;
          const own = near(r, c).filter(([a, b]) => map[a][b] > 1);
          const names = [...new Set(own.map(([a, b]) => map[a][b]))];
          const total = names.reduce((s, x) => s + size[x], 1);
          if (asks < 3 && names.length > 1) {
            asks++;
            const twice = own.reduce((s, [a, b]) => s + size[map[a][b]], 1);
            push({ say: `Row ${r}, column ${c} is water.`, pseudoLine: [11, 12], cppLine: [27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37], ask: ask(`This cell touches ${names.map((x) => `island ${x} (size ${size[x]})`).join(' and ')}. How large would the new island be?`, [total, `1 + ${names.map((x) => size[x]).join(' + ')} = ${total}.`, true], [total - 1, 'The new cell counts too.'], [twice, 'Each island counts once.'], [Math.max(...names.map((x) => size[x])) + 1, 'All the islands join.'], [total + 1, 'Only one cell is added.']) }, [[r, c]], own);
          }
          const more = total > best;
          best = Math.max(best, total);
          push({ say: `${names.length ? `Row ${r}, column ${c}: 1 + ${names.map((x) => size[x]).join(' + ')} = ${total}.` : `Row ${r}, column ${c} touches no land, so it gives 1.`} ${more ? 'That is the best so far.' : `The best stays ${best}.`}`, pseudoLine: [13, 14], cppLine: [40, 41, 42, 44] }, [[r, c]], own);
        }
        push({ say: `${waters ? 'All cells of water have been tried' : 'There is no water to change'}. The largest island can have ${best} ${best === 1 ? 'cell' : 'cells'}.`, pseudoLine: 15, cppLine: 48, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Adding the same island twice when it touches the cell on two sides.',
    'Forgetting the map that is all land.',
    'Measuring islands again for every cell of water.'
  ],
  quiz: [
    {
      q: 'A cell of water touches islands of size $3$, $4$ and again the one of size $3$. How large does the island become?',
      choices: [
        { text: '$8$', why: '$1 + 3 + 4$.', right: true },
        { text: '$11$', why: 'The island of size $3$ counts once.' },
        { text: '$7$', why: 'The new cell itself counts too.' }
      ]
    },
    {
      q: 'Is it always best to build next to the largest island?',
      choices: [
        { text: 'It is not', why: 'Joining three islands of size $4$ gives $13$, more than an island of size $10$ plus one cell.', right: true },
        { text: 'It is', why: 'Several smaller islands together can be larger.' },
        { text: 'Only on small maps', why: 'The size of the map does not matter.' }
      ]
    },
    {
      q: 'Why do you write the number into the map instead of storing lists of cells?',
      choices: [
        { text: 'Then a neighbour\'s island is found with a single look', why: 'That is what makes the second pass fast.', right: true },
        { text: 'Lists would be wrong', why: 'They would be right but slow to search.' },
        { text: 'To save the first pass', why: 'The first pass is still needed.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Each cell is painted once, and each cell of water looks at four neighbours.',
    space: '$O(n^2)$',
    spaceExplain: 'The painted map, the sizes and the open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/making-a-large-island',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/making-a-large-island'
  }
};
