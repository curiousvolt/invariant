// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const colOf = (i) => (i ? colOf((i - 1) >> 1) + (i % 2 ? -1 : 1) : 0);
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i], tag: `${colOf(i)}` })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure topView(root):',
  '  seen = empty map from column to value, sorted by column',
  '  if root is null: return empty list',
  '  queue = [(root, 0)]',
  '  while queue is not empty:',
  '    (node, col) = take the front of queue',
  '    if col is not in seen: seen[col] = node.val',
  '    add (node.left, col - 1) and (node.right, col + 1) to queue, if they are there',
  '  return the values of seen, from left to right'
];

export default {
  slug: 'top-view-of-bt',
  topic: 'binary-trees',
  title: 'Top View of BT',
  summary: 'Look at a binary tree from above. A left child stands one column further left than its parent, a right child one further right. In each column you see only the highest node. List what you see, from left to right.',
  defaultInput: { root: [1, 2, 3, 4, 5, 6, 7] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, 2, 3, null, 4, null, null, null, null, null, 5] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 11; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const out = [];
    for (let c = -5; c <= 5; c++) {
      const i = root.findIndex((x, k) => x !== null && colOf(k) === c); // places grow from top to bottom
      if (i >= 0) out.push(root[i]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 5 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, int r, int c, map<int, pair<int, int>>& w) { if (!x) return; if (!w.count(c) || w[c].first > r) w[c] = {r, x->val}; walk(x->left, r + 1, c - 1, w); walk(x->right, r + 1, c + 1, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(6);',
    '    map<int, pair<int, int>> w;',
    '    walk(root, 0, 0, w);',
    '    vector<int> want;',
    '    for (auto& c : w) want.push_back(c.second.second);',
    '    if (topView(root) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'From above, a node hides everything that stands below it in the same column. Who is seen, and who is hidden?',
    uses: [
      { title: 'First one wins', detail: 'If you visit things in the right order, "keep the first" answers many questions.' },
      { title: 'Pictures on a screen', detail: 'Programs decide in the same way which of several things in one place is in front.' }
    ]
  },
  story: {
    title: 'A bird over the tree',
    text: 'A bird flies over the tree and looks straight down. In every column it sees one node, the highest. So walk through the tree from the top, level by level, and tell each node its column. The first one to come in a column is the one the bird sees. All that come later in this column stand lower and are hidden.'
  },
  guessFirst: {
    question: 'Which nodes can never be hidden from above?',
    choices: ['The root', 'All leaves', 'All right children'],
    correctIndex: 0,
    explanation: 'Nothing stands above the root.'
  },
  onlyOneNote: 'With a recursive walk you must also store the row of the node seen so far, for a deeper node may be visited first.',
  approaches: [
    {
      id: 'first-in-column',
      name: 'Level by level, keep the first',
      wasteful: null,
      idea: 'Walk level by level and carry the column of each node. The first node in a column is seen from above.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <map>',
        '#include <queue>',
        '#include <utility>',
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
        'vector<int> topView(TreeNode* root) {',
        '    map<int, int> seen;',
        '    vector<int> answer;',
        '    if (root == nullptr) {',
        '        return answer;',
        '    }',
        '    queue<pair<TreeNode*, int>> line;',
        '    line.push({root, 0});',
        '    while (!line.empty()) {',
        '        TreeNode* node = line.front().first;',
        '        int col = line.front().second;',
        '        line.pop();',
        '        if (!seen.count(col)) {',
        '            seen[col] = node->val;',
        '        }',
        '        if (node->left != nullptr) {',
        '            line.push({node->left, col - 1});',
        '        }',
        '        if (node->right != nullptr) {',
        '            line.push({node->right, col + 1});',
        '        }',
        '    }',
        '    for (auto& entry : seen) {',
        '        answer.push_back(entry.second);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which node of a column is seen from above?',
          answer: 'The highest one.',
          choices: [
            { text: 'The highest', why: 'It hides all below it.', right: true },
            { text: 'The largest value', why: 'Values play no role.' },
            { text: 'The lowest', why: 'That is the view from below.' }
          ],
          code: ['for each column, keep the highest node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order should the nodes be visited?',
          answer: 'From top to bottom, level by level.',
          choices: [
            { text: 'Level by level', why: 'Then the highest node of each column comes first.', right: true },
            { text: 'Left side first, then right', why: 'Then a deep node may come before a high one.' },
            { text: 'From the leaves up', why: 'Then the highest comes last.' }
          ],
          code: ['go through the nodes level by level:', '  the first one in its column is seen'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is passed on to the children?',
          answer: 'Their column: one less for the left, one more for the right.',
          choices: [
            { text: '`col - 1` and `col + 1`', why: 'So each node knows where it stands.', right: true },
            { text: 'The same column', why: 'Children stand beside their parent.' },
            { text: 'The value of the parent', why: 'It is not needed.' }
          ],
          code: ['take a node with its column', '  if its column is new: keep its value', '  add its children with col - 1 and col + 1'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'A queue of nodes with columns, and a map from column to value.',
          choices: [
            { text: 'A queue and a map', why: 'The map is sorted by column, so the answer comes out from left to right.', right: true },
            { text: 'Only a queue', why: 'Then you would not know which columns are taken.' },
            { text: 'A list of all nodes per column', why: 'One per column is enough.' }
          ],
          code: [plan[0], plan[1], plan[3], plan[4], plan[5], '    keep node.val if it is the first in col', plan[7], plan[8]],
          added: [0, 1, 2, 3, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node comes, and its column is in the map already. What now?',
          answer: 'It is hidden. Do not change the map.',
          choices: [
            { text: 'Leave the map as it is', why: 'Someone stands higher.', right: true },
            { text: 'Replace the value', why: 'That gives the view from below.' },
            { text: 'Skip its children too', why: 'They may stand in a new column.' }
          ],
          code: [plan[0], plan[1], ...plan.slice(3)],
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about an empty tree?',
          answer: 'You see nothing: an empty list.',
          choices: [
            { text: 'Return an empty list', why: 'There is no column.', right: true },
            { text: 'Return $0$', why: 'A list is expected.' },
            { text: 'Put `null` into the queue', why: 'Reading its value would fail.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const seen = new Map();
        let line = [];
        let asks = 0;
        const kept = () => [...seen.keys()].sort((x, y) => x - y);
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i === null ? [] : [`t${i}`], found: [...seen.values()].map((x) => `t${x}`) }), trays: [tray('queue: node, column', line.map((x) => `${root[x]}, ${colOf(x)}`)), tray('seen, by column', kept().map((c) => `${c}: ${root[seen.get(c)]}`), i === null ? [] : [kept().indexOf(colOf(i))].filter((k) => k >= 0))], vars: {}, ...o });
        if (!root.length) {
          push(null, { say: 'There is no root.', pseudoLine: 2, cppLine: 16, ask: ask('What do you see from above?', ['Nothing', 'The answer is an empty list.', true], ['A 0', 'There is no node with a value.'], ['The root', 'There is none.']) });
          push(null, { say: 'The answer is empty.', pseudoLine: 2, cppLine: 17, result: [] });
          return steps;
        }
        line = [0];
        push(null, { say: `The small numbers show the columns. The root ${root[0]} stands in column 0.`, pseudoLine: [1, 3], cppLine: [14, 19, 20] });
        while (line.length) {
          const i = line.shift();
          const c = colOf(i);
          const fresh = !seen.has(c);
          if (asks < 3 && (i > 0 || root.length === 1) && (!fresh || asks < 1)) {
            asks++;
            push(i, { say: `${root[i]} comes, in column ${c}.`, pseudoLine: [4, 5], cppLine: [21, 22, 23, 24], ask: ask(`Is ${root[i]} seen from above?`, ['It is seen', fresh ? `It is the first in column ${c}.` : `${root[seen.get(c)]} stands above it in column ${c}.`, fresh], ['It is hidden', fresh ? `It is the first in column ${c}.` : `${root[seen.get(c)]} stands above it in column ${c}.`, !fresh], ['It depends on its value', 'Only the place matters.']) });
          }
          if (fresh) seen.set(c, i);
          push(i, { say: fresh ? `Column ${c} is new. ${root[i]} is seen.` : `Column ${c} is taken by ${root[seen.get(c)]}. ${root[i]} is hidden.`, pseudoLine: 6, cppLine: fresh ? [25, 26] : 25 });
          const kids = [2 * i + 1, 2 * i + 2].filter((k) => has(root, k));
          line.push(...kids);
          if (kids.length) push(i, { say: `Add ${kids.map((k) => `${root[k]} with column ${colOf(k)}`).join(' and ')}.`, pseudoLine: 7, cppLine: [28, ...(kids.some((k) => k % 2) ? [29] : []), 31, ...(kids.some((k) => k % 2 === 0) ? [32] : [])] });
        }
        const result = kept().map((c) => root[seen.get(c)]);
        push(null, { say: `From left to right you see ${result.join(', ')}.`, pseudoLine: 8, cppLine: [35, 36, 38], result });
        return steps;
      }
    }
  ],
  slips: [
    'Using a recursive walk and keeping the first node. It may stand lower than another one.',
    'Taking only the left edge and the right edge. A side can also stick out further down.',
    'Replacing the value when the column is taken already.'
  ],
  quiz: [
    {
      q: 'Root $1$ has children $2$ and $3$. $2$ has only a right child $4$, and $4$ only a right child $5$. Where does $5$ stand?',
      choices: [
        { text: 'In column $1$, hidden by $3$', why: '$-1 + 1 + 1 = 1$.', right: true },
        { text: 'In column $-1$, hidden by $2$', why: 'Two steps to the right follow.' },
        { text: 'In column $2$, and it is seen', why: 'It starts from column $-1$.' }
      ]
    },
    {
      q: 'How many nodes are seen from above?',
      choices: [
        { text: 'As many as there are columns', why: 'One in each.', right: true },
        { text: 'As many as there are levels', why: 'That is the view from the side.' },
        { text: 'As many as there are leaves', why: 'Leaves can be hidden.' }
      ]
    },
    {
      q: 'Can both children of the same node be hidden?',
      choices: [
        { text: 'They can', why: 'If their columns are taken by higher nodes, as below an inner node of a full tree.', right: true },
        { text: 'They cannot', why: 'Think of a full tree with many levels.' },
        { text: 'Only if the node is hidden itself', why: 'The root of the picture is seen, and its grandchildren in the middle are not.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each node is visited once, and each look into the sorted map takes about $\\log n$ steps.',
    space: '$O(n)$',
    spaceExplain: 'The queue and the map.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/top-view-of-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/top-view-of-binary-tree'
  }
};
