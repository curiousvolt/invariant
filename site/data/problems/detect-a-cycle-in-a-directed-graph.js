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
  slug: 'detect-a-cycle-in-a-directed-graph',
  topic: 'graphs',
  title: 'Detect a cycle in a directed graph',
  summary: 'Edges are arrows and can be used in one direction only. `adj[u]` lists the nodes that $u$ points to. Say whether you can start at some node, follow the arrows, and come back to it.',
  defaultInput: { adj: [[1, 2], [2], [3], [], [2, 5], [6], [4]] },
  extraInputs: [{ adj: [[]] }, { adj: [[0]] }, { adj: [[1], [0]] }, { adj: [[1, 2], [2], []] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const adj = Array.from({ length: n }, () => []);
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && Math.random() < (a < b ? 0.3 : 0.07)) adj[a].push(b);
    return { adj };
  },
  expected({ adj }) {
    // can[a][b]: b can be reached from a in at least one step
    const n = adj.length;
    const can = adj.map((row) => adj.map((_, b) => row.includes(b)));
    for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (can[a][k] && can[k][b]) can[a][b] = true;
    return can.some((row, a) => row[a]);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size();',
    '    vector<vector<int>> can(n, vector<int>(n, 0));',
    '    for (int a = 0; a < n; ++a) for (int b : g[a]) can[a][b] = 1;',
    '    for (int k = 0; k < n; ++k) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (can[a][k] && can[k][b]) can[a][b] = 1;',
    '    for (int a = 0; a < n; ++a) if (can[a][a]) return true;',
    '    return false;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{{}}, {{0}}, {{1}, {0}}, {{1, 2}, {2}, {}}, {{1}, {2}, {0}}, {{}, {0}, {0, 1}}, {{1}, {}, {3}, {2}}};',
    '  for (auto& g : fixed) if (hasCycle(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 10, odds = 3 + rand() % 12;',
    '    vector<vector<int>> g(n);',
    '    for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (rand() % odds == 0) g[a].push_back(b);',
    '    if (hasCycle(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Without a cycle, a set of "this before that" rules can be followed. With a cycle, it never can.',
    uses: [
      { title: 'Programs that wait for each other', detail: 'A waits for B, B waits for C, and C waits for A. Nobody moves. Such a cycle is called a deadlock.' },
      { title: 'Formulas in a spreadsheet', detail: 'If one cell needs a second one, and the second needs the first, the program must report an error.' }
    ]
  },
  story: {
    title: 'Three colours of chalk',
    text: 'With one-way arrows, meeting a marked node proves nothing: two different ways may lead to the same place without any way back. What matters is whether you are still on the way that began there. So use three marks: $0$ for "not seen", $1$ for "on my current way", $2$ for "finished". Only an arrow to a node with $1$ closes a circle.'
  },
  guessFirst: {
    question: 'The arrows are 0→1, 0→2 and 1→2. Is there a cycle?',
    choices: ['There is, the three nodes form a triangle', 'There is, since 2 can be reached in two ways', 'There is none'],
    correctIndex: 2,
    explanation: 'No arrow leaves $2$, so whoever gets there is stuck. In a graph with two-way edges this triangle would be a cycle. With arrows the direction decides.'
  },
  onlyOneNote: 'Kahn\'s algorithm can also find it: if fewer than $n$ nodes come out, there is a cycle. The walk below is worth knowing because it can also tell you which nodes are on the cycle.',
  approaches: [
    {
      id: 'three-marks',
      name: 'Walk with three marks',
      wasteful: null,
      idea: 'Walk depth first. Give a node the mark $1$ when you enter it and $2$ when everything behind it is finished. An arrow to a node marked $1$ leads back to your own way, so it closes a cycle.',
      hasCallStack: true,
      pseudo: [
        'procedure findCycle(node, adj, mark):',
        '  mark[node] = 1',
        '  for each u in adj[node]:',
        '    if mark[u] == 1:',
        '      return true',
        '    if mark[u] == 0:',
        '      if findCycle(u, adj, mark):',
        '        return true',
        '  mark[node] = 2',
        '  return false',
        'procedure hasCycle(adj):',
        '  n = length of adj',
        '  mark = array of size n filled with 0',
        '  for v from 0 to n - 1:',
        '    if mark[v] == 0:',
        '      if findCycle(v, adj, mark):',
        '        return true',
        '  return false'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool findCycle(int node, vector<vector<int>>& adj, vector<int>& mark) {',
        '    mark[node] = 1;',
        '    for (int u : adj[node]) {',
        '        if (mark[u] == 1) {',
        '            return true;',
        '        }',
        '        if (mark[u] == 0) {',
        '            if (findCycle(u, adj, mark)) {',
        '                return true;',
        '            }',
        '        }',
        '    }',
        '    mark[node] = 2;',
        '    return false;',
        '}',
        '',
        'bool hasCycle(vector<vector<int>> adj) {',
        '    int n = static_cast<int>(adj.size());',
        '    vector<int> mark(n, 0);',
        '    for (int v = 0; v < n; ++v) {',
        '        if (mark[v] == 0) {',
        '            if (findCycle(v, adj, mark)) {',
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
          question: 'You follow one-way streets with a thread behind you. When do you know that you have driven in a circle?',
          answer: 'When a street leads you to a place through which your own thread runs.',
          choices: [
            { text: 'You arrive at a place on your own thread', why: 'From there you came here, and now you are back.', right: true },
            { text: 'You arrive at a place you know from yesterday', why: 'If its thread was wound up again, it is not on your way now.' },
            { text: 'You arrive at a dead end', why: 'Then you wind the thread back. That is no circle.' }
          ],
          code: ['walk; an arrow back to the current way means a cycle'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You are at a node and look at its arrows. What do you do with each?',
          answer: 'Go into new nodes. For nodes seen before, check whether they are on the current way.',
          choices: [
            { text: 'Enter new nodes, check the others', why: 'A node on the current way closes a cycle.', right: true },
            { text: 'Enter all nodes', why: 'On a cycle this would never end.' },
            { text: 'Enter new nodes, ignore the others', why: 'That would miss every cycle.' }
          ],
          code: ['procedure findCycle(node):', '  for each u in adj[node]:', '    if u is on the current way: there is a cycle', '    if u is new: findCycle(u)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have looked at everything behind node $2$ and go back. What must happen to its mark?',
          answer: 'It changes from "on the way" to "finished".',
          choices: [
            { text: 'It becomes "finished"', why: 'You leave it, so it is no longer on your way.', right: true },
            { text: 'It stays "on the way"', why: 'Another way that reaches $2$ later would look like a cycle.' },
            { text: 'It becomes "new" again', why: 'It would be right, but everything behind it would be walked again and again.' }
          ],
          code: ['procedure findCycle(node):', '  mark node as on the way', '  for each u in adj[node]:', '    if u is on the way: there is a cycle', '    if u is new: findCycle(u)', '  mark node as finished'],
          added: [1, 3, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How many different marks does a node need?',
          answer: 'Three: $0$ for new, $1$ for on the current way, $2$ for finished.',
          choices: [
            { text: 'Three', why: 'With two you could not tell "on my way" from "finished".', right: true },
            { text: 'Two', why: 'That is enough for two-way edges. With arrows it gives false alarms.' },
            { text: 'One for each start', why: 'Finished nodes stay finished for all later starts.' }
          ],
          code: ['procedure findCycle(node, adj, mark):', '  mark[node] = 1', '  for each u in adj[node]:', '    if mark[u] == 1:', '      return true', '    if mark[u] == 0: findCycle(u, adj, mark)', '  mark[node] = 2', '  return false'],
          added: [0, 1, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'An arrow leads to a node marked $2$. What do you do?',
          answer: 'Nothing. Everything behind it was searched, and no cycle was found there.',
          choices: [
            { text: 'Skip it', why: 'It cannot lead back to your way, or that would have been found.', right: true },
            { text: 'Report a cycle', why: 'It is only a second way to the same place.' },
            { text: 'Walk through it once more', why: 'The result would be the same as before.' }
          ],
          code: ['procedure findCycle(node, adj, mark):', '  mark[node] = 1', '  for each u in adj[node]:', '    if mark[u] == 1:', '      return true', '    if mark[u] == 0:', '      if findCycle(u, adj, mark):', '        return true', '  mark[node] = 2', '  return false'],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A node has an arrow to itself. Is it noticed?',
          answer: 'It is. The node gets the mark $1$ before its arrows are looked at, so the arrow leads to a $1$.',
          choices: [
            { text: 'It is found as a cycle', why: 'The mark is set before the loop begins.', right: true },
            { text: 'It is skipped', why: 'Only arrows to finished nodes are skipped.' },
            { text: 'It makes the walk endless', why: 'Marked nodes are never entered again.' }
          ],
          code: ['procedure findCycle(node, adj, mark):', '  mark[node] = 1', '  for each u in adj[node]:', '    if mark[u] == 1:', '      return true', '    if mark[u] == 0:', '      if findCycle(u, adj, mark):', '        return true', '  mark[node] = 2', '  return false', 'procedure hasCycle(adj):', '  n = length of adj', '  mark = array of size n filled with 0', '  for v from 0 to n - 1:', '    if mark[v] == 0:', '      if findCycle(v, adj, mark):', '        return true', '  return false'],
          added: [10, 11, 12, 13, 14, 15, 16, 17]
        }
      ],
      generateSteps({ adj }) {
        const n = adj.length;
        const mark = Array(n).fill(0);
        const stack = [];
        const steps = [];
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: [],
          graph: draw(adj, { tags: mark, active: active.map((i) => `v${i}`), found: stack.filter((v) => !active.includes(v)).map((i) => `v${i}`), done: mark.map((m, i) => (m === 2 && !active.includes(i) ? `v${i}` : '')).filter(Boolean) }),
          callStack: stack.map((v) => `findCycle(${v})`),
          ...o
        });
        push({ say: 'The small number at each node is its mark: 0 new, 1 on the way, 2 finished.', vars: { n }, pseudoLine: [11, 12, 13], cppLine: [20, 21, 22] });
        const go = (node) => {
          mark[node] = 1;
          stack.push(node);
          push({ say: `Enter ${node} and mark it 1. ${adj[node].length ? `It points to ${adj[node].join(', ')}.` : 'It points to nothing.'}`, vars: { node }, pseudoLine: [0, 1], cppLine: [3, 4] }, [node]);
          for (const u of adj[node]) {
            if (mark[u] === 0) {
              if (go(u)) { stack.pop(); return true; }
              continue;
            }
            const cycle = mark[u] === 1;
            if (asks < 3 || (cycle && asks < 4)) {
              asks++;
              push({
                say: `${node} points to ${u}, which has the mark ${mark[u]}.`,
                ask: { q: `The current way is ${stack.join(' → ')}. ${node} points to ${u}, which has the mark ${mark[u]}. What does that mean?`, choices: [
                  { text: 'A cycle is closed', why: cycle ? `${u} is on the current way, so you have come back to it.` : `${u} is finished and not on the current way.`, right: cycle },
                  { text: 'It is only another way to a finished node', why: cycle ? 'The mark 1 says that it is not finished.' : 'Everything behind it has been searched already.', right: !cycle },
                  { text: `${u} has to be entered again`, why: 'Only nodes with the mark 0 are entered.' }
                ] },
                vars: { node, u }, pseudoLine: cycle ? 3 : [3, 5], cppLine: cycle ? 6 : [6, 9]
              }, [node]);
            }
            if (cycle) {
              push({ say: `${u} is on the current way. The arrow ${node} → ${u} closes a cycle.`, vars: { node, u }, pseudoLine: [3, 4], cppLine: [6, 7] }, [node, u].filter((v, i, all) => all.indexOf(v) === i));
              stack.pop();
              return true;
            }
          }
          mark[node] = 2;
          stack.pop();
          push({ say: `Everything behind ${node} is searched. Mark it 2.`, vars: { node }, pseudoLine: [8, 9], cppLine: [15, 16] }, [node]);
          return false;
        };
        let answer = false;
        for (let v = 0; v < n && !answer; v++) if (!mark[v]) answer = go(v);
        push({ say: answer ? 'The find is passed up: the graph has a cycle.' : 'All nodes are finished. There is no cycle.', vars: { n }, pseudoLine: answer ? [15, 16] : 17, cppLine: answer ? [24, 25] : 29, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Using only "seen" and "not seen". Two ways to one node would look like a cycle.',
    'Forgetting to set the mark to $2$ when leaving a node.',
    'Starting only at node $0$.'
  ],
  quiz: [
    {
      q: 'The arrows are 0→1, 1→2, 2→0 and 3→0. Which nodes can a walk start from and find the cycle?',
      choices: [
        { text: 'From any of the four', why: 'From 3 you get to 0, and from there round the cycle.', right: true },
        { text: 'Only from 0, 1 and 2', why: '3 is not on the cycle, but it leads to it.' },
        { text: 'Only from 0', why: 'The cycle can be entered at any of its nodes.' }
      ]
    },
    {
      q: 'Two nodes point to each other. Is that a cycle here?',
      choices: [
        { text: 'It is, with two arrows', why: 'You can go there and come back along different arrows.', right: true },
        { text: 'It is not, you need three nodes', why: 'That is so for two-way edges, where both arrows are one edge.' },
        { text: 'It is not, it is the way you came', why: 'The arrow back is an arrow of its own.' }
      ]
    },
    {
      q: 'A graph has no cycle. Which marks do the nodes have in the end?',
      choices: [
        { text: 'All have $2$', why: 'Every node was entered once and left again.', right: true },
        { text: 'All have $1$', why: 'Each mark becomes 2 when the node is left.' },
        { text: 'Those not reached from 0 have $0$', why: 'The outer loop starts there as well.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'With $n$ nodes and $m$ arrows, each node is entered once and each arrow is looked at once.',
    space: '$O(n)$',
    spaceExplain: 'The marks, and up to $n$ open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/detect-a-cycle-in-a-directed-graph',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/detect-a-cycle-in-a-directed-graph'
  }
};
