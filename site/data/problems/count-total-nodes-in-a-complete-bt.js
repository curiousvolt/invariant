// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists the tree row by row. In a complete tree there are no gaps, so node i has the children 2i + 1 and 2i + 2.
const draw = (a, more = {}) => ({ layout: 'tree', directed: false, nodes: a.map((val, i) => ({ id: `t${i}`, val })), edges: a.map((_, i) => i).slice(1).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });
const edge = (a, i, step) => {
  const path = [];
  for (; i < a.length; i = 2 * i + step) path.push(i);
  return path;
};
const below = (a, i) => (i >= a.length ? [] : [i, ...below(a, 2 * i + 1), ...below(a, 2 * i + 2)]);

const plan = [
  'procedure countNodes(root):',
  '  if root is null: return 0',
  '  l = number of nodes on the way down, always left',
  '  r = number of nodes on the way down, always right',
  '  if l = r: return 2^l - 1',
  '  return 1 + countNodes(root.left) + countNodes(root.right)'
];

export default {
  slug: 'count-total-nodes-in-a-complete-bt',
  topic: 'binary-trees',
  title: 'Count total nodes in a complete BT',
  summary: 'In a complete binary tree every level is full, except perhaps the last one, and that one is filled from the left without gaps. Count its nodes without visiting them all.',
  defaultInput: { root: [1, 2, 3, 4, 5, 6] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, 2, 3, 4, 5, 6, 7] }, { root: [1, 2] }, { root: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { root: pool.slice(0, 1 + Math.floor(Math.random() * 15)) };
  },
  expected({ root }) {
    return root.length;
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 0; n <= 600; ++n) {',
    '    std::vector<TreeNode*> all;',
    '    for (int i = 0; i < n; ++i) {',
    '      all.push_back(new TreeNode(i));',
    '      if (i % 2) all[(i - 1) / 2]->left = all[i];',
    '      else if (i) all[(i - 1) / 2]->right = all[i];',
    '    }',
    '    if (countNodes(n ? all[0] : nullptr) != n) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A rule about the shape of a tree is information. If you use it, you can count a million nodes by looking at a few hundred.',
    uses: [
      { title: 'Using what you know', detail: 'If a part is full, a formula gives its size at once.' },
      { title: 'Heaps', detail: 'A heap is a complete tree. This shape is why it fits into an array without gaps.' }
    ]
  },
  story: {
    title: 'Measure both edges',
    text: 'You want to know how many people sit in a hall where each row is twice as long as the one before. All rows are full, only the last one may have free seats on the right. Walk down along the left wall and count the rows, then along the right wall. If both numbers are equal, the last row is full too, and a formula gives the number of people. If not, split the hall in the middle. One of the two halves is surely full, and only the other one needs more work.'
  },
  guessFirst: {
    question: 'How many nodes has a full tree with $4$ levels?',
    choices: ['$15$', '$16$', '$8$'],
    correctIndex: 0,
    explanation: '$1 + 2 + 4 + 8 = 15 = 2^4 - 1$.'
  },
  onlyOneNote: 'Counting node by node works for every tree and takes $O(n)$. Here the shape lets you do better.',
  approaches: [
    {
      id: 'compare-the-edges',
      name: 'Compare the two edges',
      wasteful: null,
      idea: 'Measure the way down on the left edge and on the right edge. If they are equal, the tree is full and has $2^l - 1$ nodes. Otherwise count both sides in the same way.',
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
        'int countNodes(TreeNode* root) {',
        '    if (root == nullptr) {',
        '        return 0;',
        '    }',
        '    int l = 0;',
        '    int r = 0;',
        '    TreeNode* node = root;',
        '    while (node != nullptr) {',
        '        l++;',
        '        node = node->left;',
        '    }',
        '    node = root;',
        '    while (node != nullptr) {',
        '        r++;',
        '        node = node->right;',
        '    }',
        '    if (l == r) {',
        '        return (1 << l) - 1;',
        '    }',
        '    return 1 + countNodes(root->left) + countNodes(root->right);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you count nodes without visiting them?',
          answer: 'Find full parts and use the formula for them.',
          choices: [
            { text: 'Use a formula for full parts', why: 'A full tree with $l$ levels has $2^l - 1$ nodes.', right: true },
            { text: 'Count only the leaves', why: 'Even that would take about $n / 2$ steps.' },
            { text: 'Guess from the height', why: 'The last level may be nearly empty or full.' }
          ],
          code: ['full part: use the formula; otherwise split it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats when the tree is not full?',
          answer: 'The same question for both sides.',
          choices: [
            { text: 'Ask both sides', why: 'They are complete trees as well.', right: true },
            { text: 'Ask only the left side', why: 'The right side has nodes too.' },
            { text: 'Visit all nodes', why: 'That is what you want to avoid.' }
          ],
          code: ['countNodes(root):', '  if the tree is full: use the formula', '  otherwise: 1 + countNodes(root.left) + countNodes(root.right)'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find out whether the tree is full?',
          answer: 'Compare the length of its left and its right edge.',
          choices: [
            { text: 'Left edge as long as right edge', why: 'Then the last level reaches to the far right.', right: true },
            { text: 'Both children exist', why: 'That says nothing about the last level.' },
            { text: 'The last node is a left child', why: 'Then it is not full, for a right child is missing.' }
          ],
          code: ['procedure countNodes(root):', '  measure the left edge and the right edge', '  if they are equal: use the formula', '  return 1 + countNodes(root.left) + countNodes(root.right)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does one call store?',
          answer: 'Two lengths, `l` and `r`.',
          choices: [
            { text: '`l` and `r`', why: 'They are counted in nodes, from the root down.', right: true },
            { text: 'All nodes of both edges', why: 'Only the numbers matter.' },
            { text: 'The number of the last node', why: 'You do not know it yet.' }
          ],
          code: ['procedure countNodes(root):', plan[2], plan[3], '  if they are equal: use the formula', plan[5]],
          added: [1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Both edges have $3$ nodes. How many nodes are there?',
          answer: '$2^3 - 1 = 7$.',
          choices: [
            { text: '$7$', why: '$1 + 2 + 4$.', right: true },
            { text: '$6$', why: 'The edges are only the outside.' },
            { text: '$8$', why: 'That is $2^3$, one too many.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What ends the calls?',
          answer: 'An empty tree has $0$ nodes. A leaf is full.',
          choices: [
            { text: '`null` returns $0$', why: 'It appears when a node has only a left child.', right: true },
            { text: '`null` returns $1$', why: 'There is no node to count.' },
            { text: 'Nothing is needed', why: 'The missing right child of a node must be covered.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const done = [];
        let asks = 0;
        const push = (list, o, vars = {}) => steps.push({ items: [], graph: draw(root, { active: list.map((x) => `t${x}`), done: done.map((x) => `t${x}`) }), callStack: [...stack], vars, ...o });
        const count = (i) => {
          stack.push(`countNodes(${i < root.length ? root[i] : 'null'})`);
          if (i >= root.length) {
            if (!root.length) push([], { say: 'There is no node.', pseudoLine: 1, cppLine: 8, ask: ask('What is returned?', ['0', 'Nothing to count.', true], ['1', 'There is no root.'], ['An error', 'The first line covers this case.']) });
            push([], { say: 'There is no node here. Return 0.', pseudoLine: 1, cppLine: [8, 9] });
            stack.pop();
            return 0;
          }
          const [a, b] = [edge(root, i, 1), edge(root, i, 2)];
          const [l, r] = [a.length, b.length];
          push(a, { say: `From ${root[i]} always left: ${l} ${l === 1 ? 'node' : 'nodes'}.`, pseudoLine: 2, cppLine: [11, 13, 14, 15, 16] }, { l });
          const o = { say: `From ${root[i]} always right: ${r} ${r === 1 ? 'node' : 'nodes'}.`, pseudoLine: 3, cppLine: [12, 18, 19, 20, 21] };
          if (asks < 3) {
            asks++;
            const size = 2 ** l - 1;
            o.ask = l === r ? ask(`Both edges have ${l} ${l === 1 ? 'node' : 'nodes'}. How many nodes hang here, with ${root[i]}?`, [`${size}`, `The part is full: 2^${l} - 1.`, true], [`${size + 1}`, `2^${l} is one too many.`], [l === 1 ? '0' : `${2 ** (l - 1)}`, l === 1 ? `${root[i]} itself counts.` : 'That is only the last level.']) : ask(`The left edge has ${l} nodes, the right one ${r}. What now?`, ['Count both sides and add 1', 'The last level is not full here.', true], [`Return ${size}`, 'That would need a full last level.'], [`Return ${size + 1}`, 'Even a full part of this height has fewer nodes.']);
          }
          push(b, o, { l, r });
          let total;
          if (l === r) {
            total = 2 ** l - 1;
            const part = below(root, i);
            done.push(...part);
            push(part, { say: `Equal, so this part is full: ${total} ${total === 1 ? 'node' : 'nodes'}.`, pseudoLine: 4, cppLine: [23, 24] }, { l, r });
          } else {
            push([i], { say: `Not equal. Count the left and the right side of ${root[i]}.`, pseudoLine: 5, cppLine: 26 }, { l, r });
            const [x, y] = [count(2 * i + 1), count(2 * i + 2)];
            total = 1 + x + y;
            done.push(i);
            push([i], { say: `1 + ${x} + ${y} = ${total} nodes from ${root[i]} on.`, pseudoLine: 5, cppLine: 26 }, { l, r });
          }
          stack.pop();
          return total;
        };
        const result = count(0);
        push([], { say: `The tree has ${result} ${result === 1 ? 'node' : 'nodes'}.`, pseudoLine: 0, cppLine: 7, result });
        return steps;
      }
    }
  ],
  slips: [
    'Using this for trees that are not complete. Then equal edges prove nothing.',
    'Counting steps instead of nodes for `l`. Then the formula is off by one level.',
    'Writing `2 ^ l` in C++. That is another operation; use `1 << l`.'
  ],
  quiz: [
    {
      q: 'The tree is not full. What can you say about its two sides?',
      choices: [
        { text: 'At least one of them is full', why: 'The last level ends in only one of them.', right: true },
        { text: 'Neither is full', why: 'The end of the last level lies in only one side.' },
        { text: 'The right one is empty', why: 'It can hold many nodes.' }
      ]
    },
    {
      q: 'About how many nodes are looked at in a tree with a million nodes?',
      choices: [
        { text: 'Several hundred', why: 'About $20$ levels, with at most a few walks of $20$ steps on each.', right: true },
        { text: 'About half a million', why: 'Full parts are never entered.' },
        { text: 'Exactly $20$', why: 'Edges are measured again in smaller parts.' }
      ]
    },
    {
      q: 'Can `r` be larger than `l`?',
      choices: [
        { text: 'It cannot', why: 'The last level is filled from the left.', right: true },
        { text: 'It can, by one', why: 'Then there would be a gap on the left.' },
        { text: 'It can, in large trees', why: 'The rule holds for any size.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log^2 n)$',
    timeExplain: 'On each of the $\\log n$ levels at most two parts are measured, each in $\\log n$ steps. The full one ends there.',
    space: '$O(\\log n)$',
    spaceExplain: 'One open call for each level.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-total-nodes-in-a-complete-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/count-nodes-in-a-complete-binary-tree'
  }
};
