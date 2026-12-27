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
  'procedure cutPoints(n, edges):',
  '  adj = neighbours of each node, depth = -1 for each node, cut = false for each node',
  '  walk(0, none, 0)',
  '  return all nodes with cut = true',
  '',
  'procedure walk(u, from, d):',
  '  depth[u] = d, low = d, children = 0',
  '  for each v in adj[u] except from:',
  '    if depth[v] != -1: low = min(low, depth[v])',
  '    else:',
  '      children = children + 1, below = walk(v, u, d + 1)',
  '      low = min(low, below)',
  '      if from is not none and below >= d: cut[u] = true',
  '  if from is none and children > 1: cut[u] = true',
  '  return low'
];

export default {
  slug: 'articulation-point-in-graph',
  topic: 'graphs',
  title: 'Articulation point in graph',
  summary: 'A connected graph has the nodes $0$ to $n - 1$, and its edges can be used in both directions. An articulation point is a node without which the rest falls apart into several pieces. Find all of them, from small to large. If there is none, the answer is empty.',
  defaultInput: { n: 7, edges: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3], [4, 6]] },
  extraInputs: [{ n: 1, edges: [] }, { n: 3, edges: [[0, 1], [0, 2]] }, { n: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]] }, { n: 2, edges: [[0, 1]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const edges = [];
    for (let v = 1; v < n; v++) edges.push([Math.floor(Math.random() * v), v]);
    for (let t = 0; t < 2; t++) {
      const [a, b] = [Math.floor(Math.random() * n), Math.floor(Math.random() * n)];
      if (a !== b && !edges.some((e) => e.includes(a) && e.includes(b))) edges.push([a, b]);
    }
    return { n, edges };
  },
  expected({ n, edges }) {
    // Take each node away and count the pieces of the rest.
    return Array.from({ length: n }, (_, i) => i).filter((gone) => {
      const group = Array.from({ length: n }, (_, i) => i);
      for (const [a, b] of edges) {
        if (a === gone || b === gone) continue;
        const [x, y] = [group[a], group[b]];
        group.forEach((g, v) => { if (g === y) group[v] = x; });
      }
      return new Set(group.filter((_, v) => v !== gone)).size > 1;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<vector<int>> edges, used(n, vector<int>(n, 0));',
    '    for (int v = 1; v < n; ++v) { int a = rand() % v; edges.push_back({a, v}); used[a][v] = 1; }',
    '    for (int extra = rand() % 5; extra > 0; --extra) { int a = rand() % n, b = rand() % n; if (a < b && !used[a][b]) { edges.push_back({a, b}); used[a][b] = 1; } }',
    '    vector<int> want;',
    '    for (int gone = 0; gone < n; ++gone) {',
    '      vector<int> group(n);',
    '      for (int i = 0; i < n; ++i) group[i] = i;',
    '      int parts = n - 1;',
    '      for (auto& e : edges) {',
    '        int x = group[e[0]], y = group[e[1]];',
    '        if (e[0] == gone || e[1] == gone || x == y) continue;',
    '        --parts;',
    '        for (int& g : group) if (g == y) g = x;',
    '      }',
    '      if (parts > 1) want.push_back(gone);',
    '    }',
    '    if (cutPoints(n, edges) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One computer fails, and half of the network is cut off. Which one was it?',
    uses: [
      { title: 'Finding weak points', detail: 'In a network of power lines or computers, these are the places that need a spare.' },
      { title: 'Close to bridges', detail: 'A bridge is an edge whose loss cuts the graph. Here it is a node. The same numbers help with both.' }
    ]
  },
  story: {
    title: 'Is there a way around the guard?',
    text: 'You walk down into a cave system, and each room gets its depth as a number. In room $u$ you send a scout into a side passage. The scout comes back and reports: "The highest room I could reach by another way has the depth `below`." If that is a room above $u$, there is a way around, and those behind the passage can do without $u$. If the scout only got back to $u$ itself, or not even that far, then $u$ is the only door. Close it, and everything behind is cut off. The entrance is special: nothing is above it. It is a weak point only if two passages start there that are not joined inside.'
  },
  guessFirst: {
    question: 'Four nodes form a ring. How many articulation points are there?',
    choices: ['$0$', '$4$', '$1$'],
    correctIndex: 0,
    explanation: 'Take any node away: the other three still hang together as a chain.'
  },
  onlyOneNote: 'You can also take away each node in turn and count the pieces of the rest. That is easy to understand, but needs a new walk for each node.',
  approaches: [
    {
      id: 'low-numbers',
      name: 'One walk: how far up without this node?',
      wasteful: null,
      idea: 'Go through the graph with depth-first search and note depths. Each call returns `low`, the smallest depth that can be reached from its part without the edge it came over. If a part below $u$ gets no higher than $u$, then $u$ is an articulation point. The start has a rule of its own.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int walk(int u, int from, int d, vector<vector<int>>& adj, vector<int>& depth, vector<bool>& cut) {',
        '    depth[u] = d;',
        '    int low = d;',
        '    int children = 0;',
        '    for (int v : adj[u]) {',
        '        if (v == from) {',
        '            continue;',
        '        }',
        '        if (depth[v] != -1) {',
        '            low = min(low, depth[v]);',
        '        } else {',
        '            children++;',
        '            int below = walk(v, u, d + 1, adj, depth, cut);',
        '            low = min(low, below);',
        '            if (from != -1 && below >= d) {',
        '                cut[u] = true;',
        '            }',
        '        }',
        '    }',
        '    if (from == -1 && children > 1) {',
        '        cut[u] = true;',
        '    }',
        '    return low;',
        '}',
        '',
        'vector<int> cutPoints(int n, vector<vector<int>> edges) {',
        '    vector<vector<int>> adj(n);',
        '    for (int i = 0; i < (int)edges.size(); i++) {',
        '        adj[edges[i][0]].push_back(edges[i][1]);',
        '        adj[edges[i][1]].push_back(edges[i][0]);',
        '    }',
        '    vector<int> depth(n, -1);',
        '    vector<bool> cut(n, false);',
        '    walk(0, -1, 0, adj, depth, cut);',
        '    vector<int> answer;',
        '    for (int v = 0; v < n; v++) {',
        '        if (cut[v]) {',
        '            answer.push_back(v);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When is a node $u$ an articulation point?',
          answer: 'When some part behind it can only be reached through $u$.',
          choices: [
            { text: 'Some part hangs on $u$ alone', why: 'Without $u$ it is cut off.', right: true },
            { text: '$u$ has many neighbours', why: 'They may be joined among themselves.' },
            { text: '$u$ has only one neighbour', why: 'Then nothing hangs behind it.' }
          ],
          code: ['for each part below u: can it get above u without u?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does a call of `walk` do?',
          answer: 'It goes into each neighbour that has not been visited and asks how far up that part gets.',
          choices: [
            { text: 'Visit new neighbours and collect their reports', why: 'So one walk answers the question for all nodes.', right: true },
            { text: 'Take the node away and count the pieces', why: 'That would be a new walk for each node.' },
            { text: 'Visit all neighbours again and again', why: 'Visited ones are only looked at.' }
          ],
          code: ['walk(u):', '  for each neighbour v that is new:', '    walk(v), which tells how far up this part gets'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is `low`?',
          answer: 'The smallest depth that the part below $u$, or $u$ itself, can reach by another edge.',
          choices: [
            { text: 'The smallest depth that can be reached', why: 'Edges to visited nodes and the reports from below both count.', right: true },
            { text: 'The depth of $u$', why: 'It starts with that, but can get smaller.' },
            { text: 'The number of children', why: 'That is counted for the start only.' }
          ],
          code: ['procedure walk(u, from, d):', '  depth[u] = d, low = d', plan[7], plan[8], plan[9], '      below = walk(v, u, d + 1)', plan[11], plan[14]],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is stored for all nodes?',
          answer: 'The depth and the mark `cut`.',
          choices: [
            { text: '`depth` and `cut`', why: 'The depth $-1$ also says "not visited".', right: true },
            { text: 'Only `cut`', why: 'Without depths you cannot tell what is above.' },
            { text: 'All ways', why: 'The smallest depth is enough.' }
          ],
          code: [...plan.slice(0, 6), '  depth[u] = d, low = d', plan[7], plan[8], plan[9], '      below = walk(v, u, d + 1)', plan[11], plan[14]],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'The part below $v$ reports `below = d`, the depth of $u$ itself. Is $u$ an articulation point?',
          answer: 'It is. The part gets back to $u$, but not past it.',
          choices: [
            { text: 'It is, so the test is `below >= d`', why: 'If $u$ is gone, a way back to $u$ does not help.', right: true },
            { text: 'It is not, for there is a way back', why: 'That way ends at $u$, which is gone.' },
            { text: 'Only if `below` is larger than $d$', why: 'That is the test for bridges.' }
          ],
          code: [...plan.slice(0, 6), '  depth[u] = d, low = d', plan[7], plan[8], plan[9], '      below = walk(v, u, d + 1)', plan[11], '      if below >= d: cut[u] = true', plan[14]],
          added: [12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the start need a rule of its own?',
          answer: 'Nothing is above it, so every report would say "not past it".',
          choices: [
            { text: 'It counts only with two or more children', why: 'Each child of the start is a part that has no edge to the others.', right: true },
            { text: 'It is never an articulation point', why: 'In a star with the start in the middle it is one.' },
            { text: 'It always is one', why: 'In a ring it is not.' }
          ],
          code: plan,
          added: [6, 10, 12, 13]
        }
      ],
      generateSteps({ n, edges }) {
        const steps = [];
        const adj = Array.from({ length: n }, () => []);
        for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
        const depth = Array(n).fill(-1);
        const cut = new Set();
        const stack = [];
        const tags = {};
        let asks = 0;
        const push = (on, o, vars = {}) => steps.push({ items: [], graph: { layout: 'free', directed: false, nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i, ...(tags[i] ? { tag: tags[i] } : {}), ...spot(i, n) })), edges: edges.map(([a, b]) => ({ from: `v${a}`, to: `v${b}` })), active: on.map((v) => `v${v}`), found: [...cut].filter((v) => !on.includes(v)).map((v) => `v${v}`), done: depth.map((d, v) => v).filter((v) => depth[v] >= 0 && !on.includes(v) && !cut.has(v)).map((v) => `v${v}`) }, callStack: stack.map((u) => `walk(${u})`), trays: [tray('articulation points', [...cut].sort((x, y) => x - y))], vars, ...o });
        push([], { say: 'Start at node 0. Beside each visited node you will see its depth and its low.', pseudoLine: [1, 2], cppLine: [30, 31, 32, 33, 35, 36, 37] });
        const walk = (u, from, d) => {
          stack.push(u);
          depth[u] = d;
          let [low, children] = [d, 0];
          const show = () => { tags[u] = `${d}, low ${low}`; };
          show();
          push([u], { say: `Node ${u} gets the depth ${d}. Its low starts with ${d}.`, pseudoLine: [5, 6], cppLine: [4, 5, 6, 7] }, { u, d, low });
          for (const v of adj[u]) {
            if (v === from) continue;
            if (depth[v] !== -1) {
              const old = low;
              low = Math.min(low, depth[v]);
              show();
              push([u, v], { say: `${u} has an edge to ${v}, which is visited and has the depth ${depth[v]}. ${low < old ? `low becomes ${low}` : `low stays ${low}`}.`, pseudoLine: [7, 8], cppLine: [8, 9, 12, 13] }, { u, d, low });
              continue;
            }
            children++;
            const below = walk(v, u, d + 1);
            low = Math.min(low, below);
            show();
            const isCut = from >= 0 && below >= d;
            const o = { say: `Back at ${u}, depth ${d}. The part behind ${v} gets up to the depth ${below} at best.`, pseudoLine: [10, 11, 12], cppLine: [15, 16, 17, 18] };
            if (from >= 0 && asks < 3) {
              asks++;
              const why = below >= d ? `${below} is not above ${u}. Without ${u} the part behind ${v} is cut off.` : `The depth ${below} is above ${u}. There is a way around.`;
              o.ask = ask(`Does the part behind ${v} need node ${u}?`, ['It does, so this is an articulation point', why, isCut], ['It does not, there is a way around', why, !isCut], ['It cannot be said yet', `The part behind ${v} has been walked through completely.`]);
            } else if (from < 0) o.say += ' At the start only the number of children counts.';
            push([u, v], o, { u, d, low, below, children });
            if (isCut) {
              cut.add(u);
              push([u], { say: `${below} >= ${d}. Node ${u} is an articulation point.`, pseudoLine: 12, cppLine: [18, 19] }, { u, d, low, below });
            }
          }
          if (from < 0) {
            if (children > 1) cut.add(u);
            const o = { say: `The start has ${children} ${children === 1 ? 'child' : 'children'} in this walk.`, pseudoLine: 13, cppLine: children > 1 ? [23, 24] : 23 };
            if (asks < 3) {
              asks++;
              const why = children > 1 ? 'The parts behind them are joined only through the start.' : children ? 'All others hang together without it.' : 'There is nobody else.';
              o.ask = ask('Is the start an articulation point?', ['It is', why, children > 1], ['It is not', why, children <= 1], ['The start always is', 'It needs at least two children.']);
            }
            push([u], o, { u, d, low, children });
          }
          stack.pop();
          return low;
        };
        walk(0, -1, 0);
        const result = [...cut].sort((x, y) => x - y);
        push([], { say: result.length ? `Articulation points: ${result.join(', ')}.` : 'There is no articulation point.', pseudoLine: 3, cppLine: [38, 39, 40, ...(result.length ? [41] : []), 44], result });
        return steps;
      }
    }
  ],
  slips: [
    'Using `below > d`, as for bridges. For nodes, equal counts as well.',
    'Treating the start like all other nodes.',
    'Using the low of a visited neighbour instead of its depth.'
  ],
  quiz: [
    {
      q: 'An edge is a bridge. Are its two ends articulation points?',
      choices: [
        { text: 'Each end is one if it has another neighbour', why: 'Then that neighbour is cut off from the other side.', right: true },
        { text: 'Always both', why: 'An end with no other neighbour has nothing to cut off.' },
        { text: 'Never', why: 'In a chain of three nodes the middle one is.' }
      ]
    },
    {
      q: 'Can there be an articulation point without any bridge?',
      choices: [
        { text: 'There can', why: 'Two rings that share a single node: this node is one, and no edge is a bridge.', right: true },
        { text: 'There cannot', why: 'Think of the figure $8$.' },
        { text: 'Only in trees', why: 'In a tree every edge is a bridge.' }
      ]
    },
    {
      q: 'Which nodes of a tree are articulation points?',
      choices: [
        { text: 'All that have at least two neighbours', why: 'There is no way around in a tree.', right: true },
        { text: 'The leaves', why: 'Behind a leaf there is nothing.' },
        { text: 'Only the root', why: 'Any inner node holds parts together.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'One walk through the graph with $n$ nodes and $m$ edges.',
    space: '$O(n + m)$',
    spaceExplain: 'The neighbours, the depths and the open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/articulation-point-in-graph',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/articulation-points-in-graph'
  }
};
