// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });

const draw = (adj, { tags = [], ...extra } = {}) => ({
  layout: 'free',
  directed: true,
  nodes: adj.map((_, i) => ({ id: `v${i}`, val: i, tag: tags[i] === undefined ? '' : String(tags[i]), ...spot(i, adj.length) })),
  edges: adj.flatMap((row, i) => row.filter((j) => j !== i).map((j) => ({ from: `v${i}`, to: `v${j}` }))),
  ...extra
});

export default {
  slug: 'shortest-path-in-undirected-graph-with-unit-weights',
  topic: 'graphs',
  title: 'Shortest Path in an Undirected Graph with Unit Weights',
  summary: 'A graph has $n$ nodes and edges without direction, each of length $1$. Find the length of the shortest way from a start node to every node. Where no way leads, the answer is $-1$.',
  defaultInput: { n: 8, edges: [[0, 1], [0, 3], [3, 4], [4, 5], [5, 6], [1, 2], [2, 6]], start: 0 },
  extraInputs: [{ n: 1, edges: [], start: 0 }, { n: 4, edges: [[0, 1], [2, 3]], start: 3 }, { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]], start: 1 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    const edges = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.28) edges.push([a, b]);
    return { n, edges, start: Math.floor(Math.random() * n) };
  },
  expected({ n, edges, start }) {
    const d = Array(n).fill(Infinity);
    d[start] = 0;
    for (let k = 0; k < n; k++) for (const [a, b] of edges) {
      d[b] = Math.min(d[b], d[a] + 1);
      d[a] = Math.min(d[a], d[b] + 1);
    }
    return d.map((x) => (x === Infinity ? -1 : x));
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 12, s = rand() % n;',
    '    vector<vector<int>> e;',
    '    for (int i = 0, m = rand() % (2 * n); i < m; ++i) e.push_back({rand() % n, rand() % n});',
    '    vector<int> d(n, 1000000);',
    '    d[s] = 0;',
    '    for (int k = 0; k < n; ++k) for (auto& x : e) {',
    '      d[x[1]] = min(d[x[1]], d[x[0]] + 1);',
    '      d[x[0]] = min(d[x[0]], d[x[1]] + 1);',
    '    }',
    '    for (int& x : d) if (x >= 1000000) x = -1;',
    '    if (shortest(n, e, s) != d) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Throw a stone into water. The ring reaches near places first and far places later, and never the other way round.',
    uses: [
      { title: 'Fewest stops', detail: 'How many stations are there at least between two places on a map of trains?' },
      { title: 'Links between people', detail: 'Over how many friends do two people know each other?' }
    ]
  },
  story: {
    title: 'Rings around the start',
    text: 'The start has distance $0$. Its neighbours have distance $1$. Whoever is next to them and has not been reached has distance $2$, and so on. If you work through the nodes in the order in which you found them, you finish ring after ring. So the first time you reach a node is also by a shortest way.'
  },
  guessFirst: {
    question: 'A node is reached for the first time from a node with distance $3$. Can a shorter way to it turn up later?',
    choices: ['Yes, over another neighbour', 'No, its distance is $4$ for good', 'Only if the graph has a circle'],
    correctIndex: 1,
    explanation: 'All nodes with distance $0$, $1$ and $2$ were taken before. If one of them were a neighbour, the node would have been found already.'
  },
  onlyOneNote: 'The method with a heap also works, but it does more than needed: when each edge has length $1$, the line is sorted by distance by itself.',
  approaches: [
    {
      id: 'rings',
      name: 'Work outwards ring by ring',
      wasteful: null,
      idea: 'Keep the nodes in a line in the order in which they were found. Each new neighbour gets the distance of the present node plus $1$.',
      hasCallStack: false,
      pseudo: [
        'procedure shortest(n, edges, start):',
        '  near = array of size n filled with empty list',
        '  for each e in edges:',
        '    append e[1] to near[e[0]]',
        '    append e[0] to near[e[1]]',
        '  dist = array of size n filled with -1',
        '  dist[start] = 0',
        '  line = [start]',
        '  head = 0',
        '  while head < length of line:',
        '    u = line[head]',
        '    head = head + 1',
        '    for each v in near[u]:',
        '      if dist[v] == -1:',
        '        dist[v] = dist[u] + 1',
        '        append v to line',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> shortest(int n, const vector<vector<int>>& edges, int start) {',
        '    vector<vector<int>> near(n);',
        '    for (const vector<int>& e : edges) {',
        '        near[e[0]].push_back(e[1]);',
        '        near[e[1]].push_back(e[0]);',
        '    }',
        '    vector<int> dist(n, -1);',
        '    dist[start] = 0;',
        '    vector<int> line = {start};',
        '    int head = 0;',
        '    while (head < (int)line.size()) {',
        '        int u = line[head];',
        '        head++;',
        '        for (int v : near[u]) {',
        '            if (dist[v] == -1) {',
        '                dist[v] = dist[u] + 1;',
        '                line.push_back(v);',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'All edges have length $1$. What does the length of a way mean then?',
          answer: 'The number of its edges.',
          choices: [
            { text: 'How many edges it uses', why: 'So the shortest way is the one with the fewest edges.', right: true },
            { text: 'How many nodes the graph has', why: 'The way uses only some of them.' },
            { text: 'The largest node number on it', why: 'Numbers are only names.' }
          ],
          code: ['find the nodes 1 edge away, then 2 edges away, then 3, and so on'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the node that was found first and look at its neighbours.',
          choices: [
            { text: 'Take the oldest node in the line', why: 'So near nodes are done before far ones.', right: true },
            { text: 'Take the newest node in the line', why: 'Then you would run far away first and find longer ways.' },
            { text: 'Take the node with the smallest number', why: 'Numbers say nothing about distance.' }
          ],
          code: ['put the start into a line', 'while the line has a next node u:', '  look at all neighbours of u'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A neighbour $v$ of $u$ has not been found yet. What is its distance?',
          answer: 'One more than the distance of $u$.',
          choices: [
            { text: '`dist[u] + 1`', why: 'One more edge leads from $u$ to $v$.', right: true },
            { text: '`dist[u]`', why: 'The edge between them has length $1$.' },
            { text: 'The number of nodes found so far', why: 'Several nodes can have the same distance.' }
          ],
          code: ['put the start into a line', 'while the line has a next node u:', '  for each neighbour v of u that is new:', '    dist[v] = dist[u] + 1; append v to the line'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you see that a node is new?',
          answer: 'Its distance is still $-1$.',
          choices: [
            { text: '`dist[v] == -1`', why: 'One array holds both the distance and whether a node was found.', right: true },
            { text: 'It is not in the list of $u$', why: 'All neighbours are in this list, old ones too.' },
            { text: 'Its number is larger than $u$', why: 'Edges can lead to smaller numbers.' }
          ],
          code: ['procedure shortest(n, edges, start):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  dist = array of size n filled with -1', '  dist[start] = 0', '  line = [start]', '  head = 0', 'while the line has a next node u:', '  each neighbour that still has -1 gets dist[u] + 1 and joins the line'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'A neighbour already has a distance. What do you do?',
          answer: 'Leave it. It was found earlier, so its way is at least as short.',
          choices: [
            { text: 'Leave it as it is', why: 'Distances in the line never go down.', right: true },
            { text: 'Take the smaller of the two values', why: 'That is allowed, but it never changes anything.' },
            { text: 'Write the new value', why: 'It could be larger than the old one.' }
          ],
          code: ['procedure shortest(n, edges, start):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  dist = array of size n filled with -1', '  dist[start] = 0', '  line = [start]', '  head = 0', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each v in near[u]:', '      if dist[v] == -1:', '        dist[v] = dist[u] + 1', '        append v to line', '  return dist'],
          added: [9, 10, 11, 12, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A node cannot be reached at all. What does the answer say?',
          answer: '$-1$, the value from the beginning.',
          choices: [
            { text: 'It keeps $-1$', why: 'It never joined the line.', right: true },
            { text: '$0$', why: 'Only the start has distance $0$.' },
            { text: '$n$', why: 'Then it would look as if there were a very long way.' }
          ],
          code: ['procedure shortest(n, edges, start):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  dist = array of size n filled with -1', '  dist[start] = 0', '  line = [start]', '  head = 0', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each v in near[u]:', '      if dist[v] == -1:', '        dist[v] = dist[u] + 1', '        append v to line', '  return dist'],
          added: [5]
        }
      ],
      generateSteps({ n, edges, start }) {
        const near = Array.from({ length: n }, () => []);
        for (const [a, b] of edges) {
          near[a].push(b);
          near[b].push(a);
        }
        const dist = Array(n).fill(-1);
        const steps = [];
        let asks = 0;
        const push = (hot, o, line = []) => steps.push({ items: [], graph: { ...draw(near, { tags: dist.map((d) => (d < 0 ? '?' : d)), active: hot.map((i) => `v${i}`), done: dist.map((_, i) => i).filter((i) => dist[i] >= 0).map((i) => `v${i}`) }), directed: false }, trays: [tray('line', line)], vars: { found: dist.filter((d) => d >= 0).length }, ...o });
        dist[start] = 0;
        const line = [start];
        push([start], { say: `Start at node ${start} with distance 0. A question mark means: not found yet.`, pseudoLine: [5, 6, 7, 8], cppLine: [9, 10, 11, 12] }, line);
        while (line.length) {
          const u = line.shift();
          const fresh = [...new Set(near[u])].filter((v) => dist[v] < 0);
          const o = { say: `Take node ${u}. Its distance is ${dist[u]}.`, pseudoLine: [9, 10, 11], cppLine: [13, 14, 15] };
          if (asks < 3 && fresh.length) {
            asks++;
            o.ask = ask(`Node ${u} has distance ${dist[u]}, and its neighbour ${fresh[0]} is new. What distance does ${fresh[0]} get?`, [dist[u] + 1, 'One more edge.', true], [dist[u], 'The edge between them counts too.'], [dist[u] + 2, 'There is only one edge between them.']);
          }
          push([u], o, line);
          fresh.forEach((v) => {
            dist[v] = dist[u] + 1;
            line.push(v);
          });
          push(fresh, { say: fresh.length ? `${fresh.join(' and ')} ${fresh.length === 1 ? 'is' : 'are'} new and ${fresh.length === 1 ? 'gets' : 'get'} distance ${dist[u] + 1}.` : `Node ${u} has no new neighbour.`, pseudoLine: [12, 13, 14, 15], cppLine: [16, 17, 18, 19] }, line);
        }
        push([], { say: `The distances are ${dist.join(', ')}.`, pseudoLine: 16, cppLine: 23, result: dist });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the newest node instead of the oldest. You then find ways, but not the shortest.',
    'Marking a node only when it is taken. It may then join the line several times.',
    'Using this method when edges have different lengths.'
  ],
  quiz: [
    {
      q: 'In which order do the distances stand in the line?',
      choices: [
        { text: 'Never falling, and at most two different values at a time', why: 'One ring is taken while the next is added.', right: true },
        { text: 'In any order', why: 'Near nodes always enter before far ones.' },
        { text: 'Always falling', why: 'The start with $0$ comes first.' }
      ]
    },
    {
      q: 'Edges have length $1$ or $2$. Does the method still give the right answer?',
      choices: [
        { text: 'It does not in general', why: 'A way with fewer edges can be longer.', right: true },
        { text: 'It does', why: 'Then the number of edges is no longer the length.' },
        { text: 'Only for trees', why: 'In a tree there is one way only, but the added distance must still be the real one.' }
      ]
    },
    {
      q: 'How do you find one shortest way, and not only its length?',
      choices: [
        { text: 'Remember for each node from which node it was found', why: 'Going back along these leads to the start.', right: true },
        { text: 'Read the line from front to back', why: 'It holds all nodes, not one way.' },
        { text: 'Take the nodes with distances $0, 1, 2, \\ldots$', why: 'Two nodes with following distances need not be neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each node is taken once and each of the $m$ edges is looked at from both ends.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists of neighbours, the distances and the line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/shortest-path-in-undirected-graph-with-unit-weights',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/shortest-path-in-an-unweighted-undirected-graph-using-bfs'
  }
};
