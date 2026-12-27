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
  slug: 'check-for-balanced-binary-tree',
  topic: 'binary-trees',
  title: 'Check for balanced binary tree',
  summary: 'A binary tree is balanced if, at every node, the depths of the left and the right side differ by at most $1$. Find out whether a given tree is balanced.',
  defaultInput: { root: [5, 3, 9, 1, 4, null, 7, 2, null, null, null, null, null, 6] },
  extraInputs: [{ root: [] }, { root: [1] }, { root: [1, 2, null, 3] }, { root: [1, 2, 3, 4, null, null, 5, 6, null, null, null, null, null, null, 7] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const val = () => pool.pop();
    const root = [val()];
    for (let i = 1; i < 11; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.72 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const deep = (i) => root.reduce((d, v, j) => {
      if (v === null) return d;
      let up = 0;
      let k = j;
      while (k > i) {
        k = (k - 1) >> 1;
        up++;
      }
      return k === i ? Math.max(d, up + 1) : d;
    }, 0);
    return root.every((v, i) => v === null || Math.abs(deep(2 * i + 1) - deep(2 * i + 2)) <= 1);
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
    '  auto deep = [&](auto& self, const vector<int>& a, int i) -> int { return i >= (int)a.size() || a[i] == NONE ? 0 : 1 + max(self(self, a, 2 * i + 1), self(self, a, 2 * i + 2)); };',
    '  if (!isBalanced(nullptr)) return 1;',
    '  int yes = 0;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a = random(1 + rand() % (t % 2 ? 60 : 9), 0, 50);',
    '    bool want = true;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE && abs(deep(deep, a, 2 * i + 1) - deep(deep, a, 2 * i + 2)) > 1) want = false;',
    '    yes += want;',
    '    if (isBalanced(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return yes == 0;',
    '}'
  ],
  whyCare: {
    hook: 'A search tree is fast only while its two sides stay about equally deep. So somebody has to check.',
    uses: [
      { title: 'Search trees that stay fast', detail: 'Some trees measure after every insertion whether a side has become too deep, and turn a few nodes if it has.' },
      { title: 'A mobile above a bed', detail: 'It hangs level only if every single bar is in balance, not just the one at the top.' }
    ]
  },
  story: {
    title: 'The rule holds at every node',
    text: 'It is not enough to compare the two sides of the root. Both can have the same depth and still be crooked inside. So each node has to be asked. Luckily, a node that answers "how deep am I?" has to ask its two sides first. While it holds both depths in its hands, it can check the balance as well. One walk does both.'
  },
  guessFirst: {
    question: 'Both sides of the root have the depth $3$. Is the tree balanced?',
    choices: ['Certainly', 'Not necessarily', 'Certainly not'],
    correctIndex: 1,
    explanation: 'The root is fine, but a node further down may have a side of depth $2$ and an empty one.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'ask-everywhere',
      name: 'Measure at every node',
      wasteful: null,
      idea: 'For each node, work out the depth of both sides and compare. Then ask the same question for both children.',
      hasCallStack: true,
      pseudo: [
        'procedure depth(node):',
        '  if node == null:',
        '    return 0',
        '  return 1 + max(depth(node.left), depth(node.right))',
        'procedure isBalanced(node):',
        '  if node == null:',
        '    return true',
        '  left = depth(node.left)',
        '  right = depth(node.right)',
        '  if abs(left - right) > 1:',
        '    return false',
        '  return isBalanced(node.left) and isBalanced(node.right)'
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
        'bool isBalanced(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return true;',
        '    }',
        '    int left = depth(node->left);',
        '    int right = depth(node->right);',
        '    if (abs(left - right) > 1) {',
        '        return false;',
        '    }',
        '    return isBalanced(node->left) && isBalanced(node->right);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What has to be true at one node?',
          answer: 'The depths of its two sides differ by at most $1$.',
          choices: [
            { text: 'Its two sides are about equally deep', why: 'A difference of $0$ or $1$ is allowed.', right: true },
            { text: 'Its two sides have the same number of nodes', why: 'Only the depth counts.' },
            { text: 'It has two children', why: 'A leaf has none and is fine.' }
          ],
          code: ['at every node, compare the depths of both sides'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Where does this have to be checked?',
          answer: 'At every node of the tree.',
          choices: [
            { text: 'At every node', why: 'One crooked place is enough to spoil the tree.', right: true },
            { text: 'Only at the root', why: 'A fault further down would be missed.' },
            { text: 'Only at the leaves', why: 'At a leaf both sides are empty, so it is always fine.' }
          ],
          code: ['for each node:', '  compare the depths of its two sides'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the depth of a side?',
          answer: '$1$ plus the larger depth of its two sides. An empty side has the depth $0$.',
          choices: [
            { text: 'One more than its deeper side', why: 'The deepest path goes through the deeper child.', right: true },
            { text: 'The number of its nodes', why: 'A side with $3$ nodes can have the depth $2$ or $3$.' },
            { text: 'The sum of the depths of both sides', why: 'A path goes down only one of them.' }
          ],
          code: ['procedure depth(node):', '  if node == null:', '    return 0', '  return 1 + max(depth(node.left), depth(node.right))', 'for each node:', '  compare depth(node.left) and depth(node.right)'],
          added: [0, 1, 2, 3, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a node need for its decision?',
          answer: 'Two numbers: the depth on the left and the depth on the right.',
          choices: [
            { text: '`left` and `right`', why: 'Their difference decides.', right: true },
            { text: 'The values of its children', why: 'Values play no part here.' },
            { text: 'The depth of the whole tree', why: 'Only the two sides below this node matter.' }
          ],
          code: ['procedure depth(node):', '  if node == null:', '    return 0', '  return 1 + max(depth(node.left), depth(node.right))', 'for each node:', '  left = depth(node.left)', '  right = depth(node.right)', '  compare left and right'],
          added: [5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The node itself is fine. Is that the answer?',
          answer: 'Not yet. Both children have to be checked in the same way.',
          choices: [
            { text: 'Both sides must be balanced too', why: 'Only if all three are fine is the answer "true".', right: true },
            { text: 'It is the answer', why: 'A fault may sit further down.' },
            { text: 'One good side is enough', why: 'Both must be in order.' }
          ],
          code: ['procedure depth(node):', '  if node == null:', '    return 0', '  return 1 + max(depth(node.left), depth(node.right))', 'procedure isBalanced(node):', '  if node == null:', '    return true', '  left = depth(node.left)', '  right = depth(node.right)', '  if abs(left - right) > 1:', '    return false', '  return isBalanced(node.left) and isBalanced(node.right)'],
          added: [4, 6, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does an empty tree answer?',
          answer: 'It is balanced. There is no node that could break the rule.',
          choices: [
            { text: '`true`', why: 'Nothing is there that could be crooked.', right: true },
            { text: '`false`', why: 'Then no tree at all could be balanced, because every leaf has empty sides.' },
            { text: '$0$', why: 'That is its depth, not the answer to this question.' }
          ],
          code: ['procedure depth(node):', '  if node == null:', '    return 0', '  return 1 + max(depth(node.left), depth(node.right))', 'procedure isBalanced(node):', '  if node == null:', '    return true', '  left = depth(node.left)', '  right = depth(node.right)', '  if abs(left - right) > 1:', '    return false', '  return isBalanced(node.left) and isBalanced(node.right)'],
          added: [5, 6]
        }
      ],
      generateSteps({ root }) {
        const deep = (i) => (has(root, i) ? 1 + Math.max(deep(2 * i + 1), deep(2 * i + 2)) : 0);
        const steps = [];
        const open = [];
        const fine = [];
        let asks = 0;
        let looks = 0;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i >= 0 ? [`t${i}`] : [], done: fine.map((j) => `t${j}`) }), callStack: open.map((j) => `isBalanced(${root[j]})`), ...o });
        push(-1, { say: has(root, 0) ? 'Check every node, beginning at the root.' : 'The tree is empty.', vars: { 'nodes measured': 0 }, ...(has(root, 0) ? { pseudoLine: [3, 7, 8], cppLine: [15, 22, 23] } : { pseudoLine: [5, 6], cppLine: [19, 20] }) });
        const size = (i) => (has(root, i) ? 1 + size(2 * i + 1) + size(2 * i + 2) : 0);
        const check = (i) => {
          if (!has(root, i)) return true;
          open.push(i);
          const left = deep(2 * i + 1);
          const right = deep(2 * i + 2);
          looks += size(i) - 1;
          const ok = Math.abs(left - right) <= 1;
          const vars = { left, right, 'nodes measured': looks };
          push(i, { say: `At ${root[i]}: the left side has the depth ${left}, the right side ${right}.`, vars, pseudoLine: [3, 7, 8], cppLine: [15, 22, 23] });
          if (asks < 3 && (!ok || asks < 2)) {
            asks++;
            push(i, {
              say: `Compare ${left} and ${right}.`, vars, pseudoLine: [9, 10], cppLine: [24, 25],
              ask: ask(`At ${root[i]}, the depths are ${left} on the left and ${right} on the right. What follows?`,
                ['Go on and check its children', ok ? 'This node is fine, but the nodes below may not be.' : `The difference is ${Math.abs(left - right)}, which is too much.`, ok],
                ['The tree is not balanced', ok ? `The difference is only ${Math.abs(left - right)}.` : `The difference is ${Math.abs(left - right)}. One such node is enough.`, !ok],
                ['The tree is balanced', ok ? 'So far only this node is known to be fine.' : 'The difference may be at most 1.'])
            });
          }
          let good = ok;
          if (!ok) push(i, { say: `The difference is ${Math.abs(left - right)}. The rule is broken at ${root[i]}.`, vars, pseudoLine: [9, 10], cppLine: [24, 25] });
          else {
            fine.push(i);
            push(i, { say: `${root[i]} is fine.${left || right ? ' Check its children.' : ''}`, vars, pseudoLine: 11, cppLine: 27 });
            good = check(2 * i + 1) && check(2 * i + 2);
          }
          open.pop();
          return good;
        };
        const answer = check(0);
        if (!asks) push(-1, { say: 'There is no node to check.', vars: {}, pseudoLine: [5, 6], cppLine: [19, 20], ask: ask('Is an empty tree balanced?', ['It is', 'There is no node that could break the rule.', true], ['It is not', 'There is nothing crooked in it.'], ['It cannot be said', 'The rule speaks about nodes, and there are none.']) });
        push(-1, { say: answer ? 'Every node is fine. The tree is balanced.' : 'The tree is not balanced.', vars: { 'nodes measured': looks }, pseudoLine: 11, cppLine: 27, result: answer });
        return steps;
      }
    },
    {
      id: 'one-walk',
      name: 'Depth and check in one walk',
      wasteful: 'The depth of the lower nodes is measured again for every node above them.',
      idea: 'Let the depth procedure itself look for faults. It returns the depth, or $-1$ as soon as something below is out of balance. A $-1$ is passed up to the top.',
      hasCallStack: true,
      pseudo: [
        'procedure depthOrFault(node):',
        '  if node == null:',
        '    return 0',
        '  left = depthOrFault(node.left)',
        '  if left == -1:',
        '    return -1',
        '  right = depthOrFault(node.right)',
        '  if right == -1:',
        '    return -1',
        '  if abs(left - right) > 1:',
        '    return -1',
        '  return 1 + max(left, right)',
        'procedure isBalanced(root):',
        '  return depthOrFault(root) != -1'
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
        'int depthOrFault(TreeNode* node) {',
        '    if (node == nullptr) {',
        '        return 0;',
        '    }',
        '    int left = depthOrFault(node->left);',
        '    if (left == -1) {',
        '        return -1;',
        '    }',
        '    int right = depthOrFault(node->right);',
        '    if (right == -1) {',
        '        return -1;',
        '    }',
        '    if (abs(left - right) > 1) {',
        '        return -1;',
        '    }',
        '    return 1 + max(left, right);',
        '}',
        '',
        'bool isBalanced(TreeNode* root) {',
        '    return depthOrFault(root) != -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'While the depth of a node is worked out, which two numbers does it hold?',
          answer: 'The depths of its two sides, exactly what the check needs.',
          choices: [
            { text: 'Both depths that the check compares', why: 'So the check costs one more line and no more walking.', right: true },
            { text: 'The depths of all nodes', why: 'Only the two just below matter.' },
            { text: 'Its own depth and that of its parent', why: 'The parent asks later.' }
          ],
          code: ['work out the depth, and check the balance on the way'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order are the nodes finished?',
          answer: 'From the bottom to the top: first both sides, then the node.',
          choices: [
            { text: 'Children first, then the node', why: 'Its depth needs theirs.', right: true },
            { text: 'The root first', why: 'It has to wait for all others.' },
            { text: 'Level by level from the top', why: 'The depths come from below.' }
          ],
          code: ['depthOrFault(node):', '  get the depth of the left side', '  get the depth of the right side', '  compare them and return the own depth'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A side reports a fault. What does the node do?',
          answer: 'It passes the fault on, without looking any further.',
          choices: [
            { text: 'It returns the fault at once', why: 'Nothing above can repair it.', right: true },
            { text: 'It counts the side as empty', why: 'Then the fault would be forgotten.' },
            { text: 'It checks the other side first', why: 'That would change nothing.' }
          ],
          code: ['depthOrFault(node):', '  get the left depth; if it is a fault, pass it on', '  get the right depth; if it is a fault, pass it on', '  compare them and return the own depth'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'One number has to tell two things: the depth, or "there is a fault". How?',
          answer: 'Use a number that can never be a depth, such as $-1$.',
          choices: [
            { text: '$-1$ means "fault"', why: 'Depths are $0$ or more, so there is no mix-up.', right: true },
            { text: '$0$ means "fault"', why: '$0$ is the depth of an empty side.' },
            { text: 'A very large depth means "fault"', why: 'That could be mistaken for a real one.' }
          ],
          code: ['procedure depthOrFault(node):', '  if node == null:', '    return 0', '  left = depthOrFault(node.left)', '  if left == -1:', '    return -1', '  right = depthOrFault(node.right)', '  if right == -1:', '    return -1', '  compare them and return the own depth'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The sides have the depths $4$ and $3$. What is returned?',
          answer: '$5$: one more than the deeper side. A difference of $1$ is allowed.',
          choices: [
            { text: '$5$', why: 'The node is fine and reports its own depth.', right: true },
            { text: '$-1$', why: 'Only a difference of more than $1$ is a fault.' },
            { text: '$7$', why: 'The two depths are not added.' }
          ],
          code: ['procedure depthOrFault(node):', '  if node == null:', '    return 0', '  left = depthOrFault(node.left)', '  if left == -1:', '    return -1', '  right = depthOrFault(node.right)', '  if right == -1:', '    return -1', '  if abs(left - right) > 1:', '    return -1', '  return 1 + max(left, right)', 'procedure isBalanced(root):', '  return depthOrFault(root) != -1'],
          added: [9, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How often is each node visited now?',
          answer: 'Once at most. After a fault, the rest is not even looked at.',
          choices: [
            { text: 'At most once', why: 'Each depth is used the moment it is known.', right: true },
            { text: 'Once for each node above it', why: 'That was the first method.' },
            { text: 'Twice', why: 'Depth and check happen in the same visit.' }
          ],
          code: ['procedure depthOrFault(node):', '  if node == null:', '    return 0', '  left = depthOrFault(node.left)', '  if left == -1:', '    return -1', '  right = depthOrFault(node.right)', '  if right == -1:', '    return -1', '  if abs(left - right) > 1:', '    return -1', '  return 1 + max(left, right)', 'procedure isBalanced(root):', '  return depthOrFault(root) != -1'],
          added: [12]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const open = [];
        const tags = {};
        let asks = 0;
        let bad = null;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { tags, active: i >= 0 ? [`t${i}`] : [], done: Object.keys(tags).filter((j) => tags[j] >= 0).map((j) => `t${j}`), found: bad === null ? [] : [`t${bad}`] }), callStack: open.map((j) => `depthOrFault(${root[j]})`), ...o });
        push(-1, { say: has(root, 0) ? 'Work out the depths from below. The depth of a finished node is written under it.' : 'The tree is empty.', vars: {}, pseudoLine: [1, 2], cppLine: [12, 13] });
        const go = (i) => {
          if (!has(root, i)) return 0;
          open.push(i);
          const leaf = !has(root, 2 * i + 1) && !has(root, 2 * i + 2);
          const leave = (v) => {
            tags[i] = v;
            open.pop();
            return v;
          };
          if (!leaf) push(i, { say: `${root[i]} first asks its left side.`, vars: {}, pseudoLine: 3, cppLine: 15 });
          const left = go(2 * i + 1);
          if (left === -1) {
            push(i, { say: `The left side of ${root[i]} reports a fault. Pass it on.`, vars: { left }, pseudoLine: [4, 5], cppLine: [16, 17] });
            return leave(-1);
          }
          const right = go(2 * i + 2);
          if (right === -1) {
            push(i, { say: `The right side of ${root[i]} reports a fault. Pass it on.`, vars: { left, right }, pseudoLine: [7, 8], cppLine: [20, 21] });
            return leave(-1);
          }
          const ok = Math.abs(left - right) <= 1;
          if (!leaf && asks < 3) {
            asks++;
            push(i, {
              say: `${root[i]} now knows both sides: depth ${left} on the left and ${right} on the right.`, vars: { left, right }, pseudoLine: [9, 10], cppLine: [23, 24],
              ask: ask(`The sides of ${root[i]} have the depths ${left} and ${right}. What does ${root[i]} return?`,
                [`${ok ? 1 + Math.max(left, right) : -1}`, ok ? 'One more than the deeper side.' : `The difference is ${Math.abs(left - right)}, so this is a fault.`, true],
                [ok ? '-1' : `${1 + Math.max(left, right)}`, ok ? `The difference is only ${Math.abs(left - right)}.` : 'That would be its depth, but the rule is broken here.'], [`${left + right}`, 'The depths are not added.'], [`${left + right + 1}`, 'The depths are not added.'], [`${left + right + 2}`, 'The depths are not added.'])
            });
          }
          if (!ok) {
            bad = i;
            push(i, { say: `The difference is ${Math.abs(left - right)}. Report a fault.`, vars: { left, right }, pseudoLine: [9, 10], cppLine: [23, 24] });
            return leave(-1);
          }
          const d = leave(1 + Math.max(left, right));
          push(i, { say: leaf ? `${root[i]} is a leaf. Its depth is 1.` : `${root[i]} is fine and returns the depth ${d}.`, vars: { left, right }, pseudoLine: 11, cppLine: 26 });
          return d;
        };
        const d = go(0);
        if (!asks) push(-1, { say: 'All depths are known.', vars: { depth: d }, pseudoLine: 11, cppLine: 26, ask: ask('Which return value means "there is a fault"?', ['-1', 'It can never be a depth.', true], ['0', 'That is the depth of an empty side.'], ['1', 'That is the depth of a leaf.']) });
        push(-1, { say: d === -1 ? 'A fault has reached the top. The tree is not balanced.' : `The depth of the tree is ${d}, and no fault was reported. It is balanced.`, vars: { depth: d }, pseudoLine: 13, cppLine: 30, result: d !== -1 });
        return steps;
      }
    }
  ],
  slips: [
    'Checking only the root.',
    'Counting nodes instead of comparing depths.',
    'Going on with a reported $-1$ as if it were a depth.'
  ],
  quiz: [
    {
      q: 'A tree has a root with one child, and that child has one child. Is it balanced?',
      choices: [
        { text: 'It is not', why: 'At the root the depths are 2 and 0.', right: true },
        { text: 'It is', why: 'Each node has at most one child, but the depths at the root differ by 2.' },
        { text: 'Only if the values are sorted', why: 'Values play no part.' }
      ]
    },
    {
      q: 'A node has the depths $2$ and $3$ below it. Is this node fine?',
      choices: [
        { text: 'It is', why: 'The difference is 1.', right: true },
        { text: 'It is not, they must be equal', why: 'A difference of 1 is allowed.' },
        { text: 'Only if it is the root', why: 'The same rule holds everywhere.' }
      ]
    },
    {
      q: 'What does the one-walk method save?',
      choices: [
        { text: 'It measures each node once', why: 'The first method measures lower nodes again for every node above them.', right: true },
        { text: 'It looks only at the root', why: 'It still visits the nodes below.' },
        { text: 'It needs no calls', why: 'It is recursive like the first one.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'In one walk each of the $n$ nodes is visited at most once.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each of the $h$ levels.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-for-balanced-binary-tree',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/check-if-a-binary-tree-is-height-balanced'
  }
};
