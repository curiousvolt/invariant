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
  slug: 'topological-sort-or-kahns-algorithm',
  topic: 'graphs',
  title: "Topological sort or Kahn's algorithm",
  summary: 'An arrow from $u$ to $v$ means that $u$ must come before $v$. `adj[u]` lists the nodes that $u$ points to, and there are no cycles. Return all nodes in an order that respects every arrow. Nodes that become ready are taken in the order in which they became ready, smaller numbers first at the start.',
  defaultInput: { adj: [[], [], [3], [1], [0, 1], [0, 2]] },
  extraInputs: [{ adj: [[]] }, { adj: [[], [], []] }, { adj: [[1], [2], []] }, { adj: [[], [0], [1]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const name = Array.from({ length: n }, (_, i) => i).sort(() => Math.random() - 0.5);
    const adj = Array.from({ length: n }, () => []);
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (Math.random() < 0.3) adj[name[a]].push(name[b]);
    return { adj };
  },
  expected({ adj }) {
    // look up the unfinished predecessors afresh each time, with no counters
    const taken = [];
    const free = (v) => adj.every((row, u) => !row.includes(v) || taken.includes(u));
    const line = adj.map((_, v) => v).filter(free);
    while (taken.length < line.length) {
      const u = line[taken.length];
      taken.push(u);
      adj[u].filter(free).forEach((v) => line.push(v));
    }
    return taken;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto good = [](const vector<vector<int>>& g, const vector<int>& order) {',
    '    int n = g.size();',
    '    if ((int)order.size() != n) return false;',
    '    vector<int> at(n, -1);',
    '    for (int i = 0; i < n; ++i) { if (order[i] < 0 || order[i] >= n || at[order[i]] >= 0) return false; at[order[i]] = i; }',
    '    for (int u = 0; u < n; ++u) for (int v : g[u]) if (at[u] > at[v]) return false;',
    '    return true;',
    '  };',
    '  if (topoOrder({{}, {}, {3}, {1}, {0, 1}, {0, 2}}) != vector<int>{4, 5, 0, 2, 3, 1}) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<int> name(n);',
    '    for (int i = 0; i < n; ++i) name[i] = i;',
    '    for (int i = n - 1; i > 0; --i) { int j = rand() % (i + 1), x = name[i]; name[i] = name[j]; name[j] = x; }',
    '    vector<vector<int>> g(n);',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 4 == 0) g[name[a]].push_back(name[b]);',
    '    if (!good(g, topoOrder(g))) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Whenever some things must be done before others, this finds a possible order. The rule is simple: do what waits for nothing.',
    uses: [
      { title: 'Building software', detail: 'A file can be built only after the files it uses. Build tools sort them exactly like this.' },
      { title: 'Spreadsheets', detail: 'When a cell changes, the cells that use it must be worked out in the right order.' }
    ]
  },
  story: {
    title: 'Socks before shoes',
    text: 'You get dressed: socks before shoes, shirt before jacket. What can you put on first? Anything that waits for nothing. Once the socks are on, the shoes wait for one thing less. When their number drops to zero, they are ready as well. That is all: count what each thing waits for, and take whatever has reached zero.'
  },
  guessFirst: {
    question: 'A graph with one-way arrows has no cycle. Can it happen that every node has an arrow pointing to it?',
    choices: ['It can happen in large graphs', 'It never happens', 'It always happens'],
    correctIndex: 1,
    explanation: 'Go backwards along the arrows. Without a cycle you never meet a node twice, so you must stop somewhere. Where you stop, no arrow comes in. That node can go first.'
  },
  onlyOneNote: 'A depth-first walk can do it too: write down each node when it is finished and reverse the list. That gives a valid order as well, but usually a different one. The counting way has a bonus: it notices cycles by itself.',
  approaches: [
    {
      id: 'kahn',
      name: 'Take what waits for nothing',
      wasteful: null,
      idea: 'Count for each node how many arrows point to it. Put all nodes with $0$ into a waiting line. Take one out, and lower the count of every node it points to. Whoever reaches $0$ joins the line. This is Kahn\'s algorithm.',
      hasCallStack: false,
      pseudo: [
        'procedure topoOrder(adj):',
        '  n = length of adj',
        '  waits = array of size n filled with 0',
        '  for u from 0 to n - 1:',
        '    for each v in adj[u]:',
        '      waits[v] = waits[v] + 1',
        '  line = empty list',
        '  for v from 0 to n - 1:',
        '    if waits[v] == 0:',
        '      append v to line',
        '  head = 0',
        '  while head < length of line:',
        '    u = line[head]',
        '    head = head + 1',
        '    for each v in adj[u]:',
        '      waits[v] = waits[v] - 1',
        '      if waits[v] == 0:',
        '        append v to line',
        '  return line'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> topoOrder(vector<vector<int>> adj) {',
        '    int n = static_cast<int>(adj.size());',
        '    vector<int> waits(n, 0);',
        '    for (int u = 0; u < n; ++u) {',
        '        for (int v : adj[u]) {',
        '            waits[v]++;',
        '        }',
        '    }',
        '    vector<int> line;',
        '    for (int v = 0; v < n; ++v) {',
        '        if (waits[v] == 0) {',
        '            line.push_back(v);',
        '        }',
        '    }',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        int u = line[head];',
        '        head++;',
        '        for (int v : adj[u]) {',
        '            waits[v]--;',
        '            if (waits[v] == 0) {',
        '                line.push_back(v);',
        '            }',
        '        }',
        '    }',
        '    return line;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have a list of jobs, and some must wait for others. Which job can you start with?',
          answer: 'With any job that waits for nothing.',
          choices: [
            { text: 'One that waits for nothing', why: 'Nothing can go wrong with it, whenever it is done.', right: true },
            { text: 'The one that most others wait for', why: 'It may be waiting for something itself.' },
            { text: 'The one with the smallest number', why: 'Numbers are only names.' }
          ],
          code: ['again and again: do a job that waits for nothing'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You have finished job $u$. What changes for the jobs it points to?',
          answer: 'Each of them waits for one job less.',
          choices: [
            { text: 'They wait for one job less', why: 'Only $u$ is done. They may have other jobs to wait for.', right: true },
            { text: 'They can start at once', why: 'Only if $u$ was the last job they waited for.' },
            { text: 'Nothing changes', why: 'An arrow from a finished job no longer holds anyone back.' }
          ],
          code: ['line = all nodes that wait for nothing', 'while the line has a waiting node:', '  u = the front of the line', '  each node that u points to waits for one less'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Node $1$ waits for $2$ others. One of them has just been taken. What do you do with node $1$?',
          answer: 'Lower its count to $1$. It does not join the line yet.',
          choices: [
            { text: 'Lower its count to $1$ and let it wait', why: 'It joins when the count reaches $0$.', right: true },
            { text: 'Put it into the line', why: 'It would come before the second node it waits for.' },
            { text: 'Set its count to $0$', why: 'That would forget the other arrow.' }
          ],
          code: ['line = all nodes that wait for nothing', 'while the line has a waiting node:', '  u = the front of the line', '  for each v in adj[u]:', '    waits[v] = waits[v] - 1', '    if v waits for nothing now: append v to line'],
          added: [3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you find out in one pass how many arrows point to each node?',
          answer: 'Go over all lists of neighbours. Each entry $v$ is an arrow to $v$, so add one to `waits[v]`.',
          choices: [
            { text: 'Add one to `waits[v]` for each $v$ in any list', why: 'Every arrow is seen exactly once.', right: true },
            { text: 'Take the length of `adj[v]`', why: 'That is the number of arrows going out of $v$.' },
            { text: 'Search all lists for $v$, for one $v$ after the other', why: 'It works, but reads all lists $n$ times.' }
          ],
          code: ['waits = array of size n filled with 0', 'for u from 0 to n - 1:', '  for each v in adj[u]:', '    waits[v] = waits[v] + 1', 'line = all nodes that wait for nothing', 'head = 0', 'while head < length of line:', '  u = line[head]', '  head = head + 1', '  for each v in adj[u]:', '    waits[v] = waits[v] - 1', '    if v waits for nothing now: append v to line'],
          added: [0, 1, 2, 3, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Can a node join the line twice?',
          answer: 'It cannot. Its count reaches $0$ only once, when its last arrow is used up.',
          choices: [
            { text: 'Only once, when its count reaches $0$', why: 'After that no arrow to it is left that could lower it.', right: true },
            { text: 'Once for each arrow that points to it', why: 'At the earlier arrows the count is still above $0$.' },
            { text: 'Yes, so marks are needed', why: 'The counts already do the work of the marks.' }
          ],
          code: ['waits = array of size n filled with 0', 'for u from 0 to n - 1:', '  for each v in adj[u]:', '    waits[v] = waits[v] + 1', 'line = empty list', 'for v from 0 to n - 1:', '  if waits[v] == 0:', '    append v to line', 'head = 0', 'while head < length of line:', '  u = line[head]', '  head = head + 1', '  for each v in adj[u]:', '    waits[v] = waits[v] - 1', '    if waits[v] == 0:', '      append v to line'],
          added: [4, 5, 6, 7, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What would happen if the graph did have a cycle?',
          answer: 'The nodes on it wait for each other and never reach $0$. The result would be shorter than $n$.',
          choices: [
            { text: 'Nodes on the cycle never join, so the result is too short', why: 'That is how you can find out about a cycle.', right: true },
            { text: 'The loop would never end', why: 'Each node joins at most once, so the line runs out.' },
            { text: 'The nodes on the cycle come last', why: 'They do not come at all.' }
          ],
          code: ['procedure topoOrder(adj):', '  n = length of adj', '  waits = array of size n filled with 0', '  for u from 0 to n - 1:', '    for each v in adj[u]:', '      waits[v] = waits[v] + 1', '  line = empty list', '  for v from 0 to n - 1:', '    if waits[v] == 0:', '      append v to line', '  head = 0', '  while head < length of line:', '    u = line[head]', '    head = head + 1', '    for each v in adj[u]:', '      waits[v] = waits[v] - 1', '      if waits[v] == 0:', '        append v to line', '  return line'],
          added: [0, 1, 18]
        }
      ],
      generateSteps({ adj }) {
        const n = adj.length;
        const waits = Array(n).fill(0);
        adj.forEach((row) => row.forEach((v) => waits[v]++));
        const line = waits.map((w, v) => (w ? -1 : v)).filter((v) => v >= 0);
        const steps = [];
        let head = 0;
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(adj, { tags: waits, active: active.map((i) => `v${i}`), found: found.map((i) => `v${i}`), done: line.slice(0, head).filter((v) => !active.includes(v)).map((i) => `v${i}`) }),
          trays: [{ label: 'waiting line', items: line.slice(head).map((v) => ({ id: `w${v}`, val: v })), active: [] }, { label: 'order', items: line.slice(0, head).map((v) => ({ id: `d${v}`, val: v })), active: [] }],
          ...o
        });
        push({ say: `The small number at each node says how many arrows point to it. Ready at once: ${line.join(', ')}.`, vars: { n, head }, pseudoLine: [5, 8, 9], cppLine: [8, 13, 14] }, [], line);
        while (head < line.length) {
          const u = line[head++];
          const ready = adj[u].filter((v) => waits[v] === 1);
          const more = adj[u].filter((v) => waits[v] > 1);
          if (asks < 3 && adj[u].length && (asks < 1 || more.length)) {
            asks++;
            const t = ready.length ? ready.join(', ') : 'None of them';
            const all = adj[u].join(', ');
            push({
              say: `Take ${u}. It points to ${all}.`,
              ask: { q: `${u} points to ${all}. The numbers at the nodes show how much each one waits for. Which of them join the line now?`, choices: [
                { text: t, why: ready.length ? 'Their count was 1, and it drops to 0.' : 'Their counts drop, but none reaches 0.', right: true },
                { text: ready.length && more.length ? all : ready.length ? 'None of them' : all, why: more.length ? `${more.join(', ')} still wait${more.length === 1 ? 's' : ''} for something else.` : 'Nothing else holds them back.' },
                { text: 'All nodes that have not been taken', why: `Only nodes that ${u} points to can change now.` }
              ] },
              vars: { u, head }, pseudoLine: [12, 13, 14], cppLine: [19, 20, 21]
            }, [u]);
          }
          adj[u].forEach((v) => waits[v]--);
          ready.forEach((v) => line.push(v));
          push({ say: adj[u].length ? `${u} is done. ${adj[u].join(', ')} wait${adj[u].length === 1 ? 's' : ''} for one less.${ready.length ? ` ${ready.join(', ')} ${ready.length === 1 ? 'is' : 'are'} ready.` : ''}` : `${u} is done. It points to nothing.`, vars: { u, head }, pseudoLine: ready.length ? [14, 15, 16, 17] : adj[u].length ? [14, 15, 16] : [12, 13, 14], cppLine: ready.length ? [21, 22, 23, 24] : adj[u].length ? [21, 22, 23] : [19, 20, 21] }, [u], ready);
        }
        push({ say: `The line is used up. A valid order: ${line.join(', ')}.`, vars: { n, head }, pseudoLine: 18, cppLine: 28, result: [...line] });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the arrows that go out and not those that come in.',
    'Letting a node join as soon as one of its arrows is used up.',
    'Expecting a single right answer. There are often many valid orders.'
  ],
  quiz: [
    {
      q: 'The arrows are 0→2, 1→2 and 2→3. Which order is not valid?',
      choices: [
        { text: '0, 2, 1, 3', why: '1 must come before 2.', right: true },
        { text: '1, 0, 2, 3', why: '0 and 1 may come in either order, so this one is valid.' },
        { text: '0, 1, 2, 3', why: 'Every arrow points forwards here, so it is valid.' }
      ]
    },
    {
      q: 'When is there exactly one valid order?',
      choices: [
        { text: 'When the line never holds more than one node', why: 'Two nodes that are ready at the same time could change places.', right: true },
        { text: 'When there are no arrows', why: 'Then every order is valid.' },
        { text: 'Always', why: 'With 0 and 1 not joined, both orders work.' }
      ]
    },
    {
      q: 'A graph has $6$ nodes. The code returns only $4$. What do you know?',
      choices: [
        { text: 'The graph has a cycle', why: 'The other two wait for something that never becomes free.', right: true },
        { text: 'Two nodes have no arrows', why: 'Such nodes are ready from the start and would be in the list.' },
        { text: 'The graph has two separate parts', why: 'Both parts would be sorted.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'With $n$ nodes and $m$ arrows, each node is taken once and each arrow is used twice: to count and to lower.',
    space: '$O(n)$',
    spaceExplain: 'The counts and the waiting line.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/topological-sort-or-kahns-algorithm',
    blog: null
  }
};
