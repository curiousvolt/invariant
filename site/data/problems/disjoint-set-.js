export default {
  slug: 'disjoint-set-',
  topic: 'graphs',
  title: 'Disjoint Set',
  summary: 'There are $n$ people, numbered $0$ to $n - 1$, each in a group alone. `pairs` lists who gets joined: for [a, b] the whole groups of $a$ and $b$ become one. Then answer each question in `asks`: $1$ if the two people are in the same group, $0$ if not.',
  defaultInput: { n: 7, pairs: [[0, 1], [2, 3], [1, 3], [4, 5], [3, 0]], asks: [[0, 2], [1, 4], [6, 6]] },
  extraInputs: [{ n: 1, pairs: [], asks: [[0, 0]] }, { n: 3, pairs: [], asks: [[0, 1]] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    const two = () => {
      const a = Math.floor(Math.random() * n);
      return [a, (a + 1 + Math.floor(Math.random() * (n - 1))) % n];
    };
    return { n, pairs: Array.from({ length: 4 }, two), asks: Array.from({ length: 3 }, two) };
  },
  expected({ n, pairs, asks }) {
    // paint: everyone has a colour, and joining repaints one whole colour
    let color = Array.from({ length: n }, (_, i) => i);
    for (const [a, b] of pairs) {
      const [x, y] = [color[a], color[b]];
      color = color.map((c) => (c === y ? x : c));
    }
    return asks.map(([a, b]) => (color[a] === color[b] ? 1 : 0));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](int n, const vector<vector<int>>& pairs, const vector<vector<int>>& asks) {',
    '    vector<int> color(n), out;',
    '    for (int i = 0; i < n; ++i) color[i] = i;',
    '    for (auto& p : pairs) { int x = color[p[0]], y = color[p[1]]; for (int& c : color) if (c == y) c = x; }',
    '    for (auto& q : asks) out.push_back(color[q[0]] == color[q[1]]);',
    '    return out;',
    '  };',
    '  if (sameGroup(5, {{0, 1}, {2, 3}}, {{0, 1}, {0, 3}}) != vector<int>{1, 0}) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 12;',
    '    vector<vector<int>> pairs(rand() % 12), asks(8);',
    '    for (auto& p : pairs) p = {rand() % n, rand() % n};',
    '    for (auto& q : asks) q = {rand() % n, rand() % n};',
    '    if (sameGroup(n, pairs, asks) != ref(n, pairs, asks)) return 1;',
    '  }',
    '  vector<vector<int>> chain;',
    '  for (int i = 1; i < 200000; ++i) chain.push_back({i, i - 1});',
    '  if (sameGroup(200000, chain, {{0, 199999}}) != vector<int>{1}) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A walk through a graph must start again whenever an edge is added. A disjoint set takes the edges one by one and knows the groups at every moment.',
    uses: [
      { title: 'Friends of friends', detail: 'People keep making friends, and at any time you ask whether two of them are connected through others.' },
      { title: 'Cheapest network', detail: 'Laying cables from cheap to dear, it says at once whether a new cable joins two parts or is wasted.' }
    ]
  },
  story: {
    title: 'Everyone knows someone nearer to the boss',
    text: 'Each group has a leader. Nobody has to know the leader: it is enough to know one person who is nearer. Ask that person, then the next one, and you get to the leader. Two people are in the same group exactly when they arrive at the same leader. Joining two groups is one small change: one leader now follows the other.'
  },
  guessFirst: {
    question: 'A group of $3$ and a group of $1{,}000$ are joined by letting one leader follow the other. Which way round is better?',
    choices: ['The leader of the $1{,}000$ follows the leader of the $3$', 'The leader of the $3$ follows the leader of the $1{,}000$', 'It makes no difference'],
    correctIndex: 1,
    explanation: 'Whoever changes leader has one more step to go from now on. It is better if that happens to $3$ people and not to $1{,}000$.'
  },
  onlyOneNote: 'You could give everyone the number of their group and repaint a whole group at each join. Questions are then instant, but a join can cost $n$ steps. The structure below makes both almost free.',
  approaches: [
    {
      id: 'union-find',
      name: 'Follow the leader',
      wasteful: null,
      idea: 'Everyone points to someone in the same group, and leaders point to themselves. To find a leader, follow the pointers and shorten the way as you go. To join two groups, let the smaller leader follow the larger one.',
      hasCallStack: false,
      pseudo: [
        'procedure leader(parent, x):',
        '  while parent[x] != x:',
        '    parent[x] = parent[parent[x]]',
        '    x = parent[x]',
        '  return x',
        'procedure sameGroup(n, pairs, asks):',
        '  parent = empty list',
        '  for i from 0 to n - 1:',
        '    append i to parent',
        '  members = array of size n filled with 1',
        '  for each p in pairs:',
        '    a = leader(parent, p[0])',
        '    b = leader(parent, p[1])',
        '    if a != b:',
        '      if members[a] < members[b]:',
        '        swap a and b',
        '      parent[b] = a',
        '      members[a] = members[a] + members[b]',
        '  answer = empty list',
        '  for each q in asks:',
        '    if leader(parent, q[0]) == leader(parent, q[1]):',
        '      append 1 to answer',
        '    else:',
        '      append 0 to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <utility>',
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
        'vector<int> sameGroup(int n, vector<vector<int>> pairs, vector<vector<int>> asks) {',
        '    vector<int> parent;',
        '    for (int i = 0; i < n; ++i) {',
        '        parent.push_back(i);',
        '    }',
        '    vector<int> members(n, 1);',
        '    for (auto& p : pairs) {',
        '        int a = leader(parent, p[0]);',
        '        int b = leader(parent, p[1]);',
        '        if (a != b) {',
        '            if (members[a] < members[b]) {',
        '                swap(a, b);',
        '            }',
        '            parent[b] = a;',
        '            members[a] += members[b];',
        '        }',
        '    }',
        '    vector<int> answer;',
        '    for (auto& q : asks) {',
        '        if (leader(parent, q[0]) == leader(parent, q[1])) {',
        '            answer.push_back(1);',
        '        } else {',
        '            answer.push_back(0);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two strangers want to know whether they belong to the same club. Each club has one president. What do they ask?',
          answer: 'Each finds out who their president is. If it is the same person, it is the same club.',
          choices: [
            { text: 'Who is your president?', why: 'One name stands for the whole club.', right: true },
            { text: 'Who are all your members?', why: 'It works, but comparing long lists is slow.' },
            { text: 'How many members do you have?', why: 'Two clubs can be equally large.' }
          ],
          code: ['same group = same leader'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Everybody knows only one person who is nearer to the leader. How do you find the leader?',
          answer: 'Go from person to person until someone points to themselves.',
          choices: [
            { text: 'Follow the pointers until someone points to themselves', why: 'Only a leader does that.', right: true },
            { text: 'Follow the pointers $n$ times', why: 'The way is usually very short.' },
            { text: 'Take the smallest number in the group', why: 'The leader can have any number.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    x = parent[x]', '  return x'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You join the groups of $a$ and $b$. What exactly do you change?',
          answer: 'One entry: the leader of one group now points to the leader of the other.',
          choices: [
            { text: 'One leader points to the other leader', why: 'Everybody below comes along without being touched.', right: true },
            { text: '$b$ points to $a$', why: 'If $b$ is not a leader, the rest of its old group is left behind.' },
            { text: 'Every member of one group points to the new leader', why: 'That is right too, but slow for a large group.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    x = parent[x]', '  return x', 'for each p in pairs:', '  a = leader(parent, p[0])', '  b = leader(parent, p[1])', '  parent[b] = a'],
          added: [4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does each leader need to know so that the ways stay short?',
          answer: 'How many members its group has. The smaller group then goes under the larger one.',
          choices: [
            { text: 'The number of members', why: 'A person gets one step further away only when their group at least doubles, so that happens at most about $\\log_2 n$ times.', right: true },
            { text: 'The names of all members', why: 'Joining would then mean copying lists.' },
            { text: 'Who was joined last', why: 'It says nothing about how long the ways are.' }
          ],
          code: ['parent = [0, 1, ..., n - 1]', 'members = array of size n filled with 1', 'for each p in pairs:', '  a = leader(parent, p[0])', '  b = leader(parent, p[1])', '  let a be the leader with more members', '  parent[b] = a', '  members[a] = members[a] + members[b]'],
          added: [0, 1, 5, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'A pair arrives whose two people already have the same leader. What do you do?',
          answer: 'Nothing. They are in one group, and adding would count its members twice.',
          choices: [
            { text: 'Skip it', why: 'The groups are the same already.', right: true },
            { text: 'Join them once more', why: '`members` would double although nobody has joined.' },
            { text: 'Split the group', why: 'Groups only ever grow.' }
          ],
          code: ['parent = [0, 1, ..., n - 1]', 'members = array of size n filled with 1', 'for each p in pairs:', '  a = leader(parent, p[0])', '  b = leader(parent, p[1])', '  if a != b:', '    if members[a] < members[b]:', '      swap a and b', '    parent[b] = a', '    members[a] = members[a] + members[b]'],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'While walking up, the code also runs `parent[x] = parent[parent[x]]`. What does this do at a node just below the leader?',
          answer: 'Nothing: the leader points to itself. Further down it skips one person, so the next walk is shorter.',
          choices: [
            { text: 'Nothing changes, since the leader points to itself', why: 'So no special test is needed at the top.', right: true },
            { text: 'It reads outside the list', why: 'Every entry of `parent` is a valid number.' },
            { text: 'It makes the node a leader', why: 'Only a node that points to itself is a leader.' }
          ],
          code: ['procedure leader(parent, x):', '  while parent[x] != x:', '    parent[x] = parent[parent[x]]', '    x = parent[x]', '  return x', 'procedure sameGroup(n, pairs, asks):', '  parent = empty list', '  for i from 0 to n - 1:', '    append i to parent', '  members = array of size n filled with 1', '  for each p in pairs:', '    a = leader(parent, p[0])', '    b = leader(parent, p[1])', '    if a != b:', '      if members[a] < members[b]:', '        swap a and b', '      parent[b] = a', '      members[a] = members[a] + members[b]', '  answer = empty list', '  for each q in asks:', '    if leader(parent, q[0]) == leader(parent, q[1]):', '      append 1 to answer', '    else:', '      append 0 to answer', '  return answer'],
          added: [2, 18, 19, 20, 21, 22, 23, 24]
        }
      ],
      generateSteps({ n, pairs, asks }) {
        const parent = Array.from({ length: n }, (_, i) => i);
        const members = Array(n).fill(1);
        const answer = [];
        const steps = [];
        let asked = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: {
            layout: 'tree',
            directed: false,
            nodes: parent.map((p, i) => ({ id: `v${i}`, val: i, tag: p === i ? `size ${members[i]}` : '' })),
            edges: parent.map((p, i) => ({ from: `v${p}`, to: `v${i}` })).filter((e) => e.from !== e.to),
            active: active.map((i) => `v${i}`),
            found: found.map((i) => `v${i}`)
          },
          trays: [{ label: 'parent of 0, 1, 2, ...', items: parent.map((p, i) => ({ id: `p${i}`, val: p })), active }, { label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }],
          ...o
        });
        const lead = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
        push({ say: `${n} people, each the leader of a group of one.`, vars: { n }, pseudoLine: [6, 7, 8, 9], cppLine: [13, 14, 15, 17] });
        for (const [x, y] of pairs) {
          let [a, b] = [lead(x), lead(y)];
          if (asked < 3) {
            asked++;
            const same = a === b;
            const [big, small] = members[a] < members[b] ? [b, a] : [a, b];
            push({
              say: `Join ${x} and ${y}. The leader of ${x} is ${a}, and the leader of ${y} is ${b}.`,
              ask: { q: `The leaders are ${a}${same ? '' : ` (${members[a]} member${members[a] === 1 ? '' : 's'})`} and ${b}${same ? '' : ` (${members[b]} member${members[b] === 1 ? '' : 's'})`}. What happens?`, choices: same
                ? [
                  { text: 'Nothing, they are in one group already', why: 'Both have the same leader.', right: true },
                  { text: `${b} gets twice as many members`, why: 'Nobody new has joined.' },
                  { text: `${y} now points to ${x}`, why: 'They are already connected through their leader.' }
                ]
                : [
                  { text: `${small} now points to ${big}`, why: members[a] === members[b] ? 'Both groups are equally large, and the code then keeps the first one as leader.' : `The group of ${big} is larger.`, right: true },
                  { text: `${big} now points to ${small}`, why: members[a] === members[b] ? 'It would work too, but the code changes places only if the first group is smaller.' : 'Then the larger group would get longer ways.' },
                  { text: 'Every member of both groups gets a new pointer', why: 'One pointer is enough: the others follow their leader.' }
                ] },
              vars: { a, b }, pseudoLine: [11, 12], cppLine: [19, 20]
            }, [x, y], [a, b].filter((v) => v !== x && v !== y));
          }
          if (a === b) {
            push({ say: `${x} and ${y} have the same leader ${a}. Nothing to do.`, vars: { a, b }, pseudoLine: 13, cppLine: 21 }, [x, y]);
          } else {
            const turned = members[a] < members[b];
            if (turned) [a, b] = [b, a];
            parent[b] = a;
            members[a] += members[b];
            push({ say: `${b} now follows ${a}. The group has ${members[a]} members.`, vars: { a, b }, pseudoLine: turned ? [13, 14, 15, 16, 17] : [13, 16, 17], cppLine: turned ? [21, 22, 23, 25, 26] : [21, 25, 26] }, [b], [a]);
          }
        }
        for (const [x, y] of asks) {
          const [a, b] = [lead(x), lead(y)];
          answer.push(a === b ? 1 : 0);
          push({ say: `Are ${x} and ${y} together? Their leaders are ${a} and ${b}, so the answer is ${a === b ? 1 : 0}.`, vars: { a, b }, pseudoLine: a === b ? [20, 21] : [20, 22, 23], cppLine: a === b ? [31, 32] : [31, 33, 34] }, [...new Set([x, y])]);
        }
        push({ say: `All questions are answered: ${answer.join(', ')}.`, vars: { n }, pseudoLine: 24, cppLine: 37, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Joining the two people and not their leaders.',
    'Joining without asking first whether the leaders are the same.',
    'Comparing `parent[a]` with `parent[b]`. The parent need not be the leader yet.'
  ],
  quiz: [
    {
      q: 'There are $5$ people. The pairs [0, 1], [1, 2] and [0, 2] are joined. How many groups are there?',
      choices: [
        { text: '$3$', why: '{0, 1, 2}, {3} and {4}. The third pair changes nothing.', right: true },
        { text: '$2$', why: 'The third pair joins people who are together already.' },
        { text: '$1$', why: '3 and 4 are in no pair.' }
      ]
    },
    {
      q: 'What do you need to know the number of groups at any time?',
      choices: [
        { text: 'A counter that goes down by one at each real join', why: 'Start with n. A join turns two groups into one.', right: true },
        { text: 'The largest number of members', why: 'One group\'s size does not give the number of groups.' },
        { text: 'The number of pairs', why: 'Pairs inside a group do not change the number.' }
      ]
    },
    {
      q: 'What is hard for a disjoint set?',
      choices: [
        { text: 'Taking a join back', why: 'It forgets which join put whom where. Groups only grow.', right: true },
        { text: 'Pairs that come one after the other', why: 'That is what it is made for.' },
        { text: 'A very long chain of joins', why: 'Joining by size keeps the ways short.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + k \\log n)$',
    timeExplain: 'For $n$ people and $k$ pairs and questions. Because the smaller group goes under the larger, no way has more than about $\\log_2 n$ steps. Shortening the ways makes it even faster, close to one step each.',
    space: '$O(n)$',
    spaceExplain: 'One pointer and one number for each person.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/disjoint-set-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/disjoint-set-union'
  }
};
