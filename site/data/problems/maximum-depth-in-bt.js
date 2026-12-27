// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;

const draw = (a, { tags = {}, ...extra } = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return {
    layout: 'tree',
    directed: false,
    nodes: ids.map((i) => ({ id: `t${i}`, val: a[i], tag: tags[i] === undefined ? '' : String(tags[i]) })),
    edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })),
    ...extra
  };
};

export default {
  slug: 'maximum-depth-in-bt',
  topic: 'binary-trees',
  title: 'Maximum Depth in BT',
  summary: 'Find how many nodes lie on the longest way from the root of a binary tree down to a leaf. An empty tree has the depth $0$.',
  defaultInput: { root: [6, 2, 9, null, 4, 7, null, null, null, 3] },
  extraInputs: [{ root: [] }, { root: [4] }, { root: [1, null, 2, null, null, null, 3] }],
  makeInput() {
    const val = () => 1 + Math.floor(Math.random() * 40);
    const root = [val()];
    for (let i = 1; i < 9; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    // position i sits on level floor(log2(i + 1)) + 1
    return root.reduce((deep, v, i) => (v === null ? deep : Math.max(deep, Math.floor(Math.log2(i + 1)) + 1)), 0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  const int NONE = -100000;',
    '  auto build = [&](auto& self, const vector<int>& a, int i) -> TreeNode* {',
    '    if (i >= (int)a.size() || a[i] == NONE) return nullptr;',
    '    TreeNode* x = new TreeNode(a[i]);',
    '    x->left = self(self, a, 2 * i + 1);',
    '    x->right = self(self, a, 2 * i + 2);',
    '    return x;',
    '  };',
    '  auto random = [&](int n, int lo, int hi) {',
    '    vector<int> a(n);',
    '    for (int i = 0; i < n; ++i) a[i] = (i == 0 || (a[(i - 1) / 2] != NONE && rand() % 4)) ? lo + rand() % (hi - lo + 1) : NONE;',
    '    return a;',
    '  };',
    '  if (maxDepth(nullptr) != 0) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 60, 0, 50);',
    '    int want = 0;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE) { int d = 0; for (int j = i + 1; j; j /= 2) ++d; want = max(want, d); }',
    '    if (maxDepth(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The depth decides how fast a search tree is. A million sorted keys fit into $20$ levels, or into a chain of a million.',
    uses: [
      { title: 'Search in a database', detail: 'Finding a key takes one look for each level, so the depth is the price of every search.' },
      { title: 'Knockout tournaments', detail: 'Matches form a tree with the final at the top. Its depth says how many rounds there are.' }
    ]
  },
  story: {
    title: 'Same question, new sum',
    text: 'To count nodes you add the two answers. To find the depth you take the larger one. The rest of the code is the same, line for line. When you meet a new tree task, ask first: what should each child tell me, and how do I put the two answers together?'
  },
  guessFirst: {
    question: 'The left subtree has $9$ nodes on $2$ long branches and depth $5$. The right one has $30$ nodes and depth $5$ as well. How deep is the whole tree?',
    choices: ['$10$', '$6$', '$5$'],
    correctIndex: 1,
    explanation: 'The root adds one level on top of the deeper side. How many nodes there are makes no difference, only how far down they go.'
  },
  onlyOneNote: 'You can also go through the tree level by level and count the levels. It takes the same time. For a tree that is one very long chain that is safer, because there are no nested calls.',
  approaches: [
    {
      id: 'recursive',
      name: 'One more than the deeper side',
      wasteful: null,
      idea: 'Ask both children for the depth of their subtrees. The deeper one counts, and the node itself adds one level.',
      hasCallStack: true,
      pseudo: [
        'procedure maxDepth(node):',
        '  if node == null:',
        '    return 0',
        '  left = maxDepth(node.left)',
        '  right = maxDepth(node.right)',
        '  return 1 + max(left, right)'
      ],
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int maxDepth(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    int left = maxDepth(node->left);',
        '    int right = maxDepth(node->right);',
        '    return 1 + max(left, right);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand at the top of a cave with two shafts. Two friends climb down and tell you how deep each shaft is. How deep is the cave, counted from you?',
          answer: 'As deep as the deeper shaft, plus the step from you to its beginning.',
          choices: [
            { text: 'The deeper shaft plus one', why: 'Nobody can use both shafts on one way down.', right: true },
            { text: 'Both shafts together', why: 'One way down goes through one shaft only.' },
            { text: 'The less deep shaft plus one', why: 'The longest way is asked for.' }
          ],
          code: ['depth = 1 + depth of the deeper side'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'What does each node need to know before it can answer?',
          answer: 'The depths of its two subtrees.',
          choices: [
            { text: 'The depth of both its subtrees', why: 'Then it can pick the larger one.', right: true },
            { text: 'Its own distance from the root', why: 'The answer is built from the bottom up, so nobody has to count from the top.' },
            { text: 'The number of nodes below it', why: 'Many nodes can lie on few levels.' }
          ],
          code: ['procedure maxDepth(node):', '  ask maxDepth(node.left)', '  ask maxDepth(node.right)'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left side reports $3$ and the right side reports $1$. What does the node return?',
          answer: '$4$: the larger answer and one level for the node.',
          choices: [
            { text: '$4$', why: '$1 + 3$.', right: true },
            { text: '$5$', why: 'That adds both sides, which gives neither a depth nor a number of nodes.' },
            { text: '$3$', why: 'The node itself is a level too.' }
          ],
          code: ['procedure maxDepth(node):', '  ask maxDepth(node.left)', '  ask maxDepth(node.right)', '  return 1 + the larger answer'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why store both answers before comparing them?',
          answer: 'Both are needed at the same time to pick the larger. The names make that easy to read.',
          choices: [
            { text: 'Both are needed to pick the larger one', why: 'The left answer has to wait until the right one is known.', right: true },
            { text: 'They have to be returned together', why: 'Only one number is returned.' },
            { text: 'The nodes need them later', why: 'Nothing is written into the nodes.' }
          ],
          code: ['procedure maxDepth(node):', '  left = maxDepth(node.left)', '  right = maxDepth(node.right)', '  return 1 + max(left, right)'],
          added: [1, 2, 3]
        },
        {
          label: '5. The decision (base case)',
          question: 'Which number must a missing node return so that a leaf gets the depth $1$?',
          answer: '$0$. Then a leaf returns $1 + \\max(0, 0) = 1$.',
          choices: [
            { text: '$0$', why: 'There is no level where there is no node.', right: true },
            { text: '$1$', why: 'A leaf would then have the depth $2$.' },
            { text: '$-1$', why: 'That fits if you count the edges on the way. Here the nodes are counted.' }
          ],
          code: ['procedure maxDepth(node):', '  if node == null:', '    return 0', '  left = maxDepth(node.left)', '  right = maxDepth(node.right)', '  return 1 + max(left, right)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A node has only a right child. Does the code need a special case for it?',
          answer: 'It does not. The missing left side gives $0$, and the larger answer comes from the right.',
          choices: [
            { text: 'It works as it is', why: 'The missing side can never be the larger one.', right: true },
            { text: 'It must skip the missing side', why: 'A call with a missing node returns at once and does no harm.' },
            { text: 'It would return $1$ too few', why: 'The right side brings its full depth.' }
          ],
          code: ['procedure maxDepth(node):', '  if node == null:', '    return 0', '  left = maxDepth(node.left)', '  right = maxDepth(node.right)', '  return 1 + max(left, right)'],
          added: [5]
        }
      ],
      generateSteps({ root }) {
        const stack = [];
        const tags = {};
        const steps = [];
        let asks = 0;
        const push = (o, at) => steps.push({
          items: [],
          graph: draw(root, { tags: { ...tags }, active: at === undefined ? [] : [`t${at}`], done: Object.keys(tags).map((i) => `t${i}`).filter((id) => id !== `t${at}`) }),
          callStack: stack.map((i) => `maxDepth(${root[i]})`),
          ...o
        });
        push({ say: has(root, 0) ? `Start at the root ${root[0]}. The answers will come up from the bottom.` : 'The tree is empty.', vars: {}, pseudoLine: 0, cppLine: 11 });
        const depth = (i) => {
          if (!has(root, i)) return 0;
          stack.push(i);
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          if (!leaf) push({ say: `At ${root[i]}: ask the left side, then the right side.`, vars: { node: root[i] }, pseudoLine: [3, 4], cppLine: [15, 16] }, i);
          const left = depth(2 * i + 1);
          const right = depth(2 * i + 2);
          const total = 1 + Math.max(left, right);
          if (asks < 3 && !leaf) {
            asks++;
            const sum = 1 + left + right;
            push({
              say: `${root[i]} has both answers: ${left} from the left and ${right} from the right.`,
              ask: { q: `The left side is ${left} deep and the right side ${right}. What does ${root[i]} return?`, choices: [
                { text: String(total), why: `The larger is ${Math.max(left, right)}, plus one level for ${root[i]}.`, right: true },
                { text: String(total - 1), why: `${root[i]} is a level of its own.` },
                { text: String(sum === total ? total + 1 : sum), why: sum === total ? 'Only one level is added.' : 'That adds both sides. A way down uses only one.' }
              ] },
              vars: { node: root[i], left, right }, pseudoLine: 5, cppLine: 17
            }, i);
          }
          tags[i] = total;
          push({ say: leaf ? `${root[i]} is a leaf. Both sides are missing, so it returns 1.` : `${root[i]} returns 1 + max(${left}, ${right}) = ${total}.`, vars: { node: root[i], left, right }, pseudoLine: 5, cppLine: 17 }, i);
          stack.pop();
          return total;
        };
        const total = depth(0);
        push({ say: `The depth of the tree is ${total}.`, vars: { total }, pseudoLine: total ? 5 : [1, 2], cppLine: total ? 17 : [12, 13], result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Adding the two sides. That counts nodes, not levels.',
    'Mixing up levels and edges. A single node has depth $1$ here, but in some tasks it is $0$.',
    'Forgetting the test for a missing node.'
  ],
  quiz: [
    {
      q: 'The root has a left child, and that child has a left child. There is nothing else. What is the depth?',
      choices: [
        { text: '$3$', why: 'Three nodes lie on the way down.', right: true },
        { text: '$2$', why: 'That is the number of edges.' },
        { text: '$1$', why: 'The missing right side does not hide the left one.' }
      ]
    },
    {
      q: 'You want the shortest way to a leaf. Someone only changes `max` to `min`. A root has just a left child. What goes wrong?',
      choices: [
        { text: 'It returns $1$, though the root is not a leaf', why: 'The missing right side gives 0, and `min` picks it. That case needs its own test.', right: true },
        { text: 'Nothing, the change is enough', why: 'It works only if every node has no child or two.' },
        { text: 'It returns $3$', why: '`min` never gives more than the smaller side plus one.' }
      ]
    },
    {
      q: 'A tree has depth $4$. How many nodes can it have at most?',
      choices: [
        { text: '$15$', why: 'The levels hold 1, 2, 4 and 8.', right: true },
        { text: '$8$', why: 'That is the lowest level alone.' },
        { text: '$16$', why: 'It is one less: $2^4 - 1$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is visited once.',
    space: '$O(h)$',
    spaceExplain: 'At most $h$ calls are open at once, where $h$ is the depth.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-depth-in-bt',
    blog: null
  }
};
