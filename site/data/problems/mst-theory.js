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
  slug: 'mst-theory',
  topic: 'graphs',
  title: 'Minimum Spanning Tree: Theory',
  summary: 'A graph hangs together, and each road has a cost. A spanning tree is a choice of roads that still joins all $n$ places but holds no circle. Find the smallest possible total cost of such a choice.',
  defaultInput: { n: 5, roads: [[0, 1, 2], [0, 3, 6], [1, 2, 3], [1, 3, 8], [1, 4, 5], [2, 4, 7]] },
  extraInputs: [{ n: 1, roads: [] }, { n: 2, roads: [[0, 1, 4]] }, { n: 4, roads: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1]] }],
  makeInput() {
    const n = 5;
    const roads = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (b === a + 1 || Math.random() < 0.45) roads.push([a, b, 1 + Math.floor(Math.random() * 12)]);
    return { n, roads };
  },
  expected({ n, roads }) {
    let best = Infinity;
    for (let m = 0; m < 1 << roads.length; m++) {
      const pick = roads.filter((_, i) => (m >> i) & 1);
      if (pick.length !== n - 1) continue;
      const mark = Array.from({ length: n }, (_, i) => i);
      for (const [a, b] of pick) {
        const [x, y] = [mark[a], mark[b]];
        mark.forEach((v, i) => v === y && (mark[i] = x));
      }
      if (new Set(mark).size === 1) best = Math.min(best, pick.reduce((s, r) => s + r[2], 0));
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <numeric>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 6;',
    '    vector<vector<int>> e;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (b == a + 1 || rand() % 2) e.push_back({a, b, 1 + rand() % 12});',
    '    int m = e.size(), want = 1000000;',
    '    for (int s = 0; s < (1 << m); ++s) {',
    '      if (__builtin_popcount(s) != n - 1) continue;',
    '      vector<int> p(n);',
    '      iota(p.begin(), p.end(), 0);',
    '      int cost = 0, parts = n;',
    '      for (int i = 0; i < m; ++i) if ((s >> i) & 1) {',
    '        int x = p[e[i][0]], y = p[e[i][1]];',
    '        if (x != y) { --parts; for (int& v : p) if (v == y) v = x; }',
    '        cost += e[i][2];',
    '      }',
    '      if (parts == 1) want = min(want, cost);',
    '    }',
    '    if (cheapestTree(n, e) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Every village needs a way to every other one, and roads cost money. Which roads would you give up?',
    uses: [
      { title: 'Cables, pipes and roads', detail: 'Join all houses with as little cable as possible.' },
      { title: 'Finding groups', detail: 'Take away the longest roads of such a tree, and the places fall into natural groups.' }
    ]
  },
  story: {
    title: 'A circle always holds one road too many',
    text: 'If some roads form a circle, you can take one of them away and everybody can still reach everybody, just the other way round. So a network that is as cheap as possible holds no circle. And of each circle you give up the dearest road. When no circle is left, exactly $n - 1$ roads remain: this is the minimum spanning tree.'
  },
  guessFirst: {
    question: '$6$ places are joined without any circle, and each can reach each. How many roads are there?',
    choices: ['$6$', '$5$', 'That depends on the places'],
    correctIndex: 1,
    explanation: 'The first road joins two places, and each further road joins one more: $n - 1$ roads.'
  },
  onlyOneNote: 'Two faster methods, by Prim and by Kruskal, have their own lessons. This one is not the fastest, but it shows best why the tree is the cheapest one.',
  approaches: [
    {
      id: 'drop-the-dearest',
      name: 'Drop the dearest road of each circle',
      wasteful: null,
      idea: 'Look at the roads from dear to cheap. If all places stay joined without a road, it lies on a circle and is not needed: drop it.',
      hasCallStack: false,
      pseudo: [
        'procedure joined(n, roads, skip):',
        '  seen = {0}',
        '  line = [0]',
        '  while line is not empty:',
        '    u = first of line, taken out',
        '    for each road in roads except skip that touches u:',
        '      if its other end is not in seen:',
        '        add it to seen and to line',
        '  return seen holds n places',
        'procedure cheapestTree(n, roads):',
        '  sort roads by cost, dearest first',
        '  for each road in roads, in this order:',
        '    if joined(n, roads, road):',
        '      take road out of roads',
        '  return sum of the costs of all roads left'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'bool joined(int n, const vector<vector<int>>& roads, int skip) {',
        '    vector<bool> seen(n, false);',
        '    seen[0] = true;',
        '    vector<int> line = {0};',
        '    for (int head = 0; head < (int)line.size(); head++) {',
        '        int u = line[head];',
        '        for (int i = 0; i < (int)roads.size(); i++) {',
        '            if (i == skip) {',
        '                continue;',
        '            }',
        '            int v = -1;',
        '            if (roads[i][0] == u) {',
        '                v = roads[i][1];',
        '            } else if (roads[i][1] == u) {',
        '                v = roads[i][0];',
        '            }',
        '            if (v != -1 && !seen[v]) {',
        '                seen[v] = true;',
        '                line.push_back(v);',
        '            }',
        '        }',
        '    }',
        '    return (int)line.size() == n;',
        '}',
        '',
        'int cheapestTree(int n, vector<vector<int>> roads) {',
        '    sort(roads.begin(), roads.end(), [](const vector<int>& a, const vector<int>& b) { return a[2] > b[2]; });',
        '    int i = 0;',
        '    while (i < (int)roads.size()) {',
        '        if (joined(n, roads, i)) {',
        '            roads.erase(roads.begin() + i);',
        '        } else {',
        '            i++;',
        '        }',
        '    }',
        '    int total = 0;',
        '    for (const vector<int>& r : roads) {',
        '        total += r[2];',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When is a road not needed?',
          answer: 'When all places can still reach each other without it.',
          choices: [
            { text: 'When it lies on a circle', why: 'The rest of the circle is another way between its ends.', right: true },
            { text: 'When it is dear', why: 'A dear road may be the only one to some place.' },
            { text: 'When it is not the shortest at its ends', why: 'It can still be needed to join two groups.' }
          ],
          code: ['a road on a circle is not needed: the rest of the circle joins its ends'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which roads do you look at first?',
          answer: 'The dearest ones.',
          choices: [
            { text: 'From dear to cheap', why: 'So of each circle the dearest road goes.', right: true },
            { text: 'From cheap to dear', why: 'You would drop cheap roads and have to keep dear ones.' },
            { text: 'In any order', why: 'The result would be a tree, but not the cheapest one.' }
          ],
          code: ['sort the roads, dearest first', 'for each road: drop it if it is not needed'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you test whether a road is needed?',
          answer: 'Walk through the graph without it and see whether all places are reached.',
          choices: [
            { text: 'Leave it out and count the places you can reach', why: 'If all $n$ are reached, the road is not needed.', right: true },
            { text: 'Compare its cost with the average', why: 'Costs say nothing about being joined.' },
            { text: 'Count the roads at its two ends', why: 'Several roads there do not mean that a circle exists.' }
          ],
          code: ['for each road, dearest first:', '  leave it out and walk from place 0', '  all n places reached: drop it for good'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the walk have to remember?',
          answer: 'Which places have been reached.',
          choices: [
            { text: 'The places seen, and those still to be visited', why: 'At the end you only compare their number with $n$.', right: true },
            { text: 'The length of each way', why: 'It matters only whether there is a way.' },
            { text: 'The dropped roads', why: 'They are already out of the list.' }
          ],
          code: ['procedure joined(n, roads, skip):', '  seen = {0}', '  line = [0]', '  while line is not empty:', '    u = first of line, taken out', '    for each road in roads except skip that touches u:', '      if its other end is not in seen:', '        add it to seen and to line', '  return seen holds n places', 'for each road, dearest first: drop it if all are still joined without it'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'All places are still joined without the road. What do you do?',
          answer: 'Drop it for good.',
          choices: [
            { text: 'Take it out, and leave it out for all later tests', why: 'Otherwise two roads of the same circle might both seem not needed.', right: true },
            { text: 'Note it, but keep it in the tests', why: 'Then you could drop a whole circle at once.' },
            { text: 'Keep it, since it does no harm', why: 'It costs money.' }
          ],
          code: ['procedure joined(n, roads, skip):', '  seen = {0}', '  line = [0]', '  while line is not empty:', '    u = first of line, taken out', '    for each road in roads except skip that touches u:', '      if its other end is not in seen:', '        add it to seen and to line', '  return seen holds n places', 'procedure cheapestTree(n, roads):', '  sort roads by cost, dearest first', '  for each road in roads, in this order:', '    if joined(n, roads, road):', '      take road out of roads', '  return sum of the costs of all roads left'],
          added: [9, 10, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How many roads are left at the end?',
          answer: 'Always $n - 1$.',
          choices: [
            { text: '$n - 1$', why: 'All places are joined, and there is no circle.', right: true },
            { text: 'As many as there were circles', why: 'The circles are gone.' },
            { text: 'It depends on the costs', why: 'The costs decide which roads stay, not how many.' }
          ],
          code: ['procedure joined(n, roads, skip):', '  seen = {0}', '  line = [0]', '  while line is not empty:', '    u = first of line, taken out', '    for each road in roads except skip that touches u:', '      if its other end is not in seen:', '        add it to seen and to line', '  return seen holds n places', 'procedure cheapestTree(n, roads):', '  sort roads by cost, dearest first', '  for each road in roads, in this order:', '    if joined(n, roads, road):', '      take road out of roads', '  return sum of the costs of all roads left'],
          added: [14]
        }
      ],
      generateSteps({ n, roads: given }) {
        const roads = given;
        const order = roads.map((_, i) => i).sort((a, b) => roads[b][2] - roads[a][2] || a - b);
        const gone = [];
        const kept = [];
        const steps = [];
        let asks = 0;
        const total = () => roads.reduce((s, r, i) => s + (gone.includes(i) ? 0 : r[2]), 0);
        const reach = (skip) => {
          const seen = new Set([0]);
          for (const u of seen) roads.forEach(([a, b], i) => {
            if (i === skip || gone.includes(i)) return;
            if (a === u) seen.add(b);
            if (b === u) seen.add(a);
          });
          return seen;
        };
        const push = (now, o, hot = []) => {
          const left = roads.map((_, i) => i).filter((i) => !gone.includes(i));
          const list = left.map((i) => roads[i]);
          steps.push({ items: [], graph: drawRoads(n, list, Array(n).fill(' '), { active: hot, now: now === null ? [] : [left.indexOf(now)], used: kept.map((i) => left.indexOf(i)) }), vars: { roads: left.length, cost: total() }, ...o });
        };
        push(null, { say: `${n} places and ${roads.length} roads. Look at them from dear to cheap.`, pseudoLine: 10, cppLine: 30 });
        for (const i of order) {
          const [a, b, w] = roads[i];
          const seen = reach(i);
          const free = seen.size === n;
          const o = { say: `The road from ${a} to ${b} costs ${w}. Try to do without it.`, pseudoLine: 11, cppLine: [31, 32, 35, 36] };
          if (asks < 3 && i !== order.at(-1)) {
            asks++;
            o.ask = ask(`Leave out the road from ${a} to ${b}. Do all places still hang together?`, ['They do, so drop it', free ? 'It lies on a circle, and the rest of the circle joins its ends.' : `There is no other way from ${a} to ${b}.`, free], ['They do not, so keep it', free ? `There is another way from ${a} to ${b}.` : `Without it, ${a} and ${b} are cut off from each other.`, !free], ['It is dear, so drop it in any case', 'Everybody must still be able to reach everybody.']);
          }
          push(i, o, [a, b]);
          if (free) {
            gone.push(i);
            push(null, { say: `All ${n} places can still be reached. Drop the road and save ${w}.`, pseudoLine: [12, 13], cppLine: [33, 34] });
          } else {
            kept.push(i);
            push(null, { say: `From place 0 only ${seen.size} of ${n} places could be reached. The road stays.`, pseudoLine: [1, 2, 3, 4, 5, 6, 7, 8], cppLine: [5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 26] }, [...seen]);
          }
        }
        push(null, { say: `${n - 1} ${n === 2 ? 'road is' : 'roads are'} left, and no circle. The cost is ${total()}.`, pseudoLine: 14, cppLine: [39, 40, 41, 43], result: total() });
        return steps;
      }
    }
  ],
  slips: [
    'Mixing this up with shortest ways. In the cheapest tree, the way between two places can be long.',
    'Dropping the dearest roads without testing whether they are needed.',
    'Stopping while a circle is left.'
  ],
  quiz: [
    {
      q: 'Is the cheapest road of the graph always in some cheapest tree?',
      choices: [
        { text: 'It is', why: 'If it were missing, you could add it and drop another road of the circle, which costs at least as much.', right: true },
        { text: 'It is not', why: 'Adding it can never make things worse.' },
        { text: 'Only if it touches place $0$', why: 'Every place is treated alike.' }
      ]
    },
    {
      q: 'All roads have different costs. How many cheapest trees are there?',
      choices: [
        { text: 'Exactly one', why: 'In each circle the dearest road is clear, so there is no choice.', right: true },
        { text: 'One for each place', why: 'The start of the walk does not matter.' },
        { text: 'It depends on the number of circles', why: 'Each circle loses its one dearest road.' }
      ]
    },
    {
      q: 'You add $5$ to the cost of every road. Does the cheapest tree change?',
      choices: [
        { text: 'It stays the same', why: 'Every tree has $n - 1$ roads, so all get dearer by the same amount.', right: true },
        { text: 'It can change', why: 'That is so for shortest ways, where ways differ in their number of roads.' },
        { text: 'It always changes', why: 'The order of the roads stays the same.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\log m + m \\cdot n \\cdot m)$',
    timeExplain: 'Sorting, then a walk for each of the $m$ roads. This simple walk looks at all roads for each of the $n$ places.',
    space: '$O(n + m)$',
    spaceExplain: 'The places seen and the list of roads.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/mst-theory',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/disjoint-set-union'
  }
};
