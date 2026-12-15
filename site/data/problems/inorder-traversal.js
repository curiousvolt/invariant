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
  summary: 'Visit every node of a binary tree in Left-Root-Right order and collect their values into an output list.',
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
    hook: 'Inorder traversal reads a tree from left to right, turning a branching structure into a clean sequence.',
    uses: [
      {
        title: 'Sorted order from a binary search tree',
        detail: 'In a binary search tree, every left descendant is smaller and every right descendant is larger, so an inorder walk outputs all keys in sorted order automatically.'
      },
      {
        title: 'Printing arithmetic expressions',
        detail: 'An expression tree puts operators at internal nodes and numbers at leaves; an inorder walk recovers the familiar infix notation like `(3 + 4) * 5`.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'If you draw a binary tree on paper and drop every node straight down onto a horizontal line without letting edges cross, the left-to-right order along that line is the inorder traversal. That geometric projection is why inorder traversal is the natural way to flatten a binary search tree into sorted order.'
  },
  guessFirst: {
    question: 'In a binary tree with root $1$, left child $2$ (whose children are $4$ and $5$), and right child $3$ (whose right child is $6$), which node is recorded **first** during an inorder traversal?',
    choices: [
      '$4$ — the leftmost node in the tree',
      '$1$ — the root node',
      '$6$ — the deepest node on the right'
    ],
    correctIndex: 0,
    explanation: 'Inorder always follows `Left -> Root -> Right`. Starting at $1$, it dives left to $2$ and left again to $4$. Only when $4$ has no left child does it record $4$ first.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'recursive',
      name: 'Recursive DFS',
      wasteful: null,
      idea: 'At each node, finish the entire left subtree first, record the node\'s own value, and then finish the entire right subtree.',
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
          question: 'In what order does an inorder walk handle a node and its two subtrees?',
          answer: 'Left subtree first, then the node itself, then the right subtree.',
          code: [
            'visit left subtree, record this node, visit right subtree'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'Why does the same rule work for every subtree inside the tree?',
          answer: 'Every left and right child is itself the root of a smaller binary tree, so the procedure simply calls itself on `node.left` and `node.right`.',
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
          question: 'Where does the current node\'s value go when we record it?',
          answer: 'Append `node.val` to the shared output list right between the left recursive call and the right recursive call.',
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
          question: 'What remembers which ancestor nodes are still waiting for us to return from their left subtree?',
          answer: 'The call stack remembers every waiting `inorder(node)` frame automatically, while `out` collects the visited values in order.',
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
          question: 'When should a recursive call stop immediately instead of diving deeper?',
          answer: 'When `node == null` — there is no subtree under a missing child, so return right away.',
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
          question: 'Does this base case also handle an empty tree or a leaf with no children?',
          answer: 'Yes: on an empty tree `inorder(null, out)` returns immediately leaving `out` empty; on a leaf, both child calls return at once and only the leaf\'s value is appended.',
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
            ? `Start inorder traversal at root (${root.val}). Rule: Left, then Root, then Right.`
            : 'The tree is empty, so return an empty list.',
          vars: { node: root ? root.val : 'null', visited: 0 },
          pseudoLine: 0,
          cppLine: [20, 21]
        });

        function dfs(node) {
          if (!node) return;
          callStack.push(`inorder(${node.val})`);

          steps.push({
            items: [],
            graph: makeGraph({ active: [node.id], pointer: node.id }),
            trays: outputTray(),
            callStack: [...callStack],
            say: node.left
              ? `At ${node.val}: dive into its left child (${node.left.val}) before recording ${node.val}.`
              : `At ${node.val}: left child is null, so the left subtree is already done.`,
            vars: { node: node.val, left: node.left ? node.left.val : 'null', visited: output.length },
            pseudoLine: node.left ? 3 : [1, 2],
            cppLine: node.left ? 14 : [11, 12]
          });

          if (node.left) dfs(node.left);

          output.push({ id: `out-${node.id}`, val: node.val });
          done.add(node.id);
          steps.push({
            items: [],
            graph: makeGraph({ active: [node.id], pointer: node.id }),
            trays: outputTray([output.length - 1]),
            callStack: [...callStack],
            say: `Left subtree of ${node.val} is done. Record ${node.val} in the output.`,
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
              say: `Now dive into the right child of ${node.val} (${node.right.val}).`,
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
          say: `Inorder traversal complete: [${result.join(', ')}].`,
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
      wasteful: 'Recursion hides pending ancestor nodes on the system call stack, which can overflow on a very deep, skewed tree.',
      idea: 'Keep an explicit stack of ancestors. Walk left as far as possible pushing each node, pop the top node to record its value, and then switch to its right child.',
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
          question: 'How can we simulate recursive inorder traversal with a loop?',
          answer: 'Keep our own stack of waiting nodes: slide left pushing every node onto the stack, then pop one to record it and step into its right subtree.',
          code: [
            'slide left pushing nodes on a stack, pop and record, then move right'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'How long do we keep repeating the slide-left, pop, move-right cycle?',
          answer: 'As long as either `curr` points to a node we have not explored yet or the stack still holds waiting ancestors.',
          code: [
            'while curr != null or stack is not empty:',
            '  slide left pushing nodes',
            '  pop top node, record it, and step to its right child'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does the inner loop reach the leftmost unvisited node?',
          answer: 'While `curr != null`, push `curr` onto the stack and move `curr = curr.left`. When `curr` hits `null`, pop the top node, append its value, and move `curr = curr.right`.',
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
          question: 'What variables do we initialize before the loop begins?',
          answer: 'An empty `stack`, an empty `out` list, and a cursor `curr` starting at `root`.',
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
          question: 'Why does the outer loop check `curr != null or stack is not empty` instead of `and`?',
          answer: 'Right after moving to a missing right child, `curr` is `null` while ancestors still wait on the stack; right after popping the root, the stack is empty while `curr` points to the right subtree.',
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
          question: 'What happens if `root` is `null`, and what do we return at the end?',
          answer: 'If `root` is `null`, both `curr == null` and `stack` is empty, so the loop skips and `return out` gives an empty list.',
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
              say: curr
                ? `Push ${pushed.val} onto the stack and step left to ${curr.val}.`
                : `Push ${pushed.val} onto the stack; its left child is null.`,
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
            say: curr
              ? `Pop ${visited.val}, append it to output, and move curr to its right child (${curr.val}).`
              : `Pop ${visited.val}, append it to output; its right child is null.`,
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
          say: `Stack is empty and curr is null. Return [${result.join(', ')}].`,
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
    'Recording `node.val` before calling `inorder(node.left)` — that produces a preorder traversal instead of inorder.',
    'Writing `while (curr != nullptr && !st.empty())` in the iterative version, which stops on the very first step because the stack starts empty.',
    'Forgetting the `node == nullptr` base case in recursion, which dereferences a null pointer at the first missing child.'
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Every node is pushed, visited, and popped once, doing $O(1)$ work per node.',
    space: '$O(h)$',
    spaceExplain: 'At most $h$ ancestor nodes sit on the call stack (or explicit stack) at once, where $h$ is the tree height ($O(\\log n)$ balanced, $O(n)$ skewed).'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/inorder-traversal',
    blog: null
  }
};
