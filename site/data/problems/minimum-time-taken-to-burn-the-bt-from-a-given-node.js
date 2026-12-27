// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};
const near = (a, i) => [2 * i + 1, 2 * i + 2, ...(i ? [(i - 1) >> 1] : [])].filter((x) => has(a, x));

const plan = [
  'procedure burnTime(root, target):',
  '  parent = for each node, the node above it',
  '  start = the node with value target',
  '  burning = [start], burnt = {start}, minutes = 0',
  '  repeat:',
  '    next = empty list',
  '    for each node in burning:',
  '      for each other in node.left, node.right, parent[node]:',
  '        if other exists and is not in burnt: add it to burnt and to next',
  '    if next is empty: return minutes',
  '    burning = next, minutes = minutes + 1'
];

export default {
  slug: 'minimum-time-taken-to-burn-the-bt-from-a-given-node',
  topic: 'binary-trees',
  title: 'Minimum time taken to burn the BT from a given Node',
  summary: 'A fire starts at the node with the value `target`. Each minute it jumps from every burning node to its parent and its children. After how many minutes does the whole tree burn? All values are different, and `target` is in the tree.',
  defaultInput: { root: [1, 2, 3, 4, null, 5, 6, null, 7], target: 2 },
  extraInputs: [{ root: [1], target: 1 }, { root: [1, 2, 3], target: 1 }, { root: [1, 2, null, 3], target: 3 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 12; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    const values = root.filter((x) => x !== null);
    return { root, target: values[Math.floor(Math.random() * values.length)] };
  },
  expected({ root, target }) {
    const far = (i, from) => Math.max(0, ...near(root, i).filter((x) => x !== from).map((x) => 1 + far(x, i)));
    return far(root.indexOf(target), -1);
  },
  cppTest: [
    '#include <cstdlib>',
    'int number = 0;',
    'TreeNode* grow(int depth) { if (!depth || (number && rand() % 4 == 0)) return nullptr; TreeNode* x = new TreeNode(++number); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    number = 0;',
    '    TreeNode* root = grow(6);',
    '    int n = number;',
    '    vector<vector<int>> d(n + 1, vector<int>(n + 1, 1000));',
    '    vector<TreeNode*> all = {root};',
    '    for (size_t i = 0; i < all.size(); ++i) { TreeNode* x = all[i]; d[x->val][x->val] = 0; for (TreeNode* y : {x->left, x->right}) if (y) { d[x->val][y->val] = d[y->val][x->val] = 1; all.push_back(y); } }',
    '    for (int k = 1; k <= n; ++k) for (int i = 1; i <= n; ++i) for (int j = 1; j <= n; ++j) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];',
    '    for (int s = 1; s <= n; ++s) { int want = 0; for (int j = 1; j <= n; ++j) if (d[s][j] > want) want = d[s][j]; if (burnTime(root, s) != want) return 1; }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A tree lets you go only downwards. Fire does not care about that.',
    uses: [
      { title: 'A tree as a network', detail: 'Once each node knows its parent, you can walk in every direction, as on a map of roads.' },
      { title: 'How far is the farthest?', detail: 'A message that is passed on from neighbour to neighbour reaches the last one after exactly this time.' }
    ]
  },
  story: {
    title: 'Three doors in each room',
    text: 'Think of each node as a room with up to three doors: two to the rooms below and one to the room above. The door upwards is not in the plan of the tree, so first walk through it once and note for each room which one lies above. Then light the fire. Each minute it passes through all doors into rooms that do not burn yet. Count the minutes until no new room catches fire.'
  },
  guessFirst: {
    question: 'The fire starts at the root of a tree with $4$ levels. How long does it take?',
    choices: ['$3$ minutes', '$4$ minutes', 'It depends on the number of nodes'],
    correctIndex: 0,
    explanation: 'The lowest level is three steps away. The fire takes all branches at the same time.'
  },
  onlyOneNote: 'It can also be done in one recursive walk that returns heights and the distance to the target. Noting the parents first is easier to follow.',
  approaches: [
    {
      id: 'parents-and-rings',
      name: 'Note the parents, then spread',
      wasteful: null,
      idea: 'First note the parent of each node. Then spread from the target minute by minute, to both children and to the parent, and never back into a burnt node.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <queue>',
        '#include <unordered_map>',
        '#include <unordered_set>',
        '#include <vector>',
        'using namespace std;',
        '',
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'int burnTime(TreeNode* root, int target) {',
        '    unordered_map<TreeNode*, TreeNode*> parent;',
        '    TreeNode* start = nullptr;',
        '    queue<TreeNode*> line;',
        '    line.push(root);',
        '    while (!line.empty()) {',
        '        TreeNode* node = line.front();',
        '        line.pop();',
        '        if (node->val == target) {',
        '            start = node;',
        '        }',
        '        for (TreeNode* child : {node->left, node->right}) {',
        '            if (child != nullptr) {',
        '                parent[child] = node;',
        '                line.push(child);',
        '            }',
        '        }',
        '    }',
        '    vector<TreeNode*> burning = {start};',
        '    unordered_set<TreeNode*> burnt = {start};',
        '    int minutes = 0;',
        '    while (true) {',
        '        vector<TreeNode*> next;',
        '        for (TreeNode* node : burning) {',
        '            TreeNode* above = parent.count(node) ? parent[node] : nullptr;',
        '            for (TreeNode* other : {node->left, node->right, above}) {',
        '                if (other != nullptr && !burnt.count(other)) {',
        '                    burnt.insert(other);',
        '                    next.push_back(other);',
        '                }',
        '            }',
        '        }',
        '        if (next.empty()) {',
        '            return minutes;',
        '        }',
        '        burning = next;',
        '        minutes++;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the answer measure?',
          answer: 'The distance from the target to the node farthest away.',
          choices: [
            { text: 'The largest distance from the target', why: 'The fire takes the shortest way to each node.', right: true },
            { text: 'The height of the tree', why: 'That is right only if the target is the root.' },
            { text: 'The number of nodes', why: 'Many burn in the same minute.' }
          ],
          code: ['spread from the target, one step per minute, and count the minutes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One round per minute.',
          choices: [
            { text: 'All burning nodes pass the fire on, then one minute is over', why: 'So all of them move at the same speed.', right: true },
            { text: 'One node passes it on, then one minute is over', why: 'The others burn at the same time.' },
            { text: 'One path is followed to its end', why: 'The fire takes all ways at once.' }
          ],
          code: ['burning = [start], minutes = 0', 'repeat:', '  next = all neighbours that do not burn yet', '  if there are none: return minutes', '  burning = next, minutes = minutes + 1'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where can the fire go from a node?',
          answer: 'To the left child, the right child and the parent.',
          choices: [
            { text: 'Left, right and up', why: 'These are its neighbours.', right: true },
            { text: 'Only down', why: 'Then everything above the target would be safe.' },
            { text: 'To all nodes on the same level', why: 'They are not joined directly.' }
          ],
          code: [plan[0], '  start = the node with value target', '  burning = [start], minutes = 0', plan[4], plan[5], plan[6], '      add node.left, node.right and its parent to next, if they do not burn yet', plan[9], plan[10]],
          added: [5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the tree not tell you by itself?',
          answer: 'The parent of a node.',
          choices: [
            { text: 'The way up', why: 'So the parents are noted before the fire starts.', right: true },
            { text: 'The way down', why: 'Each node knows its children.' },
            { text: 'Its value', why: 'It is stored in the node.' }
          ],
          code: [...plan.slice(0, 7), '      add its neighbours to next, if they do not burn yet', plan[9], plan[10]],
          added: [1, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why keep a set of burnt nodes?',
          answer: 'Otherwise the fire would jump back and forth for ever.',
          choices: [
            { text: 'To never go back', why: 'A child would send it up again at once.', right: true },
            { text: 'To count the nodes', why: 'The number is not asked for.' },
            { text: 'To find the target', why: 'That happens before.' }
          ],
          code: plan,
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is the test for an empty `next` placed before counting?',
          answer: 'A round in which nothing new burns takes no minute.',
          choices: [
            { text: 'The last round finds nothing', why: 'A single node must give $0$.', right: true },
            { text: 'The tree could be empty', why: 'The target is in it, so it is not.' },
            { text: 'It makes no difference', why: 'The answer would be one too large.' }
          ],
          code: plan,
          added: [9, 10]
        }
      ],
      generateSteps({ root, target }) {
        const steps = [];
        const start = root.indexOf(target);
        let burning = [];
        let [minutes, asks] = [0, 0];
        const burnt = new Set();
        const names = (list) => list.map((x) => root[x]).join(' and ').replace(/ and (?=.* and )/g, ', ');
        const push = (list, o, next = null) => steps.push({ items: [], graph: draw(root, { active: list.map((x) => `t${x}`), found: [...burnt].map((x) => `t${x}`) }), trays: [tray('burning', burning.map((x) => root[x])), ...(next ? [tray('next', next.map((x) => root[x]))] : [])], vars: { minutes }, ...o });
        push([], { say: 'Walk through the tree once and note the parent of each node.', pseudoLine: 1, cppLine: [14, 15, 16, 17, 18, 19, 20, ...(root.length > 1 ? [24, 25, 26, 27] : [24, 25])] });
        burning = [start];
        burnt.add(start);
        push([start], { say: `The fire starts at ${target}.`, pseudoLine: [2, 3], cppLine: [21, 22, 31, 32, 33] });
        for (;;) {
          const next = [];
          for (const x of burning) {
            const fresh = near(root, x).filter((y) => !burnt.has(y));
            const up = x ? (x - 1) >> 1 : null;
            const o = { say: `Look at the neighbours of ${root[x]}.`, pseudoLine: [4, 5, 6, 7], cppLine: [34, 35, 36, 37, 38] };
            if (asks < 3 && (x === start || (fresh.length && asks < 2) || (!fresh.length && asks === 2))) {
              asks++;
              const all = near(root, x);
              const right = fresh.length ? names(fresh) : 'To no new node';
              const wrong = [...new Set([all.length !== fresh.length ? names(all) : null, fresh.length > 1 ? names(fresh.slice(0, 1)) : null, fresh.length ? 'To no new node' : null, up !== null && fresh.length > 1 ? names(fresh.filter((y) => y !== up)) : null, 'To all nodes at once', 'Back to the start'])].filter((t) => t && t !== right).slice(0, 2);
              o.ask = ask(`Where does the fire go from ${root[x]} now?`, [right, fresh.length ? 'These are its neighbours that do not burn yet.' : 'It has no neighbour that is not burnt.', true], ...wrong.map((t) => [t, t === names(all) ? 'Burnt nodes are not entered again.' : t === 'To no new node' ? 'A neighbour is still free.' : t === 'To all nodes at once' ? 'It moves one step per minute.' : t === 'Back to the start' ? 'The start is burnt already.' : 'Children and parent all count.']));
            }
            push([x], o, next);
            fresh.forEach((y) => burnt.add(y));
            next.push(...fresh);
            push([x, ...fresh], { say: fresh.length ? `It reaches ${names(fresh)}.` : `Nothing new to reach from ${root[x]}.`, pseudoLine: 8, cppLine: fresh.length ? [39, 40, 41] : 39 }, next);
          }
          if (!next.length) break;
          burning = next;
          minutes++;
          push(burning, { say: `Minute ${minutes} is over. Now ${names(burning)} ${burning.length === 1 ? 'burns' : 'burn'} too.`, pseudoLine: [9, 10], cppLine: [45, 48, 49] });
        }
        push([], { say: `Nothing is left to burn. It took ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`, pseudoLine: 9, cppLine: [45, 46], result: minutes });
        return steps;
      }
    }
  ],
  slips: [
    'Spreading only downwards.',
    'Forgetting the set of burnt nodes. The loop never ends.',
    'Counting one minute too many for the last round, which finds nothing.'
  ],
  quiz: [
    {
      q: 'From which node does the fire take the longest?',
      choices: [
        { text: 'From an end of the longest path in the tree', why: 'Then the other end is as far away as possible.', right: true },
        { text: 'From the root', why: 'From there every node is at most the height away.' },
        { text: 'From any leaf', why: 'Some leaves lie close to everything.' }
      ]
    },
    {
      q: 'Why are the parents kept in a map and not found when needed?',
      choices: [
        { text: 'Finding one parent would take a walk through the tree', why: 'One walk in advance finds them all.', right: true },
        { text: 'The tree changes', why: 'It stays as it is.' },
        { text: 'Values may be equal', why: 'They are all different here.' }
      ]
    },
    {
      q: 'A tree has $5$ nodes in a chain. The fire starts in the middle. How long does it take?',
      choices: [
        { text: '$2$', why: 'Two steps up and two steps down, at the same time.', right: true },
        { text: '$4$', why: 'Both directions burn at once.' },
        { text: '$5$', why: 'The ends are two steps away.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk for the parents, and the fire enters each node once.',
    space: '$O(n)$',
    spaceExplain: 'The parents and the set of burnt nodes.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-time-taken-to-burn-the-bt-from-a-given-node',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/minimum-time-burn-binary-tree'
  }
};
