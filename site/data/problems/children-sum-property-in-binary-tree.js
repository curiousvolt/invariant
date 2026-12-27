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
  'procedure sumHolds(node):',
  '  if node is null: return true',
  '  if node has no children: return true',
  '  sum = 0',
  '  if node.left is not null: sum = sum + node.left.val',
  '  if node.right is not null: sum = sum + node.right.val',
  '  if sum != node.val: return false',
  '  return sumHolds(node.left) and sumHolds(node.right)'
];

export default {
  slug: 'children-sum-property-in-binary-tree',
  topic: 'binary-trees',
  title: 'Children Sum Property in Binary Tree',
  summary: 'Does every node with children hold exactly the sum of its children\'s values? A missing child counts as $0$. Leaves need no check.',
  defaultInput: { root: [12, 7, 5, 3, 4, null, 5] },
  extraInputs: [{ root: [6] }, { root: [9, 4, 5, 1, 2] }, { root: [3, 1, 1] }, { root: [] }],
  makeInput() {
    const root = Array(7).fill(null);
    for (let i = 3; i < 7; i++) if (Math.random() < 0.7) root[i] = 1 + Math.floor(Math.random() * 9);
    for (let i = 2; i >= 0; i--) {
      const kids = [root[2 * i + 1], root[2 * i + 2]].filter((x) => x !== null);
      root[i] = kids.length ? kids.reduce((x, y) => x + y, 0) : 1 + Math.floor(Math.random() * 9);
    }
    if (Math.random() < 0.5) root[Math.floor(Math.random() * 3)] += 1 + Math.floor(Math.random() * 3);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    return root.every((x, i) => x === null || (!has(root, 2 * i + 1) && !has(root, 2 * i + 2)) || x === (root[2 * i + 1] ?? 0) + (root[2 * i + 2] ?? 0));
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth, bool good) {',
    '  if (!depth || rand() % 4 == 0) return nullptr;',
    '  TreeNode* x = new TreeNode(1 + rand() % 5);',
    '  x->left = grow(depth - 1, good); x->right = grow(depth - 1, good);',
    '  if (x->left || x->right) x->val = (x->left ? x->left->val : 0) + (x->right ? x->right->val : 0) + (good || rand() % 6 ? 0 : 1);',
    '  return x;',
    '}',
    'bool check(TreeNode* x) { if (!x || (!x->left && !x->right)) return true; int s = 0; if (x->left) s += x->left->val; if (x->right) s += x->right->val; bool l = check(x->left), r = check(x->right); return s == x->val && l && r; }',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) { TreeNode* x = grow(4, t % 2); if (sumHolds(x) != check(x) || (t % 2 && !sumHolds(x))) return 1; }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A rule for a whole tree is often just a small rule that must hold at each node.',
    uses: [
      { title: 'Budgets', detail: 'The sum of a department should equal the sums of its teams. One wrong number, and the report does not add up.' },
      { title: 'Checking at each node', detail: 'Test here, then ask both sides. This pattern solves many yes-or-no questions about trees.' }
    ]
  },
  story: {
    title: 'Every boss checks one level',
    text: 'In a company everyone writes down a number, and each boss should have the sum of the direct team. Nobody has to know the whole company. Each boss adds up the numbers right below and compares. If all of them say "fits", the whole tree fits. If one says "does not fit", the answer is settled. Those without a team have nothing to check.'
  },
  guessFirst: {
    question: 'A node holds $10$. Its children hold $4$ and $6$, and below the $4$ hang $1$ and $2$. Does the rule hold?',
    choices: ['It holds', 'It does not', 'Only the root matters'],
    correctIndex: 1,
    explanation: 'The root is fine, but $1 + 2$ is not $4$.'
  },
  onlyOneNote: 'You can also walk through the levels with a queue. It checks the same small rule at each node.',
  approaches: [
    {
      id: 'check-each-node',
      name: 'Check each node',
      wasteful: null,
      idea: 'At each node add up the values of the children and compare. Then do the same for both sides.',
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
        'bool sumHolds(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return true;',
        '    }',
        '    if (node->left == nullptr && node->right == nullptr) {',
        '        return true;',
        '    }',
        '    int sum = 0;',
        '    if (node->left != nullptr) {',
        '        sum += node->left->val;',
        '    }',
        '    if (node->right != nullptr) {',
        '        sum += node->right->val;',
        '    }',
        '    if (sum != node->val) {',
        '        return false;',
        '    }',
        '    return sumHolds(node->left) && sumHolds(node->right);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must hold at each node with children?',
          answer: 'Its value is the sum of the children\'s values.',
          choices: [
            { text: 'Value = left child + right child', why: 'Only the direct children count.', right: true },
            { text: 'Value = sum of all nodes below', why: 'That is another rule.' },
            { text: 'Value is larger than both children', why: 'That is the rule of a heap.' }
          ],
          code: ['at each node: value = sum of the children'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same check for each node, by calling both sides.',
          choices: [
            { text: 'Check here, then call both children', why: 'So every node gets its turn.', right: true },
            { text: 'Check only the root', why: 'A mistake may be further down.' },
            { text: 'Add up the whole tree', why: 'The total says nothing about each node.' }
          ],
          code: ['sumHolds(node):', '  the sum of the children is node.val', '  and sumHolds holds for both children'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How is a missing child counted?',
          answer: 'As $0$.',
          choices: [
            { text: 'As $0$', why: 'It adds nothing.', right: true },
            { text: 'The check is skipped', why: 'With one child the rule still applies.' },
            { text: 'As $1$', why: 'Nothing is there.' }
          ],
          code: ['procedure sumHolds(node):', '  sum = 0', '  add node.left.val and node.right.val, if they are there', '  if sum != node.val: return false', '  return sumHolds(node.left) and sumHolds(node.right)'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does one call store?',
          answer: 'Its own small sum.',
          choices: [
            { text: '`sum`', why: 'It is used once and forgotten.', right: true },
            { text: 'The sums of all nodes', why: 'Each node checks only itself.' },
            { text: 'The height', why: 'It plays no role.' }
          ],
          code: ['procedure sumHolds(node):', ...plan.slice(3)],
          added: [1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node fails the check. What is returned?',
          answer: '`false`, without looking further.',
          choices: [
            { text: '`false` at once', why: 'One failure is enough.', right: true },
            { text: '`true` if the children are fine', why: 'All nodes must pass.' },
            { text: 'The difference', why: 'Only yes or no is asked.' }
          ],
          code: ['procedure sumHolds(node):', '  if node is null: return true', ...plan.slice(3)],
          added: [1, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why must leaves be treated separately?',
          answer: 'Their sum would be $0$, and that is not their value.',
          choices: [
            { text: 'They have no children to add up', why: 'Without the extra line every leaf would fail.', right: true },
            { text: 'They are not nodes', why: 'They are.' },
            { text: 'It only saves time', why: 'It changes the answer.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const done = [];
        let asks = 0;
        const push = (i, o, vars = {}) => steps.push({ items: [], graph: draw(root, { active: i === null || !has(root, i) ? [] : [`t${i}`], done: done.map((x) => `t${x}`) }), callStack: [...stack], vars, ...o });
        const holds = (i) => {
          stack.push(`sumHolds(${has(root, i) ? root[i] : 'null'})`);
          if (!has(root, i)) {
            if (!root.length) push(i, { say: 'There is no node.', pseudoLine: 1, cppLine: 8, ask: ask('Does the rule hold for an empty tree?', ['It does', 'Nobody breaks it.', true], ['It does not', 'There is no node that fails.'], ['It cannot be said', 'The first line covers it.']) });
            push(i, { say: 'There is no node here. Return true.', pseudoLine: 1, cppLine: [8, 9] });
            stack.pop();
            return true;
          }
          const [l, r] = [has(root, 2 * i + 1) ? root[2 * i + 1] : null, has(root, 2 * i + 2) ? root[2 * i + 2] : null];
          if (l === null && r === null) {
            if (root.length === 1) push(i, { say: `${root[i]} is a leaf.`, pseudoLine: 2, cppLine: 11, ask: ask('This node has no children. Does it pass?', ['It passes', 'There is nothing to add up.', true], ['It fails, for the sum is 0', 'The rule is only for nodes with children.'], ['It passes only if it is 0', 'Leaves may hold any value.']) });
            done.push(i);
            push(i, { say: `${root[i]} is a leaf. There is nothing to check. Return true.`, pseudoLine: 2, cppLine: [11, 12] });
            stack.pop();
            return true;
          }
          const sum = (l ?? 0) + (r ?? 0);
          const text = l === null ? `${r}` : r === null ? `${l}` : `${l} + ${r}`;
          const fits = sum === root[i];
          const o = { say: `The children of ${root[i]} give ${text}${text.includes('+') ? ` = ${sum}` : ''}.`, pseudoLine: [3, 4, 5], cppLine: [14, 15, ...(l === null ? [] : [16]), 18, ...(r === null ? [] : [19])] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The node holds ${root[i]}, its ${l === null || r === null ? 'only child holds' : 'children hold'} ${l === null || r === null ? text : `${l} and ${r}`}. What now?`, ['It passes. Check both sides', fits ? `The sum is ${sum}, just as it should be.` : `The sum is ${sum}, not ${root[i]}.`, fits], ['Return false', fits ? `The sum is ${sum}, just as it should be.` : `The sum is ${sum}, not ${root[i]}.`, !fits], ['Return true at once', fits ? 'The nodes below must pass too.' : 'The sum does not fit.']);
          }
          push(i, o, { sum });
          if (!fits) {
            push(i, { say: `${sum} is not ${root[i]}. Return false.`, pseudoLine: 6, cppLine: [21, 22] }, { sum });
            stack.pop();
            return false;
          }
          done.push(i);
          push(i, { say: `It fits. Now both sides of ${root[i]}.`, pseudoLine: 7, cppLine: 24 }, { sum });
          const ok = holds(2 * i + 1) && holds(2 * i + 2);
          push(i, { say: ok ? `Both sides below ${root[i]} pass. Return true.` : `Something below ${root[i]} failed. Return false.`, pseudoLine: 7, cppLine: 24 });
          stack.pop();
          return ok;
        };
        const result = holds(0);
        push(null, { say: result ? 'Each node passed. The rule holds.' : 'One node failed. The rule does not hold.', pseudoLine: 0, cppLine: 7, result });
        return steps;
      }
    }
  ],
  slips: [
    'Checking leaves as well. Then almost every tree fails.',
    'Reading `node.left.val` without testing whether there is a left child.',
    'Comparing with the sum of the whole side instead of the child\'s value.'
  ],
  quiz: [
    {
      q: 'Does the order in which nodes are checked matter for the answer?',
      choices: [
        { text: 'It does not', why: 'All must pass, in any order.', right: true },
        { text: 'It does, the root must be first', why: 'It is only convenient.' },
        { text: 'It does, leaves must be first', why: 'Each check needs only the values, not results from below.' }
      ]
    },
    {
      q: 'All leaves of a tree hold $1$ and the rule holds. What does the root hold?',
      choices: [
        { text: 'The number of leaves', why: 'The ones are added up level by level.', right: true },
        { text: 'The number of nodes', why: 'Inner nodes hold sums and add nothing new.' },
        { text: 'The height', why: 'It depends on how many leaves there are.' }
      ]
    },
    {
      q: 'The root holds $5$ and has one child that holds $5$. Does the root pass?',
      choices: [
        { text: 'It passes', why: 'The missing child counts as $0$.', right: true },
        { text: 'It fails', why: '$5 + 0 = 5$.' },
        { text: 'It needs two children', why: 'One is enough for the rule.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is checked at most once.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/children-sum-property-in-binary-tree',
    blog: null
  }
};
