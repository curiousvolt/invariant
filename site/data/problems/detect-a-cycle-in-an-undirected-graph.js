// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
const draw = (adj, extra) => ({
  layout: 'free',
  directed: false,
  nodes: adj.map((_, i) => ({ id: `v${i}`, val: i, ...spot(i, adj.length) })),
  edges: adj.flatMap((row, i) => row.filter((j) => j > i).map((j) => ({ from: `v${i}`, to: `v${j}` }))),
  ...extra
});

export default {
  slug: 'detect-a-cycle-in-an-undirected-graph',
  topic: 'graphs',
  title: 'Detect a cycle in an undirected graph',
  summary: '`adj[v]` lists the neighbours of node $v$. Edges can be used in both directions. Say whether the graph has a cycle: a round trip that uses no edge twice. The graph may have several separate parts.',
  defaultInput: { adj: [[1], [0, 2, 5], [1, 3], [2, 4], [3, 5], [4, 1], []] },
  extraInputs: [{ adj: [[]] }, { adj: [[1], [0]] }, { adj: [[], [2, 3], [1, 3], [1, 2]] }, { adj: [[1, 2], [0], [0]] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    const adj = Array.from({ length: n }, () => []);
    const join = (a, b) => { if (a !== b && !adj[a].includes(b)) { adj[a].push(b); adj[b].push(a); } };
    for (let v = 1; v < n; v++) if (Math.random() < 0.8) join(v, Math.floor(Math.random() * v));
    if (Math.random() < 0.5) join(Math.floor(Math.random() * n), Math.floor(Math.random() * n));
    return { adj };
  },
  expected({ adj }) {
    // take away nodes with at most one neighbour; only cycles survive
    const alive = new Set(adj.map((_, i) => i));
    for (let again = true; again; ) {
      again = false;
      for (const v of [...alive]) if (adj[v].filter((u) => alive.has(u)).length <= 1) { alive.delete(v); again = true; }
    }
    return alive.size > 0;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size(), left = n;',
    '    vector<int> gone(n, 0);',
    '    for (int k = 0; k < n; ++k) for (int v = 0; v < n; ++v) if (!gone[v]) {',
    '      int d = 0;',
    '      for (int u : g[v]) d += !gone[u];',
    '      if (d <= 1) { gone[v] = 1; --left; }',
    '    }',
    '    return left > 0;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{}}, {{1}, {0}}, {{1, 2}, {0, 2}, {0, 1}}, {{}, {2, 3}, {1, 3}, {1, 2}}, {{1}, {0, 2}, {1}}};',
    '  for (auto& g : fixed) if (hasCycle(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<vector<int>> g(n);',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % (n + 2) == 0) { g[a].push_back(b); g[b].push_back(a); }',
    '    if (hasCycle(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A connected graph without a cycle is a tree. So this test tells you whether the simple tree methods are allowed.',
    uses: [
      { title: 'Two ways to get there', detail: 'In a road map a cycle means that some places can be reached in two ways. If one road is closed, the other still works.' },
      { title: 'Networks that go in circles', detail: 'A message can run round a ring of switches for ever. Before such a network is used, one line of each ring is switched off.' }
    ]
  },
  story: {
    title: 'Meeting your own footprints',
    text: 'You walk through snow and leave footprints. If you come to a place with footprints, you have been there before. But there is one exception: when you turn round, you see the prints you made a moment ago. That is no round trip. Only footprints in a place that you did not just come from prove a cycle.'
  },
  guessFirst: {
    question: 'The graph has two nodes, $0$ and $1$, joined by one edge. You walk from $0$ to $1$, and from $1$ you see $0$, which is already marked. Is there a cycle?',
    choices: ['There is, since a marked node was found', 'There is not, it is the edge you just used', 'It depends on where you start'],
    correctIndex: 1,
    explanation: 'Every edge can be seen from both ends. Seeing the node you came from says nothing. A cycle needs another way back.'
  },
  onlyOneNote: 'Breadth first works too, and so does a disjoint set: an edge whose two ends are already in one group closes a cycle. All three take about the same time. The depth-first walk is the shortest to write.',
  approaches: [
    {
      id: 'dfs-parent',
      name: 'Walk and remember where you came from',
      wasteful: null,
      idea: 'Walk depth first and mark nodes. If a neighbour is already marked and is not the node you came from, there is a cycle. Start such a walk in every part of the graph.',
      hasCallStack: true,
      pseudo: [
        'procedure findCycle(node, from, adj, seen):',
        '  seen[node] = 1',
        '  for each u in adj[node]:',
        '    if seen[u] == 0:',
        '      if findCycle(u, node, adj, seen):',
        '        return true',
        '    else if u != from:',
        '      return true',
        '  return false',
        'procedure hasCycle(adj):',
        '  n = length of adj',
        '  seen = array of size n filled with 0',
        '  for v from 0 to n - 1:',
        '    if seen[v] == 0:',
        '      if findCycle(v, -1, adj, seen):',
        '        return true',
        '  return false'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool findCycle(int node, int from, vector<vector<int>>& adj, vector<int>& seen) {',
        '    seen[node] = 1;',
        '    for (int u : adj[node]) {',
        '        if (seen[u] == 0) {',
        '            if (findCycle(u, node, adj, seen)) {',
        '                return true;',
        '            }',
        '        } else if (u != from) {',
        '            return true;',
        '        }',
        '    }',
        '    return false;',
        '}',
        '',
        'bool hasCycle(vector<vector<int>> adj) {',
        '    int n = static_cast<int>(adj.size());',
        '    vector<int> seen(n, 0);',
        '    for (int v = 0; v < n; ++v) {',
        '        if (seen[v] == 0) {',
        '            if (findCycle(v, -1, adj, seen)) {',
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
          question: 'You explore a cave with chalk and mark every room. What would prove that the cave has a round trip?',
          answer: 'You enter a passage you have not used yet, and it leads to a room that is already marked.',
          choices: [
            { text: 'A new passage leads to a marked room', why: 'Then there are two different ways to that room.', right: true },
            { text: 'You find a room with three passages', why: 'A tree has such forks too.' },
            { text: 'You have to turn round', why: 'Dead ends say nothing about round trips.' }
          ],
          code: ['walk and mark; a marked room reached by a new way means a cycle'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do with each neighbour of the current node?',
          answer: 'If it is unmarked, go into it. If it is marked, check whether it proves a cycle.',
          choices: [
            { text: 'Go in if it is unmarked, else check it', why: 'Both cases matter here. In a plain walk the second is ignored.', right: true },
            { text: 'Go in if it is unmarked, else ignore it', why: 'The marked ones are the only signs of a cycle.' },
            { text: 'Go into every neighbour', why: 'The walk would go back and forth for ever.' }
          ],
          code: ['procedure findCycle(node):', '  mark node', '  for each u in adj[node]:', '    if u is unmarked: findCycle(u)', '    else: check whether u proves a cycle'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You came from $4$ to $5$. The neighbours of $5$ are $4$ and $1$, and both are marked. What do you conclude?',
          answer: '$4$ is only the way back. $1$ proves a cycle.',
          choices: [
            { text: '$1$ proves a cycle, $4$ does not', why: 'The edge to $1$ has not been used before.', right: true },
            { text: 'Both prove a cycle', why: 'The edge to $4$ is the one you just walked along.' },
            { text: 'Neither proves a cycle', why: 'You can reach $1$ from the start in two different ways.' }
          ],
          code: ['procedure findCycle(node, from):', '  mark node', '  for each u in adj[node]:', '    if u is unmarked: findCycle(u, node)', '    else if u is not from: there is a cycle'],
          added: [0, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `from` passed along and not kept in one variable for all calls?',
          answer: 'Each call has its own previous node. After coming back from a neighbour, the old `from` must still be there.',
          choices: [
            { text: 'Every call needs its own `from`', why: 'A shared one would hold the wrong node after coming back.', right: true },
            { text: 'To make the code faster', why: 'It is about being right, not about speed.' },
            { text: 'Because `from` is the start of the cycle', why: 'It is only the node one step before.' }
          ],
          code: ['procedure findCycle(node, from, adj, seen):', '  seen[node] = 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      findCycle(u, node, adj, seen)', '    else if u != from:', '      return true', '  return false'],
          added: [0, 1, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'A call further down returns true. What must the current call do?',
          answer: 'Return true as well, at once. Otherwise the find is lost on the way up.',
          choices: [
            { text: 'Pass true on to its own caller', why: 'The answer has to travel up through all open calls.', right: true },
            { text: 'Go on with the next neighbour', why: 'If the others find nothing, it would return false.' },
            { text: 'Clear the marks', why: 'The search is over. Nothing has to be cleaned up.' }
          ],
          code: ['procedure findCycle(node, from, adj, seen):', '  seen[node] = 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      if findCycle(u, node, adj, seen):', '        return true', '    else if u != from:', '      return true', '  return false'],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The graph has two separate parts, and only the second has a cycle. What must the code do?',
          answer: 'Start a walk in every part: go over all nodes and begin at each one that is still unmarked.',
          choices: [
            { text: 'Start again at every node that is still unmarked', why: 'One walk never leaves its own part.', right: true },
            { text: 'Start only at node $0$', why: 'The second part would never be seen.' },
            { text: 'Join the two parts with an extra edge', why: 'It would work, but starting again is simpler and changes nothing.' }
          ],
          code: ['procedure findCycle(node, from, adj, seen):', '  seen[node] = 1', '  for each u in adj[node]:', '    if seen[u] == 0:', '      if findCycle(u, node, adj, seen):', '        return true', '    else if u != from:', '      return true', '  return false', 'procedure hasCycle(adj):', '  n = length of adj', '  seen = array of size n filled with 0', '  for v from 0 to n - 1:', '    if seen[v] == 0:', '      if findCycle(v, -1, adj, seen):', '        return true', '  return false'],
          added: [9, 10, 11, 12, 13, 14, 15, 16]
        }
      ],
      generateSteps({ adj }) {
        const n = adj.length;
        const seen = Array(n).fill(0);
        const steps = [];
        const stack = [];
        const order = [];
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(adj, { active: active.map((i) => `v${i}`), found: found.map((i) => `v${i}`), done: order.filter((v) => !active.includes(v) && !found.includes(v)).map((i) => `v${i}`) }),
          callStack: stack.map(([v, f]) => (f < 0 ? `findCycle(${v})` : `findCycle(${v}, from ${f})`)),
          ...o
        });
        push({ say: 'Nothing is marked. Start a walk at the first unmarked node.', vars: { n }, pseudoLine: [10, 11, 12], cppLine: [18, 19, 20] });
        const go = (node, from) => {
          seen[node] = 1;
          order.push(node);
          stack.push([node, from]);
          push({ say: from < 0 ? `Mark ${node}. Its walk starts here.` : `Mark ${node}. You came from ${from}.`, vars: { node, from }, pseudoLine: [0, 1], cppLine: [3, 4] }, [node]);
          for (const u of adj[node]) {
            if (!seen[u]) {
              push({ say: `${node} has the unmarked neighbour ${u}. Go there.`, vars: { node, from, u }, pseudoLine: [3, 4], cppLine: [6, 7] }, [node]);
              if (go(u, node)) { stack.pop(); return true; }
              continue;
            }
            const cycle = u !== from;
            if (asks < 2 || (cycle && asks < 4)) {
              asks++;
              push({
                say: `${node} has the neighbour ${u}, which is already marked.`,
                ask: { q: `You are at ${node} and came from ${from}. The neighbour ${u} is marked. What does that mean?`, choices: [
                  { text: 'There is a cycle', why: cycle ? `${u} can be reached in two ways, and this edge is new.` : `${u} is the node you came from. It is the same edge.`, right: cycle },
                  { text: 'Nothing, it is the way back', why: cycle ? `You came from ${from}, not from ${u}.` : 'Every edge is seen from both ends.', right: !cycle },
                  { text: `Go into ${u} once more`, why: 'Marked nodes are never entered again.' }
                ] },
                vars: { node, from, u }, pseudoLine: 6, cppLine: 10
              }, [node], [u]);
            }
            if (cycle) {
              push({ say: `${u} is marked and is not where you came from. That closes a cycle.`, vars: { node, from, u }, pseudoLine: [6, 7], cppLine: [10, 11] }, [node], [u]);
              stack.pop();
              return true;
            }
          }
          stack.pop();
          push({ say: `Nothing new at ${node}. Return false${from < 0 ? '' : ` to ${from}`}.`, vars: { node, from }, pseudoLine: 8, cppLine: 14 });
          return false;
        };
        let answer = false;
        for (let v = 0; v < n && !answer; v++) if (!seen[v]) answer = go(v, -1);
        push({ say: answer ? 'The find is passed up through all open calls: the graph has a cycle.' : 'Every part has been walked through without a find. There is no cycle.', vars: { n }, pseudoLine: answer ? [14, 15] : 16, cppLine: answer ? [22, 23] : 27, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the node you came from for a sign of a cycle. Every graph with an edge would then have one.',
    'Starting only at node $0$.',
    'Ignoring the answer of the inner call.'
  ],
  quiz: [
    {
      q: 'A connected graph has $8$ nodes and $8$ edges. Does it have a cycle?',
      choices: [
        { text: 'It must have one', why: 'A tree with 8 nodes has exactly 7 edges. One more edge always closes a cycle.', right: true },
        { text: 'It has none', why: 'Only 7 edges are needed to connect 8 nodes.' },
        { text: 'It depends on the edges', why: 'The numbers alone decide it here.' }
      ]
    },
    {
      q: 'Which graph has no cycle?',
      choices: [
        { text: 'One node in the middle, joined to five others', why: 'Every round trip would use an edge twice.', right: true },
        { text: 'Three nodes, each joined to the other two', why: 'That is a triangle.' },
        { text: 'Four nodes in a ring', why: 'The ring is the cycle.' }
      ]
    },
    {
      q: 'You use this code on a graph with one-way edges: 0→1, 0→2, 1→2. What goes wrong?',
      choices: [
        { text: 'It reports a cycle although there is none', why: '2 is reached in two ways, but you cannot get back to 0. One-way graphs need another test.', right: true },
        { text: 'It misses a cycle', why: 'There is none to miss.' },
        { text: 'It never ends', why: 'Each node is entered once.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'With $n$ nodes and $m$ edges, each node is entered once and each edge is looked at from both ends.',
    space: '$O(n)$',
    spaceExplain: 'The marks, and up to $n$ open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/detect-a-cycle-in-an-undirected-graph',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/detect-a-cycle-in-an-undirected-graph'
  }
};
