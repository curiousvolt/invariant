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
  'procedure lca(root, p, q):',
  '  node = root',
  '  repeat:',
  '    if p < node.val and q < node.val: node = node.left',
  '    else if p > node.val and q > node.val: node = node.right',
  '    else: return node'
];

export default {
  slug: 'lca-in-bst',
  topic: 'bst',
  title: 'LCA in BST',
  summary: 'Two values `p` and `q` are in a binary search tree. Find their lowest common ancestor: the lowest node that has both of them below it. A node counts as being below itself.',
  defaultInput: { root: [8, 4, 12, 2, 6, 10, 14, null, null, 5, 7], p: 5, q: 7 },
  extraInputs: [{ root: [8, 4, 12, 2, 6], p: 2, q: 12 }, { root: [8, 4, 12, 2, 6], p: 4, q: 6 }, { root: [5], p: 5, q: 5 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 10)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const all = root.filter((v) => v).sort(() => Math.random() - 0.5);
    return { root: Array.from(root, (v) => v ?? null), p: all[0], q: all[1] ?? all[0] };
  },
  expected({ root, p, q }) {
    const up = (i) => (i ? [i, ...up((i - 1) >> 1)] : [0]);
    const mine = up(root.indexOf(p));
    return root[up(root.indexOf(q)).find((i) => mine.includes(i))];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::map<int, std::vector<TreeNode*>> way;',
    '    for (int k = 1 + rand() % 20; k > 0; --k) {',
    '      int v = rand() % 200;',
    '      if (way.count(v)) continue;',
    '      std::vector<TreeNode*> w;',
    '      TreeNode** at = &root;',
    '      while (*at) { w.push_back(*at); at = v < (*at)->val ? &(*at)->left : &(*at)->right; }',
    '      *at = new TreeNode(v);',
    '      w.push_back(*at);',
    '      way[v] = w;',
    '    }',
    '    for (auto& a : way) for (auto& b : way) {',
    '      TreeNode* want = nullptr;',
    '      for (size_t i = 0; i < a.second.size() && i < b.second.size() && a.second[i] == b.second[i]; ++i) want = a.second[i];',
    '      if (lca(root, a.first, b.first) != want) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In any tree you must search for both nodes. In a search tree you walk down once and see where their ways part.',
    uses: [
      { title: 'Distances in a tree', detail: 'The shortest way between two nodes leads through their lowest common ancestor.' },
      { title: 'Two searches at once', detail: 'As long as both want to go to the same side, one walk serves both.' }
    ]
  },
  story: {
    title: 'Two friends at a crossing',
    text: 'Two friends start together at the root. Each looks for an own number. At every node they ask for the way. As long as both are sent to the same side, they walk together. At some node one is sent left and the other right, or one of them has arrived. Here their common way ends. This node is the last one that both have passed, and that is the lowest common ancestor.'
  },
  guessFirst: {
    question: 'You stand at $8$ and look for $5$ and $12$. What is their lowest common ancestor?',
    choices: ['$8$', '$5$', 'You must look further down'],
    correctIndex: 0,
    explanation: '$5$ is on the left, $12$ is on the right. Their ways part here.'
  },
  onlyOneNote: 'The way for general trees works here too, but it visits all nodes. The order makes one walk down enough.',
  approaches: [
    {
      id: 'where-ways-part',
      name: 'Walk down until the ways part',
      wasteful: null,
      idea: 'Both smaller: go left. Both larger: go right. Otherwise the ways part here, and this node is the answer.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'TreeNode* lca(TreeNode* root, int p, int q) {',
        '    TreeNode* node = root;',
        '    while (true) {',
        '        if (p < node->val && q < node->val) {',
        '            node = node->left;',
        '        } else if (p > node->val && q > node->val) {',
        '            node = node->right;',
        '        } else {',
        '            return node;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which node are you looking for?',
          answer: 'The last one on the common way from the root to $p$ and to $q$.',
          choices: [
            { text: 'The last node on the common way', why: 'After it the two ways differ.', right: true },
            { text: 'The first node on the common way', why: 'That is always the root.' },
            { text: 'The value in the middle between $p$ and $q$', why: 'It need not be in the tree.' }
          ],
          code: ['walk down as long as p and q are on the same side'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step down for both together.',
          choices: [
            { text: 'One common step down', why: 'As long as both want to go the same way.', right: true },
            { text: 'One step for $p$, then one for $q$', why: 'They go together until they part.' },
            { text: 'One step up from $p$', why: 'Nodes do not know their parents.' }
          ],
          code: ['node = root', 'repeat:', '  if p and q are on the same side: go there', '  otherwise: node is the answer'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Both are smaller than the node. What does that mean?',
          answer: 'Both are on the left, so go left.',
          choices: [
            { text: 'Go left', why: 'The left child still has both below it, or is one of them.', right: true },
            { text: 'The node is the answer', why: 'There is a lower one that has both below it.' },
            { text: 'Go right', why: 'Only larger values are there.' }
          ],
          code: ['node = root', 'repeat:', '  if both are smaller: node = node.left', '  else if both are larger: node = node.right', '  else: node is the answer'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the current node.',
          choices: [
            { text: 'One pointer `node`', why: 'The way behind you is not needed.', right: true },
            { text: 'Both ways as lists', why: 'That is needed only in trees without order.' },
            { text: 'Whether $p$ was seen', why: 'If $p$ is the node, the loop stops there anyway.' }
          ],
          code: [plan[0], plan[1], plan[2], '    if both are smaller: node = node.left', '    else if both are larger: node = node.right', plan[5]],
          added: [0, 1, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The node is $p$ itself. What happens?',
          answer: 'Neither condition holds, so $p$ is returned.',
          choices: [
            { text: 'It is the answer', why: '$q$ is below it, and a node counts as below itself.', right: true },
            { text: 'Go on towards $q$', why: 'Then $p$ would no longer be below the node.' },
            { text: 'It needs its own test', why: '$p$ is neither smaller nor larger than itself, so the last line catches it.' }
          ],
          code: plan,
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can `node` become `null`?',
          answer: 'It cannot, because both values are in the tree.',
          choices: [
            { text: 'It cannot, if both are in the tree', why: 'Every step goes towards at least one real node.', right: true },
            { text: 'It can at a leaf', why: 'A leaf is reached only if it is $p$ and $q$ at once.' },
            { text: 'It can if $p$ is larger than $q$', why: 'The two conditions treat both alike.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ root, p, q }) {
        const steps = [];
        let [i, asks] = [0, 0];
        const push = (o, extra = {}) => steps.push({ items: [], graph: draw(root, { active: [`t${i}`], done: [p, q].map((v) => `t${root.indexOf(v)}`), ...extra }), vars: { p, q }, ...o });
        push({ say: `Look for ${p} and ${q} together. Start at the root ${root[0]}.`, pseudoLine: 1, cppLine: 8 });
        for (;;) {
          const v = root[i];
          const [low, high] = [p < v && q < v, p > v && q > v];
          const o = { say: `Compare ${p} and ${q} with ${v}.`, pseudoLine: [2, 3, ...(low ? [] : [4])], cppLine: [9, 10, ...(low ? [] : [12])] };
          if (asks < 3 || (!low && !high && asks < 4)) {
            asks++;
            const why = low ? `Both are smaller than ${v}.` : high ? `Both are larger than ${v}.` : p === v || q === v ? `${v} is one of the two itself.` : `One is smaller, the other is larger than ${v}.`;
            o.ask = ask('What now?', ['Go left', why, low], ['Go right', why, high], [`${v} is the answer`, why, !low && !high]);
          }
          push(o);
          if (!low && !high) {
            push({ say: `${p === v || q === v ? `${v} is one of the two` : 'The ways part here'}. The lowest common ancestor is ${v}.`, pseudoLine: 5, cppLine: [14, 15], result: v }, { found: [`t${i}`] });
            return steps;
          }
          i = 2 * i + (low ? 1 : 2);
          push({ say: `Both are ${low ? 'smaller' : 'larger'}. Go ${low ? 'left' : 'right'} to ${root[i]}.`, pseudoLine: low ? 3 : 4, cppLine: low ? [10, 11] : [12, 13] });
        }
      }
    }
  ],
  slips: [
    'Testing whether `p` is left and `q` is right. It can be the other way round.',
    'Going on when the node is one of the two.',
    'Using this in a tree without order.'
  ],
  quiz: [
    {
      q: 'Between which two values does the answer always lie?',
      choices: [
        { text: 'Between $p$ and $q$, both included', why: 'The node is not smaller than both and not larger than both.', right: true },
        { text: 'Between the root and $p$', why: '$q$ matters just as much.' },
        { text: 'There is no such rule', why: 'The loop stops exactly at the first such node.' }
      ]
    },
    {
      q: 'Several nodes lie between $p$ and $q$. Which one is the answer?',
      choices: [
        { text: 'The highest one in the tree', why: 'It is the first one met on the way down.', right: true },
        { text: 'The lowest one', why: 'It does not have both below it.' },
        { text: 'The one in the middle', why: 'It depends on the shape of the tree.' }
      ]
    },
    {
      q: '$p$ is the root. What is the answer?',
      choices: [
        { text: 'The root, whatever $q$ is', why: 'The root has everything below it, itself included.', right: true },
        { text: '$q$', why: '$p$ is not below $q$, unless they are equal.' },
        { text: 'It depends on $q$', why: 'The loop stops at once.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'One way down. $h$ is the height.',
    space: '$O(1)$',
    spaceExplain: 'One pointer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/lca-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/lowest-common-ancestor-of-a-binary-search-tree'
  }
};
