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
  'procedure morrisInorder(root):',
  '  answer = empty list, node = root',
  '  while node is not null:',
  '    if node.left is null:',
  '      append node.val to answer, node = node.right',
  '    else:',
  '      last = node.left',
  '      while last.right is neither null nor node: last = last.right',
  '      if last.right is null:',
  '        last.right = node, node = node.left      // tie a thread',
  '      else:',
  '        last.right = null                         // cut the thread',
  '        append node.val to answer, node = node.right',
  '  return answer'
];

export default {
  slug: 'morris-inorder-traversal-',
  topic: 'binary-trees',
  title: 'Morris Inorder Traversal',
  summary: 'List the values of a binary tree in inorder (left side, node, right side) without recursion and without a stack. At the end the tree must be as it was.',
  defaultInput: { root: [4, 2, 6, 1, 3, 5] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, null, 2, null, null, 3] }, { root: [3, 2, null, 1] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 7; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.8 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const walk = (i) => (has(root, i) ? [...walk(2 * i + 1), root[i], ...walk(2 * i + 2)] : []);
    return walk(0);
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, vector<int>& w) { if (!x) return; walk(x->left, w); w.push_back(x->val); walk(x->right, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(7);',
    '    vector<int> want, again;',
    '    walk(root, want);',
    '    if (morrisInorder(root) != want) return 1;',
    '    walk(root, again);',
    '    if (again != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A stack remembers the way back up. What if the tree itself could remember it?',
    uses: [
      { title: 'Using what lies idle', detail: 'About half of all child pointers in a tree are empty. They can carry a note for a while.' },
      { title: 'Leaving no trace', detail: 'A change is fine if you undo it at the right moment. This way of thinking saves space in many programs.' }
    ]
  },
  story: {
    title: 'A thread in the maze',
    text: 'Before you go down into the left side of a node, you need a way to come back. The last node you will visit there is the one furthest to the right, and its right hand is free. So tie a thread from it to your node, then go down. When you have visited the whole left side, you follow right pointers and the thread brings you back up. You notice that you have been here before, because the thread is already tied. Cut it, write down the node, and go to the right side.'
  },
  guessFirst: {
    question: 'Which node is visited just before the root in inorder?',
    choices: ['The one furthest right in the left side', 'The left child', 'The lowest leaf'],
    correctIndex: 0,
    explanation: 'It is the last one of the left side, and its right pointer is empty.'
  },
  onlyOneNote: 'Recursion or a stack gives the same list more simply, with $O(h)$ extra space. This way needs none.',
  approaches: [
    {
      id: 'threads',
      name: 'Tie threads back up',
      wasteful: null,
      idea: 'Before going left, tie the last node of the left side to the current node. If the thread is there already, the left side is done: cut it, visit the node and go right.',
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
        'vector<int> morrisInorder(TreeNode* root) {',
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
        '                last->right = node;',
        '                node = node->left;',
        '            } else {',
        '                last->right = nullptr;',
        '                answer.push_back(node->val);',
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
          question: 'What is the difficulty without a stack?',
          answer: 'Getting back up after the left side is done.',
          choices: [
            { text: 'The way back up', why: 'Nodes know only their children.', right: true },
            { text: 'Finding the left child', why: 'The node has a pointer to it.' },
            { text: 'Sorting the values', why: 'Inorder is about places, not about size.' }
          ],
          code: ['go left, but leave a thread that leads back'],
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
          code: ['node = root', 'while node is not null:', '  visit it or tie a thread, then move left or right'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The node has no left side. What happens?',
          answer: 'Visit it and go right.',
          choices: [
            { text: 'Visit it, go right', why: 'Nothing has to come before it. The right pointer may be a thread.', right: true },
            { text: 'Tie a thread', why: 'There is no left side to come back from.' },
            { text: 'Stop', why: 'Other nodes still wait.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '    else:', '      first time: tie a thread and go left', '      second time: cut it, visit node, go right', plan[13]],
          added: [3, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need besides `node`?',
          answer: '`last`, the last node of the left side.',
          choices: [
            { text: 'One pointer `last`', why: 'It is looked for each time.', right: true },
            { text: 'A set of visited nodes', why: 'The threads tell you where you have been.' },
            { text: 'The parent of each node', why: 'The thread leads back.' }
          ],
          code: [...plan.slice(0, 7), '      while last can go right: last = last.right', '      first time: last.right = node, go left', '      second time: last.right = null, visit node, go right', plan[13]],
          added: [6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: '`last.right` points to `node`. What does that mean?',
          answer: 'You come here for the second time. The left side is done.',
          choices: [
            { text: 'The left side is done', why: 'You tied this thread before you went down.', right: true },
            { text: 'The left side is still to come', why: 'Then the pointer would be empty.' },
            { text: 'The tree has a mistake', why: 'You made this circle yourself.' }
          ],
          code: plan,
          added: [8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the inner loop also stop at `node`?',
          answer: 'Otherwise it would run around the circle that the thread makes.',
          choices: [
            { text: 'To not run in a circle', why: 'The thread leads from `last` back to `node`.', right: true },
            { text: 'To save time', why: 'Without it the loop would never end.' },
            { text: 'For an empty tree', why: 'The outer loop covers that.' }
          ],
          code: plan,
          added: [7]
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
              o.ask = ask(`What happens with ${root[node]}?`, ['Visit it now', 'Nothing has to come before it.', true], ['Go left first', 'There is nothing on the left.'], ['Come back to it later', 'You would not come here again.']);
              push({ node }, o);
            }
            answer.push(root[node]);
            done.push(node);
            const [was, up] = [node, thread.has(node)];
            node = step();
            push({ node }, { say: `Visit ${root[was]}. ${node === undefined ? 'It has no right pointer, so the walk ends.' : up ? `The thread leads back up to ${root[node]}.` : `Go right to ${root[node]}.`}`, pseudoLine: 4, cppLine: [15, 16] });
            continue;
          }
          let last = 2 * node + 1;
          while (R.has(last)) last = R.get(last);
          if (!thread.has(last)) {
            const o = { say: `${root[node]} has a left side. Its last node, always to the right, is ${root[last]}.`, pseudoLine: [5, 6, 7], cppLine: [18, 19, ...(last === 2 * node + 1 ? [] : [20])] };
            if (!count.tie++) o.ask = ask(`The right pointer of ${root[last]} is empty. What does that tell you?`, ['The left side has not been visited yet', 'Otherwise a thread would be there.', true], [`The left side of ${root[node]} is done`, 'Then a thread would lead back.'], [`${root[last]} is a leaf`, 'It may still have a left side, and that does not matter now.']);
            push({ node, last }, o);
            thread.set(last, node);
            const was = node;
            node = 2 * node + 1;
            push({ node }, { say: `Tie a thread from ${root[last]} to ${root[was]}. Now go left to ${root[node]}.`, pseudoLine: [8, 9], cppLine: [22, 23, 24] });
          } else {
            const o = { say: `Back at ${root[node]}. The thread from ${root[last]} is there already.`, pseudoLine: [7, 10], cppLine: [18, 19, ...(last === 2 * node + 1 ? [] : [20]), 25] };
            if (!count.cut++) o.ask = ask('What does the thread tell you?', [`The left side of ${root[node]} is done`, 'You tied it before you went down.', true], ['Go left again', 'You would walk in a circle.'], ['The walk is over', `${root[node]} and its right side are still to come.`]);
            push({ node, last }, o);
            thread.delete(last);
            answer.push(root[node]);
            done.push(node);
            const was = node;
            node = step();
            push({ node }, { say: `Cut the thread and visit ${root[was]}. ${node === undefined ? 'It has no right pointer, so the walk ends.' : `Go on to ${root[node]}.`}`, pseudoLine: [11, 12], cppLine: [26, 27, 28] });
          }
        }
        push({}, { say: `All threads are cut. Inorder: ${answer.join(', ')}.`, pseudoLine: 13, cppLine: 32, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to cut the thread. Then the tree keeps a circle.',
    'Letting the inner loop run through the thread. It must also stop at `node`.',
    'Visiting the node when the thread is tied. That gives preorder.'
  ],
  quiz: [
    {
      q: 'How often do you come to a node with a left side?',
      choices: [
        { text: 'Twice', why: 'Once to tie the thread, once to cut it.', right: true },
        { text: 'Once', why: 'You must come back after the left side.' },
        { text: 'Three times', why: 'From the right side you do not come back to it.' }
      ]
    },
    {
      q: 'Why is it still $O(n)$ with the inner loop?',
      choices: [
        { text: 'Each pointer is followed only a few times', why: 'A right pointer belongs to the search of only one node, and that search happens twice.', right: true },
        { text: 'The inner loop is always short', why: 'It can be long for one node.' },
        { text: 'It is $O(n^2)$', why: 'The searches of different nodes do not overlap.' }
      ]
    },
    {
      q: 'When is this way a bad choice?',
      choices: [
        { text: 'When others read the tree at the same time', why: 'For a while it holds circles.', right: true },
        { text: 'When the tree is deep', why: 'Then it helps most, for a stack would be large.' },
        { text: 'When values are equal', why: 'Values are never compared.' }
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
    practice: 'https://takeuforward.org/practice/dsa/morris-inorder-traversal-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/morris-inorder-traversal'
  }
};
