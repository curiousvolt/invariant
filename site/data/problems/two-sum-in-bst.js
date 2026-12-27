// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure hasPair(root, k):   // root is not null',
  '  small = stack with the left edge of root     // top = smallest',
  '  large = stack with the right edge of root    // top = largest',
  '  while top of small and top of large are different nodes:',
  '    sum = value on top of small + value on top of large',
  '    if sum = k: return true',
  '    if sum < k: pop node from small, push the left edge of node.right',
  '    else: pop node from large, push the right edge of node.left',
  '  return false'
];

export default {
  slug: 'two-sum-in-bst',
  topic: 'bst',
  title: 'Two sum in BST',
  summary: 'Are there two different nodes in a binary search tree whose values add up to `k`? The tree has at least one node.',
  defaultInput: { root: [7, 3, 15, 1, 5, 9, 20], k: 14 },
  extraInputs: [{ root: [7, 3, 15, 1, 5, 9, 20], k: 13 }, { root: [5], k: 10 }, { root: [2, 1, 3], k: 4 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 8)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const all = root.filter((v) => v).sort(() => Math.random() - 0.5);
    return { root: Array.from(root, (v) => v ?? null), k: Math.random() < 0.5 && all.length > 1 ? all[0] + all[1] : 5 + Math.floor(Math.random() * 45) };
  },
  expected({ root, k }) {
    const all = root.filter((v) => v !== null);
    return all.some((x, i) => all.some((y, j) => i !== j && x + y === k));
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    set<int> all;',
    '    for (int n = 1 + rand() % 12; n > 0; --n) {',
    '      int v = rand() % 40 - 10;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    for (int k = -25; k <= 65; ++k) {',
    '      bool want = false;',
    '      for (int x : all) if (k - x != x && all.count(k - x)) want = true;',
    '      if (hasPair(root, k) != want) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a sorted array you would send one finger from the left and one from the right. Can you do that in a tree?',
    uses: [
      { title: 'Two known ideas together', detail: 'The two fingers of a sorted array, and a walk through a tree that can take breaks.' },
      { title: 'Little memory', detail: 'You never write the values into a list. Each finger remembers only its way down.' }
    ]
  },
  story: {
    title: 'A small one and a large one',
    text: 'One friend walks through the tree from the smallest value upwards, the other from the largest value downwards. They add their two values. If the sum is too small, the first friend takes the next larger one. If it is too large, the second friend takes the next smaller one. If it fits, they are done. If both meet at the same node, all pairs that could fit have been ruled out.'
  },
  guessFirst: {
    question: 'The smallest value is $1$, the largest is $20$, and you look for the sum $14$. Which value can be ruled out at once?',
    choices: ['$20$', '$1$', 'Neither'],
    correctIndex: 0,
    explanation: 'Even with the smallest partner, $20$ is too much.'
  },
  onlyOneNote: 'A shorter way: visit all nodes and keep their values in a set; for each value, look for $k$ minus the value. It needs $O(n)$ space and does not use the order.',
  approaches: [
    {
      id: 'two-ends',
      name: 'From both ends to the middle',
      wasteful: null,
      idea: 'Two stacks give the smallest and the largest value left. Sum too small: move the small end up. Sum too large: move the large end down.',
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
        'void pushEdge(stack<TreeNode*>& open, TreeNode* node, bool goLeft) {',
        '    while (node != nullptr) {',
        '        open.push(node);',
        '        node = goLeft ? node->left : node->right;',
        '    }',
        '}',
        '',
        'bool hasPair(TreeNode* root, int k) {',
        '    stack<TreeNode*> small;',
        '    stack<TreeNode*> large;',
        '    pushEdge(small, root, true);',
        '    pushEdge(large, root, false);',
        '    while (small.top() != large.top()) {',
        '        int sum = small.top()->val + large.top()->val;',
        '        if (sum == k) {',
        '            return true;',
        '        }',
        '        if (sum < k) {',
        '            TreeNode* node = small.top();',
        '            small.pop();',
        '            pushEdge(small, node->right, true);',
        '        } else {',
        '            TreeNode* node = large.top();',
        '            large.pop();',
        '            pushEdge(large, node->left, false);',
        '        }',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the idea?',
          answer: 'Pair the smallest value with the largest one and move the end that is wrong.',
          choices: [
            { text: 'Come from both ends of the order', why: 'Each step rules out one value for good.', right: true },
            { text: 'Try all pairs', why: 'That takes $O(n^2)$.' },
            { text: 'Look only at parents and children', why: 'The two nodes can be anywhere.' }
          ],
          code: ['smallest + largest: too small, move the small end; too large, move the large end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Add both ends, compare with $k$, move one end.',
          choices: [
            { text: 'Add, compare, move one end', why: 'Until it fits or the ends meet.', right: true },
            { text: 'Move both ends each time', why: 'Then you could step over the right pair.' },
            { text: 'Search for $k$', why: 'You look for two values, not for $k$ itself.' }
          ],
          code: ['repeat until both ends meet:', '  sum = small end + large end', '  if it fits: done', '  otherwise move one end'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The sum is too small. Which end moves?',
          answer: 'The small one, to the next larger value.',
          choices: [
            { text: 'The small end goes up', why: 'The small value fails even with the largest partner.', right: true },
            { text: 'The large end goes down', why: 'The sum would only get smaller.' },
            { text: 'Either one', why: 'Only one direction helps.' }
          ],
          code: ['repeat until both ends meet:', '  sum = small end + large end', '  if sum = k: return true', '  if sum < k: small end goes to the next larger value', '  else: large end goes to the next smaller value', 'return false'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you find the next larger value in a tree?',
          answer: 'With a stack that holds the open nodes, as in the BST iterator.',
          choices: [
            { text: 'With a stack for each end', why: 'Take the top, then push the edge of its other side.', right: true },
            { text: 'It is always the parent', why: 'A right side comes first.' },
            { text: 'With a search from the root', why: 'That works, but does the way down again each time.' }
          ],
          code: [plan[0], plan[1], plan[2], '  until both ends meet:', ...plan.slice(4)],
          added: [1, 2, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you stop without a pair?',
          answer: 'When both ends stand on the same node.',
          choices: [
            { text: 'Both ends are the same node', why: 'A node may not be paired with itself.', right: true },
            { text: 'One stack is empty', why: 'The ends meet before that.' },
            { text: 'The sum is larger than $k$', why: 'Then the large end moves on.' }
          ],
          code: plan,
          added: [3, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The tree is the single node $5$, and $k = 10$. What is the answer?',
          answer: '`false`. Both ends are the same node at once.',
          choices: [
            { text: '`false`', why: 'Two different nodes are needed.', right: true },
            { text: '`true`, for $5 + 5 = 10$', why: 'The same node may not count twice.' },
            { text: 'It needs its own line', why: 'The loop does not run.' }
          ],
          code: plan,
          added: [3]
        }
      ],
      generateSteps({ root, k }) {
        const steps = [];
        const [small, large] = [[], []];
        const gone = [];
        let asks = 0;
        const edge = (open, i, side) => {
          const from = open.length;
          for (; has(root, i); i = 2 * i + side) open.push(i);
          return open.slice(from).map((x) => root[x]);
        };
        const push = (o, vars = {}) => steps.push({ items: [], graph: draw(root, { active: [...new Set([small.at(-1), large.at(-1)])].map((x) => `t${x}`), pointers: { small: `t${small.at(-1)}`, large: `t${large.at(-1)}` }, done: gone.map((x) => `t${x}`) }), trays: [tray('small (top at the right)', small.map((x) => root[x])), tray('large (top at the right)', large.map((x) => root[x]))], vars: { k, ...vars }, ...o });
        edge(small, 0, 1);
        edge(large, 0, 2);
        push({ say: `The left edge gives the smallest value, ${root[small.at(-1)]}. The right edge gives the largest, ${root[large.at(-1)]}.`, pseudoLine: [1, 2], cppLine: [18, 19, 20, 21] });
        while (small.at(-1) !== large.at(-1)) {
          const [a, b] = [root[small.at(-1)], root[large.at(-1)]];
          const sum = a + b;
          const o = { say: `${a} + ${b} = ${sum}.`, pseudoLine: [3, 4], cppLine: [22, 23] };
          if (asks < 3) {
            asks++;
            const why = sum === k ? 'The sum fits.' : `${sum} is too ${sum < k ? 'small' : 'large'}.`;
            o.ask = ask(`You need ${k}. What now?`, ['Move the small end up', why, sum < k], ['Move the large end down', why, sum > k], ['The pair is found', why, sum === k]);
          }
          push(o, { sum });
          if (sum === k) {
            push({ say: `${a} and ${b} add up to ${k}.`, pseudoLine: 5, cppLine: [24, 25], result: true }, { sum });
            return steps;
          }
          const [open, first, other] = sum < k ? [small, 1, 2] : [large, 2, 1];
          const node = open.pop();
          gone.push(node);
          const added = edge(open, 2 * node + other, first);
          push({ say: `${sum} is too ${sum < k ? 'small' : 'large'}. ${root[node]} is out. The next ${sum < k ? 'larger' : 'smaller'} one is ${root[open.at(-1)]}${added.length ? ', from its other side' : ''}.`, pseudoLine: sum < k ? 6 : 7, cppLine: sum < k ? [27, 28, 29, 30] : [31, 32, 33, 34] });
        }
        if (!asks) push({ say: 'Both ends stand on the same node.', pseudoLine: 3, cppLine: 22, ask: ask('May it be paired with itself?', ['It may not', 'Two different nodes are needed.', true], ['It may', 'Two different nodes are needed.'], ['Only if it is the root', 'The place does not matter.']) });
        push({ say: `Both ends have met at ${root[small.at(-1)]}. No pair adds up to ${k}.`, pseudoLine: [3, 8], cppLine: [22, 37], result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Pairing a node with itself.',
    'Moving the large end down when the sum is too small.',
    'Pushing the wrong edge: the small end needs left edges, the large end right edges.'
  ],
  quiz: [
    {
      q: 'The sum is too large. Why can the largest value be ruled out for good?',
      choices: [
        { text: 'Even the smallest partner left is too much for it', why: 'All other partners are larger still.', right: true },
        { text: 'It has been used once', why: 'Values are ruled out by their sum, not by use.' },
        { text: 'It is a leaf', why: 'Its place in the tree does not matter.' }
      ]
    },
    {
      q: 'How many steps does the loop take at most?',
      choices: [
        { text: '$n - 1$', why: 'Each step rules out one node, and one is left when they meet.', right: true },
        { text: '$n^2$', why: 'Most pairs are never tried.' },
        { text: '$h$', why: 'The ends walk through the order, not down the tree.' }
      ]
    },
    {
      q: 'What is better about the way with a set of values?',
      choices: [
        { text: 'It works in any tree', why: 'It does not need the order.', right: true },
        { text: 'It needs less space', why: 'It may hold all $n$ values.' },
        { text: 'It is much faster', why: 'Both take $O(n)$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is pushed at most once on each stack.',
    space: '$O(h)$',
    spaceExplain: 'Each stack holds nodes of one way down. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/two-sum-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/two-sum-in-bst'
  }
};
