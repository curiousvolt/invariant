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
  slug: 'network-delay-time',
  topic: 'graphs',
  title: 'Network Delay Time',
  summary: 'A network has the nodes $1$ to $n$. `times` lists one-way lines as [from, to, time]. At time $0$ a signal starts at node $k$ and spreads along all lines at once. After how much time has every node received it? If a node never receives it, return $-1$.',
  defaultInput: { times: [[1, 2, 4], [1, 3, 1], [3, 2, 2], [2, 4, 1], [3, 5, 7], [4, 5, 2]], n: 5, k: 1 },
  extraInputs: [{ times: [[1, 2, 1]], n: 2, k: 1 }, { times: [[1, 2, 1]], n: 2, k: 2 }, { times: [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n: 4, k: 2 }],
  makeInput() {
    const n = 5;
    const time = () => 1 + Math.floor(Math.random() * 9);
    const times = [];
    for (let v = 2; v <= n; v++) times.push([1 + Math.floor(Math.random() * (v - 1)), v, time()]);
    for (let a = 1; a <= n; a++) for (let b = 1; b <= n; b++) if (a !== b && times.length < 7 && Math.random() < 0.3 && !times.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) times.push([a, b, time()]);
    return { times, n, k: Math.random() < 0.85 ? 1 : 2 };
  },
  expected({ times, n, k }) {
    // send the signal along every line, n - 1 times over
    const at = Array(n + 1).fill(Infinity);
    at[k] = 0;
    for (let round = 1; round < n; round++) for (const [a, b, t] of times) at[b] = Math.min(at[b], at[a] + t);
    const last = Math.max(...at.slice(1));
    return last === Infinity ? -1 : last;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  if (delay({{2, 1, 1}, {2, 3, 1}, {3, 4, 1}}, 4, 2) != 2 || delay({{1, 2, 1}}, 2, 1) != 1 || delay({{1, 2, 1}}, 2, 2) != -1 || delay({}, 1, 1) != 0) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 7;',
    '    vector<vector<int>> times, d(n + 1, vector<int>(n + 1, 1000000));',
    '    for (int i = 1; i <= n; ++i) d[i][i] = 0;',
    '    for (int a = 1; a <= n; ++a) for (int b = 1; b <= n; ++b) if (a != b && rand() % 3 == 0) { int w = rand() % 12; times.push_back({a, b, w}); d[a][b] = w; }',
    '    for (int m = 1; m <= n; ++m) for (int i = 1; i <= n; ++i) for (int j = 1; j <= n; ++j) d[i][j] = min(d[i][j], d[i][m] + d[m][j]);',
    '    int k = 1 + rand() % n, want = 0;',
    '    for (int v = 1; v <= n; ++v) want = max(want, d[k][v]);',
    '    if (delay(times, n, k) != (want >= 1000000 ? -1 : want)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The question looks new, but it is a shortest-way question with one extra step at the end.',
    uses: [
      { title: 'Spreading news', detail: 'How long until every server has the new version, if each one passes it on?' },
      { title: 'Alarms', detail: 'If every person calls the next ones, when has the last one been told?' }
    ]
  },
  story: {
    title: 'The last one decides',
    text: 'The signal runs along all lines at the same time, so each node hears it first over its fastest way. That is exactly what Dijkstra\'s algorithm finds. Now ask when everybody has heard it. That is the moment when the last node hears it: the largest of all these times. If one node cannot be reached, its time is endless, and the answer is $-1$.'
  },
  guessFirst: {
    question: 'The signal needs $3$, $8$ and $5$ to reach the three other nodes over their fastest ways. When has everybody heard it?',
    choices: ['After $8$', 'After $16$', 'After $3$'],
    correctIndex: 0,
    explanation: 'The ways run at the same time, so the times are not added. The slowest node decides.'
  },
  onlyOneNote: 'You could also pass the signal along every line $n - 1$ times over, as in "Cheapest flight within K stops". It is shorter to write, but does far more work with many lines.',
  approaches: [
    {
      id: 'dijkstra-then-max',
      name: 'Shortest ways, then the largest',
      wasteful: null,
      idea: 'Find the earliest time for each node with a min-heap, as in Dijkstra\'s algorithm. Then take the largest of these times. If it is still the huge starting number, some node was never reached.',
      hasCallStack: false,
      pseudo: [
        'procedure delay(times, n, k):',
        '  lines = array of size n + 1 filled with empty list',
        '  for each t in times:',
        '    append [t[1], t[2]] to lines[t[0]]',
        '  at = array of size n + 1 filled with 1000000000',
        '  at[k] = 0',
        '  heap = empty min-heap',
        '  push (0, k) onto heap',
        '  while heap is not empty:',
        '    pop the smallest (d, u) from heap',
        '    if d > at[u]:',
        '      continue',
        '    for each line in lines[u]:',
        '      v = line[0]',
        '      if d + line[1] < at[v]:',
        '        at[v] = d + line[1]',
        '        push (at[v], v) onto heap',
        '  last = 0',
        '  for v from 1 to n:',
        '    last = max(last, at[v])',
        '  if last == 1000000000:',
        '    return -1',
        '  return last'
      ],
      cpp: [
        '#include <vector>',
        '#include <queue>',
        'using namespace std;',
        '',
        'int delay(vector<vector<int>> times, int n, int k) {',
        '    vector<vector<vector<int>>> lines(n + 1, vector<vector<int>>());',
        '    for (auto& t : times) {',
        '        lines[t[0]].push_back({t[1], t[2]});',
        '    }',
        '    vector<int> at(n + 1, 1000000000);',
        '    at[k] = 0;',
        '    priority_queue<vector<int>, vector<vector<int>>, greater<vector<int>>> heap;',
        '    heap.push({0, k});',
        '    while (!heap.empty()) {',
        '        int d = heap.top()[0];',
        '        int u = heap.top()[1];',
        '        heap.pop();',
        '        if (d > at[u]) {',
        '            continue;',
        '        }',
        '        for (auto& line : lines[u]) {',
        '            int v = line[0];',
        '            if (d + line[1] < at[v]) {',
        '                at[v] = d + line[1];',
        '                heap.push({at[v], v});',
        '            }',
        '        }',
        '    }',
        '    int last = 0;',
        '    for (int v = 1; v <= n; ++v) {',
        '        last = max(last, at[v]);',
        '    }',
        '    if (last == 1000000000) {',
        '        return -1;',
        '    }',
        '    return last;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A node can be reached over several ways. When does it first hear the signal?',
          answer: 'At the end of the fastest way.',
          choices: [
            { text: 'At the end of the fastest way', why: 'The signal takes all ways at once, and the first arrival counts.', right: true },
            { text: 'When it has come over all ways', why: 'After the first arrival the node knows it already.' },
            { text: 'At the end of the way with the fewest lines', why: 'Many quick lines can beat one slow line.' }
          ],
          code: ['find the fastest way to every node, then look at the slowest node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you go through the nodes?',
          answer: 'In the order in which they hear the signal, earliest first.',
          choices: [
            { text: 'In the order in which they hear the signal', why: 'A min-heap by time gives you just this order.', right: true },
            { text: 'From $1$ to $n$', why: 'The numbers are only names.' },
            { text: 'In the order of the list `times`', why: 'A line is of use only when its first node has the signal.' }
          ],
          code: ['while a node waits in the heap:', '  take the earliest one', '  send the signal along its lines', 'take the largest time'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Node $u$ hears the signal at time $4$, and a line of time $3$ leads to $v$. When could $v$ hear it over $u$?',
          answer: 'At time $7$. If that is earlier than before, note it and push it.',
          choices: [
            { text: 'At time $7$', why: '$4 + 3$.', right: true },
            { text: 'At time $3$', why: 'The signal must first get to $u$.' },
            { text: 'At time $4$', why: 'The line takes time too.' }
          ],
          code: ['while heap is not empty:', '  pop the smallest (d, u) from heap', '  for each line from u to v:', '    if d + time < at[v]:', '      at[v] = d + time', '      push (at[v], v) onto heap', 'take the largest time'],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The nodes are counted from $1$. What does this mean for the list `at`?',
          answer: 'It needs $n + 1$ places. Place $0$ stays unused.',
          choices: [
            { text: 'It needs $n + 1$ places', why: 'So node $n$ has a place of its own.', right: true },
            { text: '$n$ places are enough', why: 'Then place $n$ would not exist.' },
            { text: 'It must be sorted', why: 'The heap takes care of the order.' }
          ],
          code: ['lines = for each node the lines that leave it', 'at = array of size n + 1 filled with 1000000000', 'at[k] = 0', 'heap = empty min-heap', 'push (0, k) onto heap', 'while heap is not empty:', '  pop the smallest (d, u) from heap', '  for each line from u to v:', '    if d + time < at[v]:', '      at[v] = d + time', '      push (at[v], v) onto heap', 'take the largest time'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'What do you do with the finished times?',
          answer: 'Take the largest one, over the places $1$ to $n$.',
          choices: [
            { text: 'Take the largest', why: 'Then the last node has heard it.', right: true },
            { text: 'Add them up', why: 'The signal runs along the lines at the same time.' },
            { text: 'Take the one of node $n$', why: 'Node $n$ need not be the last one.' }
          ],
          code: ['lines = for each node the lines that leave it', 'at = array of size n + 1 filled with 1000000000', 'at[k] = 0', 'heap = empty min-heap', 'push (0, k) onto heap', 'while heap is not empty:', '  pop the smallest (d, u) from heap', '  if d > at[u]:', '    continue', '  for each line from u to v:', '    if d + time < at[v]:', '      at[v] = d + time', '      push (at[v], v) onto heap', 'last = 0', 'for v from 1 to n:', '  last = max(last, at[v])', 'return last'],
          added: [7, 8, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Place $0$ of `at` still holds the huge number. Why must the last loop begin at $1$?',
          answer: 'Otherwise the largest value would always be that number, and the answer always $-1$.',
          choices: [
            { text: 'Otherwise the answer would always be $-1$', why: 'There is no node $0$, so it is never reached.', right: true },
            { text: 'It makes no difference', why: 'Place $0$ is larger than every real time.' },
            { text: 'Because node $k$ is always $1$', why: '$k$ can be any node.' }
          ],
          code: ['procedure delay(times, n, k):', '  lines = array of size n + 1 filled with empty list', '  for each t in times:', '    append [t[1], t[2]] to lines[t[0]]', '  at = array of size n + 1 filled with 1000000000', '  at[k] = 0', '  heap = empty min-heap', '  push (0, k) onto heap', '  while heap is not empty:', '    pop the smallest (d, u) from heap', '    if d > at[u]:', '      continue', '    for each line in lines[u]:', '      v = line[0]', '      if d + line[1] < at[v]:', '        at[v] = d + line[1]', '        push (at[v], v) onto heap', '  last = 0', '  for v from 1 to n:', '    last = max(last, at[v])', '  if last == 1000000000:', '    return -1', '  return last'],
          added: [18, 20, 21]
        }
      ],
      generateSteps({ times, n, k }) {
        const at = Array(n).fill(1e9);
        const closed = [];
        const steps = [];
        let heap = [];
        let asks = 0;
        let made = 0;
        const push = (o, opt = {}, hot = []) => steps.push({ items: [], graph: drawRoads(n, times, at, { directed: true, first: 1, done: closed.map((v) => v - 1), ...opt }), trays: [{ label: 'heap', items: heap.map((h) => ({ id: `h${h.id}`, val: `${h.d}: ${h.u}` })), active: hot }], ...o });
        at[k - 1] = 0;
        heap.push({ d: 0, u: k, id: made++ });
        push({ say: `Under each node stands the earliest time so far. The signal starts at node ${k}.`, vars: { k }, pseudoLine: [1, 2, 3, 4, 5, 6, 7], cppLine: [5, 6, 7, 9, 10, 11, 12] }, { active: [k - 1] });
        while (heap.length) {
          const { d, u } = heap[0];
          heap = heap.slice(1);
          if (d > at[u - 1]) {
            push({ say: `${d}: ${u} is an old entry, since node ${u} had the signal at ${at[u - 1]}. Drop it.`, vars: { d, u }, pseudoLine: [9, 10, 11], cppLine: [14, 15, 16, 17, 18] }, { active: [u - 1] });
            continue;
          }
          closed.push(u);
          const now = [];
          const news = [];
          times.forEach(([a, b, t], id) => {
            if (a !== u) return;
            now.push(id);
            if (d + t < at[b - 1]) { at[b - 1] = d + t; heap.push({ d: d + t, u: b, id: made++ }); news.push(`node ${b} at ${d + t}`); }
          });
          heap.sort((a, b) => a.d - b.d || a.u - b.u);
          push({ say: `Node ${u} has the signal at ${d}. ${news.length ? `It passes it on: ${news.join(', ')}.` : now.length ? 'It reaches nobody earlier than before.' : 'It has no lines that lead on.'}`, vars: { d, u }, pseudoLine: news.length ? [9, 10, 12, 13, 14, 15, 16] : [9, 10, 12], cppLine: news.length ? [14, 15, 16, 17, 20, 21, 22, 23, 24] : [14, 15, 16, 17, 20] }, { active: [u - 1], now });
        }
        const last = Math.max(...at);
        const missing = last >= 1e9;
        const sum = at.reduce((a, b) => a + (b < 1e9 ? b : 0), 0);
        const best = Math.max(...at.filter((x) => x < 1e9));
        push({
          say: 'The heap is empty. Every node has its earliest time.',
          ask: { q: `The earliest times are ${at.map((x, i) => `${i + 1}: ${far(x)}`).join(', ')}. What is the answer?`, choices: missing
            ? [
              { text: '-1', why: `Node ${at.indexOf(1e9) + 1} never gets the signal.`, right: true },
              { text: `${best}`, why: 'That holds only for the nodes that can be reached.' },
              { text: `${best + 1}`, why: 'Waiting longer does not help. One node is out of reach.' }
            ]
            : [
              { text: `${last}`, why: `Node ${at.indexOf(last) + 1} is the last one to hear it.`, right: true },
              { text: `${sum === last ? last + 1 : sum}`, why: sum === last ? 'Nothing is added at the end.' : 'The times are not added. The signal runs along all lines at once.' },
              { text: '-1', why: 'Every node was reached.' }
            ] },
          vars: { k }, pseudoLine: 8, cppLine: 13
        });
        push({ say: missing ? `Node ${at.indexOf(1e9) + 1} is never reached: -1.` : `The largest time is ${last}. Then everybody has heard it.`, vars: { last: far(last) }, pseudoLine: missing ? [17, 18, 19, 20, 21] : [17, 18, 19, 20, 22], cppLine: missing ? [28, 29, 30, 32, 33] : [28, 29, 30, 32, 35], result: missing ? -1 : last }, { active: [at.indexOf(last)] });
        return steps;
      }
    }
  ],
  slips: [
    'Adding the times of the nodes. The signal runs along the lines at the same time.',
    'Using the lines in both directions. They lead only one way.',
    'Including place $0$ in the search for the largest time.'
  ],
  quiz: [
    {
      q: 'The lines are $1 \\to 2$ (time $5$), $1 \\to 3$ (time $2$) and $3 \\to 2$ (time $1$). The signal starts at $1$. What is the answer?',
      choices: [
        { text: '$3$', why: 'Node $2$ hears it over $3$ at time $2 + 1$.', right: true },
        { text: '$5$', why: 'The way over node $3$ is faster.' },
        { text: '$8$', why: 'The times are not added up.' }
      ]
    },
    {
      q: 'All lines take the same time. Which simpler tool is enough?',
      choices: [
        { text: 'A plain queue', why: 'With equal times, breadth-first search visits the nodes in the right order.', right: true },
        { text: 'A stack', why: 'It would follow one way to its end first.' },
        { text: 'Sorting the lines', why: 'All times are equal.' }
      ]
    },
    {
      q: 'You want to choose the best starting node, so that everybody hears it as early as possible. What is the simplest way?',
      choices: [
        { text: 'Run the code from every node and take the smallest result', why: 'With up to $100$ nodes that is quick.', right: true },
        { text: 'Take the node with the most lines', why: 'Those lines can be slow.' },
        { text: 'Take the node that heard it last', why: 'That says nothing about how fast it can spread the signal.' }
      ]
    }
  ],
  cost: {
    time: '$O(E \\log V)$',
    timeExplain: 'With $V$ nodes and $E$ lines, each line pushes at most one entry onto the heap.',
    space: '$O(V + E)$',
    spaceExplain: 'The lists of lines, the times and the heap.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/network-delay-time',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/network-delay-time'
  }
};
