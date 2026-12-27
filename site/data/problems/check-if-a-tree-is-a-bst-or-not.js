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
  'procedure isSearchTree(root):',
  '  return check(root, -infinity, +infinity)',
  '',
  'procedure check(node, low, high):',
  '  if node is null: return true',
  '  if node.val <= low or node.val >= high: return false',
  '  return check(node.left, low, node.val) and check(node.right, node.val, high)'
];

export default {
  slug: 'check-if-a-tree-is-a-bst-or-not',
  topic: 'bst',
  title: 'Check if a tree is a BST or not',
  summary: 'Is a binary tree a search tree? For every node, all values in its left side must be smaller and all values in its right side larger. Equal values are not allowed.',
  defaultInput: { root: [8, 4, 12, 2, 9] },
  extraInputs: [{ root: [8, 4, 12, 2, 6, 10, 14] }, { root: [5] }, { root: [] }, { root: [3, 3] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 7)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const ids = root.map((_, i) => i).filter((i) => has(root, i));
    if (Math.random() < 0.55) {
      const [x, y] = ids.sort(() => Math.random() - 0.5);
      if (y !== undefined) [root[x], root[y]] = [root[y], root[x]];
    }
    return { root: Array.from(root, (v) => v ?? null) };
  },
  expected({ root }) {
    const walk = (i) => (has(root, i) ? [...walk(2 * i + 1), root[i], ...walk(2 * i + 2)] : []);
    return walk(0).every((v, k, all) => !k || all[k - 1] < v);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'TreeNode* grow(int depth, int low, int high) { if (!depth || rand() % 4 == 0 || high - low < 2) return nullptr; int v = low + 1 + rand() % (high - low - 1); TreeNode* x = new TreeNode(v); x->left = grow(depth - 1, low, v); x->right = grow(depth - 1, v, high); if (rand() % 25 == 0) x->val += rand() % 21 - 10; return x; }',
    'void walk(TreeNode* x, std::vector<int>& w) { if (!x) return; walk(x->left, w); w.push_back(x->val); walk(x->right, w); }',
    'int main() {',
    '  for (int t = 0; t < 5000; ++t) {',
    '    TreeNode* root = grow(5, 0, 60);',
    '    std::vector<int> w;',
    '    walk(root, w);',
    '    bool want = true;',
    '    for (size_t i = 1; i < w.size(); ++i) if (w[i] <= w[i - 1]) want = false;',
    '    if (isSearchTree(root) != want) return 1;',
    '  }',
    '  TreeNode edge(-2147483647 - 1);',
    '  edge.right = new TreeNode(2147483647);',
    '  return isSearchTree(&edge) ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: 'Every node fits its own children, and the tree is still wrong. How can that be?',
    uses: [
      { title: 'Passing limits down', detail: 'A rule about whole sides turns into two numbers that each call hands on.' },
      { title: 'Testing your own trees', detail: 'After writing insert or delete, this check tells you at once whether the order still holds.' }
    ]
  },
  story: {
    title: 'The corridor gets narrower',
    text: 'You walk down the tree through a corridor with two walls: a lowest and a highest value. At the root the walls are infinitely far apart. If you go left from $8$, the right wall moves to $8$, for everything there must be smaller. If you then go right from $4$, the left wall moves to $4$. Now only values between $4$ and $8$ may stand here. A $9$ in this place fits its parent $4$, but it breaks the wall that an earlier node has set.'
  },
  guessFirst: {
    question: 'You go left from $8$, then right from $4$. Which values may stand there?',
    choices: ['Between $4$ and $8$', 'All larger than $4$', 'All smaller than $8$'],
    correctIndex: 0,
    explanation: 'Both turns have set a limit, and both still hold.'
  },
  onlyOneNote: 'You can also walk in inorder and check that the values rise. That is just as fast.',
  approaches: [
    {
      id: 'two-limits',
      name: 'Carry two limits down',
      wasteful: null,
      idea: 'Give each call a lower and an upper limit. The node must lie between them. To the left the upper limit becomes the node, to the right the lower one.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <climits>',
        '',
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'bool check(TreeNode* node, long long low, long long high) {',
        '    if (node == nullptr) {',
        '        return true;',
        '    }',
        '    if (node->val <= low || node->val >= high) {',
        '        return false;',
        '    }',
        '    return check(node->left, low, node->val) && check(node->right, node->val, high);',
        '}',
        '',
        'bool isSearchTree(TreeNode* root) {',
        '    return check(root, LLONG_MIN, LLONG_MAX);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must hold for each node?',
          answer: 'It lies between the limits that all nodes above it have set.',
          choices: [
            { text: 'It lies between the limits from above', why: 'Each turn on the way down sets one limit.', right: true },
            { text: 'Left child smaller, right child larger', why: 'That is not enough: a grandchild may break the rule.' },
            { text: 'It is larger than its parent', why: 'Left children are smaller.' }
          ],
          code: ['each node must lie between the limits set above it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same check for each node, with its own limits.',
          choices: [
            { text: 'Check the node, then both sides', why: 'Each side gets limits that fit it.', right: true },
            { text: 'Compare all pairs of nodes', why: 'That would take $O(n^2)$.' },
            { text: 'Sort the values', why: 'Sorting says nothing about places.' }
          ],
          code: ['check(node):', '  node lies between its limits', '  and both sides pass, with new limits'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You go to the left side. Which limit changes?',
          answer: 'The upper one becomes the value of the node.',
          choices: [
            { text: 'The upper limit becomes `node.val`', why: 'All on the left must be smaller than the node.', right: true },
            { text: 'The lower limit becomes `node.val`', why: 'That is for the right side.' },
            { text: 'Both change', why: 'The other limit still holds as it was.' }
          ],
          code: ['procedure check(node, low, high):', '  node.val must lie between low and high', plan[6]],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are the limits at the root?',
          answer: 'There are none: minus and plus infinity.',
          choices: [
            { text: 'Infinitely low and infinitely high', why: 'The root may hold any value.', right: true },
            { text: '$0$ and the largest value', why: 'Values can be negative, and you do not know the largest.' },
            { text: 'The values of its children', why: 'Limits come from above.' }
          ],
          code: [...plan.slice(0, 4), '  node.val must lie between low and high', plan[6]],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node is equal to its limit. What then?',
          answer: 'It fails.',
          choices: [
            { text: 'Return `false`', why: 'Equal values are not allowed on either side.', right: true },
            { text: 'Return `true`', why: 'The rule says smaller or larger, not equal.' },
            { text: 'Look at its children first', why: 'They cannot repair it.' }
          ],
          code: [...plan.slice(0, 4), ...plan.slice(5)],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does an empty place return?',
          answer: '`true`. Nobody there breaks a rule.',
          choices: [
            { text: '`true`', why: 'An empty tree is a search tree, too.', right: true },
            { text: '`false`', why: 'Then every tree would fail at its ends.' },
            { text: 'Its limits', why: 'The answer must be true or false.' }
          ],
          code: plan,
          added: [4]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const done = [];
        let asks = 0;
        const show = (v) => (v === -Infinity ? '-∞' : v === Infinity ? '+∞' : v);
        const push = (i, low, high, o) => steps.push({ items: [], ...(root.length ? { graph: draw(root, { active: i !== null && has(root, i) ? [`t${i}`] : [], done: done.map((x) => `t${x}`) }) } : {}), callStack: [...stack], vars: { low: show(low), high: show(high) }, ...o });
        const check = (i, low, high) => {
          stack.push(`check(${has(root, i) ? root[i] : 'null'}, ${show(low)}, ${show(high)})`);
          if (!has(root, i)) {
            if (!root.length) push(i, low, high, { say: 'There is no node.', pseudoLine: 4, cppLine: 10, ask: ask('Is an empty tree a search tree?', ['It is', 'Nobody breaks the rule.', true], ['It is not', 'There is no node that fails.'], ['It cannot be said', 'The first line covers it.']) });
            push(i, low, high, { say: 'An empty place. Return true.', pseudoLine: 4, cppLine: [10, 11] });
            stack.pop();
            return true;
          }
          const v = root[i];
          const fits = v > low && v < high;
          const o = { say: `${v} must lie between ${show(low)} and ${show(high)}.`, pseudoLine: 5, cppLine: 13 };
          if (asks < 3 && (!fits || i > 2 || root.length < 4) && (asks < 2 || !fits)) {
            asks++;
            const wall = v <= low ? low : high;
            o.ask = ask(`Does ${v} fit here?`, ['It fits', fits ? 'It lies between both limits.' : `It is ${v === wall ? 'equal to' : v <= low ? 'not larger than' : 'not smaller than'} the limit ${wall}.`, fits], ['It does not fit', fits ? 'It lies between both limits.' : `It is ${v === wall ? 'equal to' : v <= low ? 'not larger than' : 'not smaller than'} the limit ${wall}.`, !fits], ['It depends on its children', 'They are checked later, with limits of their own.']);
          }
          push(i, low, high, o);
          if (!fits) {
            push(i, low, high, { say: `${v} breaks a limit. Return false.`, pseudoLine: 5, cppLine: [13, 14] });
            stack.pop();
            return false;
          }
          done.push(i);
          push(i, low, high, { say: `It fits. On its left the upper limit becomes ${v}, on its right the lower limit.`, pseudoLine: 6, cppLine: 16 });
          const ok = check(2 * i + 1, low, v) && check(2 * i + 2, v, high);
          push(i, low, high, { say: ok ? `Both sides of ${v} pass. Return true.` : `Something below ${v} failed. Return false.`, pseudoLine: 6, cppLine: 16 });
          stack.pop();
          return ok;
        };
        const result = check(0, -Infinity, Infinity);
        push(null, -Infinity, Infinity, { say: result ? 'Every node fits. It is a search tree.' : 'One node does not fit. It is no search tree.', pseudoLine: 1, cppLine: 20, result });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing each node only with its children.',
    'Using the smallest and largest `int` as first limits. A node with exactly this value would fail.',
    'Allowing equal values with `<` instead of `<=`.'
  ],
  quiz: [
    {
      q: 'Root $10$, left child $5$, and $5$ has the right child $11$. Which test finds the mistake?',
      choices: [
        { text: '$11$ against the upper limit $10$', why: 'The limit comes from the root.', right: true },
        { text: '$11$ against its parent $5$', why: '$11$ is larger than $5$, so this test passes.' },
        { text: '$5$ against the root', why: '$5$ is smaller than $10$, as it should be.' }
      ]
    },
    {
      q: 'How many limits can a node have to respect?',
      choices: [
        { text: 'At most two: the tightest from below and from above', why: 'All the others are weaker.', right: true },
        { text: 'One for each node above it, and all must be stored', why: 'The tightest two are enough.' },
        { text: 'One', why: 'A node between two turns has two.' }
      ]
    },
    {
      q: 'Which other check is right?',
      choices: [
        { text: 'The inorder list rises strictly', why: 'That is the case exactly for search trees.', right: true },
        { text: 'The preorder list rises', why: 'In preorder the root comes before smaller values.' },
        { text: 'Each level rises from left to right', why: 'The tree in the default example passes that and is still wrong.' }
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
    practice: 'https://takeuforward.org/practice/dsa/check-if-a-tree-is-a-bst-or-not',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/validate-binary-search-tree'
  }
};
