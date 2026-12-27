// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });

const plan = [
  'procedure neighbours(n, edges):',
  '  adj = n empty lists',
  '  for each (a, b) in edges:',
  '    append b to adj[a]',
  '    append a to adj[b]',
  '  return adj'
];

export default {
  slug: 'introduction-to-graph',
  topic: 'graphs',
  title: 'Introduction to Graph',
  summary: 'A graph consists of nodes, here with the numbers $0$ to $n - 1$, and edges that join two of them. You are given the edges as pairs, and each can be used in both directions. For each node, make a list of its neighbours in the order of the edges.',
  defaultInput: { n: 5, edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]] },
  extraInputs: [{ n: 2, edges: [[0, 1]] }, { n: 4, edges: [[0, 1], [1, 2]] }, { n: 1, edges: [] }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 4);
    const all = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push(Math.random() < 0.5 ? [a, b] : [b, a]);
    return { n, edges: all.sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 5)) };
  },
  expected({ n, edges }) {
    return Array.from({ length: n }, (_, v) => edges.filter((e) => e.includes(v)).map(([a, b]) => (a === v ? b : a)));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int n = 1 + rand() % 8;',
    '    vector<vector<int>> edges;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 3 == 0) edges.push_back({a, b});',
    '    vector<vector<int>> got = neighbours(n, edges);',
    '    if ((int)got.size() != n) return 1;',
    '    for (int v = 0; v < n; ++v) {',
    '      vector<int> want;',
    '      for (auto& e : edges) { if (e[0] == v) want.push_back(e[1]); if (e[1] == v) want.push_back(e[0]); }',
    '      if (got[v] != want) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Roads between towns, friends in a class, links between web pages: all of these are the same thing, points and lines.',
    uses: [
      { title: 'One picture for many tasks', detail: 'Once you see that something is a graph, you can use all the known ways to walk through it.' },
      { title: 'The question asked most often', detail: 'Nearly every graph program asks again and again: who are the neighbours of this node? The lists answer it at once.' }
    ]
  },
  story: {
    title: 'An address book for each town',
    text: 'You have a pile of cards, and each card names two towns with a road between them. To plan a trip, you would have to go through the whole pile at every town. So make an address book first: take each card once, and write it down in both towns. The road from town $0$ to town $1$ is also a road from $1$ to $0$. From then on you open the page of a town and see at once where you can go.'
  },
  guessFirst: {
    question: 'There are $5$ edges. How many entries do all lists hold together?',
    choices: ['$10$', '$5$', '$25$'],
    correctIndex: 0,
    explanation: 'Each edge is written down at both ends.'
  },
  onlyOneNote: 'The other common way is a table with $n$ rows and $n$ columns, with a $1$ where two nodes are joined. It answers "is there an edge?" at once, but needs $n^2$ cells, even if there are few edges.',
  approaches: [
    {
      id: 'neighbour-lists',
      name: 'A list of neighbours for each node',
      wasteful: null,
      idea: 'Start with an empty list for each node. For each edge, write each end into the list of the other end.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> neighbours(int n, vector<vector<int>> edges) {',
        '    vector<vector<int>> adj(n);',
        '    for (int i = 0; i < (int)edges.size(); i++) {',
        '        int a = edges[i][0];',
        '        int b = edges[i][1];',
        '        adj[a].push_back(b);',
        '        adj[b].push_back(a);',
        '    }',
        '    return adj;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know of each node?',
          answer: 'Which nodes it is joined to.',
          choices: [
            { text: 'Its neighbours', why: 'With them you can walk through the graph.', right: true },
            { text: 'Its place in the picture', why: 'A graph can be drawn in many ways. Only the edges count.' },
            { text: 'Its value', why: 'Here the nodes are just numbers.' }
          ],
          code: ['for each node: a list of its neighbours'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take one edge after the other.',
          choices: [
            { text: 'One round per edge', why: 'So each edge is read only once.', right: true },
            { text: 'One round per node, through all edges', why: 'That works, but reads all edges again and again.' },
            { text: 'One round per pair of nodes', why: 'Most pairs are not joined.' }
          ],
          code: ['start with empty lists', 'for each edge:', '  write it into the lists'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The edge joins $a$ and $b$. What do you write down?',
          answer: '$b$ in the list of $a$, and $a$ in the list of $b$.',
          choices: [
            { text: 'Each one in the list of the other', why: 'The edge can be used in both directions.', right: true },
            { text: 'Only $b$ in the list of $a$', why: 'That would be a one-way road.' },
            { text: '$a$ in the list of $a$', why: 'Then a node would be its own neighbour.' }
          ],
          code: ['start with empty lists', 'for each (a, b) in edges:', plan[3], plan[4]],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does `adj` look like?',
          answer: 'A list with $n$ lists in it.',
          choices: [
            { text: '$n$ lists, one for each node', why: '`adj[v]` holds the neighbours of $v$.', right: true },
            { text: 'One list with all edges', why: 'That is the input.' },
            { text: 'One number for each node', why: 'A node can have many neighbours.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5]],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What would change for one-way roads?',
          answer: 'Only one of the two lines is needed.',
          choices: [
            { text: 'Leave out `append a to adj[b]`', why: 'Then you can go from $a$ to $b$, but not back.', right: true },
            { text: 'Leave out both lines', why: 'Then the lists stay empty.' },
            { text: 'Nothing', why: 'You could still drive in the wrong direction.' }
          ],
          code: plan,
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about a node without any edge?',
          answer: 'Its list stays empty.',
          choices: [
            { text: 'It keeps an empty list', why: 'That is why all $n$ lists are made at the start.', right: true },
            { text: 'It is left out', why: 'It is still a node of the graph.' },
            { text: 'It gets itself as neighbour', why: 'There is no such edge.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ n, edges }) {
        const steps = [];
        const adj = Array.from({ length: n }, () => []);
        let asks = 0;
        const push = (k, on, o) => steps.push({ items: [], graph: { layout: 'free', directed: false, nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i, ...spot(i, n) })), edges: edges.map(([a, b], i) => ({ from: `v${a}`, to: `v${b}`, tone: i === k ? 'clay' : i < k || k === edges.length ? 'sage' : 'faded' })), active: on.map((v) => `v${v}`) }, trays: adj.map((list, v) => tray(`adj[${v}]`, list, on.includes(v) && list.length ? [list.length - 1] : [])), vars: { n }, ...o });
        if (!edges.length) push(-1, [], { say: 'There are no edges.', pseudoLine: [0, 1], cppLine: [3, 4], ask: ask('What does the list of node 0 hold?', ['Nothing', 'It has no neighbour.', true], ['0', 'A node is not its own neighbour.'], ['It has no list', 'Each node gets a list, even if it stays empty.']) });
        else push(-1, [], { say: `${n} nodes, each with an empty list.`, pseudoLine: [0, 1], cppLine: [3, 4] });
        edges.forEach(([a, b], k) => {
          if (asks < 1) {
            asks++;
            push(k, [a, b], { say: `The edge ${a}-${b}.`, pseudoLine: 2, cppLine: [5, 6, 7], ask: ask('Which lists change?', [`Those of ${a} and ${b}`, 'The edge can be used in both directions.', true], [`Only that of ${a}`, `Then you could not see the edge from ${b}.`], ['All lists', 'The edge belongs only to its two ends.']) });
          }
          adj[a].push(b);
          adj[b].push(a);
          push(k, [a, b], { say: `The edge ${a}-${b}: write ${b} into the list of ${a}, and ${a} into the list of ${b}.`, pseudoLine: [2, 3, 4], cppLine: [5, 6, 7, 8, 9] });
        });
        if (edges.length) {
          const most = adj.reduce((x, list, v) => (list.length > adj[x].length ? v : x), 0);
          push(edges.length, [most], { say: `Look at the list of node ${most}.`, pseudoLine: 5, cppLine: 11, ask: ask(`How many edges end at node ${most}?`, [adj[most].length, 'One for each entry in its list. This number is called the degree.', true], [adj[most].length + 1, 'Count the entries in its list.'], [adj[most].length - 1, 'Count the entries in its list.']) });
        }
        push(edges.length, [], { say: 'Every edge has been written down twice. The lists are ready.', pseudoLine: 5, cppLine: 11, result: adj.map((x) => [...x]) });
        if (!edges.length) steps.at(-1).say = 'The lists stay empty.';
        return steps;
      }
    }
  ],
  slips: [
    'Writing an edge down at only one end.',
    'Forgetting nodes without edges.',
    'Thinking that the picture is part of the graph. Two pictures can look different and show the same graph.'
  ],
  quiz: [
    {
      q: 'A graph has $n$ nodes, and each is joined to each other one. How many edges are there?',
      choices: [
        { text: '$n(n - 1) / 2$', why: 'Each of $n$ nodes has $n - 1$ neighbours, and each edge is counted twice.', right: true },
        { text: '$n^2$', why: 'A node is not joined to itself, and each edge would be counted twice.' },
        { text: '$n - 1$', why: 'That is the number of edges of a tree.' }
      ]
    },
    {
      q: 'Which of these is a tree?',
      choices: [
        { text: 'A connected graph with $n$ nodes and $n - 1$ edges', why: 'Then there is exactly one way between any two nodes.', right: true },
        { text: 'Any graph without node $0$', why: 'Names play no role.' },
        { text: 'A graph in which each node has two neighbours', why: 'That is made of rings.' }
      ]
    },
    {
      q: 'You often ask whether two given nodes are joined. What is quicker?',
      choices: [
        { text: 'A table with $n \\times n$ cells', why: 'One look into a cell is enough.', right: true },
        { text: 'The lists of neighbours', why: 'You must search through a list.' },
        { text: 'The list of edges', why: 'You would have to go through all of them.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Make $n$ lists, then read each of the $m$ edges once.',
    space: '$O(n + m)$',
    spaceExplain: 'Each edge is stored twice.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-to-graph',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/introduction-to-graph'
  }
};
