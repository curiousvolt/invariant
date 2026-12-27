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
  slug: 'lca-in-bt',
  topic: 'binary-trees',
  title: 'Lowest Common Ancestor in BT',
  summary: 'Given a binary tree and two of its nodes, find their lowest common ancestor: the deepest node that has both of them below it. A node counts as being below itself.',
  defaultInput: { root: [3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], p: 6, q: 4 },
  extraInputs: [{ root: [1, 2], p: 1, q: 2 }, { root: [1, 2, 3], p: 2, q: 3 }, { root: [1, 2, null, 3], p: 2, q: 3 }],
  makeInput() {
    const names = Array.from({ length: 11 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [names[0]];
    for (let i = 1; i < 11; i++) root.push(root[(i - 1) >> 1] !== null && (i < 3 || Math.random() < 0.75) ? names[i] : null);
    while (root[root.length - 1] === null) root.pop();
    const all = root.filter((v) => v !== null).sort(() => Math.random() - 0.5);
    return { root, p: all[0], q: all[1] };
  },
  expected({ root, p, q }) {
    let a = root.indexOf(p);
    let b = root.indexOf(q);
    while (a !== b) {
      if (a > b) a = (a - 1) >> 1;
      else b = (b - 1) >> 1;
    }
    return root[a];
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
    '    vector<int> a = random(2 + rand() % 40, 0, 0), at;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE) { a[i] = i; at.push_back(i); }',
    '    int p = at[rand() % at.size()], q = at[rand() % at.size()];',
    '    int x = p, y = q;',
    '    while (x != y) { if (x > y) x = (x - 1) / 2; else y = (y - 1) / 2; }',
    '    TreeNode* got = lowestCommon(build(build, a, 0), p, q);',
    '    if (got == nullptr || got->val != x) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Send the question down the tree and let the answers come up. Where two answers meet, there is the node you want.',
    uses: [
      { title: 'Family trees', detail: 'Who is the closest common ancestor of two cousins?' },
      { title: 'Common folder', detail: 'Two files lie somewhere on a disk. The deepest folder that contains both is their lowest common ancestor.' }
    ]
  },
  story: {
    title: 'Two messengers',
    text: 'Imagine that each of the two nodes sends a messenger up towards the root. Every node just passes a messenger on. Only one node gets a messenger from its left side and one from its right side. That is the place where their ways join. If one of the nodes lies below the other, the upper one is itself the meeting place.'
  },
  guessFirst: {
    question: 'Node $B$ lies somewhere below node $A$. What is their lowest common ancestor?',
    choices: ['$A$ itself', 'The parent of $A$', 'The root'],
    correctIndex: 0,
    explanation: 'A node counts as being below itself. So $A$ has both under it, and nothing deeper does.'
  },
  onlyOneNote: 'You could write down both paths from the root and compare them. That needs two extra walks and lists, while one walk with messages from below finds the node directly.',
  approaches: [
    {
      id: 'messages',
      name: 'Let the answers come up',
      wasteful: null,
      idea: 'Ask each side: "Have you got one of the two?" If both sides say yes, this node is the answer. If one says yes, pass its answer up. If the node is itself one of the two, it answers at once.',
      hasCallStack: true,
      pseudo: [
        'procedure lowestCommon(node, p, q):',
        '  if node == null:',
        '    return null',
        '  if node.val == p or node.val == q:',
        '    return node',
        '  left = lowestCommon(node.left, p, q)',
        '  right = lowestCommon(node.right, p, q)',
        '  if left != null and right != null:',
        '    return node',
        '  if left != null:',
        '    return left',
        '  return right'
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
        'TreeNode* lowestCommon(TreeNode* node, int p, int q) {',
        '    if (node == nullptr) {',
        '        return nullptr;',
        '    }',
        '    if (node->val == p || node->val == q) {',
        '        return node;',
        '    }',
        '    TreeNode* left = lowestCommon(node->left, p, q);',
        '    TreeNode* right = lowestCommon(node->right, p, q);',
        '    if (left != nullptr && right != nullptr) {',
        '        return node;',
        '    }',
        '    if (left != nullptr) {',
        '        return left;',
        '    }',
        '    return right;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'One of the two nodes is in the left side of the root, the other in the right side. What is the answer?',
          answer: 'The root. No deeper node can have both below it.',
          choices: [
            { text: 'The root', why: 'Every node on the left has only the first, every node on the right only the second.', right: true },
            { text: 'The left child of the root', why: 'The second node is not below it.' },
            { text: 'It cannot be said yet', why: 'One on each side settles it.' }
          ],
          code: ['ask both sides whether they hold one of the two nodes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is asked at every node?',
          answer: 'The same question: "Is one of the two in this part of the tree?"',
          choices: [
            { text: 'The same question for the left side and for the right side', why: 'Each side is a smaller tree.', right: true },
            { text: 'Whether its value is larger than both', why: 'This is not a search tree. Values have no order here.' },
            { text: 'How deep the node is', why: 'Depths are not needed.' }
          ],
          code: ['at each node:', '  ask the left side', '  ask the right side', '  put both answers together'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left side answers with a node, the right side with "nothing". What does this node report?',
          answer: 'It passes the answer from the left up unchanged.',
          choices: [
            { text: 'The answer from the left side', why: 'It may be one of the two, or already the final answer.', right: true },
            { text: 'Itself', why: 'Then it would claim to have found both.' },
            { text: 'Nothing', why: 'Then the find would be lost.' }
          ],
          code: ['at each node:', '  left = answer of the left side', '  right = answer of the right side', '  if both found something, this node is the answer', '  else pass on the one that found something'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call return, besides "nothing"?',
          answer: 'A node: one of the two that were searched, or the common ancestor.',
          choices: [
            { text: 'A node', why: 'Further up it makes no difference which of these it is. It is simply passed on.', right: true },
            { text: 'A number of hits', why: 'The node itself would then have to be found again.' },
            { text: 'The path to the node', why: 'The answers travel along that path by themselves.' }
          ],
          code: ['procedure lowestCommon(node, p, q):', '  left = lowestCommon(node.left, p, q)', '  right = lowestCommon(node.right, p, q)', '  if left != null and right != null:', '    return node', '  if left != null:', '    return left', '  return right'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node is itself one of the two. Why may it answer without looking below?',
          answer: 'If the other one is below it, this node is the answer. If not, the other one will be found elsewhere, and the ways meet further up.',
          choices: [
            { text: 'In both cases this node is the right message', why: 'Looking further down cannot change it.', right: true },
            { text: 'The other one is never below it', why: 'It may well be.' },
            { text: 'It has no children', why: 'It can have some.' }
          ],
          code: ['procedure lowestCommon(node, p, q):', '  if node == null:', '    return null', '  if node.val == p or node.val == q:', '    return node', '  left = lowestCommon(node.left, p, q)', '  right = lowestCommon(node.right, p, q)', '  if left != null and right != null:', '    return node', '  if left != null:', '    return left', '  return right'],
          added: [1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does this rely on both nodes being in the tree?',
          answer: 'If one is missing, the other one is returned, although it is not a common ancestor.',
          choices: [
            { text: 'With one missing, the other would be returned by mistake', why: 'The method never checks that it has really seen both.', right: true },
            { text: 'Otherwise it would never end', why: 'It ends all the same, since each node is visited at most once.' },
            { text: 'The values must be sorted', why: 'The order of the values plays no part.' }
          ],
          code: ['procedure lowestCommon(node, p, q):', '  if node == null:', '    return null', '  if node.val == p or node.val == q:', '    return node', '  left = lowestCommon(node.left, p, q)', '  right = lowestCommon(node.right, p, q)', '  if left != null and right != null:', '    return node', '  if left != null:', '    return left', '  return right'],
          added: [1, 2, 3, 4]
        }
      ],
      generateSteps({ root, p, q }) {
        const steps = [];
        const open = [];
        const tags = {};
        let asks = 0;
        let meet = null;
        const name = (i) => (i === null ? 'nothing' : root[i]);
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { tags, active: i >= 0 ? [`t${i}`] : [], done: root.map((v, j) => j).filter((j) => has(root, j) && (root[j] === p || root[j] === q)).map((j) => `t${j}`), found: meet === null ? [] : [`t${meet}`] }), callStack: open.map((j) => `lowestCommon(${root[j]})`), ...o });
        push(-1, { say: `Find the lowest node that has ${p} and ${q} below it. Under a node you will see what it reports.`, vars: { p, q }, pseudoLine: 5, cppLine: 18 });
        const go = (i) => {
          if (!has(root, i)) return null;
          open.push(i);
          if (root[i] === p || root[i] === q) {
            tags[i] = root[i];
            push(i, { say: `${root[i]} is one of the two. It reports itself at once.`, vars: { p, q }, pseudoLine: [3, 4], cppLine: [15, 16] });
            open.pop();
            return i;
          }
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          if (!leaf) push(i, { say: `${root[i]} asks its left side, then its right side.`, vars: { p, q }, pseudoLine: 5, cppLine: 18 });
          const left = go(2 * i + 1);
          const right = go(2 * i + 2);
          const back = left !== null && right !== null ? i : left !== null ? left : right;
          const vars = { p, q, left: name(left), right: name(right) };
          if (asks < 3 && !leaf) {
            asks++;
            push(i, {
              say: `Back at ${root[i]}. The left side reports ${name(left)}, the right side ${name(right)}.`, vars, pseudoLine: [7, 8], cppLine: [20, 21],
              ask: ask(`The left side of ${root[i]} reports ${name(left)}, the right side ${name(right)}. What does ${root[i]} report?`,
                [`${name(back)}`, back === i ? 'One was found on each side, so the ways meet here.' : back === null ? 'Neither side has found anything.' : 'Only one side has found something. Pass it on.', true],
                [`${root[i]}`, back === null ? 'It is not one of the two, and nothing was found below.' : 'The ways do not meet here.'], ['nothing', 'Something has been found below.'], [`${name(left)}`, 'The other side has found something as well.'], [`${name(right)}`, 'The other side has found something as well.'], [`${p}`, 'It has not been found in this part.'], [`${q}`, 'It has not been found in this part.'])
            });
          }
          tags[i] = back === null ? '-' : root[back];
          if (left !== null && right !== null) meet = i;
          push(i, back === i ? { say: `Both sides have found something. ${root[i]} is the meeting place.`, vars, pseudoLine: [7, 8], cppLine: [20, 21] } : back === null ? { say: leaf ? `${root[i]} is a leaf and not one of the two. It reports nothing.` : `Nothing was found below ${root[i]}.`, vars, pseudoLine: 11, cppLine: 26 } : { say: `${root[i]} passes ${name(back)} on.`, vars, ...(left !== null ? { pseudoLine: [9, 10], cppLine: [23, 24] } : { pseudoLine: 11, cppLine: 26 }) });
          open.pop();
          return back;
        };
        const at = go(0);
        if (!asks) push(-1, { say: `The root is ${root[0]}, one of the two.`, vars: { p, q }, pseudoLine: [3, 4], cppLine: [15, 16], ask: ask('The root is one of the two nodes. Where is the other one?', ['Somewhere below it', 'Every other node is below the root. So the root is the answer.', true], ['Above it', 'Nothing is above the root.'], ['It has to be searched first', 'Its exact place does not matter.']) });
        meet = at;
        push(-1, { say: `The lowest common ancestor of ${p} and ${q} is ${root[at]}.`, vars: { p, q }, ...(at === 0 && (root[0] === p || root[0] === q) ? { pseudoLine: [3, 4], cppLine: [15, 16] } : { pseudoLine: [7, 8], cppLine: [20, 21] }), result: root[at] });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing values to decide left or right. That works only in a search tree.',
    'Returning the present node when only one side has found something.',
    'Forgetting that a node can be its own ancestor here.'
  ],
  quiz: [
    {
      q: 'Two nodes have the same parent. What is their lowest common ancestor?',
      choices: [
        { text: 'That parent', why: 'One lies on its left, one on its right.', right: true },
        { text: 'The root', why: 'The root has both below it, but the parent is lower.' },
        { text: 'One of the two', why: 'Neither lies below the other.' }
      ]
    },
    {
      q: 'Both sides of a node report nothing, and it is not one of the two. What does it report?',
      choices: [
        { text: 'Nothing', why: 'Neither of the two is in this part of the tree.', right: true },
        { text: 'Itself', why: 'It has nothing to do with the two nodes.' },
        { text: 'The root', why: 'It does not even know the root.' }
      ]
    },
    {
      q: 'How many nodes are visited at most?',
      choices: [
        { text: 'All $n$ nodes, each once', why: 'The question goes down once and the answers come up once.', right: true },
        { text: 'Only the nodes on the two paths', why: 'In a tree without order you do not know where to look.' },
        { text: 'Each node twice, once for each of the two', why: 'Both are looked for in the same walk.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes is visited at most once.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each of the $h$ levels.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/lca-in-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/lowest-common-ancestor-in-a-binary-tree'
  }
};
