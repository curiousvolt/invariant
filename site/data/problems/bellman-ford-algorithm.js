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
  slug: 'bellman-ford-algorithm',
  topic: 'graphs',
  title: 'Bellman-Ford Algorithm',
  summary: 'A graph has $n$ nodes and arrows with lengths, and some lengths may be negative. Find the shortest way from a start node to every node ($10^8$ if there is none). If a circle with a negative sum can be reached, answer with the single value $-1$.',
  defaultInput: { n: 5, roads: [[3, 4, 2], [2, 3, -4], [1, 2, 3], [0, 1, 4], [0, 2, 9]], start: 0 },
  extraInputs: [{ n: 1, roads: [], start: 0 }, { n: 3, roads: [[0, 1, 2], [1, 2, -3], [2, 1, 1]], start: 0 }, { n: 4, roads: [[0, 1, 5], [2, 3, 1]], start: 0 }],
  makeInput() {
    const n = 5;
    const roads = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && Math.random() < 0.3) roads.push([a, b, Math.floor(Math.random() * 9) - (Math.random() < 0.3 ? 3 : 0)]);
    return { n, roads: roads.sort(() => Math.random() - 0.5), start: 0 };
  },
  expected({ n, roads, start }) {
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 0 : Infinity)));
    for (const [a, b, w] of roads) d[a][b] = Math.min(d[a][b], w);
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    if (d.some((row, i) => row[i] < 0 && d[start][i] < Infinity)) return [-1];
    return d[start].map((x) => (x === Infinity ? 100000000 : x));
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 600; ++t) {',
    '    int n = 1 + rand() % 7, s = rand() % n;',
    '    vector<vector<int>> e;',
    '    for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (a != b && rand() % 100 < 30) e.push_back({a, b, rand() % 12 - (rand() % 3 == 0 ? 4 : 0)});',
    '    const long long INF = 1e12;',
    '    vector<vector<long long>> d(n, vector<long long>(n, INF));',
    '    for (int i = 0; i < n; ++i) d[i][i] = 0;',
    '    for (auto& x : e) d[x[0]][x[1]] = min(d[x[0]][x[1]], (long long)x[2]);',
    '    for (int k = 0; k < n; ++k) for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) if (d[i][k] < INF && d[k][j] < INF) d[i][j] = max(-INF, min(d[i][j], d[i][k] + d[k][j]));',
    '    vector<int> want;',
    '    bool bad = false;',
    '    for (int i = 0; i < n; ++i) bad = bad || (d[i][i] < 0 && d[s][i] < INF);',
    '    if (bad) want = {-1};',
    '    else for (int i = 0; i < n; ++i) want.push_back(d[s][i] == INF ? 100000000 : (int)d[s][i]);',
    '    if (shortest(n, e, s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One road gives you time back. Can you still find the shortest way? And what if you could drive round it for ever?',
    uses: [
      { title: 'Changing money', detail: 'A circle of exchanges that leaves you with more than you had is a negative circle.' },
      { title: 'Networks', detail: 'Routers can find ways by asking only their neighbours again and again. This is the same method.' }
    ]
  },
  story: {
    title: 'Improve until nothing changes',
    text: 'A road can improve a distance: if the way to its start plus its own length is shorter, write that down. Go over all roads once, and every shortest way with one road is found. After the second time, every one with two roads. A way without a circle has at most $n - 1$ roads, so $n - 1$ rounds are enough. If a further round still improves something, a circle must be making the way shorter and shorter.'
  },
  guessFirst: {
    question: 'A graph has $5$ nodes and no negative circle. How many roads can a shortest way have at most?',
    choices: ['$5$', '$4$', 'As many as there are roads'],
    correctIndex: 1,
    explanation: 'It never needs to visit a node twice, so with $5$ nodes it has at most $4$ roads.'
  },
  onlyOneNote: 'With negative lengths, the method that settles the nearest node first can be wrong. Going over all roads again and again is slower but safe, and it is the one idea to learn here.',
  approaches: [
    {
      id: 'all-roads-again',
      name: 'Use all roads, again and again',
      wasteful: null,
      idea: 'Go over all roads $n - 1$ times and improve distances wherever possible. Then go over them once more: any improvement now shows a negative circle.',
      hasCallStack: false,
      pseudo: [
        'procedure shortest(n, roads, start):',
        '  dist = array of size n filled with 100000000',
        '  dist[start] = 0',
        '  for round from 1 to n - 1:',
        '    for each e in roads:',
        '      if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:',
        '        dist[e[1]] = dist[e[0]] + e[2]',
        '  for each e in roads:',
        '    if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:',
        '      return [-1]',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> shortest(int n, const vector<vector<int>>& roads, int start) {',
        '    const int FAR = 100000000;',
        '    vector<int> dist(n, FAR);',
        '    dist[start] = 0;',
        '    for (int round = 1; round < n; round++) {',
        '        for (const vector<int>& e : roads) {',
        '            if (dist[e[0]] < FAR && dist[e[0]] + e[2] < dist[e[1]]) {',
        '                dist[e[1]] = dist[e[0]] + e[2];',
        '            }',
        '        }',
        '    }',
        '    for (const vector<int>& e : roads) {',
        '        if (dist[e[0]] < FAR && dist[e[0]] + e[2] < dist[e[1]]) {',
        '            return {-1};',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does one road from $a$ to $b$ with length $w$ let you do?',
          answer: 'Improve the distance of $b$, if the way over $a$ is shorter.',
          choices: [
            { text: 'If `dist[a] + w` is smaller, write it to `dist[b]`', why: 'This is the only step the method uses.', right: true },
            { text: 'Settle $b$ for good', why: 'A negative road found later could still make it shorter.' },
            { text: 'Remove the road', why: 'It may be needed again when $a$ improves.' }
          ],
          code: ['a road a -> b with length w can improve dist[b] to dist[a] + w'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go over all roads and improve what can be improved.',
          choices: [
            { text: 'One round over all roads', why: 'After round $r$, all shortest ways with at most $r$ roads are found.', right: true },
            { text: 'One step for each node, nearest first', why: 'With negative roads the nearest node is not yet final.' },
            { text: 'One round over the roads that leave the start', why: 'Other roads are needed as well.' }
          ],
          code: ['repeat:', '  for each road: improve the distance at its end if possible'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How many rounds are enough if there is no negative circle?',
          answer: '$n - 1$, because a shortest way has at most $n - 1$ roads.',
          choices: [
            { text: '$n - 1$', why: 'Each round adds at least one more road of every shortest way.', right: true },
            { text: '$1$', why: 'That is enough only if the roads stand in a lucky order.' },
            { text: 'As many as there are roads', why: 'That is safe, but usually far too many.' }
          ],
          code: ['repeat n - 1 times:', '  for each road a -> b with length w:', '    if dist[a] + w < dist[b]: dist[b] = dist[a] + w'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'One distance for each node, very large at first.',
          choices: [
            { text: '`dist`, with $0$ for the start', why: 'A very large number stands for "no way known".', right: true },
            { text: 'A list of settled nodes', why: 'Nothing is settled before the end.' },
            { text: 'The distance for each round', why: 'One array is enough. Being further than expected does no harm.' }
          ],
          code: ['procedure shortest(n, roads, start):', '  dist = array of size n filled with 100000000', '  dist[start] = 0', '  for round from 1 to n - 1:', '    for each e in roads:', '      if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:', '        dist[e[1]] = dist[e[0]] + e[2]'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'After $n - 1$ rounds a road can still improve something. What does that mean?',
          answer: 'There is a negative circle that can be reached.',
          choices: [
            { text: 'A way with $n$ or more roads is shorter', why: 'It visits a node twice, so it holds a circle with a negative sum.', right: true },
            { text: 'One more round is needed', why: 'Without such a circle, $n - 1$ rounds are always enough.' },
            { text: 'The road is negative', why: 'Negative roads alone are harmless.' }
          ],
          code: ['procedure shortest(n, roads, start):', '  dist = array of size n filled with 100000000', '  dist[start] = 0', '  for round from 1 to n - 1:', '    for each e in roads:', '      if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:', '        dist[e[1]] = dist[e[0]] + e[2]', '  for each e in roads:', '    if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:', '      return [-1]', '  return dist'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why do you ask whether `dist[a]` is still very large?',
          answer: 'The start of the road cannot be reached yet, so the road is of no use.',
          choices: [
            { text: 'Because $10^8$ stands for "no way" and is not a length', why: 'With a negative road, $10^8 - 4$ would look like an improvement.', right: true },
            { text: 'To save time', why: 'The answer would be wrong without it.' },
            { text: 'Because the sum could be zero', why: 'Zero is a normal distance.' }
          ],
          code: ['procedure shortest(n, roads, start):', '  dist = array of size n filled with 100000000', '  dist[start] = 0', '  for round from 1 to n - 1:', '    for each e in roads:', '      if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:', '        dist[e[1]] = dist[e[0]] + e[2]', '  for each e in roads:', '    if dist[e[0]] < 100000000 and dist[e[0]] + e[2] < dist[e[1]]:', '      return [-1]', '  return dist'],
          added: [5, 8]
        }
      ],
      generateSteps({ n, roads, start }) {
        const FAR = 100000000;
        const dist = Array(n).fill(FAR);
        dist[start] = 0;
        const steps = [];
        let asks = 0;
        let round = 0;
        const show = (d) => (d === FAR ? '∞' : d);
        const push = (hot, now, o) => steps.push({ items: [], graph: drawRoads(n, roads, dist.map(show), { directed: true, active: hot, now }), trays: [], vars: { round }, ...o });
        push([start], [], { say: `The start is node ${start} with distance 0. ∞ means that no way is known yet.`, pseudoLine: [1, 2], cppLine: [4, 5, 6] });
        let quiet = false;
        for (round = 1; round < n && !quiet; round++) {
          quiet = true;
          push([], [], { say: `Round ${round}: go over all roads.`, pseudoLine: 3, cppLine: 7 });
          roads.forEach(([a, b, w], id) => {
            const sum = dist[a] + w;
            const better = dist[a] < FAR && sum < dist[b];
            if (asks < 3 && dist[a] < FAR && (dist[b] < FAR || asks < 1)) {
              asks++;
              push([a, b], [id], { say: `The road from ${a} to ${b} has length ${w}.`, pseudoLine: 4, cppLine: 8, ask: ask(`dist[${a}] = ${dist[a]}, the road has length ${w}, dist[${b}] = ${show(dist[b])}. What is dist[${b}] afterwards?`, [better ? sum : show(dist[b]), better ? `${dist[a]} + (${w}) = ${sum} is shorter.` : `${dist[a]} + (${w}) = ${sum} is not shorter.`, true], [better ? show(dist[b]) : sum, 'Keep the shorter one.'], [w, 'The way to the start of the road counts too.'], [sum + 1, `Add the length to dist[${a}].`], [sum + 2, `Add the length to dist[${a}].`]) });
            }
            if (!better) return;
            dist[b] = sum;
            quiet = false;
            push([a, b], [id], { say: `Over ${a}: ${sum - w} + (${w}) = ${sum}. That improves node ${b}.`, pseudoLine: [5, 6], cppLine: [9, 10] });
          });
          if (quiet) push([], [], { say: 'A whole round without an improvement. Further rounds would change nothing either, so they are not shown.', pseudoLine: 3, cppLine: 7 });
        }
        round = Math.min(round, n);
        const id = roads.findIndex(([a, b, w]) => dist[a] < FAR && dist[a] + w < dist[b]);
        push([], [], { say: 'Go over all roads once more, only to check.', pseudoLine: 7, cppLine: 14 });
        if (id >= 0) {
          const [a, b] = roads[id];
          push([a, b], [id], { say: `The road from ${a} to ${b} still improves something. There is a negative circle.`, pseudoLine: [8, 9], cppLine: [15, 16], result: [-1] });
          return steps;
        }
        push([], [], { say: `Nothing improves. The distances are ${dist.map(show).join(', ')}.`, pseudoLine: 10, cppLine: 19, result: dist });
        return steps;
      }
    }
  ],
  slips: [
    'Using roads whose start has not been reached.',
    'Running only one round. That is enough only if the roads stand in a lucky order.',
    'Forgetting the last check. The numbers then look like distances although no shortest way exists.'
  ],
  quiz: [
    {
      q: 'Why is there no shortest way when a negative circle can be reached?',
      choices: [
        { text: 'Each trip round the circle makes the way shorter', why: 'So there is always a still shorter one.', right: true },
        { text: 'The circle has too many roads', why: 'The number of roads does not matter, only the sum.' },
        { text: 'The start lies in the circle', why: 'It is enough that the circle can be reached.' }
      ]
    },
    {
      q: 'A whole round changes nothing. What may you do?',
      choices: [
        { text: 'Stop at once', why: 'The next round would see the same numbers and also change nothing.', right: true },
        { text: 'Go on, later rounds may still change something', why: 'They work with exactly the same distances.' },
        { text: 'Conclude that there is a negative circle', why: 'It is the opposite: with such a circle there is always a change.' }
      ]
    },
    {
      q: 'Which method is faster when all lengths are $0$ or more?',
      choices: [
        { text: 'The one with a heap that settles the nearest node first', why: 'It uses each road only once from each side.', right: true },
        { text: 'This one', why: 'It goes over all roads up to $n - 1$ times.' },
        { text: 'Both need the same time', why: '$n \\cdot m$ is much more than $m \\log n$ for large graphs.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'Up to $n$ rounds over all $m$ roads.',
    space: '$O(n)$',
    spaceExplain: 'One distance for each node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bellman-ford-algorithm',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/bellman-ford-algorithm'
  }
};
