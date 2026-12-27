// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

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

export default {
  slug: 'preorder-traversal',
  topic: 'binary-trees',
  title: 'Preorder Traversal',
  summary: 'List the values of a binary tree in the order: the node itself, then its left side, then its right side.',
  defaultInput: { root: [8, 3, 10, 1, 6, null, 14] },
  extraInputs: [{ root: [] }, { root: [4] }, { root: [1, null, 2, null, null, 3] }],
  makeInput() {
    const pool = Array.from({ length: 40 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const val = () => pool.pop();
    const root = [val()];
    for (let i = 1; i < 7; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.8 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    // sort positions by their path from the top: a parent before its children, left before right
    const path = (i) => (i === 0 ? '' : path((i - 1) >> 1) + (i % 2 ? 'L' : 'R'));
    return root.map((v, i) => [path(i), v]).filter(([, v]) => v !== null).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, v]) => v);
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
    '  auto ref = [&](auto& self, const vector<int>& a, int i, vector<int>& out) -> void {',
    '    if (i >= (int)a.size() || a[i] == NONE) return;',
    '    out.push_back(a[i]);',
    '    self(self, a, 2 * i + 1, out);',
    '    self(self, a, 2 * i + 2, out);',
    '  };',
    '  if (!preorder(nullptr).empty()) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 40, 0, 50), want;',
    '    ref(ref, a, 0, want);',
    '    if (preorder(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Whoever tells about a tree in this order never mentions a child before its parent.',
    uses: [
      { title: 'Copying a tree', detail: 'A copy is built from the top down. You need the parent before you can hang a child on it.' },
      { title: 'Folders on a disk', detail: 'A list of folders with their contents indented below them is a preorder walk.' }
    ]
  },
  story: {
    title: 'The place of one line decides',
    text: 'Preorder, inorder and postorder walk through the tree in exactly the same way: down on the left, back, down on the right, back. They differ only in the moment at which a node is written down. In preorder it happens on arrival, before anything below has been seen.'
  },
  guessFirst: {
    question: 'What is always the first value in a preorder list?',
    choices: ['The smallest value', 'The value of the root', 'The value of the leftmost leaf'],
    correctIndex: 1,
    explanation: 'The walk starts at the root and writes a node down on arrival.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'recursive',
      name: 'Let the calls remember',
      wasteful: null,
      idea: 'Write the node down, walk through the left side, then through the right side. Each side is a smaller tree of the same kind.',
      hasCallStack: true,
      pseudo: [
        'procedure visit(node, out):',
        '  if node == null:',
        '    return',
        '  append node.val to out',
        '  visit(node.left, out)',
        '  visit(node.right, out)',
        'procedure preorder(root):',
        '  out = empty list',
        '  visit(root, out)',
        '  return out'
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
        'using namespace std;',
        '',
        'void visit(TreeNode* node, vector<int>& out) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    out.push_back(node->val);',
        '    visit(node->left, out);',
        '    visit(node->right, out);',
        '}',
        '',
        'vector<int> preorder(TreeNode* root) {',
        '    vector<int> out;',
        '    visit(root, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the left side of a node, seen on its own?',
          answer: 'A binary tree again, only smaller.',
          choices: [
            { text: 'A smaller binary tree', why: 'So the same procedure can handle it.', right: true },
            { text: 'A list of values', why: 'It can branch just like the whole tree.' },
            { text: 'A single node', why: 'It may have many levels.' }
          ],
          code: ['write the node, then the left tree, then the right tree'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is done at every node?',
          answer: 'Three things: write it, do the left side, do the right side.',
          choices: [
            { text: 'Write, left, right', why: 'The same three steps at each node, whatever its place.', right: true },
            { text: 'Write, then go back up', why: 'Then nothing below would be seen.' },
            { text: 'Left, right, and write only the leaves', why: 'Every node belongs in the list.' }
          ],
          code: ['visit(node):', '  write down the node', '  visit its left side', '  visit its right side'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The root is $8$ with $3$ on the left and $10$ on the right. The $3$ has a child $1$. What comes after $8, 3$?',
          answer: '$1$. The whole left side is finished before the right side begins.',
          choices: [
            { text: '$1$', why: 'It belongs to the left side of the $8$.', right: true },
            { text: '$10$', why: 'That would be the order level by level.' },
            { text: '$8$ again', why: 'Each node is written once.' }
          ],
          code: ['visit(node, out):', '  append node.val to out', '  visit(node.left, out)', '  visit(node.right, out)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Who remembers that the right side of the $8$ is still to be done?',
          answer: 'The call for the $8$. It waits while the left side is being worked on.',
          choices: [
            { text: 'The waiting call for that node', why: 'Each open call knows what it still has to do.', right: true },
            { text: 'The list of values', why: 'It holds only what has been written.' },
            { text: 'The left child', why: 'It knows nothing about its parent.' }
          ],
          code: ['procedure visit(node, out):', '  append node.val to out', '  visit(node.left, out)', '  visit(node.right, out)'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a call stop without doing anything?',
          answer: 'When there is no node.',
          choices: [
            { text: 'When the node is missing', why: 'So a leaf needs no special treatment: both its sides are missing.', right: true },
            { text: 'At a leaf', why: 'A leaf still has to be written down.' },
            { text: 'When the value is $0$', why: 'That is a value like any other.' }
          ],
          code: ['procedure visit(node, out):', '  if node == null:', '    return', '  append node.val to out', '  visit(node.left, out)', '  visit(node.right, out)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The tree is empty. What comes out?',
          answer: 'An empty list. The first call returns at once.',
          choices: [
            { text: 'An empty list', why: 'There is no node to write.', right: true },
            { text: 'A list with a $0$', why: 'Nothing stands in the tree, not even a $0$.' },
            { text: 'An error', why: 'The check for a missing node comes first.' }
          ],
          code: ['procedure visit(node, out):', '  if node == null:', '    return', '  append node.val to out', '  visit(node.left, out)', '  visit(node.right, out)', 'procedure preorder(root):', '  out = empty list', '  visit(root, out)', '  return out'],
          added: [1, 2, 9]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const out = [];
        const open = [];
        let asks = 0;
        const seen = [];
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i >= 0 && has(root, i) ? [`t${i}`] : [], done: seen.map((j) => `t${j}`) }), trays: [tray('written', out)], callStack: open.map((j) => `visit(${root[j]})`), vars: { written: out.length }, ...o });
        push(-1, { say: has(root, 0) ? 'Start at the root with an empty list.' : 'The tree is empty.', pseudoLine: [7, 8], cppLine: [21, 22] });
        const visit = (i) => {
          if (!has(root, i)) return;
          open.push(i);
          out.push(root[i]);
          seen.push(i);
          push(i, { say: `Arrive at ${root[i]} and write it down at once.`, pseudoLine: 3, cppLine: 15 });
          const L = has(root, 2 * i + 1);
          const R = has(root, 2 * i + 2);
          if (asks < 3 && (L || R) && (asks < 1 || R)) {
            asks++;
            const all = root.map((v, j) => j).filter((j) => has(root, j));
            const next = L ? 2 * i + 1 : 2 * i + 2;
            push(i, {
              say: `${root[i]} is written.`, pseudoLine: 4, cppLine: 16,
              ask: ask(`${root[i]} has just been written. Which value comes next in the list?`,
                [`${root[next]}`, L ? 'The left side comes first.' : 'The left side is missing, so go to the right.', true],
                ...(L && R ? [[`${root[2 * i + 2]}`, 'The right side has to wait until the left one is done.']] : []),
                ...all.filter((j) => j !== next && j !== i).map((j) => [`${root[j]}`, seen.includes(j) ? 'It is in the list already.' : 'It is not the next node on the way down.']),
                [`${root[i]}`, 'It has just been written.'], ['None', 'There is still a side to visit.'])
            });
          }
          if (L) visit(2 * i + 1);
          if (R) {
            push(i, { say: `The left side of ${root[i]} is done. Go to its right side.`, pseudoLine: 5, cppLine: 17 });
            visit(2 * i + 2);
          }
          open.pop();
        };
        visit(0);
        if (!asks) push(-1, { say: 'There is nothing more to visit.', pseudoLine: [1, 2], cppLine: [12, 13], ask: ask('How many values are in the list?', [`${out.length}`, 'One for each node.', true], [`${out.length + 1}`, 'Missing nodes are not written.'], [`${out.length + 2}`, 'Missing nodes are not written.']) });
        push(-1, { say: `The preorder list is ${out.join(', ') || 'empty'}.`, pseudoLine: 9, cppLine: 23, result: out });
        return steps;
      }
    },
    {
      id: 'stack',
      name: 'Your own stack',
      wasteful: 'Each open call takes room and time of its own, although all it has to remember is one right child.',
      idea: 'Keep the nodes still to be visited on a stack. Take the top one, write it down, and put its right child on the stack first and its left child on top.',
      hasCallStack: false,
      pseudo: [
        'out = empty list',
        'todo = empty list',
        'if root != null:',
        '  append root to todo',
        'while todo is not empty:',
        '  node = pop from todo',
        '  append node.val to out',
        '  if node.right != null:',
        '    append node.right to todo',
        '  if node.left != null:',
        '    append node.left to todo',
        'return out'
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
        'using namespace std;',
        '',
        'vector<int> preorder(TreeNode* root) {',
        '    vector<int> out;',
        '    vector<TreeNode*> todo;',
        '    if (root != nullptr) {',
        '        todo.push_back(root);',
        '    }',
        '    while (!todo.empty()) {',
        '        TreeNode* node = todo.back();',
        '        todo.pop_back();',
        '        out.push_back(node->val);',
        '        if (node->right != nullptr) {',
        '            todo.push_back(node->right);',
        '        }',
        '        if (node->left != nullptr) {',
        '            todo.push_back(node->left);',
        '        }',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The calls remember which nodes are still to be done. What can you use instead?',
          answer: 'A list of your own with the nodes that are waiting.',
          choices: [
            { text: 'A stack of waiting nodes', why: 'The calls are a stack too, only a hidden one.', right: true },
            { text: 'The list of written values', why: 'From values alone you cannot find the nodes.' },
            { text: 'Nothing, one pointer is enough', why: 'You could not get back to the right sides.' }
          ],
          code: ['keep the nodes still to be visited on a stack'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the top node, write it, and add its children.',
          choices: [
            { text: 'Take one, write it, add its children', why: 'As long as something waits.', right: true },
            { text: 'Take all waiting nodes at once', why: 'Then the order would be lost.' },
            { text: 'Take a node and put it back', why: 'Each node is finished when it has been written.' }
          ],
          code: ['while nodes are waiting:', '  take the top one and write it down', '  put its children on the stack'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Both children go on the stack. Which one first?',
          answer: 'The right one, so that the left one lies on top and is taken next.',
          choices: [
            { text: 'The right one first', why: 'What goes on last comes off first.', right: true },
            { text: 'The left one first', why: 'Then the right side would be visited first.' },
            { text: 'The order does not matter', why: 'It decides which side comes next.' }
          ],
          code: ['while nodes are waiting:', '  take the top one and write it down', '  put the right child on the stack, then the left child'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must lie on the stack at the start?',
          answer: 'The root, if there is one.',
          choices: [
            { text: 'The root', why: 'Everything else is found from there.', right: true },
            { text: 'All leaves', why: 'You do not know them yet.' },
            { text: 'Nothing', why: 'Then the loop would end before it begins.' }
          ],
          code: ['out = empty list', 'todo = empty list', 'if root != null:', '  append root to todo', 'while todo is not empty:', '  node = pop from todo', '  append node.val to out', '  put the right child on the stack, then the left child'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'A child is missing. What do you do?',
          answer: 'Do not put it on the stack.',
          choices: [
            { text: 'Skip it', why: 'Then everything on the stack is a real node.', right: true },
            { text: 'Put it on the stack all the same', why: 'You would have to test for it later.' },
            { text: 'Stop the loop', why: 'Other nodes may be waiting.' }
          ],
          code: ['out = empty list', 'todo = empty list', 'if root != null:', '  append root to todo', 'while todo is not empty:', '  node = pop from todo', '  append node.val to out', '  if node.right != null:', '    append node.right to todo', '  if node.left != null:', '    append node.left to todo', 'return out'],
          added: [7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How large can the stack become?',
          answer: 'At most one waiting right side for each level, plus the present node. A chain that only goes left needs just one place.',
          choices: [
            { text: 'About as large as the tree is deep', why: 'For each level on the way down, one right side waits.', right: true },
            { text: 'Always as large as the number of nodes', why: 'Written nodes are off the stack.' },
            { text: 'Never larger than two', why: 'In a deep tree, many right sides can wait.' }
          ],
          code: ['out = empty list', 'todo = empty list', 'if root != null:', '  append root to todo', 'while todo is not empty:', '  node = pop from todo', '  append node.val to out', '  if node.right != null:', '    append node.right to todo', '  if node.left != null:', '    append node.left to todo', 'return out'],
          added: [7, 9]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const out = [];
        const todo = has(root, 0) ? [0] : [];
        const seen = [];
        let asks = 0;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i >= 0 ? [`t${i}`] : [], done: seen.map((j) => `t${j}`) }), trays: [{ label: 'stack, top last', items: todo.map((j) => ({ id: `s${j}`, val: root[j] })), active: todo.length ? [todo.length - 1] : [] }, tray('written', out)], vars: { waiting: todo.length }, ...o });
        push(-1, { say: todo.length ? 'Only the root is waiting.' : 'The tree is empty. Nothing is waiting.', pseudoLine: [0, 1, 2, 3], cppLine: [12, 13, 14, 15] });
        while (todo.length) {
          if (asks < 3 && todo.length > 1) {
            asks++;
            push(-1, {
              say: `Waiting are ${todo.map((j) => root[j]).join(', ')}, the top one last.`, pseudoLine: [5, 6], cppLine: [18, 19, 20],
              ask: ask(`On the stack are ${todo.map((j) => root[j]).join(', ')}, with the top at the end. Which node is written next?`, [`${root[todo[todo.length - 1]]}`, 'It lies on top.', true], [`${root[todo[0]]}`, 'It lies at the bottom and comes last.'], ...out.map((v) => [`${v}`, 'It has been written already.']))
            });
          }
          const i = todo.pop();
          out.push(root[i]);
          seen.push(i);
          push(i, { say: `Take ${root[i]} from the top and write it down.`, pseudoLine: [5, 6], cppLine: [18, 19, 20] });
          if (has(root, 2 * i + 2)) {
            todo.push(2 * i + 2);
            push(i, { say: `Put the right child ${root[2 * i + 2]} on the stack.`, pseudoLine: [7, 8], cppLine: [21, 22] });
          }
          if (has(root, 2 * i + 1)) {
            todo.push(2 * i + 1);
            push(i, { say: `Put the left child ${root[2 * i + 1]} on top. It will be next.`, pseudoLine: [9, 10], cppLine: [24, 25] });
          }
        }
        if (!asks) push(-1, { say: 'The stack is empty.', pseudoLine: [5, 6], cppLine: [18, 19, 20], ask: ask('Why can the loop stop now?', ['No node is waiting', 'Every node that was found has been written.', true], ['The last leaf was written', 'Other nodes could still wait after a leaf.'], ['The list is long enough', 'Its length is not known in advance.']) });
        push(-1, { say: `Nothing is waiting. The preorder list is ${out.join(', ') || 'empty'}.`, pseudoLine: 11, cppLine: 28, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Putting the left child on the stack first. Then the right side is visited first.',
    'Writing the node after its left side. That is inorder, not preorder.',
    'Reading a child of a node that does not exist.'
  ],
  quiz: [
    {
      q: 'The root is $1$, its left child is $2$, its right child is $3$, and $2$ has the children $4$ and $5$. What is the preorder list?',
      choices: [
        { text: '$1, 2, 4, 5, 3$', why: 'Node, whole left side, whole right side.', right: true },
        { text: '$1, 2, 3, 4, 5$', why: 'That goes level by level.' },
        { text: '$4, 2, 5, 1, 3$', why: 'That is inorder.' }
      ]
    },
    {
      q: 'Where does the right child of the root appear?',
      choices: [
        { text: 'Right after the whole left side of the root', why: 'Only then does its turn come.', right: true },
        { text: 'Always in second place', why: 'Only if the root has no left side.' },
        { text: 'Always at the end', why: 'Its own children come after it.' }
      ]
    },
    {
      q: 'The tree is a chain that always goes to the right. What does the preorder list look like?',
      choices: [
        { text: 'From top to bottom', why: 'Each node is written on arrival.', right: true },
        { text: 'From bottom to top', why: 'That would be postorder.' },
        { text: 'Only the root', why: 'Each node has a right side that is visited.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is visited once.',
    space: '$O(h)$',
    spaceExplain: 'At most about one waiting entry for each of the $h$ levels.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/preorder-traversal',
    blog: null
  }
};
