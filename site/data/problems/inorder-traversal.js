function parseTree(level) {
  if (!Array.isArray(level) || level.length === 0 || level[0] === null || level[0] === undefined) {
    return { root: null, nodes: [], edges: [] };
  }
  const nodes = [];
  const edges = [];
  const makeNode = (val) => {
    const node = { id: `t${nodes.length}`, val, left: null, right: null };
    nodes.push(node);
    return node;
  };
  const root = makeNode(level[0]);
  const queue = [root];
  let idx = 1;
  while (queue.length > 0 && idx < level.length) {
    const cur = queue.shift();
    if (idx < level.length && level[idx] !== null && level[idx] !== undefined) {
      cur.left = makeNode(level[idx]);
      edges.push({ from: cur.id, to: cur.left.id, side: 'L' });
      queue.push(cur.left);
    }
    idx++;
    if (idx < level.length && level[idx] !== null && level[idx] !== undefined) {
      cur.right = makeNode(level[idx]);
      edges.push({ from: cur.id, to: cur.right.id, side: 'R' });
      queue.push(cur.right);
    }
    idx++;
  }
  return { root, nodes, edges };
}

export default {
  slug: 'inorder-traversal',
  topic: 'binary-trees',
  title: 'Inorder Traversal',
  summary: 'List the values of a binary tree in the order: left side, then the node, then right side.',
  defaultInput: [1, 2, 3, 4, 5, null, 6],
  makeInput() {
    const target = 4 + Math.floor(Math.random() * 4);
    const used = new Set();
    const pickVal = () => {
      let v = 1 + Math.floor(Math.random() * 49);
      while (used.has(v)) v = 1 + Math.floor(Math.random() * 49);
      used.add(v);
      return v;
    };
    const root = { val: pickVal(), left: null, right: null, depth: 0 };
    const created = [root];
    while (created.length < target) {
      const open = created.filter((n) => n.depth < 2 && (!n.left || !n.right));
      const parent = open[Math.floor(Math.random() * open.length)];
      const child = { val: pickVal(), left: null, right: null, depth: parent.depth + 1 };
      if (!parent.left && !parent.right) {
        if (Math.random() < 0.5) parent.left = child;
        else parent.right = child;
      } else if (!parent.left) {
        parent.left = child;
      } else {
        parent.right = child;
      }
      created.push(child);
    }
    const level = [];
    const queue = [root];
    while (queue.length > 0) {
      const cur = queue.shift();
      if (!cur) {
        level.push(null);
      } else {
        level.push(cur.val);
        queue.push(cur.left);
        queue.push(cur.right);
      }
    }
    while (level.length > 0 && level[level.length - 1] === null) level.pop();
    return level;
  },
  expected(input) {
    const { root } = parseTree(input);
    const out = [];
    function walk(node) {
      if (!node) return;
      walk(node.left);
      out.push(node.val);
      walk(node.right);
    }
    walk(root);
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <optional>',
    '#include <queue>',
    '#include <vector>',
    'using namespace std;',
    'int main() {',
    '  auto build = [](const vector<optional<int>>& level) -> TreeNode* {',
    '    if (level.empty() || !level[0].has_value()) return nullptr;',
    '    TreeNode* root = new TreeNode(*level[0]);',
    '    queue<TreeNode*> q;',
    '    q.push(root);',
    '    size_t idx = 1;',
    '    while (!q.empty() && idx < level.size()) {',
    '      TreeNode* cur = q.front(); q.pop();',
    '      if (idx < level.size() && level[idx].has_value()) {',
    '        cur->left = new TreeNode(*level[idx]);',
    '        q.push(cur->left);',
    '      }',
    '      idx++;',
    '      if (idx < level.size() && level[idx].has_value()) {',
    '        cur->right = new TreeNode(*level[idx]);',
    '        q.push(cur->right);',
    '      }',
    '      idx++;',
    '    }',
    '    return root;',
    '  };',
    '  auto refInorder = [](auto& self, TreeNode* node, vector<int>& out) -> void {',
    '    if (!node) return;',
    '    self(self, node->left, out);',
    '    out.push_back(node->val);',
    '    self(self, node->right, out);',
    '  };',
    '  auto freeTree = [](auto& self, TreeNode* node) -> void {',
    '    if (!node) return;',
    '    self(self, node->left);',
    '    self(self, node->right);',
    '    delete node;',
    '  };',
    '  vector<vector<optional<int>>> fixed = {',
    '    {},',
    '    {7},',
    '    {1, 2, 3, 4, 5, nullopt, 6},',
    '    {1, nullopt, 2, nullopt, 3},',
    '    {1, 2, nullopt, 3, nullopt}',
    '  };',
    '  for (const auto& lv : fixed) {',
    '    TreeNode* root = build(lv);',
    '    vector<int> want;',
    '    refInorder(refInorder, root, want);',
    '    vector<int> got = inorderTraversal(root);',
    '    freeTree(freeTree, root);',
    '    if (got != want) return 1;',
    '  }',
    '  for (int t = 0; t < 150; ++t) {',
    '    int len = 1 + rand() % 15;',
    '    vector<optional<int>> lv(len);',
    '    lv[0] = rand() % 50;',
    '    for (int i = 1; i < len; ++i) {',
    '      if (rand() % 3 != 0) lv[i] = rand() % 50;',
    '    }',
    '    TreeNode* root = build(lv);',
    '    vector<int> want;',
    '    refInorder(refInorder, root, want);',
    '    vector<int> got = inorderTraversal(root);',
    '    freeTree(freeTree, root);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Inorder traversal reads a tree from left to right, turning something that branches into one simple list.',
    uses: [
      {
        title: 'Sorted order from a binary search tree',
        detail: 'In a binary search tree, smaller values are on the left of a node and bigger ones on the right. So an inorder walk lists them from smallest to biggest.'
      },
      {
        title: 'Reading maths trees',
        detail: 'A sum can be drawn as a tree with signs above numbers. An inorder walk reads it in the usual order, though you must add the brackets yourself.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Draw a tree so that everything on a node\'s left side stays left of it, and everything on its right side stays right. Now let every node drop straight down onto one line. Read the line from left to right: that is the inorder order.'
  },
  guessFirst: {
    question: 'A tree has $1$ at the top. Under it are $2$ on the left and $3$ on the right. $2$ has children $4$ and $5$, and $3$ has a right child $6$. You read it "left side, node, right side". Which number do you say first?',
    choices: [
      '$4$',
      '$1$',
      '$6$'
    ],
    correctIndex: 0,
    explanation: 'Before saying $1$ you must finish its left side, so go to $2$. Before $2$, go to $4$. $4$ has no left child, so it is said first.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'recursive',
      name: 'Recursive DFS',
      wasteful: null,
      idea: 'At each node, finish the whole left side first, write down the node\'s value, then finish the whole right side.',
      hasCallStack: true,
      pseudo: [
        'procedure inorder(node, out):',
        '  if node == null:',
        '    return',
        '  inorder(node.left, out)',
        '  append node.val to out',
        '  inorder(node.right, out)'
      ],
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
        'void dfs(TreeNode* node, vector<int>& out) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    dfs(node->left, out);',
        '    out.push_back(node->val);',
        '    dfs(node->right, out);',
        '}',
        '',
        'vector<int> inorderTraversal(TreeNode* root) {',
        '    vector<int> out;',
        '    dfs(root, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A node has a left branch and a right branch. In an inorder walk, when do you write down the node itself?',
          answer: 'After everything in its left branch and before anything in its right branch.',
          choices: [
            { text: 'Between the left branch and the right branch', why: 'Left side, then the node, then right side.', right: true },
            { text: 'After both branches', why: 'That order is called postorder.' },
            { text: 'Before both branches', why: 'That order is called preorder.' }
          ],
          code: [
            'visit left subtree, record this node, visit right subtree'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'You have a rule for one node. How do you handle the whole tree with it?',
          answer: 'Each child is the top of a smaller tree, so use the same rule on node.left and node.right.',
          choices: [
            { text: 'Use the same rule again on each child', why: 'Every branch is itself a tree.', right: true },
            { text: 'Write a separate rule for every level', why: 'You do not know how deep the tree is.' },
            { text: 'Use the rule on the top node only', why: 'The nodes further down would never be visited.' }
          ],
          code: [
            'procedure inorder(node):',
            '  inorder(node.left)',
            '  record node',
            '  inorder(node.right)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Many calls are running for different nodes. Where should the values go so their order is kept?',
          answer: 'Into one shared output list, added between the two calls. val is the number in a node.',
          choices: [
            { text: 'One shared list, added to between the two calls', why: 'The order of adding is the order of visiting.', right: true },
            { text: 'A new list in every call, then thrown away', why: 'The values would be lost.' },
            { text: 'One shared list, added to before both calls', why: 'That gives preorder.' }
          ],
          code: [
            'procedure inorder(node, out):',
            '  inorder(node.left, out)',
            '  append node.val to out',
            '  inorder(node.right, out)'
          ],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (call stack & output)',
          question: 'You are deep in the left branch. What remembers which nodes above are still waiting?',
          answer: 'The call stack, the computer\'s pile of unfinished calls. The list out holds the answer so far.',
          choices: [
            { text: 'The pile of unfinished calls', why: 'Each waiting call knows its own node and where to carry on.', right: true },
            { text: 'Each node keeps a note of its parent', why: 'These nodes have no link to a parent.' },
            { text: 'The output list', why: 'It only holds nodes already written down.' }
          ],
          code: [
            'procedure inorder(node, out):',
            '  stop if node is missing',
            '  inorder(node.left, out)',
            '  append node.val to out',
            '  inorder(node.right, out)'
          ],
          added: [1]
        },
        {
          label: '5. The decision (base case)',
          question: 'A call is given a missing child (null). What should it do?',
          answer: 'Return at once. There is nothing under a missing child.',
          choices: [
            { text: 'Return at once', why: 'There is no value to write and no child to visit.', right: true },
            { text: 'Write down $0$', why: 'That adds a number the tree does not have.' },
            { text: 'Stop the whole walk', why: 'Other parts of the tree still need visiting.' }
          ],
          code: [
            'procedure inorder(node, out):',
            '  if node == null:',
            '    return',
            '  inorder(node.left, out)',
            '  append node.val to out',
            '  inorder(node.right, out)'
          ],
          added: [1, 2]
        },
        {
          label: '6. The edges (empty tree & single leaf)',
          question: 'A leaf is a node with no children. What happens when the walk reaches one?',
          answer: 'Both child calls return at once, so only the leaf\'s value is added. An empty tree gives an empty list.',
          choices: [
            { text: 'Its value is added once', why: 'The two empty calls add nothing.', right: true },
            { text: 'Nothing is added, since it has no children', why: 'The leaf itself still has a value.' },
            { text: 'Its value is added twice, once for each side', why: 'The value is added at one place only, between the two calls.' }
          ],
          code: [
            'procedure inorder(node, out):',
            '  if node == null:',
            '    return',
            '  inorder(node.left, out)',
            '  append node.val to out',
            '  inorder(node.right, out)'
          ],
          added: [1, 2]
        }
      ],
      generateSteps(input) {
        const { root, nodes, edges } = parseTree(input);
        const steps = [];
        const callStack = [];
        const output = [];
        const done = new Set();

        // Build a `layout: 'tree'` graph with `side: 'L' | 'R'` on every edge and `active`/`done` node states.
        const makeGraph = ({ active = [], pointer = null, found = [] } = {}) => ({
          layout: 'tree',
          nodes: nodes.map((n) => ({ id: n.id, val: n.val, tag: n === root ? 'root' : '' })),
          edges: edges.map((e) => ({ ...e })),
          directed: false,
          pointers: pointer ? { node: pointer } : {},
          active,
          done: [...done],
          found
        });

        const outputTray = (activeIdx = []) => [
          {
            label: 'Inorder output',
            items: output.map((it) => ({ ...it })),
            active: activeIdx
          }
        ];

        steps.push({
          items: [],
          graph: makeGraph({ pointer: root ? root.id : null }),
          trays: outputTray(),
          callStack: [],
          say: root
            ? `Start at the top node, ${root.val}. The rule: left side, then the node, then the right side.`
            : 'The tree is empty, so return an empty list.',
          vars: { node: root ? root.val : 'null', visited: 0 },
          pseudoLine: 0,
          cppLine: [20, 21]
        });

        let asks = 0;

        function dfs(node) {
          if (!node) return;
          callStack.push(`inorder(${node.val})`);
          const asked = asks < 2;
          if (asked) asks++;

          steps.push({
            items: [],
            graph: makeGraph({ active: [node.id], pointer: node.id }),
            trays: outputTray(),
            callStack: [...callStack],
            say: asked
              ? `You have just arrived at ${node.val}.`
              : node.left
                ? `At ${node.val}: go to its left child (${node.left.val}) before writing down ${node.val}.`
                : `At ${node.val}: there is no left child, so the left side is already done.`,
            ...(asked && {
              ask: {
                q: `You have just arrived at ${node.val}. What happens first?`,
                choices: [
                  { text: 'Write this node down now', why: node.left ? 'Its left side has to be done first.' : 'There is no left side, so it is the node\'s turn.', right: !node.left },
                  { text: 'Go down to the left child', why: node.left ? 'The left side always comes before the node.' : 'This node has no left child.', right: Boolean(node.left) },
                  { text: 'Go down to the right child', why: 'The right side comes after the node.' }
                ]
              }
            }),
            vars: { node: node.val, left: node.left ? node.left.val : 'null', visited: output.length },
            pseudoLine: asked ? 0 : node.left ? 3 : [1, 2],
            cppLine: asked ? 10 : node.left ? 14 : [11, 12]
          });

          if (node.left) dfs(node.left);

          output.push({ id: `out-${node.id}`, val: node.val });
          done.add(node.id);
          const askAfter = asks < 4;
          if (askAfter) asks++;
          steps.push({
            items: [],
            graph: makeGraph({ active: [node.id], pointer: node.id }),
            trays: outputTray([output.length - 1]),
            callStack: [...callStack],
            say: `The left side of ${node.val} is done. Write ${node.val} in the output.`,
            ...(askAfter && {
              ask: {
                q: `${node.val} is now written down. What next?`,
                choices: [
                  { text: 'Go into its right side', why: node.right ? 'The right side comes after the node.' : `${node.val} has no right child.`, right: Boolean(node.right) },
                  { text: 'This call is done, so go back', why: node.right ? 'Its right side has not been visited yet.' : 'Left side, node and right side are all finished.', right: !node.right },
                  { text: 'Go down its left side once more', why: 'The left side is already finished.' }
                ]
              }
            }),
            vars: { node: node.val, recorded: node.val, visited: output.length },
            pseudoLine: 4,
            cppLine: 15
          });

          if (node.right) {
            steps.push({
              items: [],
              graph: makeGraph({ active: [node.id], pointer: node.id }),
              trays: outputTray(),
              callStack: [...callStack],
              say: `Now go to the right child of ${node.val}, which is ${node.right.val}.`,
              vars: { node: node.val, right: node.right.val, visited: output.length },
              pseudoLine: 5,
              cppLine: 16
            });
            dfs(node.right);
          }

          callStack.pop();
        }

        dfs(root);

        const result = output.map((it) => it.val);
        steps.push({
          items: [],
          graph: makeGraph({ found: nodes.map((n) => n.id) }),
          trays: outputTray(),
          callStack: [],
          say: `The walk is complete: [${result.join(', ')}].`,
          vars: { visited: result.length },
          pseudoLine: 0,
          cppLine: 22,
          result
        });

        return steps;
      }
    },
    {
      id: 'iterative',
      name: 'Iterative stack',
      wasteful: 'Recursion keeps the waiting nodes on the computer\'s call stack, which can run out of room on a very deep tree.',
      idea: 'Keep your own stack of waiting nodes. Go left as far as you can, pushing each node. Pop the top one, write it down, then move to its right child.',
      hasCallStack: false,
      pseudo: [
        'stack = [], out = []',
        'curr = root',
        'while curr != null or stack is not empty:',
        '  while curr != null:',
        '    push curr onto stack',
        '    curr = curr.left',
        '  curr = pop from stack',
        '  append curr.val to out',
        '  curr = curr.right',
        'return out'
      ],
      cpp: [
        '#include <vector>',
        '#include <stack>',
        'using namespace std;',
        '',
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'vector<int> inorderTraversal(TreeNode* root) {',
        '    vector<int> out;',
        '    stack<TreeNode*> st;',
        '    TreeNode* curr = root;',
        '    while (curr != nullptr || !st.empty()) {',
        '        while (curr != nullptr) {',
        '            st.push(curr);',
        '            curr = curr->left;',
        '        }',
        '        curr = st.top();',
        '        st.pop();',
        '        out.push_back(curr->val);',
        '        curr = curr->right;',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You must do the same walk without a function calling itself. What can stand in for the waiting calls?',
          answer: 'A stack of our own: push nodes while going left, pop one to write it down, then go right.',
          choices: [
            { text: 'A stack of nodes still waiting', why: 'The last one set aside is the first one needed again.', right: true },
            { text: 'One variable for the parent', why: 'Many nodes can be waiting at once.' },
            { text: 'A queue of nodes still waiting', why: 'A queue hands back the oldest first, which is the wrong one.' }
          ],
          code: [
            'slide left pushing nodes on a stack, pop and record, then move right'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'When is there still work to do?',
          answer: 'While curr, the node you are about to explore, exists, or the stack still holds waiting nodes.',
          choices: [
            { text: 'While there is a node to explore or one waiting', why: 'Either kind means something is not written yet.', right: true },
            { text: 'While the stack holds something', why: 'The stack is empty at the very start.' },
            { text: 'While curr is not null', why: 'Waiting nodes would be forgotten.' }
          ],
          code: [
            'while curr != null or stack is not empty:',
            '  slide left pushing nodes',
            '  pop top node, record it, and step to its right child'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'curr points at a node with a left child. What do you do?',
          answer: 'Push curr and move to its left child, until there is none. Then pop one, add its value, and move to its right child.',
          choices: [
            { text: 'Push curr, then go left', why: 'It waits on the stack until its left side is done.', right: true },
            { text: 'Write down curr, then go left', why: 'Its left branch must come first.' },
            { text: 'Go left without saving curr', why: 'You could not get back to it.' }
          ],
          code: [
            'while curr != null or stack is not empty:',
            '  while curr != null:',
            '    push curr onto stack',
            '    curr = curr.left',
            '  curr = pop from stack',
            '  append curr.val to out',
            '  curr = curr.right'
          ],
          added: [1, 2, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you set up before the loop?',
          answer: 'An empty stack, an empty output list, and curr at the root (the top node).',
          choices: [
            { text: 'Empty stack, empty list, curr at the root', why: 'The walk builds up everything else itself.', right: true },
            { text: 'curr at the leftmost node', why: 'Finding it is the job of the loop, and the path to it must be saved.' },
            { text: 'A stack already holding every node', why: 'Then the order would be fixed before you begin.' }
          ],
          code: [
            'stack = [], out = []',
            'curr = root',
            'while curr != null or stack is not empty:',
            '  while curr != null:',
            '    push curr onto stack',
            '    curr = curr.left',
            '  curr = pop from stack',
            '  append curr.val to out',
            '  curr = curr.right'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (why "or" in the outer while)',
          question: 'The loop test is "curr exists or the stack is not empty". Why "or" and not "and"?',
          answer: 'Often only one of the two is true: the stack is empty at the start, and curr is null when a branch ends.',
          choices: [
            { text: 'Often only one of the two is true', why: 'With "and", the loop would not even start.', right: true },
            { text: 'Because both are always true together', why: 'At the start the stack is empty.' },
            { text: 'It makes no difference', why: 'With "and" nothing at all is visited.' }
          ],
          code: [
            'stack = [], out = []',
            'curr = root',
            'while curr != null or stack is not empty:',
            '  while curr != null:',
            '    push curr onto stack',
            '    curr = curr.left',
            '  curr = pop from stack',
            '  append curr.val to out',
            '  curr = curr.right'
          ],
          added: [2]
        },
        {
          label: '6. The edges (empty tree & return)',
          question: 'The tree is empty, so root is null. What happens?',
          answer: 'The loop never runs and an empty list comes back.',
          choices: [
            { text: 'It returns an empty list', why: 'curr is null and the stack is empty.', right: true },
            { text: 'It crashes popping an empty stack', why: 'The loop is never entered, so nothing is popped.' },
            { text: 'It returns a list holding null', why: 'Nothing is ever added.' }
          ],
          code: [
            'stack = [], out = []',
            'curr = root',
            'while curr != null or stack is not empty:',
            '  while curr != null:',
            '    push curr onto stack',
            '    curr = curr.left',
            '  curr = pop from stack',
            '  append curr.val to out',
            '  curr = curr.right',
            'return out'
          ],
          added: [9]
        }
      ],
      generateSteps(input) {
        const { root, nodes, edges } = parseTree(input);
        const steps = [];
        const stack = [];
        const output = [];
        const done = new Set();

        // Build a `layout: 'tree'` graph with `side: 'L' | 'R'` on every edge and `active`/`done` node states.
        const makeGraph = ({ active = [], currId = null, found = [] } = {}) => ({
          layout: 'tree',
          nodes: nodes.map((n) => ({ id: n.id, val: n.val, tag: n === root ? 'root' : '' })),
          edges: edges.map((e) => ({ ...e })),
          directed: false,
          pointers: currId ? { curr: currId } : {},
          active,
          done: [...done],
          found
        });

        const makeTrays = ({ stackActive = [], outActive = [] } = {}) => [
          {
            label: 'Stack (top on right)',
            items: stack.map((n) => ({ id: `st-${n.id}`, val: n.val })),
            active: stackActive
          },
          {
            label: 'Inorder output',
            items: output.map((it) => ({ ...it })),
            active: outActive
          }
        ];

        let curr = root;
        let asks = 0;
        let lastKind = '';
        // Ask what happens next, but only when the answer differs from the last one asked.
        const nextAsk = () => {
          const kind = curr ? 'push' : stack.length ? 'pop' : 'stop';
          if (asks >= 4 || kind === lastKind) return {};
          asks++;
          lastKind = kind;
          return {
            ask: {
              q: `curr is ${curr ? curr.val : 'null'} and the stack holds ${stack.length} waiting. What is the next move?`,
              choices: [
                { text: 'Push curr and go to its left', why: curr ? 'curr is a node, so save it and keep going left.' : 'curr is null, so there is nothing to push.', right: kind === 'push' },
                { text: 'Pop the top node and write it down', why: curr ? 'First follow curr as far left as it goes.' : stack.length ? 'There is nothing further left, so take the nearest waiting node.' : 'The stack is empty.', right: kind === 'pop' },
                { text: 'Stop, the walk is over', why: kind === 'stop' ? 'Nothing to explore and nothing waiting.' : curr ? 'There is still a node to explore.' : 'Some nodes are still waiting.', right: kind === 'stop' }
              ]
            }
          };
        };
        steps.push({
          items: [],
          graph: makeGraph({ currId: curr ? curr.id : null }),
          trays: makeTrays(),
          say: curr
            ? `Start with an empty stack and curr at root (${curr.val}).`
            : 'The tree is empty, so return an empty list.',
          vars: { curr: curr ? curr.val : 'null', stackSize: 0 },
          pseudoLine: [0, 1],
          cppLine: [12, 13, 14]
        });

        while (curr !== null || stack.length > 0) {
          while (curr !== null) {
            stack.push(curr);
            const pushed = curr;
            curr = curr.left;
            steps.push({
              items: [],
              graph: makeGraph({ active: [pushed.id], currId: curr ? curr.id : pushed.id }),
              trays: makeTrays({ stackActive: [stack.length - 1] }),
              ...nextAsk(),
              say: curr
                ? `Push ${pushed.val} onto the stack and step left to ${curr.val}.`
                : `Push ${pushed.val} onto the stack. It has no left child.`,
              vars: { curr: curr ? curr.val : 'null', stackSize: stack.length },
              pseudoLine: [4, 5],
              cppLine: [17, 18]
            });
          }

          curr = stack.pop();
          output.push({ id: `out-${curr.id}`, val: curr.val });
          done.add(curr.id);
          const visited = curr;
          curr = curr.right;
          steps.push({
            items: [],
            graph: makeGraph({ active: [visited.id], currId: curr ? curr.id : visited.id }),
            trays: makeTrays({ outActive: [output.length - 1] }),
            ...nextAsk(),
            say: curr
              ? `Pop ${visited.val}, add it to the output, and move curr to its right child, ${curr.val}.`
              : `Pop ${visited.val} and add it to the output. It has no right child.`,
            vars: { popped: visited.val, curr: curr ? curr.val : 'null', stackSize: stack.length },
            pseudoLine: [6, 7, 8],
            cppLine: [20, 21, 22, 23]
          });
        }

        const result = output.map((it) => it.val);
        steps.push({
          items: [],
          graph: makeGraph({ found: nodes.map((n) => n.id) }),
          trays: makeTrays(),
          say: `The stack is empty and curr is null. Return [${result.join(', ')}].`,
          vars: { visited: result.length },
          pseudoLine: 9,
          cppLine: 25,
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Adding `node.val` before calling `inorder(node.left)`. That gives preorder, not inorder.',
    'Writing `while (curr != nullptr && !st.empty())` in the loop version. It stops before the first step, because the stack starts empty.',
    'Forgetting the `node == nullptr` check. The code then reads through a missing node and crashes.'
  ],
  quiz: [
    {
      q: 'The top node is $5$, with $3$ on its left and $8$ on its right. What is the inorder list?',
      choices: [
        { text: '$3, 5, 8$', why: 'Left side, node, right side.', right: true },
        { text: '$5, 3, 8$', why: 'That writes the top node before its left side.' },
        { text: '$3, 8, 5$', why: 'That writes the top node last.' }
      ]
    },
    {
      q: 'A tree is a single chain going left: $1$ on top, then $2$, then $3$ at the bottom. What is the inorder list?',
      choices: [
        { text: '$3, 2, 1$', why: 'The deepest left node comes first.', right: true },
        { text: '$3$ only', why: 'The waiting nodes are written on the way back.' },
        { text: '$1, 2, 3$', why: 'Each node must wait for its left side first.' }
      ]
    },
    {
      q: 'You have just written down a node that has no right child. Where does the walk go next?',
      choices: [
        { text: 'Back to the nearest node still waiting', why: 'That is the node whose left side you were inside.', right: true },
        { text: 'Back to the top of the tree every time', why: 'Closer nodes can still be waiting.' },
        { text: 'It ends', why: 'It ends only if nothing is waiting.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is reached and written down once.',
    space: '$O(h)$',
    spaceExplain: '$h$ is the height of the tree, the number of levels. At most about $h$ nodes wait at once: few in a bushy tree, all of them in a single chain.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/inorder-traversal',
    blog: null
  }
};
