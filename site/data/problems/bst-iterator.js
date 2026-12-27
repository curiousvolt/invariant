// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure start(root):',
  '  stack = empty',
  '  pushLeft(root)',
  '',
  'procedure hasNext():',
  '  return stack is not empty',
  '',
  'procedure next():',
  '  node = pop from stack',
  '  pushLeft(node.right)',
  '  return node.val',
  '',
  'procedure pushLeft(node):',
  '  while node is not null: push node on stack, node = node.left'
];

export default {
  slug: 'bst-iterator',
  topic: 'bst',
  title: 'BST iterator',
  summary: 'Build an object that hands out the values of a binary search tree one by one, from small to large. `next` gives the next value, `hasNext` tells whether there is one left. It may keep only about as many nodes as the tree is high. `next` is called only while a value is left.',
  defaultInput: { root: [7, 3, 15, null, 5, 9, 20], calls: [['next'], ['next'], ['hasNext'], ['next'], ['next'], ['hasNext']] },
  extraInputs: [{ root: [5], calls: [['hasNext'], ['next'], ['hasNext']] }, { root: [], calls: [['hasNext']] }, { root: [3, 2, null, 1], calls: [['next'], ['next'], ['next'], ['hasNext']] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 8)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    let left = root.filter((v) => v).length;
    const calls = [];
    while (calls.length < 6) {
      const step = left > 0 && Math.random() < 0.7;
      calls.push([step ? 'next' : 'hasNext']);
      if (step) left--;
    }
    return { root: Array.from(root, (v) => v ?? null), calls };
  },
  expected({ root, calls }) {
    const all = root.filter((v) => v !== null).sort((x, y) => x - y);
    return calls.map(([name]) => (name === 'next' ? all.shift() : all.length > 0));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    set<int> all;',
    '    for (int k = rand() % 25; k > 0; --k) {',
    '      int v = rand() % 200 - 100;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    TreeIterator it(root);',
    '    for (int v : all) if (!it.hasNext() || it.next() != v) return 1;',
    '    if (it.hasNext()) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You want the values in order, but not all at once. How can a walk through a tree take a break?',
    uses: [
      { title: 'Values on demand', detail: 'A search that shows ten hits at a time need not find all of them first.' },
      { title: 'Walking through two trees at once', detail: 'With two such objects you can merge two trees like two sorted lists.' }
    ]
  },
  story: {
    title: 'A walk that takes breaks',
    text: 'An inorder walk goes left as far as it can, writes down a node, and then turns to its right side. With recursion, the open calls remember where you are. If you want to stop after each value, keep that memory yourself, on a stack. On the stack lie the nodes whose left side is being visited. The top one is always the next value. When you hand it out, go to its right side and again left as far as you can. Then rest until someone asks for more.'
  },
  guessFirst: {
    question: 'Which node is on top of the stack at the start?',
    choices: ['The one with the smallest value', 'The root', 'The one with the largest value'],
    correctIndex: 0,
    explanation: 'You have gone left as far as possible.'
  },
  onlyOneNote: 'The simple way is to write all values into a list at the start. Then `next` is easy, but the list needs $O(n)$ space.',
  approaches: [
    {
      id: 'paused-walk',
      name: 'An inorder walk with breaks',
      wasteful: null,
      idea: 'Keep the open nodes on a stack. `next` takes the top one and pushes the left edge of its right side.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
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
        'class TreeIterator {',
        '    stack<TreeNode*> open;',
        '',
        '    void pushLeft(TreeNode* node) {',
        '        while (node != nullptr) {',
        '            open.push(node);',
        '            node = node->left;',
        '        }',
        '    }',
        '',
        'public:',
        '    TreeIterator(TreeNode* root) {',
        '        pushLeft(root);',
        '    }',
        '',
        '    bool hasNext() {',
        '        return !open.empty();',
        '    }',
        '',
        '    int next() {',
        '        TreeNode* node = open.top();',
        '        open.pop();',
        '        pushLeft(node->right);',
        '        return node->val;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the object do?',
          answer: 'It walks in inorder and stops after each value.',
          choices: [
            { text: 'An inorder walk that waits after each value', why: 'In a search tree this gives small to large.', right: true },
            { text: 'A search for each value', why: 'You do not know the next value in advance.' },
            { text: 'A walk level by level', why: 'That is not in sorted order.' }
          ],
          code: ['walk in inorder, stop after each value, go on when asked'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens at each `next`?',
          answer: 'Take one node, then get ready for the one after it.',
          choices: [
            { text: 'Take the top node, prepare the next one', why: 'So the top is always the next value.', right: true },
            { text: 'Walk through the tree from the start', why: 'That would do the same work again and again.' },
            { text: 'Sort the rest', why: 'The tree is in order already.' }
          ],
          code: ['procedure next():', '  take the next node', '  prepare the one after it', '  return its value'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A node was handed out. Where is the next value?',
          answer: 'At the left end of its right side, if it has one.',
          choices: [
            { text: 'At the left end of its right side', why: 'If there is no right side, it is the next node on the stack.', right: true },
            { text: 'In its left side', why: 'That has been handed out before.' },
            { text: 'Always at its parent', why: 'The right side comes first.' }
          ],
          code: ['procedure next():', '  node = the next node', '  go to node.right and from there left as far as possible', '  return node.val'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What lies on the stack?',
          answer: 'Nodes that are not handed out yet, but whose left side is being visited.',
          choices: [
            { text: 'The open nodes of one way down', why: 'So never more than the tree is high.', right: true },
            { text: 'All values that are left', why: 'That could be nearly all of them.' },
            { text: 'The values handed out', why: 'They are not needed any more.' }
          ],
          code: [...plan.slice(0, 4), ...plan.slice(7)],
          added: [0, 1, 2, 5, 6, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is there no value left?',
          answer: 'When the stack is empty.',
          choices: [
            { text: 'The stack is empty', why: 'Neither an open node nor a right side is left.', right: true },
            { text: 'The top node has no right side', why: 'Nodes below it on the stack still wait.' },
            { text: 'The root has been handed out', why: 'Its right side still comes.' }
          ],
          code: plan,
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens with an empty tree?',
          answer: 'Nothing is pushed, and `hasNext` says false at once.',
          choices: [
            { text: 'The stack stays empty', why: 'The loop in `pushLeft` does not run.', right: true },
            { text: '`null` is pushed', why: 'The loop tests for it first.' },
            { text: 'It needs its own line', why: 'The same loop covers it.' }
          ],
          code: plan,
          added: [12, 13]
        }
      ],
      generateSteps({ root, calls }) {
        const steps = [];
        const open = [];
        const out = [];
        const gone = [];
        let asks = 0;
        const push = (k, i, o) => steps.push({ items: [], ...(root.length ? { graph: draw(root, { active: i !== null && has(root, i) ? [`t${i}`] : [], done: gone.map((x) => `t${x}`) }) } : {}), trays: [tray('calls', calls.map(([name]) => name), k < 0 ? [] : [k]), tray('stack (top at the right)', open.map((x) => root[x])), tray('returned', out)], vars: {}, ...o });
        const pushLeft = (i) => {
          const from = open.length;
          for (; has(root, i); i = 2 * i + 1) open.push(i);
          return open.slice(from).map((x) => root[x]);
        };
        const first = pushLeft(0);
        push(-1, null, { say: first.length ? `At the start: go left from the root and push ${first.join(', ')}.` : 'At the start: the tree is empty, so nothing is pushed.', pseudoLine: [1, 2, 13], cppLine: first.length ? [22, 14, 15, 16] : [22, 14] });
        calls.forEach(([name], k) => {
          if (name === 'hasNext') {
            const more = open.length > 0;
            if (asks < 3 && (!more || asks < 1)) {
              asks++;
              push(k, null, { say: 'hasNext is called.', pseudoLine: 4, cppLine: 25, ask: ask('What does it return?', ['true', more ? 'The stack is not empty.' : 'The stack is empty.', more], ['false', more ? 'The stack is not empty.' : 'The stack is empty.', !more], ['The next value', 'That is what next does.']) });
            }
            out.push(more);
            push(k, null, { say: more ? `The stack is not empty: true.` : 'The stack is empty: false.', pseudoLine: 5, cppLine: 26 });
            return;
          }
          const node = open.at(-1);
          if (asks < 2) {
            asks++;
            const v = root[node];
            const others = [root[0], ...root.filter((x) => x !== null && !gone.some((g) => root[g] === x))].filter((x) => x !== v);
            const wrong = [...new Set(others)].slice(0, 2);
            while (wrong.length < 2) wrong.push(wrong.length ? 'null' : 'Nothing');
            push(k, null, { say: 'next is called.', pseudoLine: 7, cppLine: 29, ask: ask('Which value comes out?', [v, 'It is on top of the stack, the smallest one left.', true], ...wrong.map((x) => [x, typeof x === 'number' ? (gone.some((g) => root[g] === x) ? 'It has been handed out before.' : 'A smaller one comes first.') : 'There is a value left.'])) });
          }
          open.pop();
          gone.push(node);
          push(k, node, { say: `Take ${root[node]} from the top of the stack.`, pseudoLine: 8, cppLine: [30, 31] });
          const added = pushLeft(2 * node + 2);
          push(k, node, { say: added.length ? `It has a right side. Go left from there and push ${added.join(', ')}.` : `${root[node]} has no right side. Nothing is pushed.`, pseudoLine: [9, 13], cppLine: added.length ? [32, 14, 15, 16] : [32, 14] });
          out.push(root[node]);
          push(k, node, { say: `Return ${root[node]}.`, pseudoLine: 10, cppLine: 33 });
        });
        push(-1, null, { say: 'All calls are done.', pseudoLine: 4, cppLine: 10, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Pushing the right child alone instead of its whole left edge.',
    'Filling a list with all values at the start. That needs $O(n)$ space.',
    'Calling `next` on an empty stack.'
  ],
  quiz: [
    {
      q: 'A single `next` can push many nodes. Why is it still $O(1)$ on average?',
      choices: [
        { text: 'Each node is pushed and popped only once in the whole walk', why: 'All $n$ calls together cost $O(n)$.', right: true },
        { text: 'It pushes at most one node', why: 'It may push a whole left edge.' },
        { text: 'It is $O(\\log n)$ on average', why: 'That is so for a single call at worst in a balanced tree, not on average.' }
      ]
    },
    {
      q: 'How would you hand out the values from large to small?',
      choices: [
        { text: 'Swap left and right everywhere', why: 'Then the top is always the largest one left.', right: true },
        { text: 'Turn the stack over', why: 'It holds only one way down, not all values.' },
        { text: 'It is not possible', why: 'The mirror image works just as well.' }
      ]
    },
    {
      q: 'The tree is a chain that goes only to the right. How many nodes are on the stack at most?',
      choices: [
        { text: '$1$', why: 'Each push puts on a single node.', right: true },
        { text: '$n$', why: 'That is so for a chain to the left.' },
        { text: '$0$', why: 'The next node is always there.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$ per call on average',
    timeExplain: 'Each node is pushed and popped once in the whole walk.',
    space: '$O(h)$',
    spaceExplain: 'The stack holds nodes of one way down. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/bst-iterator',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/binary-search-tree-iterator'
  }
};
