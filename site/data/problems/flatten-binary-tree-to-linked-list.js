// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
// Every node keeps its place on the picture, only the arrows change: L for left, R for right.
const spot = (i) => {
  const row = Math.floor(Math.log2(i + 1));
  return { x: ((i + 1 - 2 ** row + 0.5) / 2 ** row) * 100, y: 10 + 40 * row };
};

const plan = [
  'procedure flatten(root):',
  '  node = root',
  '  while node is not null:',
  '    if node.left is not null:',
  '      last = node.left',
  '      while last.right is not null: last = last.right',
  '      last.right = node.right',
  '      node.right = node.left',
  '      node.left = null',
  '    node = node.right'
];

export default {
  slug: 'flatten-binary-tree-to-linked-list',
  topic: 'binary-trees',
  title: 'Flatten Binary Tree to Linked List',
  summary: 'Turn a binary tree into a chain without new nodes. The chain uses only the `right` pointers, all `left` pointers become `null`, and the order is node, left side, right side (preorder).',
  defaultInput: { root: [1, 2, 5, 3, 4, null, 6] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, 2, null, 3] }, { root: [1, null, 2, null, null, null, 3] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 7; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.8 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const pre = (i) => (has(root, i) ? [root[i], ...pre(2 * i + 1), ...pre(2 * i + 2)] : []);
    return pre(0);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void pre(TreeNode* x, std::vector<TreeNode*>& w) { if (!x) return; w.push_back(x); pre(x->left, w); pre(x->right, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(7);',
    '    std::vector<TreeNode*> want;',
    '    pre(root, want);',
    '    flatten(root);',
    '    TreeNode* x = root;',
    '    for (TreeNode* w : want) { if (x != w || x->left) return 1; x = x->right; }',
    '    if (x) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You turn a tree into a chain, and you need nothing but one more pointer.',
    uses: [
      { title: 'Rebuilding in place', detail: 'Moving pointers in the right order saves copying everything.' },
      { title: 'Reading in order', detail: 'A chain can be read one after another without a stack.' }
    ]
  },
  story: {
    title: 'Slip the left side in between',
    text: 'You stand at a node with a left side and a right side. In the chain the whole left side must come before the right side. So look for the last one of the left side: go left once, and then right as long as you can. Tie the right side to it. Now the left side can move over to the right as a whole, and the left hand of your node is free. Take one step to the right and do the same again.'
  },
  guessFirst: {
    question: 'Which node of the left side comes last in the order node, left, right?',
    choices: ['The one you reach by always going right', 'The lowest one', 'The one furthest left'],
    correctIndex: 0,
    explanation: 'The right side always comes last, and the right side of that one too.'
  },
  onlyOneNote: 'You can also walk through the tree in the reverse order (right, left, node) and tie each node to the one before. That is short, but needs a call stack.',
  approaches: [
    {
      id: 'slip-in-the-left-side',
      name: 'Slip the left side in between',
      wasteful: null,
      idea: 'For each node with a left side: hang the right side onto the last node of the left side, then move the left side over to the right.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'void flatten(TreeNode* root) {',
        '    TreeNode* node = root;',
        '    while (node != nullptr) {',
        '        if (node->left != nullptr) {',
        '            TreeNode* last = node->left;',
        '            while (last->right != nullptr) {',
        '                last = last->right;',
        '            }',
        '            last->right = node->right;',
        '            node->right = node->left;',
        '            node->left = nullptr;',
        '        }',
        '        node = node->right;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'In which order must the chain run?',
          answer: 'The node, then its left side, then its right side.',
          choices: [
            { text: 'Node, left side, right side', why: 'That is preorder.', right: true },
            { text: 'Left side, node, right side', why: 'That is inorder.' },
            { text: 'Level by level', why: 'Then neighbours would come before children.' }
          ],
          code: ['chain: node, then all of its left side, then all of its right side'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Walk along the chain and fix each node.',
          choices: [
            { text: 'Fix the node, step to the right', why: 'Behind you the chain is finished.', right: true },
            { text: 'Fix the node, step to the left', why: 'After fixing there is nothing on the left.' },
            { text: 'Fix only the root', why: 'Later nodes can have left sides too.' }
          ],
          code: ['node = root', 'while node is not null:', '  put the left side of node in front of its right side', '  node = node.right'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where does the right side go?',
          answer: 'Behind the last node of the left side.',
          choices: [
            { text: 'Behind the last node of the left side', why: 'Then the order is right.', right: true },
            { text: 'Behind the left child', why: 'The left child may have a right side of its own.' },
            { text: 'To the left of the node', why: 'All left pointers must become empty.' }
          ],
          code: [plan[0], plan[1], plan[2], '    last = the last node of the left side', plan[6], plan[7], plan[8], plan[9]],
          added: [3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `last.right` set before `node.right`?',
          answer: 'Otherwise the right side would be lost.',
          choices: [
            { text: 'To keep hold of the right side', why: '`node.right` is the only pointer to it.', right: true },
            { text: 'To find `last`', why: 'It has been found already.' },
            { text: 'The order does not matter', why: 'After `node.right = node.left` the old right side cannot be reached any more.' }
          ],
          code: [plan[0], plan[1], plan[2], '    last = node.left', '    while last.right is not null: last = last.right', plan[6], plan[7], plan[8], plan[9]],
          added: [3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is there something to do at a node?',
          answer: 'Only if it has a left side.',
          choices: [
            { text: 'If it has a left child', why: 'Otherwise the chain just goes on to the right.', right: true },
            { text: 'If it has a right child', why: 'With only a left child it must be moved too.' },
            { text: 'Always', why: 'Without a left child, `last` would be empty.' }
          ],
          code: plan,
          added: [3, 4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the node has no right side?',
          answer: 'Then `last.right` becomes `null`, and all is well.',
          choices: [
            { text: 'Nothing special', why: 'The chain ends there for now.', right: true },
            { text: 'The loop must stop', why: 'The left side still has to be moved.' },
            { text: 'It needs an extra test', why: 'Copying `null` does no harm.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const L = new Map();
        const R = new Map();
        const ids = root.map((_, i) => i).filter((i) => has(root, i));
        ids.forEach((i) => {
          if (has(root, 2 * i + 1)) L.set(i, 2 * i + 1);
          if (has(root, 2 * i + 2)) R.set(i, 2 * i + 2);
        });
        const done = [];
        let asks = 0;
        const push = (pointers, active, o) => steps.push({ items: [], graph: { layout: 'free', directed: true, nodes: ids.map((i) => ({ id: `t${i}`, val: root[i], ...spot(i) })), edges: [...[...L].map(([from, to]) => ({ from: `t${from}`, to: `t${to}`, label: 'L', tone: 'faded' })), ...[...R].map(([from, to]) => ({ from: `t${from}`, to: `t${to}`, label: 'R', tone: 'sage' }))], pointers: Object.fromEntries(Object.entries(pointers).map(([k, v]) => [k, `t${v}`])), active: active.map((x) => `t${x}`), done: done.map((x) => `t${x}`) }, vars: {}, ...o });
        if (!root.length) {
          push({}, [], { say: 'There is no node.', pseudoLine: [1, 2], cppLine: [8, 9], ask: ask('What does the loop do?', ['It does not run', '`node` is null at once.', true], ['It runs once', 'There is no node to fix.'], ['It never ends', 'The condition is false at the start.']) });
          push({}, [], { say: 'Nothing to do.', pseudoLine: 2, cppLine: 9, result: [] });
          return steps;
        }
        let node = 0;
        push({ node }, [0], { say: `Start at the root ${root[0]}. L marks left pointers, R right ones.`, pseudoLine: 1, cppLine: 8 });
        while (node !== undefined) {
          if (L.has(node)) {
            let last = L.get(node);
            push({ node, last }, [node, last], { say: `${root[node]} has a left side. Look for its last node, from ${root[last]} on.`, pseudoLine: [3, 4], cppLine: [10, 11] });
            while (R.has(last)) {
              last = R.get(last);
              push({ node, last }, [node, last], { say: `Further right: ${root[last]}.`, pseudoLine: 5, cppLine: [12, 13] });
            }
            const old = R.get(node);
            const o = { say: `${root[last]} is the last one of the left side.`, pseudoLine: 5, cppLine: 12 };
            if (asks < 2) {
              asks++;
              o.ask = old === undefined ? ask(`${root[node]} has no right side. What happens now?`, [`The left side moves over to the right`, `${root[node]} then goes on to ${root[L.get(node)]}.`, true], ['Nothing', 'The left pointer must become empty.'], [`${root[last]} points back to ${root[node]}`, 'That would make a circle.']) : ask(`Who gets the right side of ${root[node]}, which starts with ${root[old]}?`, [`${root[last]}, as its new right side`, 'So it comes right after the whole left side.', true], [`${root[last]}, as its new left side`, 'The chain uses only right pointers.'], ['Nobody, it is dropped', 'All nodes must stay in the chain.']);
            }
            push({ node, last }, [last], o);
            if (old !== undefined) {
              R.set(last, old);
              push({ node, last }, [last, old], { say: `${root[last]} now goes on to ${root[old]}.`, pseudoLine: 6, cppLine: 15 });
            } else push({ node, last }, [last], { say: `The right side of ${root[node]} is empty, so ${root[last]} still ends the chain.`, pseudoLine: 6, cppLine: 15 });
            R.set(node, L.get(node));
            L.delete(node);
            push({ node }, [node, R.get(node)], { say: `${root[node]} now goes right to ${root[R.get(node)]}. Its left pointer is empty.`, pseudoLine: [7, 8], cppLine: [16, 17] });
          } else {
            const o = { say: `${root[node]} has no left side.`, pseudoLine: 3, cppLine: 10 };
            if (!asks) {
              asks++;
              o.ask = ask('What is to be done here?', ['Nothing, take a step to the right', 'The chain is right at this node.', true], ['Look for the last node', 'There is no left side to look in.'], ['Move the right side to the left', 'The chain uses right pointers.']);
            }
            push({ node }, [node], o);
          }
          done.push(node);
          node = R.get(node);
          push(node === undefined ? {} : { node }, node === undefined ? [] : [node], { say: node === undefined ? 'The chain ends here.' : `Step to the right, to ${root[node]}.`, pseudoLine: 9, cppLine: 19 });
        }
        const result = [];
        for (let x = 0; x !== undefined; x = R.get(x)) result.push(root[x]);
        push({}, [], { say: `The chain: ${result.join(', ')}.`, pseudoLine: 2, cppLine: 9, result });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `node.left = null`. Then the tree still has left pointers.',
    'Moving the left side over before the right side is saved.',
    'Hanging the right side onto the left child instead of the last node of the left side.'
  ],
  quiz: [
    {
      q: 'Why is it $O(n)$ in spite of the inner loop?',
      choices: [
        { text: 'Each right pointer is followed at most twice', why: 'Once in search of `last`, once by `node`.', right: true },
        { text: 'The inner loop has at most two steps', why: 'It can be long.' },
        { text: 'It is $O(n^2)$', why: 'After a move that part is no longer a left side, so it is not searched again.' }
      ]
    },
    {
      q: 'What does a chain look like that goes only to the left, like $1, 2, 3$?',
      choices: [
        { text: 'The same order, but to the right', why: 'Each node moves its left side over.', right: true },
        { text: '$3, 2, 1$', why: 'The node comes before its left side.' },
        { text: 'It stays as it is', why: 'Left pointers must be empty.' }
      ]
    },
    {
      q: 'Are new nodes made?',
      choices: [
        { text: 'None', why: 'Only pointers change.', right: true },
        { text: 'One for each node', why: 'That would be a copy.' },
        { text: 'One at the start', why: 'The root is the start.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each pointer is followed only a few times.',
    space: '$O(1)$',
    spaceExplain: 'Two pointers, no stack.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/flatten-binary-tree-to-linked-list',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/flatten-binary-tree-to-linked-list'
  }
};
