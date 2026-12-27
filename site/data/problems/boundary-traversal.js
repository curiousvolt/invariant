// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const isLeaf = (a, i) => !has(a, 2 * i + 1) && !has(a, 2 * i + 2);
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure boundary(root):',
  '  answer = [root.val], unless root is a leaf',
  '  node = root.left',
  '  while node is not null:',
  '    if node is not a leaf: append node.val to answer',
  '    node = node.left, or node.right if there is no left child',
  '  addLeaves(root, answer)',
  '  back = empty list, node = root.right',
  '  while node is not null:',
  '    if node is not a leaf: append node.val to back',
  '    node = node.right, or node.left if there is no right child',
  '  append back, reversed, to answer',
  '  return answer',
  '',
  'procedure addLeaves(node, answer):',
  '  if node is null: return',
  '  if node is a leaf: append node.val to answer',
  '  addLeaves(node.left, answer), addLeaves(node.right, answer)'
];

export default {
  slug: 'boundary-traversal',
  topic: 'binary-trees',
  title: 'Boundary Traversal',
  summary: 'Walk once around the edge of a binary tree, against the clock: the root, the left edge downwards, all leaves from left to right, and the right edge upwards. Each node is listed once. The tree has at least one node.',
  defaultInput: { root: [1, 2, 3, 4, 5, null, 6, null, null, 7, 8, null, null, 9] },
  extraInputs: [{ root: [7] }, { root: [1, 2] }, { root: [1, null, 2, null, null, 3, 4] }, { root: [3, 1, 8] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 14; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.7 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const edge = (i, first, second) => {
      const out = [];
      while (has(root, i)) {
        if (!isLeaf(root, i)) out.push(root[i]);
        i = has(root, 2 * i + first) ? 2 * i + first : 2 * i + second;
      }
      return out;
    };
    const leaves = (i) => (!has(root, i) ? [] : isLeaf(root, i) ? [root[i]] : [...leaves(2 * i + 1), ...leaves(2 * i + 2)]);
    return [...(isLeaf(root, 0) ? [] : [root[0]]), ...edge(1, 1, 2), ...leaves(0), ...edge(2, 2, 1).reverse()];
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int number = 0;',
    'TreeNode* grow(int depth) { if (!depth || (number && rand() % 4 == 0)) return nullptr; TreeNode* x = new TreeNode(++number); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void all(TreeNode* x, vector<int>& w, bool l, bool r) {',
    '  if (!x) return;',
    '  bool leaf = !x->left && !x->right;',
    '  if (l || leaf) w.push_back(x->val);',
    '  all(x->left, w, l, r && !x->right && !l);',
    '  all(x->right, w, l && !x->left, r);',
    '  if (r && !l && !leaf) w.push_back(x->val);',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    number = 0;',
    '    TreeNode* root = grow(5);',
    '    vector<int> want = {root->val};',
    '    all(root->left, want, true, false);',
    '    all(root->right, want, false, true);',
    '    if (boundary(root) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The edge of a tree looks like one line. For the program it is three separate walks that must not step on each other.',
    uses: [
      { title: 'Splitting a task', detail: 'Three simple parts are easier to get right than one clever walk with many exceptions.' },
      { title: 'Counting corners once', detail: 'Whoever stands at a corner belongs to two edges. Decide who counts them.' }
    ]
  },
  story: {
    title: 'A walk along the fence',
    text: 'Go around a garden along the fence. You start at the gate, the root, and walk down along the left side. At the bottom you pass all the leaves from left to right. Then you go up along the right side to the gate. The posts at the corners are the difficulty: the lowest node of the left edge is a leaf, and so is the lowest one of the right edge. Let the leaves take them, and leave them out on both sides.'
  },
  guessFirst: {
    question: 'Which nodes would be listed twice if you did not take care?',
    choices: ['The lowest nodes of both edges', 'All leaves', 'All nodes in the middle'],
    correctIndex: 0,
    explanation: 'They are at the end of an edge and are leaves at the same time.'
  },
  onlyOneNote: 'One recursive walk can do it all if each call knows whether its node is on the left or on the right edge. The three parts are easier to read.',
  approaches: [
    {
      id: 'three-parts',
      name: 'Left edge, leaves, right edge',
      wasteful: null,
      idea: 'Walk down the left edge and skip the leaf. List all leaves from left to right. Walk down the right edge, skip the leaf, and add it in reverse.',
      hasCallStack: false,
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
        'bool isLeaf(TreeNode* node) {',
        '    return node->left == nullptr && node->right == nullptr;',
        '}',
        '',
        'void addLeaves(TreeNode* node, vector<int>& answer) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    if (isLeaf(node)) {',
        '        answer.push_back(node->val);',
        '    }',
        '    addLeaves(node->left, answer);',
        '    addLeaves(node->right, answer);',
        '}',
        '',
        'vector<int> boundary(TreeNode* root) {',
        '    vector<int> answer;',
        '    if (!isLeaf(root)) {',
        '        answer.push_back(root->val);',
        '    }',
        '    TreeNode* node = root->left;',
        '    while (node != nullptr) {',
        '        if (!isLeaf(node)) {',
        '            answer.push_back(node->val);',
        '        }',
        '        node = node->left != nullptr ? node->left : node->right;',
        '    }',
        '    addLeaves(root, answer);',
        '    vector<int> back;',
        '    node = root->right;',
        '    while (node != nullptr) {',
        '        if (!isLeaf(node)) {',
        '            back.push_back(node->val);',
        '        }',
        '        node = node->right != nullptr ? node->right : node->left;',
        '    }',
        '    for (int i = (int)back.size() - 1; i >= 0; i--) {',
        '        answer.push_back(back[i]);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which parts make up the edge?',
          answer: 'The root, the left edge, the leaves, and the right edge from below.',
          choices: [
            { text: 'Root, left edge, leaves, right edge upwards', why: 'In this order you go around once.', right: true },
            { text: 'The first and the last node of each level', why: 'Leaves in the middle would be missing.' },
            { text: 'Only the leaves', why: 'The two sides belong to it too.' }
          ],
          code: ['the root', 'the left edge, downwards', 'the leaves, left to right', 'the right edge, upwards'],
          added: [0, 1, 2, 3]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you walk down the left edge?',
          answer: 'Go left. If there is no left child, go right.',
          choices: [
            { text: 'Left if possible, otherwise right', why: 'So you stay as far left as you can.', right: true },
            { text: 'Always left, and stop if there is none', why: 'The edge may go on to the right.' },
            { text: 'Left and right in turn', why: 'That leads through the middle.' }
          ],
          code: ['answer = [root.val]', 'from root.left: go down, left if possible', 'add all leaves', 'from root.right: go down, right if possible', 'add this in reverse'],
          added: [1, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'On the left edge you meet a leaf. What do you do?',
          answer: 'Skip it. The leaves come later, all together.',
          choices: [
            { text: 'Skip it', why: 'It will be listed with the leaves.', right: true },
            { text: 'List it', why: 'Then it would appear twice.' },
            { text: 'Go back up', why: 'The edge just ends here.' }
          ],
          code: ['answer = [root.val]', 'from root.left: go down, left if possible, add all but leaves', 'add all leaves', 'from root.right: go down, right if possible, collect all but leaves', 'add these in reverse'],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why a list `back` for the right edge?',
          answer: 'You walk it downwards, but it must be listed upwards.',
          choices: [
            { text: 'To reverse the order at the end', why: 'In a tree you cannot walk up.', right: true },
            { text: 'To count its nodes', why: 'The number is not needed.' },
            { text: 'To compare it with the left edge', why: 'They have nothing to do with each other.' }
          ],
          code: [...plan.slice(0, 7), plan[7], '  collect the right edge without its leaf in back', plan[11], plan[12]],
          added: [0, 1, 2, 3, 4, 5, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'How are the leaves found in the right order?',
          answer: 'With a recursive walk that goes left before right.',
          choices: [
            { text: 'Left side first, then right side', why: 'Then leaves come from left to right, at any depth.', right: true },
            { text: 'Level by level', why: 'A leaf further up on the right would come too early.' },
            { text: 'Right side first', why: 'That gives them from right to left.' }
          ],
          code: plan,
          added: [6, 14, 15, 16, 17]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The tree is a single node. Why must the root be left out at the start?',
          answer: 'It is a leaf too and will come with the leaves.',
          choices: [
            { text: 'Otherwise it would be listed twice', why: '`addLeaves` finds it.', right: true },
            { text: 'It is not on the edge', why: 'It is.' },
            { text: 'The answer must be empty', why: 'It must hold this one node.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const answer = [];
        const back = [];
        const done = [];
        let asks = 0;
        const push = (i, o, showBack = false) => steps.push({ items: [], graph: draw(root, { active: i === null ? [] : [`t${i}`], done: done.map((x) => `t${x}`) }), trays: [tray('answer', answer), ...(showBack ? [tray('back (right edge)', back)] : [])], vars: {}, ...o });
        if (isLeaf(root, 0)) {
          push(0, { say: `The root ${root[0]} is a leaf. It is left for the leaves.`, pseudoLine: 1, cppLine: 27, ask: ask('The tree is a single node. How often is it listed?', ['Once', 'It comes with the leaves.', true], ['Twice, as root and as leaf', 'Each node is listed once.'], ['Not at all', 'It is on the edge.']) });
        } else {
          answer.push(root[0]);
          done.push(0);
          push(0, { say: `Start with the root ${root[0]}.`, pseudoLine: 1, cppLine: [26, 27, 28] });
        }
        const walk = (i, first, second, list, right) => {
          const [lines, cpp] = right ? [[8, 9, 10], [40, 41, 42, 44]] : [[3, 4, 5], [31, 32, 33, 35]];
          if (!has(root, i)) push(null, { say: `There is no ${right ? 'right' : 'left'} side.`, pseudoLine: right ? [7, 8] : [2, 3], cppLine: right ? [38, 39, 40] : [30, 31] }, right);
          while (has(root, i)) {
            const leaf = isLeaf(root, i);
            const next = has(root, 2 * i + first) ? 2 * i + first : 2 * i + second;
            const o = { say: `On the ${right ? 'right' : 'left'} edge: ${root[i]}.`, pseudoLine: [lines[0], lines[1]], cppLine: [cpp[0], cpp[1]] };
            if (asks < 3 && (leaf ? asks < 3 : asks < (right ? 2 : 1))) {
              asks++;
              o.ask = ask(`${root[i]} is on the ${right ? 'right' : 'left'} edge and has ${leaf ? 'no children' : 'children'}. What happens?`, [right ? 'Collect it for later' : 'List it now', leaf ? 'As a leaf it is listed with the leaves.' : right ? 'The right edge is listed from below, so it must wait.' : 'It is no leaf, so nobody else will list it.', !leaf], ['Skip it', leaf ? 'As a leaf it is listed with the leaves.' : 'Then it would be missing.', leaf], ['Go back to the root', 'The walk goes down only.']);
            }
            push(i, o, right);
            if (!leaf) {
              list.push(root[i]);
              done.push(i);
            }
            push(i, { say: leaf ? `${root[i]} is a leaf. Skip it, the edge ends here.` : `${right ? 'Collect' : 'List'} ${root[i]}. Go on to ${root[next]}.`, pseudoLine: [lines[1], lines[2]], cppLine: leaf ? [cpp[1], cpp[3]] : cpp.slice(1) }, right);
            i = next;
          }
        };
        walk(1, 1, 2, answer, false);
        push(null, { say: 'Now all leaves, from left to right.', pseudoLine: 6, cppLine: 37 });
        const leaves = (i) => {
          if (!has(root, i)) return;
          if (isLeaf(root, i)) {
            answer.push(root[i]);
            done.push(i);
            push(i, { say: `${root[i]} is a leaf. List it.`, pseudoLine: [14, 16], cppLine: [14, 18, 19] });
          }
          leaves(2 * i + 1);
          leaves(2 * i + 2);
        };
        leaves(0);
        walk(2, 2, 1, back, true);
        answer.push(...[...back].reverse());
        push(null, { say: back.length ? `Add the right edge from below: ${[...back].reverse().join(', ')}.` : 'The right edge adds nothing more.', pseudoLine: 11, cppLine: back.length ? [46, 47] : 46 }, true);
        push(null, { say: `Once around: ${answer.join(', ')}.`, pseudoLine: 12, cppLine: 49, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Listing the lowest nodes of the edges twice.',
    'Stopping on the left edge when there is no left child, though there is a right one.',
    'Listing the right edge downwards.'
  ],
  quiz: [
    {
      q: 'The root has only a left child. What is the right edge?',
      choices: [
        { text: 'Empty', why: 'It begins at `root.right`, and there is nothing.', right: true },
        { text: 'The same as the left edge', why: 'Then nodes would be listed twice.' },
        { text: 'The root', why: 'The root is listed at the start.' }
      ]
    },
    {
      q: 'Which nodes are not on the edge?',
      choices: [
        { text: 'Inner nodes that are on neither side', why: 'They have children and are covered from both sides.', right: true },
        { text: 'All nodes of the middle level', why: 'Its first and last node may be on an edge.' },
        { text: 'The leaves', why: 'All leaves belong to it.' }
      ]
    },
    {
      q: 'How long does the walk down one edge take?',
      choices: [
        { text: 'At most as many steps as the tree is high', why: 'Each step goes one level down.', right: true },
        { text: 'As many steps as there are nodes', why: 'Only one node per level is passed.' },
        { text: 'As many steps as there are leaves', why: 'The leaves are found in another walk.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Finding the leaves visits every node once. The two edges are shorter.',
    space: '$O(n)$',
    spaceExplain: 'The answer, the collected right edge and the open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/boundary-traversal',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/boundary-traversal-of-a-binary-tree'
  }
};
