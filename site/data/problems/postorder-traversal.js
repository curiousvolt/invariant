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
  slug: 'postorder-traversal',
  topic: 'binary-trees',
  title: 'Postorder Traversal',
  summary: 'List the values of a binary tree in the order: first the left side, then the right side, and the node itself last.',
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
    // sort positions by their path from the top: left before right, and the shorter path after the longer one
    const path = (i) => (i === 0 ? 'Z' : path((i - 1) >> 1).slice(0, -1) + (i % 2 ? 'L' : 'R') + 'Z');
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
    '    self(self, a, 2 * i + 1, out);',
    '    self(self, a, 2 * i + 2, out);',
    '    out.push_back(a[i]);',
    '  };',
    '  if (!postorder(nullptr).empty()) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 40, 0, 50), want;',
    '    ref(ref, a, 0, want);',
    '    if (postorder(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When you take a tree apart, or add something up from below, the children have to be done before their parent.',
    uses: [
      { title: 'Sizes of folders', detail: 'The size of a folder is known only when all folders inside it have been measured.' },
      { title: 'Taking a tent down', detail: 'The parts that hold others come last. Whatever hangs on a pole has to go first.' }
    ]
  },
  story: {
    title: 'The boss reports last',
    text: 'Imagine that each node must hand in a report that uses the reports of its two children. Then no node can finish before its children have. The root is the last to finish. Whenever a result is put together from below, such as a depth, a sum or a size, the walk is a postorder walk, even if nobody calls it that.'
  },
  guessFirst: {
    question: 'What is always the last value in a postorder list?',
    choices: ['The value of the root', 'The value of the rightmost leaf', 'The largest value'],
    correctIndex: 0,
    explanation: 'Each node waits for both of its sides. The root waits for the whole rest of the tree.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'recursive',
      name: 'Children first',
      wasteful: null,
      idea: 'Walk through the left side, then through the right side, and write the node down when both are done.',
      hasCallStack: true,
      pseudo: [
        'procedure visit(node, out):',
        '  if node == null:',
        '    return',
        '  visit(node.left, out)',
        '  visit(node.right, out)',
        '  append node.val to out',
        'procedure postorder(root):',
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
        '    visit(node->left, out);',
        '    visit(node->right, out);',
        '    out.push_back(node->val);',
        '}',
        '',
        'vector<int> postorder(TreeNode* root) {',
        '    vector<int> out;',
        '    visit(root, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to write a node only after everything below it. What must happen first?',
          answer: 'Its left side and its right side must be completely written.',
          choices: [
            { text: 'Both sides must be done', why: 'Each is a smaller tree of the same kind.', right: true },
            { text: 'Its parent must be written', why: 'The parent comes later.' },
            { text: 'Its left side only', why: 'Then it would be inorder.' }
          ],
          code: ['do the left tree, then the right tree, then write the node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is done at every node?',
          answer: 'Left side, right side, write.',
          choices: [
            { text: 'Left, right, write', why: 'The same three steps everywhere.', right: true },
            { text: 'Write, left, right', why: 'That is preorder.' },
            { text: 'Left, write, right', why: 'That is inorder.' }
          ],
          code: ['visit(node):', '  visit its left side', '  visit its right side', '  write down the node'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You arrive at a leaf. What happens?',
          answer: 'Both sides are missing, so it is written at once.',
          choices: [
            { text: 'It is written right away', why: 'There is nothing below that has to be done first.', right: true },
            { text: 'It is skipped', why: 'Leaves belong in the list too.' },
            { text: 'Its parent is written first', why: 'The parent waits for the leaf.' }
          ],
          code: ['visit(node, out):', '  visit(node.left, out)', '  visit(node.right, out)', '  append node.val to out'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The left side of a node is done. How does the program know that the right side comes next?',
          answer: 'The call for this node has been waiting and goes on where it stopped.',
          choices: [
            { text: 'The open call goes on with its next line', why: 'Each call keeps its own place.', right: true },
            { text: 'The last written value tells it', why: 'Values do not say where they stand in the tree.' },
            { text: 'It starts again at the root', why: 'Then finished nodes would be visited again.' }
          ],
          code: ['procedure visit(node, out):', '  visit(node.left, out)', '  visit(node.right, out)', '  append node.val to out'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a call return without writing?',
          answer: 'When there is no node.',
          choices: [
            { text: 'When the node is missing', why: 'That ends the walk downwards.', right: true },
            { text: 'When the node has only one child', why: 'It is written after that child.' },
            { text: 'When the list is full', why: 'The list grows as needed.' }
          ],
          code: ['procedure visit(node, out):', '  if node == null:', '    return', '  visit(node.left, out)', '  visit(node.right, out)', '  append node.val to out', 'procedure postorder(root):', '  out = empty list', '  visit(root, out)', '  return out'],
          added: [1, 2, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A node has only a right child. In which order do the two appear?',
          answer: 'The child first, then the node.',
          choices: [
            { text: 'Child, then node', why: 'The missing left side is simply passed over.', right: true },
            { text: 'Node, then child', why: 'The node waits for all of its sides.' },
            { text: 'Only the node', why: 'The child is part of the tree.' }
          ],
          code: ['procedure visit(node, out):', '  if node == null:', '    return', '  visit(node.left, out)', '  visit(node.right, out)', '  append node.val to out', 'procedure postorder(root):', '  out = empty list', '  visit(root, out)', '  return out'],
          added: [5]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const out = [];
        const open = [];
        const seen = [];
        let asks = 0;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i >= 0 ? [`t${i}`] : [], done: seen.map((j) => `t${j}`) }), trays: [tray('written', out)], callStack: open.map((j) => `visit(${root[j]})`), vars: { written: out.length }, ...o });
        push(-1, { say: has(root, 0) ? 'Start at the root with an empty list.' : 'The tree is empty.', pseudoLine: [7, 8], cppLine: [21, 22] });
        const visit = (i) => {
          if (!has(root, i)) return;
          open.push(i);
          const L = has(root, 2 * i + 1);
          const R = has(root, 2 * i + 2);
          if (L) push(i, { say: `Arrive at ${root[i]}. It has to wait. First its left side.`, pseudoLine: 3, cppLine: 15 });
          visit(2 * i + 1);
          if (R) push(i, { say: `${L ? `The left side of ${root[i]} is done` : `${root[i]} has no left side`}. Now its right side.`, pseudoLine: 4, cppLine: 16 });
          visit(2 * i + 2);
          out.push(root[i]);
          seen.push(i);
          push(i, { say: L || R ? `Both sides of ${root[i]} are done. Write it down.` : `${root[i]} is a leaf. Write it down.`, pseudoLine: 5, cppLine: 17 });
          open.pop();
          const p = (i - 1) >> 1;
          if (i > 0 && asks < 3 && (asks < 1 || i % 2 === 0 || has(root, i + 1))) {
            asks++;
            const right = i % 2 && has(root, i + 1);
            let next = p;
            if (right) {
              next = i + 1;
              while (has(root, 2 * next + 1) || has(root, 2 * next + 2)) next = has(root, 2 * next + 1) ? 2 * next + 1 : 2 * next + 2;
            }
            const others = root.map((v, j) => j).filter((j) => has(root, j) && j !== next);
            push(p, {
              say: `${root[i]} has been written. Its parent is ${root[p]}.`, ...(right ? { pseudoLine: 4, cppLine: 16 } : { pseudoLine: 5, cppLine: 17 }),
              ask: ask(`${root[i]} has just been written. Which value is written next?`,
                [`${root[next]}`, right ? `The right side of ${root[p]} comes first, and there the lowest node.` : `Both sides of ${root[p]} are done now.`, true],
                ...(right ? [[`${root[p]}`, `${root[p]} still waits for its right side.`]] : []), ...others.map((j) => [`${root[j]}`, seen.includes(j) ? 'It is in the list already.' : 'It still waits for a node below it, or its turn comes later.']), ['None', 'The parent still has to be written.'], ['The root again', 'Each node is written once.'])
            });
          }
        };
        visit(0);
        if (!asks) push(-1, { say: 'There is nothing more to visit.', pseudoLine: [1, 2], cppLine: [12, 13], ask: ask('How many values are in the list?', [`${out.length}`, 'One for each node.', true], [`${out.length + 1}`, 'Missing nodes are not written.'], [`${out.length + 2}`, 'Missing nodes are not written.']) });
        push(-1, { say: `The postorder list is ${out.join(', ') || 'empty'}.`, pseudoLine: 9, cppLine: 23, result: out });
        return steps;
      }
    },
    {
      id: 'mirror',
      name: 'One stack and a turn-around',
      wasteful: 'Every open call has to be kept until both sides are done, which makes it tricky to replace the calls by a simple stack directly.',
      idea: 'Read postorder from the back: node, right side, left side. That is a preorder walk with the sides swapped, which one stack does easily. At the end turn the list around.',
      hasCallStack: false,
      pseudo: [
        'out = empty list',
        'todo = empty list',
        'if root != null:',
        '  append root to todo',
        'while todo is not empty:',
        '  node = pop from todo',
        '  append node.val to out',
        '  if node.left != null:',
        '    append node.left to todo',
        '  if node.right != null:',
        '    append node.right to todo',
        'reverse out',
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
        'vector<int> postorder(TreeNode* root) {',
        '    vector<int> out;',
        '    vector<TreeNode*> todo;',
        '    if (root != nullptr) {',
        '        todo.push_back(root);',
        '    }',
        '    while (!todo.empty()) {',
        '        TreeNode* node = todo.back();',
        '        todo.pop_back();',
        '        out.push_back(node->val);',
        '        if (node->left != nullptr) {',
        '            todo.push_back(node->left);',
        '        }',
        '        if (node->right != nullptr) {',
        '            todo.push_back(node->right);',
        '        }',
        '    }',
        '    reverse(out.begin(), out.end());',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Postorder is left, right, node. How does it read from the back?',
          answer: 'Node, right, left.',
          choices: [
            { text: 'Node, right, left', why: 'That looks like preorder with the two sides exchanged.', right: true },
            { text: 'Node, left, right', why: 'That is preorder itself.' },
            { text: 'Right, left, node', why: 'Turning it around puts the node first.' }
          ],
          code: ['walk node, right, left, and turn the list around at the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the top node, write it, put its children on the stack.',
          choices: [
            { text: 'Take, write, add the children', why: 'Just as in preorder.', right: true },
            { text: 'Take, wait for the children, write', why: 'The waiting is what you want to avoid.' },
            { text: 'Write all leaves first', why: 'The stack starts at the root.' }
          ],
          code: ['while nodes are waiting:', '  take the top one and write it down', '  put its children on the stack', 'turn the list around'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The right side has to come first now. In which order do the children go on the stack?',
          answer: 'The left one first, then the right one on top.',
          choices: [
            { text: 'Left first, right on top', why: 'The top one is taken next.', right: true },
            { text: 'Right first, left on top', why: 'That gives ordinary preorder.' },
            { text: 'Only the right one', why: 'The left side would be lost.' }
          ],
          code: ['while nodes are waiting:', '  take the top one and write it down', '  put the left child on the stack, then the right child', 'turn the list around'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is on the stack at the start?',
          answer: 'The root, if there is one.',
          choices: [
            { text: 'The root', why: 'Written first, it ends up last after the turn.', right: true },
            { text: 'The leftmost leaf', why: 'You would have to find it first.' },
            { text: 'All nodes', why: 'Then the order would be fixed from the start.' }
          ],
          code: ['out = empty list', 'todo = empty list', 'if root != null:', '  append root to todo', 'while todo is not empty:', '  node = pop from todo', '  append node.val to out', '  put the left child on the stack, then the right child', 'turn the list around'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The walk has written $8, 10, 14, 3, 6, 1$. What is the postorder list?',
          answer: '$1, 6, 3, 14, 10, 8$.',
          choices: [
            { text: '$1, 6, 3, 14, 10, 8$', why: 'Read it from the back.', right: true },
            { text: '$8, 10, 14, 3, 6, 1$', why: 'The list still has to be turned around.' },
            { text: '$1, 3, 6, 8, 10, 14$', why: 'That is sorted, which is not what a turn does.' }
          ],
          code: ['out = empty list', 'todo = empty list', 'if root != null:', '  append root to todo', 'while todo is not empty:', '  node = pop from todo', '  append node.val to out', '  if node.left != null:', '    append node.left to todo', '  if node.right != null:', '    append node.right to todo', 'reverse out', 'return out'],
          added: [7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Does this method really visit children before their parents?',
          answer: 'It does not. It visits parents first and only the list comes out in postorder. That is fine for a list, but not if a parent needs results from its children.',
          choices: [
            { text: 'Only the list is in postorder, not the visits', why: 'To compute something from below, use the first method.', right: true },
            { text: 'It visits the children first', why: 'The root is taken from the stack first.' },
            { text: 'The visits and the list have the same order', why: 'The list is turned around at the end.' }
          ],
          code: ['out = empty list', 'todo = empty list', 'if root != null:', '  append root to todo', 'while todo is not empty:', '  node = pop from todo', '  append node.val to out', '  if node.left != null:', '    append node.left to todo', '  if node.right != null:', '    append node.right to todo', 'reverse out', 'return out'],
          added: [11]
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
          if (asks < 2 && todo.length > 1) {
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
          if (has(root, 2 * i + 1)) {
            todo.push(2 * i + 1);
            push(i, { say: `Put the left child ${root[2 * i + 1]} on the stack.`, pseudoLine: [7, 8], cppLine: [21, 22] });
          }
          if (has(root, 2 * i + 2)) {
            todo.push(2 * i + 2);
            push(i, { say: `Put the right child ${root[2 * i + 2]} on top. It will be next.`, pseudoLine: [9, 10], cppLine: [24, 25] });
          }
        }
        push(-1, {
          say: `The walk has written ${out.join(', ') || 'nothing'}.`, pseudoLine: 11, cppLine: 28,
          ask: ask('The walk went node, right, left. What is missing for postorder?', ['Turn the list around', 'Read from the back it is left, right, node.', true], ['Sort the list', 'Postorder has nothing to do with sorting.'], ['Move the root to the front', 'It stands at the front now, and it belongs at the end.'])
        });
        out.reverse();
        push(-1, { say: `Turned around: ${out.join(', ') || 'still empty'}. That is postorder.`, pseudoLine: 12, cppLine: 29, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Writing the node between its two sides. That is inorder.',
    'Forgetting to turn the list around in the stack method.',
    'Using the stack method when a node needs the results of its children.'
  ],
  quiz: [
    {
      q: 'The root is $1$, its left child is $2$, its right child is $3$, and $2$ has the children $4$ and $5$. What is the postorder list?',
      choices: [
        { text: '$4, 5, 2, 3, 1$', why: 'Each node comes after everything below it.', right: true },
        { text: '$1, 2, 4, 5, 3$', why: 'That is preorder.' },
        { text: '$4, 2, 5, 1, 3$', why: 'That is inorder.' }
      ]
    },
    {
      q: 'You want to delete all nodes of a tree. Why is postorder a good order?',
      choices: [
        { text: 'Both children are gone before the node itself is removed', why: 'Nobody loses the way to nodes that still exist.', right: true },
        { text: 'The root is deleted first', why: 'It is deleted last.' },
        { text: 'It is the only order that visits all nodes', why: 'The others visit all nodes too.' }
      ]
    },
    {
      q: 'A chain goes only to the left: $1$, below it $2$, below it $3$. What is the postorder list?',
      choices: [
        { text: '$3, 2, 1$', why: 'From the bottom to the top.', right: true },
        { text: '$1, 2, 3$', why: 'That is preorder.' },
        { text: '$2, 3, 1$', why: 'The 3 lies below the 2, so it comes first.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is visited once.',
    space: '$O(h)$',
    spaceExplain: 'At most about one waiting entry for each of the $h$ levels, besides the list itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/postorder-traversal',
    blog: null
  }
};
