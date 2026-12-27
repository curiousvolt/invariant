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
  slug: 'maximum-path-sum-',
  topic: 'binary-trees',
  title: 'Maximum path sum',
  summary: 'Every node of a binary tree holds a number, which may be negative. A path runs along edges and uses no node twice. Find the largest sum of the numbers on a path. The path needs at least one node and may start and end anywhere.',
  defaultInput: { root: [-10, 9, 20, null, null, 15, -7] },
  extraInputs: [{ root: [-3] }, { root: [-5, -2, -9] }, { root: [2, -1, -2] }, { root: [1, 2, 3] }],
  makeInput() {
    const val = () => -9 + Math.floor(Math.random() * 25);
    const root = [val()];
    for (let i = 1; i < 8; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    // add up the numbers on the way between every two positions
    const ids = root.map((_, i) => i).filter((i) => has(root, i));
    let best = -Infinity;
    for (const a of ids) {
      for (const b of ids) {
        let [x, y, s] = [a, b, 0];
        while (x !== y) { if (x > y) { s += root[x]; x = (x - 1) >> 1; } else { s += root[y]; y = (y - 1) >> 1; } }
        best = Math.max(best, s + root[x]);
      }
    }
    return best;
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
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a = random(1 + rand() % 40, t % 4 == 0 ? -30 : -15, t % 4 == 0 ? -1 : 15);',
    '    int want = NONE;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE) for (int j = 0; j <= i; ++j) if (a[j] != NONE) {',
    '      int x = i, y = j, s = 0;',
    '      while (x != y) { if (x > y) { s += a[x]; x = (x - 1) / 2; } else { s += a[y]; y = (y - 1) / 2; } }',
    '      want = max(want, s + a[x]);',
    '    }',
    '    if (maxPathSum(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'This is "Diameter of Binary Tree" with numbers in place of edges, and one new thought: a side that makes the sum smaller is simply left out.',
    uses: [
      { title: 'Best route on a mountain', detail: 'Each hut gives points or costs some. Find the hike with the most points when the paths form a tree.' },
      { title: 'Kadane on a tree', detail: 'On a plain list the same thought is "drop the front part if its sum is negative". Here it is used on both sides of each node.' }
    ]
  },
  story: {
    title: 'What a child may offer',
    text: 'Each child offers its parent one thing: the best sum of a way that starts at the child and goes down. If the offer is negative, the parent says no thanks and counts $0$. With two offers in hand, a node knows the best path that turns there. But to its own parent it can pass on only one of the two, because a path does not fork.'
  },
  guessFirst: {
    question: 'All numbers in the tree are negative. What is the best path?',
    choices: ['An empty path with sum $0$', 'The path with the most nodes', 'The single node with the largest number'],
    correctIndex: 2,
    explanation: 'A path needs at least one node, and every further node would make the sum smaller. So the answer is the number closest to zero, and it is negative.'
  },
  onlyOneNote: 'You could work out the sum of the path between every two nodes. There are about $n^2 / 2$ pairs, so that is slow for a large tree. The single walk below visits each node once.',
  approaches: [
    {
      id: 'one-walk',
      name: 'Best way down, best turn on the side',
      wasteful: null,
      idea: 'Let each node return the best sum of a way that goes down from it. A negative offer from a child counts as $0$. On the way, note the best path that turns at a node: both offers plus its own number.',
      hasCallStack: true,
      pseudo: [
        'procedure down(node, best):',
        '  if node == null:',
        '    return 0',
        '  left = max(0, down(node.left, best))',
        '  right = max(0, down(node.right, best))',
        '  best = max(best, node.val + left + right)',
        '  return node.val + max(left, right)',
        'procedure maxPathSum(root):',
        '  best = root.val',
        '  down(root, best)',
        '  return best'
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
        'int down(TreeNode* node, int& best) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    int left = max(0, down(node->left, best));',
        '    int right = max(0, down(node->right, best));',
        '    best = max(best, node->val + left + right);',
        '    return node->val + max(left, right);',
        '}',
        '',
        'int maxPathSum(TreeNode* root) {',
        '    int best = root->val;',
        '    down(root, best);',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A path turns at a node that holds $5$. The best way down on the left adds $8$, the best on the right adds $-3$. What is the best path that turns here?',
          answer: '$5 + 8 = 13$. The right side would only make it smaller, so the path stops at this node.',
          choices: [
            { text: '$13$', why: 'A path need not go down on both sides.', right: true },
            { text: '$10$', why: 'That uses the right side although it costs $3$.' },
            { text: '$8$', why: 'The path goes through the node, so its own number counts.' }
          ],
          code: ['best path at a node = its number + each side that helps'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'What does a node have to ask each of its children?',
          answer: 'The best sum of a way that starts at the child and goes down.',
          choices: [
            { text: 'The best way that starts at you and goes down', why: 'Such a way can be joined to this node.', right: true },
            { text: 'The best path anywhere in your subtree', why: 'That path may not touch the child, so it cannot be joined.' },
            { text: 'The sum of all numbers below you', why: 'A path does not fork, so it cannot use them all.' }
          ],
          code: ['procedure down(node):', '  left = down(node.left)', '  right = down(node.right)', '  use left, right and node.val'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A node holds $20$, and the offers are $15$ and $7$. What does it note as a path, and what does it return?',
          answer: 'It notes $20 + 15 + 7 = 42$ and returns $20 + 15 = 35$.',
          choices: [
            { text: 'Note $42$, return $35$', why: 'The parent can continue only one of the two sides.', right: true },
            { text: 'Note $42$, return $42$', why: 'The parent would get a path with a fork.' },
            { text: 'Note $35$, return $35$', why: 'A path that turns here may use both sides.' }
          ],
          code: ['procedure down(node):', '  left = down(node.left)', '  right = down(node.right)', '  note node.val + left + right if it is a new best', '  return node.val + max(left, right)'],
          added: [3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What should `best` be before the walk begins?',
          answer: 'The number of the root. That is a real path, so it is a fair start even if everything is negative.',
          choices: [
            { text: 'The number of the root', why: 'A single node is a path, so the answer is at least this.', right: true },
            { text: '$0$', why: 'If all numbers are negative, $0$ would win, though no path has that sum.' },
            { text: 'The largest possible number', why: 'Then nothing could ever beat it.' }
          ],
          code: ['procedure down(node, best):', '  left = down(node.left, best)', '  right = down(node.right, best)', '  best = max(best, node.val + left + right)', '  return node.val + max(left, right)', 'procedure maxPathSum(root):', '  best = root.val', '  down(root, best)', '  return best'],
          added: [0, 1, 2, 3, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The left child returns $-4$. What should `left` become?',
          answer: '$0$. The path simply does not go that way.',
          choices: [
            { text: '$0$', why: '`max(0, -4)` says "leave this side out".', right: true },
            { text: '$-4$', why: 'It would make every path through this node smaller.' },
            { text: '$4$', why: 'The sum on that side does not become positive.' }
          ],
          code: ['procedure down(node, best):', '  left = max(0, down(node.left, best))', '  right = max(0, down(node.right, best))', '  best = max(best, node.val + left + right)', '  return node.val + max(left, right)', 'procedure maxPathSum(root):', '  best = root.val', '  down(root, best)', '  return best'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A leaf holds $-7$. What does it note, and what does it return?',
          answer: 'It notes a path with sum $-7$ and returns $-7$. Its parent then turns that into $0$.',
          choices: [
            { text: 'Note $-7$, return $-7$', why: 'Both sides are missing and give $0$, so only its own number counts.', right: true },
            { text: 'Note $0$, return $0$', why: 'The node must be part of its own path. Only its parent may leave it out.' },
            { text: 'Note nothing, return $-7$', why: 'If all numbers are negative, a single node can be the answer.' }
          ],
          code: ['procedure down(node, best):', '  if node == null:', '    return 0', '  left = max(0, down(node.left, best))', '  right = max(0, down(node.right, best))', '  best = max(best, node.val + left + right)', '  return node.val + max(left, right)', 'procedure maxPathSum(root):', '  best = root.val', '  down(root, best)', '  return best'],
          added: [1, 2]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const tags = {};
        let best = root[0];
        let asks = 0;
        const push = (o, at) => steps.push({
          items: [],
          graph: draw(root, { tags: { ...tags }, active: at === undefined ? [] : [`t${at}`], done: Object.keys(tags).map((i) => `t${i}`).filter((id) => id !== `t${at}`) }),
          callStack: stack.map((i) => `down(${root[i]})`),
          ...o
        });
        push({ say: `The root alone is a path with sum ${best}. Begin with that as the best.`, vars: { best }, pseudoLine: [7, 8, 9], cppLine: [21, 22, 23] }, 0);
        const down = (i) => {
          if (!has(root, i)) return 0;
          stack.push(i);
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          if (!leaf) push({ say: `At ${root[i]}: ask both sides for their best way down.`, vars: { node: root[i], best }, pseudoLine: [3, 4], cppLine: [15, 16] }, i);
          const offers = [down(2 * i + 1), down(2 * i + 2)];
          const [left, right] = offers.map((x) => Math.max(0, x));
          const turn = root[i] + left + right;
          const back = root[i] + Math.max(left, right);
          if (asks < 3 && !leaf) {
            asks++;
            const right3 = `Path ${turn}, back ${back}`;
            const rest = [
              { text: `Path ${root[i] + offers[0] + offers[1]}, back ${root[i] + Math.max(...offers)}`, why: 'A side with a negative offer is left out.' },
              { text: `Path ${turn}, back ${turn}`, why: 'The parent can continue only one side.' },
              { text: `Path ${left + right}, back ${Math.max(left, right)}`, why: `The number of ${root[i]} itself belongs to the path.` },
              { text: `Path ${turn + 1}, back ${back + 1}`, why: 'Numbers are added here, not levels.' }
            ].filter((x, k, all) => x.text !== right3 && all.findIndex((y) => y.text === x.text) === k).slice(0, 2);
            push({
              say: `${root[i]} has the offers ${offers[0]} and ${offers[1]}. A missing side offers 0.`,
              ask: { q: `The node holds ${root[i]}, and its sides offer ${offers[0]} and ${offers[1]}. What is the best path that turns here, and what goes back to the parent?`, choices: [
                { text: right3, why: `Negative offers count as 0: ${root[i]} + ${left} + ${right} for the path, and only the better side for the parent.`, right: true },
                ...rest
              ] },
              vars: { node: root[i], best }, pseudoLine: [5, 6], cppLine: [17, 18]
            }, i);
          }
          const better = turn > best;
          best = Math.max(best, turn);
          tags[i] = back;
          push({ say: `The best path that turns at ${root[i]} has the sum ${turn}${better ? ', a new best' : ''}. Return ${back}.`, vars: { node: root[i], left, right, best }, pseudoLine: [5, 6], cppLine: [17, 18] }, i);
          stack.pop();
          return back;
        };
        down(0);
        push({ say: `The largest path sum is ${best}.`, vars: { best }, pseudoLine: 10, cppLine: 24, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Starting with `best = 0`, which is wrong when all numbers are negative.',
    'Returning both sides to the parent.',
    'Forgetting to replace a negative offer by $0$.'
  ],
  quiz: [
    {
      q: 'The root holds $1$, its children $-2$ and $3$. What is the largest path sum?',
      choices: [
        { text: '$4$', why: 'Use 1 and 3, and leave out the −2.', right: true },
        { text: '$2$', why: 'That includes the −2.' },
        { text: '$3$', why: 'Adding the root makes it 4.' }
      ]
    },
    {
      q: 'A node holds $-10$, and its sides offer $30$ and $20$. What does it return?',
      choices: [
        { text: '$20$', why: '$-10 + 30$. Going through a negative node can still pay off.', right: true },
        { text: '$40$', why: 'That is the path that turns here. The parent gets only one side.' },
        { text: '$0$', why: 'The node returns its real value. Its parent decides whether to use it.' }
      ]
    },
    {
      q: 'All numbers are positive. Which path is never the best one in a tree with more than one node?',
      choices: [
        { text: 'A single node', why: 'Adding any neighbour makes the sum larger.', right: true },
        { text: 'A path from leaf to leaf', why: 'With positive numbers the best path always runs as far as it can.' },
        { text: 'A path through the root', why: 'It can well be the best.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is visited once.',
    space: '$O(h)$',
    spaceExplain: 'At most $h$ calls are open at once, where $h$ is the depth of the tree.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-path-sum-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/binary-tree-maximum-path-sum'
  }
};
