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
  'procedure insert(root, x):',
  '  if root is null: return new node x',
  '  node = root',
  '  repeat:',
  '    if x < node.val:',
  '      if node.left is null: node.left = new node x, return root',
  '      node = node.left',
  '    else:',
  '      if node.right is null: node.right = new node x, return root',
  '      node = node.right'
];

export default {
  slug: 'insert-a-given-node-in-bst',
  topic: 'bst',
  title: 'Insert a given node in BST',
  summary: 'Put a new value `x` into a binary search tree so that it stays a search tree. `x` is not in the tree yet. The new node is hung on as a leaf. The result is shown row by row, with `null` for places without a node.',
  defaultInput: { root: [8, 3, 10, 1, 6, null, 14], x: 9 },
  extraInputs: [{ root: [8, 3, 10, 1, 6], x: 5 }, { root: [], x: 4 }, { root: [5], x: 2 }, { root: [5], x: 7 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const x = pool.pop();
    const root = [];
    for (const v of pool.slice(0, 7)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 7) root[i] = v;
    }
    return { root: Array.from(root, (v) => v ?? null), x };
  },
  expected({ root, x }) {
    const out = [...root];
    const put = (i) => (has(out, i) ? put(2 * i + (x < out[i] ? 1 : 2)) : (out[i] = x));
    put(0);
    return Array.from(out, (v) => v ?? null);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    '#include <vector>',
    'void walk(TreeNode* x, std::vector<int>& w) { if (!x) return; walk(x->left, w); w.push_back(x->val); walk(x->right, w); }',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::set<int> all;',
    '    for (int k = rand() % 30; k > 0; --k) {',
    '      int v = rand() % 200;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode* was = root;',
    '      root = insert(root, v);',
    '      if (was && root != was) return 1;',
    '      std::vector<int> w;',
    '      walk(root, w);',
    '      if (w != std::vector<int>(all.begin(), all.end())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a sorted array half of the values may have to move to make room. In a tree nobody moves.',
    uses: [
      { title: 'Data that keeps coming', detail: 'New customers, new words, new prices: the order stays right after each insert.' },
      { title: 'How trees are built', detail: 'Start with nothing and insert one value after another.' }
    ]
  },
  story: {
    title: 'Looking for your own place',
    text: 'A new person joins the tree and asks for the way: "I have number $9$. Where do I belong?" At $8$ the answer is: to the right. At $10$ the answer is: to the left. There is nobody on the left of $10$. So this free place is the right one, and the new person stands there. It is the same walk as a search. The search would have ended exactly here, with "not found".'
  },
  guessFirst: {
    question: 'How many of the old nodes change their place?',
    choices: ['None', 'All on the way down', 'About half'],
    correctIndex: 0,
    explanation: 'Only one empty pointer is filled.'
  },
  onlyOneNote: 'The same can be written with recursion: `node.left = insert(node.left, x)`. The loop shows more clearly that only one pointer changes.',
  approaches: [
    {
      id: 'walk-to-the-free-place',
      name: 'Walk to the free place',
      wasteful: null,
      idea: 'Search for $x$. Where the way ends, hang on the new node.',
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
        'TreeNode* insert(TreeNode* root, int x) {',
        '    if (root == nullptr) {',
        '        return new TreeNode(x);',
        '    }',
        '    TreeNode* node = root;',
        '    while (true) {',
        '        if (x < node->val) {',
        '            if (node->left == nullptr) {',
        '                node->left = new TreeNode(x);',
        '                return root;',
        '            }',
        '            node = node->left;',
        '        } else {',
        '            if (node->right == nullptr) {',
        '                node->right = new TreeNode(x);',
        '                return root;',
        '            }',
        '            node = node->right;',
        '        }',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where does the new node go?',
          answer: 'Where a search for it would end.',
          choices: [
            { text: 'Where the search for $x$ ends', why: 'There it would be found from now on.', right: true },
            { text: 'Above the root', why: 'Then one side would mix smaller and larger values.' },
            { text: 'To the first free place, level by level', why: 'That ignores the order.' }
          ],
          code: ['search for x; hang it on where the way ends'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step down, as in a search.',
          choices: [
            { text: 'Compare and step down', why: 'Smaller: left. Larger: right.', right: true },
            { text: 'Swap values on the way', why: 'All old nodes stay as they are.' },
            { text: 'Move nodes down by one level', why: 'Nobody moves.' }
          ],
          code: ['node = root', 'repeat:', '  go to the side where x belongs', '  if there is nobody: put x there'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$x$ is smaller, and the node has no left child. What happens?',
          answer: 'The new node becomes the left child.',
          choices: [
            { text: 'Hang $x$ on the left', why: 'The free place is the right one.', right: true },
            { text: 'Try the right side', why: 'Only larger values belong there.' },
            { text: 'Go back up', why: 'Every node above has sent you here.' }
          ],
          code: ['node = root', 'repeat:', '  if x < node.val: take the left side', '  else: take the right side', '  if this side is empty: put x there and stop', '  otherwise go there'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you stop at the parent and not at `null`?',
          answer: 'The pointer that has to change belongs to the parent.',
          choices: [
            { text: 'You must change a pointer of the parent', why: 'Behind it you would have nothing to hang the node on.', right: true },
            { text: 'To save one step', why: 'It is about having the parent in your hand.' },
            { text: '`null` cannot be tested', why: 'It can, and it is.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [0, 1, 4, 5, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is returned?',
          answer: 'The old root. It does not change.',
          choices: [
            { text: '`root`', why: 'The new node is below it.', right: true },
            { text: 'The new node', why: 'Then the rest of the tree would be lost for the caller.' },
            { text: '`node`', why: 'It is only the parent of the new one.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [3, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the tree is empty?',
          answer: 'The new node is the whole tree.',
          choices: [
            { text: 'Return the new node as root', why: 'There is no parent to hang it on.', right: true },
            { text: 'Return `null`', why: 'Then $x$ would be missing.' },
            { text: 'Nothing special', why: '`node.val` of an empty tree cannot be read.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root, x }) {
        const steps = [];
        const a = [...root];
        let [i, asks] = [0, 0];
        const out = () => Array.from(a, (v) => v ?? null);
        const push = (on, o, extra = {}) => steps.push({ items: [], ...(a.length ? { graph: draw(out(), { active: on.map((k) => `t${k}`), ...extra }) } : {}), vars: { x }, ...o });
        if (!root.length) {
          push([], { say: 'The tree is empty.', pseudoLine: 1, cppLine: 8, ask: ask(`Where does ${x} go?`, ['It becomes the root', 'There is nobody else.', true], ['To the left', 'There is no node to hang it on.'], ['Nowhere', 'It must be in the tree afterwards.']) });
          a[0] = x;
          push([], { say: `${x} is the whole tree now.`, pseudoLine: 1, cppLine: [8, 9], result: out() }, { found: ['t0'] });
          return steps;
        }
        push([0], { say: `${x} looks for its place. Start at the root ${root[0]}.`, pseudoLine: 2, cppLine: 11 });
        for (;;) {
          const v = a[i];
          const left = x < v;
          const next = 2 * i + (left ? 1 : 2);
          const word = left ? 'left' : 'right';
          const o = { say: `Compare ${x} with ${v}.`, pseudoLine: [3, left ? 4 : 7], cppLine: left ? [12, 13] : [12, 13, 19] };
          if (asks < 2) {
            asks++;
            o.ask = ask(`On which side of ${v} does ${x} belong?`, ['Left', left ? `It is smaller than ${v}.` : `It is larger than ${v}.`, left], ['Right', left ? `It is smaller than ${v}.` : `It is larger than ${v}.`, !left], ['On either side', 'The order decides.']);
          }
          push([i], o);
          if (!has(a, next)) {
            const p = { say: `${v} has no ${word} child.`, pseudoLine: left ? 5 : 8, cppLine: left ? 14 : 20 };
            p.ask = ask('What now?', [`Hang ${x} on here`, 'The search would end at this free place.', true], ['Go back up', `Every node above has sent ${x} here.`], [`Swap ${x} and ${v}`, 'Old nodes stay where they are.']);
            push([i], p);
            a[next] = x;
            push([i], { say: `${x} becomes the ${word} child of ${v}.`, pseudoLine: left ? 5 : 8, cppLine: left ? [14, 15] : [20, 21] }, { found: [`t${next}`] });
            push([], { say: 'Return the old root. The order still holds.', pseudoLine: left ? 5 : 8, cppLine: left ? 16 : 22, result: out() }, { found: [`t${next}`] });
            return steps;
          }
          i = next;
          push([i], { say: `Go ${word} to ${a[i]}.`, pseudoLine: left ? 6 : 9, cppLine: left ? 18 : 24 });
        }
      }
    }
  ],
  slips: [
    'Walking until `node` is `null` and then writing `node = new TreeNode(x)`. The tree does not change.',
    'Returning the new node instead of the root.',
    'Forgetting the empty tree.'
  ],
  quiz: [
    {
      q: 'Is the new node always a leaf?',
      choices: [
        { text: 'It is, right after the insert', why: 'It is hung on at an empty place and has no children yet.', right: true },
        { text: 'Only in full trees', why: 'It holds for all trees.' },
        { text: 'It becomes the parent of a smaller value', why: 'Old nodes are not moved.' }
      ]
    },
    {
      q: 'You insert the same values in another order. Do you get the same tree?',
      choices: [
        { text: 'Not always', why: '$2, 1, 3$ gives two levels, $1, 2, 3$ gives a chain.', right: true },
        { text: 'Always', why: 'The first value becomes the root, whichever it is.' },
        { text: 'Never', why: '$2, 1, 3$ and $2, 3, 1$ give the same tree.' }
      ]
    },
    {
      q: 'What keeps the tree from becoming a long chain?',
      choices: [
        { text: 'Nothing in this procedure', why: 'Trees that balance themselves need extra steps.', right: true },
        { text: 'The comparison', why: 'It keeps the order, not the shape.' },
        { text: 'Returning the root', why: 'That does not change the shape.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'One way down. $h$ is the height.',
    space: '$O(1)$',
    spaceExplain: 'One pointer and the new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insert-a-given-node-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/insert-into-a-binary-search-tree'
  }
};
