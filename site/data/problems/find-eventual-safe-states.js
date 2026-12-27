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
  slug: 'find-eventual-safe-states',
  topic: 'graphs',
  title: 'Find eventual safe states',
  summary: '`adj[u]` lists the nodes that $u$ points to. A node is safe if every walk along the arrows from it must come to an end, whichever arrows you choose. Return all safe nodes from small to large.',
  defaultInput: { adj: [[1, 2], [2, 3], [5], [0], [5], [], []] },
  extraInputs: [{ adj: [[]] }, { adj: [[0]] }, { adj: [[1], [0], [1], []] }, { adj: [[1], [2], []] }],
  makeInput() {
    const n = 6;
    const adj = Array.from({ length: n }, () => []);
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && Math.random() < (a < b ? 0.28 : 0.08)) adj[a].push(b);
    return { adj };
  },
  expected({ adj }) {
    // a node is unsafe if it can reach a node that can reach itself
    const n = adj.length;
    const can = adj.map((row) => adj.map((_, b) => row.includes(b)));
    for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (can[a][k] && can[k][b]) can[a][b] = true;
    return adj.map((_, a) => a).filter((a) => !can[a][a] && !adj.some((_, b) => can[a][b] && can[b][b]));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& g) {',
    '    int n = g.size();',
    '    vector<vector<int>> can(n, vector<int>(n, 0));',
    '    for (int a = 0; a < n; ++a) for (int b : g[a]) can[a][b] = 1;',
    '    for (int k = 0; k < n; ++k) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (can[a][k] && can[k][b]) can[a][b] = 1;',
    '    vector<int> out;',
    '    for (int a = 0; a < n; ++a) { bool ok = true; for (int b = 0; b < n; ++b) if (can[b][b] && (a == b || can[a][b])) ok = false; if (ok) out.push_back(a); }',
    '    return out;',
    '  };',
    '  if (safeNodes({{1, 2}, {2, 3}, {5}, {0}, {5}, {}, {}}) != vector<int>{2, 4, 5, 6}) return 1;',
    '  vector<vector<vector<int>>> fixed = {{{}}, {{0}}, {{1}, {0}, {1}, {}}, {{1, 2, 3, 4}, {1, 2}, {3, 4}, {0, 4}, {}}};',
    '  for (auto& g : fixed) if (safeNodes(g) != ref(g)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 10, odds = 3 + rand() % 12;',
    '    vector<vector<int>> g(n);',
    '    for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (rand() % odds == 0) g[a].push_back(b);',
    '    if (safeNodes(g) != ref(g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The question is about the future of a walk. Answer it from the end: nodes with no way out are safe, and safety spreads backwards.',
    uses: [
      { title: 'Programs that always stop', detail: 'Steps of a program are nodes and jumps are arrows. From a safe step, the program surely comes to an end.' },
      { title: 'Rules that call other rules', detail: 'If rule A starts rule B, and B starts A again, they never finish. Rules that cannot lead there are safe.' }
    ]
  },
  story: {
    title: 'Safety spreads backwards',
    text: 'A node without arrows is safe: the walk ends there at once. A node whose arrows all lead to safe nodes is safe too. So begin at the dead ends and work backwards. Whenever a node turns out to be safe, tell all nodes that point to it: "one arrow of yours is fine". A node that has heard this for all its arrows is safe itself.'
  },
  guessFirst: {
    question: 'Node $A$ has two arrows. One leads to a dead end, the other into a cycle. Is $A$ safe?',
    choices: ['It is safe, since one way ends', 'It is not safe', 'It depends on which arrow comes first'],
    correctIndex: 1,
    explanation: 'Every possible walk must end. Someone who takes the second arrow can go round for ever, so $A$ is not safe.'
  },
  onlyOneNote: 'The walk with three marks from "Detect a cycle in a directed graph" also works: the nodes that end up with the mark $2$, without a cycle behind them, are safe. The way shown here is Kahn\'s algorithm with all arrows turned round.',
  approaches: [
    {
      id: 'backwards',
      name: 'Work backwards from the dead ends',
      wasteful: null,
      idea: 'Count for each node how many arrows go out of it. Nodes with $0$ are safe. For every safe node, lower the count of all nodes that point to it. Whoever reaches $0$ is safe as well.',
      hasCallStack: false,
      pseudo: [
        'procedure safeNodes(adj):',
        '  n = length of adj',
        '  before = array of size n filled with empty list',
        '  open = array of size n filled with 0',
        '  for u from 0 to n - 1:',
        '    open[u] = length of adj[u]',
        '    for each v in adj[u]:',
        '      append u to before[v]',
        '  safe = empty list',
        '  for u from 0 to n - 1:',
        '    if open[u] == 0:',
        '      append u to safe',
        '  head = 0',
        '  while head < length of safe:',
        '    v = safe[head]',
        '    head = head + 1',
        '    for each u in before[v]:',
        '      open[u] = open[u] - 1',
        '      if open[u] == 0:',
        '        append u to safe',
        '  sort safe',
        '  return safe'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> safeNodes(vector<vector<int>> adj) {',
        '    int n = static_cast<int>(adj.size());',
        '    vector<vector<int>> before(n, vector<int>());',
        '    vector<int> open(n, 0);',
        '    for (int u = 0; u < n; ++u) {',
        '        open[u] = static_cast<int>(adj[u].size());',
        '        for (int v : adj[u]) {',
        '            before[v].push_back(u);',
        '        }',
        '    }',
        '    vector<int> safe;',
        '    for (int u = 0; u < n; ++u) {',
        '        if (open[u] == 0) {',
        '            safe.push_back(u);',
        '        }',
        '    }',
        '    int head = 0;',
        '    while (head < static_cast<int>(safe.size())) {',
        '        int v = safe[head];',
        '        head++;',
        '        for (int u : before[v]) {',
        '            open[u]--;',
        '            if (open[u] == 0) {',
        '                safe.push_back(u);',
        '            }',
        '        }',
        '    }',
        '    sort(safe.begin(), safe.end());',
        '    return safe;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'In a park with one-way paths you want the places from which you surely come to an exit. Where do you begin?',
          answer: 'At the exits. Then look for places whose paths all lead to places already known to be good.',
          choices: [
            { text: 'At the exits, and work backwards', why: 'Exits are good for sure, and everything else follows from them.', right: true },
            { text: 'At any place, and try all walks', why: 'There can be endlessly many walks.' },
            { text: 'At the place with the most paths', why: 'More paths mean more ways to go wrong.' }
          ],
          code: ['safe = dead ends; then all nodes whose arrows lead only to safe nodes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'A node $v$ has turned out to be safe. Who should hear about it?',
          answer: 'All nodes with an arrow to $v$.',
          choices: [
            { text: 'The nodes that point to $v$', why: 'One of their arrows is now known to be fine.', right: true },
            { text: 'The nodes that $v$ points to', why: 'They were found to be safe earlier.' },
            { text: 'All nodes', why: 'Nodes without an arrow to $v$ learn nothing from it.' }
          ],
          code: ['safe = all nodes without arrows', 'for each node v in safe, also those added later:', '  for each u that points to v:', '    one more arrow of u is fine'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Node $u$ has $3$ arrows, and $2$ of them are known to be fine. Now the third one is too. What follows?',
          answer: '$u$ is safe and joins the list.',
          choices: [
            { text: '$u$ is safe', why: 'Whichever arrow you take, you come to a safe node.', right: true },
            { text: '$u$ was already safe after the first one', why: 'All its arrows must be fine, not just one.' },
            { text: 'Nothing yet', why: 'Not one arrow is left that could lead into a cycle.' }
          ],
          code: ['open[u] = number of arrows of u', 'safe = all nodes without arrows', 'for each node v in safe, also those added later:', '  for each u that points to v:', '    open[u] = open[u] - 1', '    if no arrow of u is open: append u to safe'],
          added: [0, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: '`adj` says where the arrows of a node go. What do you need in addition?',
          answer: 'For each node, who points to it: all the arrows turned round.',
          choices: [
            { text: 'For each node, a list of those that point to it', why: 'Safety is passed on against the direction of the arrows.', right: true },
            { text: 'For each node, its distance to a dead end', why: 'The distance is not asked for.' },
            { text: 'For each node, all walks that begin there', why: 'There can be endlessly many.' }
          ],
          code: ['before = array of size n filled with empty list', 'open = array of size n filled with 0', 'for u from 0 to n - 1:', '  open[u] = length of adj[u]', '  for each v in adj[u]:', '    append u to before[v]', 'safe = all nodes without arrows', 'head = 0', 'while head < length of safe:', '  v = safe[head]', '  head = head + 1', '  for each u in before[v]:', '    open[u] = open[u] - 1', '    if no arrow of u is open: append u to safe'],
          added: [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why can a node on a cycle never get into the list?',
          answer: 'Its arrow along the cycle leads to a node that would have to be safe first, and so on round the cycle back to itself.',
          choices: [
            { text: 'It waits for the next node on the cycle, which waits in turn', why: 'So none of them can be the first to become safe.', right: true },
            { text: 'It is marked as unsafe at the start', why: 'Nothing is marked as unsafe. Such nodes simply never reach $0$.' },
            { text: 'It has no arrows', why: 'A node on a cycle has at least one.' }
          ],
          code: ['open and before from adj', 'safe = empty list', 'for u from 0 to n - 1:', '  if open[u] == 0:', '    append u to safe', 'head = 0', 'while head < length of safe:', '  v = safe[head]', '  head = head + 1', '  for each u in before[v]:', '    open[u] = open[u] - 1', '    if open[u] == 0:', '      append u to safe'],
          added: [1, 2, 3, 4, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is the list sorted at the end?',
          answer: 'Nodes join in the order in which they are found to be safe. The task wants them from small to large.',
          choices: [
            { text: 'They were found from the end backwards, not by number', why: 'A large number can be found before a small one.', right: true },
            { text: 'Sorting removes copies', why: 'There are none. Each node reaches $0$ once.' },
            { text: 'Unsafe nodes are dropped by it', why: 'They never got into the list.' }
          ],
          code: ['procedure safeNodes(adj):', '  n = length of adj', '  before = array of size n filled with empty list', '  open = array of size n filled with 0', '  for u from 0 to n - 1:', '    open[u] = length of adj[u]', '    for each v in adj[u]:', '      append u to before[v]', '  safe = empty list', '  for u from 0 to n - 1:', '    if open[u] == 0:', '      append u to safe', '  head = 0', '  while head < length of safe:', '    v = safe[head]', '    head = head + 1', '    for each u in before[v]:', '      open[u] = open[u] - 1', '      if open[u] == 0:', '        append u to safe', '  sort safe', '  return safe'],
          added: [20, 21]
        }
      ],
      generateSteps({ adj }) {
        const n = adj.length;
        const before = Array.from({ length: n }, () => []);
        adj.forEach((row, u) => row.forEach((v) => before[v].push(u)));
        const open = adj.map((row) => row.length);
        const safe = open.map((o, u) => (o ? -1 : u)).filter((u) => u >= 0);
        const steps = [];
        let head = 0;
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(adj, { tags: open, active: active.map((i) => `v${i}`), found: found.map((i) => `v${i}`), done: safe.filter((v) => !active.includes(v) && !found.includes(v)).map((i) => `v${i}`) }),
          trays: [{ label: 'safe', items: safe.map((v) => ({ id: `s${v}`, val: v })), active: head < safe.length ? [head] : [] }],
          ...o
        });
        push({ say: `The small number at each node says how many of its arrows are not yet known to be fine. ${safe.length ? `Safe at once: ${safe.join(', ')}.` : 'There is no dead end.'}`, vars: { n, head }, pseudoLine: [5, 10, 11], cppLine: [9, 16, 17] }, [], safe);
        while (head < safe.length) {
          const v = safe[head];
          const ready = before[v].filter((u) => open[u] === 1);
          if (asks < 3 && before[v].length) {
            asks++;
            const u = before[v].find((x) => open[x] > 1) ?? before[v][0];
            const ok = open[u] === 1;
            push({
              say: `${v} is safe. ${before[v].join(', ')} point${before[v].length === 1 ? 's' : ''} to it.`,
              ask: { q: `${u} has ${open[u]} arrow${open[u] === 1 ? '' : 's'} not yet known to be fine, and one of them leads to ${v}, which is safe. What about ${u}?`, choices: [
                { text: `${u} is safe now`, why: ok ? 'It was the last open arrow.' : `${open[u] - 1} more arrow${open[u] === 2 ? ' is' : 's are'} still open.`, right: ok },
                { text: `${u} has one open arrow less, but is not safe yet`, why: ok ? 'Its last open arrow has just been cleared.' : 'All its arrows must be fine, not just this one.', right: !ok },
                { text: `${u} is unsafe`, why: 'A safe target is never a reason for that.' }
              ] },
              vars: { v, head }, pseudoLine: [14, 15, 16], cppLine: [22, 23, 24]
            }, [v]);
          }
          head++;
          before[v].forEach((u) => open[u]--);
          ready.forEach((u) => safe.push(u));
          push({ say: before[v].length ? `One arrow less for ${before[v].join(', ')}.${ready.length ? ` ${ready.join(', ')} ${ready.length === 1 ? 'is' : 'are'} safe too.` : ''}` : `${v} is safe, but nobody points to it.`, vars: { v, head }, pseudoLine: ready.length ? [16, 17, 18, 19] : before[v].length ? [16, 17, 18] : [14, 15, 16], cppLine: ready.length ? [24, 25, 26, 27] : before[v].length ? [24, 25, 26] : [22, 23, 24] }, [v], ready);
        }
        safe.sort((a, b) => a - b);
        push({ say: safe.length === n ? 'All nodes are safe. There is no cycle.' : `Safe: ${safe.length ? safe.join(', ') : 'none'}. The others can run into a cycle.`, vars: { n, head }, pseudoLine: [20, 21], cppLine: [31, 32], result: [...safe] });
        return steps;
      }
    }
  ],
  slips: [
    'Taking a node as safe when one of its arrows is fine. All of them must be.',
    'Passing safety on in the direction of the arrows. It goes backwards.',
    'Forgetting to sort the result.'
  ],
  quiz: [
    {
      q: 'The arrows are 0→1, 1→0 and 2→0. Node 3 has no arrows. Which nodes are safe?',
      choices: [
        { text: 'Only 3', why: '0 and 1 form a cycle, and 2 leads into it.', right: true },
        { text: '2 and 3', why: '2 is on no cycle, but its only arrow leads into one.' },
        { text: 'None', why: 'From 3 the walk ends at once.' }
      ]
    },
    {
      q: 'All nodes of a graph are safe. What does that say about the graph?',
      choices: [
        { text: 'It has no cycle', why: 'Any node on a cycle would be unsafe.', right: true },
        { text: 'It has no arrows', why: 'A chain has arrows, and all its nodes are safe.' },
        { text: 'Every node can reach every other', why: 'Then there would be cycles.' }
      ]
    },
    {
      q: 'How does this differ from Kahn\'s algorithm for an order of courses?',
      choices: [
        { text: 'The arrows are used backwards, and outgoing ones are counted', why: 'Everything else is the same, line by line.', right: true },
        { text: 'It needs a stack and not a line', why: 'A simple line is used in both.' },
        { text: 'It works only without cycles', why: 'With cycles it is most interesting: their nodes stay out of the list.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m + n \\log n)$',
    timeExplain: 'With $n$ nodes and $m$ arrows, each arrow is used twice. Sorting the safe nodes adds $n \\log n$.',
    space: '$O(n + m)$',
    spaceExplain: 'The turned-round lists hold one entry for each arrow.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-eventual-safe-states',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/find-eventual-safe-states'
  }
};
