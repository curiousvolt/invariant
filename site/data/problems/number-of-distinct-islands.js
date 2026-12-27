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
  slug: 'number-of-distinct-islands',
  topic: 'graphs',
  title: 'Number of distinct islands',
  summary: 'A map holds $1$ for land and $0$ for water. Land cells that touch up, down, left or right form an island. Two islands count as the same if one can be moved onto the other without turning it. How many different islands are there?',
  defaultInput: { map: [[1, 1, 0, 1, 1], [1, 0, 0, 1, 0], [0, 0, 1, 0, 0], [1, 0, 0, 1, 1]] },
  extraInputs: [{ map: [[0, 0], [0, 0]] }, { map: [[1]] }, { map: [[1, 0, 1], [0, 0, 0], [1, 0, 1]] }],
  makeInput() {
    return { map: Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => (Math.random() < 0.45 ? 1 : 0))) };
  },
  expected({ map }) {
    const id = map.map((row, r) => row.map((x, c) => (x ? r * row.length + c : -1)));
    const near = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => map[a]?.[b]);
    for (let k = 0; k < 40; k++) id.forEach((row, r) => row.forEach((x, c) => near(r, c).forEach(([a, b]) => map[r][c] && (id[r][c] = Math.min(id[r][c], id[a][b])))));
    const shapes = new Set();
    for (const root of new Set(id.flat().filter((x) => x >= 0))) {
      const own = id.flatMap((row, r) => row.map((x, c) => [r, c]).filter(([, c]) => row[c] === root));
      const top = Math.min(...own.map(([r]) => r));
      const left = Math.min(...own.map(([, c]) => c));
      shapes.add(own.map(([r, c]) => `${r - top},${c - left}`).join(' '));
    }
    return shapes.size;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto ref = [](vector<vector<int>> m) {',
    '    int R = m.size(), C = m[0].size();',
    '    set<vector<pair<int, int>>> seen;',
    '    for (int r = 0; r < R; ++r) for (int c = 0; c < C; ++c) if (m[r][c]) {',
    '      vector<pair<int, int>> q = {{r, c}};',
    '      m[r][c] = 0;',
    '      for (size_t h = 0; h < q.size(); ++h) for (int k = 0; k < 4; ++k) {',
    '        int a = q[h].first + (k == 0) - (k == 1), b = q[h].second + (k == 2) - (k == 3);',
    '        if (a >= 0 && b >= 0 && a < R && b < C && m[a][b]) { m[a][b] = 0; q.push_back({a, b}); }',
    '      }',
    '      int top = 1e9, left = 1e9;',
    '      for (auto& p : q) { top = min(top, p.first); left = min(left, p.second); }',
    '      for (auto& p : q) { p.first -= top; p.second -= left; }',
    '      sort(q.begin(), q.end());',
    '      seen.insert(q);',
    '    }',
    '    return (int)seen.size();',
    '  };',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<vector<int>> m(1 + rand() % 7, vector<int>(1 + rand() % 7));',
    '    for (auto& r : m) for (int& x : r) x = rand() % 100 < 45;',
    '    int want = ref(m);',
    '    if (distinctIslands(m) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two islands lie far apart and look the same. How do you compare two shapes that stand in different places?',
    uses: [
      { title: 'Recognising shapes', detail: 'A letter on a page is the same letter wherever it is printed.' },
      { title: 'Finding copies', detail: 'Write each thing in one fixed form, and equal things become equal texts.' }
    ]
  },
  story: {
    title: 'Measure from the island itself',
    text: 'The numbers of row and column say where an island lies, and that is just what should not count. So measure each cell from the first cell of its own island: how many rows further down, how many columns further right. Two islands of the same shape then give the same list, wherever they lie. A set keeps each list only once.'
  },
  guessFirst: {
    question: 'One island covers the cells $(0,0)$ and $(0,1)$, another the cells $(5,3)$ and $(5,4)$. Are they the same?',
    choices: ['Yes, both are two cells side by side', 'No, their rows are different', 'No, their columns are different'],
    correctIndex: 0,
    explanation: 'Measured from their first cell, both give the list $(0,0)$, $(0,1)$.'
  },
  onlyOneNote: 'You could also write down the directions you walk, together with every way back. The idea is the same: a description that does not depend on the place.',
  approaches: [
    {
      id: 'shape-list',
      name: 'Compare lists of distances',
      wasteful: null,
      idea: 'Walk over each island and write down each cell as its distance from the island\'s first cell. Put the list into a set and count what the set holds.',
      hasCallStack: false,
      pseudo: [
        'procedure walk(map, r, c, top, left, shape):',
        '  if (r, c) is outside the map or map[r][c] == 0:',
        '    return',
        '  map[r][c] = 0',
        '  append (r - top, c - left) to shape',
        '  walk(map, r - 1, c, top, left, shape)',
        '  walk(map, r + 1, c, top, left, shape)',
        '  walk(map, r, c - 1, top, left, shape)',
        '  walk(map, r, c + 1, top, left, shape)',
        'procedure distinctIslands(map):',
        '  shapes = empty set',
        '  for each cell (r, c) of the map:',
        '    if map[r][c] == 1:',
        '      shape = empty list',
        '      walk(map, r, c, r, c, shape)',
        '      add shape to shapes',
        '  return number of shapes in shapes'
      ],
      cpp: [
        '#include <set>',
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(vector<vector<int>>& map, int r, int c, int top, int left, vector<pair<int, int>>& shape) {',
        '    if (r < 0 || c < 0 || r >= (int)map.size() || c >= (int)map[0].size() || map[r][c] == 0) {',
        '        return;',
        '    }',
        '    map[r][c] = 0;',
        '    shape.push_back({r - top, c - left});',
        '    walk(map, r - 1, c, top, left, shape);',
        '    walk(map, r + 1, c, top, left, shape);',
        '    walk(map, r, c - 1, top, left, shape);',
        '    walk(map, r, c + 1, top, left, shape);',
        '}',
        '',
        'int distinctIslands(vector<vector<int>> map) {',
        '    set<vector<pair<int, int>>> shapes;',
        '    for (int r = 0; r < (int)map.size(); r++) {',
        '        for (int c = 0; c < (int)map[0].size(); c++) {',
        '            if (map[r][c] == 1) {',
        '                vector<pair<int, int>> shape;',
        '                walk(map, r, c, r, c, shape);',
        '                shapes.insert(shape);',
        '            }',
        '        }',
        '    }',
        '    return shapes.size();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When are two islands the same?',
          answer: 'If their cells lie in the same way around their first cell.',
          choices: [
            { text: 'When one can be moved onto the other', why: 'So only distances inside the island count, not its place.', right: true },
            { text: 'When they have the same number of cells', why: 'Three cells in a row and three round a corner are different.' },
            { text: 'When they lie in the same rows', why: 'The place must not matter.' }
          ],
          code: ['write each island as distances from its own first cell, then count the different lists'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Find the next island, write down its shape, and put it into a set.',
          choices: [
            { text: 'One walk for each island', why: 'Every walk gives one shape.', right: true },
            { text: 'One walk for each pair of islands', why: 'The set does the comparing for you.' },
            { text: 'One walk for each cell of land', why: 'An island would be written down several times.' }
          ],
          code: ['for each island:', '  write down its shape', '  put the shape into a set'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'An island begins at $(4, 7)$. How is the cell $(5, 9)$ written down?',
          answer: 'As $(1, 2)$: one row further down, two columns further right.',
          choices: [
            { text: '$(1, 2)$', why: '$5 - 4 = 1$ and $9 - 7 = 2$.', right: true },
            { text: '$(5, 9)$', why: 'That is its place on the map, not its place in the island.' },
            { text: '$(9, 16)$', why: 'Subtract the first cell, do not add it.' }
          ],
          code: ['for each cell where a new island begins:', '  walk over the island; write down (r - top, c - left) for each cell', '  put the list into a set'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the walk need to know besides the cell it stands on?',
          answer: 'The first cell of the island and the list that is growing.',
          choices: [
            { text: '`top`, `left` and `shape`', why: 'From the first cell it measures, and into the list it writes.', right: true },
            { text: 'The number of islands so far', why: 'The set takes care of that.' },
            { text: 'The shapes of the other islands', why: 'They are compared later, by the set.' }
          ],
          code: ['procedure walk(map, r, c, top, left, shape):', '  map[r][c] = 0', '  append (r - top, c - left) to shape', '  walk(map, r - 1, c, top, left, shape)', '  walk(map, r + 1, c, top, left, shape)', '  walk(map, r, c - 1, top, left, shape)', '  walk(map, r, c + 1, top, left, shape)', 'for each cell where a new island begins:', '  walk over the island and put its list into a set'],
          added: [0, 1, 2, 3, 4, 5, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The set already holds the same list. What happens when you add it?',
          answer: 'Nothing. A set holds every value once.',
          choices: [
            { text: 'The set stays as it is', why: 'So copies of an island are not counted again.', right: true },
            { text: 'The number goes up by one', why: 'Then you would count all islands, not the different ones.' },
            { text: 'The old list is thrown out', why: 'One copy has to stay.' }
          ],
          code: ['procedure walk(map, r, c, top, left, shape):', '  if (r, c) is outside the map or map[r][c] == 0:', '    return', '  map[r][c] = 0', '  append (r - top, c - left) to shape', '  walk(map, r - 1, c, top, left, shape)', '  walk(map, r + 1, c, top, left, shape)', '  walk(map, r, c - 1, top, left, shape)', '  walk(map, r, c + 1, top, left, shape)', 'procedure distinctIslands(map):', '  shapes = empty set', '  for each cell (r, c) of the map:', '    if map[r][c] == 1:', '      shape = empty list', '      walk(map, r, c, r, c, shape)', '      add shape to shapes', '  return number of shapes in shapes'],
          added: [1, 2, 9, 10, 11, 12, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do you make sure that a cell is not visited twice?',
          answer: 'Turn the land into water as soon as it has been written down.',
          choices: [
            { text: 'Set the cell to $0$', why: 'Then no walk and no later start finds it again.', right: true },
            { text: 'Compare it with the list', why: 'That works too, but searching the list each time is slow.' },
            { text: 'Walk only to the right and down', why: 'An island can also bend to the left or up.' }
          ],
          code: ['procedure walk(map, r, c, top, left, shape):', '  if (r, c) is outside the map or map[r][c] == 0:', '    return', '  map[r][c] = 0', '  append (r - top, c - left) to shape', '  walk(map, r - 1, c, top, left, shape)', '  walk(map, r + 1, c, top, left, shape)', '  walk(map, r, c - 1, top, left, shape)', '  walk(map, r, c + 1, top, left, shape)', 'procedure distinctIslands(map):', '  shapes = empty set', '  for each cell (r, c) of the map:', '    if map[r][c] == 1:', '      shape = empty list', '      walk(map, r, c, r, c, shape)', '      add shape to shapes', '  return number of shapes in shapes'],
          added: [1, 2, 3]
        }
      ],
      generateSteps({ map: given }) {
        const map = given.map((row) => [...row]);
        const R = map.length;
        const C = map[0].length;
        const steps = [];
        const shapes = [];
        const done = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: [], grid: cells(given, hot, done), trays: [tray('shapes', shapes)], vars: { different: shapes.length }, ...o });
        push({ say: 'No island has been visited yet. The set of shapes is empty.', pseudoLine: 10, cppLine: 18 });
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          if (!map[r][c]) continue;
          const own = [];
          const walk = (a, b) => {
            if (!map[a]?.[b]) return;
            map[a][b] = 0;
            own.push([a, b]);
            walk(a - 1, b);
            walk(a + 1, b);
            walk(a, b - 1);
            walk(a, b + 1);
          };
          walk(r, c);
          push({ say: `A new island begins at row ${r}, column ${c}. It has ${own.length} ${own.length === 1 ? 'cell' : 'cells'}.`, pseudoLine: [12, 13, 14], cppLine: [21, 22, 23] }, own);
          const shape = own.map(([a, b]) => `(${a - r},${b - c})`).join(' ');
          const old = shapes.includes(shape);
          const o = { say: `Measured from its first cell, its shape is ${shape}.`, pseudoLine: [3, 4], cppLine: [9, 10] };
          if (asks < 3 && shapes.length) {
            asks++;
            o.ask = ask(`The shape is ${shape}. How many shapes will the set hold after it is added?`, [shapes.length + (old ? 0 : 1), old ? 'This shape is there already.' : 'This shape is new.', true], [shapes.length + (old ? 1 : 0), old ? 'The same shape is there already.' : 'It differs from every shape in the set.'], [shapes.length + 2, 'One island adds at most one shape.']);
          }
          push(o, own);
          if (!old) shapes.push(shape);
          done.push(...own);
          push({ say: old ? 'The set holds this shape already, so nothing changes.' : 'This shape is new. Add it to the set.', pseudoLine: 15, cppLine: 24 }, own);
        }
        push({ say: `There ${shapes.length === 1 ? 'is 1 different island' : `are ${shapes.length} different islands`}.`, pseudoLine: 16, cppLine: 28, result: shapes.length });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing only the number of cells.',
    'Writing down rows and columns of the map instead of distances.',
    'Walking in a different order on each island. Equal shapes would then give different lists.'
  ],
  quiz: [
    {
      q: 'A map has five islands, and each is a single cell. How many different islands are there?',
      choices: [
        { text: '$1$', why: 'Each gives the list $(0,0)$.', right: true },
        { text: '$5$', why: 'They differ only in their place.' },
        { text: '$0$', why: 'There is one shape.' }
      ]
    },
    {
      q: 'One island is a row of three cells, another a column of three. Are they the same here?',
      choices: [
        { text: 'They are different', why: 'Turning is not allowed, only moving.', right: true },
        { text: 'They are the same', why: 'One would have to be turned.' },
        { text: 'That depends on where they lie', why: 'The place never matters.' }
      ]
    },
    {
      q: 'Why do equal islands always give equal lists?',
      choices: [
        { text: 'The first cell and the order of the four directions are found by the same rule each time', why: 'So the walk goes the same way over both.', right: true },
        { text: 'The set sorts the cells', why: 'The set compares whole lists, it does not change them.' },
        { text: 'All islands start in column $0$', why: 'They can start anywhere.' }
      ]
    }
  ],
  cost: {
    time: '$O(R \\cdot C \\cdot \\log(R \\cdot C))$',
    timeExplain: 'Each cell is walked over once. Comparing the lists in an ordered set adds the logarithm.',
    space: '$O(R \\cdot C)$',
    spaceExplain: 'All lists together hold each land cell at most once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-distinct-islands',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-distinct-islands'
  }
};
