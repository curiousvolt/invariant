// Nodes stand on an oval, so no edge runs through a third node.
const spot = (i, n) => ({ x: Math.round(50 - 46 * Math.cos((2 * Math.PI * i) / n)), y: Math.round(50 - 46 * Math.sin((2 * Math.PI * i) / n)) });
export default {
  slug: 'number-of-operations-to-make-network-connected',
  topic: 'graphs',
  title: 'Number of operations to make network connected',
  summary: 'There are $n$ computers, and `cables` lists which two each cable joins. In one move you may unplug a cable and use it to join any two computers. Find the fewest moves after which all computers are connected. Return $-1$ if that is impossible.',
  defaultInput: { n: 6, cables: [[0, 1], [0, 2], [1, 2], [3, 4], [0, 3]] },
  extraInputs: [{ n: 1, cables: [] }, { n: 4, cables: [[0, 1], [0, 2], [1, 2]] }, { n: 6, cables: [[0, 1], [0, 2], [0, 3], [1, 2]] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    const all = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) all.push([a, b]);
    const cables = [];
    const m = 4 + Math.floor(Math.random() * 4);
    while (cables.length < m) cables.push(all.splice(Math.floor(Math.random() * all.length), 1)[0]);
    return { n, cables };
  },
  expected({ n, cables }) {
    if (cables.length < n - 1) return -1;
    let color = Array.from({ length: n }, (_, i) => i);
    for (const [a, b] of cables) { const [x, y] = [color[a], color[b]]; color = color.map((c) => (c === y ? x : c)); }
    return new Set(color).size - 1;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](int n, const vector<vector<int>>& cables) {',
    '    if ((int)cables.size() < n - 1) return -1;',
    '    vector<int> color(n);',
    '    for (int i = 0; i < n; ++i) color[i] = i;',
    '    for (auto& p : cables) { int x = color[p[0]], y = color[p[1]]; for (int& c : color) if (c == y) c = x; }',
    '    return (int)set<int>(color.begin(), color.end()).size() - 1;',
    '  };',
    '  if (movesNeeded(4, {{0, 1}, {0, 2}, {1, 2}}) != 1) return 1;',
    '  if (movesNeeded(6, {{0, 1}, {0, 2}, {0, 3}, {1, 2}, {1, 3}}) != 2) return 1;',
    '  if (movesNeeded(6, {{0, 1}, {0, 2}, {0, 3}, {1, 2}}) != -1) return 1;',
    '  if (movesNeeded(1, {}) != 0) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 10;',
    '    vector<vector<int>> cables;',
    '    for (int a = 0; a < n; ++a) for (int b = a + 1; b < n; ++b) if (rand() % 4 == 0) cables.push_back({a, b});',
    '    if (movesNeeded(n, cables) != ref(n, cables)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The task speaks of moving cables, but you never have to decide which one goes where. Two numbers settle it.',
    uses: [
      { title: 'Repairs with what you have', detail: 'Before buying new parts, count the spare ones. A connection inside a loop is a spare part.' },
      { title: 'Joining islands', detail: 'How many bridges join all islands? One less than the number of islands, whatever their shapes.' }
    ]
  },
  story: {
    title: 'Every loop hides a spare cable',
    text: 'A cable is needed if it is the only link between two parts. If two computers are already connected in another way, the cable between them can go and nothing is lost. And how many are needed? With $g$ separate groups, each move joins two of them, so $g - 1$ moves. If there are at least $n - 1$ cables in total, there are always enough spare ones.'
  },
  guessFirst: {
    question: 'There are $8$ computers and $6$ cables. Can you connect all of them by moving cables?',
    choices: ['It depends on how the cables are laid', 'It is always possible', 'It is never possible'],
    correctIndex: 2,
    explanation: 'Connecting $8$ computers takes at least $7$ cables, because each cable can join at most two groups into one. With $6$ there is no way, however you lay them.'
  },
  onlyOneNote: 'Counting the groups with a depth-first walk works just as well. The disjoint set fits here because the cables come as a plain list, and nothing has to be built first.',
  approaches: [
    {
      id: 'count-groups',
      name: 'Enough cables? Then count the groups',
      wasteful: null,
      idea: 'With fewer than $n - 1$ cables it is impossible. Otherwise count the separate groups with a disjoint set. The answer is one less than the number of groups.',
      hasCallStack: false,
      pseudo: [
        'procedure leader(parent, x):',
        '  while parent[x] != x:',
        '    parent[x] = parent[parent[x]]',
        '    x = parent[x]',
        '  return x',
        'procedure movesNeeded(n, cables):',
        '  if length of cables < n - 1:',
        '    return -1',
        '  parent = empty list',
        '  for i from 0 to n - 1:',
        '    append i to parent',
        '  groups = n',
        '  for each cable in cables:',
        '    a = leader(parent, cable[0])',
        '    b = leader(parent, cable[1])',
        '    if a != b:',
        '      parent[b] = a',
        '      groups = groups - 1',
        '  return groups - 1'
      ],
      cpp: [
        '#include <vector>',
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
        'int movesNeeded(int n, vector<vector<int>> cables) {',
        '    if (static_cast<int>(cables.size()) < n - 1) {',
        '        return -1;',
        '    }',
        '    vector<int> parent;',
        '    for (int i = 0; i < n; ++i) {',
        '        parent.push_back(i);',
        '    }',
        '    int groups = n;',
        '    for (auto& cable : cables) {',
        '        int a = leader(parent, cable[0]);',
        '        int b = leader(parent, cable[1]);',
        '        if (a != b) {',
        '            parent[b] = a;',
        '            groups--;',
        '        }',
        '    }',
        '    return groups - 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The computers form $3$ separate groups, and there are spare cables. How many moves do you need?',
          answer: '$2$. Each move can join two groups into one.',
          choices: [
            { text: '$2$', why: 'From three groups to two, and from two to one.', right: true },
            { text: '$3$', why: 'After two moves there is a single group.' },
            { text: 'It depends on the size of the groups', why: 'One cable joins two groups, however large they are.' }
          ],
          code: ['moves = number of groups - 1, if there are enough cables'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You start with $n$ groups of one computer each. What does each cable do?',
          answer: 'It joins two groups into one, or it lies inside a group and changes nothing.',
          choices: [
            { text: 'It joins two groups or changes nothing', why: 'That depends on whether its ends are connected already.', right: true },
            { text: 'It always takes one off the number of groups', why: 'A cable inside a group does not.' },
            { text: 'It adds a group', why: 'Cables never separate anything.' }
          ],
          code: ['groups = n', 'for each cable in cables:', '  if it joins two different groups: groups = groups - 1'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find out whether the ends of a cable are already in one group?',
          answer: 'Find the leader of each end and compare them.',
          choices: [
            { text: 'Compare the leaders of both ends', why: 'One group has one leader.', right: true },
            { text: 'Look whether the same cable came before', why: 'They can be connected through other computers.' },
            { text: 'Compare the numbers of the two computers', why: 'The numbers are only names.' }
          ],
          code: ['groups = n', 'for each cable in cables:', '  a = leader(parent, cable[0])', '  b = leader(parent, cable[1])', '  if a and b differ: join them, groups = groups - 1'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you have to store the spare cables?',
          answer: 'It is not needed. If there are at least $n - 1$ cables, there are always enough spare ones.',
          choices: [
            { text: 'Only the number of groups is needed', why: '$n - g$ cables did the joining. The rest, at least $g - 1$, are spare.', right: true },
            { text: 'All spare cables have to be listed', why: 'The task asks for a number, not for a plan.' },
            { text: 'The number of cables at each computer', why: 'It does not tell you what is connected.' }
          ],
          code: ['parent = [0, 1, ..., n - 1]', 'groups = n', 'for each cable in cables:', '  a = leader(parent, cable[0])', '  b = leader(parent, cable[1])', '  if a != b:', '    parent[b] = a', '    groups = groups - 1', 'return groups - 1'],
          added: [0, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is it impossible, whatever you do?',
          answer: 'With fewer than $n - 1$ cables. Even without any waste they cannot join $n$ computers.',
          choices: [
            { text: 'With fewer than $n - 1$ cables', why: 'Each cable takes at most one off the number of groups, and it must fall from $n$ to $1$.', right: true },
            { text: 'With more than one group', why: 'That is exactly what the moves repair.' },
            { text: 'If some computer has no cable', why: 'A spare cable can reach it.' }
          ],
          code: ['if length of cables < n - 1:', '  return -1', 'parent = [0, 1, ..., n - 1]', 'groups = n', 'for each cable in cables:', '  a = leader(parent, cable[0])', '  b = leader(parent, cable[1])', '  if a != b:', '    parent[b] = a', '    groups = groups - 1', 'return groups - 1'],
          added: [0, 1]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There is one computer and no cable. What comes out?',
          answer: '$0$. The test $0 < 0$ is false, there is one group, and $1 - 1 = 0$.',
          choices: [
            { text: '$0$', why: 'A single computer is connected already.', right: true },
            { text: '$-1$', why: '$n - 1$ is $0$, and $0$ cables are enough.' },
            { text: '$1$', why: 'There is nothing to join.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    parent[x] = parent[parent[x]]', '    x = parent[x]', '  return x', 'procedure movesNeeded(n, cables):', '  if length of cables < n - 1:', '    return -1', '  parent = empty list', '  for i from 0 to n - 1:', '    append i to parent', '  groups = n', '  for each cable in cables:', '    a = leader(parent, cable[0])', '    b = leader(parent, cable[1])', '    if a != b:', '      parent[b] = a', '      groups = groups - 1', '  return groups - 1'],
          added: [6]
        }
      ],
      generateSteps({ n, cables }) {
        const parent = Array.from({ length: n }, (_, i) => i);
        const lead = (x) => { while (parent[x] !== x) x = parent[x]; return x; };
        const steps = [];
        const spare = new Set();
        let used = 0;
        let groups = n;
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: [],
          graph: {
            layout: 'free',
            directed: false,
            nodes: parent.map((_, i) => ({ id: `v${i}`, val: i, ...spot(i, n) })),
            edges: cables.slice(0, used).map(([a, b], i) => ({ from: `v${a}`, to: `v${b}`, tone: spare.has(i) ? 'clay' : 'sage' })),
            active: active.map((i) => `v${i}`)
          },
          ...o
        });
        if (cables.length < n - 1) {
          push({ say: `${n} computers need at least ${n - 1} cables, and there ${cables.length === 1 ? 'is' : 'are'} only ${cables.length}. Return -1.`, vars: { n, cables: cables.length }, pseudoLine: [6, 7], cppLine: [12, 13], result: -1 });
          return steps;
        }
        push({ say: `${cables.length} cables are enough for ${n} computers. Begin with ${n} groups and lay the cables one by one.`, vars: { groups }, pseudoLine: [6, 8, 9, 10, 11], cppLine: [12, 15, 16, 17, 19] });
        cables.forEach(([x, y], i) => {
          const [a, b] = [lead(x), lead(y)];
          const joins = a !== b;
          used++;
          if (!joins) spare.add(i);
          if (asks < 4 && (asks < 1 || !joins || i >= cables.length - 2)) {
            asks++;
            used--;
            push({
              say: `The next cable joins ${x} and ${y}. There are ${groups} groups.`,
              ask: { q: `The cable joins ${x} and ${y}. There are ${groups} groups so far. How many are there with this cable?`, choices: [
                { text: String(groups - 1), why: joins ? `${x} and ${y} were not connected, so two groups become one.` : `${x} and ${y} were connected already.`, right: joins },
                { text: String(groups), why: joins ? 'This cable joins two different groups.' : 'The cable lies inside one group. It is a spare one.', right: !joins },
                { text: String(groups + 1), why: 'A cable never makes more groups.' }
              ] },
              vars: { groups }, pseudoLine: [13, 14], cppLine: [21, 22]
            }, [x, y]);
            used++;
          }
          if (joins) {
            parent[b] = a;
            groups--;
          }
          push({ say: joins ? `${x} and ${y} come from different groups. Now there ${groups === 1 ? 'is 1 group' : `are ${groups} groups`}.` : `${x} and ${y} were connected already. This cable is spare.`, vars: { groups }, pseudoLine: joins ? [15, 16, 17] : 15, cppLine: joins ? [23, 24, 25] : 23 }, [x, y]);
        });
        push({ say: groups === 1 ? 'Everything is connected, so no move is needed.' : `${groups} groups need ${groups - 1} move${groups === 2 ? '' : 's'}.`, vars: { groups }, pseudoLine: 18, cppLine: 28, result: groups - 1 });
        return steps;
      }
    }
  ],
  slips: [
    'Returning the number of groups and not one less.',
    'Forgetting the case with too few cables.',
    'Trying to choose which cable to move. The count is enough.'
  ],
  quiz: [
    {
      q: 'There are $5$ computers and the cables [0, 1], [1, 2], [2, 0] and [3, 4]. How many moves are needed?',
      choices: [
        { text: '$1$', why: 'Two groups, and one cable of the triangle is spare.', right: true },
        { text: '$2$', why: 'There are two groups, so one move joins them.' },
        { text: '$-1$', why: 'Four cables are just enough for five computers.' }
      ]
    },
    {
      q: 'There are $10$ computers and $9$ cables, and no cable is spare. What is the answer?',
      choices: [
        { text: '$0$', why: 'Each cable took one off the number of groups: $10 - 9 = 1$.', right: true },
        { text: '$1$', why: 'There is only one group already.' },
        { text: '$-1$', why: 'Nine cables are exactly enough.' }
      ]
    },
    {
      q: 'New cables may be bought, and the old ones stay where they are. What changes?',
      choices: [
        { text: 'It is always possible, with groups minus one', why: 'The test for enough cables is not needed any more.', right: true },
        { text: 'Nothing changes', why: 'With too few old cables the answer was −1. Now you can buy some.' },
        { text: 'You need $n - 1$ new cables', why: 'Existing connections still help.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m \\log n)$',
    timeExplain: 'For $n$ computers and $m$ cables. Each cable asks for two leaders, and because the ways are shortened on the walk, that takes about $\\log_2 n$ steps on average at most.',
    space: '$O(n)$',
    spaceExplain: 'One pointer for each computer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-operations-to-make-network-connected',
    blog: null
  }
};
