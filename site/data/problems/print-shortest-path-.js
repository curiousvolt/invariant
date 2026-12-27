// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
// Nodes 1 to n stand on an oval, so no edge runs through a third node.
const spot = (v, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * (v - 1)) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * (v - 1)) / n)) });

// All ways from 1 to n that visit no node twice, as [length, ...nodes], the shortest first.
const ways = (n, edges) => {
  const out = [];
  const go = (way, sum) => {
    const u = way.at(-1);
    if (u === n) out.push([sum, ...way]);
    else for (const [a, b, w] of edges) for (const [x, y] of [[a, b], [b, a]]) if (x === u && !way.includes(y)) go([...way, y], sum + w);
  };
  go([1], 0);
  return out.sort((x, y) => x[0] - y[0]);
};

const plan = [
  'procedure shortestPath(n, edges):',
  '  adj = neighbours of each node with the lengths',
  '  dist = infinity for each node, dist[1] = 0, parent = empty',
  '  heap = min-heap with (0, 1)',
  '  while heap is not empty:',
  '    (d, u) = take the smallest out of heap',
  '    if d > dist[u]: continue',
  '    for each (v, w) in adj[u]:',
  '      if d + w < dist[v]: dist[v] = d + w, parent[v] = u, add (dist[v], v) to heap',
  '  if dist[n] is infinity: return [-1]',
  '  path = [n]',
  '  while the first node of path is not 1: put its parent in front',
  '  return [dist[n]] + path'
];

export default {
  slug: 'print-shortest-path-',
  topic: 'graphs',
  title: 'Print Shortest Path',
  summary: 'A map has the towns $1$ to $n$ and roads `[a, b, length]` that can be used in both directions. Find the shortest way from town $1$ to town $n$ and return its length, followed by the towns on it. If there is no way, return `[-1]`. If several ways are equally short, any of them will do.',
  defaultInput: { n: 5, edges: [[1, 2, 2], [2, 5, 5], [2, 3, 4], [1, 4, 1], [4, 3, 3], [3, 5, 1]] },
  extraInputs: [{ n: 4, edges: [[1, 2, 2], [3, 4, 1]] }, { n: 2, edges: [[1, 2, 7]] }, { n: 3, edges: [[1, 3, 9], [1, 2, 3], [2, 3, 4]] }],
  makeInput() {
    for (;;) {
      const n = 4 + Math.floor(Math.random() * 3);
      const all = [];
      for (let a = 1; a <= n; a++) for (let b = a + 1; b <= n; b++) all.push([a, b, 1 + Math.floor(Math.random() * 9)]);
      const edges = all.sort(() => Math.random() - 0.5).slice(0, n + 1);
      const list = ways(n, edges);
      if (list.length > 1 ? list[0][0] !== list[1][0] : list.length || Math.random() < 0.3) return { n, edges };
    }
  },
  expected({ n, edges }) {
    return ways(n, edges)[0] ?? [-1];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int n = 2 + rand() % 7;',
    '    vector<vector<int>> edges;',
    '    vector<vector<long long>> d(n + 1, vector<long long>(n + 1, 1000000)), len = d;',
    '    for (int a = 1; a <= n; ++a) for (int b = a + 1; b <= n; ++b) if (rand() % 3 == 0) { int w = 1 + rand() % 9; edges.push_back({a, b, w}); d[a][b] = d[b][a] = len[a][b] = len[b][a] = w; }',
    '    for (int k = 1; k <= n; ++k) for (int i = 1; i <= n; ++i) for (int j = 1; j <= n; ++j) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];',
    '    vector<int> got = shortestPath(n, edges);',
    '    if (d[1][n] >= 1000000) { if (got != vector<int>{-1}) return 1; continue; }',
    '    if (got[0] != d[1][n] || got[1] != 1 || got.back() != n) return 1;',
    '    long long sum = 0;',
    '    for (size_t i = 2; i < got.size(); ++i) sum += len[got[i - 1]][got[i]];',
    '    if (sum != d[1][n]) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A navigator that only says "it is $5$ kilometres" is of no use. You want to know which way to go.',
    uses: [
      { title: 'Remember where you came from', detail: 'One extra number per node is enough to find the whole way again.' },
      { title: 'Not only for roads', detail: 'The same trick shows which steps lead to the best answer in many other tasks.' }
    ]
  },
  story: {
    title: 'Breadcrumbs',
    text: 'You find the shortest distances with Dijkstra\'s algorithm, as you know it. But this time each town also gets a note: "The best way to me comes from town so-and-so." Whenever a shorter way to a town turns up, its note is written anew. In the end, stand at the goal and read its note. Go to the town named there, read the next note, and so on, until you are at the start. Read backwards, these towns are the way.'
  },
  guessFirst: {
    question: 'The best way to a town gets shorter. What must be changed besides its distance?',
    choices: ['The town from which it is reached', 'Nothing', 'The distances of all towns before it'],
    correctIndex: 0,
    explanation: 'The new, shorter way comes from another town.'
  },
  onlyOneNote: 'You could also keep the whole way so far for each town. That costs far more space, for the ways share most of their towns.',
  approaches: [
    {
      id: 'dijkstra-with-parents',
      name: 'Dijkstra with notes',
      wasteful: null,
      idea: 'Run Dijkstra\'s algorithm. Whenever the distance of a node gets better, note from which node. In the end follow the notes back from the goal.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <climits>',
        '#include <functional>',
        '#include <queue>',
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> shortestPath(int n, vector<vector<int>> edges) {',
        '    vector<vector<pair<int, int>>> adj(n + 1);',
        '    for (int i = 0; i < (int)edges.size(); i++) {',
        '        int a = edges[i][0];',
        '        int b = edges[i][1];',
        '        adj[a].push_back({b, edges[i][2]});',
        '        adj[b].push_back({a, edges[i][2]});',
        '    }',
        '    vector<int> dist(n + 1, INT_MAX);',
        '    vector<int> parent(n + 1, 0);',
        '    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> heap;',
        '    dist[1] = 0;',
        '    heap.push({0, 1});',
        '    while (!heap.empty()) {',
        '        int d = heap.top().first;',
        '        int u = heap.top().second;',
        '        heap.pop();',
        '        if (d > dist[u]) {',
        '            continue;',
        '        }',
        '        for (auto& road : adj[u]) {',
        '            int v = road.first;',
        '            int w = road.second;',
        '            if (d + w < dist[v]) {',
        '                dist[v] = d + w;',
        '                parent[v] = u;',
        '                heap.push({dist[v], v});',
        '            }',
        '        }',
        '    }',
        '    if (dist[n] == INT_MAX) {',
        '        return {-1};',
        '    }',
        '    vector<int> path;',
        '    int node = n;',
        '    while (node != 0) {',
        '        path.push_back(node);',
        '        node = parent[node];',
        '    }',
        '    path.push_back(dist[n]);',
        '    reverse(path.begin(), path.end());',
        '    return path;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is new compared with finding the length?',
          answer: 'Each node also remembers from where it is reached best.',
          choices: [
            { text: 'Each node remembers the node before it', why: 'From these notes the way can be read.', right: true },
            { text: 'Each node remembers all its neighbours', why: 'Those are in the graph already.' },
            { text: 'The nodes are visited backwards', why: 'Only the notes are read backwards.' }
          ],
          code: ['find the distances, note for each node where it comes from, read the notes backwards'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats in the first part?',
          answer: 'Take the closest open node and look at its roads.',
          choices: [
            { text: 'The closest node, then its roads', why: 'That is Dijkstra\'s algorithm.', right: true },
            { text: 'Each node, by its number', why: 'The distance decides the order.' },
            { text: 'The newest node first', why: 'Then distances might not be final.' }
          ],
          code: ['while a node is open:', '  u = the closest open node', '  improve the distances of its neighbours', 'read the way from the notes'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The way over $u$ to $v$ is shorter. What do you write down?',
          answer: 'The new distance of $v$, and $u$ as its parent.',
          choices: [
            { text: 'Distance and parent of $v$', why: 'Both belong to the same way.', right: true },
            { text: 'Only the distance', why: 'Then the note would still tell of the old way.' },
            { text: 'The parent of $u$', why: 'The way to $u$ has not changed.' }
          ],
          code: ['while a node is open:', '  u = the closest open node', '  for each road from u to v:', '    if the way over u is shorter: dist[v] = new length, parent[v] = u', 'read the way from the notes'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is stored for each node?',
          answer: '`dist` and `parent`.',
          choices: [
            { text: 'Two numbers', why: 'The best length so far, and the node before.', right: true },
            { text: 'The whole way', why: 'The notes of all nodes together hold it.' },
            { text: 'Only `parent`', why: 'You need the lengths to compare ways.' }
          ],
          code: [...plan.slice(0, 6), plan[7], plan[8], '  read the way from the notes'],
          added: [1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'How is the way read in the end?',
          answer: 'From $n$ back over the parents to $1$.',
          choices: [
            { text: 'Start at $n$, go to the parent each time', why: 'Then turn the list around.', right: true },
            { text: 'Start at $1$, go to the parent each time', why: 'Town $1$ has no parent.' },
            { text: 'Sort the nodes by distance', why: 'Many of them are not on the way.' }
          ],
          code: [...plan.slice(0, 6), plan[7], plan[8], ...plan.slice(10)],
          added: [8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Town $n$ has the distance infinity in the end. What does that mean?',
          answer: 'There is no way. Return `[-1]`.',
          choices: [
            { text: 'Return `[-1]`', why: 'It was never reached.', right: true },
            { text: 'Read the notes anyway', why: 'It has none.' },
            { text: 'Start again', why: 'All that can be reached has been visited.' }
          ],
          code: plan,
          added: [6, 9]
        }
      ],
      generateSteps({ n, edges }) {
        const steps = [];
        const dist = Array(n + 1).fill(Infinity);
        const parent = Array(n + 1).fill(0);
        const heap = [[0, 1]];
        const done = new Set();
        const show = (d) => (d === Infinity ? '∞' : d);
        let asks = 0;
        dist[1] = 0;
        const push = (on, o, way = []) => {
          const lit = (a, b) => (way.length ? way.some((v, i) => i && ((way[i - 1] === a && v === b) || (way[i - 1] === b && v === a))) : parent[a] === b || parent[b] === a);
          steps.push({ items: [], graph: { layout: 'free', directed: false, nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i + 1}`, val: i + 1, tag: `${show(dist[i + 1])}`, ...spot(i + 1, n) })), edges: edges.map(([a, b, w]) => ({ from: `v${a}`, to: `v${b}`, label: `${w}`, ...(lit(a, b) ? { tone: 'clay' } : {}) })), active: on.map((v) => `v${v}`), done: [...done].filter((v) => !on.includes(v)).map((v) => `v${v}`) }, trays: [tray('heap: distance, town', heap.map(([d, v]) => `${d}, ${v}`)), tray('parent of 1, 2, ...', parent.slice(1).map((p) => p || '·'))], vars: { n }, ...o });
        };
        push([1], { say: 'Town 1 has the distance 0, all others infinity.', pseudoLine: [1, 2, 3], cppLine: [9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20] });
        while (heap.length) {
          const [d, u] = heap.shift();
          if (d > dist[u]) {
            push([u], { say: `Take ${u} with ${d}. That is an old note, for ${dist[u]} is better. Skip it.`, pseudoLine: [4, 5, 6], cppLine: [21, 22, 23, 24, 25, 26] });
            continue;
          }
          done.add(u);
          push([u], { say: `Take town ${u} with the distance ${d}. This is final.`, pseudoLine: [4, 5], cppLine: [21, 22, 23, 24] });
          for (const [a, b, w] of edges) {
            if (a !== u && b !== u) continue;
            const v = a === u ? b : a;
            if (done.has(v)) continue;
            const better = d + w < dist[v];
            const o = { say: `From ${u} to ${v}: ${d} + ${w} = ${d + w}. So far ${v} has ${show(dist[v])}.`, pseudoLine: [7, 8], cppLine: [28, 29, 30, 31] };
            if (asks < 3 && (dist[v] < Infinity || !asks)) {
              asks++;
              const why = better ? `${d + w} is less than ${show(dist[v])}.` : `${d + w} is not less than ${dist[v]}.`;
              o.ask = ask(`What changes for town ${v}?`, ['Its distance and its parent', why, better], ['Nothing', why, !better], ['Only its distance', 'Distance and parent belong to the same way.']);
              push([u, v], o);
            }
            if (better) {
              dist[v] = d + w;
              parent[v] = u;
              heap.push([dist[v], v]);
              heap.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
            }
            push([u, v], { say: better ? `${d} + ${w} = ${d + w} is better. Town ${v} is now reached from ${u}.` : `${d} + ${w} = ${d + w} is not better than ${dist[v]}. Town ${v} keeps its note.`, pseudoLine: 8, cppLine: better ? [31, 32, 33, 34] : 31 });
          }
        }
        if (dist[n] === Infinity) {
          push([n], { say: `Town ${n} was never reached. Return [-1].`, pseudoLine: 9, cppLine: [38, 39], result: [-1] });
          if (!steps.some((s) => s.ask)) steps[0].ask = ask(`Town 1 has no roads. What is the answer?`, ['[-1]', `Town ${n} cannot be reached.`, true], ['[0]', 'That would mean the goal is the start.'], ['The longest way', 'There is no way at all.']);
          return steps;
        }
        const path = [n];
        push([n], { say: `The heap is empty. The way to ${n} has the length ${dist[n]}. Now read the notes from ${n} back.`, pseudoLine: [9, 10], cppLine: [38, 41, 42] });
        while (path[0] !== 1) {
          const v = path[0];
          path.unshift(parent[v]);
          push([parent[v]], { say: `Town ${v} is reached from ${parent[v]}. The way: ${path.join(', ')}.`, pseudoLine: 11, cppLine: [43, 44, 45] }, path);
        }
        push(path, { say: `The shortest way is ${path.join(', ')} with the length ${dist[n]}.`, pseudoLine: 12, cppLine: [47, 48, 49], result: [dist[n], ...path] }, path);
        return steps;
      }
    }
  ],
  slips: [
    'Setting the parent without changing the distance, or the other way round.',
    'Giving back the way from the goal to the start.',
    'Setting the parent for each neighbour, even if the way is not shorter.'
  ],
  quiz: [
    {
      q: 'What do all parents together form?',
      choices: [
        { text: 'A tree with the start as root', why: 'Each node reached has one parent, and all ways lead to the start.', right: true },
        { text: 'A ring', why: 'The distances get smaller with each step back, so you never come back to the same node.' },
        { text: 'The whole graph', why: 'Only one road per node is noted.' }
      ]
    },
    {
      q: 'Can you read the shortest way to another town from the same notes?',
      choices: [
        { text: 'You can, to each town reached', why: 'Start at that town and follow the parents.', right: true },
        { text: 'You cannot, only to $n$', why: 'Each town has a note of its own.' },
        { text: 'Only to the neighbours of $1$', why: 'The notes lead back over any number of towns.' }
      ]
    },
    {
      q: 'All roads have the length $1$. What would be simpler?',
      choices: [
        { text: 'Breadth-first search with parents', why: 'Then a queue is enough in place of the heap.', right: true },
        { text: 'Depth-first search', why: 'It may find a longer way first.' },
        { text: 'Sorting the roads', why: 'They are all equal.' }
      ]
    }
  ],
  cost: {
    time: '$O((n + m) \\log n)$',
    timeExplain: 'Dijkstra\'s algorithm with a heap, for $n$ towns and $m$ roads. Reading the way takes at most $n$ steps.',
    space: '$O(n + m)$',
    spaceExplain: 'The neighbours, the notes and the heap.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-shortest-path-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/print-shortest-path'
  }
};
