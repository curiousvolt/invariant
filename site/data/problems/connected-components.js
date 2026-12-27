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
  slug: 'connected-components',
  topic: 'graphs',
  title: 'Connected Components',
  summary: 'A graph has $n$ nodes and some edges without direction. Two nodes belong together if you can get from one to the other along edges. How many separate parts does the graph have?',
  defaultInput: { n: 7, edges: [[0, 1], [1, 2], [2, 0], [3, 4], [5, 6]] },
  extraInputs: [{ n: 1, edges: [] }, { n: 4, edges: [] }, { n: 3, edges: [[0, 1], [1, 2]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const edges = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.2) edges.push([a, b]);
    return { n, edges };
  },
  expected({ n, edges }) {
    const mark = Array.from({ length: n }, (_, i) => i);
    for (let round = 0; round < n; round++) for (const [a, b] of edges) mark[a] = mark[b] = Math.min(mark[a], mark[b]);
    return new Set(mark).size;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](int n, const vector<vector<int>>& e) {',
    '    vector<int> m(n);',
    '    for (int i = 0; i < n; ++i) m[i] = i;',
    '    for (int r = 0; r < n; ++r) for (auto& x : e) m[x[0]] = m[x[1]] = min(m[x[0]], m[x[1]]);',
    '    return (int)set<int>(m.begin(), m.end()).size();',
    '  };',
    '  if (countParts(1, {}) != 1 || countParts(4, {}) != 4 || countParts(4, {{0, 1}, {1, 2}}) != 2) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 20;',
    '    vector<vector<int>> e;',
    '    for (int i = 0, m = rand() % (2 * n); i < m; ++i) e.push_back({rand() % n, rand() % n});',
    '    if (countParts(n, e) != ref(n, e)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Pour paint on a node and let it run along the edges. How many times do you have to open a new tin?',
    uses: [
      { title: 'Groups of friends', detail: 'Two people are in the same group if a chain of friends links them. How many groups are there?' },
      { title: 'Islands on a map', detail: 'Fields that touch form an island. Counting islands is counting parts of a graph.' }
    ]
  },
  story: {
    title: 'One start, one part',
    text: 'Begin at any node that has not been visited and visit everything you can reach. That is exactly one whole part, neither more nor less. If a node is still unvisited afterwards, it must lie in another part, for otherwise you would have reached it. So the number of fresh starts is the number of parts.'
  },
  guessFirst: {
    question: 'A graph has $6$ nodes and not a single edge. How many parts does it have?',
    choices: ['$0$', '$1$', '$6$'],
    correctIndex: 2,
    explanation: 'Nobody can reach anybody else, so every node is a part of its own.'
  },
  onlyOneNote: 'Joining nodes with a union-find also counts the parts, and it has a lesson of its own. Here the walk through the graph is the idea.',
  approaches: [
    {
      id: 'fresh-starts',
      name: 'Count the fresh starts',
      wasteful: null,
      idea: 'Go through all nodes. At each one that has not been visited, count one part and visit everything that can be reached from it.',
      hasCallStack: false,
      pseudo: [
        'procedure countParts(n, edges):',
        '  near = array of size n filled with empty list',
        '  for each e in edges:',
        '    append e[1] to near[e[0]]',
        '    append e[0] to near[e[1]]',
        '  seen = array of size n filled with false',
        '  parts = 0',
        '  for i from 0 to n - 1:',
        '    if not seen[i]:',
        '      parts = parts + 1',
        '      seen[i] = true',
        '      line = [i]',
        '      head = 0',
        '      while head < length of line:',
        '        u = line[head]',
        '        head = head + 1',
        '        for each v in near[u]:',
        '          if not seen[v]:',
        '            seen[v] = true',
        '            append v to line',
        '  return parts'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countParts(int n, const vector<vector<int>>& edges) {',
        '    vector<vector<int>> near(n);',
        '    for (const vector<int>& e : edges) {',
        '        near[e[0]].push_back(e[1]);',
        '        near[e[1]].push_back(e[0]);',
        '    }',
        '    vector<bool> seen(n, false);',
        '    int parts = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        if (!seen[i]) {',
        '            parts++;',
        '            seen[i] = true;',
        '            vector<int> line = {i};',
        '            int head = 0;',
        '            while (head < (int)line.size()) {',
        '                int u = line[head];',
        '                head++;',
        '                for (int v : near[u]) {',
        '                    if (!seen[v]) {',
        '                        seen[v] = true;',
        '                        line.push_back(v);',
        '                    }',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return parts;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You start at a node and visit everything you can reach. What have you found?',
          answer: 'Exactly one part of the graph.',
          choices: [
            { text: 'One whole part', why: 'Everything in it can be reached, and nothing outside.', right: true },
            { text: 'The whole graph', why: 'Only if the graph hangs together.' },
            { text: 'All neighbours of the node', why: 'You go on from the neighbours as well.' }
          ],
          code: ['visit everything reachable from a node: that is one part'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look for the next node that is still unvisited and start again there.',
          choices: [
            { text: 'A new walk from each node that is still unvisited', why: 'Each walk uncovers one more part.', right: true },
            { text: 'A new walk from every node', why: 'Then a part with $5$ nodes would be counted five times.' },
            { text: 'One walk for each edge', why: 'Edges join nodes, they are not parts.' }
          ],
          code: ['for each node i:', '  if i is unvisited: count one part and visit all of it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you visit a whole part?',
          answer: 'Keep a line of nodes. Take the next one, and add all its unvisited neighbours.',
          choices: [
            { text: 'Take a node from the line and add its unvisited neighbours', why: 'The line runs empty when the part is complete.', right: true },
            { text: 'Visit only the direct neighbours', why: 'Nodes further away would be missed.' },
            { text: 'Follow a single path to its end', why: 'Branches would be left out.' }
          ],
          code: ['for each node i:', '  if i is unvisited:', '    parts = parts + 1', '    put i into a line', '    while the line is not empty: take a node, add its unvisited neighbours'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be remembered through all walks?',
          answer: 'Which nodes have been visited, and how many parts were counted.',
          choices: [
            { text: '`seen` and `parts`', why: '`seen` is shared by all walks, or parts would be counted twice.', right: true },
            { text: 'The line of the last walk', why: 'It is empty at the end.' },
            { text: 'The path to each node', why: 'Only whether it can be reached matters.' }
          ],
          code: ['procedure countParts(n, edges):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  seen = array of size n filled with false', '  parts = 0', 'for each node i:', '  if i is unvisited: count one part, and visit all of it with a line of nodes'],
          added: [0, 1, 2, 3, 4, 5, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'A neighbour has been visited already. What do you do?',
          answer: 'Nothing. It is in the line or was there before.',
          choices: [
            { text: 'Skip it', why: 'Otherwise two neighbours would send each other back and forth for ever.', right: true },
            { text: 'Count a new part', why: 'It belongs to the present part.' },
            { text: 'Stop the walk', why: 'Other neighbours may be new.' }
          ],
          code: ['procedure countParts(n, edges):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  seen = array of size n filled with false', '  parts = 0', '  for i from 0 to n - 1:', '    if not seen[i]:', '      parts = parts + 1', '      seen[i] = true', '      line = [i]', '      head = 0', '      while head < length of line:', '        u = line[head]', '        head = head + 1', '        for each v in near[u]:', '          if not seen[v]:', '            seen[v] = true', '            append v to line', '  return parts'],
          added: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A node has no edge at all. What happens to it?',
          answer: 'It is a fresh start of its own, and its walk ends at once.',
          choices: [
            { text: 'It counts as one part', why: 'The line holds only this node.', right: true },
            { text: 'It is not counted', why: 'The loop goes over all nodes, also over lonely ones.' },
            { text: 'It belongs to the part before it', why: 'They are not joined by an edge.' }
          ],
          code: ['procedure countParts(n, edges):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  seen = array of size n filled with false', '  parts = 0', '  for i from 0 to n - 1:', '    if not seen[i]:', '      parts = parts + 1', '      seen[i] = true', '      line = [i]', '      head = 0', '      while head < length of line:', '        u = line[head]', '        head = head + 1', '        for each v in near[u]:', '          if not seen[v]:', '            seen[v] = true', '            append v to line', '  return parts'],
          added: [7, 8, 9]
        }
      ],
      generateSteps({ n, edges }) {
        const near = Array.from({ length: n }, () => []);
        for (const [a, b] of edges) {
          near[a].push(b);
          near[b].push(a);
        }
        const steps = [];
        const part = Array(n).fill(undefined);
        let parts = 0;
        let asks = 0;
        const push = (hot, o, line = []) => steps.push({ items: [], graph: { ...draw(near, { tags: part, active: hot.map((i) => `v${i}`), done: part.map((_, i) => i).filter((i) => part[i] !== undefined).map((i) => `v${i}`) }), directed: false }, trays: [tray('line', line)], vars: { parts }, ...o });
        push([], { say: `${n} ${n === 1 ? 'node' : 'nodes'}, none visited yet. Under a node you will see the number of its part.`, pseudoLine: [1, 2, 3, 4, 5, 6], cppLine: [4, 5, 6, 7, 9, 10] });
        for (let i = 0; i < n; i++) {
          if (asks < 3 && i > 0 && (part[i] === undefined || asks < 1)) {
            asks++;
            push([i], {
              say: `Now look at node ${i}.`, pseudoLine: 7, cppLine: 11,
              ask: ask(`${parts} ${parts === 1 ? 'part has' : 'parts have'} been found, and it is the turn of node ${i}. ${part[i] === undefined ? 'It is' : 'It has been'} ${part[i] === undefined ? 'unvisited' : `visited and belongs to part ${part[i]}`}. What now?`,
                ['Count a new part and visit it', part[i] === undefined ? 'None of the earlier walks could reach it.' : 'Its part has been counted already.', part[i] === undefined],
                ['Go on to the next node', part[i] === undefined ? 'Then its part would be missed.' : 'It was reached from an earlier start.', part[i] !== undefined],
                ['Stop', 'Later nodes may still be unvisited.'])
            });
          }
          if (part[i] !== undefined) {
            push([i], { say: `Node ${i} already belongs to part ${part[i]}. Go on.`, pseudoLine: 7, cppLine: 11 });
            continue;
          }
          parts++;
          part[i] = parts;
          push([i], { say: `Node ${i} is unvisited. Begin part ${parts} here.`, pseudoLine: [8, 9, 10, 11, 12], cppLine: [12, 13, 14, 15, 16] }, [i]);
          const line = [i];
          while (line.length) {
            const u = line.shift();
            const fresh = near[u].filter((v, k) => part[v] === undefined && near[u].indexOf(v) === k);
            fresh.forEach((v) => {
              part[v] = parts;
              line.push(v);
            });
            push([u], { say: fresh.length ? `From ${u} you reach ${fresh.join(' and ')}. Put ${fresh.length === 1 ? 'it' : 'them'} in the line.` : `Node ${u} has no unvisited neighbour.`, pseudoLine: [13, 14, 15, 16, 17, 18, 19], cppLine: [17, 18, 19, 20, 21, 22, 23] }, line);
          }
        }
        if (!asks) push([], { say: 'All nodes have been looked at.', pseudoLine: 7, cppLine: 11, ask: ask('Why is each part counted only once?', ['Its first node starts a walk that visits all the others', 'They are no longer unvisited when their turn comes.', true], ['Each part has one node', 'A part can have many nodes.'], ['Edges are counted, not nodes', 'Fresh starts are counted.']) });
        push([], { say: `The graph has ${parts} ${parts === 1 ? 'part' : 'parts'}.`, pseudoLine: 20, cppLine: 29, result: parts });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting nodes without edges. Each of them is a part.',
    'Resetting the visited marks before each walk.',
    'Storing an edge in one direction only.'
  ],
  quiz: [
    {
      q: 'A graph has $5$ nodes and the edges $0-1$, $1-2$, $3-4$. How many parts are there?',
      choices: [
        { text: '$2$', why: 'The nodes 0, 1, 2 hang together, and so do 3 and 4.', right: true },
        { text: '$3$', why: 'That is the number of edges.' },
        { text: '$1$', why: 'Nothing joins the two groups.' }
      ]
    },
    {
      q: 'You add an edge between two nodes of the same part. What happens to the number of parts?',
      choices: [
        { text: 'It stays the same', why: 'They could reach each other already.', right: true },
        { text: 'It goes down by one', why: 'That is so only if the edge joins two parts.' },
        { text: 'It goes up by one', why: 'An edge can never separate nodes.' }
      ]
    },
    {
      q: 'How many walks are started in a graph that hangs together completely?',
      choices: [
        { text: 'One', why: 'The first walk reaches every node.', right: true },
        { text: 'One for each node', why: 'All others are visited when their turn comes.' },
        { text: 'None', why: 'The first node is always a fresh start.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each of the $n$ nodes enters the line once, and each of the $m$ edges is looked at from both ends.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists of neighbours, the marks and the line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/connected-components',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/connected-components'
  }
};
