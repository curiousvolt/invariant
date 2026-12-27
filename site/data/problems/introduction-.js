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
  slug: 'introduction-',
  topic: 'binary-trees',
  title: 'Introduction',
  summary: 'A binary tree starts at one node, the root. Every node has at most two children, a left one and a right one. Learn how code works on such a tree with the smallest possible task: count the nodes.',
  defaultInput: { root: [5, 3, 8, 1, null, 7, 9] },
  extraInputs: [{ root: [] }, { root: [4] }, { root: [1, 2, null, 3] }],
  makeInput() {
    const root = [1 + Math.floor(Math.random() * 40)];
    for (let i = 1; i < 7; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? 1 + Math.floor(Math.random() * 40) : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    return root.filter((v) => v !== null).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  const int NONE = -1;',
    '  auto build = [&](auto& self, const vector<int>& a, int i) -> TreeNode* {',
    '    if (i >= (int)a.size() || a[i] == NONE) return nullptr;',
    '    TreeNode* x = new TreeNode(a[i]);',
    '    x->left = self(self, a, 2 * i + 1);',
    '    x->right = self(self, a, 2 * i + 2);',
    '    return x;',
    '  };',
    '  if (countNodes(nullptr) != 0) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 40, want = 0;',
    '    vector<int> a(n);',
    '    for (int i = 0; i < n; ++i) { a[i] = (i == 0 || (a[(i - 1) / 2] != NONE && rand() % 4)) ? rand() % 50 : NONE; want += a[i] != NONE; }',
    '    if (countNodes(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Every part of a tree is a tree. Once you see that, most tree tasks become three lines: ask the left, ask the right, put the answers together.',
    uses: [
      { title: 'Folders on a computer', detail: 'A folder holds folders, which hold more folders. Its size is found by asking each of them for its size.' },
      { title: 'Choices in a game', detail: 'Each move leads to new positions. The game tree has a node for each position and a branch for each move.' }
    ]
  },
  story: {
    title: 'The words you need',
    text: 'The root is the node at the top. A leaf is a node without children. A node together with everything below it is called a subtree. The depth of a node is how far down it sits. And in C++ a missing child is `nullptr`, a pointer that points to nothing. Those five words are enough for all the tree lessons.'
  },
  guessFirst: {
    question: 'A binary tree has $3$ levels and is as full as possible. How many nodes does it have?',
    choices: ['$3$', '$6$', '$7$'],
    correctIndex: 2,
    explanation: 'The levels hold $1$, $2$ and $4$ nodes, because each node can have two children. Every full level has twice as many as the one above.'
  },
  onlyOneNote: 'You could also walk through the tree with a waiting line, as in "Level Order Traversal". For a first look at trees, the recursive way is shorter and shows the idea that nearly all tree tasks share.',
  approaches: [
    {
      id: 'recursive',
      name: 'Ask both children',
      wasteful: null,
      idea: 'The number of nodes in a tree is $1$ for the root, plus the number in its left subtree, plus the number in its right subtree. A missing tree has $0$.',
      hasCallStack: true,
      pseudo: [
        'procedure countNodes(node):',
        '  if node == null:',
        '    return 0',
        '  left = countNodes(node.left)',
        '  right = countNodes(node.right)',
        '  return 1 + left + right'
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
        'using namespace std;',
        '',
        'int countNodes(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    int left = countNodes(node->left);',
        '    int right = countNodes(node->right);',
        '    return 1 + left + right;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand at the top of a family tree and want to know how many people are in it. You may ask each of your two children one question. What do you ask?',
          answer: '"How many are in your part, with you included?" Then add both answers and yourself.',
          choices: [
            { text: 'How many people are in your part of the tree?', why: 'The two answers and you yourself make up the whole tree.', right: true },
            { text: 'How many children do you have?', why: 'That misses everyone further down.' },
            { text: 'How many people are in the whole tree?', why: 'They see only their own part. That is the question you have to answer.' }
          ],
          code: ['nodes in a tree = 1 + nodes on the left + nodes on the right'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'How does the left child find its answer?',
          answer: 'In exactly the same way, with its own two children.',
          choices: [
            { text: 'By asking its own children the same question', why: 'Its part is a tree too.', right: true },
            { text: 'By asking its parent', why: 'The parent is waiting for this answer.' },
            { text: 'With a different rule for each level', why: 'You do not know how many levels there are.' }
          ],
          code: ['procedure countNodes(node):', '  ask countNodes(node.left)', '  ask countNodes(node.right)'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left child says $2$ and the right child says $3$. What do you report to your own parent?',
          answer: '$6$: both answers and one for yourself.',
          choices: [
            { text: '$6$', why: '$1 + 2 + 3$.', right: true },
            { text: '$5$', why: 'You forgot to count yourself.' },
            { text: '$3$', why: 'Taking the larger one belongs to the question "how deep?", not "how many?".' }
          ],
          code: ['procedure countNodes(node):', '  ask countNodes(node.left)', '  ask countNodes(node.right)', '  return 1 + both answers'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'While the right side is being counted, where is the answer of the left side kept?',
          answer: 'In the variable `left` of this call. Every call has its own `left` and `right`.',
          choices: [
            { text: 'In this call\'s own variable `left`', why: 'Other calls have their own and cannot overwrite it.', right: true },
            { text: 'In one variable shared by all calls', why: 'The calls on the right side would overwrite it.' },
            { text: 'In the left child', why: 'The nodes are not changed.' }
          ],
          code: ['procedure countNodes(node):', '  left = countNodes(node.left)', '  right = countNodes(node.right)', '  return 1 + left + right'],
          added: [1, 2, 3]
        },
        {
          label: '5. The decision (base case)',
          question: 'The left child does not exist, so the call gets `null`. What must it do?',
          answer: 'Return $0$ at once. A missing tree has no nodes, and it has no children to ask.',
          choices: [
            { text: 'Return $0$', why: 'Nothing is there to count.', right: true },
            { text: 'Return $1$', why: 'Then every missing child would be counted.' },
            { text: 'Ask its children', why: '`null` has none. In C++ the program would crash.' }
          ],
          code: ['procedure countNodes(node):', '  if node == null:', '    return 0', '  left = countNodes(node.left)', '  right = countNodes(node.right)', '  return 1 + left + right'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does a leaf return? It has no children. Does it need a case of its own?',
          answer: 'It returns $1 + 0 + 0 = 1$. The rule for missing children already covers it.',
          choices: [
            { text: 'It returns $1$ without a case of its own', why: 'Both its children are missing and give $0$.', right: true },
            { text: 'It needs its own `if`, or it returns $0$', why: 'The $1$ in the last line counts the leaf itself.' },
            { text: 'It returns $2$, one for each side', why: 'Missing children count $0$.' }
          ],
          code: ['procedure countNodes(node):', '  if node == null:', '    return 0', '  left = countNodes(node.left)', '  right = countNodes(node.right)', '  return 1 + left + right'],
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
          callStack: stack.map((i) => `countNodes(${root[i]})`),
          ...o
        });
        push({ say: has(root, 0) ? `${root[0]} is the root. Count the nodes from there.` : 'The tree is empty.', vars: {}, pseudoLine: 0, cppLine: 10 });
        const count = (i) => {
          if (!has(root, i)) return 0;
          stack.push(i);
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          push({ say: leaf ? `${root[i]} is a leaf. Both its children are missing and give 0.` : `At ${root[i]}: ask ${has(root, 2 * i + 1) ? `the left child ${root[2 * i + 1]}` : 'the left side, which is missing and gives 0'} first.`, vars: { node: root[i] }, pseudoLine: leaf ? [3, 4] : 3, cppLine: leaf ? [14, 15] : 14 }, i);
          const left = count(2 * i + 1);
          const right = count(2 * i + 2);
          const total = 1 + left + right;
          if (asks < 3 && !leaf) {
            asks++;
            const wrong = [left + right, Math.max(left, right) + 1, total + 1].filter((x, k, all) => x !== total && all.indexOf(x) === k);
            push({
              say: `Both sides of ${root[i]} have answered: ${left} and ${right}.`,
              ask: { q: `The left side has ${left} and the right side ${right}. What does ${root[i]} return?`, choices: [
                { text: String(total), why: `1 + ${left} + ${right} = ${total}.`, right: true },
                { text: String(wrong[0]), why: 'The node itself has to be counted as well.' },
                { text: String(wrong[1]), why: `Add the two answers and one for ${root[i]}.` }
              ] },
              vars: { node: root[i], left, right }, pseudoLine: 5, cppLine: 16
            }, i);
          }
          tags[i] = total;
          push({ say: `${root[i]} returns 1 + ${left} + ${right} = ${total}.`, vars: { node: root[i], left, right }, pseudoLine: 5, cppLine: 16 }, i);
          stack.pop();
          return total;
        };
        const total = count(0);
        push({ say: `The tree has ${total} node${total === 1 ? '' : 's'}.`, vars: { total }, pseudoLine: has(root, 0) ? 5 : [1, 2], cppLine: has(root, 0) ? 16 : [11, 12], result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the test for a missing node. The program then crashes at the first leaf.',
    'Leaving out the $1$ for the node itself. Every tree then has $0$ nodes.',
    'Trying to follow every call in your head. Trust that the two children answer rightly, and write only what one node does.'
  ],
  quiz: [
    {
      q: 'You write `return left + right;` and forget the $1$. What does the function return for a tree with $10$ nodes?',
      choices: [
        { text: '$0$', why: 'Missing nodes give 0, and nothing is ever added to them.', right: true },
        { text: '$9$', why: 'The 1 is missing at every node, not only at the root.' },
        { text: '$5$', why: 'Nothing is halved here.' }
      ]
    },
    {
      q: 'You want the number of leaves and not of all nodes. What does a leaf return, and what do other nodes return?',
      choices: [
        { text: 'A leaf returns $1$, others return left plus right', why: 'Only leaves add something of their own.', right: true },
        { text: 'A leaf returns $0$, others return $1$ plus left plus right', why: 'That counts the nodes that are not leaves.' },
        { text: 'All return $1$ plus left plus right', why: 'That counts every node.' }
      ]
    },
    {
      q: 'A tree has $7$ nodes, and each has at most one child. How many levels are there?',
      choices: [
        { text: '$7$', why: 'It is a chain, with one node on each level.', right: true },
        { text: '$3$', why: 'That is for a full tree with 7 nodes.' },
        { text: '$1$', why: 'Every child is one level below its parent.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is visited once, and each missing child costs one short call.',
    space: '$O(h)$',
    spaceExplain: 'At most $h$ calls are open at once, where $h$ is the number of levels. For a chain that is $n$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/binary-tree-data-structure'
  }
};
