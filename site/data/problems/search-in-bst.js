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
const part = (a, i) => (has(a, i) ? [i, ...part(a, 2 * i + 1), ...part(a, 2 * i + 2)] : []);

const plan = [
  'procedure search(root, x):',
  '  node = root',
  '  while node is not null and node.val != x:',
  '    if x < node.val: node = node.left',
  '    else: node = node.right',
  '  return node'
];

export default {
  slug: 'search-in-bst',
  topic: 'bst',
  title: 'Search in BST',
  summary: 'Find the node with the value `x` in a binary search tree. Return the part of the tree that starts at this node, listed in preorder (node, left side, right side). If `x` is not in the tree, the answer is empty.',
  defaultInput: { root: [8, 3, 10, 1, 6, null, 14], x: 6 },
  extraInputs: [{ root: [8, 3, 10, 1, 6, null, 14], x: 9 }, { root: [5], x: 5 }, { root: [], x: 1 }, { root: [4, 2, 7, 1, 3], x: 2 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 9)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const all = root.filter((v) => v);
    return { root: Array.from(root, (v) => v ?? null), x: Math.random() < 0.6 ? all[Math.floor(Math.random() * all.length)] : 1 + Math.floor(Math.random() * 30) };
  },
  expected({ root, x }) {
    const i = root.indexOf(x);
    const pre = (k) => (has(root, k) ? [root[k], ...pre(2 * k + 1), ...pre(2 * k + 2)] : []);
    return i < 0 ? [] : pre(i);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::map<int, TreeNode*> all;',
    '    for (int k = rand() % 20; k > 0; --k) {',
    '      int v = rand() % 40;',
    '      if (all.count(v)) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = all[v] = new TreeNode(v);',
    '    }',
    '    for (int x = -1; x <= 41; ++x) if (search(root, x) != (all.count(x) ? all[x] : nullptr)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You never have to look at the whole tree. Each node sends you to one side and rules out the other.',
    uses: [
      { title: 'Binary search with pointers', detail: 'It is the same idea as in a sorted array: compare once, throw one part away.' },
      { title: 'The base of everything else', detail: 'Inserting, deleting and finding neighbours all begin with this walk.' }
    ]
  },
  story: {
    title: 'Ask the way at each crossing',
    text: 'You are looking for house number $6$ in a town of crossings. At each crossing stands a sign with a number. If your number is smaller, turn left. If it is larger, turn right. If it is equal, you have arrived. You never turn back, for the sign has told you that the other road cannot lead to your house. If a road ends, the house does not exist.'
  },
  guessFirst: {
    question: 'The root is $8$ and you look for $6$. Where can $6$ be?',
    choices: ['Only in the left side', 'Only in the right side', 'On both sides'],
    correctIndex: 0,
    explanation: 'Everything in the right side is larger than $8$.'
  },
  onlyOneNote: 'The same can be written with recursion. The loop is as short and needs no call stack.',
  approaches: [
    {
      id: 'walk-down',
      name: 'Walk down, one side each time',
      wasteful: null,
      idea: 'Compare $x$ with the node. Smaller: go left. Larger: go right. Equal or no node: stop.',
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
        'TreeNode* search(TreeNode* root, int x) {',
        '    TreeNode* node = root;',
        '    while (node != nullptr && node->val != x) {',
        '        if (x < node->val) {',
        '            node = node->left;',
        '        } else {',
        '            node = node->right;',
        '        }',
        '    }',
        '    return node;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does one comparison tell you?',
          answer: 'On which side $x$ must be, if it is in the tree.',
          choices: [
            { text: 'The only side where $x$ can be', why: 'Smaller ones are on the left, larger ones on the right.', right: true },
            { text: 'Whether $x$ is in the tree', why: 'Only if it is equal.' },
            { text: 'How deep $x$ is', why: 'That you learn on the way.' }
          ],
          code: ['compare, go to the only side that can hold x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step down.',
          choices: [
            { text: 'Compare and step down', why: 'Each step leaves a smaller tree.', right: true },
            { text: 'Visit all nodes in order', why: 'That would not use the rule of the tree.' },
            { text: 'Go back up when a side is empty', why: 'There is nothing to find elsewhere.' }
          ],
          code: ['node = root', 'until x is found:', '  step to the side where x must be'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$x$ is smaller than the node. Where do you go?',
          answer: 'To the left child.',
          choices: [
            { text: 'Left', why: 'All smaller values are there.', right: true },
            { text: 'Right', why: 'There are only larger ones.' },
            { text: 'To the parent', why: 'You came from there.' }
          ],
          code: ['node = root', 'until x is found:', '  if x < node.val: node = node.left', '  else: node = node.right'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the current node.',
          choices: [
            { text: 'One pointer `node`', why: 'You never go back.', right: true },
            { text: 'The way so far', why: 'It is not needed again.' },
            { text: 'All values seen', why: 'They have been ruled out.' }
          ],
          code: [plan[0], plan[1], '  while node.val != x:', plan[3], plan[4], plan[5]],
          added: [0, 1, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the loop stop?',
          answer: 'When $x$ is found, or when there is no node any more.',
          choices: [
            { text: 'Found, or no node left', why: 'Both cases are in one condition.', right: true },
            { text: 'Only when found', why: 'A missing value would lead to a crash.' },
            { text: 'At a leaf', why: 'The leaf itself must still be compared.' }
          ],
          code: plan,
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned if $x$ is not in the tree?',
          answer: '`null`, for that is where `node` has ended.',
          choices: [
            { text: '`null`', why: 'This needs no extra line.', right: true },
            { text: 'The last node seen', why: 'It has another value.' },
            { text: 'The root', why: 'It has another value too.' }
          ],
          code: plan,
          added: [5]
        }
      ],
      generateSteps({ root, x }) {
        const steps = [];
        let [i, asks] = [0, 0];
        const gone = [];
        const push = (o, extra = {}) => steps.push({ items: [], ...(root.length ? { graph: draw(root, { active: has(root, i) ? [`t${i}`] : [], done: gone.map((k) => `t${k}`), ...extra }) } : {}), vars: { x }, ...o });
        if (!root.length) {
          push({ say: 'The tree is empty.', pseudoLine: [1, 2], cppLine: [8, 9], ask: ask('What is returned?', ['null', 'There is no node with this value.', true], ['The root', 'There is no root.'], ['x itself', 'A node is asked for.']) });
          push({ say: `${x} is not here.`, pseudoLine: 5, cppLine: 16, result: [] });
          return steps;
        }
        push({ say: `Look for ${x}. Start at the root ${root[0]}.`, pseudoLine: 1, cppLine: 8 });
        while (has(root, i)) {
          const v = root[i];
          const o = { say: `Compare ${x} with ${v}.`, pseudoLine: 2, cppLine: 9 };
          if (asks < 3) {
            asks++;
            o.ask = ask('What now?', ['Go left', x < v ? `All values smaller than ${v} are there.` : `Only values smaller than ${v} are there.`, x < v], ['Go right', x > v ? `All values larger than ${v} are there.` : `Only values larger than ${v} are there.`, x > v], ['Stop, it is found', x === v ? 'The values are equal.' : 'The values differ.', x === v]);
          }
          push(o);
          if (v === x) break;
          const other = x < v ? 2 * i + 2 : 2 * i + 1;
          gone.push(i, ...part(root, other));
          i = 2 * i + (x < v ? 1 : 2);
          push({ say: `${x} is ${x < v ? 'smaller' : 'larger'} than ${v}. Go ${x < v ? 'left' : 'right'}${has(root, i) ? ` to ${root[i]}` : ', but there is no node'}.`, pseudoLine: x < v ? 3 : 4, cppLine: x < v ? [10, 11] : [12, 13] });
        }
        const found = has(root, i);
        const result = part(root, i).map((k) => root[k]);
        push({ say: found ? `Found. The part below ${x}, in preorder: ${result.join(', ')}.` : `The way ends here. ${x} is not in the tree.`, pseudoLine: 5, cppLine: 16, result }, { found: part(root, i).map((k) => `t${k}`) });
        return steps;
      }
    }
  ],
  slips: [
    'Searching both sides. That works, but throws the rule of the tree away.',
    'Reading `node.val` before testing for `null`.',
    'Mixing up left and right.'
  ],
  quiz: [
    {
      q: 'How long can a search take in the worst tree with $n$ nodes?',
      choices: [
        { text: 'About $n$ steps', why: 'If the tree is a chain, each step rules out only one node.', right: true },
        { text: 'About $\\log n$ steps', why: 'That is so for a balanced tree.' },
        { text: 'About $n^2$ steps', why: 'Each node is visited at most once.' }
      ]
    },
    {
      q: 'Why does the test for `null` come first in the condition?',
      choices: [
        { text: 'If there is no node, its value must not be read', why: 'The second test is then skipped.', right: true },
        { text: 'It is faster', why: 'It is about safety.' },
        { text: 'The order does not matter', why: 'The other way round would read the value of nothing.' }
      ]
    },
    {
      q: 'You search in a normal binary tree without any order. What changes?',
      choices: [
        { text: 'Both sides must be searched', why: 'A comparison rules out nothing.', right: true },
        { text: 'Nothing', why: 'The way would miss values on the other side.' },
        { text: 'Only leaves must be searched', why: 'The value can be anywhere.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'One step for each level. $h$ is the height, about $\\log n$ in a balanced tree.',
    space: '$O(1)$',
    spaceExplain: 'One pointer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/search-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/search-in-a-binary-search-tree'
  }
};
