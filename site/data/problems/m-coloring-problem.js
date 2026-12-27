// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const names = ['–', 'red', 'blue', 'green'];

const plan = [
  'procedure fits(node, c, next, color):',
  '  for each other in next[node]:',
  '    if color[other] == c:',
  '      return false',
  '  return true',
  'procedure paint(node, m, next, color):',
  '  if node == number of nodes:',
  '    return true',
  '  for c from 1 to m:',
  '    if fits(node, c, next, color):',
  '      color[node] = c',
  '      if paint(node + 1, m, next, color):',
  '        return true',
  '      color[node] = 0',
  '  return false'
];

export default {
  slug: 'm-coloring-problem',
  topic: 'recursion',
  title: 'M Coloring Problem',
  summary: 'A graph has $n$ nodes and some edges. Can every node get one of $m$ colors so that no edge joins two nodes of the same color?',
  defaultInput: { n: 4, m: 3, edges: [[0, 1], [0, 2], [1, 2], [2, 3], [0, 3]] },
  extraInputs: [{ n: 3, m: 2, edges: [[0, 1], [1, 2], [0, 2]] }, { n: 2, m: 1, edges: [] }, { n: 2, m: 1, edges: [[0, 1]] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 2);
    const edges = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.55) edges.push([a, b]);
    return { n, m: 2 + Math.floor(Math.random() * 2), edges };
  },
  expected({ n, m, edges }) {
    for (let x = 0; x < m ** n; x++) {
      const color = Array.from({ length: n }, (_, i) => Math.floor(x / m ** i) % m);
      if (edges.every(([a, b]) => color[a] !== color[b])) return true;
    }
    return false;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 600; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 3, all = 1;',
    '    vector<vector<int>> e;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 2) e.push_back({a, b});',
    '    for (int i = 0; i < n; ++i) all *= m;',
    '    bool want = false;',
    '    for (int x = 0; x < all; ++x) {',
    '      vector<int> c(n);',
    '      int y = x;',
    '      for (int& v : c) { v = y % m; y /= m; }',
    '      bool ok = true;',
    '      for (auto& p : e) ok = ok && c[p[0]] != c[p[1]];',
    '      want = want || ok;',
    '    }',
    '    if (canPaint(n, m, e) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Neighbours must differ. This one rule stands behind maps, exam plans and radio channels.',
    uses: [
      { title: 'Exam plans', detail: 'Subjects are nodes, a shared student is an edge, and time slots are colors.' },
      { title: 'Radio channels', detail: 'Two masts close to each other must not use the same channel.' }
    ]
  },
  story: {
    title: 'Paint one node after the other',
    text: 'Give node $0$ a color, then node $1$, and so on. Before you use a color, look at the neighbours that are already painted. If one of them has it, try the next color. If no color fits, an earlier choice was wrong: go back to the node before, take its color away and try another one there. When all nodes are painted, you are done.'
  },
  guessFirst: {
    question: 'Three nodes are all joined to each other. Are two colors enough?',
    choices: ['They are', 'They are not', 'It depends on where you start'],
    correctIndex: 1,
    explanation: 'The first two nodes need different colors, and the third one touches both.'
  },
  onlyOneNote: 'For $m = 2$ there is a fast way: paint in turns from neighbour to neighbour. For three colors and more, no method is known that is fast for every graph.',
  approaches: [
    {
      id: 'paint-and-take-back',
      name: 'Paint and take back',
      wasteful: null,
      idea: 'Paint the nodes in order. For each, try the colors that no neighbour has. If the rest cannot be painted, take the color back and try the next.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool fits(int node, int c, const vector<vector<int>>& next, const vector<int>& color) {',
        '    for (int other : next[node]) {',
        '        if (color[other] == c) {',
        '            return false;',
        '        }',
        '    }',
        '    return true;',
        '}',
        '',
        'bool paint(int node, int m, const vector<vector<int>>& next, vector<int>& color) {',
        '    if (node == (int)next.size()) {',
        '        return true;',
        '    }',
        '    for (int c = 1; c <= m; c++) {',
        '        if (fits(node, c, next, color)) {',
        '            color[node] = c;',
        '            if (paint(node + 1, m, next, color)) {',
        '                return true;',
        '            }',
        '            color[node] = 0;',
        '        }',
        '    }',
        '    return false;',
        '}',
        '',
        'bool canPaint(int n, int m, const vector<vector<int>>& edges) {',
        '    vector<vector<int>> next(n);',
        '    for (const vector<int>& e : edges) {',
        '        next[e[0]].push_back(e[1]);',
        '        next[e[1]].push_back(e[0]);',
        '    }',
        '    vector<int> color(n, 0);',
        '    return paint(0, m, next, color);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you look for a painting?',
          answer: 'Node by node, and go back when you are stuck.',
          choices: [
            { text: 'Paint node by node, undo when stuck', why: 'So no possible painting is overlooked.', right: true },
            { text: 'Give each node the color with the smallest number that fits, and never go back', why: 'An early choice can block a later node.' },
            { text: 'Paint all nodes by chance and test', why: 'That may take for ever.' }
          ],
          code: ['paint the nodes one by one; when stuck, change the last choice'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each node, try color after color.',
          choices: [
            { text: 'Try each color, then paint the next node', why: 'The colors are a loop, the nodes are calls.', right: true },
            { text: 'Try each node for one color', why: 'Several nodes can share a color, so this order gets hard to undo.' },
            { text: 'Look at each edge once', why: 'Edges matter only when testing a color.' }
          ],
          code: ['paint(node):', '  for each color: try it and paint(node + 1)'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The nodes after this one could not be painted. What now?',
          answer: 'Take the color back and try the next one.',
          choices: [
            { text: 'Unpaint the node, try the next color', why: 'Perhaps another color here leaves room for the rest.', right: true },
            { text: 'Return `false` at once', why: 'Not all colors have been tried here.' },
            { text: 'Skip the node that failed', why: 'Every node needs a color.' }
          ],
          code: ['paint(node):', '  for each color that fits:', '    color[node] = c', '    if paint(node + 1): return true', '    color[node] = 0', '  return false'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The color of each node, and its neighbours.',
          choices: [
            { text: '`color` and `next`', why: 'With them you can test a color quickly.', right: true },
            { text: 'All paintings tried', why: 'The order of the tries makes sure that none is repeated.' },
            { text: 'How often each color was used', why: 'Only neighbours matter.' }
          ],
          code: ['fits: no neighbour has this color', ...plan.slice(5)],
          added: [0, 1, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a color fit?',
          answer: 'When no neighbour has it.',
          choices: [
            { text: 'When no neighbour has it', why: 'Neighbours without a color hold $0$, and that is no color.', right: true },
            { text: 'When no other node has it', why: 'Nodes without a shared edge may be alike.' },
            { text: 'When all neighbours are painted', why: 'Later neighbours are tested when it is their turn.' }
          ],
          code: plan,
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does it mean when `node` equals the number of nodes?',
          answer: 'All nodes have a color. The painting is complete.',
          choices: [
            { text: 'Success', why: 'Each color was tested before it was used.', right: true },
            { text: 'Failure, there is no such node', why: 'It just means that nothing is left to paint.' },
            { text: 'The colors must be tested again', why: 'They were tested one by one.' }
          ],
          code: plan,
          added: [6, 7, 14]
        }
      ],
      generateSteps({ n, m, edges }) {
        const steps = [];
        const color = Array(n).fill(0);
        const next = Array.from({ length: n }, () => []);
        for (const [a, b] of edges) { next[a].push(b); next[b].push(a); }
        const open = [];
        let asks = 0;
        const id = (i) => `n${i}`;
        const place = (i) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
        const graph = (active) => ({ layout: 'free', nodes: color.map((c, i) => ({ id: id(i), val: i, ...place(i), ...(c ? { tag: names[c] } : {}) })), edges: edges.map(([a, b]) => ({ from: id(a), to: id(b), directed: false })), active: active.map(id), done: color.flatMap((c, i) => (c && !active.includes(i) ? [id(i)] : [])), pointers: {} });
        const push = (g, o) => steps.push({ items: [], graph: g, callStack: [...open], vars: { colors: m }, ...o });
        push(graph([]), { say: `${n} nodes, ${m} ${m === 1 ? 'color' : 'colors'}: ${names.slice(1, m + 1).join(', ')}.`, pseudoLine: 5, cppLine: [34, 35] });
        const paint = (node) => {
          open.push(node < n ? `paint(node ${node})` : 'paint(all done)');
          if (node === n) {
            push(graph([]), { say: 'Every node has a color.', pseudoLine: [6, 7], cppLine: [13, 14] });
            open.pop();
            return true;
          }
          for (let c = 1; c <= m; c++) {
            const bad = next[node].filter((o) => color[o] === c);
            const ok = !bad.length;
            const o = { say: `Node ${node}: try ${names[c]}.`, pseudoLine: [8, 9], cppLine: [16, 17] };
            if (asks < 4 && node > 0) {
              asks++;
              const near = next[node].filter((x) => color[x]);
              o.ask = ask(`May node ${node} be ${names[c]}? ${near.length ? `Its painted neighbours: ${near.map((x) => `${x} is ${names[color[x]]}`).join(', ')}.` : 'None of its neighbours is painted.'}`,
                ['It may', ok ? 'None of its neighbours has this color.' : `Node ${bad[0]} is a neighbour and has it.`, ok],
                [`It may not, a neighbour is ${names[c]}`, ok ? 'There is no such neighbour.' : `Node ${bad[0]} is.`, !ok],
                ['It may not, it has too many neighbours', 'Only their colors count.']);
            }
            push(graph([node]), o);
            if (!ok) {
              push(graph([node, bad[0]]), { say: `Neighbour ${bad[0]} is ${names[c]} already. It does not fit.`, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
              continue;
            }
            color[node] = c;
            push(graph([node]), { say: `Paint node ${node} ${names[c]} and go on.`, pseudoLine: [10, 11], cppLine: [18, 19] });
            if (paint(node + 1)) {
              open.pop();
              return true;
            }
            color[node] = 0;
            push(graph([node]), { say: `The rest cannot be painted like that. Take the color of node ${node} back.`, pseudoLine: 13, cppLine: 22 });
          }
          push(graph([node]), { say: `No color is left for node ${node}. Go back.`, pseudoLine: 14, cppLine: 25 });
          open.pop();
          return false;
        };
        const answer = paint(0);
        push(graph([]), { say: answer ? `It works: ${color.map((c, i) => `${i} ${names[c]}`).join(', ')}.` : `${m} ${m === 1 ? 'color is' : 'colors are'} not enough.`, pseudoLine: answer ? 12 : 14, cppLine: 35, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Not taking the color back before trying the next one.',
    'Returning `false` after the first color that fails.',
    'Entering each edge in only one direction, so that some neighbours are overlooked.'
  ],
  quiz: [
    {
      q: 'A ring of $5$ nodes. How many colors are needed?',
      choices: [
        { text: '$3$', why: 'Two colors in turns would clash where the ring closes.', right: true },
        { text: '$2$', why: 'That works only for rings with an even number of nodes.' },
        { text: '$5$', why: 'Nodes without a shared edge may be alike.' }
      ]
    },
    {
      q: 'A graph has no edges. How many colors are needed?',
      choices: [
        { text: '$1$', why: 'Nothing keeps two nodes from being alike.', right: true },
        { text: 'As many as nodes', why: 'Only edges force different colors.' },
        { text: '$0$', why: 'Each node must have some color.' }
      ]
    },
    {
      q: 'Why is `fits` tested only against painted neighbours?',
      choices: [
        { text: 'The others are tested later, when they get their color', why: 'Each edge is tested when its second end is painted.', right: true },
        { text: 'The others may have the same color', why: 'Neighbours must never be alike.' },
        { text: 'It is a mistake', why: 'Every edge gets its test.' }
      ]
    }
  ],
  cost: {
    time: '$O(m^n \\cdot n)$',
    timeExplain: 'At worst every painting is tried, and each color is tested against the neighbours.',
    space: '$O(n + e)$',
    spaceExplain: 'Colors, waiting calls and the lists of neighbours for $e$ edges.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/m-coloring-problem',
    blog: null
  }
};
