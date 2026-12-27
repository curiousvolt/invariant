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
  slug: 'bipartite-graph',
  topic: 'graphs',
  title: 'Bipartite graph',
  summary: 'A graph has $n$ nodes and edges without direction. Can you colour every node red or blue so that the two ends of each edge have different colours?',
  defaultInput: { n: 6, edges: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 1]] },
  extraInputs: [{ n: 1, edges: [] }, { n: 3, edges: [[0, 1], [1, 2], [2, 0]] }, { n: 5, edges: [[0, 1], [2, 3], [3, 4]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const edges = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.3) edges.push([a, b]);
    return { n, edges };
  },
  expected({ n, edges }) {
    for (let m = 0; m < 1 << n; m++) if (edges.every(([a, b]) => ((m >> a) & 1) !== ((m >> b) & 1))) return true;
    return false;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 600; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<vector<int>> e;',
    '    for (int i = 0, m = rand() % (n + 2); i < m && n > 1; ++i) {',
    '      int a = rand() % n, b = rand() % n;',
    '      if (a != b) e.push_back({a, b});',
    '    }',
    '    bool want = false;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      bool ok = true;',
    '      for (auto& x : e) ok = ok && ((m >> x[0]) & 1) != ((m >> x[1]) & 1);',
    '      want = want || ok;',
    '    }',
    '    if (twoColours(n, e) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Seat your guests at two tables so that nobody sits with someone they quarrel with. Can it be done?',
    uses: [
      { title: 'Two teams', detail: 'Each pair that must not work together has to be split.' },
      { title: 'Matching people to jobs', detail: 'Many matching methods need a graph with two sides and edges only between them.' }
    ]
  },
  story: {
    title: 'The first colour decides everything',
    text: 'Paint one node red. Then all its neighbours must be blue, their neighbours red again, and so on. You never have a choice. So if two neighbours end up with the same colour, no other start could have saved you: swapping red and blue changes nothing about the clash.'
  },
  guessFirst: {
    question: 'Three nodes are joined in a triangle. Can they be coloured with two colours?',
    choices: ['Yes, always', 'No, two of them must share a colour', 'Only if you start at the right node'],
    correctIndex: 1,
    explanation: 'With two colours for three nodes, two nodes get the same one, and in a triangle all nodes are neighbours.'
  },
  onlyOneNote: 'Going deep first instead of using a line works just as well. The rule for the colours is the same.',
  approaches: [
    {
      id: 'colour-neighbours',
      name: 'Give neighbours the other colour',
      wasteful: null,
      idea: 'Colour a node, then give each uncoloured neighbour the other colour. If a neighbour already has the same colour, the answer is no.',
      hasCallStack: false,
      pseudo: [
        'procedure twoColours(n, edges):',
        '  near = array of size n filled with empty list',
        '  for each e in edges:',
        '    append e[1] to near[e[0]]',
        '    append e[0] to near[e[1]]',
        '  colour = array of size n filled with -1',
        '  for i from 0 to n - 1:',
        '    if colour[i] == -1:',
        '      colour[i] = 0',
        '      line = [i]',
        '      head = 0',
        '      while head < length of line:',
        '        u = line[head]',
        '        head = head + 1',
        '        for each v in near[u]:',
        '          if colour[v] == -1:',
        '            colour[v] = 1 - colour[u]',
        '            append v to line',
        '          else if colour[v] == colour[u]:',
        '            return false',
        '  return true'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool twoColours(int n, const vector<vector<int>>& edges) {',
        '    vector<vector<int>> near(n);',
        '    for (const vector<int>& e : edges) {',
        '        near[e[0]].push_back(e[1]);',
        '        near[e[1]].push_back(e[0]);',
        '    }',
        '    vector<int> colour(n, -1);',
        '    for (int i = 0; i < n; i++) {',
        '        if (colour[i] == -1) {',
        '            colour[i] = 0;',
        '            vector<int> line = {i};',
        '            int head = 0;',
        '            while (head < (int)line.size()) {',
        '                int u = line[head];',
        '                head++;',
        '                for (int v : near[u]) {',
        '                    if (colour[v] == -1) {',
        '                        colour[v] = 1 - colour[u];',
        '                        line.push_back(v);',
        '                    } else if (colour[v] == colour[u]) {',
        '                        return false;',
        '                    }',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You paint a node red. What do you know about its neighbours?',
          answer: 'They must all be blue.',
          choices: [
            { text: 'All of them must be blue', why: 'Each edge needs two colours at its ends.', right: true },
            { text: 'At least one of them must be blue', why: 'Every single edge has to fit.' },
            { text: 'Nothing yet', why: 'There are only two colours, so the rest is forced.' }
          ],
          code: ['colour one node; its neighbours must get the other colour'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take a coloured node and look at all its neighbours.',
          choices: [
            { text: 'Take the next coloured node and check its neighbours', why: 'So the colours spread through the whole part.', right: true },
            { text: 'Try the next way to colour all nodes', why: 'There are $2^n$ ways, and nothing has to be tried.' },
            { text: 'Colour the nodes in turn red, blue, red, blue', why: 'Node numbers say nothing about edges.' }
          ],
          code: ['colour a first node', 'while there are coloured nodes to look at:', '  look at the neighbours of the next one'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You look at a neighbour. Which two cases are there?',
          answer: 'It has no colour yet, or it has one already.',
          choices: [
            { text: 'No colour: give it the other one. Already coloured: compare', why: 'So every edge is checked.', right: true },
            { text: 'No colour: give it the same one. Already coloured: skip', why: 'Neighbours need different colours.' },
            { text: 'In both cases give it the other colour', why: 'Painting over would hide a clash.' }
          ],
          code: ['colour a first node', 'while there are coloured nodes to look at:', '  for each neighbour of the next one:', '    no colour yet: give it the other colour', '    same colour: stop, it is impossible'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'One colour for each node, with $-1$ for "none yet".',
          choices: [
            { text: '`colour[v]`, which is $-1$, $0$ or $1$', why: 'With $1 - colour[u]$ you get the other colour.', right: true },
            { text: 'One list for each colour', why: 'You would have to search the lists for every edge.' },
            { text: 'Only which nodes were visited', why: 'You could not see a clash.' }
          ],
          code: ['procedure twoColours(n, edges):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  colour = array of size n filled with -1', 'spread the colours from an uncoloured node; a neighbour with the same colour means "no"'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you answer "no"?',
          answer: 'As soon as two neighbours have the same colour.',
          choices: [
            { text: 'At the first clash', why: 'Every colour was forced, so nothing else could work.', right: true },
            { text: 'Only after all starts have been tried', why: 'Another start gives the same colours or swaps them.' },
            { text: 'When both colours have been used', why: 'That is normal.' }
          ],
          code: ['procedure twoColours(n, edges):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  colour = array of size n filled with -1', '  for i from 0 to n - 1:', '    if colour[i] == -1:', '      colour[i] = 0', '      line = [i]', '      head = 0', '      while head < length of line:', '        u = line[head]', '        head = head + 1', '        for each v in near[u]:', '          if colour[v] == -1:', '            colour[v] = 1 - colour[u]', '            append v to line', '          else if colour[v] == colour[u]:', '            return false', '  return true'],
          added: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The graph has several parts. Why does the outer loop matter?',
          answer: 'A clash may lie in a part that the first walk never reaches.',
          choices: [
            { text: 'Each part must be coloured on its own', why: 'The walk stays inside one part.', right: true },
            { text: 'The parts must get different colours', why: 'They are not joined, so they do not affect each other.' },
            { text: 'It makes the walk faster', why: 'It is needed for a right answer.' }
          ],
          code: ['procedure twoColours(n, edges):', '  near = array of size n filled with empty list', '  for each e in edges:', '    append e[1] to near[e[0]]', '    append e[0] to near[e[1]]', '  colour = array of size n filled with -1', '  for i from 0 to n - 1:', '    if colour[i] == -1:', '      colour[i] = 0', '      line = [i]', '      head = 0', '      while head < length of line:', '        u = line[head]', '        head = head + 1', '        for each v in near[u]:', '          if colour[v] == -1:', '            colour[v] = 1 - colour[u]', '            append v to line', '          else if colour[v] == colour[u]:', '            return false', '  return true'],
          added: [6, 7, 8]
        }
      ],
      generateSteps({ n, edges }) {
        const near = Array.from({ length: n }, () => []);
        for (const [a, b] of edges) {
          near[a].push(b);
          near[b].push(a);
        }
        const names = ['red', 'blue'];
        const colour = Array(n).fill(-1);
        const steps = [];
        let asks = 0;
        const push = (hot, o, line = []) => steps.push({ items: [], graph: { ...draw(near, { tags: colour.map((c) => names[c]), active: hot.map((i) => `v${i}`), done: colour.map((_, i) => i).filter((i) => colour[i] >= 0).map((i) => `v${i}`) }), directed: false }, trays: [tray('line', line)], vars: { coloured: colour.filter((c) => c >= 0).length }, ...o });
        push([], { say: 'No node has a colour yet. The colour will be written under each node.', pseudoLine: [1, 2, 3, 4, 5], cppLine: [4, 5, 6, 7, 9] });
        for (let i = 0; i < n; i++) {
          if (colour[i] >= 0) continue;
          colour[i] = 0;
          const line = [i];
          push([i], { say: `Node ${i} has no colour. Paint it red.`, pseudoLine: [7, 8, 9, 10], cppLine: [11, 12, 13, 14] }, line);
          while (line.length) {
            const u = line.shift();
            const all = [...new Set(near[u])];
            const o = { say: `Take node ${u}. It is ${names[colour[u]]}, so its neighbours must be ${names[1 - colour[u]]}.`, pseudoLine: [11, 12, 13], cppLine: [15, 16, 17] };
            if (asks < 3 && all.length) {
              asks++;
              const v = all[0];
              const bad = all.find((w) => colour[w] === colour[u]);
              const show = bad ?? v;
              o.ask = ask(`Node ${u} is ${names[colour[u]]}. Its neighbour ${show} ${colour[show] < 0 ? 'has no colour' : `is ${names[colour[show]]}`}. What follows?`,
                [`Paint it ${names[1 - colour[u]]}`, colour[show] < 0 ? 'The two ends of an edge need different colours.' : 'It has a colour already.', colour[show] < 0],
                ['Nothing, this edge is fine', colour[show] < 0 ? 'It still needs a colour.' : colour[show] === colour[u] ? 'Both ends have the same colour.' : 'Its ends have different colours.', colour[show] === 1 - colour[u]],
                ['Two colours are not enough', colour[show] === colour[u] ? 'Both ends of an edge have the same colour, and each colour was forced.' : 'There is no clash here.', colour[show] === colour[u]]);
            }
            push([u], o, line);
            const fresh = [];
            for (const v of near[u]) {
              if (colour[v] < 0) {
                colour[v] = 1 - colour[u];
                line.push(v);
                fresh.push(v);
              } else if (colour[v] === colour[u]) {
                push([u, v], { say: `Nodes ${u} and ${v} are neighbours and both ${names[colour[u]]}. Two colours are not enough.`, pseudoLine: [18, 19], cppLine: [22, 23], result: false }, line);
                return steps;
              }
            }
            if (fresh.length) push(fresh, { say: `Paint ${fresh.join(' and ')} ${names[1 - colour[u]]} and put ${fresh.length === 1 ? 'it' : 'them'} in the line.`, pseudoLine: [14, 15, 16, 17], cppLine: [18, 19, 20, 21] }, line);
          }
        }
        push([], { say: 'Every node has a colour and no edge has a clash. Two colours are enough.', pseudoLine: 20, cppLine: 29, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Starting only at node $0$ and missing a clash in another part.',
    'Skipping neighbours that already have a colour without comparing.',
    'Thinking that every circle is a problem. Only circles with an odd number of nodes are.'
  ],
  quiz: [
    {
      q: 'A circle has $6$ nodes. Are two colours enough?',
      choices: [
        { text: 'They are', why: 'Red and blue take turns, and after six nodes it fits again.', right: true },
        { text: 'They are not', why: 'That is so for an odd number of nodes.' },
        { text: 'It depends on the first colour', why: 'Swapping the colours changes nothing.' }
      ]
    },
    {
      q: 'Which graphs can never be coloured with two colours?',
      choices: [
        { text: 'Those with a circle of odd length', why: 'Going round it, the last node would need both colours.', right: true },
        { text: 'Those with more than one part', why: 'Each part is coloured on its own.' },
        { text: 'Those with a node that has three neighbours', why: 'All three can get the other colour.' }
      ]
    },
    {
      q: 'Does a tree always work?',
      choices: [
        { text: 'It does', why: 'It has no circle, so no clash can arise.', right: true },
        { text: 'It does not', why: 'A clash needs a circle.' },
        { text: 'Only if each node has at most two children', why: 'The number of children does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each node enters the line once and each of the $m$ edges is looked at from both ends.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists of neighbours, the colours and the line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bipartite-graph',
    blog: null
  }
};
