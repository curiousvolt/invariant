// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
const draw = (n, edges, { bridges = [], faded = -1, tags = {}, ...extra } = {}) => ({
  layout: 'free',
  directed: false,
  nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i, ...(tags[i] === undefined ? {} : { tag: String(tags[i]) }), ...spot(i, n) })),
  edges: edges.map(([a, b], i) => ({ from: `v${a}`, to: `v${b}`, ...(faded === i ? { tone: 'faded' } : bridges.some(([x, y]) => (x === a && y === b) || (x === b && y === a)) ? { tone: 'clay' } : {}) })),
  ...extra
});
const lists = (n, edges) => {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  return adj;
};

// The order does not matter, so results are shown with the smaller node first, in rising order.
const tidy = (list) => list.map(([a, b]) => [Math.min(a, b), Math.max(a, b)]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);

export default {
  slug: 'bridges-in-graph',
  topic: 'graphs',
  title: 'Bridges in graph',
  summary: 'A graph with the nodes $0$ to $n - 1$ is connected, and its edges can be used in both directions. A bridge is an edge without which the graph falls into two parts. Find all bridges. Their order does not matter.',
  defaultInput: { n: 7, edges: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3], [4, 6]] },
  extraInputs: [{ n: 1, edges: [] }, { n: 2, edges: [[0, 1]] }, { n: 3, edges: [[0, 1], [1, 2], [2, 0]] }, { n: 4, edges: [[0, 1], [1, 2], [2, 0], [1, 3]] }],
  makeInput() {
    const n = 6;
    const edges = [];
    const has = (a, b) => edges.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    for (let v = 1; v < n; v++) edges.push([Math.floor(Math.random() * v), v]);
    for (let t = 0; t < 2; t++) {
      const a = Math.floor(Math.random() * n);
      const b = Math.floor(Math.random() * n);
      if (a !== b && !has(a, b)) edges.push([a, b]);
    }
    return { n, edges };
  },
  expected({ n, edges }) {
    // an edge is a bridge if the rest of the edges does not hold the graph together
    return tidy(edges.filter((_, skip) => {
      const group = Array.from({ length: n }, (__, i) => i);
      edges.forEach(([a, b], i) => {
        if (i === skip) return;
        const [x, y] = [group[a], group[b]];
        group.forEach((g, v) => { if (g === y) group[v] = x; });
      });
      return new Set(group).size > 1;
    }));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  auto tidy = [](vector<vector<int>> list) {',
    '    for (auto& e : list) if (e[0] > e[1]) swap(e[0], e[1]);',
    '    sort(list.begin(), list.end());',
    '    return list;',
    '  };',
    '  if (tidy(findBridges(4, {{0, 1}, {1, 2}, {2, 0}, {1, 3}})) != vector<vector<int>>{{1, 3}} || !findBridges(1, {}).empty() || tidy(findBridges(3, {{0, 1}, {1, 2}})) != vector<vector<int>>{{0, 1}, {1, 2}}) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<vector<int>> edges, want, used(n, vector<int>(n, 0));',
    '    for (int v = 1; v < n; ++v) { int a = rand() % v; edges.push_back({a, v}); used[a][v] = 1; }',
    '    for (int extra = rand() % 6; extra > 0; --extra) {',
    '      int a = rand() % n, b = rand() % n;',
    '      if (a < b && !used[a][b]) { edges.push_back({a, b}); used[a][b] = 1; }',
    '    }',
    '    for (int skip = 0; skip < (int)edges.size(); ++skip) {',
    '      vector<int> group(n);',
    '      for (int i = 0; i < n; ++i) group[i] = i;',
    '      int parts = n;',
    '      for (int i = 0; i < (int)edges.size(); ++i) {',
    '        int x = group[edges[i][0]], y = group[edges[i][1]];',
    '        if (i == skip || x == y) continue;',
    '        --parts;',
    '        for (int& g : group) if (g == y) g = x;',
    '      }',
    '      if (parts > 1) want.push_back(edges[skip]);',
    '    }',
    '    if (tidy(findBridges(n, edges)) != tidy(want)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In every network some connections matter more than others. A bridge is one that has no way around it.',
    uses: [
      { title: 'Power and data lines', detail: 'If this one line fails, a part of the network is cut off. Those lines need a second one beside them.' },
      { title: 'Roads', detail: 'Which road must not be closed, because a village can be reached over it alone?' }
    ]
  },
  story: {
    title: 'Is there another way back?',
    text: 'Walk through the graph with a depth-first search, and note for each node how deep it lies. Now go from a node down to a new one. Everything you can find from there on lies below this edge. Does any of it have an edge back up, to the upper node or even higher? Then there is a way around, and the edge is no bridge. If nothing below leads back up, the edge is the only connection.'
  },
  guessFirst: {
    question: 'An edge is part of a cycle. Can it be a bridge?',
    choices: ['It can, if the cycle is long', 'It never can', 'It can, if a node has only two edges'],
    correctIndex: 1,
    explanation: 'Without this edge you can still walk around the rest of the cycle. So the bridges are exactly the edges that lie in no cycle.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'leave-one-out',
      name: 'Leave out one edge at a time',
      wasteful: null,
      idea: 'For each edge from $a$ to $b$ try to get from $a$ to $b$ without it. If that fails, the edge is a bridge.',
      hasCallStack: false,
      pseudo: [
        'procedure wayAround(adj, a, b):',
        '  seen = array of size length of adj filled with 0',
        '  seen[a] = 1',
        '  line = [a]',
        '  head = 0',
        '  while head < length of line:',
        '    u = line[head]',
        '    head = head + 1',
        '    for each v in adj[u]:',
        '      if u == a and v == b:',
        '        continue',
        '      if seen[v] == 0:',
        '        seen[v] = 1',
        '        append v to line',
        '  return seen[b] == 1',
        'procedure findBridges(n, edges):',
        '  adj = array of size n filled with empty list',
        '  for each e in edges:',
        '    append e[1] to adj[e[0]]',
        '    append e[0] to adj[e[1]]',
        '  bridges = empty list',
        '  for each e in edges:',
        '    if not wayAround(adj, e[0], e[1]):',
        '      append e to bridges',
        '  return bridges'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool wayAround(vector<vector<int>>& adj, int a, int b) {',
        '    vector<int> seen(adj.size(), 0);',
        '    seen[a] = 1;',
        '    vector<int> line = {a};',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        int u = line[head];',
        '        head++;',
        '        for (int v : adj[u]) {',
        '            if (u == a && v == b) {',
        '                continue;',
        '            }',
        '            if (seen[v] == 0) {',
        '                seen[v] = 1;',
        '                line.push_back(v);',
        '            }',
        '        }',
        '    }',
        '    return seen[b] == 1;',
        '}',
        '',
        'vector<vector<int>> findBridges(int n, vector<vector<int>> edges) {',
        '    vector<vector<int>> adj(n, vector<int>());',
        '    for (auto& e : edges) {',
        '        adj[e[0]].push_back(e[1]);',
        '        adj[e[1]].push_back(e[0]);',
        '    }',
        '    vector<vector<int>> bridges;',
        '    for (auto& e : edges) {',
        '        if (!wayAround(adj, e[0], e[1])) {',
        '            bridges.push_back(e);',
        '        }',
        '    }',
        '    return bridges;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you test whether one edge is a bridge?',
          answer: 'Leave it out, and see whether its two ends are still connected.',
          choices: [
            { text: 'Leave it out, and see whether its ends are still connected', why: 'If they are, everything else is connected as well.', right: true },
            { text: 'Count the edges at its ends', why: 'An end with many edges can still belong to a bridge.' },
            { text: 'Look whether it is the longest edge', why: 'Edges have no length here.' }
          ],
          code: ['for each edge: is there another way between its two ends?'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'How many walks through the graph do you need?',
          answer: 'One for each edge.',
          choices: [
            { text: 'One for each edge', why: 'Each walk leaves out another edge.', right: true },
            { text: 'One for each node', why: 'The question is asked for each edge.' },
            { text: 'Just one', why: 'That is the goal of the second way.' }
          ],
          code: ['for each e in edges:', '  walk from e[0] without using e', '  was e[1] reached? if not, e is a bridge'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which walk do you use?',
          answer: 'Any walk that visits all nodes it can reach, for example with a waiting line.',
          choices: [
            { text: 'Breadth-first or depth-first search', why: 'Both reach everything that can be reached.', right: true },
            { text: 'Dijkstra\'s algorithm', why: 'There are no lengths, so this is more than you need.' },
            { text: 'Look only at the neighbours of `e[0]`', why: 'The way around can be long.' }
          ],
          code: ['for each e in edges:', '  line = [e[0]]', '  while a node waits in the line:', '    take it, and add its unseen neighbours', '  was e[1] reached? if not, e is a bridge'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be new for each edge?',
          answer: 'The marks for the nodes that have been seen, and the waiting line.',
          choices: [
            { text: 'The marks and the waiting line', why: 'Each walk begins from nothing.', right: true },
            { text: 'The lists of neighbours', why: 'They stay the same. The edge is only skipped.' },
            { text: 'The list of bridges', why: 'It collects the results of all walks.' }
          ],
          code: ['adj = for each node the list of its neighbours', 'bridges = empty list', 'for each e in edges:', '  seen = array of size n filled with 0', '  line = [e[0]]', '  walk without using e', '  if seen[e[1]] == 0:', '    append e to bridges'],
          added: [0, 1, 3, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you skip the edge from $a$ to $b$ during the walk?',
          answer: 'If you stand at $a$ and look at $b$, go on with the next neighbour.',
          choices: [
            { text: 'Skip it if `u == a and v == b`', why: 'That is the only moment at which it could be used.', right: true },
            { text: 'Skip $b$ altogether', why: 'You want to know whether $b$ is reached over another way.' },
            { text: 'Mark $b$ as seen at the start', why: 'Then every edge would look as if it had a way around.' }
          ],
          code: ['wayAround(adj, a, b):', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each v in adj[u]:', '      if u == a and v == b:', '        continue', '      if seen[v] == 0:', '        seen[v] = 1', '        append v to line', '  return seen[b] == 1'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does nobody walk back from $b$ to $a$ over the edge that is left out?',
          answer: 'The node $a$ is marked from the start, so it is never entered again.',
          choices: [
            { text: '$a$ is marked from the start', why: 'So this direction needs no check.', right: true },
            { text: 'The edge leads only from $a$ to $b$', why: 'It stands in both lists.' },
            { text: '$b$ is never reached', why: 'It is reached if there is a way around.' }
          ],
          code: ['procedure wayAround(adj, a, b):', '  seen = array of size length of adj filled with 0', '  seen[a] = 1', '  line = [a]', '  head = 0', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each v in adj[u]:', '      if u == a and v == b:', '        continue', '      if seen[v] == 0:', '        seen[v] = 1', '        append v to line', '  return seen[b] == 1', 'procedure findBridges(n, edges):', '  adj = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to adj[e[0]]', '    append e[0] to adj[e[1]]', '  bridges = empty list', '  for each e in edges:', '    if not wayAround(adj, e[0], e[1]):', '      append e to bridges', '  return bridges'],
          added: [2, 16, 18, 19, 24]
        }
      ],
      generateSteps({ n, edges }) {
        const adj = lists(n, edges);
        const steps = [];
        const bridges = [];
        let asks = 0;
        const push = (o, opt = {}) => steps.push({ items: [], graph: draw(n, edges, { bridges: [...bridges], ...opt }), trays: [{ label: 'bridges', items: bridges.map(([a, b]) => ({ id: `b${a}-${b}`, val: `${a}-${b}` })), active: [] }], ...o });
        push({ say: 'Write down the neighbours of each node. Then test one edge after the other.', vars: { n }, pseudoLine: [15, 16, 17, 18, 19, 20], cppLine: [24, 25, 26, 27, 28, 30] });
        edges.forEach(([a, b], id) => {
          const seen = [a];
          for (const u of seen) for (const v of adj[u]) if (!(u === a && v === b) && !seen.includes(v)) seen.push(v);
          const round = seen.includes(b);
          if (asks < 2 && id > 0 && id !== 2 && n > 2) {
            asks++;
            push({
              say: `Leave out the edge between ${a} and ${b}, and walk from ${a}.`,
              ask: { q: `The edge between ${a} and ${b} is left out. Can you still get from ${a} to ${b}?`, choices: [
                { text: 'There is another way', why: round ? 'Follow the other edges. They lead around.' : `From ${a} you reach only ${[...seen].sort((x, y) => x - y).join(', ')}.`, right: round },
                { text: 'There is no other way', why: round ? `The walk from ${a} does reach ${b}.` : `From ${a} you reach only ${[...seen].sort((x, y) => x - y).join(', ')}.`, right: !round },
                { text: `Node ${b} has no edges left`, why: adj[b].length > 1 ? `Node ${b} has other edges.` : 'That is true here, but look at the question: is there a way?' }
              ] },
              vars: { n, a, b }, pseudoLine: [21, 22], cppLine: [31, 32]
            }, { faded: id, active: [`v${a}`, `v${b}`] });
          }
          if (!round) bridges.push([a, b]);
          push({ say: round ? `Without the edge ${a}-${b} the walk still reaches ${b}. No bridge.` : `Without the edge ${a}-${b} the walk does not reach ${b}. It is a bridge.`, vars: { n, a, b }, pseudoLine: round ? [21, 22, 8, 9, 10, 14] : [21, 22, 23, 8, 9, 10, 14], cppLine: round ? [31, 32, 11, 12, 13, 21] : [31, 32, 33, 11, 12, 13, 21] }, { ...(round ? { faded: id } : {}), active: [`v${a}`], found: round ? [`v${b}`] : [], done: seen.filter((v) => v !== a && v !== b).map((v) => `v${v}`) });
        });
        push({ say: bridges.length ? `All edges are tested. Bridges: ${tidy(bridges).map(([a, b]) => `${a}-${b}`).join(', ')}.` : 'There is no bridge.', vars: { n }, pseudoLine: 24, cppLine: 36, result: tidy(bridges) });
        return steps;
      }
    },
    {
      id: 'low',
      name: 'One walk: how far up can you get back?',
      wasteful: 'A new walk through the whole graph for each single edge. One walk can answer the question for all edges.',
      idea: 'Go through the graph with depth-first search and note the depth of each node. Each call returns `low`: the smallest depth that can be reached from its part of the graph without the edge it came over. If the part below an edge gets no higher than its own node, the edge is a bridge.',
      hasCallStack: true,
      pseudo: [
        'procedure walk(u, from, d, adj, depth, bridges):',
        '  depth[u] = d',
        '  low = d',
        '  for each v in adj[u]:',
        '    if v == from:',
        '      continue',
        '    if depth[v] != -1:',
        '      low = min(low, depth[v])',
        '    else:',
        '      below = walk(v, u, d + 1, adj, depth, bridges)',
        '      if below > d:',
        '        append [u, v] to bridges',
        '      low = min(low, below)',
        '  return low',
        'procedure findBridges(n, edges):',
        '  adj = array of size n filled with empty list',
        '  for each e in edges:',
        '    append e[1] to adj[e[0]]',
        '    append e[0] to adj[e[1]]',
        '  depth = array of size n filled with -1',
        '  bridges = empty list',
        '  walk(0, -1, 0, adj, depth, bridges)',
        '  return bridges'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int walk(int u, int from, int d, vector<vector<int>>& adj, vector<int>& depth, vector<vector<int>>& bridges) {',
        '    depth[u] = d;',
        '    int low = d;',
        '    for (int v : adj[u]) {',
        '        if (v == from) {',
        '            continue;',
        '        }',
        '        if (depth[v] != -1) {',
        '            low = min(low, depth[v]);',
        '        } else {',
        '            int below = walk(v, u, d + 1, adj, depth, bridges);',
        '            if (below > d) {',
        '                bridges.push_back({u, v});',
        '            }',
        '            low = min(low, below);',
        '        }',
        '    }',
        '    return low;',
        '}',
        '',
        'vector<vector<int>> findBridges(int n, vector<vector<int>> edges) {',
        '    vector<vector<int>> adj(n, vector<int>());',
        '    for (auto& e : edges) {',
        '        adj[e[0]].push_back(e[1]);',
        '        adj[e[1]].push_back(e[0]);',
        '    }',
        '    vector<int> depth(n, -1);',
        '    vector<vector<int>> bridges;',
        '    walk(0, -1, 0, adj, depth, bridges);',
        '    return bridges;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk down an edge from $u$ to a new node $v$. When is this edge no bridge?',
          answer: 'If something below it has another edge up to $u$ or higher.',
          choices: [
            { text: 'If something below has an edge to $u$ or higher', why: 'Then there is a way around.', right: true },
            { text: 'If $v$ has more neighbours', why: 'They may all lie below $v$.' },
            { text: 'If $u$ has more neighbours', why: 'What counts is whether the part below gets back.' }
          ],
          code: ['walk through the graph, and ask for each edge how far up its lower part gets back'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'For which neighbours do you start a new call?',
          answer: 'For those that have not been visited yet.',
          choices: [
            { text: 'For those not visited yet', why: 'So each node gets exactly one call.', right: true },
            { text: 'For all neighbours', why: 'Then the walk would never end.' },
            { text: 'Only for the first one', why: 'The others must be visited too.' }
          ],
          code: ['walk(u):', '  for each v in adj[u]:', '    if v is new:', '      below = walk(v)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The neighbour $v$ has been visited already, and it is not the node you came from. What does this tell you?',
          answer: 'From here you get back to the depth of $v$.',
          choices: [
            { text: 'From here you get back to the depth of $v$', why: 'So `low` may become smaller.', right: true },
            { text: 'The edge is a bridge', why: 'It closes a cycle, so it is none.' },
            { text: 'Nothing', why: 'Exactly these edges are the ways around.' }
          ],
          code: ['walk(u):', '  for each v in adj[u]:', '    if v is known:', '      low = min(low, depth[v])', '    else:', '      below = walk(v)', '      low = min(low, below)', '  return low'],
          added: [2, 3, 4, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the list `depth` do, apart from giving the depth?',
          answer: 'It also shows which nodes are new: they still have $-1$.',
          choices: [
            { text: 'It shows which nodes are new', why: '$-1$ is no real depth.', right: true },
            { text: 'It holds the bridges', why: 'They have a list of their own.' },
            { text: 'It holds the smallest depth that can be reached', why: 'That is `low`, which each call returns.' }
          ],
          code: ['walk(u, d):', '  depth[u] = d', '  low = d', '  for each v in adj[u]:', '    if depth[v] != -1:', '      low = min(low, depth[v])', '    else:', '      below = walk(v, d + 1)', '      low = min(low, below)', '  return low'],
          added: [1, 2, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The node $u$ has the depth $d$. When is the edge down to $v$ a bridge?',
          answer: 'When `below > d`: the lower part does not get back to $u$ or higher.',
          choices: [
            { text: '`below > d`', why: 'Then this edge is the only connection.', right: true },
            { text: '`below >= d`', why: 'With `below == d` the part below has another edge to $u$ itself.' },
            { text: '`below < d`', why: 'Then the part below gets even higher than $u$.' }
          ],
          code: ['walk(u, d):', '  depth[u] = d', '  low = d', '  for each v in adj[u]:', '    if depth[v] != -1:', '      low = min(low, depth[v])', '    else:', '      below = walk(v, d + 1)', '      if below > d:', '        append [u, v] to bridges', '      low = min(low, below)', '  return low'],
          added: [8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why must the node you came from be skipped?',
          answer: 'Its edge is the one you are asking about. It must not count as a way back.',
          choices: [
            { text: 'Its edge must not count as a way back', why: 'Otherwise every part would seem to get back, and no bridge would be found.', right: true },
            { text: 'To save time', why: 'The result would be wrong without it.' },
            { text: 'It has no depth yet', why: 'It was visited just before.' }
          ],
          code: ['procedure walk(u, from, d, adj, depth, bridges):', '  depth[u] = d', '  low = d', '  for each v in adj[u]:', '    if v == from:', '      continue', '    if depth[v] != -1:', '      low = min(low, depth[v])', '    else:', '      below = walk(v, u, d + 1, adj, depth, bridges)', '      if below > d:', '        append [u, v] to bridges', '      low = min(low, below)', '  return low', 'procedure findBridges(n, edges):', '  adj = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to adj[e[0]]', '    append e[0] to adj[e[1]]', '  depth = array of size n filled with -1', '  bridges = empty list', '  walk(0, -1, 0, adj, depth, bridges)', '  return bridges'],
          added: [4, 5, 19, 21]
        }
      ],
      generateSteps({ n, edges }) {
        const adj = lists(n, edges);
        const depth = Array(n).fill(-1);
        const steps = [];
        const bridges = [];
        const stack = [];
        const tags = {};
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(n, edges, { bridges: [...bridges], tags: { ...tags }, active: active.map((v) => `v${v}`), found: found.map((v) => `v${v}`), done: depth.map((d, v) => (d >= 0 && !active.includes(v) && !found.includes(v) ? `v${v}` : null)).filter(Boolean) }),
          callStack: stack.map((u) => `walk(${u})`),
          trays: [{ label: 'bridges', items: bridges.map(([a, b]) => ({ id: `b${a}-${b}`, val: `${a}-${b}` })), active: [] }],
          ...o
        });
        push({ say: 'Start at node 0. Under each visited node you will see its depth, and then its low.', vars: { n }, pseudoLine: [14, 15, 16, 17, 18, 19, 20, 21], cppLine: [24, 25, 26, 27, 28, 30, 31, 32] });
        const go = (u, from, d) => {
          stack.push(u);
          depth[u] = d;
          let low = d;
          const show = () => { tags[u] = `${d}, low ${low}`; };
          show();
          push({ say: `Node ${u} gets the depth ${d}. For now its low is ${d} too.`, vars: { u, d, low }, pseudoLine: [0, 1, 2], cppLine: [4, 5, 6] }, [u]);
          for (const v of adj[u]) {
            if (v === from) continue;
            if (depth[v] !== -1) {
              const old = low;
              low = Math.min(low, depth[v]);
              show();
              push({ say: low < old ? `${u} has an edge back to ${v}, which has the depth ${depth[v]}. So low becomes ${low}.` : `${u} has an edge to ${v} with the depth ${depth[v]}. low stays ${low}.`, vars: { u, d, low }, pseudoLine: [3, 4, 6, 7], cppLine: [7, 8, 11, 12] }, [u], [v]);
              continue;
            }
            const below = go(v, u, d + 1);
            const bridge = below > d;
            if (asks < 3) {
              asks++;
              push({
                say: `Back at ${u}, which has the depth ${d}. The call for ${v} returned ${below}.`,
                ask: { q: `Node ${u} has the depth ${d}. The part below ${v} gets back to the depth ${below} at best. Is the edge ${u}-${v} a bridge?`, choices: [
                  { text: 'It is a bridge', why: bridge ? `${below} is larger than ${d}, so nothing below gets back to ${u} or higher.` : `The part below gets back to the depth ${below}, and that is ${below === d ? `node ${u} itself` : `above node ${u}`}.`, right: bridge },
                  { text: 'It is no bridge', why: bridge ? 'There is no other edge that leads up.' : `${below} is not larger than ${d}. There is a way around.`, right: !bridge },
                  { text: 'You cannot tell yet', why: `The part below ${v} has been walked through completely.` }
                ] },
                vars: { u, d, low, below }, pseudoLine: [9, 10], cppLine: [14, 15]
              }, [u], [v]);
            }
            if (bridge) bridges.push([u, v]);
            low = Math.min(low, below);
            show();
            push({ say: bridge ? `${below} is larger than ${d}. The edge ${u}-${v} is a bridge.` : `${below} is not larger than ${d}. The edge ${u}-${v} has a way around. low is ${low}.`, vars: { u, d, low, below }, pseudoLine: bridge ? [9, 10, 11, 12] : [9, 10, 12], cppLine: bridge ? [14, 15, 16, 18] : [14, 15, 18] }, [u], [v]);
          }
          push({ say: `All neighbours of ${u} are done. Return ${low}.`, vars: { u, d, low }, pseudoLine: 13, cppLine: 21 }, [u]);
          stack.pop();
          return low;
        };
        go(0, -1, 0);
        push({ say: bridges.length ? `Bridges: ${tidy(bridges).map(([a, b]) => `${a}-${b}`).join(', ')}.` : 'There is no bridge.', vars: { n }, pseudoLine: 22, cppLine: 33, result: tidy(bridges) });
        return steps;
      }
    }
  ],
  slips: [
    'Not skipping the node you came from. Then no bridge is ever found.',
    'Writing `below >= d`. With equal depths there is a second edge to $u$, and so a way around.',
    'Counting an edge as a bridge only because one end has a single edge. Bridges can lie in the middle too.'
  ],
  quiz: [
    {
      q: 'A connected graph has $6$ nodes and $5$ edges. How many bridges does it have?',
      choices: [
        { text: '$5$', why: 'It is a tree. There is no cycle, so every edge is a bridge.', right: true },
        { text: '$0$', why: 'That would need a way around each edge.' },
        { text: 'It depends on the edges', why: 'With $n - 1$ edges a connected graph is always a tree.' }
      ]
    },
    {
      q: 'You add one edge between the two ends of a long chain of nodes. How many bridges are left?',
      choices: [
        { text: 'None at all', why: 'The chain becomes a cycle.', right: true },
        { text: 'All but one', why: 'Every edge of the chain lies in the cycle now.' },
        { text: 'One, the new edge', why: 'The new edge lies in the cycle too.' }
      ]
    },
    {
      q: 'The graph is not connected. What do you change in the second way?',
      choices: [
        { text: 'Start a walk at each node that still has the depth $-1$', why: 'So each part gets its own walk.', right: true },
        { text: 'Nothing', why: 'From node $0$ you would only see one part.' },
        { text: 'It no longer works', why: 'Inside each part everything stays the same.' }
      ]
    }
  ],
  cost: {
    time: '$O(V + E)$',
    timeExplain: 'The single walk visits each of the $V$ nodes once and looks at each of the $E$ edges twice. The first way takes $O(E \\cdot (V + E))$.',
    space: '$O(V + E)$',
    spaceExplain: 'The lists of neighbours, the depths and the open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bridges-in-graph',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/bridges-in-graph-tarjan-algorithm'
  }
};
