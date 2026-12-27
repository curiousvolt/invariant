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
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: "dijkstra's-algorithm",
  topic: 'graphs',
  title: "Dijkstra's algorithm",
  summary: 'There are $n$ towns, and `edges` lists roads as [a, b, length]. Roads can be used in both directions. For each town, give the length of the shortest way from the town `src`. If a town cannot be reached, give $10^9$. No length is negative.',
  defaultInput: { n: 5, edges: [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 5], [2, 3, 8], [3, 4, 3]], src: 0 },
  extraInputs: [{ n: 2, edges: [[0, 1, 9]], src: 0 }, { n: 3, edges: [[0, 1, 1], [0, 2, 6], [1, 2, 3]], src: 2 }, { n: 3, edges: [[0, 1, 4]], src: 0 }],
  makeInput() {
    const n = 5;
    const len = () => 1 + Math.floor(Math.random() * 9);
    const edges = [];
    for (let v = 1; v < n; v++) edges.push([Math.floor(Math.random() * v), v, len()]);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (edges.length < 7 && Math.random() < 0.4 && !edges.some((e) => e[0] === a && e[1] === b)) edges.push([a, b, len()]);
    return { n, edges, src: Math.floor(Math.random() * n) };
  },
  expected({ n, edges, src }) {
    // shorten all ways as long as anything changes
    const dist = Array(n).fill(1e9);
    dist[src] = 0;
    for (let changed = true; changed; ) {
      changed = false;
      for (const [a, b, w] of [...edges, ...edges.map(([a, b, w]) => [b, a, w])]) if (dist[a] < 1e9 && dist[a] + w < dist[b]) { dist[b] = dist[a] + w; changed = true; }
    }
    return dist;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  if (shortest(2, {{0, 1, 9}}, 0) != vector<int>{0, 9} || shortest(3, {{0, 1, 1}, {0, 2, 6}, {1, 2, 3}}, 2) != vector<int>{4, 3, 0}) return 1;',
    '  if (shortest(4, {{0, 1, 1}, {0, 3, 2}, {1, 2, 4}, {2, 3, 3}}, 0) != vector<int>{0, 1, 5, 2} || shortest(3, {{0, 1, 0}}, 1) != vector<int>{0, 0, 1000000000}) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 8;',
    '    vector<vector<int>> edges;',
    '    vector<vector<int>> d(n, vector<int>(n, 1000000000));',
    '    for (int i = 0; i < n; ++i) d[i][i] = 0;',
    '    for (int k = rand() % 14; k > 0 && n > 1; --k) {',
    '      int a = rand() % n, b = rand() % n, w = rand() % 20;',
    '      if (a == b) continue;',
    '      edges.push_back({a, b, w});',
    '      if (w < d[a][b]) d[a][b] = d[b][a] = w;',
    '    }',
    '    for (int m = 0; m < n; ++m) for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) if (d[i][m] + d[m][j] < d[i][j]) d[i][j] = d[i][m] + d[m][j];',
    '    int src = rand() % n;',
    '    if (shortest(n, edges, src) != d[src]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When you plan a route on your phone, an improved version of this algorithm from $1959$ is at work.',
    uses: [
      { title: 'Finding routes', detail: 'The "length" can be metres, minutes or money. The algorithm stays the same.' },
      { title: 'Sending data', detail: 'Many routers use it to find the best path through a network.' }
    ]
  },
  story: {
    title: 'Water that flows through pipes',
    text: 'Imagine the roads as pipes. At time $0$ water starts in the town `src` and flows in all directions at the same speed. The time at which it arrives in a town is the length of the shortest way. The algorithm follows the water: it always goes on with the town that is reached next. When that town\'s turn has come, its distance is final. Any other way would have to pass through a town that is reached later, and no road can win time back, because no length is negative.'
  },
  guessFirst: {
    question: 'From the start there is a road of length $4$ to town A and one of length $1$ to town B. No other roads leave the start. Which distance is final already?',
    choices: ['That of A', 'That of both', 'That of B'],
    correctIndex: 2,
    explanation: 'Every other way to B begins with the road to A, and that alone is longer. But A might be reached more cheaply over B.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'search-nearest',
      name: 'Look for the nearest open town',
      wasteful: null,
      idea: 'Keep for each town the shortest length known so far. In each round take the nearest town that is not finished. Its distance is final. Then check for each of its roads whether the way over it is shorter than what the neighbour has.',
      hasCallStack: false,
      pseudo: [
        'procedure shortest(n, edges, src):',
        '  roads = array of size n filled with empty list',
        '  for each e in edges:',
        '    append [e[1], e[2]] to roads[e[0]]',
        '    append [e[0], e[2]] to roads[e[1]]',
        '  dist = array of size n filled with 1000000000',
        '  dist[src] = 0',
        '  closed = array of size n filled with false',
        '  for round from 1 to n:',
        '    u = -1',
        '    for v from 0 to n - 1:',
        '      if not closed[v] and (u == -1 or dist[v] < dist[u]):',
        '        u = v',
        '    closed[u] = true',
        '    for each road in roads[u]:',
        '      v = road[0]',
        '      if dist[u] + road[1] < dist[v]:',
        '        dist[v] = dist[u] + road[1]',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> shortest(int n, vector<vector<int>> edges, int src) {',
        '    vector<vector<vector<int>>> roads(n, vector<vector<int>>());',
        '    for (auto& e : edges) {',
        '        roads[e[0]].push_back({e[1], e[2]});',
        '        roads[e[1]].push_back({e[0], e[2]});',
        '    }',
        '    vector<int> dist(n, 1000000000);',
        '    dist[src] = 0;',
        '    vector<bool> closed(n, false);',
        '    for (int round = 1; round <= n; ++round) {',
        '        int u = -1;',
        '        for (int v = 0; v < n; ++v) {',
        '            if (!closed[v] && (u == -1 || dist[v] < dist[u])) {',
        '                u = v;',
        '            }',
        '        }',
        '        closed[u] = true;',
        '        for (auto& road : roads[u]) {',
        '            int v = road[0];',
        '            if (dist[u] + road[1] < dist[v]) {',
        '                dist[v] = dist[u] + road[1];',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'In which order are the towns finished?',
          answer: 'From near to far. The nearest open town is always next.',
          choices: [
            { text: 'From near to far', why: 'A shorter way to the nearest one cannot turn up later.', right: true },
            { text: 'In the order of their numbers', why: 'The numbers are only names.' },
            { text: 'Those with the most roads first', why: 'The number of roads says nothing about the distance.' }
          ],
          code: ['finish the towns from near to far, and let each one shorten the ways to its neighbours'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'What does one round do?',
          answer: 'It finishes one town and looks at its roads.',
          choices: [
            { text: 'It finishes one town', why: 'After $n$ rounds all are finished.', right: true },
            { text: 'It follows one way from start to end', why: 'The ways grow in all directions at the same time.' },
            { text: 'It looks at one road', why: 'All roads of the town are looked at together.' }
          ],
          code: ['repeat n times:', '  take the nearest open town u', '  close it', '  check all roads that leave u'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Town $u$ has the distance $6$, and a road of length $3$ leads to $v$. For $v$ the best so far is $10$. What do you do?',
          answer: 'Write $9$. The way over $u$ is shorter.',
          choices: [
            { text: 'Write $9$', why: '$6 + 3 < 10$. This step is called relaxing.', right: true },
            { text: 'Leave $10$', why: 'The new way is shorter.' },
            { text: 'Write $3$', why: 'The way to $u$ has to be walked too.' }
          ],
          code: ['repeat n times:', '  take the nearest open town u', '  close it', '  for each road from u to v:', '    if dist[u] + length < dist[v]:', '      dist[v] = dist[u] + length'],
          added: [3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which distances do you know at the very start?',
          answer: 'Only that of `src`: it is $0$. All others get a huge number.',
          choices: [
            { text: 'Only that of `src`, it is $0$', why: 'Every real way is shorter than the huge number.', right: true },
            { text: 'Those of the neighbours of `src`', why: 'They are found in the first round, and they may still get shorter.' },
            { text: 'All are $0$', why: 'Then nothing could ever get shorter.' }
          ],
          code: ['roads = for each town the list of its roads', 'dist = array of size n filled with 1000000000', 'dist[src] = 0', 'closed = array of size n filled with false', 'for round from 1 to n:', '  take the nearest open town u', '  closed[u] = true', '  for each road from u to v:', '    if dist[u] + length < dist[v]:', '      dist[v] = dist[u] + length', 'return dist'],
          added: [0, 1, 2, 3, 6, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you find the nearest open town?',
          answer: 'Go through all towns, skip the closed ones, and keep the one with the smallest distance.',
          choices: [
            { text: 'The smallest `dist` among the open ones', why: 'With $u = -1$ you note that none has been found yet.', right: true },
            { text: 'The smallest `dist` of all', why: 'That would be `src` in every round.' },
            { text: 'The neighbour with the shortest road', why: 'The whole way from `src` counts, not the last road.' }
          ],
          code: ['roads = for each town the list of its roads', 'dist = array of size n filled with 1000000000', 'dist[src] = 0', 'closed = array of size n filled with false', 'for round from 1 to n:', '  u = -1', '  for v from 0 to n - 1:', '    if not closed[v] and (u == -1 or dist[v] < dist[u]):', '      u = v', '  closed[u] = true', '  for each road in roads[u]:', '    v = road[0]', '    if dist[u] + road[1] < dist[v]:', '      dist[v] = dist[u] + road[1]', 'return dist'],
          added: [5, 6, 7, 8, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What would go wrong if a road could have a negative length?',
          answer: 'A closed town could still get a shorter way later. Its distance would not be final.',
          choices: [
            { text: 'A closed town could get a shorter way later', why: 'Then you need another algorithm, Bellman-Ford.', right: true },
            { text: 'The sums would get too large', why: 'They would get smaller.' },
            { text: 'Nothing', why: 'The whole reasoning rests on roads that never win anything back.' }
          ],
          code: ['procedure shortest(n, edges, src):', '  roads = array of size n filled with empty list', '  for each e in edges:', '    append [e[1], e[2]] to roads[e[0]]', '    append [e[0], e[2]] to roads[e[1]]', '  dist = array of size n filled with 1000000000', '  dist[src] = 0', '  closed = array of size n filled with false', '  for round from 1 to n:', '    u = -1', '    for v from 0 to n - 1:', '      if not closed[v] and (u == -1 or dist[v] < dist[u]):', '        u = v', '    closed[u] = true', '    for each road in roads[u]:', '      v = road[0]', '      if dist[u] + road[1] < dist[v]:', '        dist[v] = dist[u] + road[1]', '  return dist'],
          added: [0, 1, 2, 3, 4]
        }
      ],
      generateSteps({ n, edges, src }) {
        const dist = Array(n).fill(1e9);
        const closed = [];
        const steps = [];
        let asks = 0;
        const push = (o, opt = {}) => steps.push({ items: [], graph: drawRoads(n, edges, dist, { done: closed, ...opt }), trays: [{ label: 'dist', items: dist.map((d, i) => ({ id: `d${i}`, val: far(d) })), active: opt.active || [] }], ...o });
        dist[src] = 0;
        push({ say: `Under each town stands the best length so far. Town ${src} has 0, all others are not reached yet.`, vars: { src }, pseudoLine: [1, 2, 3, 4, 5, 6, 7], cppLine: [4, 5, 6, 7, 9, 10, 11] }, { active: [src] });
        for (let round = 1; round <= n; round++) {
          const open = dist.map((_, i) => i).filter((i) => !closed.includes(i));
          const u = open.reduce((a, b) => (dist[b] < dist[a] ? b : a));
          const others3 = open.filter((i) => i !== u && dist[i] > dist[u]);
          if (asks < 3 && round > 1 && dist[u] < 1e9 && others3.length > 1) {
            asks++;
            const reached = others3.filter((i) => dist[i] < 1e9);
            const wrong = [...reached, ...others3.filter((i) => dist[i] >= 1e9)].slice(0, 2);
            push({
              say: 'Which town is finished next?',
              ask: { q: `Open towns: ${open.map((i) => `${i} (${far(dist[i])})`).join(', ')}. Which one is closed next?`, choices: [
                { text: `Town ${u}`, why: `${dist[u]} is the smallest. No way over another open town can be shorter.`, right: true },
                ...wrong.map((i) => ({ text: `Town ${i}`, why: dist[i] < 1e9 ? `Its ${dist[i]} is larger than ${dist[u]}, and it may still get smaller.` : 'It has not been reached yet.' }))
              ] },
              vars: { round }, pseudoLine: [8, 9], cppLine: [12, 13]
            });
          }
          if (dist[u] >= 1e9) {
            closed.push(u);
            push({ say: `Town ${u} cannot be reached. Nothing changes any more.`, vars: { round, u }, pseudoLine: [10, 11, 12, 13], cppLine: [14, 15, 16, 19] }, { active: [u] });
            continue;
          }
          push({ say: `Town ${u} is the nearest open one. Its distance ${dist[u]} is final.`, vars: { round, u }, pseudoLine: [10, 11, 12, 13], cppLine: [14, 15, 16, 19] }, { active: [u] });
          closed.push(u);
          const now = [];
          const news = [];
          edges.forEach(([a, b, w], id) => {
            if (a !== u && b !== u) return;
            now.push(id);
            const v = a === u ? b : a;
            if (dist[u] + w < dist[v]) { news.push(`${v} gets ${dist[u]} + ${w} = ${dist[u] + w}`); dist[v] = dist[u] + w; }
          });
          push({ say: news.length ? `Check its roads: ${news.join(', ')}.` : 'Check its roads: nothing gets shorter.', vars: { round, u }, pseudoLine: news.length ? [14, 15, 16, 17] : [14, 15, 16], cppLine: news.length ? [20, 21, 22, 23] : [20, 21, 22] }, { active: [u], now });
        }
        push({ say: 'All towns are closed. All distances are final.', vars: { src }, pseudoLine: 18, cppLine: 27, result: [...dist] });
        return steps;
      }
    },
    {
      id: 'heap',
      name: 'Let a heap find the nearest town',
      wasteful: 'In each round the first way goes through all towns to find the nearest one. With $10000$ towns that makes $100$ million looks, even if there are only a few roads.',
      idea: 'Whenever a town gets a shorter way, push the pair (length, town) onto a min-heap. The top is always the nearest one. A town can lie in the heap several times. Old entries, with a length that is no longer the best, are skipped.',
      hasCallStack: false,
      pseudo: [
        'procedure shortest(n, edges, src):',
        '  roads = array of size n filled with empty list',
        '  for each e in edges:',
        '    append [e[1], e[2]] to roads[e[0]]',
        '    append [e[0], e[2]] to roads[e[1]]',
        '  dist = array of size n filled with 1000000000',
        '  dist[src] = 0',
        '  heap = empty min-heap',
        '  push (0, src) onto heap',
        '  while heap is not empty:',
        '    pop the smallest (d, u) from heap',
        '    if d > dist[u]:',
        '      continue',
        '    for each road in roads[u]:',
        '      v = road[0]',
        '      if d + road[1] < dist[v]:',
        '        dist[v] = d + road[1]',
        '        push (dist[v], v) onto heap',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        'using namespace std;',
        '',
        'vector<int> shortest(int n, vector<vector<int>> edges, int src) {',
        '    vector<vector<vector<int>>> roads(n, vector<vector<int>>());',
        '    for (auto& e : edges) {',
        '        roads[e[0]].push_back({e[1], e[2]});',
        '        roads[e[1]].push_back({e[0], e[2]});',
        '    }',
        '    vector<int> dist(n, 1000000000);',
        '    dist[src] = 0;',
        '    priority_queue<vector<int>, vector<vector<int>>, greater<vector<int>>> heap;',
        '    heap.push({0, src});',
        '    while (!heap.empty()) {',
        '        int d = heap.top()[0];',
        '        int u = heap.top()[1];',
        '        heap.pop();',
        '        if (d > dist[u]) {',
        '            continue;',
        '        }',
        '        for (auto& road : roads[u]) {',
        '            int v = road[0];',
        '            if (d + road[1] < dist[v]) {',
        '                dist[v] = d + road[1];',
        '                heap.push({dist[v], v});',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which tool always gives you the smallest of many values quickly?',
          answer: 'A min-heap.',
          choices: [
            { text: 'A min-heap', why: 'The smallest lies on top, and adding and removing are quick.', right: true },
            { text: 'A stack', why: 'It gives you the newest value.' },
            { text: 'A sorted list that is sorted anew each time', why: 'That is slower than looking through all towns.' }
          ],
          code: ['keep the reached towns in a min-heap by distance, and always take the top'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How long does the loop run?',
          answer: 'Until the heap is empty. Then no reached town is left.',
          choices: [
            { text: 'Until the heap is empty', why: 'Towns that were never reached never got in.', right: true },
            { text: 'Exactly $n$ times', why: 'A town can be in the heap several times, or never.' },
            { text: 'Until the last town is closed', why: 'It may be impossible to reach it.' }
          ],
          code: ['while heap is not empty:', '  pop the smallest (d, u) from heap', '  check all roads that leave u'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A neighbour $v$ has just got a shorter way. What else must happen?',
          answer: 'Push it onto the heap with its new length.',
          choices: [
            { text: 'Push it with the new length', why: 'Otherwise its turn would come too late or never.', right: true },
            { text: 'Change its old entry in the heap', why: 'The usual heap has no way to find an entry inside it.' },
            { text: 'Close it', why: 'It may get an even shorter way.' }
          ],
          code: ['while heap is not empty:', '  pop the smallest (d, u) from heap', '  for each road from u to v:', '    if d + length < dist[v]:', '      dist[v] = d + length', '      push (dist[v], v) onto heap'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does the length stand first in the pair?',
          answer: 'Pairs are compared by their first part, and the nearest town must be on top.',
          choices: [
            { text: 'Pairs are compared by their first part', why: 'With the town in front you would get the one with the smallest number.', right: true },
            { text: 'It is only a habit', why: 'The other order gives wrong results.' },
            { text: 'Because lengths are larger than town numbers', why: 'The size does not matter here.' }
          ],
          code: ['roads = for each town the list of its roads', 'dist = array of size n filled with 1000000000', 'dist[src] = 0', 'heap = empty min-heap', 'push (0, src) onto heap', 'while heap is not empty:', '  pop the smallest (d, u) from heap', '  for each road from u to v:', '    if d + length < dist[v]:', '      dist[v] = d + length', '      push (dist[v], v) onto heap', 'return dist'],
          added: [0, 1, 2, 3, 4, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'You pop $(9, u)$, but `dist[u]` is $6$. What does that mean?',
          answer: 'It is an old entry. The town has been handled with $6$, so skip this one.',
          choices: [
            { text: 'It is an old entry, skip it', why: 'A shorter way was found after this entry had been pushed.', right: true },
            { text: '`dist[u]` has to become $9$', why: '$6$ is shorter.' },
            { text: 'There is a mistake', why: 'It is normal, since old entries stay in the heap.' }
          ],
          code: ['roads = for each town the list of its roads', 'dist = array of size n filled with 1000000000', 'dist[src] = 0', 'heap = empty min-heap', 'push (0, src) onto heap', 'while heap is not empty:', '  pop the smallest (d, u) from heap', '  if d > dist[u]:', '    continue', '  for each road from u to v:', '    if d + length < dist[v]:', '      dist[v] = d + length', '      push (dist[v], v) onto heap', 'return dist'],
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens to a town that cannot be reached?',
          answer: 'It never gets into the heap and keeps the $10^9$.',
          choices: [
            { text: 'It keeps the $10^9$', why: 'That is just what the task asks for.', right: true },
            { text: 'It is popped last', why: 'It is never pushed.' },
            { text: 'The loop never ends', why: 'The heap gets empty all the same.' }
          ],
          code: ['procedure shortest(n, edges, src):', '  roads = array of size n filled with empty list', '  for each e in edges:', '    append [e[1], e[2]] to roads[e[0]]', '    append [e[0], e[2]] to roads[e[1]]', '  dist = array of size n filled with 1000000000', '  dist[src] = 0', '  heap = empty min-heap', '  push (0, src) onto heap', '  while heap is not empty:', '    pop the smallest (d, u) from heap', '    if d > dist[u]:', '      continue', '    for each road in roads[u]:', '      v = road[0]', '      if d + road[1] < dist[v]:', '        dist[v] = d + road[1]', '        push (dist[v], v) onto heap', '  return dist'],
          added: [5]
        }
      ],
      generateSteps({ n, edges, src }) {
        const dist = Array(n).fill(1e9);
        const closed = [];
        const steps = [];
        let heap = [];
        let asks = 0;
        let made = 0;
        const sort = () => heap.sort((a, b) => a.d - b.d || a.u - b.u);
        const push = (o, opt = {}, hot = []) => steps.push({ items: [], graph: drawRoads(n, edges, dist, { done: closed, ...opt }), trays: [{ label: 'heap', items: heap.map((h) => ({ id: `h${h.id}`, val: `${h.d}: ${h.u}` })), active: hot }], ...o });
        dist[src] = 0;
        heap.push({ d: 0, u: src, id: made++ });
        push({ say: `The heap holds one entry: length 0 for town ${src}. It is drawn sorted here, as length: town.`, vars: { src }, pseudoLine: [1, 2, 3, 4, 5, 6, 7, 8], cppLine: [5, 6, 7, 8, 10, 11, 12, 13] }, { active: [src] });
        while (heap.length) {
          const { d, u } = heap[0];
          if (d > dist[u]) {
            if (asks < 3) {
              asks++;
              push({
                say: `On top lies ${d}: ${u}.`,
                ask: { q: `The top says length ${d} for town ${u}, but its best length is ${dist[u]}. What now?`, choices: [
                  { text: 'Skip this entry', why: 'It is old. The town was handled with the shorter length.', right: true },
                  { text: `Set the length of ${u} to ${d}`, why: `${dist[u]} is shorter.` },
                  { text: `Check the roads of ${u} once more`, why: 'With a longer way nothing can get shorter.' }
                ] },
                vars: { d, u }, pseudoLine: 9, cppLine: 14
              }, { active: [u] }, [0]);
            }
            heap = heap.slice(1);
            push({ say: `${d} is longer than ${dist[u]}. Drop the old entry.`, vars: { d, u }, pseudoLine: [10, 11, 12], cppLine: [15, 16, 17, 18, 19] }, { active: [u] });
            continue;
          }
          const roads = edges.map(([a, b, w], id) => ({ id, v: a === u ? b : b === u ? a : -1, w })).filter((r) => r.v >= 0);
          const good = roads.find((r) => dist[r.v] < 1e9 && d + r.w < dist[r.v]);
          if (asks < 2 && good) {
            asks++;
            push({
              say: `Town ${u} is on top, with the length ${d}.`,
              ask: { q: `The road from ${u} to ${good.v} has the length ${good.w}. Town ${good.v} has ${dist[good.v]} so far. What does it get?`, choices: [
                { text: `${d + good.w}`, why: `${d} + ${good.w} is less than ${dist[good.v]}.`, right: true },
                ...others(d + good.w, [[dist[good.v], 'The way over this town is shorter.'], [good.w, `The way to ${u} counts too.`], [dist[good.v] + good.w, `Start from the length of town ${u}, not of ${good.v}.`]])
              ] },
              vars: { d, u }, pseudoLine: [9, 10], cppLine: [14, 15, 16]
            }, { active: [u], now: [good.id] }, [0]);
          }
          heap = heap.slice(1);
          closed.push(u);
          const news = [];
          for (const r of roads) if (d + r.w < dist[r.v]) { dist[r.v] = d + r.w; heap.push({ d: dist[r.v], u: r.v, id: made++ }); news.push(`${r.v} gets ${dist[r.v]}`); }
          sort();
          push({ say: `Take ${d}: ${u}. ${news.length ? `${news.join(', ')}. Push ${news.length === 1 ? 'it' : 'them'}.` : 'Nothing gets shorter.'}`, vars: { d, u }, pseudoLine: news.length ? [10, 11, 13, 14, 15, 16, 17] : [10, 11, 13, 14, 15], cppLine: news.length ? [15, 16, 17, 18, 21, 22, 23, 24, 25] : [15, 16, 17, 18, 21, 22, 23] }, { active: [u], now: roads.map((r) => r.id) });
        }
        push({ say: 'The heap is empty. All distances are final.', vars: { src }, pseudoLine: [9, 18], cppLine: [14, 29], result: [...dist] });
        return steps;
      }
    }
  ],
  slips: [
    'Marking a town as finished when it is pushed. It is finished only when it is popped.',
    'Forgetting that a road can be used in both directions.',
    'Putting the town before the length in the pair, so that the heap sorts by town.'
  ],
  quiz: [
    {
      q: 'All roads have the same length. Which simpler algorithm gives the same result?',
      choices: [
        { text: 'Breadth-first search with a queue', why: 'The towns come out from near to far by themselves.', right: true },
        { text: 'Depth-first search', why: 'It may reach a town first by a long way.' },
        { text: 'Sorting the roads', why: 'All lengths are equal, so that says nothing.' }
      ]
    },
    {
      q: 'You want the way itself and not only its length. What do you add?',
      choices: [
        { text: 'For each town, note from where its best way came', why: 'Then walk back from the goal to `src`.', right: true },
        { text: 'A list of all ways', why: 'There can be a huge number of them.' },
        { text: 'Nothing, the order in which the towns are closed is the way', why: 'Closed towns can lie in quite different directions.' }
      ]
    },
    {
      q: 'You need only the distance to one town `t`. When may you stop?',
      choices: [
        { text: 'When `t` is popped from the heap', why: 'Then its distance is final.', right: true },
        { text: 'When `t` is pushed for the first time', why: 'A shorter way may still be found.' },
        { text: 'Only at the very end', why: 'It is right, but does more than needed.' }
      ]
    }
  ],
  cost: {
    time: '$O(E \\log V)$',
    timeExplain: 'With $V$ towns and $E$ roads, each road can push one entry in each direction. Searching all towns each time takes $O(V^2 + E)$.',
    space: '$O(V + E)$',
    spaceExplain: 'The lists of roads, the distances and the heap.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/dijkstra's-algorithm",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/dijkstras-algorithm'
  }
};
