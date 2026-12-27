// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure buildSearchTree(preorder):',
  '  next = 0',
  '  return build(+infinity)',
  '',
  'procedure build(limit):',
  '  if next = n or preorder[next] >= limit: return null',
  '  node = new node with value preorder[next], next = next + 1',
  '  node.left = build(node.val)',
  '  node.right = build(limit)',
  '  return node'
];

export default {
  slug: 'construct-a-bst-from-a-preorder-traversal',
  topic: 'bst',
  title: 'Construct a BST from a preorder traversal',
  summary: 'The list `preorder` (node, left side, right side) comes from a binary search tree with different values. Build the tree. The result is shown row by row, with `null` for places without a node.',
  defaultInput: { preorder: [8, 5, 1, 7, 10, 12] },
  extraInputs: [{ preorder: [4] }, { preorder: [3, 2, 1] }, { preorder: [1, 2, 3] }, { preorder: [] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 8)) {
      let i = 0;
      while (root[i] !== undefined) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const pre = (i) => (root[i] === undefined ? [] : [root[i], ...pre(2 * i + 1), ...pre(2 * i + 2)]);
    return { preorder: pre(0) };
  },
  expected({ preorder }) {
    const out = [];
    for (const v of preorder) {
      let i = 0;
      while (out[i] !== undefined) i = 2 * i + (v < out[i] ? 1 : 2);
      out[i] = v;
    }
    return Array.from(out, (v) => v ?? null);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'void pre(TreeNode* x, vector<int>& w) { if (!x) return; w.push_back(x->val); pre(x->left, w); pre(x->right, w); }',
    'bool same(TreeNode* a, TreeNode* b) { if (!a || !b) return a == b; return a->val == b->val && same(a->left, b->left) && same(a->right, b->right); }',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::set<int> all;',
    '    for (int k = rand() % 25; k > 0; --k) {',
    '      int v = rand() % 200 - 100;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    vector<int> w;',
    '    pre(root, w);',
    '    if (!same(buildSearchTree(w), root)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'For a general tree you need two lists. Here one is enough, for the order is a hidden second list.',
    uses: [
      { title: 'Saving a search tree', detail: 'You write just the values, without marks for empty places, and get the same tree back.' },
      { title: 'Limits decide', detail: 'A single number tells each call where its part of the list ends.' }
    ]
  },
  story: {
    title: 'A queue at the door',
    text: 'The values stand in a queue, just as in the preorder list. A node asks the first one in the queue: "Are you smaller than me?" If so, that one becomes the left child and asks the next one in the same way. If not, the left place stays empty, and the one in the queue is asked again on the right side, with the limit of a node further up. Nobody is ever sent back in the queue. Each one waits until a place is found that fits.'
  },
  guessFirst: {
    question: 'The list starts with $8, 10$. What do you know about the left side of $8$?',
    choices: ['It is empty', 'It starts with $10$', 'Nothing yet'],
    correctIndex: 0,
    explanation: 'A left side would come right after $8$, and $10$ is not smaller.'
  },
  onlyOneNote: 'You can also insert the values one by one, which can take $O(n^2)$, or sort the list to get the inorder and build from both, which takes $O(n \\log n)$.',
  approaches: [
    {
      id: 'upper-limit',
      name: 'Read once, with an upper limit',
      wasteful: null,
      idea: 'Each call builds the part whose values are below a limit. The next value becomes its root. The left side gets this value as limit, the right side keeps the old one.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <climits>',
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
        'TreeNode* build(vector<int>& preorder, int& next, long long limit) {',
        '    if (next == (int)preorder.size() || preorder[next] >= limit) {',
        '        return nullptr;',
        '    }',
        '    TreeNode* node = new TreeNode(preorder[next]);',
        '    next++;',
        '    node->left = build(preorder, next, node->val);',
        '    node->right = build(preorder, next, limit);',
        '    return node;',
        '}',
        '',
        'TreeNode* buildSearchTree(vector<int> preorder) {',
        '    int next = 0;',
        '    return build(preorder, next, LLONG_MAX);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where does the left side of a node end in the list?',
          answer: 'At the first value that is larger than the node.',
          choices: [
            { text: 'At the first larger value', why: 'All values on the left are smaller.', right: true },
            { text: 'In the middle of the list', why: 'The sides need not be equally large.' },
            { text: 'You cannot know', why: 'The order tells you.' }
          ],
          code: ['the next value becomes a node if it is below the limit'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take a root, build its left side, build its right side.',
          choices: [
            { text: 'Root, left side, right side', why: 'That is the order of the list.', right: true },
            { text: 'Insert at the root each time', why: 'That starts from the top for each value.' },
            { text: 'Sort, then split in the middle', why: 'That gives another tree.' }
          ],
          code: ['build:', '  node = next value', '  node.left = build', '  node.right = build'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which limit does the left side get?',
          answer: 'The value of the node.',
          choices: [
            { text: 'The value of the node', why: 'All on the left must be smaller than it.', right: true },
            { text: 'The old limit', why: 'That is for the right side.' },
            { text: 'No limit', why: 'Then it would take values that belong to the right.' }
          ],
          code: ['build(limit):', '  node = next value, if it is below limit', plan[7], plan[8], plan[9]],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do all calls share?',
          answer: '`next`, the place in the list.',
          choices: [
            { text: 'The place `next`', why: 'Each value is taken once, in order.', right: true },
            { text: 'The limit', why: 'Each call has its own.' },
            { text: 'A stack of nodes', why: 'The open calls do that.' }
          ],
          code: [...plan.slice(0, 5), '  if the next value is not below limit: return null', ...plan.slice(6)],
          added: [1, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The next value is not below the limit. What happens?',
          answer: 'This place stays empty, and the value waits.',
          choices: [
            { text: 'Return `null`, do not move `next`', why: 'The value belongs to the right side of a node further up.', right: true },
            { text: 'Skip the value', why: 'Then it would be missing.' },
            { text: 'Put it here anyway', why: 'That breaks the order.' }
          ],
          code: plan,
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What limit does the root get?',
          answer: 'Infinity. Any value may be the root.',
          choices: [
            { text: 'Infinity', why: 'Nothing stands above it.', right: true },
            { text: 'The first value', why: 'Then the root itself would not be below its limit.' },
            { text: '$0$', why: 'Then only negative values could be placed.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ preorder }) {
        const steps = [];
        const n = preorder.length;
        const made = new Map(); // place in the tree -> value
        const stack = [];
        let [next, asks] = [0, 0];
        const show = (v) => (v === Infinity ? '∞' : v);
        const push = (i, limit, o) => steps.push({ items: [], ...(made.size ? { graph: { layout: 'tree', directed: false, nodes: [...made].map(([k, val]) => ({ id: `t${k}`, val })), edges: [...made.keys()].filter((k) => k).map((k) => ({ from: `t${(k - 1) >> 1}`, to: `t${k}`, side: k % 2 ? 'L' : 'R' })), active: made.has(i) ? [`t${i}`] : [] } } : {}), trays: [tray('preorder', preorder, next < n ? [next] : [])], callStack: [...stack], vars: { next, limit: show(limit) }, ...o });
        push(-1, Infinity, { say: 'Start at the first value. The root has no limit.', pseudoLine: [1, 2], cppLine: [23, 24] });
        const build = (limit, i) => {
          stack.push(`build(${show(limit)})`);
          const parent = i ? made.get((i - 1) >> 1) : null;
          const place = i ? `${i % 2 ? 'left' : 'right'} child of ${parent}` : 'root';
          if (next === n) {
            const o = { say: `The list is used up. The place for the ${place} stays empty.`, pseudoLine: 5, cppLine: [12, 13] };
            if (!n) push(-1, limit, { say: 'The list is empty.', pseudoLine: 5, cppLine: 12, ask: ask('What is built?', ['An empty tree', 'There is no value for a node.', true], ['A node without a value', 'Each node needs a value.'], ['A node with 0', '0 is not in the list.']) });
            push((i - 1) >> 1, limit, o);
            stack.pop();
            return;
          }
          const v = preorder[next];
          const fits = v < limit;
          const o = { say: `The next value is ${v}. May it be the ${place}? The limit is ${show(limit)}.`, pseudoLine: [4, 5], cppLine: [11, 12] };
          if (asks < 3 && ((i > 0 && (!fits || asks < 1)) || n === 1)) {
            asks++;
            o.ask = ask('What happens?', [`${v} becomes the ${place}`, fits ? `${show(v)} is below the limit.` : `${v} is not below ${limit}.`, fits], ['The place stays empty', fits ? `${v} is below the limit, so it belongs here.` : `${v} is not below ${limit}. It waits for another place.`, !fits], [`${v} is dropped`, 'Every value gets a place.']);
          }
          push((i - 1) >> 1, limit, o);
          if (!fits) {
            push((i - 1) >> 1, limit, { say: `${v} is not below ${limit}. The place for the ${place} stays empty.`, pseudoLine: 5, cppLine: [12, 13] });
            stack.pop();
            return;
          }
          next++;
          made.set(i, v);
          push(i, limit, { say: `${v} is below ${show(limit)}. It becomes the ${place}.`, pseudoLine: 6, cppLine: [15, 16] });
          build(v, 2 * i + 1);
          build(limit, 2 * i + 2);
          stack.pop();
        };
        build(Infinity, 0);
        const result = made.size ? Array.from({ length: Math.max(...made.keys()) + 1 }, (_, k) => made.get(k) ?? null) : [];
        push(-1, Infinity, { say: made.size ? 'All values have a place. The tree is complete.' : 'The tree is empty.', pseudoLine: made.size ? 9 : 5, cppLine: made.size ? 19 : 13, result });
        return steps;
      }
    }
  ],
  slips: [
    'Giving the right side the value of the node as limit.',
    'Moving `next` on although the value was not used.',
    'Building the right side before the left one.'
  ],
  quiz: [
    {
      q: 'Why is there no lower limit?',
      choices: [
        { text: 'A value that is too small has been taken by a left side before', why: 'So what reaches the right side is larger by itself.', right: true },
        { text: 'It was forgotten', why: 'The program is right without it.' },
        { text: 'All values are positive', why: 'It works for negative ones as well.' }
      ]
    },
    {
      q: 'The list falls: $5, 4, 3, 2$. What does the tree look like?',
      choices: [
        { text: 'A chain to the left', why: 'Each value is smaller than the one before.', right: true },
        { text: 'A chain to the right', why: 'That is for a rising list.' },
        { text: 'A balanced tree', why: 'The list fixes the shape.' }
      ]
    },
    {
      q: 'How often is each value looked at?',
      choices: [
        { text: 'Once for each place it is offered, about $2n$ times in all', why: 'There are $2n + 1$ calls, and each one looks at one value at most.', right: true },
        { text: 'Exactly once', why: 'A value may be turned down and offered again.' },
        { text: 'Up to $n$ times for each value, $n^2$ in all', why: 'Every refusal fills an empty place, and there are only $n + 1$ of them.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One call per node and one per empty place.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level, besides the tree. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/construct-a-bst-from-a-preorder-traversal',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/construct-a-bst-from-preorder-traversal'
  }
};
