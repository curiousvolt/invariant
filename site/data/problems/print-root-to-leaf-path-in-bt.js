// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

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
  slug: 'print-root-to-leaf-path-in-bt',
  topic: 'binary-trees',
  title: 'Print root to leaf path in BT',
  summary: 'List all paths from the root of a binary tree down to its leaves, from left to right.',
  defaultInput: { root: [1, 2, 3, null, 5, null, 4] },
  extraInputs: [{ root: [7] }, { root: [1, 2] }, { root: [1, 2, 3, 4, 5, 6, 7] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const val = () => pool.pop();
    const root = [val()];
    for (let i = 1; i < 9; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.7 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const real = (i) => i < root.length && root[i] !== null;
    const up = (i) => (i === 0 ? [0] : [...up((i - 1) >> 1), i]);
    const key = (i) => up(i).map((j) => (j % 2 ? 0 : 1)).slice(1).join('');
    return root.map((v, i) => i).filter((i) => real(i) && !real(2 * i + 1) && !real(2 * i + 2)).sort((a, b) => (key(a) < key(b) ? -1 : 1)).map((i) => up(i).map((j) => root[j]));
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
    '  auto ref = [&](auto& self, const vector<int>& a, int i, vector<int> path, vector<vector<int>>& out) -> void {',
    '    auto real = [&](int j) { return j < (int)a.size() && a[j] != NONE; };',
    '    if (!real(i)) return;',
    '    path.push_back(a[i]);',
    '    if (!real(2 * i + 1) && !real(2 * i + 2)) out.push_back(path);',
    '    self(self, a, 2 * i + 1, path, out);',
    '    self(self, a, 2 * i + 2, path, out);',
    '  };',
    '  if (!allPaths(nullptr).empty()) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 40, 0, 50);',
    '    vector<vector<int>> want;',
    '    ref(ref, a, 0, {}, want);',
    '    if (allPaths(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One single list is enough for all paths, if you clean up behind you.',
    uses: [
      { title: 'Every way through a quiz', detail: 'A quiz branches with each answer. The paths from the first question to an end are all possible runs.' },
      { title: 'Full names of files', detail: 'The full name of a file is the path from the top folder down to it.' }
    ]
  },
  story: {
    title: 'The thread in the maze',
    text: 'Walk through the tree with a thread in your hand. On the way down it gets longer by each node, on the way back you wind it up again. At any moment the thread shows exactly the way from the root to where you stand. At a leaf you only have to copy it down.'
  },
  guessFirst: {
    question: 'A tree has $5$ leaves. How many paths from the root to a leaf are there?',
    choices: ['$5$', 'One less than the number of nodes', 'It depends on the depth'],
    correctIndex: 0,
    explanation: 'Each leaf is reached in exactly one way, so there are as many paths as leaves.'
  },
  onlyOneNote: 'Every path must be written out. One walk that keeps the current path does no more work than that.',
  approaches: [
    {
      id: 'one-list',
      name: 'One path, extended and shortened',
      wasteful: null,
      idea: 'Put each node on the path when you arrive and take it off when you leave. When you stand on a leaf, copy the path into the answer.',
      hasCallStack: true,
      pseudo: [
        'procedure walk(node, path, out):',
        '  if node == null:',
        '    return',
        '  append node.val to path',
        '  if node.left == null and node.right == null:',
        '    append list(path) to out',
        '  walk(node.left, path, out)',
        '  walk(node.right, path, out)',
        '  path.pop_back()',
        'procedure allPaths(root):',
        '  out = empty list',
        '  path = empty list',
        '  walk(root, path, out)',
        '  return out'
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
        'void walk(TreeNode* node, vector<int>& path, vector<vector<int>>& out) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    path.push_back(node->val);',
        '    if (node->left == nullptr && node->right == nullptr) {',
        '        out.push_back(path);',
        '    }',
        '    walk(node->left, path, out);',
        '    walk(node->right, path, out);',
        '    path.pop_back();',
        '}',
        '',
        'vector<vector<int>> allPaths(TreeNode* root) {',
        '    vector<vector<int>> out;',
        '    vector<int> path;',
        '    walk(root, path, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do the paths through a node look?',
          answer: 'They all begin with the same way from the root to this node, and then go on into one of its sides.',
          choices: [
            { text: 'The same beginning, then left or right', why: 'So the beginning has to be stored only once.', right: true },
            { text: 'They have nothing in common', why: 'Up to this node they are equal.' },
            { text: 'They all end in the same leaf', why: 'Each leaf has its own path.' }
          ],
          code: ['walk through the tree and always know the way from the root to here'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens at every node?',
          answer: 'It joins the path, both sides are visited, and it leaves the path.',
          choices: [
            { text: 'Join, visit both sides, leave', why: 'The path is right again when the parent goes on.', right: true },
            { text: 'Join and stay for good', why: 'Then the path would hold nodes from other branches.' },
            { text: 'Copy the path', why: 'That is done only at a leaf.' }
          ],
          code: ['arrive: put the node on the path', 'visit the left side, then the right side', 'leave: take the node off the path'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When is the path complete?',
          answer: 'At a node without children.',
          choices: [
            { text: 'When both children are missing', why: 'That is what makes a leaf.', right: true },
            { text: 'When one child is missing', why: 'The path goes on at the other child.' },
            { text: 'When the node is null', why: 'Then you have stepped past the leaf, and would do so twice.' }
          ],
          code: ['arrive: put the node on the path', 'at a leaf: write the path down', 'visit the left side, then the right side', 'leave: take the node off the path'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you write down a copy of the path?',
          answer: 'The path itself goes on changing. The copy stays as it was at the leaf.',
          choices: [
            { text: 'The one path is changed later on', why: 'Without a copy, all entries would show the same list, and at the end it is empty.', right: true },
            { text: 'To sort it', why: 'The order from top to bottom is wanted.' },
            { text: 'To save memory', why: 'A copy takes more memory, not less.' }
          ],
          code: ['procedure walk(node, path, out):', '  append node.val to path', '  if node.left == null and node.right == null:', '    append list(path) to out', '  walk(node.left, path, out)', '  walk(node.right, path, out)', '  path.pop_back()'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The path is $1, 2, 5$ and $5$ is a leaf. You go back to $1$ and then to the right. What must have happened to the path?',
          answer: '$5$ and $2$ have been taken off, so only $1$ is left.',
          choices: [
            { text: 'It is $1$ again', why: 'Each node takes itself off when it is left.', right: true },
            { text: 'It is still $1, 2, 5$', why: 'Then the next path would begin wrongly.' },
            { text: 'It is empty', why: 'The root is still on the way.' }
          ],
          code: ['procedure walk(node, path, out):', '  if node == null:', '    return', '  append node.val to path', '  if node.left == null and node.right == null:', '    append list(path) to out', '  walk(node.left, path, out)', '  walk(node.right, path, out)', '  path.pop_back()', 'procedure allPaths(root):', '  out = empty list', '  path = empty list', '  walk(root, path, out)', '  return out'],
          added: [1, 2, 9, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does an empty tree give?',
          answer: 'No path at all. The first call returns at once.',
          choices: [
            { text: 'An empty list', why: 'There is no leaf.', right: true },
            { text: 'A list with an empty path', why: 'A path has at least the root.' },
            { text: 'An error', why: 'The check for a missing node comes first.' }
          ],
          code: ['procedure walk(node, path, out):', '  if node == null:', '    return', '  append node.val to path', '  if node.left == null and node.right == null:', '    append list(path) to out', '  walk(node.left, path, out)', '  walk(node.right, path, out)', '  path.pop_back()', 'procedure allPaths(root):', '  out = empty list', '  path = empty list', '  walk(root, path, out)', '  return out'],
          added: [1, 2, 13]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const path = [];
        const out = [];
        const open = [];
        let asks = 0;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i >= 0 ? [`t${i}`] : [], done: path.map((j) => `t${j}`) }), trays: [{ label: 'path', items: path.map((j) => ({ id: `p${j}`, val: root[j] })), active: [] }, tray('paths found', out.map((w) => w.join('-')))], callStack: open.map((j) => `walk(${root[j]})`), vars: { found: out.length }, ...o });
        push(-1, { say: 'Start with an empty path at the root.', pseudoLine: [10, 11, 12], cppLine: [25, 26, 27] });
        const walk = (i) => {
          if (!has(root, i)) return;
          open.push(i);
          path.push(i);
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          push(i, { say: `Arrive at ${root[i]}. The path is ${path.map((j) => root[j]).join(', ')}.`, pseudoLine: 3, cppLine: 15 });
          if (path.length > 1 && asks < 3 && (leaf || asks < 1)) {
            asks++;
            const now = path.map((j) => root[j]);
            push(i, {
              say: `You stand on ${root[i]}.`, pseudoLine: [4, 5], cppLine: [16, 17],
              ask: ask(`The path is ${now.join(', ')}, and you stand on ${root[i]}. What do you do now?`,
                ['Write the path down', leaf ? `${root[i]} has no children, so the path is complete.` : `${root[i]} still has a child, so the path goes on.`, leaf],
                ['Go on to a child', leaf ? `${root[i]} has no children.` : 'It is not a leaf yet.', !leaf],
                ['Start a new path', 'There is one path that is extended and shortened.'])
            });
          }
          if (leaf) {
            out.push(path.map((j) => root[j]));
            push(i, { say: `${root[i]} is a leaf. Write down ${out[out.length - 1].join(', ')}.`, pseudoLine: [4, 5], cppLine: [16, 17] });
          } else {
            walk(2 * i + 1);
            walk(2 * i + 2);
          }
          path.pop();
          push(i, { say: `Leave ${root[i]} and take it off the path.`, pseudoLine: 8, cppLine: 21 });
          open.pop();
        };
        walk(0);
        if (!asks) push(-1, { say: 'The whole tree has been visited.', pseudoLine: 8, cppLine: 21, ask: ask('The path is empty again. Why?', ['Every node took itself off when it was left', 'So nothing is left behind.', true], ['No leaf was found', 'The root itself was a leaf.'], ['The tree was deleted', 'The tree is unchanged.']) });
        push(-1, { say: `There ${out.length === 1 ? 'is 1 path' : `are ${out.length} paths`}.`, pseudoLine: 13, cppLine: 28, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to take the node off the path when leaving it.',
    'Writing a path down at a node with only one child. That is not a leaf.',
    'Storing the path itself instead of a copy.'
  ],
  quiz: [
    {
      q: 'A node has only a right child. Does a path end at this node?',
      choices: [
        { text: 'It does not', why: 'It is not a leaf, so the path goes on to the right child.', right: true },
        { text: 'It does, on the left side', why: 'A missing child is not a leaf.' },
        { text: 'It ends there and also goes on', why: 'Each path ends at a leaf only.' }
      ]
    },
    {
      q: 'The tree is a single node $7$. Which paths are there?',
      choices: [
        { text: 'One path: $7$', why: 'The root is a leaf itself.', right: true },
        { text: 'None', why: 'A root without children is a leaf.' },
        { text: 'Two, left and right', why: 'Both sides are empty.' }
      ]
    },
    {
      q: 'How long is the path list while you stand on a node of level $4$, with the root on level $1$?',
      choices: [
        { text: '$4$', why: 'It holds exactly the nodes from the root to here.', right: true },
        { text: '$1$', why: 'The nodes above belong to the path.' },
        { text: 'As long as the number of nodes visited', why: 'Nodes that have been left are off the path.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot h)$',
    timeExplain: 'Each of the $n$ nodes is visited once. Copying a path at a leaf takes up to $h$ steps, the depth of the tree.',
    space: '$O(h)$',
    spaceExplain: 'The path and the open calls, besides the answer itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-root-to-leaf-path-in-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/print-root-to-leaf-path-in-binary-tree'
  }
};
