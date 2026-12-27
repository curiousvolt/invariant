// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
export default {
  slug: 'find-the-mst-weight',
  topic: 'graphs',
  title: 'Find the MST weight',
  summary: 'There are $n$ towns, and `edges` lists possible cables as [a, b, cost]. Pick cables so that all towns are connected and the total cost is as small as possible. Return that cost. All towns can be connected.',
  defaultInput: { n: 5, edges: [[0, 1, 2], [0, 3, 6], [1, 2, 3], [1, 3, 8], [1, 4, 5], [2, 4, 7]] },
  extraInputs: [{ n: 1, edges: [] }, { n: 2, edges: [[0, 1, 9], [0, 1, 4]] }, { n: 3, edges: [[0, 1, 5], [1, 2, 10], [2, 0, 15]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    const cost = () => 1 + Math.floor(Math.random() * 12);
    const edges = [];
    for (let v = 1; v < n; v++) edges.push([Math.floor(Math.random() * v), v, cost()]);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (edges.length < n + 2 && Math.random() < 0.3 && !edges.some((e) => e[0] === a && e[1] === b)) edges.push([a, b, cost()]);
    return { n, edges };
  },
  expected({ n, edges }) {
    // Prim: grow one connected part, always by the cheapest edge that leaves it
    const inside = new Set([0]);
    let total = 0;
    while (inside.size < n) {
      const out = edges.filter(([a, b]) => inside.has(a) !== inside.has(b)).sort((x, y) => x[2] - y[2])[0];
      total += out[2];
      inside.add(out[0]).add(out[1]);
    }
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](int n, const vector<vector<int>>& edges) {',
    '    vector<int> in(n, 0);',
    '    in[0] = 1;',
    '    int total = 0;',
    '    for (int k = 1; k < n; ++k) {',
    '      int best = -1;',
    '      for (int i = 0; i < (int)edges.size(); ++i) if (in[edges[i][0]] != in[edges[i][1]] && (best < 0 || edges[i][2] < edges[best][2])) best = i;',
    '      total += edges[best][2];',
    '      in[edges[best][0]] = in[edges[best][1]] = 1;',
    '    }',
    '    return total;',
    '  };',
    '  if (cheapestNetwork(3, {{0, 1, 5}, {1, 2, 10}, {2, 0, 15}}) != 15) return 1;',
    '  if (cheapestNetwork(1, {}) != 0) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 9;',
    '    vector<vector<int>> edges;',
    '    for (int v = 1; v < n; ++v) edges.push_back({rand() % v, v, 1 + rand() % 20});',
    '    for (int k = rand() % 10; k > 0 && n > 1; --k) { int a = rand() % n, b = rand() % n; if (a != b) edges.push_back({a, b, 1 + rand() % 20}); }',
    '    for (int i = (int)edges.size() - 1; i > 0; --i) swap(edges[i], edges[rand() % (i + 1)]);',
    '    if (cheapestNetwork(n, edges) != ref(n, edges)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'MST stands for minimum spanning tree: the cheapest set of edges that still connects everything. Being greedy is exactly right here.',
    uses: [
      { title: 'Laying cables', detail: 'Connect all houses of a village to the power grid with as little cable as possible.' },
      { title: 'Finding clusters', detail: 'Build the tree on points and drop its longest edges. The pieces that remain are natural groups.' }
    ]
  },
  story: {
    title: 'Why the cheapest edge can never be a mistake',
    text: 'Suppose the best network leaves out the cheapest edge of all. Add it. Now there is a loop, because everything was connected already. Remove any other edge of that loop. Everything is still connected, and the cost has not gone up. So there is a best network with the cheapest edge in it. The same argument works for every edge the code accepts.'
  },
  guessFirst: {
    question: 'A network connects $n$ towns at the smallest cost, and every cable costs something. How many cables does it have?',
    choices: ['Exactly $n - 1$', '$n$', 'It depends on the costs'],
    correctIndex: 0,
    explanation: 'Fewer cannot connect all towns. With more there is a loop, and one cable of the loop could be saved.'
  },
  onlyOneNote: 'There is a second well-known way, called Prim\'s algorithm: grow one connected part and always add the cheapest cable that leaves it. It gives the same cost. The way shown here, Kruskal\'s algorithm, needs only sorting and a disjoint set.',
  approaches: [
    {
      id: 'kruskal',
      name: 'Cheapest first, skip loops',
      wasteful: null,
      idea: 'Sort the cables by cost. Take each one that joins two groups which are not yet connected, and skip those that would close a loop. A disjoint set tells you which case it is.',
      hasCallStack: false,
      pseudo: [
        'procedure leader(parent, x):',
        '  while parent[x] != x:',
        '    parent[x] = parent[parent[x]]',
        '    x = parent[x]',
        '  return x',
        'procedure cheapestNetwork(n, edges):',
        '  byCost = empty list',
        '  for each e in edges:',
        '    append [e[2], e[0], e[1]] to byCost',
        '  sort byCost',
        '  parent = empty list',
        '  for i from 0 to n - 1:',
        '    append i to parent',
        '  total = 0',
        '  for each e in byCost:',
        '    a = leader(parent, e[1])',
        '    b = leader(parent, e[2])',
        '    if a != b:',
        '      parent[b] = a',
        '      total = total + e[0]',
        '  return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int leader(vector<int>& parent, int x) {',
        '    while (parent[x] != x) {',
        '        parent[x] = parent[parent[x]];',
        '        x = parent[x];',
        '    }',
        '    return x;',
        '}',
        '',
        'int cheapestNetwork(int n, vector<vector<int>> edges) {',
        '    vector<vector<int>> byCost;',
        '    for (auto& e : edges) {',
        '        byCost.push_back({e[2], e[0], e[1]});',
        '    }',
        '    sort(byCost.begin(), byCost.end());',
        '    vector<int> parent;',
        '    for (int i = 0; i < n; ++i) {',
        '        parent.push_back(i);',
        '    }',
        '    int total = 0;',
        '    for (auto& e : byCost) {',
        '        int a = leader(parent, e[1]);',
        '        int b = leader(parent, e[2]);',
        '        if (a != b) {',
        '            parent[b] = a;',
        '            total += e[0];',
        '        }',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You may pick from a price list of cables until all towns are connected. Which cable do you look at first?',
          answer: 'The cheapest. Then the next cheapest, and so on.',
          choices: [
            { text: 'The cheapest one', why: 'Some best network always contains it.', right: true },
            { text: 'The dearest one, to get it over with', why: 'You may never need it.' },
            { text: 'One at the town with the most cables', why: 'A busy town need not have cheap cables.' }
          ],
          code: ['go through the cables from cheap to dear and take each one that helps'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you ask about each cable, from cheap to dear?',
          answer: 'Whether its two ends are already connected by the cables taken so far.',
          choices: [
            { text: 'Are its two ends connected already?', why: 'If they are, the cable would only close a loop.', right: true },
            { text: 'Is it cheaper than the one before?', why: 'It never is, since the list is sorted.' },
            { text: 'Have both its towns been touched before?', why: 'Both can have cables and still lie in different parts.' }
          ],
          code: ['sort the cables by cost', 'for each cable, cheapest first:', '  if its ends are not connected yet: take it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A cable of cost $3$ joins two separate parts. What do you do?',
          answer: 'Add $3$ to the total and join the two groups.',
          choices: [
            { text: 'Add its cost and join the groups', why: 'From now on every town of both parts is connected.', right: true },
            { text: 'Add its cost only', why: 'The next cable between the same parts would be taken as well.' },
            { text: 'Keep it for later, a cheaper one may come', why: 'All cheaper ones have been looked at.' }
          ],
          code: ['sort the cables by cost', 'total = 0', 'for each cable, cheapest first:', '  a = leader of one end', '  b = leader of the other end', '  if a and b differ: join them, total = total + cost'],
          added: [1, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Lists are sorted by their first number. How do you write "from $0$ to $3$ for cost $6$"?',
          answer: 'As `[6, 0, 3]`, with the cost in front.',
          choices: [
            { text: '`[6, 0, 3]`', why: 'The cost decides the order, and the two ends travel along.', right: true },
            { text: '`[0, 3, 6]`', why: 'That would sort by the first town.' },
            { text: 'Only `6`', why: 'After sorting you could not tell which towns it joins.' }
          ],
          code: ['byCost = [cost, a, b] for each cable', 'sort byCost', 'parent = [0, 1, ..., n - 1]', 'total = 0', 'for each e in byCost:', '  a = leader(parent, e[1])', '  b = leader(parent, e[2])', '  if a and b differ: join them, total = total + e[0]'],
          added: [0, 1, 2, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The next cable costs $7$, and its ends already have the same leader. Do you take it?',
          answer: 'You skip it. It closes a loop and costs $7$ for nothing.',
          choices: [
            { text: 'Skip it', why: 'Both ends are connected by cheaper cables already.', right: true },
            { text: 'Take it and drop a dearer one', why: 'All cables taken so far cost at most as much.' },
            { text: 'Take it, more connections are better', why: 'The task asks for the smallest cost.' }
          ],
          code: ['byCost = [cost, a, b] for each cable', 'sort byCost', 'parent = [0, 1, ..., n - 1]', 'total = 0', 'for each e in byCost:', '  a = leader(parent, e[1])', '  b = leader(parent, e[2])', '  if a != b:', '    parent[b] = a', '    total = total + e[0]'],
          added: [7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After $n - 1$ cables have been taken, others are left in the list. Is it wrong to go on through them?',
          answer: 'It is harmless. Everything is connected, so each of them is skipped. Stopping early only saves time.',
          choices: [
            { text: 'It is harmless, they are all skipped', why: 'All towns have the same leader by then.', right: true },
            { text: 'It is wrong, the total would grow', why: 'Only cables between different groups are added.' },
            { text: 'It is needed to find cheaper ones', why: 'Later cables are never cheaper.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    parent[x] = parent[parent[x]]', '    x = parent[x]', '  return x', 'procedure cheapestNetwork(n, edges):', '  byCost = empty list', '  for each e in edges:', '    append [e[2], e[0], e[1]] to byCost', '  sort byCost', '  parent = empty list', '  for i from 0 to n - 1:', '    append i to parent', '  total = 0', '  for each e in byCost:', '    a = leader(parent, e[1])', '    b = leader(parent, e[2])', '    if a != b:', '      parent[b] = a', '      total = total + e[0]', '  return total'],
          added: [6, 7, 8, 9, 20]
        }
      ],
      generateSteps({ n, edges }) {
        const list = edges.map(([a, b, w], id) => ({ id, a, b, w })).sort((x, y) => x.w - y.w || x.a - y.a || x.b - y.b);
        const parent = Array.from({ length: n }, (_, i) => i);
        const lead = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
        const state = {};
        const steps = [];
        let total = 0;
        let asks = 0;
        const push = (o, active = [], now = -1) => steps.push({
          items: [],
          graph: {
            layout: 'free',
            directed: false,
            nodes: parent.map((_, i) => ({ id: `v${i}`, val: i, ...spot(i, n) })),
            edges: edges.map(([a, b, w], id) => ({ from: `v${a}`, to: `v${b}`, label: w, tone: id === now ? 'clay' : state[id] || '' })),
            active: active.map((i) => `v${i}`)
          },
          trays: [{ label: 'cables by cost', items: list.map((e) => ({ id: `e${e.id}`, val: `${e.w}: ${e.a}-${e.b}` })), active: now < 0 ? [] : [list.findIndex((e) => e.id === now)] }],
          ...o
        });
        push({ say: 'Sort the cables by cost. Each town is a group of its own.', vars: { total }, pseudoLine: [8, 9, 11, 12, 13], cppLine: [15, 17, 19, 20, 22] });
        for (const e of list) {
          const [a, b] = [lead(e.a), lead(e.b)];
          const take = a !== b;
          if (asks < 4 && (asks < 1 || !take)) {
            asks++;
            push({
              say: `The next cable costs ${e.w} and joins ${e.a} and ${e.b}.`,
              ask: { q: `This cable joins ${e.a} and ${e.b} for ${e.w}. Look at the cables taken so far. Do you take it?`, choices: [
                { text: 'Take it', why: take ? `${e.a} and ${e.b} are not connected yet, and no cheaper cable is left.` : `${e.a} and ${e.b} are connected already.`, right: take },
                { text: 'Skip it', why: take ? 'Another cable that costs at least as much would be needed later.' : 'It would close a loop.', right: !take },
                { text: 'Take it and remove a dearer one', why: 'Every cable taken so far costs no more than this one.' }
              ] },
              vars: { total, cost: e.w }, pseudoLine: [15, 16], cppLine: [24, 25]
            }, [e.a, e.b], e.id);
          }
          if (take) { parent[b] = a; total += e.w; state[e.id] = 'sage'; } else state[e.id] = 'faded';
          push({ say: take ? `Take ${e.a}-${e.b} for ${e.w}. The total is ${total}.` : `${e.a} and ${e.b} are connected already. Skip this cable.`, vars: { total, cost: e.w }, pseudoLine: take ? [17, 18, 19] : 17, cppLine: take ? [26, 27, 28] : 26 }, [e.a, e.b]);
        }
        push({ say: `All towns are connected for ${total}.`, vars: { total }, pseudoLine: 20, cppLine: 31, result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Sorting by the first town, because the cost is not in front.',
    'Taking the $n - 1$ cheapest cables without looking for loops.',
    'Thinking that this gives shortest ways between towns. It gives the cheapest whole network.'
  ],
  quiz: [
    {
      q: 'A triangle has edges of cost $1$, $2$ and $3$. What does the cheapest network cost?',
      choices: [
        { text: '$3$', why: '1 + 2. The third edge would close the loop.', right: true },
        { text: '$6$', why: 'Two edges are enough for three towns.' },
        { text: '$1$', why: 'One edge leaves a town out.' }
      ]
    },
    {
      q: 'Every cost goes up by $5$. What happens to the cheapest network?',
      choices: [
        { text: 'The same cables, and $5(n - 1)$ more in total', why: 'The order stays the same, and every network of this kind has $n - 1$ cables.', right: true },
        { text: 'Other cables are chosen', why: 'The order from cheap to dear has not changed.' },
        { text: 'The same cables, and $5$ more in total', why: 'Each of the $n - 1$ cables costs 5 more.' }
      ]
    },
    {
      q: 'You want the dearest network without loops that connects everything. What do you change?',
      choices: [
        { text: 'Go through the cables from dear to cheap', why: 'The same argument works with the order turned round.', right: true },
        { text: 'Take only cables that close a loop', why: 'Those never connect anything new.' },
        { text: 'It cannot be found this way', why: 'It can: put a minus sign in front of every cost and nothing else changes.' }
      ]
    }
  ],
  cost: {
    time: '$O(m \\log m)$',
    timeExplain: 'Sorting the $m$ cables takes the most time.',
    space: '$O(n + m)$',
    spaceExplain: 'The sorted list, and one pointer for each of the $n$ towns.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-mst-weight',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/find-the-mst-weight'
  }
};
