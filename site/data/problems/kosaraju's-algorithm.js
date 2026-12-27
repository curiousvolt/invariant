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
  'procedure countGroups(n, edges):',
  '  adj = arrows as given, back = arrows turned around',
  '  order = empty list',
  '  for each node v: if v is not visited: walk(v, adj), which appends each node to order when it is finished',
  '  forget all visits, groups = 0',
  '  for each node v in order, from the last to the first:',
  '    if v is not visited: groups = groups + 1, walk(v, back)',
  '  return groups',
  '',
  'procedure walk(u, lists):',
  '  mark u as visited',
  '  for each v in lists[u]: if v is not visited: walk(v, lists)',
  '  append u to order'
];

export default {
  slug: "kosaraju's-algorithm",
  topic: 'graphs',
  title: "Kosaraju's algorithm",
  summary: 'In a graph with one-way edges, two nodes belong to the same group if you can get from each to the other. Such a group is called a strongly connected component. How many groups are there? The nodes are $0$ to $n - 1$.',
  defaultInput: { n: 5, edges: [[1, 0], [0, 2], [2, 1], [0, 3], [3, 4]] },
  extraInputs: [{ n: 3, edges: [[0, 1], [1, 2], [2, 0]] }, { n: 3, edges: [[0, 1], [1, 2]] }, { n: 1, edges: [] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    const all = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push(Math.random() < 0.5 ? [a, b] : [b, a]);
    return { n, edges: all.sort(() => Math.random() - 0.5).slice(0, n + Math.floor(Math.random() * 3)) };
  },
  expected({ n, edges }) {
    const go = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => i === j));
    for (const [a, b] of edges) go[a][b] = true;
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (go[i][k] && go[k][j]) go[i][j] = true;
    return go.filter((row, i) => !row.some((_, j) => j < i && go[i][j] && go[j][i])).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<vector<int>> edges, go(n, vector<int>(n, 0));',
    '    for (int i = 0; i < n; ++i) go[i][i] = 1;',
    '    for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (a != b && rand() % 5 == 0) { edges.push_back({a, b}); go[a][b] = 1; }',
    '    for (int k = 0; k < n; ++k) for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) if (go[i][k] && go[k][j]) go[i][j] = 1;',
    '    int want = 0;',
    '    for (int i = 0; i < n; ++i) { bool first = true; for (int j = 0; j < i; ++j) if (go[i][j] && go[j][i]) first = false; want += first; }',
    '    if (countGroups(n, edges) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a town full of one-way streets you can easily get to a place and never find back. Which parts of the town are safe?',
    uses: [
      { title: 'Going round in circles', detail: 'Parts of a program that need each other form such a group. They can only be built together.' },
      { title: 'Making a large graph small', detail: 'If you draw each group as one point, a graph without rings is left. Many tasks become easy then.' }
    ]
  },
  story: {
    title: 'Water that flows downhill',
    text: 'Think of each group as a pond, and of the arrows between groups as streams that flow downhill. If you start walking in the highest pond, you flow down into all the others and cannot tell them apart. If you start in the lowest pond, you stay in it. So you want to begin with the right pond. The first walk gives an order: the node finished last lies in a highest pond. Now turn all arrows around. The ponds stay the same, for a ring stays a ring, but the streams run uphill. Whoever starts in the highest pond is caught in it. So each walk finds exactly one group.'
  },
  guessFirst: {
    question: 'All arrows are turned around. What happens to the groups?',
    choices: ['They stay the same', 'They are split up', 'They join'],
    correctIndex: 0,
    explanation: 'If there was a way there and a way back, there still is. Both have just changed roles.'
  },
  onlyOneNote: 'Tarjan\'s algorithm needs only one walk. It uses the numbers `low`, as in the lesson about bridges, and is a bit harder to follow.',
  approaches: [
    {
      id: 'two-walks',
      name: 'Two walks, the second one backwards',
      wasteful: null,
      idea: 'Walk through the graph and note the order in which nodes are finished. Turn all arrows around. Start walks from the nodes in reverse order: each walk finds one group.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(int u, vector<vector<int>>& lists, vector<bool>& visited, vector<int>& order) {',
        '    visited[u] = true;',
        '    for (int v : lists[u]) {',
        '        if (!visited[v]) {',
        '            walk(v, lists, visited, order);',
        '        }',
        '    }',
        '    order.push_back(u);',
        '}',
        '',
        'int countGroups(int n, vector<vector<int>> edges) {',
        '    vector<vector<int>> adj(n);',
        '    vector<vector<int>> back(n);',
        '    for (int i = 0; i < (int)edges.size(); i++) {',
        '        adj[edges[i][0]].push_back(edges[i][1]);',
        '        back[edges[i][1]].push_back(edges[i][0]);',
        '    }',
        '    vector<bool> visited(n, false);',
        '    vector<int> order;',
        '    for (int v = 0; v < n; v++) {',
        '        if (!visited[v]) {',
        '            walk(v, adj, visited, order);',
        '        }',
        '    }',
        '    visited.assign(n, false);',
        '    vector<int> group;',
        '    int groups = 0;',
        '    for (int i = n - 1; i >= 0; i--) {',
        '        if (!visited[order[i]]) {',
        '            groups++;',
        '            walk(order[i], back, visited, group);',
        '        }',
        '    }',
        '    return groups;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When do two nodes belong together?',
          answer: 'When there is a way from each to the other.',
          choices: [
            { text: 'There and back', why: 'Both ways may lead over other nodes.', right: true },
            { text: 'If an arrow joins them', why: 'There may be no way back.' },
            { text: 'If one can reach the other', why: 'One direction is not enough.' }
          ],
          code: ['count the groups in which each node reaches each other one'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many times is the graph walked through?',
          answer: 'Twice: once along the arrows, once against them.',
          choices: [
            { text: 'Twice', why: 'The first walk gives the order, the second one the groups.', right: true },
            { text: 'Once for each node', why: 'That works, but takes far longer.' },
            { text: 'Once', why: 'A single plain walk can run from one group into the next.' }
          ],
          code: ['walk along the arrows and note the order of finishing', 'walk against the arrows, from the last finished to the first'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When is a node finished?',
          answer: 'When everything that can be reached from it has been visited.',
          choices: [
            { text: 'When the walk leaves it for good', why: 'Only then is it appended to `order`.', right: true },
            { text: 'When it is reached', why: 'At that moment its walk only begins.' },
            { text: 'When all nodes are visited', why: 'Each node is finished at its own time.' }
          ],
          code: ['walk along the arrows and note the order of finishing', 'walk against the arrows, from the last finished to the first', '', ...plan.slice(9)],
          added: [3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The arrows in both directions, who has been visited, and the order.',
          choices: [
            { text: '`adj`, `back`, visits and `order`', why: 'The turned arrows can be made in the same loop.', right: true },
            { text: 'A table of all ways', why: 'That would need $n^2$ cells.' },
            { text: 'Only `order`', why: 'The second walk needs the turned arrows.' }
          ],
          code: [plan[0], plan[1], plan[2], '  for each node v: walk(v, adj), if it is not visited', '  walk against the arrows, from the last finished to the first', '', ...plan.slice(9)],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'In the second part a node is not visited yet. What does that mean?',
          answer: 'A new group begins.',
          choices: [
            { text: 'A new group', why: 'The walk from it visits exactly this group.', right: true },
            { text: 'It belongs to the group before', why: 'Then the walk before would have visited it.' },
            { text: 'It has no arrows', why: 'It may have many.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], '  groups = 0', plan[5], plan[6], plan[7], ...plan.slice(8)],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What must be done between the two parts?',
          answer: 'Forget all visits.',
          choices: [
            { text: 'Clear the marks', why: 'Otherwise the second part would find nothing to do.', right: true },
            { text: 'Sort the nodes', why: 'The order comes from the first part.' },
            { text: 'Nothing', why: 'All nodes would still be marked.' }
          ],
          code: plan,
          added: [4]
        }
      ],
      generateSteps({ n, edges }) {
        const steps = [];
        const adj = Array.from({ length: n }, (_, v) => edges.filter(([a]) => a === v).map(([, b]) => b));
        const back = Array.from({ length: n }, (_, v) => edges.filter(([, b]) => b === v).map(([a]) => a));
        const order = [];
        const groups = [];
        let visited = new Set();
        let [turned, asks] = [false, 0];
        const push = (on, o) => steps.push({ items: [], graph: { layout: 'free', directed: true, nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i, ...(groups.some((g) => g.includes(i)) ? { tag: `group ${groups.findIndex((g) => g.includes(i)) + 1}` } : {}), ...spot(i, n) })), edges: edges.map(([a, b]) => (turned ? { from: `v${b}`, to: `v${a}`, tone: 'clay' } : { from: `v${a}`, to: `v${b}` })), active: on.map((v) => `v${v}`), done: [...visited].filter((v) => !on.includes(v)).map((v) => `v${v}`) }, trays: [tray('order (first finished on the left)', order), ...(turned ? [tray('groups', groups.map((g) => g.join(' ')))] : [])], vars: turned ? { groups: groups.length } : {}, ...o });
        push([], { say: 'Write down all arrows, as given and turned around.', pseudoLine: [1, 2], cppLine: [14, 15, 16, 17, 18, 20, 21] });
        const walk = (u) => {
          visited.add(u);
          push([u], { say: `Visit ${u}.`, pseudoLine: [9, 10], cppLine: [3, 4] });
          for (const v of adj[u]) if (!visited.has(v)) walk(v);
          if (asks < 1 && n > 1) {
            asks++;
            const rest = [...visited].find((v) => v !== u && !order.includes(v));
            push([u], { say: `From ${u} nothing new can be reached.`, pseudoLine: 11, cppLine: [5, 6], ask: ask('What happens now?', [`${u} is finished and goes into the order`, 'Everything behind it has been visited.', true], [rest === undefined ? 'The walk goes on to a random node' : `${rest} goes into the order`, rest === undefined ? 'First this node must be written down.' : `${rest} is not finished yet.`], [`${u} is visited again`, 'Each node is visited once in this part.']) });
          }
          order.push(u);
          push([u], { say: `${u} is finished. Append it to the order.`, pseudoLine: 12, cppLine: 10 });
        };
        for (let v = 0; v < n; v++) if (!visited.has(v)) walk(v);
        visited = new Set();
        turned = true;
        push([], { say: `The first part is done. Turn all arrows around and forget the visits. Go through the order from the right.`, pseudoLine: 4, cppLine: [27, 28, 29] });
        for (const v of [...order].reverse()) {
          if (visited.has(v)) {
            push([v], { say: `${v} belongs to a group already.`, pseudoLine: [5, 6], cppLine: [30, 31] });
            continue;
          }
          const group = [];
          const go = (u) => { group.push(u); visited.add(u); for (const x of back[u]) if (!visited.has(x)) go(x); };
          const before = new Set(visited);
          go(v);
          visited = before;
          if (asks < 3) {
            asks++;
            const show = (list) => [...list].sort((x, y) => x - y).join(', ');
            const seen = [...before].find((x) => back[v].includes(x));
            const others = Array.from({ length: n }, (_, i) => i).filter((x) => !group.includes(x));
            push([v], { say: `${v} is not visited. A new group begins here.`, pseudoLine: [5, 6], cppLine: [30, 31], ask: ask(`Which nodes does the walk from ${v} visit, along the turned arrows?`, [show(group), 'These can be reached, and they have no group yet.', true], ...(group.length > 1 ? [[show([v]), `From ${v} there are arrows to go on.`]] : []), ...(seen === undefined ? [] : [[show([...group, seen]), `${seen} has a group already.`]]), ...others.map((x) => [show([...group, x]), `${x} cannot be reached now, or it has a group already.`]), ['None', `${v} itself is visited.`], ['It cannot be said', 'Just follow the arrows.']) });
          }
          visited = new Set([...before, ...group]);
          groups.push(group);
          push(group, { say: `Group ${groups.length}: ${group.join(', ')}.`, pseudoLine: [6, 9, 10, 11], cppLine: [31, 32, 33, 3, 4, 5, ...(group.length > 1 ? [6, 7] : [])] });
        }
        push([], { say: `There ${groups.length === 1 ? 'is 1 group' : `are ${groups.length} groups`}.`, pseudoLine: 7, cppLine: 36, result: groups.length });
        return steps;
      }
    }
  ],
  slips: [
    'Writing a node into the order when it is reached, not when it is finished.',
    'Going through the order from the left in the second part.',
    'Forgetting to turn the arrows around.'
  ],
  quiz: [
    {
      q: 'A graph has no ring at all. How many groups are there?',
      choices: [
        { text: 'As many as there are nodes', why: 'From no node can you go away and come back.', right: true },
        { text: 'One', why: 'That would need a way from each to each.' },
        { text: 'None', why: 'Each node is at least a group of its own.' }
      ]
    },
    {
      q: 'Why is the last node of the order a good start?',
      choices: [
        { text: 'After turning, no arrow leads out of its group', why: 'So the walk cannot run into another one.', right: true },
        { text: 'It has the most arrows', why: 'The number of arrows does not matter.' },
        { text: 'It has the largest number', why: 'The numbers are only names.' }
      ]
    },
    {
      q: 'You add one arrow. What can happen to the number of groups?',
      choices: [
        { text: 'It stays or gets smaller', why: 'A new way can join groups, but never split one.', right: true },
        { text: 'It gets larger', why: 'All old ways are still there.' },
        { text: 'It changes by exactly one', why: 'A single arrow can close a large ring and join many groups.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Two walks through a graph with $n$ nodes and $m$ arrows.',
    space: '$O(n + m)$',
    spaceExplain: 'The arrows in both directions, the marks and the order.'
  },
  links: {
    practice: "https://takeuforward.org/practice/dsa/kosaraju's-algorithm",
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/kosarajus-algorithm'
  }
};
