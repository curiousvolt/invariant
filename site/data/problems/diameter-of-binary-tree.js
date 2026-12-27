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
  slug: 'diameter-of-binary-tree',
  topic: 'binary-trees',
  title: 'Diameter of Binary Tree',
  summary: 'Find the length of the longest path between any two nodes of a binary tree, counted in edges. The path need not go through the root.',
  defaultInput: { root: [1, 2, null, 4, 5, null, null, 6, null, null, 7] },
  extraInputs: [{ root: [4] }, { root: [1, 2] }, { root: [1, null, 2, null, null, 3, 4] }],
  makeInput() {
    const val = () => 1 + Math.floor(Math.random() * 40);
    const root = [val()];
    for (let i = 1; i < 10; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    // climb from both ends until the two positions meet
    const ids = root.map((_, i) => i).filter((i) => has(root, i));
    let best = 0;
    for (const a of ids) {
      for (const b of ids) {
        let [x, y, d] = [a, b, 0];
        while (x !== y) { if (x > y) x = (x - 1) >> 1; else y = (y - 1) >> 1; d++; }
        best = Math.max(best, d);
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
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 60, 0, 50);',
    '    int want = 0;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE) for (int j = 0; j < i; ++j) if (a[j] != NONE) {',
    '      int x = i, y = j, d = 0;',
    '      while (x != y) { if (x > y) x = (x - 1) / 2; else y = (y - 1) / 2; ++d; }',
    '      want = max(want, d);',
    '    }',
    '    if (diameter(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The function returns one thing and notes down another. This small split solves a whole family of tree tasks.',
    uses: [
      { title: 'Longest cable run', detail: 'In a network without loops, the diameter is the longest way a message can have between two computers.' },
      { title: 'Where to stand', detail: 'The middle of the longest path is the point from which the furthest node is as near as possible.' }
    ]
  },
  story: {
    title: 'Every path has a highest point',
    text: 'Take any path in a tree. It climbs up to one highest node and goes down again on the other side. So look at each node and ask: how long is the longest path that turns round right here? That is the depth of the left side plus the depth of the right side. The largest of these is the answer.'
  },
  guessFirst: {
    question: 'Does the longest path of a binary tree always go through the root?',
    choices: ['Always, since the root joins both halves', 'Not always, it may lie inside one half', 'Never'],
    correctIndex: 1,
    explanation: 'If one half is tiny and the other is wide, the longest path can bend at a node further down and never touch the root.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'depth-everywhere',
      name: 'Measure both sides at every node',
      wasteful: null,
      idea: 'For each node, find the depths of its two sides with a separate function and add them. Take the largest sum, here or in one of the two subtrees.',
      hasCallStack: true,
      pseudo: [
        'procedure depth(node):',
        '  if node == null:',
        '    return 0',
        '  return 1 + max(depth(node.left), depth(node.right))',
        'procedure diameter(node):',
        '  if node == null:',
        '    return 0',
        '  here = depth(node.left) + depth(node.right)',
        '  below = max(diameter(node.left), diameter(node.right))',
        '  return max(here, below)'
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
        'int depth(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    return 1 + max(depth(node->left), depth(node->right));',
        '}',
        '',
        'int diameter(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    int here = depth(node->left) + depth(node->right);',
        '    int below = max(diameter(node->left), diameter(node->right));',
        '    return max(here, below);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A path turns round at a certain node: it comes up from the left and goes down to the right. How long can it be at most?',
          answer: 'As far as you can go down on the left, plus as far as you can go down on the right.',
          choices: [
            { text: 'Deepest way left plus deepest way right', why: 'The two parts do not affect each other, so each can be as long as possible.', right: true },
            { text: 'Twice the deeper side', why: 'You cannot use the same side twice.' },
            { text: 'The number of nodes below it', why: 'A path uses one way down on each side, not all nodes.' }
          ],
          code: ['longest path = the largest (left depth + right depth) over all nodes'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'You do not know where the longest path turns. What do you do?',
          answer: 'Try every node as the turning point.',
          choices: [
            { text: 'Try every node as the turning point', why: 'One of them is the highest node of the longest path.', right: true },
            { text: 'Try only the root', why: 'The path may lie inside one half.' },
            { text: 'Try only the leaves', why: 'At a leaf the path has nothing below it on either side.' }
          ],
          code: ['procedure diameter(node):', '  look at the path that turns at node', '  look at the paths inside the left and the right subtree', '  return the longest'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left side has depth $3$ and the right side depth $2$, counted in nodes. How many edges has the longest path that turns here?',
          answer: '$5$. Each level on a side is one edge further from this node.',
          choices: [
            { text: '$5$', why: '$3$ edges down on the left and $2$ on the right.', right: true },
            { text: '$6$', why: 'That is the number of nodes on the path, this one included.' },
            { text: '$4$', why: 'The first step from this node to its child is an edge as well.' }
          ],
          code: ['procedure diameter(node):', '  here = depth(node.left) + depth(node.right)', '  below = the longest path inside one of the subtrees', '  return the larger one'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which two candidates does each call compare?',
          answer: 'The path that turns here, and the best one from further down.',
          choices: [
            { text: '`here` and `below`', why: 'The longest path of this subtree either turns at this node or lies below it.', right: true },
            { text: 'The left and the right depth', why: 'These are added, not compared.' },
            { text: '`here` and the depth of the tree', why: 'The depth is a way down from the root, never longer than `here` for the root.' }
          ],
          code: ['procedure diameter(node):', '  here = depth(node.left) + depth(node.right)', '  below = max(diameter(node.left), diameter(node.right))', '  return max(here, below)'],
          added: [2, 3]
        },
        {
          label: '5. The decision (base case)',
          question: 'What do both functions return for a missing node?',
          answer: '$0$. There is no level and no path.',
          choices: [
            { text: '$0$ in both', why: 'Nothing there adds to a depth or to a path.', right: true },
            { text: '$1$ for the depth and $0$ for the diameter', why: 'A leaf would then have paths of length $2$ below it.' },
            { text: '$-1$ in both', why: 'With depths counted in nodes, a missing side has $0$ levels.' }
          ],
          code: ['procedure depth(node):', '  if node == null:', '    return 0', '  return 1 + max(depth(node.left), depth(node.right))', 'procedure diameter(node):', '  if node == null:', '    return 0', '  here = depth(node.left) + depth(node.right)', '  below = max(diameter(node.left), diameter(node.right))', '  return max(here, below)'],
          added: [0, 1, 2, 3, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The tree is one long chain of $n$ nodes. How much work does this do?',
          answer: 'About $n^2 / 2$ steps. Every node measures everything below it again.',
          choices: [
            { text: 'About $n^2 / 2$ steps', why: '`depth` walks over $n - 1$ nodes, then $n - 2$, and so on.', right: true },
            { text: 'About $n$ steps', why: 'It would be so if each depth were worked out only once.' },
            { text: 'About $\\log_2 n$ steps', why: 'Every node has to be seen at least once.' }
          ],
          code: ['procedure depth(node):', '  if node == null:', '    return 0', '  return 1 + max(depth(node.left), depth(node.right))', 'procedure diameter(node):', '  if node == null:', '    return 0', '  here = depth(node.left) + depth(node.right)', '  below = max(diameter(node.left), diameter(node.right))', '  return max(here, below)'],
          added: [7]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const deep = (i) => (has(root, i) ? 1 + Math.max(deep(2 * i + 1), deep(2 * i + 2)) : 0);
        const under = (i) => (has(root, i) ? [i, ...under(2 * i + 1), ...under(2 * i + 2)] : []);
        const stack = [];
        const done = [];
        const tags = {};
        let looked = 0;
        let asks = 0;
        const push = (o, active = [], found = []) => steps.push({
          items: [],
          graph: draw(root, { tags: { ...tags }, active: active.map((i) => `t${i}`), found: found.map((i) => `t${i}`), done: done.filter((i) => !active.includes(i) && !found.includes(i)).map((i) => `t${i}`) }),
          callStack: stack.map((i) => `diameter(${root[i]})`),
          ...o
        });
        push({ say: 'Try every node as the turning point of the path.', vars: { looked }, pseudoLine: 4, cppLine: 18 });
        const go = (i) => {
          if (!has(root, i)) return 0;
          stack.push(i);
          const [l, r] = [deep(2 * i + 1), deep(2 * i + 2)];
          const below = [...under(2 * i + 1), ...under(2 * i + 2)];
          looked += below.length;
          push({ say: `At ${root[i]}: measuring both sides looks at ${below.length} node${below.length === 1 ? '' : 's'}. ${l} + ${r} = ${l + r}.`, vars: { node: root[i], here: l + r, looked }, pseudoLine: 7, cppLine: 22 }, [i], below);
          const low = Math.max(go(2 * i + 1), go(2 * i + 2));
          const best = Math.max(l + r, low);
          if (asks < 3 && low) {
            asks++;
            push({
              say: `Both subtrees of ${root[i]} are done.`,
              ask: { q: `The path that turns at ${root[i]} has ${l + r} edges. The best path further down has ${low}. What is returned?`, choices: [
                { text: String(best), why: 'The larger of the two.', right: true },
                { text: String(l + r + low), why: 'These are two different paths, so they are not added.' },
                { text: String(l + r + low === best + 1 ? best + 2 : best + 1), why: 'A path length is not a depth. Nothing is added on the way up.' }
              ] },
              vars: { node: root[i], here: l + r, looked }, pseudoLine: [8, 9], cppLine: [23, 24]
            }, [i]);
          }
          done.push(i);
          tags[i] = best;
          push({ say: `The longest path in the subtree of ${root[i]} has ${best} edge${best === 1 ? '' : 's'}.`, vars: { node: root[i], here: l + r, looked }, pseudoLine: [8, 9], cppLine: [23, 24] }, [i]);
          stack.pop();
          return best;
        };
        const best = go(0);
        push({ say: `The answer is ${best}. The depth measurements looked at nodes ${looked} times.`, vars: { best, looked }, pseudoLine: 9, cppLine: 24, result: best });
        return steps;
      }
    },
    {
      id: 'one-walk',
      name: 'One walk that does both',
      wasteful: 'The first way measures the same depths again at every node. But the walk that finds the depth of the root passes every node anyway and knows both side depths there.',
      idea: 'Let the depth function do its normal work. On the way, at each node, add the two depths and keep the largest sum in `best`.',
      hasCallStack: true,
      pseudo: [
        'procedure depth(node, best):',
        '  if node == null:',
        '    return 0',
        '  left = depth(node.left, best)',
        '  right = depth(node.right, best)',
        '  best = max(best, left + right)',
        '  return 1 + max(left, right)',
        'procedure diameter(root):',
        '  best = 0',
        '  depth(root, best)',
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
        'int depth(TreeNode* node, int& best) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    int left = depth(node->left, best);',
        '    int right = depth(node->right, best);',
        '    best = max(best, left + right);',
        '    return 1 + max(left, right);',
        '}',
        '',
        'int diameter(TreeNode* root) {',
        '    int best = 0;',
        '    depth(root, best);',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two friends climb down two shafts and report the depths to you. You pass one number on to your boss. What else can you work out without any extra climbing?',
          answer: 'The longest way from the bottom of one shaft to the bottom of the other: the sum of both.',
          choices: [
            { text: 'The way from one bottom to the other', why: 'You have both depths in your hand anyway.', right: true },
            { text: 'Nothing, the numbers are for the boss', why: 'Your boss gets one number. You may use both first.' },
            { text: 'How many people are in the shafts', why: 'Depths say nothing about that.' }
          ],
          code: ['find the depth; at each node also note left + right'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'Which function do you start from?',
          answer: 'From the function for the depth. It visits every node once.',
          choices: [
            { text: 'The one that finds the depth', why: 'It already collects the two numbers needed.', right: true },
            { text: 'One that lists all paths', why: 'There are about $n^2 / 2$ pairs of nodes.' },
            { text: 'One that counts the nodes', why: 'The numbers of nodes do not give the lengths of paths.' }
          ],
          code: ['procedure depth(node):', '  left = depth(node.left)', '  right = depth(node.right)', '  return 1 + max(left, right)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At a node, `left` is $2$ and `right` is $3$. What do you note, and what do you return?',
          answer: 'Note $5$, the path that turns here. Return $4$, the way down that the parent can continue.',
          choices: [
            { text: 'Note $5$, return $4$', why: 'The parent can go on with only one of the two sides.', right: true },
            { text: 'Note $4$, return $5$', why: 'The parent cannot use both sides in one path.' },
            { text: 'Note $5$, return $5$', why: 'Then the parent would build paths with a fork in them.' }
          ],
          code: ['procedure depth(node):', '  left = depth(node.left)', '  right = depth(node.right)', '  note left + right if it is a new best', '  return 1 + max(left, right)'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'All calls should improve the same `best`. How do you do that in C++?',
          answer: 'Pass it with `&`, as `int& best`. Then every call works on the one original.',
          choices: [
            { text: 'Pass it as `int& best`', why: 'The `&` hands over the variable itself and not a copy.', right: true },
            { text: 'Pass it as `int best`', why: 'Each call would get a copy, and its finds would be lost.' },
            { text: 'Set `best = 0` in every call', why: 'That would wipe out what was found before.' }
          ],
          code: ['procedure depth(node, best):', '  left = depth(node.left, best)', '  right = depth(node.right, best)', '  best = max(best, left + right)', '  return 1 + max(left, right)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (base case)',
          question: 'What does a missing node return, and does it change `best`?',
          answer: 'It returns $0$ and leaves `best` alone.',
          choices: [
            { text: 'It returns $0$ and changes nothing', why: 'There is no node at which a path could turn.', right: true },
            { text: 'It returns `best`', why: 'The function returns depths. `best` is shared.' },
            { text: 'It sets `best` to $0$', why: 'Paths found earlier must be kept.' }
          ],
          code: ['procedure depth(node, best):', '  if node == null:', '    return 0', '  left = depth(node.left, best)', '  right = depth(node.right, best)', '  best = max(best, left + right)', '  return 1 + max(left, right)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The tree is a single node. What is the answer?',
          answer: '$0$. `depth` returns $1$, but no path has an edge. So return `best`, not what `depth` gives back.',
          choices: [
            { text: '$0$', why: '`best` becomes $\\max(0, 0 + 0)$.', right: true },
            { text: '$1$', why: 'That is the depth. The path has one node and no edge.' },
            { text: '$2$', why: 'There is no second node to walk to.' }
          ],
          code: ['procedure depth(node, best):', '  if node == null:', '    return 0', '  left = depth(node.left, best)', '  right = depth(node.right, best)', '  best = max(best, left + right)', '  return 1 + max(left, right)', 'procedure diameter(root):', '  best = 0', '  depth(root, best)', '  return best'],
          added: [7, 8, 9, 10]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const stack = [];
        const tags = {};
        let best = 0;
        let asks = 0;
        const push = (o, at) => steps.push({
          items: [],
          graph: draw(root, { tags: { ...tags }, active: at === undefined ? [] : [`t${at}`], done: Object.keys(tags).map((i) => `t${i}`).filter((id) => id !== `t${at}`) }),
          callStack: stack.map((i) => `depth(${root[i]})`),
          ...o
        });
        push({ say: 'Find the depth of the root, and note the best path on the way.', vars: { best }, pseudoLine: [7, 8, 9], cppLine: [21, 22, 23] });
        const depth = (i) => {
          if (!has(root, i)) return 0;
          stack.push(i);
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          if (!leaf) push({ say: `At ${root[i]}: ask both sides for their depth.`, vars: { node: root[i], best }, pseudoLine: [3, 4], cppLine: [15, 16] }, i);
          const left = depth(2 * i + 1);
          const right = depth(2 * i + 2);
          const back = 1 + Math.max(left, right);
          if (asks < 3 && left && (right || asks < 1)) {
            asks++;
            push({
              say: `${root[i]} knows both depths: ${left} and ${right}.`,
              ask: { q: `The depths are ${left} on the left and ${right} on the right. How long is the path that turns at ${root[i]}, and what goes back to the parent?`, choices: [
                { text: `Path ${left + right}, back ${back}`, why: 'The path uses both sides. The parent can continue only one of them.', right: true },
                { text: `Path ${left + right}, back ${left + right + 1}`, why: 'The parent can use only the deeper side, not both.' },
                { text: `Path ${left + right + 1}, back ${back + 1}`, why: `Count edges for the path, and one level for ${root[i]}.` }
              ].map((x, k) => (k === 1 && left + right + 1 === back ? { text: `Path ${left + right}, back ${back - 1}`, why: `${root[i]} is a level of its own.` } : x)) },
              vars: { node: root[i], left, right, best }, pseudoLine: [5, 6], cppLine: [17, 18]
            }, i);
          }
          const better = left + right > best;
          best = Math.max(best, left + right);
          tags[i] = back;
          push({ say: leaf ? `${root[i]} is a leaf and returns 1.` : `The path that turns at ${root[i]} has ${left + right} edge${left + right === 1 ? '' : 's'}${better ? ', a new best' : ''}. Return ${back}.`, vars: { node: root[i], left, right, best }, pseudoLine: [5, 6], cppLine: [17, 18] }, i);
          stack.pop();
          return back;
        };
        depth(0);
        push({ say: `Every node was visited once. The longest path has ${best} edge${best === 1 ? '' : 's'}.`, vars: { best }, pseudoLine: 10, cppLine: 24, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Returning `left + right` to the parent. A path cannot fork.',
    'Looking only at the root.',
    'Counting nodes where the task asks for edges. The number of nodes is always one more.'
  ],
  quiz: [
    {
      q: 'A tree is a chain of $6$ nodes. What is its diameter?',
      choices: [
        { text: '$5$', why: 'The path from one end to the other has five edges.', right: true },
        { text: '$6$', why: 'That is the number of nodes.' },
        { text: '$0$', why: 'A path may go straight down without turning.' }
      ]
    },
    {
      q: 'At some node the depths are $4$ and $4$. The best so far is $9$. What happens to `best`?',
      choices: [
        { text: 'It stays $9$', why: 'The path that turns here has only 8 edges.', right: true },
        { text: 'It becomes $8$', why: '`best` keeps the larger number.' },
        { text: 'It becomes $17$', why: 'Two different paths cannot be added.' }
      ]
    },
    {
      q: 'Which of these tasks fits "return one thing, note another" best?',
      choices: [
        { text: 'Is every node of a tree balanced, with side depths that differ by at most 1?', why: 'Return the depth, and note whether any node breaks the rule.', right: true },
        { text: 'What is the value of the root?', why: 'One look is enough.' },
        { text: 'List the values level by level', why: 'That needs a waiting line, not a number from each side.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The single walk visits each of the $n$ nodes once. The first way can take $O(n^2)$ on a long chain.',
    space: '$O(h)$',
    spaceExplain: 'At most $h$ calls are open at once, where $h$ is the depth of the tree.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/diameter-of-binary-tree',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/diameter-of-a-binary-tree'
  }
};
