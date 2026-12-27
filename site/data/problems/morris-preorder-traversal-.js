// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const spot = (i) => {
  const row = Math.floor(Math.log2(i + 1));
  return { x: ((i + 1 - 2 ** row + 0.5) / 2 ** row) * 100, y: 10 + 40 * row };
};

const plan = [
  'procedure morrisPreorder(root):',
  '  answer = empty list, node = root',
  '  while node is not null:',
  '    if node.left is null:',
  '      append node.val to answer, node = node.right',
  '    else:',
  '      last = node.left',
  '      while last.right is neither null nor node: last = last.right',
  '      if last.right is null:',
  '        append node.val to answer',
  '        last.right = node, node = node.left      // tie a thread',
  '      else:',
  '        last.right = null, node = node.right     // cut the thread',
  '  return answer'
];

export default {
  slug: 'morris-preorder-traversal-',
  topic: 'binary-trees',
  title: 'Morris Preorder Traversal',
  summary: 'List the values of a binary tree in preorder (node, left side, right side) without recursion and without a stack. At the end the tree must be as it was.',
  defaultInput: { root: [1, 2, 5, 3, 4, 6] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, null, 2, null, null, 3] }, { root: [3, 2, null, 1] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 7; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.8 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const walk = (i) => (has(root, i) ? [root[i], ...walk(2 * i + 1), ...walk(2 * i + 2)] : []);
    return walk(0);
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, vector<int>& w) { if (!x) return; w.push_back(x->val); walk(x->left, w); walk(x->right, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(7);',
    '    vector<int> want, again;',
    '    walk(root, want);',
    '    if (morrisPreorder(root) != want) return 1;',
    '    walk(root, again);',
    '    if (again != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You come to a node twice. When do you write it down? This one choice decides the order.',
    uses: [
      { title: 'One walk, two orders', detail: 'The way through the tree is the same as for inorder. Only the moment of writing moves.' },
      { title: 'Very deep trees', detail: 'A walk without a stack cannot run out of stack space.' }
    ]
  },
  story: {
    title: 'Write on the way down',
    text: 'You walk through the maze with a thread as in the inorder walk. Before you go down into the left side, you tie a thread from its last node to where you stand. When the thread brings you back, you cut it and go right. For preorder a node must be written before its left side. So write it the first time, while you tie the thread. The second time you only pass through.'
  },
  guessFirst: {
    question: 'You come back to a node over the thread. What do you do in preorder?',
    choices: ['Cut the thread and go right, without writing', 'Write the node, then go right', 'Go left again'],
    correctIndex: 0,
    explanation: 'It was written before you went down.'
  },
  onlyOneNote: 'Recursion or a stack gives the same list more simply, with $O(h)$ extra space. This way needs none.',
  approaches: [
    {
      id: 'write-when-tying',
      name: 'Tie a thread, write the first time',
      wasteful: null,
      idea: 'Walk as in the inorder version. Write a node with a left side when the thread is tied, not when it is cut. Write a node without a left side when you pass it.',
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
        'vector<int> morrisPreorder(TreeNode* root) {',
        '    vector<int> answer;',
        '    TreeNode* node = root;',
        '    while (node != nullptr) {',
        '        if (node->left == nullptr) {',
        '            answer.push_back(node->val);',
        '            node = node->right;',
        '        } else {',
        '            TreeNode* last = node->left;',
        '            while (last->right != nullptr && last->right != node) {',
        '                last = last->right;',
        '            }',
        '            if (last->right == nullptr) {',
        '                answer.push_back(node->val);',
        '                last->right = node;',
        '                node = node->left;',
        '            } else {',
        '                last->right = nullptr;',
        '                node = node->right;',
        '            }',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does preorder ask for?',
          answer: 'Write a node before anything below it.',
          choices: [
            { text: 'The node before both sides', why: 'So it is written on the way down.', right: true },
            { text: 'The node between both sides', why: 'That is inorder.' },
            { text: 'The node after both sides', why: 'That is postorder.' }
          ],
          code: ['write each node when you first meet it; leave a thread that leads back'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the current node and move on, until there is none.',
          choices: [
            { text: 'One move per round, left or right', why: 'Right pointers and threads lead through the whole tree.', right: true },
            { text: 'One call per child', why: 'There is no recursion here.' },
            { text: 'One round per level', why: 'The walk goes into depth.' }
          ],
          code: ['node = root', 'while node is not null:', '  first visit: write it; then move left or right'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A node has a left side, and you meet it for the first time. What happens?',
          answer: 'Write it, tie a thread, go left.',
          choices: [
            { text: 'Write it, tie a thread, go left', why: 'The thread brings you back for the right side.', right: true },
            { text: 'Tie a thread and go left, write it later', why: 'Then its left side would be written first.' },
            { text: 'Write it and go right', why: 'The left side would be missing.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '    else:', '      first time: write node, tie a thread, go left', '      second time: cut it, go right', plan[13]],
          added: [3, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `last`?',
          answer: 'The node furthest right in the left side.',
          choices: [
            { text: 'The last node of the left side', why: 'Its free right pointer holds the thread.', right: true },
            { text: 'The node written last', why: 'It has nothing to do with the answer.' },
            { text: 'The parent of `node`', why: 'The parent is above, `last` is below.' }
          ],
          code: [...plan.slice(0, 7), '      while last can go right: last = last.right', '      first time: write node, last.right = node, go left', '      second time: last.right = null, go right', plan[13]],
          added: [6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you know whether it is the first or the second time?',
          answer: 'By the right pointer of `last`: empty the first time, a thread the second time.',
          choices: [
            { text: 'Look whether the thread is there', why: 'You tied it the first time.', right: true },
            { text: 'Look whether the value is in the answer', why: 'That would take a search, and values can be equal.' },
            { text: 'Count the visits', why: 'The thread tells you without counting.' }
          ],
          code: plan,
          added: [8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'When does the walk end?',
          answer: 'When a node has neither a right child nor a thread.',
          choices: [
            { text: 'At the node furthest right in the tree', why: 'Its right pointer is empty and holds no thread, so `node` becomes `null`.', right: true },
            { text: 'When the root is reached again', why: 'Its right side is still to come.' },
            { text: 'At the first leaf', why: 'A thread leads back from it, or the tree ends there.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const answer = [];
        const ids = root.map((_, i) => i).filter((i) => has(root, i));
        const R = new Map(ids.filter((i) => has(root, 2 * i + 2)).map((i) => [i, 2 * i + 2]));
        const thread = new Map();
        const done = [];
        const count = { tie: 0, cut: 0, plain: 0 };
        const push = (pointers, o) => steps.push({ items: [], ...(ids.length ? { graph: { layout: 'free', directed: true, nodes: ids.map((i) => ({ id: `t${i}`, val: root[i], ...spot(i) })), edges: [...ids.filter((i) => i).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, tone: 'faded' })), ...[...thread].map(([a, b]) => ({ from: `t${a}`, to: `t${b}`, tone: 'clay', label: 'thread' }))], pointers: Object.fromEntries(Object.entries(pointers).filter(([, v]) => v !== undefined).map(([k, v]) => [k, `t${v}`])), active: Object.values(pointers).filter((v) => v !== undefined).map((v) => `t${v}`), done: done.map((x) => `t${x}`) } } : {}), trays: [tray('answer', answer)], vars: {}, ...o });
        if (!root.length) {
          push({}, { say: 'There is no node.', pseudoLine: [1, 2], cppLine: [11, 12, 13], ask: ask('What does the loop do?', ['It does not run', '`node` is null at once.', true], ['It ties one thread', 'There is no node to tie.'], ['It never ends', 'The condition is false at the start.']) });
          push({}, { say: 'The answer is empty.', pseudoLine: 13, cppLine: 32, result: [] });
          return steps;
        }
        let node = 0;
        push({ node }, { say: `Start at the root ${root[0]}.`, pseudoLine: 1, cppLine: [11, 12] });
        while (node !== undefined) {
          const step = () => thread.get(node) ?? R.get(node);
          if (!has(root, 2 * node + 1)) {
            const o = { say: `${root[node]} has no left side.`, pseudoLine: [2, 3], cppLine: [13, 14] };
            if (!count.plain++) {
              o.ask = ask(`What happens with ${root[node]}?`, ['Write it and go right', 'There is nothing on the left.', true], ['Tie a thread', 'There is no left side to come back from.'], ['Pass it without writing', 'It has not been written yet.']);
              push({ node }, o);
            }
            answer.push(root[node]);
            done.push(node);
            const [was, up] = [node, thread.has(node)];
            node = step();
            push({ node }, { say: `Write ${root[was]}. ${node === undefined ? 'It has no right pointer, so the walk ends.' : up ? `The thread leads back up to ${root[node]}.` : `Go right to ${root[node]}.`}`, pseudoLine: 4, cppLine: [15, 16] });
            continue;
          }
          let last = 2 * node + 1;
          while (R.has(last)) last = R.get(last);
          const search = [18, 19, ...(last === 2 * node + 1 ? [] : [20])];
          if (!thread.has(last)) {
            const o = { say: `${root[node]} has a left side. Its last node is ${root[last]}, and there is no thread yet.`, pseudoLine: [5, 6, 7], cppLine: search };
            if (!count.tie++) o.ask = ask(`When is ${root[node]} written?`, ['Now, before going left', 'Preorder writes a node before its sides.', true], ['When the thread brings you back', 'That would be inorder.'], ['After its right side', 'That would be postorder.']);
            push({ node, last }, o);
            answer.push(root[node]);
            done.push(node);
            thread.set(last, node);
            const was = node;
            node = 2 * node + 1;
            push({ node }, { say: `Write ${root[was]}. Tie a thread from ${root[last]} to it and go left to ${root[node]}.`, pseudoLine: [8, 9, 10], cppLine: [22, 23, 24, 25] });
          } else {
            const o = { say: `Back at ${root[node]}. The thread from ${root[last]} is there already.`, pseudoLine: [7, 11], cppLine: [...search, 26] };
            if (!count.cut++) o.ask = ask(`Is ${root[node]} written now?`, ['It is not, it stands in the answer already', 'It was written when the thread was tied.', true], ['It is, for the left side is done', 'That would be inorder.'], ['It is written a second time', 'Each node is written once.']);
            push({ node, last }, o);
            thread.delete(last);
            const was = node;
            node = step();
            push({ node }, { say: `Cut the thread. ${node === undefined ? `${root[was]} has no right pointer, so the walk ends.` : `Go on to ${root[node]}.`}`, pseudoLine: 12, cppLine: [27, 28] });
          }
        }
        push({}, { say: `All threads are cut. Preorder: ${answer.join(', ')}.`, pseudoLine: 13, cppLine: 32, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Writing the node when the thread is cut. That gives inorder.',
    'Writing it both times.',
    'Forgetting to cut the thread. Then the tree keeps a circle.'
  ],
  quiz: [
    {
      q: 'What is the only difference to the inorder version?',
      choices: [
        { text: 'The line that writes the node has moved', why: 'From the second visit to the first.', right: true },
        { text: 'The threads go to other nodes', why: 'They are the same.' },
        { text: 'It goes right first', why: 'It goes left first, too.' }
      ]
    },
    {
      q: 'Nodes without a left side are written at the same moment in both versions. Why?',
      choices: [
        { text: 'You meet them only once', why: 'So there is no choice of moment.', right: true },
        { text: 'They are always leaves', why: 'They may have a right side.' },
        { text: 'Their order does not matter', why: 'It matters for each node.' }
      ]
    },
    {
      q: 'Would the same small change give postorder?',
      choices: [
        { text: 'It would not', why: 'After the right side no thread brings you back to the node.', right: true },
        { text: 'It would, by writing at the end', why: 'You do not come back a third time.' },
        { text: 'It would, by swapping left and right', why: 'That gives node, right, left; it must then still be reversed.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each pointer is followed only a few times.',
    space: '$O(1)$',
    spaceExplain: 'Two pointers besides the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/morris-preorder-traversal-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/morris-preorder-traversal'
  }
};
