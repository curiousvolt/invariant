// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;

const draw = (a, { tags = {}, ...extra } = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return {
    layout: 'tree',
    directed: false,
    nodes: ids.map((i) => ({ id: `t${i}`, val: a[i], tag: tags[i] === undefined ? '' : String(tags[i]) })),
    edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })),
    ...extra
  };
};

// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// The neighbours of a position: left child, right child, parent.
const around = (a, i) => [2 * i + 1, 2 * i + 2, i > 0 ? (i - 1) >> 1 : -1].filter((j) => j >= 0 && has(a, j));

export default {
  slug: 'print-all-nodes-at-a-distance-of-k-in-bt',
  topic: 'binary-trees',
  title: 'Print all nodes at a distance of K in BT',
  summary: 'All values in a binary tree are different. Given the value `target` of one node and a number $k$, find the values of all nodes that are exactly $k$ edges away from it. The way may go down and up. Here the values are returned from small to large.',
  defaultInput: { root: [8, 5, 9, 3, 6, null, 1, null, null, 2, 7], target: 5, k: 2 },
  extraInputs: [{ root: [4], target: 4, k: 0 }, { root: [4], target: 4, k: 1 }, { root: [1, 2, null, 3], target: 3, k: 2 }, { root: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], target: 5, k: 3 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1);
    const val = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    const root = [val()];
    for (let i = 1; i < 11; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.8 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    const all = root.filter((x) => x !== null);
    return { root, target: all[Math.floor(Math.random() * all.length)], k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ root, target, k }) {
    const at = root.indexOf(target);
    if (at < 0) throw new Error('the target must be in the tree');
    // climb from both nodes until they meet, and count the edges
    const far = (x, y) => {
      let d = 0;
      while (x !== y) { if (x > y) x = (x - 1) >> 1; else y = (y - 1) >> 1; d++; }
      return d;
    };
    return root.filter((v, i) => v !== null && far(i, at) === k).sort((a, b) => a - b);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  const int NONE = -100000;',
    '  auto build = [&](auto& self, const vector<int>& a, int i) -> TreeNode* {',
    '    if (i >= (int)a.size() || a[i] == NONE) return nullptr;',
    '    TreeNode* x = new TreeNode(a[i]);',
    '    x->left = self(self, a, 2 * i + 1);',
    '    x->right = self(self, a, 2 * i + 2);',
    '    return x;',
    '  };',
    '  auto random = [&](int n, int lo, int hi) {',
    '    vector<int> a(n);',
    '    for (int i = 0; i < n; ++i) a[i] = (i == 0 || (a[(i - 1) / 2] != NONE && rand() % 4)) ? lo + rand() % (hi - lo + 1) : NONE;',
    '    return a;',
    '  };',
    '  if (atDistance(build(build, {3, 5, 1, 6, 2, 0, 8, NONE, NONE, 7, 4}, 0), 5, 2) != vector<int>{1, 4, 7}) return 1;',
    '  if (atDistance(new TreeNode(4), 4, 0) != vector<int>{4} || !atDistance(new TreeNode(4), 4, 1).empty()) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 40, 0, 0), places, want;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE) { a[i] = (i * 37) % 101; places.push_back(i); }',
    '    int at = places[rand() % places.size()], k = rand() % 6;',
    '    for (int i : places) {',
    '      int x = i, y = at, d = 0;',
    '      while (x != y) { if (x > y) x = (x - 1) / 2; else y = (y - 1) / 2; ++d; }',
    '      if (d == k) want.push_back(a[i]);',
    '    }',
    '    sort(want.begin(), want.end());',
    '    if (atDistance(build(build, a, 0), a[at], k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Going down a tree is easy, but this task also needs the way up. With one small addition the tree becomes a graph, and you know how to walk through graphs.',
    uses: [
      { title: 'Spreading from one point', detail: 'Something starts at one node and reaches all neighbours each minute. Who is reached after exactly $k$ minutes?' },
      { title: 'Family trees', detail: 'Two steps away are grandparents, grandchildren and siblings.' }
    ]
  },
  story: {
    title: 'Give every node a way up',
    text: 'A node knows its children, but not its parent. So walk through the tree once and note for each node who its parent is. Now each node has up to three neighbours: left child, right child and parent. Start at the target and spread out ring by ring, as in breadth-first search. After $k$ rings you stand on exactly the nodes you are looking for. Marks take care that you never walk back.'
  },
  guessFirst: {
    question: 'How many neighbours can a node of a binary tree have at most, if you count the parent too?',
    choices: ['$2$', '$3$', '$4$'],
    correctIndex: 1,
    explanation: 'Two children and one parent. The root has no parent, so it has at most two.'
  },
  onlyOneNote: 'It also works without a list of parents: a recursion can return how far the target lies below each node, and from there look into the other half of the tree. It saves space, but has more special cases. The way with parents carries over to many tasks.',
  approaches: [
    {
      id: 'parents-and-rings',
      name: 'Note the parents, then spread out',
      wasteful: null,
      idea: 'Walk through the tree, note the parent of each node, and find the target. Then begin with a ring that holds only the target. $k$ times: replace the ring by all its neighbours that have not been seen.',
      hasCallStack: false,
      pseudo: [
        'procedure atDistance(root, target, k):',
        '  parent = empty map',
        '  parent[root] = null',
        '  start = root',
        '  line = [root]',
        '  head = 0',
        '  while head < length of line:',
        '    node = line[head]',
        '    head = head + 1',
        '    if node.val == target:',
        '      start = node',
        '    for each child in [node.left, node.right]:',
        '      if child != null:',
        '        parent[child] = node',
        '        append child to line',
        '  seen = empty set',
        '  add start to seen',
        '  ring = [start]',
        '  for step from 1 to k:',
        '    next = empty list',
        '    for each node in ring:',
        '      for each other in [node.left, node.right, parent[node]]:',
        '        if other != null and other is not in seen:',
        '          add other to seen',
        '          append other to next',
        '    ring = next',
        '  answer = empty list',
        '  for each node in ring:',
        '    append node.val to answer',
        '  sort answer',
        '  return answer'
      ],
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        '#include <vector>',
        '#include <algorithm>',
        '#include <unordered_map>',
        '#include <unordered_set>',
        'using namespace std;',
        '',
        'vector<int> atDistance(TreeNode* root, int target, int k) {',
        '    unordered_map<TreeNode*, TreeNode*> parent;',
        '    parent[root] = nullptr;',
        '    TreeNode* start = root;',
        '    vector<TreeNode*> line = {root};',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        TreeNode* node = line[head];',
        '        head++;',
        '        if (node->val == target) {',
        '            start = node;',
        '        }',
        '        for (TreeNode* child : {node->left, node->right}) {',
        '            if (child != nullptr) {',
        '                parent[child] = node;',
        '                line.push_back(child);',
        '            }',
        '        }',
        '    }',
        '    unordered_set<TreeNode*> seen;',
        '    seen.insert(start);',
        '    vector<TreeNode*> ring = {start};',
        '    for (int step = 1; step <= k; ++step) {',
        '        vector<TreeNode*> next;',
        '        for (TreeNode* node : ring) {',
        '            for (TreeNode* other : {node->left, node->right, parent[node]}) {',
        '                if (other != nullptr && seen.count(other) == 0) {',
        '                    seen.insert(other);',
        '                    next.push_back(other);',
        '                }',
        '            }',
        '        }',
        '        ring = next;',
        '    }',
        '    vector<int> answer;',
        '    for (TreeNode* node : ring) {',
        '        answer.push_back(node->val);',
        '    }',
        '    sort(answer.begin(), answer.end());',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where can a node lie that is $2$ edges away from the target?',
          answer: 'Below it, above it, or on the other side of its parent.',
          choices: [
            { text: 'Below it, above it, or beyond its parent', why: 'A way may first go up and then down again.', right: true },
            { text: 'Only two levels below it', why: 'The way up counts too.' },
            { text: 'Only two levels above or below it', why: 'The other child of its parent is two edges away as well.' }
          ],
          code: ['give each node a way up, then spread out from the target'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How often do you spread out by one ring?',
          answer: '$k$ times.',
          choices: [
            { text: '$k$ times', why: 'Each ring lies one edge further away.', right: true },
            { text: 'Until all nodes are seen', why: 'You would run past the ring you want.' },
            { text: 'Once for each level of the tree', why: 'The levels are counted from the root, not from the target.' }
          ],
          code: ['note the parent of each node', 'ring = [target node]', 'k times:', '  ring = all new neighbours of the ring'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which neighbours does a node of the ring have?',
          answer: 'Its left child, its right child and its parent.',
          choices: [
            { text: 'Left child, right child, parent', why: 'Everything that is one edge away.', right: true },
            { text: 'Only its children', why: 'Then you would never get out of the part below the target.' },
            { text: 'All nodes of the same level', why: 'They are not joined by an edge.' }
          ],
          code: ['note the parent of each node', 'ring = [target node]', 'k times:', '  for each node in ring:', '    for each other in [node.left, node.right, parent[node]]:', '      put it into the next ring, if it is new'],
          added: [3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you need to know which nodes have been seen?',
          answer: 'From a child the parent is a neighbour again. Without marks you would walk back.',
          choices: [
            { text: 'Otherwise you would walk back', why: 'Then nodes that are nearer would come into the ring again.', right: true },
            { text: 'To count all nodes', why: 'Their number is not asked.' },
            { text: 'Because values can come twice', why: 'All values are different here.' }
          ],
          code: ['parent = a map from each node to its parent', 'seen = empty set, with the target node', 'ring = [target node]', 'k times:', '  next = empty list', '  for each node in ring:', '    for each other in [node.left, node.right, parent[node]]:', '      put it into next and into seen, if it is new', '  ring = next'],
          added: [0, 1, 4, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a neighbour join the next ring?',
          answer: 'If it exists and has not been seen.',
          choices: [
            { text: '`other != null` and it is not in `seen`', why: 'Many nodes lack a child, and the root has no parent.', right: true },
            { text: '`other != null`', why: 'Then you would walk back too.' },
            { text: '`other.val > node.val`', why: 'The values say nothing about the distance.' }
          ],
          code: ['parent = a map from each node to its parent', 'seen = empty set, with the target node', 'ring = [target node]', 'for step from 1 to k:', '  next = empty list', '  for each node in ring:', '    for each other in [node.left, node.right, parent[node]]:', '      if other != null and other is not in seen:', '        add other to seen', '        append other to next', '  ring = next'],
          added: [3, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What comes out for $k = 0$, and what if no node is so far away?',
          answer: 'For $k = 0$ only the target itself. If the ring runs empty, the answer is empty.',
          choices: [
            { text: 'The target itself, and an empty list', why: 'Both come out without an extra check.', right: true },
            { text: 'An empty list both times', why: 'The target is $0$ edges away from itself.' },
            { text: 'The target itself, and the last ring that was not empty', why: 'Those nodes are nearer than $k$.' }
          ],
          code: ['procedure atDistance(root, target, k):', '  parent = empty map', '  parent[root] = null', '  start = root', '  line = [root]', '  head = 0', '  while head < length of line:', '    node = line[head]', '    head = head + 1', '    if node.val == target:', '      start = node', '    for each child in [node.left, node.right]:', '      if child != null:', '        parent[child] = node', '        append child to line', '  seen = empty set', '  add start to seen', '  ring = [start]', '  for step from 1 to k:', '    next = empty list', '    for each node in ring:', '      for each other in [node.left, node.right, parent[node]]:', '        if other != null and other is not in seen:', '          add other to seen', '          append other to next', '    ring = next', '  answer = empty list', '  for each node in ring:', '    append node.val to answer', '  sort answer', '  return answer'],
          added: [2, 9, 10, 26, 27, 28, 29, 30]
        }
      ],
      generateSteps({ root, target, k }) {
        const steps = [];
        const ids = root.map((_, i) => i).filter((i) => has(root, i));
        const at = root.indexOf(target);
        const seen = [at];
        let ring = [at];
        let asks = 0;
        const text = (list) => (list.length ? [...list].map((i) => root[i]).sort((a, b) => a - b).join(', ') : 'none');
        const push = (o, active = [], found = [], done = seen) => steps.push({ items: [], graph: draw(root, { active: active.map((i) => `t${i}`), found: found.map((i) => `t${i}`), done: done.filter((i) => !active.includes(i) && !found.includes(i)).map((i) => `t${i}`) }), trays: [{ label: 'ring', items: ring.map((i) => ({ id: `r${i}`, val: root[i] })), active: [] }], ...o });
        push({ say: `Walk through the tree once. All ${ids.length} node${ids.length === 1 ? '' : 's'} note their parent, and the node ${target} is found.`, vars: { target, k }, pseudoLine: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], cppLine: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28] }, [], [at], []);
        push({ say: `The first ring is ${target} alone. It is ${k === 0 ? 'already the answer' : '0 edges away'}.`, vars: { target, k }, pseudoLine: [15, 16, 17], cppLine: [32, 33, 34] }, [at]);
        for (let step = 1; step <= k && ring.length; step++) {
          const next = [];
          for (const i of ring) for (const j of around(root, i)) if (!seen.includes(j) && !next.includes(j)) next.push(j);
          const down = ring.flatMap((i) => [2 * i + 1, 2 * i + 2]).filter((j) => has(root, j) && !seen.includes(j));
          const back = [...new Set(ring.flatMap((i) => around(root, i)))];
          if (asks < 3 && ids.length > 2) {
            asks++;
            const right = text(next);
            push({
              say: `The ring holds ${text(ring)}. Spread out by one edge.`,
              ask: { q: `The ring holds ${text(ring)}, and ${seen.length === 1 ? 'only this node has' : `${text(seen)} have`} been seen. Which nodes stand in the next ring?`, choices: [
                { text: right, why: next.length ? 'These are all neighbours that have not been seen.' : 'Every neighbour has been seen already.', right: true },
                ...others(right, [[text(down), 'The way up to a parent counts too.'], [text(back), 'Nodes that have been seen do not come back.'], [text([...new Set([...ring, ...next])]), 'The old ring is replaced.'], [text(next.slice(1)), next.length > 1 ? 'One neighbour is missing.' : 'There is a neighbour that has not been seen.'], [text(ids.filter((i) => !next.includes(i))), 'These are not one edge away from the ring and new.'], [`${text(ids)} and more`, 'Only nodes of this tree count.']])
              ] },
              vars: { step, k }, pseudoLine: [18, 19, 20], cppLine: [35, 36, 37]
            }, ring);
          }
          ring = next;
          push({ say: next.length ? `Ring ${step}: ${text(next)}. ${next.length === 1 ? 'This node is' : 'These nodes are'} ${step} edge${step === 1 ? '' : 's'} away.` : `Ring ${step} is empty. No node is that far away.`, vars: { step, k }, pseudoLine: next.length ? [21, 22, 23, 24, 25] : [21, 22, 25], cppLine: next.length ? [38, 39, 40, 41, 45] : [38, 39, 45] }, next);
          seen.push(...next);
        }
        const answer = ring.map((i) => root[i]).sort((a, b) => a - b);
        push({ say: answer.length ? `Collect the values and sort them: ${answer.join(', ')}.` : 'The answer is empty.', vars: { k }, pseudoLine: [26, 27, 28, 29, 30], cppLine: [47, 48, 49, 51, 52], result: answer }, [], ring);
        return steps;
      }
    }
  ],
  slips: [
    'Going only down from the target.',
    'Forgetting the marks. Then the walk goes back and forth between two nodes.',
    'Using the value as the place of a node in a list. Values can be anything, so a map is safer.'
  ],
  quiz: [
    {
      q: 'The target is the root. What is the answer for $k = 2$?',
      choices: [
        { text: 'All nodes on the second level below it', why: 'From the root every way leads down.', right: true },
        { text: 'All leaves', why: 'Leaves can lie at any depth.' },
        { text: 'It is always empty', why: 'It is empty only if the tree has less than three levels.' }
      ]
    },
    {
      q: 'What changes if the task asks how long it takes until a fire at the target has reached the whole tree?',
      choices: [
        { text: 'You count the rings until the next one is empty', why: 'Each ring is one minute.', right: true },
        { text: 'You need another way of walking', why: 'It is the same walk with another end.' },
        { text: 'The answer is the height of the tree', why: 'From a leaf the fire can need up to twice as long.' }
      ]
    },
    {
      q: 'How large can a ring be at most, compared with the ring before?',
      choices: [
        { text: 'Up to twice as large, except for the first step', why: 'A node came from one neighbour, so at most two are new. Only the target can have three.', right: true },
        { text: 'Up to three times as large each time', why: 'One of the three neighbours has always been seen, except at the start.' },
        { text: 'It always has the same size', why: 'It can grow and shrink.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each node is visited at most twice, which takes $O(n)$. Only sorting the answer adds the $\\log n$.',
    space: '$O(n)$',
    spaceExplain: 'The parents, the marks and the ring.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-all-nodes-at-a-distance-of-k-in-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/nodes-distance-k-binary-tree'
  }
};
