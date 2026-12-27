// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// Nodes stand on an oval, so no road runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
const far = (d) => (d >= 1e9 ? '∞' : d);
const drawRoads = (n, edges, dist, { directed = false, first = 0, active = [], done = [], now = [], used = [] } = {}) => ({
  layout: 'free',
  directed,
  nodes: Array.from({ length: n }, (_, i) => ({ id: `v${i}`, val: i + first, tag: String(far(dist[i])), ...spot(i, n) })),
  edges: edges.map(([a, b, w], id) => ({ from: `v${a - first}`, to: `v${b - first}`, label: w, tone: now.includes(id) ? 'clay' : used.includes(id) ? 'sage' : '' })),
  active: active.map((i) => `v${i}`),
  done: done.map((i) => `v${i}`)
});

export default {
  slug: 'shortest-path-in-dag',
  topic: 'graphs',
  title: 'Shortest path in DAG',
  summary: 'A graph has arrows with lengths and no circle. Find the length of the shortest way from node $0$ to every node. Where no way leads, the answer is $-1$.',
  defaultInput: { n: 6, roads: [[0, 1, 2], [0, 4, 1], [4, 5, 4], [4, 2, 2], [1, 2, 3], [2, 3, 6], [5, 3, 1]] },
  extraInputs: [{ n: 1, roads: [] }, { n: 3, roads: [[1, 2, 5]] }, { n: 4, roads: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 9]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const names = Array.from({ length: n }, (_, i) => i).slice(1).sort(() => Math.random() - 0.5);
    const order = [0, ...names];
    const roads = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.45) roads.push([order[a], order[b], 1 + Math.floor(Math.random() * 9)]);
    return { n, roads };
  },
  expected({ n, roads }) {
    const d = Array(n).fill(Infinity);
    d[0] = 0;
    for (let k = 0; k < n; k++) for (const [a, b, w] of roads) d[b] = Math.min(d[b], d[a] + w);
    return d.map((x) => (x === Infinity ? -1 : x));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <numeric>',
    '#include <algorithm>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<int> o(n);',
    '    iota(o.begin(), o.end(), 0);',
    '    for (int i = n - 1; i > 0; --i) swap(o[i], o[rand() % (i + 1)]);',
    '    vector<vector<int>> e;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 100 < 40) e.push_back({o[a], o[b], rand() % 20});',
    '    vector<int> d(n, 1000000);',
    '    d[0] = 0;',
    '    for (int k = 0; k < n; ++k) for (auto& x : e) if (d[x[0]] < 1000000) d[x[1]] = min(d[x[1]], d[x[0]] + x[2]);',
    '    for (int& x : d) if (x == 1000000) x = -1;',
    '    if (shortest(n, e) != d) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When no road ever leads back, you can settle each place once and never return to it.',
    uses: [
      { title: 'Planning a project', detail: 'Tasks follow each other and never go in circles, so the shortest or longest chain is found in one pass.' },
      { title: 'Dynamic programming', detail: 'Every table that is filled in a fixed order is a graph like this one.' }
    ]
  },
  story: {
    title: 'First the order, then the distances',
    text: 'The shortest way to a node comes from one of the nodes with an arrow to it. So if all of those are settled, the node is settled too. In a graph without circles you can line up the nodes so that every arrow points forward. Go along that line, and whenever you reach a node, all ways to it have been seen already.'
  },
  guessFirst: {
    question: 'You go through the nodes in an order where every arrow points forward. How often is each arrow used?',
    choices: ['Once', 'Twice', 'Once for each node'],
    correctIndex: 0,
    explanation: 'When you leave a node, its distance is final. So its arrows never have to be used again.'
  },
  onlyOneNote: 'The method with a heap also finds these distances, but it is slower and does not allow negative lengths. Without circles the simple order does it all.',
  approaches: [
    {
      id: 'forward-order',
      name: 'Line up the nodes, then go once',
      wasteful: null,
      idea: 'Take the nodes in an order where every arrow points forward. Whenever you take one, use its arrows to improve the distances of the nodes behind them.',
      hasCallStack: false,
      pseudo: [
        'procedure shortest(n, roads):',
        '  out = array of size n filled with empty list',
        '  need = array of size n filled with 0',
        '  for each e in roads:',
        '    append e to out[e[0]]',
        '    need[e[1]] = need[e[1]] + 1',
        '  line = empty list',
        '  for i from 0 to n - 1:',
        '    if need[i] == 0:',
        '      append i to line',
        '  dist = array of size n filled with -1',
        '  dist[0] = 0',
        '  head = 0',
        '  while head < length of line:',
        '    u = line[head]',
        '    head = head + 1',
        '    for each e in out[u]:',
        '      v = e[1]',
        '      if dist[u] != -1:',
        '        if dist[v] == -1 or dist[u] + e[2] < dist[v]:',
        '          dist[v] = dist[u] + e[2]',
        '      need[v] = need[v] - 1',
        '      if need[v] == 0:',
        '        append v to line',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> shortest(int n, const vector<vector<int>>& roads) {',
        '    vector<vector<vector<int>>> out(n);',
        '    vector<int> need(n, 0);',
        '    for (const vector<int>& e : roads) {',
        '        out[e[0]].push_back(e);',
        '        need[e[1]]++;',
        '    }',
        '    vector<int> line;',
        '    for (int i = 0; i < n; i++) {',
        '        if (need[i] == 0) {',
        '            line.push_back(i);',
        '        }',
        '    }',
        '    vector<int> dist(n, -1);',
        '    dist[0] = 0;',
        '    int head = 0;',
        '    while (head < (int)line.size()) {',
        '        int u = line[head];',
        '        head++;',
        '        for (const vector<int>& e : out[u]) {',
        '            int v = e[1];',
        '            if (dist[u] != -1) {',
        '                if (dist[v] == -1 || dist[u] + e[2] < dist[v]) {',
        '                    dist[v] = dist[u] + e[2];',
        '                }',
        '            }',
        '            need[v]--;',
        '            if (need[v] == 0) {',
        '                line.push_back(v);',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When is the distance of a node final?',
          answer: 'When every node with an arrow to it is final and has been used.',
          choices: [
            { text: 'When all nodes before it have been used', why: 'There is no other arrow that could bring a shorter way.', right: true },
            { text: 'When it is reached for the first time', why: 'A later arrow may bring a shorter way.' },
            { text: 'When it is the smallest distance', why: 'That is the rule of the method with a heap.' }
          ],
          code: ['take the nodes in an order where every arrow points forward', 'then each distance is final when its node is taken'],
          added: [0, 1]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next node in the order and use its arrows.',
          choices: [
            { text: 'One turn for each node', why: 'Afterwards the node is never touched again.', right: true },
            { text: 'One turn for each pair of nodes', why: 'The order saves you from comparing pairs.' },
            { text: 'Go over all arrows until nothing changes', why: 'That works, but it goes over them many times.' }
          ],
          code: ['for each node u in that order:', '  use every arrow that leaves u'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The arrow from $u$ to $v$ has length $w$. What do you do with it?',
          answer: 'If the way through $u$ is shorter, write `dist[u] + w` to $v$.',
          choices: [
            { text: 'Compare `dist[u] + w` with `dist[v]` and keep the smaller', why: 'So `dist[v]` is the best way seen so far.', right: true },
            { text: 'Always write `dist[u] + w`', why: 'A better way may have been found before.' },
            { text: 'Add $w$ to `dist[v]`', why: 'The way comes from $u$, not from $v$.' }
          ],
          code: ['for each node u in that order:', '  for each arrow from u to v with length w:', '    dist[v] = min(dist[v], dist[u] + w)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you get the order while you go?',
          answer: 'Count the arrows into each node. When all have been used, the node joins the line.',
          choices: [
            { text: 'A counter `need` for each node', why: 'At $0$ nothing can come before it any more.', right: true },
            { text: 'Sort the nodes by number', why: 'Arrows may lead from a larger to a smaller number.' },
            { text: 'Sort the arrows by length', why: 'The order depends on directions, not on lengths.' }
          ],
          code: ['procedure shortest(n, roads):', '  out = array of size n filled with empty list', '  need = array of size n filled with 0', '  for each e in roads:', '    append e to out[e[0]]', '    need[e[1]] = need[e[1]] + 1', '  line = empty list', '  for i from 0 to n - 1:', '    if need[i] == 0:', '      append i to line', '  dist = array of size n filled with -1', '  dist[0] = 0', '  head = 0', 'while the line has a next node u:', '  for each arrow from u to v: improve dist[v]; count need[v] down; at 0, v joins the line'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node $u$ cannot be reached from node $0$. What about its arrows?',
          answer: 'They must not improve anything, but they still count down.',
          choices: [
            { text: 'Skip the distance, keep the counting', why: 'Without counting, later nodes would never join the line.', right: true },
            { text: 'Skip them completely', why: 'Then `need` of the next node never becomes $0$.' },
            { text: 'Use $-1$ as its distance', why: 'The sign stands for "no way" and is not a length.' }
          ],
          code: ['procedure shortest(n, roads):', '  out = array of size n filled with empty list', '  need = array of size n filled with 0', '  for each e in roads:', '    append e to out[e[0]]', '    need[e[1]] = need[e[1]] + 1', '  line = empty list', '  for i from 0 to n - 1:', '    if need[i] == 0:', '      append i to line', '  dist = array of size n filled with -1', '  dist[0] = 0', '  head = 0', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each e in out[u]:', '      v = e[1]', '      if dist[u] != -1:', '        if dist[v] == -1 or dist[u] + e[2] < dist[v]:', '          dist[v] = dist[u] + e[2]', '      need[v] = need[v] - 1', '      if need[v] == 0:', '        append v to line', '  return dist'],
          added: [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Node $0$ is not first in the order. Does that matter?',
          answer: 'It does not. Nodes before it simply stay without a way.',
          choices: [
            { text: 'The answer is still right', why: 'They cannot be reached from node $0$, and their arrows improve nothing.', right: true },
            { text: 'The start must be moved to the front', why: 'That could break the order.' },
            { text: 'Then there is no order', why: 'An order exists whenever there is no circle.' }
          ],
          code: ['procedure shortest(n, roads):', '  out = array of size n filled with empty list', '  need = array of size n filled with 0', '  for each e in roads:', '    append e to out[e[0]]', '    need[e[1]] = need[e[1]] + 1', '  line = empty list', '  for i from 0 to n - 1:', '    if need[i] == 0:', '      append i to line', '  dist = array of size n filled with -1', '  dist[0] = 0', '  head = 0', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each e in out[u]:', '      v = e[1]', '      if dist[u] != -1:', '        if dist[v] == -1 or dist[u] + e[2] < dist[v]:', '          dist[v] = dist[u] + e[2]', '      need[v] = need[v] - 1', '      if need[v] == 0:', '        append v to line', '  return dist'],
          added: [7, 8, 9]
        }
      ],
      generateSteps({ n, roads }) {
        const need = Array(n).fill(0);
        for (const [, b] of roads) need[b]++;
        const dist = Array(n).fill(-1);
        const steps = [];
        const done = [];
        let asks = 0;
        const push = (hot, now, o, line = []) => steps.push({ items: [], graph: drawRoads(n, roads, dist.map((d) => (d < 0 ? '∞' : d)), { directed: true, active: hot, done, now }), trays: [tray('line', line)], vars: { settled: done.length }, ...o });
        const line = need.map((_, i) => i).filter((i) => !need[i]);
        push(line, [], { say: `No arrow leads to ${line.join(' or ')}. ${line.length === 1 ? 'It starts' : 'They start'} the line. ∞ means that no way is known.`, pseudoLine: [6, 7, 8, 9], cppLine: [10, 11, 12, 13] }, line);
        dist[0] = 0;
        push([0], [], { say: 'The way from node 0 to itself has length 0.', pseudoLine: [10, 11, 12], cppLine: [16, 17, 18] }, line);
        while (line.length) {
          const u = line.shift();
          push([u], [], { say: `Take node ${u}. ${dist[u] < 0 ? 'No way leads to it.' : `Its distance ${dist[u]} is final.`}`, pseudoLine: [13, 14, 15], cppLine: [19, 20, 21] }, line);
          roads.forEach(([a, b, w], id) => {
            if (a !== u) return;
            const old = dist[b];
            const sum = dist[u] + w;
            const better = dist[u] >= 0 && (old < 0 || sum < old);
            if (asks < 3 && dist[u] >= 0 && (old >= 0 || asks < 1)) {
              asks++;
              push([u, b], [id], { say: `The arrow from ${u} to ${b} has length ${w}.`, pseudoLine: [16, 17], cppLine: [22, 23], ask: ask(`dist[${u}] = ${dist[u]}, the arrow has length ${w}, and dist[${b}] is ${old < 0 ? '∞' : old}. What is dist[${b}] afterwards?`, [better ? sum : old, better ? `${dist[u]} + ${w} = ${sum} is shorter.` : `${dist[u]} + ${w} = ${sum} is not shorter.`, true], [better ? (old < 0 ? '∞' : old) : sum, 'Keep the shorter of the two ways.'], [w, 'The way to the start of the arrow counts too.'], [old < 0 ? sum + 1 : old + w, `Add the length to dist[${u}].`]) }, line);
            }
            if (better) dist[b] = sum;
            need[b]--;
            if (!need[b]) line.push(b);
            push([u, b], [id], { say: `${dist[u] < 0 ? `No way leads to ${u}, so ${b} gets nothing from it.` : better ? `${dist[u]} + ${w} = ${sum} is ${old < 0 ? 'the first way' : 'a shorter way'} to ${b}.` : `${dist[u]} + ${w} = ${sum} is not shorter than ${old}. Keep ${old}.`}${need[b] ? '' : ` All arrows into ${b} have been used, so it joins the line.`}`, ...(better ? { pseudoLine: [18, 19, 20], cppLine: [24, 25, 26] } : { pseudoLine: [21, 22, 23], cppLine: [29, 30, 31] }) }, line);
          });
          done.push(u);
        }
        push([], [], { say: `The distances are ${dist.join(', ')}.`, pseudoLine: 24, cppLine: 35, result: dist });
        return steps;
      }
    }
  ],
  slips: [
    'Going through the nodes by number instead of in the right order.',
    'Using arrows of nodes that cannot be reached, as if their distance were a number.',
    'Not counting down for nodes that cannot be reached. The nodes behind them are then never taken.'
  ],
  quiz: [
    {
      q: 'May some arrows have a negative length here?',
      choices: [
        { text: 'They may', why: 'Each distance is final only when all arrows into the node have been used, whatever their length.', right: true },
        { text: 'They may not', why: 'That limit belongs to the method with a heap.' },
        { text: 'Only arrows from node $0$', why: 'The place does not matter.' }
      ]
    },
    {
      q: 'How would you find the longest ways instead?',
      choices: [
        { text: 'Keep the larger value instead of the smaller', why: 'In a graph without circles the same order works for both.', right: true },
        { text: 'It cannot be done', why: 'It is hard only when there are circles.' },
        { text: 'Go through the order backwards', why: 'Then the nodes before would not be final.' }
      ]
    },
    {
      q: 'What happens if the graph has a circle?',
      choices: [
        { text: 'Its nodes never join the line', why: 'Each waits for another one in the circle.', right: true },
        { text: 'The method walks round it for ever', why: 'Nobody in the circle ever becomes ready.' },
        { text: 'The distances are still right', why: 'The nodes in the circle get no final distance.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'Each node is taken once and each of the $m$ arrows is used once.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists of arrows, the counters and the line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/shortest-path-in-dag',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/shortest-path-in-a-directed-acyclic-graph-dag'
  }
};
