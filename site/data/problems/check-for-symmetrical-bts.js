// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure isSymmetric(root):',
  '  if root is null: return true',
  '  return mirror(root.left, root.right)',
  '',
  'procedure mirror(a, b):',
  '  if a is null or b is null:',
  '    return a == b',
  '  if a.val != b.val: return false',
  '  if not mirror(a.left, b.right): return false',
  '  return mirror(a.right, b.left)'
];

export default {
  slug: 'check-for-symmetrical-bts',
  topic: 'binary-trees',
  title: 'Check for symmetrical BTs',
  summary: 'Is a binary tree its own mirror image? That means: if you fold it along the middle, do equal values lie on top of each other?',
  defaultInput: { root: [1, 2, 2, 3, 4, 4, 3] },
  extraInputs: [{ root: [5] }, { root: [] }, { root: [1, 2, 2, null, 3, null, 3] }, { root: [1, 2, 3] }],
  makeInput() {
    const v = () => 1 + Math.floor(Math.random() * 9);
    const root = [v()];
    const side = [v(), Math.random() < 0.8 ? v() : null, Math.random() < 0.8 ? v() : null];
    root.push(side[0], side[0], side[1], side[2], side[2], side[1]);
    if (Math.random() < 0.5) {
      const i = 3 + Math.floor(Math.random() * 4);
      root[i] = root[i] === null ? v() : Math.random() < 0.5 ? null : root[i] + 10;
    }
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    // each level must read the same from both ends
    for (let from = 0; from < root.length; from = 2 * from + 1) {
      const level = Array.from({ length: from + 1 }, (_, k) => (has(root, from + k) ? root[from + k] : null));
      if (level.some((x, k) => x !== level[level.length - 1 - k])) return false;
    }
    return true;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <string>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 3 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 2); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'TreeNode* flip(TreeNode* x) { if (!x) return x; TreeNode* y = new TreeNode(x->val); y->left = flip(x->right); y->right = flip(x->left); return y; }',
    'std::string text(TreeNode* x) { return x ? "(" + std::to_string(x->val) + text(x->left) + text(x->right) + ")" : "."; }',
    'int main() {',
    '  for (int t = 0; t < 20000; ++t) {',
    '    TreeNode* x = grow(4);',
    '    if (isSymmetric(x) != (text(x) == text(flip(x)))) return 1;',
    '    if (x) { x->right = flip(x->left); if (!isSymmetric(x)) return 1; }',
    '  }',
    '  return isSymmetric(nullptr) ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: 'A tree cannot be tested node by node alone. Each node has a partner on the other side, and you must walk to both at once.',
    uses: [
      { title: 'Two fingers in one tree', detail: 'One recursion can guide two nodes that move in opposite directions.' },
      { title: 'Shapes and patterns', detail: 'The same test finds balanced patterns in nested data.' }
    ]
  },
  story: {
    title: 'Two people in front of a mirror',
    text: 'You and your mirror image start at the two children of the root. If you go left, your image goes right. If you go right, it goes left. At each place both must see the same value, or both must see nothing. So the test is the one for two identical trees, with one difference: one of you takes every turn the other way round.'
  },
  guessFirst: {
    question: 'Which nodes are partners of each other?',
    choices: ['The left child of the left child, and the right child of the right child', 'The left child of the left child, and the left child of the right child', 'The two children of the same node'],
    correctIndex: 0,
    explanation: 'Both are at the outer edge. Folded, they lie on top of each other.'
  },
  onlyOneNote: 'You can also walk level by level with a queue that holds partners side by side. It compares the same pairs.',
  approaches: [
    {
      id: 'two-walkers',
      name: 'Two walkers, mirrored',
      wasteful: null,
      idea: 'Walk with two nodes at once, starting at the two children of the root. When one goes left, the other goes right.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'bool mirror(TreeNode* a, TreeNode* b) {',
        '    if (a == nullptr || b == nullptr) {',
        '        return a == b;',
        '    }',
        '    if (a->val != b->val) {',
        '        return false;',
        '    }',
        '    if (!mirror(a->left, b->right)) {',
        '        return false;',
        '    }',
        '    return mirror(a->right, b->left);',
        '}',
        '',
        'bool isSymmetric(TreeNode* root) {',
        '    if (root == nullptr) {',
        '        return true;',
        '    }',
        '    return mirror(root->left, root->right);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must be true for the two sides of the root?',
          answer: 'One must be the mirror image of the other.',
          choices: [
            { text: 'They mirror each other', why: 'So it is a question about two trees.', right: true },
            { text: 'They are identical', why: 'Then the same child would be on the same side.' },
            { text: 'Each is symmetric by itself', why: 'The left side alone need not be.' }
          ],
          code: ['the left side is the mirror image of the right side'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which pairs does a call for $(a, b)$ pass on?',
          answer: 'The outer pair and the inner pair.',
          choices: [
            { text: '`a.left` with `b.right`, and `a.right` with `b.left`', why: 'One takes each turn the other way round.', right: true },
            { text: '`a.left` with `b.left`, and `a.right` with `b.right`', why: 'That tests for equal trees.' },
            { text: '`a.left` with `a.right`', why: 'Partners stand on different sides of the root.' }
          ],
          code: ['mirror(a, b):', '  the values are equal', '  and mirror(a.left, b.right)', '  and mirror(a.right, b.left)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is done first in a call?',
          answer: 'The two values are compared.',
          choices: [
            { text: 'Compare `a.val` with `b.val`', why: 'If they differ, nothing below matters.', right: true },
            { text: 'Go down to the leaves', why: 'A difference near the top would be found late.' },
            { text: 'Compare with the root', why: 'The root is its own partner.' }
          ],
          code: ['procedure mirror(a, b):', '  if a.val != b.val: return false', '  mirror(a.left, b.right) must hold', '  mirror(a.right, b.left) must hold'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why a second procedure with two arguments?',
          answer: 'One node alone does not know its partner.',
          choices: [
            { text: 'Two nodes must be carried along', why: '`isSymmetric` only starts it with the two children of the root.', right: true },
            { text: 'To count the nodes', why: 'Nobody counts.' },
            { text: 'It could all be done with one argument', why: 'Then the partner would have to be searched for.' }
          ],
          code: ['procedure isSymmetric(root):', '  return mirror(root.left, root.right)', '', 'procedure mirror(a, b):', '  if a.val != b.val: return false', '  mirror(a.left, b.right) must hold', '  mirror(a.right, b.left) must hold'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'The outer pair fits. Is the answer `true`?',
          answer: 'Not yet. The inner pair must fit too.',
          choices: [
            { text: 'The inner pair decides', why: 'Both pairs must fit.', right: true },
            { text: 'It is `true`', why: 'The inner nodes may still differ.' },
            { text: 'It is `false`', why: 'So far everything fits.' }
          ],
          code: ['procedure isSymmetric(root):', '  return mirror(root.left, root.right)', '', plan[4], ...plan.slice(7)],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One of the two partners is missing. What then?',
          answer: 'It fits only if both are missing.',
          choices: [
            { text: 'Return whether both are missing', why: 'A node without a partner breaks the symmetry.', right: true },
            { text: 'Return `true`', why: 'The other one may be there.' },
            { text: 'Return `false`', why: 'Both may be missing, and that is fine.' }
          ],
          code: plan,
          added: [1, 5, 6]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const done = [];
        let asks = 0;
        const name = (i) => (has(root, i) ? root[i] : 'null');
        const push = (at, o) => steps.push({ items: [], graph: draw(root, { active: at.filter((i) => has(root, i)).map((i) => `t${i}`), done: done.map((i) => `t${i}`), pointers: at.length === 2 ? { ...(has(root, at[0]) ? { a: `t${at[0]}` } : {}), ...(has(root, at[1]) ? { b: `t${at[1]}` } : {}) } : {} }), callStack: [...stack], vars: {}, ...o });
        if (!root.length) {
          push([], { say: 'The tree is empty.', pseudoLine: 1, cppLine: 21, ask: ask('Is an empty tree symmetric?', ['It is', 'Nothing breaks the symmetry.', true], ['It is not', 'There is no node without a partner.'], ['It cannot be said', 'The rule covers it.']) });
          push([], { say: 'It is symmetric.', pseudoLine: 1, cppLine: 22, result: true });
          return steps;
        }
        done.push(0);
        push([0], { say: `The root ${root[0]} lies on the fold. Compare its left side with its right side.`, pseudoLine: 2, cppLine: 24 });
        const mirror = (a, b) => {
          stack.push(`mirror(${name(a)}, ${name(b)})`);
          const [x, y] = [has(root, a), has(root, b)];
          if (!x || !y) {
            const o = { say: x === y ? 'Both partners are missing.' : `${x ? root[a] : root[b]} has no partner.`, pseudoLine: 5, cppLine: 8 };
            if (asks < 4 && (x !== y || root.length === 1)) {
              asks++;
              o.ask = ask(x === y ? 'Both partners are missing. Does that fit?' : `${x ? root[a] : root[b]} stands on one side, and its partner is missing. Does that fit?`, ['It fits', x === y ? 'Nothing lies on nothing.' : 'Folded, the node would lie on nothing.', x === y], ['It does not fit', x === y ? 'Nothing lies on nothing.' : 'Folded, the node would lie on nothing.', x !== y], ['Look at the children first', x === y ? 'There are none.' : 'The place itself breaks the symmetry.']);
            }
            push([a, b], o);
            push([a, b], { say: x === y ? 'That fits. Return true.' : 'That breaks the symmetry. Return false.', pseudoLine: 6, cppLine: 9 });
            stack.pop();
            return x === y;
          }
          const eq = root[a] === root[b];
          const o = { say: `Compare the partners ${root[a]} and ${root[b]}.`, pseudoLine: 7, cppLine: 11 };
          if (asks < 3 && (!eq || asks < 2)) {
            asks++;
            o.ask = eq ? ask(`Both hold ${root[a]}. Which pair is compared next?`, ['The outer children: left of a, right of b', 'One goes left, the other goes right.', true], ['The left children of both', 'That would test for equal trees.'], ['The two children of a', 'Partners stand on different sides.']) : ask(`The partners hold ${root[a]} and ${root[b]}. What now?`, ['Return false', 'Folded, different values would meet.', true], ['Look at their children', 'They cannot repair it.'], ['Return true', 'The values differ.']);
          }
          push([a, b], o);
          if (!eq) {
            push([a, b], { say: `${root[a]} and ${root[b]} differ. Return false.`, pseudoLine: 7, cppLine: 12 });
            stack.pop();
            return false;
          }
          done.push(a, b);
          push([a, b], { say: 'Equal. Now the outer pair: a goes left, b goes right.', pseudoLine: 8, cppLine: 14 });
          if (!mirror(2 * a + 1, 2 * b + 2)) {
            push([a, b], { say: 'The outer pair does not fit. Return false.', pseudoLine: 8, cppLine: [14, 15] });
            stack.pop();
            return false;
          }
          push([a, b], { say: 'The outer pair fits. Now the inner pair: a goes right, b goes left.', pseudoLine: 9, cppLine: 17 });
          const r = mirror(2 * a + 2, 2 * b + 1);
          push([a, b], { say: `The inner pair ${r ? 'fits too. Return true.' : 'does not fit. Return false.'}`, pseudoLine: 9, cppLine: 17 });
          stack.pop();
          return r;
        };
        const result = mirror(1, 2);
        push([0], { say: result ? 'Both sides mirror each other. The tree is symmetric.' : 'The two sides do not mirror each other. The tree is not symmetric.', pseudoLine: 2, cppLine: 24, result });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing left with left. That tests for equal sides, not for mirrored ones.',
    'Comparing the two children of each node. Partners usually have different parents.',
    'Forgetting that a missing node needs a missing partner.'
  ],
  quiz: [
    {
      q: 'Is the tree with root $1$, both children $2$, and a right child $3$ below each $2$ symmetric?',
      choices: [
        { text: 'It is not', why: 'Folded, one $3$ lies outside and the other inside.', right: true },
        { text: 'It is', why: 'The values are the same, but the places are not mirrored.' },
        { text: 'Only if the threes are equal', why: 'They are, and it does not help.' }
      ]
    },
    {
      q: 'A symmetric tree has $n$ nodes. What is true for $n$?',
      choices: [
        { text: 'It is odd, unless the tree is empty', why: 'The root is alone, all others come in pairs.', right: true },
        { text: 'It is even', why: 'The root has no partner but itself.' },
        { text: 'It is a power of two', why: 'Three nodes can be symmetric.' }
      ]
    },
    {
      q: 'How many pairs are compared in a symmetric tree with $n$ nodes?',
      choices: [
        { text: 'About $n / 2$ pairs of nodes', why: 'Each comparison settles two nodes.', right: true },
        { text: '$n^2$', why: 'Each node has just one partner.' },
        { text: '$1$', why: 'All levels must be compared.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is compared with its partner once.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-for-symmetrical-bts',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/symmetric-binary-tree'
  }
};
