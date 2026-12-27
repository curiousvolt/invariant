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
  'procedure bottomView(root):',
  '  seen = empty map from column to value, sorted by column',
  '  if root is null: return empty list',
  '  queue = [(root, 0)]',
  '  while queue is not empty:',
  '    (node, col) = take the front of queue',
  '    seen[col] = node.val',
  '    add (node.left, col - 1) and (node.right, col + 1) to queue, if they are there',
  '  return the values of seen, from left to right'
];

export default {
  slug: 'bottom-view-of-bt',
  topic: 'binary-trees',
  title: 'Bottom view of BT',
  summary: 'Look at a binary tree from below. A left child stands one column further left than its parent, a right child one further right. In each column you see only the lowest node. If two nodes are lowest in the same place, the one further right in its level counts. List what you see, from left to right.',
  defaultInput: { root: [20, 8, 22, 5, 3, null, 25, null, null, 10, 14] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, 2, 3, 4, 5, 6, 7] }],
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
      const i = root.findLastIndex((x, k) => x !== null && colOf(k) === c); // places grow from top to bottom, then from left to right
      if (i >= 0) out.push(root[i]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 5 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, int r, int c, map<int, pair<int, int>>& w) { if (!x) return; if (!w.count(c) || w[c].first <= r) w[c] = {r, x->val}; walk(x->left, r + 1, c - 1, w); walk(x->right, r + 1, c + 1, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(6);',
    '    map<int, pair<int, int>> w;',
    '    walk(root, 0, 0, w);',
    '    vector<int> want;',
    '    for (auto& c : w) want.push_back(c.second.second);',
    '    if (bottomView(root) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You need not ask who is the lowest. Write down everyone in the right order, and the last one is left standing.',
    uses: [
      { title: 'Last one wins', detail: 'If you visit things in the right order, simply writing over the old value gives you the last one.' },
      { title: 'Settings', detail: 'Programs read several files with settings, and a later one replaces what an earlier one said.' }
    ]
  },
  story: {
    title: 'One name plate per column',
    text: 'Below each column hangs a plate with one name. The nodes come by from top to bottom, level by level. Each one wipes the plate of its column and writes its own name. Nobody checks what was there before. When all have passed, each plate shows the last one who wrote on it. That is the lowest node of the column, and it is the one you see from below.'
  },
  guessFirst: {
    question: 'How does this differ from the view from above?',
    choices: ['The last node of a column counts, not the first', 'The columns are numbered in another way', 'You must start at the leaves'],
    correctIndex: 0,
    explanation: 'The walk is the same. Only the rule for the plate changes.'
  },
  onlyOneNote: 'A recursive walk works too, but then you must also store the row, and replace a value only if the new node is not higher.',
  approaches: [
    {
      id: 'last-in-column',
      name: 'Level by level, keep the last',
      wasteful: null,
      idea: 'Walk level by level and carry the column of each node. Always write the value into the map. The last one to be written is the lowest.',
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
        'vector<int> bottomView(TreeNode* root) {',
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
        '        seen[col] = node->val;',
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
          question: 'Which node of a column is seen from below?',
          answer: 'The lowest one.',
          choices: [
            { text: 'The lowest', why: 'It hides all above it.', right: true },
            { text: 'The highest', why: 'That is the view from above.' },
            { text: 'Every leaf', why: 'Two leaves can share a column.' }
          ],
          code: ['for each column, keep the lowest node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order are the nodes visited?',
          answer: 'Level by level, from top to bottom.',
          choices: [
            { text: 'Level by level', why: 'Then the lowest node of each column comes last.', right: true },
            { text: 'Left side first, then right', why: 'Then a high node may come after a low one.' },
            { text: 'Sorted by value', why: 'Values play no role.' }
          ],
          code: ['go through the nodes level by level:', '  the last one in its column is seen'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens when a node comes?',
          answer: 'It is written into its column, and its children join the queue.',
          choices: [
            { text: 'Write it, then add its children', why: 'The children know their columns: one less, one more.', right: true },
            { text: 'Write it only if it is a leaf', why: 'A node with children on both sides can still be the lowest in its own column.' },
            { text: 'Add its children, write nothing', why: 'Then the map stays empty.' }
          ],
          code: ['take a node with its column', '  write its value into its column', '  add its children with col - 1 and col + 1'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the map hold for each column?',
          answer: 'The value of the last node seen there.',
          choices: [
            { text: 'One value', why: 'Older ones are written over.', right: true },
            { text: 'All values', why: 'Only the last one is needed.' },
            { text: 'The number of nodes', why: 'Nobody asks for it.' }
          ],
          code: [plan[0], plan[1], plan[3], plan[4], plan[5], '    write node.val into its column', plan[7], plan[8]],
          added: [0, 1, 2, 3, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node comes, and its column is taken. What now?',
          answer: 'Write over the old value.',
          choices: [
            { text: 'Replace the old value', why: 'The new node is lower, or on the same level and further right.', right: true },
            { text: 'Keep the old value', why: 'That gives the view from above.' },
            { text: 'Keep the larger one', why: 'Only the place counts.' }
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
          push(null, { say: 'There is no root.', pseudoLine: 2, cppLine: 16, ask: ask('What do you see from below?', ['Nothing', 'The answer is an empty list.', true], ['A 0', 'There is no node with a value.'], ['The root', 'There is none.']) });
          push(null, { say: 'The answer is empty.', pseudoLine: 2, cppLine: 17, result: [] });
          return steps;
        }
        line = [0];
        push(null, { say: `The small numbers show the columns. The root ${root[0]} stands in column 0.`, pseudoLine: [1, 3], cppLine: [14, 19, 20] });
        while (line.length) {
          const i = line.shift();
          const c = colOf(i);
          const old = seen.get(c);
          if (asks < 3 && (old !== undefined || asks < 1)) {
            asks++;
            push(i, { say: `${root[i]} comes, in column ${c}.`, pseudoLine: [4, 5], cppLine: [21, 22, 23, 24], ask: old === undefined ? ask(`Column ${c} is still empty. What happens?`, [`Write ${root[i]} there`, 'So far it is the lowest in this column.', true], ['Wait for a lower node', 'A lower one will simply write over it.'], ['Skip the node', 'Then it would be missing if nothing comes below.']) : ask(`Column ${c} holds ${root[old]}. What happens?`, [`${root[i]} replaces ${root[old]}`, 'What comes later is lower, or further right on the same level.', true], [`${root[old]} stays`, 'That would be the view from above.'], ['Both stay', 'Each column shows one node.']) });
          }
          seen.set(c, i);
          push(i, { say: old === undefined ? `Write ${root[i]} into column ${c}.` : `${root[i]} replaces ${root[old]} in column ${c}.`, pseudoLine: 6, cppLine: 25 });
          const kids = [2 * i + 1, 2 * i + 2].filter((k) => has(root, k));
          line.push(...kids);
          if (kids.length) push(i, { say: `Add ${kids.map((k) => `${root[k]} with column ${colOf(k)}`).join(' and ')}.`, pseudoLine: 7, cppLine: [26, ...(kids.some((k) => k % 2) ? [27] : []), 29, ...(kids.some((k) => k % 2 === 0) ? [30] : [])] });
        }
        const result = kept().map((c) => root[seen.get(c)]);
        push(null, { say: `From left to right you see ${result.join(', ')}.`, pseudoLine: 8, cppLine: [33, 34, 36], result });
        return steps;
      }
    }
  ],
  slips: [
    'Listing just the leaves. An inner node can be seen, and a leaf can be hidden.',
    'Writing only when the column is empty.',
    'Using a recursive walk without storing the rows.'
  ],
  quiz: [
    {
      q: 'A node has two children, and nothing else is below it. Is it seen from below?',
      choices: [
        { text: 'It is, if no other node stands lower in its column', why: 'Its children stand in the columns beside it.', right: true },
        { text: 'It never is', why: 'Its children do not cover its column.' },
        { text: 'It always is', why: 'A node from another part of the tree may stand below it.' }
      ]
    },
    {
      q: 'Does the view from below always have as many nodes as the view from above?',
      choices: [
        { text: 'It does', why: 'Both show one node for each column.', right: true },
        { text: 'It has more', why: 'The columns are the same.' },
        { text: 'It depends on the tree', why: 'The number of columns is the same in both.' }
      ]
    },
    {
      q: 'When are both views equal?',
      choices: [
        { text: 'When every column has a single node', why: 'Then the highest is the lowest.', right: true },
        { text: 'When the tree is full', why: 'A full tree with three levels has three nodes in the middle column.' },
        { text: 'When all values are different', why: 'It is about places, not values.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Each node is visited once, and each write into the sorted map takes about $\\log n$ steps.',
    space: '$O(n)$',
    spaceExplain: 'The queue and the map.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bottom-view-of-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/bottom-view-of-binary-tree'
  }
};
