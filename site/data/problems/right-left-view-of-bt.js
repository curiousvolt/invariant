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

const plan = [
  'procedure sideView(root, fromRight):',
  '  view = empty list',
  '  look(root, 0, fromRight, view)',
  '  return view',
  '',
  'procedure look(node, level, fromRight, view):',
  '  if node is null: return',
  '  if size of view = level: append node.val to view',
  '  near = node.right if fromRight, else node.left',
  '  far = the other child',
  '  look(near, level + 1, fromRight, view)',
  '  look(far, level + 1, fromRight, view)'
];

export default {
  slug: 'right-left-view-of-bt',
  topic: 'binary-trees',
  title: 'Right/Left View of BT',
  summary: 'Look at a binary tree from the side. On each level you see only one node: the last one if you stand on the right, the first one if you stand on the left. List what you see, from top to bottom. `fromRight` tells where you stand.',
  defaultInput: { root: [1, 2, 3, 4, 5, null, 6, 7], fromRight: true },
  extraInputs: [{ root: [7], fromRight: true }, { root: [], fromRight: false }, { root: [1, 2, 3, 4, 5, null, 6, 7], fromRight: false }, { root: [1, 2, null, null, 3], fromRight: true }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 11; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.7 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root, fromRight: Math.random() < 0.5 };
  },
  expected({ root, fromRight }) {
    const out = [];
    for (let from = 0; from < root.length; from = 2 * from + 1) out.push(root.slice(from, 2 * from + 1).filter((x) => x !== null).at(fromRight ? -1 : 0));
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, size_t d, vector<vector<int>>& w) { if (!x) return; if (w.size() == d) w.push_back({}); w[d].push_back(x->val); walk(x->left, d + 1, w); walk(x->right, d + 1, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(6);',
    '    vector<vector<int>> w;',
    '    walk(root, 0, w);',
    '    vector<int> l, r;',
    '    for (auto& row : w) { l.push_back(row.front()); r.push_back(row.back()); }',
    '    if (sideView(root, false) != l || sideView(root, true) != r) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can find the last node of each level without walking through the levels. It is enough to turn the walk around.',
    uses: [
      { title: 'First time on a level', detail: 'Comparing the depth with the length of the answer tells you whether a level is new. This trick is used often.' },
      { title: 'One program for two tasks', detail: 'Left and right are mirror images. A single switch covers both.' }
    ]
  },
  story: {
    title: 'The near side first',
    text: 'You stand on the right of the tree and look at it. On each level the rightmost node hides all the others. So walk through the tree, but always go to the near side first. Whenever you reach a level where you have never been, the node there is the one you see. When you come to this level again later, you come from further away, and that node is hidden.'
  },
  guessFirst: {
    question: 'You stand on the right. Can you see a node that is in the left half of the tree?',
    choices: ['You can, if the right half is not as deep', 'You never can', 'Only the root'],
    correctIndex: 0,
    explanation: 'Below the end of the right half nothing hides the left one any more.'
  },
  onlyOneNote: 'You can also walk level by level with a queue and take the last or the first node of each level.',
  approaches: [
    {
      id: 'near-side-first',
      name: 'Go to the near side first',
      wasteful: null,
      idea: 'Walk recursively, near side first, and pass the level along. If the list holds as many values as the level number, nobody was here before. Add the node.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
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
        'void look(TreeNode* node, int level, bool fromRight, vector<int>& view) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    if ((int)view.size() == level) {',
        '        view.push_back(node->val);',
        '    }',
        '    TreeNode* near = fromRight ? node->right : node->left;',
        '    TreeNode* far = fromRight ? node->left : node->right;',
        '    look(near, level + 1, fromRight, view);',
        '    look(far, level + 1, fromRight, view);',
        '}',
        '',
        'vector<int> sideView(TreeNode* root, bool fromRight) {',
        '    vector<int> view;',
        '    look(root, 0, fromRight, view);',
        '    return view;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you see from the right?',
          answer: 'The last node of each level.',
          choices: [
            { text: 'One node per level, the last', why: 'It hides the others on its level.', right: true },
            { text: 'All right children', why: 'A left child can be last on its level.' },
            { text: 'The right half of the tree', why: 'Most of it hides behind the nodes at the edge.' }
          ],
          code: ['for each level, keep the node on the near side'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'A visit to each node, near side before far side.',
          choices: [
            { text: 'Visit the node, then near, then far', why: 'So the first one on each level is the one you see.', right: true },
            { text: 'Visit the node, then far, then near', why: 'Then the last one would be the one you see.' },
            { text: 'Visit only the near side', why: 'The far side may go deeper.' }
          ],
          code: ['look(node):', '  look at node', '  look(near child)', '  look(far child)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What must a visit know about its node?',
          answer: 'Its level.',
          choices: [
            { text: 'The level', why: 'It grows by one with each call.', right: true },
            { text: 'The column', why: 'From the side only the height matters.' },
            { text: 'The parent', why: 'It is not needed.' }
          ],
          code: ['look(node, level):', '  if nobody was on this level before: note node.val', '  look(near child, level + 1)', '  look(far child, level + 1)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you know which levels have been seen?',
          answer: 'By the length of the answer.',
          choices: [
            { text: 'The length of `view`', why: 'It holds one value for each level seen so far.', right: true },
            { text: 'A second list of levels', why: 'The answer itself tells you.' },
            { text: 'The number of nodes visited', why: 'Many of them are hidden.' }
          ],
          code: [...plan.slice(0, 6), '  if this level is new: append node.val to view', ...plan.slice(8)],
          added: [0, 1, 2, 3, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: '`view` holds $3$ values. For which level is a node added?',
          answer: 'For level $3$.',
          choices: [
            { text: 'Level $3$', why: 'Levels $0$, $1$ and $2$ are done.', right: true },
            { text: 'Level $2$', why: 'It is filled already.' },
            { text: 'Level $4$', why: 'You cannot get there without passing level $3$.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Where does the walk stop?',
          answer: 'At missing nodes.',
          choices: [
            { text: 'At `null`', why: 'That also covers an empty tree.', right: true },
            { text: 'After the first leaf', why: 'Other parts may go deeper.' },
            { text: 'When a node is hidden', why: 'Something below it may be seen.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ root, fromRight }) {
        const steps = [];
        const view = [];
        const found = [];
        const stack = [];
        let asks = 0;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i === null || !has(root, i) ? [] : [`t${i}`], found: found.map((x) => `t${x}`) }), trays: [tray('view (one per level)', view)], callStack: [...stack], vars: {}, ...o });
        push(null, { say: `You stand on the ${fromRight ? 'right' : 'left'}. Start at the root, on level 0.`, pseudoLine: [1, 2], cppLine: [24, 25] });
        const look = (i, level) => {
          if (!has(root, i)) return;
          stack.push(`look(${root[i]}, ${level})`);
          const fresh = view.length === level;
          const o = { say: `${root[i]} is on level ${level}. The list holds ${view.length} ${view.length === 1 ? 'value' : 'values'}.`, pseudoLine: 7, cppLine: 14 };
          if (asks < 3 && ((level > 0 && (!fresh || asks < 1)) || root.length === 1)) {
            asks++;
            o.ask = ask(`Do you see ${root[i]}?`, ['You see it', fresh ? 'It is the first one on a new level.' : 'This level has a value already, from a node nearer to you.', fresh], ['It is hidden', fresh ? 'It is the first one on a new level.' : 'This level has a value already, from a node nearer to you.', !fresh], ['Only if it is a leaf', 'Leaf or not plays no role.']);
          }
          push(i, o);
          if (fresh) {
            view.push(root[i]);
            found.push(i);
            push(i, { say: `Level ${level} is new. Add ${root[i]}.`, pseudoLine: 7, cppLine: [14, 15] });
          } else {
            push(i, { say: `Level ${level} is done. ${root[i]} is hidden.`, pseudoLine: 7, cppLine: 14 });
          }
          const [near, far] = fromRight ? [2 * i + 2, 2 * i + 1] : [2 * i + 1, 2 * i + 2];
          if (has(root, near)) push(i, { say: `First the near side: ${root[near]}.`, pseudoLine: [8, 10], cppLine: [17, 19] });
          look(near, level + 1);
          if (has(root, far)) push(i, { say: `${has(root, near) ? 'Now' : `${root[i]} has no child on the near side. So`} the far side: ${root[far]}.`, pseudoLine: [9, 11], cppLine: [18, 20] });
          look(far, level + 1);
          stack.pop();
        };
        if (!root.length) push(null, { say: 'There is no node.', pseudoLine: 6, cppLine: [11, 12], ask: ask('What do you see?', ['Nothing', 'The list stays empty.', true], ['The root', 'There is none.'], ['A 0', 'There is no value to see.']) });
        look(0, 0);
        push(null, { say: view.length ? `From top to bottom you see ${view.join(', ')}.` : 'The list is empty.', pseudoLine: 3, cppLine: 26, result: [...view] });
        return steps;
      }
    }
  ],
  slips: [
    'Following only right children. Where the right side ends, the left one may go on.',
    'Going to the far side first. Then you get the view from the other side.',
    'Comparing the length with the level after the node has been added.'
  ],
  quiz: [
    {
      q: 'How many nodes do you see from the side?',
      choices: [
        { text: 'As many as there are levels', why: 'One on each.', right: true },
        { text: 'As many as there are right children', why: 'Several may be on one level, and all but one are hidden.' },
        { text: 'As many as there are leaves', why: 'Inner nodes are seen too.' }
      ]
    },
    {
      q: 'For which trees are both views the same?',
      choices: [
        { text: 'If each level has a single node', why: 'Then the first is the last.', right: true },
        { text: 'If the tree is full', why: 'From level $1$ on the ends of the levels differ.' },
        { text: 'For no tree', why: 'A chain looks the same from both sides.' }
      ]
    },
    {
      q: 'What does the queue version need more of on a full tree?',
      choices: [
        { text: 'Space, for it holds about a whole level', why: 'The recursive walk holds only one path.', right: true },
        { text: 'Time, for it visits nodes twice', why: 'Both visit each node once.' },
        { text: 'Nothing, they are equal', why: 'The last level of a full tree has about half of all nodes.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is visited once.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/right-left-view-of-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/left-and-right-views-of-a-binary-tree'
  }
};
