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
  slug: 'number-of-ways-to-arrive-at-destination',
  topic: 'graphs',
  title: 'Number of ways to arrive at destination',
  summary: 'A city has $n$ places and roads that can be used both ways, each with a time. In how many ways can you go from place $0$ to place $n - 1$ in the shortest possible time? (Give the rest after dividing by $10^9 + 7$.)',
  defaultInput: { n: 6, roads: [[0, 1, 2], [0, 2, 1], [2, 1, 1], [1, 3, 3], [2, 4, 4], [4, 3, 2], [3, 5, 1], [4, 5, 2], [1, 4, 3]] },
  extraInputs: [{ n: 1, roads: [] }, { n: 2, roads: [[0, 1, 4]] }, { n: 4, roads: [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const roads = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (b === a + 1 || Math.random() < 0.35) roads.push([a, b, (b - a) * 2 - (Math.random() < 0.3 ? 1 : 0)]);
    return { n, roads };
  },
  expected({ n, roads }) {
    const d = Array(n).fill(Infinity);
    d[0] = 0;
    for (let k = 0; k < n; k++) for (const [a, b, w] of roads) {
      d[b] = Math.min(d[b], d[a] + w);
      d[a] = Math.min(d[a], d[b] + w);
    }
    const count = (v) => (v === 0 ? 1 : roads.reduce((s, [a, b, w]) => s + (b === v && d[a] + w === d[v] ? count(a) : 0) + (a === v && d[b] + w === d[v] ? count(b) : 0), 0));
    return count(n - 1);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 8;',
    '    vector<vector<int>> e;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (b == a + 1 || rand() % 2) e.push_back({a, b, 1 + rand() % 5});',
    '    vector<long long> d(n, 1e15);',
    '    d[0] = 0;',
    '    for (int k = 0; k < n; ++k) for (auto& x : e) {',
    '      d[x[1]] = min(d[x[1]], d[x[0]] + x[2]);',
    '      d[x[0]] = min(d[x[0]], d[x[1]] + x[2]);',
    '    }',
    '    function<long long(int)> count = [&](int v) -> long long {',
    '      if (v == 0) return 1;',
    '      long long s = 0;',
    '      for (auto& x : e) {',
    '        if (x[1] == v && d[x[0]] + x[2] == d[v]) s += count(x[0]);',
    '        if (x[0] == v && d[x[1]] + x[2] == d[v]) s += count(x[1]);',
    '      }',
    '      return s;',
    '    };',
    '    if (countWays(n, e) != count(n - 1) % 1000000007) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The map app says: 25 minutes. But how many different routes take exactly 25 minutes?',
    uses: [
      { title: 'Networks that do not break', detail: 'Many shortest routes mean that traffic can move to another one when a line fails.' },
      { title: 'Counting beside searching', detail: 'The same small extra array counts best ways in many other searches.' }
    ]
  },
  story: {
    title: 'Whoever brings you there, brings all their ways',
    text: 'Suppose place $u$ can be reached in $3$ shortest ways, and the road from $u$ to $v$ lies on a shortest way to $v$. Then each of the $3$ ways goes on to $v$. If a second place leads to $v$ just as fast with $2$ ways, $v$ has $3 + 2 = 5$. But if someone finds a faster way to $v$, the old ways are worthless and the count starts again.'
  },
  guessFirst: {
    question: 'Place $v$ has $3$ ways of length $10$. Now a neighbour with $2$ ways offers length $9$. How many shortest ways does $v$ have?',
    choices: ['$5$', '$3$', '$2$'],
    correctIndex: 2,
    explanation: 'The ways of length $10$ are no longer the shortest. Only the $2$ new ones count.'
  },
  onlyOneNote: 'You could also find the distances first and count afterwards. Counting on the way needs only one more array, so that is what is shown.',
  approaches: [
    {
      id: 'count-while-searching',
      name: 'Count along with the search',
      wasteful: null,
      idea: 'Settle the places from near to far. For each road, compare: a shorter time copies the number of ways, an equal time adds it.',
      hasCallStack: false,
      pseudo: [
        'procedure countWays(n, roads):',
        '  dist = array of size n filled with infinity',
        '  ways = array of size n filled with 0',
        '  settled = array of size n filled with false',
        '  dist[0] = 0',
        '  ways[0] = 1',
        '  for round from 1 to n:',
        '    u = -1',
        '    for i from 0 to n - 1:',
        '      if not settled[i]:',
        '        if u == -1 or dist[i] < dist[u]:',
        '          u = i',
        '    settled[u] = true',
        '    for each road from u to v with time w:',
        '      if dist[u] + w < dist[v]:',
        '        dist[v] = dist[u] + w',
        '        ways[v] = ways[u]',
        '      else if dist[u] + w == dist[v]:',
        '        ways[v] = (ways[v] + ways[u]) mod 1000000007',
        '  return ways[n - 1]'
      ],
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int countWays(int n, const vector<vector<int>>& roads) {',
        '    const long long INF = 1e18;',
        '    vector<vector<pair<int, int>>> out(n);',
        '    for (const vector<int>& r : roads) {',
        '        out[r[0]].push_back({r[1], r[2]});',
        '        out[r[1]].push_back({r[0], r[2]});',
        '    }',
        '    vector<long long> dist(n, INF);',
        '    vector<int> ways(n, 0);',
        '    vector<bool> settled(n, false);',
        '    dist[0] = 0;',
        '    ways[0] = 1;',
        '    for (int round = 1; round <= n; round++) {',
        '        int u = -1;',
        '        for (int i = 0; i < n; i++) {',
        '            if (!settled[i] && (u == -1 || dist[i] < dist[u])) {',
        '                u = i;',
        '            }',
        '        }',
        '        settled[u] = true;',
        '        for (auto [v, w] : out[u]) {',
        '            if (dist[u] + w < dist[v]) {',
        '                dist[v] = dist[u] + w;',
        '                ways[v] = ways[u];',
        '            } else if (dist[u] + w == dist[v]) {',
        '                ways[v] = (ways[v] + ways[u]) % 1000000007;',
        '            }',
        '        }',
        '    }',
        '    return ways[n - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you need to know about a place besides its shortest time?',
          answer: 'In how many ways that time is reached.',
          choices: [
            { text: 'The number of shortest ways to it', why: 'It grows from place to place, like the times.', right: true },
            { text: 'A list of all ways', why: 'There can be billions, and only their number is asked.' },
            { text: 'The time of the second best way', why: 'Slower ways do not count.' }
          ],
          code: ['for each place: shortest time, and number of ways with that time'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you settle the places?',
          answer: 'Always the nearest one that is not settled.',
          choices: [
            { text: 'From near to far', why: 'When a place is settled, its time and its number of ways are final.', right: true },
            { text: 'By their numbers', why: 'A place with a large number may be near.' },
            { text: 'In the order in which they were found', why: 'Roads have different times, so the first find can be slow.' }
          ],
          code: ['repeat n times:', '  settle the nearest place u that is left', '  use all its roads'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A road leads from $u$ to $v$. What do you compare?',
          answer: 'The time over $u$ with the best time of $v$ so far.',
          choices: [
            { text: '`dist[u] + w` with `dist[v]`', why: 'Shorter, equal and longer are three different cases.', right: true },
            { text: '`ways[u]` with `ways[v]`', why: 'The number of ways says nothing about time.' },
            { text: '`w` with `dist[v]`', why: 'The time to $u$ counts too.' }
          ],
          code: ['settle the nearest place u; for each road from u to v with time w:', '  shorter than dist[v]: take over time and number of ways', '  equal: add the number of ways'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'For each place its time, its number of ways, and whether it is settled.',
          choices: [
            { text: '`dist`, `ways` and `settled`', why: 'With `ways[0] = 1`, because standing at the start is one way.', right: true },
            { text: '`dist` and `settled` only', why: 'Then nothing is counted.' },
            { text: '`ways` for each road', why: 'Ways are counted at places.' }
          ],
          code: ['procedure countWays(n, roads):', '  dist = array of size n filled with infinity', '  ways = array of size n filled with 0', '  settled = array of size n filled with false', '  dist[0] = 0', '  ways[0] = 1', '  for round from 1 to n:', '    u = -1', '    for i from 0 to n - 1:', '      if not settled[i]:', '        if u == -1 or dist[i] < dist[u]:', '          u = i', '    settled[u] = true', '    for each road from u to v: shorter copies the ways of u, equal adds them'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'The time over $u$ is equal to `dist[v]`. What now?',
          answer: 'Add the ways of $u$ to the ways of $v$.',
          choices: [
            { text: '`ways[v]` grows by `ways[u]`', why: 'All of them are new, for they come over another place.', right: true },
            { text: '`ways[v]` grows by $1$', why: 'Each way to $u$ gives a way to $v$ of its own.' },
            { text: '`ways[v]` becomes `ways[u]`', why: 'The old ways are just as short and must stay.' }
          ],
          code: ['procedure countWays(n, roads):', '  dist = array of size n filled with infinity', '  ways = array of size n filled with 0', '  settled = array of size n filled with false', '  dist[0] = 0', '  ways[0] = 1', '  for round from 1 to n:', '    u = -1', '    for i from 0 to n - 1:', '      if not settled[i]:', '        if u == -1 or dist[i] < dist[u]:', '          u = i', '    settled[u] = true', '    for each road from u to v with time w:', '      if dist[u] + w < dist[v]:', '        dist[v] = dist[u] + w', '        ways[v] = ways[u]', '      else if dist[u] + w == dist[v]:', '        ways[v] = (ways[v] + ways[u]) mod 1000000007', '  return ways[n - 1]'],
          added: [13, 14, 15, 16, 17, 18, 19]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$n$ is $1$. What is the answer?',
          answer: '$1$: you are there already, and that is one way.',
          choices: [
            { text: '$1$', why: 'Start and goal are the same place.', right: true },
            { text: '$0$', why: '`ways[0]` begins with $1$.' },
            { text: 'It cannot be answered', why: 'The way without a road counts.' }
          ],
          code: ['procedure countWays(n, roads):', '  dist = array of size n filled with infinity', '  ways = array of size n filled with 0', '  settled = array of size n filled with false', '  dist[0] = 0', '  ways[0] = 1', '  for round from 1 to n:', '    u = -1', '    for i from 0 to n - 1:', '      if not settled[i]:', '        if u == -1 or dist[i] < dist[u]:', '          u = i', '    settled[u] = true', '    for each road from u to v with time w:', '      if dist[u] + w < dist[v]:', '        dist[v] = dist[u] + w', '        ways[v] = ways[u]', '      else if dist[u] + w == dist[v]:', '        ways[v] = (ways[v] + ways[u]) mod 1000000007', '  return ways[n - 1]'],
          added: [5, 19]
        }
      ],
      generateSteps({ n, roads }) {
        const dist = Array(n).fill(Infinity);
        const ways = Array(n).fill(0);
        dist[0] = 0;
        ways[0] = 1;
        const steps = [];
        const done = [];
        let asks = 0;
        const push = (hot, now, o) => steps.push({ items: [], graph: drawRoads(n, roads, dist.map((d) => (d === Infinity ? '∞' : d)), { active: hot, done, now }), trays: [tray('ways', ways, hot)], vars: { settled: done.length }, ...o });
        push([0], [], { say: 'Under each place stands its best time so far, and the row below counts the ways. The start has time 0 and one way.', pseudoLine: [1, 2, 3, 4, 5], cppLine: [5, 6, 7, 8, 9, 11, 12, 13, 14, 15] });
        for (let round = 0; round < n; round++) {
          let u = -1;
          for (let i = 0; i < n; i++) if (!done.includes(i) && (u < 0 || dist[i] < dist[u])) u = i;
          done.push(u);
          push([u], [], { say: `Place ${u} is the nearest one left. Its time ${dist[u]} and its number of ways, ${ways[u]}, are final.`, pseudoLine: [6, 7, 8, 9, 10, 11, 12], cppLine: [16, 17, 18, 19, 20, 23] });
          roads.forEach(([a, b, w], id) => {
            if (a !== u && b !== u) return;
            const v = a === u ? b : a;
            if (done.includes(v)) return;
            const sum = dist[u] + w;
            const less = sum < dist[v];
            const same = sum === dist[v];
            if (asks < 4 && (same || (less && dist[v] !== Infinity))) {
              asks++;
              push([u, v], [id], { say: `The road from ${u} to ${v} takes ${w}.`, pseudoLine: 13, cppLine: 24, ask: ask(`Over ${u} it takes ${dist[u]} + ${w} = ${sum}. Until now ${v} has ${ways[v]} ${ways[v] === 1 ? 'way' : 'ways'} with time ${dist[v]}, and ${u} has ${ways[u]}. How many ways does ${v} have now?`, [same ? ways[v] + ways[u] : ways[u], same ? 'Equal times are added.' : 'It is faster, so the old ways do not count.', true], [same ? ways[u] : ways[u] + ways[v], same ? 'The old ways are just as short.' : 'The old ways are slower now.'], [same ? ways[v] : 0, same ? 'The new ways are just as short.' : 'The new ways do count.'], [ways[u] + ways[v] + 1, 'Only whole ways are counted.']) });
            }
            if (less) {
              dist[v] = sum;
              ways[v] = ways[u];
              push([u, v], [id], { say: `${dist[u]} + ${w} = ${sum} is the best time to ${v} so far. It takes over ${ways[u]} ${ways[u] === 1 ? 'way' : 'ways'}.`, pseudoLine: [14, 15, 16], cppLine: [25, 26, 27] });
            } else if (same) {
              ways[v] += ways[u];
              push([u, v], [id], { say: `${sum} is equal to the best time of ${v}. Add the ways: now ${ways[v]}.`, pseudoLine: [17, 18], cppLine: [28, 29] });
            } else push([u, v], [id], { say: `${dist[u]} + ${w} = ${sum} is slower than ${dist[v]}. Nothing changes.`, pseudoLine: 13, cppLine: 24 });
          });
        }
        push([n - 1], [], { say: `Place ${n - 1} can be reached in time ${dist[n - 1]} in ${ways[n - 1]} ${ways[n - 1] === 1 ? 'way' : 'ways'}.`, pseudoLine: 19, cppLine: 33, result: ways[n - 1] });
        return steps;
      }
    }
  ],
  slips: [
    'Adding $1$ instead of all ways of $u$.',
    'Keeping the old count when a faster way is found.',
    'Forgetting to take the rest. The number of ways grows very fast.'
  ],
  quiz: [
    {
      q: 'Why are `ways[u]` final when $u$ is settled?',
      choices: [
        { text: 'All places that lie on shortest ways to $u$ are nearer and were settled before', why: 'They have added their ways already.', right: true },
        { text: '$u$ has only one way', why: 'It can have many.' },
        { text: 'The loop runs $n$ times', why: 'That says nothing about one place.' }
      ]
    },
    {
      q: 'A road with time $0$ is allowed. Is the count still safe?',
      choices: [
        { text: 'It is not', why: 'A place at the same distance may add its ways after $u$ has been settled.', right: true },
        { text: 'It is', why: 'The proof needs that every step makes the way longer.' },
        { text: 'Only if there is one such road', why: 'One is enough to cause trouble.' }
      ]
    },
    {
      q: 'Place $v$ gets the times $7$ (from a place with $2$ ways), $5$ (with $3$) and $5$ (with $1$). How many ways has it?',
      choices: [
        { text: '$4$', why: 'The time $7$ drops out, and $3 + 1 = 4$.', right: true },
        { text: '$6$', why: 'The first two ways are slower.' },
        { text: '$1$', why: 'The three ways with time $5$ stay.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2 + m)$',
    timeExplain: 'Each of the $n$ rounds looks for the nearest place, and each road is used from both ends. With a heap it is $O(m \\log n)$.',
    space: '$O(n + m)$',
    spaceExplain: 'The lists of roads and one entry per place in each array.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-ways-to-arrive-at-destination',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/number-of-ways-to-arrive-at-destination'
  }
};
