// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// Nodes stand on an oval, so no road runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
const far = (d) => (d >= 1e9 ? '∞' : d);
const drawRoads = (n, edges, dist, { directed = false, first = 0, active = [], done = [], now = [], used = [] } = {}) => ({
  layout: 'free',
  directed,
  nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i + first, tag: String(far(dist[i])), ...spot(i, n) })),
  edges: edges.map(([a, b, w], id) => ({ from: `v${a - first}`, to: `v${b - first}`, label: w, tone: now.includes(id) ? 'clay' : used.includes(id) ? 'sage' : '' })),
  active: active.map((i) => `v${i}`),
  done: done.map((i) => `v${i}`)
});

export default {
  slug: 'find-the-city-with-the-smallest-number-of-neighbors',
  topic: 'graphs',
  title: 'Find the city with the smallest number of neighbors',
  summary: 'There are $n$ cities and roads that can be used both ways, each with a length. For each city, count the other cities that can be reached within a given limit. Find the city with the smallest count. If several have it, take the one with the largest number.',
  defaultInput: { n: 5, roads: [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1], [3, 4, 3]], limit: 4 },
  extraInputs: [{ n: 1, roads: [], limit: 3 }, { n: 3, roads: [], limit: 5 }, { n: 5, roads: [[0, 1, 2], [0, 4, 8], [1, 2, 3], [1, 4, 2], [2, 3, 1], [3, 4, 1]], limit: 2 }],
  makeInput() {
    const n = 5;
    const roads = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.5) roads.push([a, b, 1 + Math.floor(Math.random() * 7)]);
    return { n, roads, limit: 3 + Math.floor(Math.random() * 5) };
  },
  expected({ n, roads, limit }) {
    const reach = Array.from({ length: n }, (_, s) => {
      const d = Array(n).fill(Infinity);
      d[s] = 0;
      for (let k = 0; k < n; k++) for (const [a, b, w] of roads) {
        d[b] = Math.min(d[b], d[a] + w);
        d[a] = Math.min(d[a], d[b] + w);
      }
      return d.filter((x) => x <= limit).length;
    });
    return reach.lastIndexOf(Math.min(...reach));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 8, limit = rand() % 25;',
    '    vector<vector<int>> e;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 2) e.push_back({a, b, 1 + rand() % 15});',
    '    int best = 1000, want = -1;',
    '    for (int s = 0; s < n; ++s) {',
    '      vector<int> d(n, 1000000);',
    '      d[s] = 0;',
    '      for (int k = 0; k < n; ++k) for (auto& x : e) {',
    '        d[x[1]] = min(d[x[1]], d[x[0]] + x[2]);',
    '        d[x[0]] = min(d[x[0]], d[x[1]] + x[2]);',
    '      }',
    '      int c = 0;',
    '      for (int x : d) c += x <= limit;',
    '      if (c <= best) { best = c; want = s; }',
    '    }',
    '    if (quietCity(n, e, limit) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You want to live in the quietest city: the one from which the fewest others are near. How do you find it?',
    uses: [
      { title: 'Choosing a place', detail: 'Which warehouse can reach the most shops within an hour? Turn the comparison round and it is the same task.' },
      { title: 'Weak points', detail: 'Places with few near neighbours need more help when something goes wrong.' }
    ]
  },
  story: {
    title: 'All distances first',
    text: 'A road is not everything: you can also drive over other cities. So first find the shortest way between every two cities. Then the rest is counting: in each row of the table, how many values are within the limit? The row with the fewest wins.'
  },
  guessFirst: {
    question: 'Cities $2$ and $4$ both reach only one other city, and all the others reach more. Which one is the answer?',
    choices: ['$2$', '$4$', 'Either of them'],
    correctIndex: 1,
    explanation: 'The task says: with equal counts, take the larger number.'
  },
  onlyOneNote: 'Searching from each city with a heap is faster when there are few roads. With at most $100$ cities the table of all distances is simpler.',
  approaches: [
    {
      id: 'table-then-count',
      name: 'Fill the table, then count',
      wasteful: null,
      idea: 'Find all distances with the method that allows one more stop at a time. Then count in each row and keep the smallest count, letting later cities win when equal.',
      hasCallStack: false,
      pseudo: [
        'procedure quietCity(n, roads, limit):',
        '  dist = table n x n, 0 on the diagonal, else infinity',
        '  for each road (a, b, w):',
        '    dist[a][b] = w and dist[b][a] = w',
        '  for k from 0 to n - 1:',
        '    for i from 0 to n - 1:',
        '      for j from 0 to n - 1:',
        '        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])',
        '  best = n + 1',
        '  city = -1',
        '  for i from 0 to n - 1:',
        '    near = how many j != i have dist[i][j] <= limit',
        '    if near <= best:',
        '      best = near',
        '      city = i',
        '  return city'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int quietCity(int n, const vector<vector<int>>& roads, int limit) {',
        '    const int FAR = 1000000000;',
        '    vector<vector<int>> dist(n, vector<int>(n, FAR));',
        '    for (int i = 0; i < n; i++) {',
        '        dist[i][i] = 0;',
        '    }',
        '    for (const vector<int>& r : roads) {',
        '        dist[r[0]][r[1]] = r[2];',
        '        dist[r[1]][r[0]] = r[2];',
        '    }',
        '    for (int k = 0; k < n; k++) {',
        '        for (int i = 0; i < n; i++) {',
        '            for (int j = 0; j < n; j++) {',
        '                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);',
        '            }',
        '        }',
        '    }',
        '    int best = n + 1;',
        '    int city = -1;',
        '    for (int i = 0; i < n; i++) {',
        '        int near = 0;',
        '        for (int j = 0; j < n; j++) {',
        '            if (j != i && dist[i][j] <= limit) {',
        '                near++;',
        '            }',
        '        }',
        '        if (near <= best) {',
        '            best = near;',
        '            city = i;',
        '        }',
        '    }',
        '    return city;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When does city $j$ count for city $i$?',
          answer: 'When the shortest way between them is within the limit.',
          choices: [
            { text: 'If the shortest distance is at most the limit', why: 'The way may lead over other cities.', right: true },
            { text: 'If there is a road between them', why: 'The road can be too long, or a way over others can be short.' },
            { text: 'If the road between them is within the limit', why: 'Ways over other cities count too.' }
          ],
          code: ['j is near i when the shortest distance is at most the limit'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two parts does the work have?',
          answer: 'Find all distances, then count in each row.',
          choices: [
            { text: 'First the table, then the counting', why: 'Counting needs final distances.', right: true },
            { text: 'Count while the table is being filled', why: 'A later stop may still make a way short enough.' },
            { text: 'Sort the roads, then count', why: 'Single roads are not enough.' }
          ],
          code: ['find the shortest distance between every two cities', 'count the near cities for each city and take the smallest count'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How is the table filled?',
          answer: 'Allow one more stop $k$ at a time, and check every pair.',
          choices: [
            { text: '`min(dist[i][j], dist[i][k] + dist[k][j])` for all pairs', why: 'It is the same three loops as for all shortest ways.', right: true },
            { text: 'Add up all roads of a city', why: 'That is no distance.' },
            { text: 'Go over all pairs once, without stops', why: 'Only direct roads would count.' }
          ],
          code: ['for each stop k, for each pair i, j:', '  dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])', 'for each city: count the near cities; keep the smallest count'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you remember while counting?',
          answer: 'The smallest count so far and the city it belongs to.',
          choices: [
            { text: '`best` and `city`', why: 'With `best` larger than any count at first.', right: true },
            { text: 'All counts, to sort them', why: 'It works, but two variables are enough.' },
            { text: 'Only the city', why: 'You could not compare the next one.' }
          ],
          code: ['procedure quietCity(n, roads, limit):', '  dist = table n x n, 0 on the diagonal, else infinity', '  for each road (a, b, w):', '    dist[a][b] = w and dist[b][a] = w', '  for k from 0 to n - 1:', '    for i from 0 to n - 1:', '      for j from 0 to n - 1:', '        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])', '  best = n + 1', '  city = -1', 'for each city i: count the near cities; keep the smallest count'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'Two cities have the same count. How does the later one win?',
          answer: 'Compare with "at most" and not with "less".',
          choices: [
            { text: '`near <= best`', why: 'Cities come in rising order, so the last one stays.', right: true },
            { text: '`near < best`', why: 'Then the first one would stay.' },
            { text: 'Compare the numbers of the cities as well', why: 'Not needed, because they come in rising order.' }
          ],
          code: ['procedure quietCity(n, roads, limit):', '  dist = table n x n, 0 on the diagonal, else infinity', '  for each road (a, b, w):', '    dist[a][b] = w and dist[b][a] = w', '  for k from 0 to n - 1:', '    for i from 0 to n - 1:', '      for j from 0 to n - 1:', '        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])', '  best = n + 1', '  city = -1', '  for i from 0 to n - 1:', '    near = how many j != i have dist[i][j] <= limit', '    if near <= best:', '      best = near', '      city = i', '  return city'],
          added: [10, 11, 12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A city has no road at all. What is its count?',
          answer: '$0$. It is a very good candidate.',
          choices: [
            { text: '$0$', why: 'All its distances are infinite.', right: true },
            { text: 'It is left out', why: 'The task counts every city.' },
            { text: '$n - 1$', why: 'Infinity is not within any limit.' }
          ],
          code: ['procedure quietCity(n, roads, limit):', '  dist = table n x n, 0 on the diagonal, else infinity', '  for each road (a, b, w):', '    dist[a][b] = w and dist[b][a] = w', '  for k from 0 to n - 1:', '    for i from 0 to n - 1:', '      for j from 0 to n - 1:', '        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])', '  best = n + 1', '  city = -1', '  for i from 0 to n - 1:', '    near = how many j != i have dist[i][j] <= limit', '    if near <= best:', '      best = near', '      city = i', '  return city'],
          added: [11]
        }
      ],
      generateSteps({ n, roads, limit }) {
        const dist = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 0 : Infinity)));
        for (const [a, b, w] of roads) dist[a][b] = dist[b][a] = w;
        const steps = [];
        const show = (x) => (x === Infinity ? '·' : x);
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells([['', ...dist.map((_, j) => j)], ...dist.map((row, i) => [i, ...row.map(show)])], hot.map(([i, j]) => [i + 1, j + 1]), from.map(([i, j]) => [i + 1, j + 1])), vars: { limit }, ...o });
        steps.push({ items: [], graph: drawRoads(n, roads, Array(n).fill(' '), {}), vars: { limit }, say: `These are the cities and roads. The limit is ${limit}.`, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7, 8, 10, 11, 12] });
        push({ say: 'The same as a table: the row is the start, the column is the goal. A dot means that no way is known.', pseudoLine: [1, 2, 3], cppLine: [5, 6, 7, 8, 10, 11, 12] });
        for (let k = 0; k < n; k++) {
          const hot = [];
          const old = dist.map((row) => [...row]);
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
            hot.push([i, j]);
          }
          const line = dist.flatMap((_, x) => (x === k ? [] : [[k, x], [x, k]]));
          const first = hot.find(([i, j]) => i < j);
          push({ say: first ? `Allow stops in city ${k}. ${hot.length} values get smaller, for example ${first.join(' to ')}: ${old[first[0]][k]} + ${old[k][first[1]]} = ${dist[first[0]][first[1]]}.` : `Allow stops in city ${k}. Nothing gets smaller.`, pseudoLine: 4, cppLine: 14 }, hot, line);
        }
        push({ say: 'All distances are final. Now count in each row.', pseudoLine: [8, 9], cppLine: [21, 22] });
        let best = n + 1;
        let city = -1;
        for (let i = 0; i < n; i++) {
          const hot = dist[i].map((_, j) => [i, j]).filter(([, j]) => j !== i && dist[i][j] <= limit);
          const near = hot.length;
          if (asks < 3 && i) {
            asks++;
            push({ say: `Now the row of city ${i}.`, pseudoLine: [10, 11], cppLine: [23, 24, 25, 26, 27], ask: ask(`The distances from city ${i} to the others are ${dist[i].filter((_, j) => j !== i).map(show).join(', ')}. The limit is ${limit}. How many cities are near?`, [near, `Count the values that are at most ${limit}.`, true], [near + 1, 'The city itself does not count.'], [Math.max(0, near - 1), 'A value equal to the limit counts too.'], [near + 2, `Count the values that are at most ${limit}.`]) }, dist[i].map((_, j) => [i, j]).filter(([, j]) => j !== i));
          }
          const good = near <= best;
          push({ say: `City ${i} has ${near} near ${near === 1 ? 'city' : 'cities'}. ${good ? (best > n ? 'That is the first count.' : near < best ? 'That is fewer than before, so keep it.' : 'That is equal, and the later city wins.') : `City ${city} with ${best} stays.`}`, ...(good ? { pseudoLine: [12, 13, 14], cppLine: [30, 31, 32] } : { pseudoLine: [10, 11], cppLine: [23, 24, 25, 26, 27] }) }, hot);
          if (good) {
            best = near;
            city = i;
          }
        }
        push({ say: `City ${city} is the answer, with ${best} near ${best === 1 ? 'city' : 'cities'}.`, pseudoLine: 15, cppLine: 35, result: city });
        return steps;
      }
    }
  ],
  slips: [
    'Counting only cities with a direct road.',
    'Using "less than" when counts are equal. The first city would then stay.',
    'Counting the city itself.'
  ],
  quiz: [
    {
      q: 'Would it be a mistake to count the city itself in every row?',
      choices: [
        { text: 'The answer would stay the same', why: 'Each count grows by exactly $1$.', right: true },
        { text: 'A different city would win', why: 'All counts shift together.' },
        { text: 'The counts would be infinite', why: 'The distance to itself is $0$.' }
      ]
    },
    {
      q: 'Infinity is stored as $10^9$. Can the sum of two overflow an `int`?',
      choices: [
        { text: 'It cannot', why: '$2 \\cdot 10^9$ is just below the largest `int`, about $2.147 \\cdot 10^9$.', right: true },
        { text: 'It can', why: 'It fits, but only just.' },
        { text: 'Sums of infinities never appear', why: 'They do, whenever both halves are missing.' }
      ]
    },
    {
      q: 'The limit is larger than every distance and all cities hang together. Which city wins?',
      choices: [
        { text: 'The last one, $n - 1$', why: 'All counts are $n - 1$, so the largest number wins.', right: true },
        { text: 'City $0$', why: 'With equal counts the later one wins.' },
        { text: 'None', why: 'There is always an answer.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: 'Three loops for the distances. Counting takes only $n^2$ steps more.',
    space: '$O(n^2)$',
    spaceExplain: 'The table with all distances.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-city-with-the-smallest-number-of-neighbors',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/find-city-smallest-number-neighbors-threshold-distance'
  }
};
