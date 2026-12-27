// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
// Nodes move here, so the steps work with real nodes: { id, val, left, right }.
const grow = (a, i = 0) => (has(a, i) ? { id: `t${i}`, val: a[i], left: grow(a, 2 * i + 1), right: grow(a, 2 * i + 2) } : null);
const list = (x) => (x ? [x, ...list(x.left), ...list(x.right)] : []);
const rows = (root) => {
  const out = [];
  const put = (x, i) => {
    if (!x) return;
    out[i] = x.val;
    put(x.left, 2 * i + 1);
    put(x.right, 2 * i + 2);
  };
  put(root, 0);
  return Array.from(out, (v) => v ?? null);
};
const draw = (root, more = {}) => ({ layout: 'tree', directed: false, nodes: list(root).map(({ id, val }) => ({ id, val })), edges: list(root).flatMap((x) => [...(x.left ? [{ from: x.id, to: x.left.id, side: 'L' }] : []), ...(x.right ? [{ from: x.id, to: x.right.id, side: 'R' }] : [])]), ...more });

const plan = [
  'procedure delete(node, x):',
  '  if node is null: return null',
  '  if x < node.val: node.left = delete(node.left, x), return node',
  '  if x > node.val: node.right = delete(node.right, x), return node',
  '  if node.left is null: return node.right',
  '  if node.right is null: return node.left',
  '  next = node.right',
  '  while next.left is not null: next = next.left',
  '  node.val = next.val',
  '  node.right = delete(node.right, next.val)',
  '  return node'
];

export default {
  slug: 'delete-a-node-in-bst',
  topic: 'bst',
  title: 'Delete a node in BST',
  summary: 'Take the value `x` out of a binary search tree so that it stays a search tree. If its node has two children, the next larger value takes its place. If `x` is not in the tree, nothing changes. The result is shown row by row, with `null` for places without a node.',
  defaultInput: { root: [8, 3, 12, 1, 6, 10, 14], x: 8 },
  extraInputs: [{ root: [8, 3, 12, 1, 6, 10, 14], x: 3 }, { root: [8, 3, 12, null, 6], x: 3 }, { root: [5], x: 5 }, { root: [5, 2], x: 9 }, { root: [], x: 1 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 9)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const all = root.filter((v) => v);
    return { root: Array.from(root, (v) => v ?? null), x: Math.random() < 0.85 ? all[Math.floor(Math.random() * all.length)] : 1 + Math.floor(Math.random() * 30) };
  },
  expected({ root, x }) {
    // Build the answer from sorted pieces: [left part, value, right part].
    const cut = (t) => {
      if (!t || t.val === undefined) return null;
      if (t.val !== x) return { ...t, left: cut(t.left), right: cut(t.right) };
      if (!t.left) return t.right;
      if (!t.right) return t.left;
      const up = Math.min(...list(t.right).map((n) => n.val));
      const drop = (n) => (n.val === up ? n.right : { ...n, left: drop(n.left) });
      return { ...t, val: up, right: drop(t.right) };
    };
    return rows(cut(grow(root)));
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
    '    for (int k = rand() % 25; k > 0; --k) {',
    '      int v = rand() % 40;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    for (int k = 0; k < 30; ++k) {',
    '      int v = rand() % 40;',
    '      all.erase(v);',
    '      root = deleteNode(root, v);',
    '      std::vector<int> w;',
    '      walk(root, w);',
    '      if (w != std::vector<int>(all.begin(), all.end())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Taking out a leaf is easy. Taking out a node in the middle leaves a hole with two loose ends.',
    uses: [
      { title: 'Lists that change', detail: 'Whoever stores things in order must also be able to remove them, without sorting again.' },
      { title: 'Splitting into cases', detail: 'No child, one child, two children: once the cases are clear, each one is short.' }
    ]
  },
  story: {
    title: 'A boss leaves the company',
    text: 'If someone without a team leaves, nothing else changes. If someone with one team leaves, this team reports directly to the next boss above. If someone with two teams leaves, a new boss is needed who fits between both: larger than all on the left, smaller than all on the right. The smallest one of the right team is exactly that person. This one takes over the chair, and leaves an old chair that is easy to remove, for there is nobody on its left.'
  },
  guessFirst: {
    question: 'The root $8$ has a left side with $1, 3, 6$ and a right side with $10, 12, 14$. Which value can take the place of $8$?',
    choices: ['$10$', '$12$', '$1$'],
    correctIndex: 0,
    explanation: 'It is larger than all on the left and smaller than the others on the right.'
  },
  onlyOneNote: 'The largest value of the left side would do as well. You could also hang the whole left side below the smallest node of the right side; that needs no second delete, but makes the tree deeper.',
  approaches: [
    {
      id: 'three-cases',
      name: 'Find it, then three cases',
      wasteful: null,
      idea: 'Walk down to $x$. With at most one child, the child takes the place. With two children, copy the smallest value of the right side and delete that one instead.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'TreeNode* deleteNode(TreeNode* node, int x) {',
        '    if (node == nullptr) {',
        '        return nullptr;',
        '    }',
        '    if (x < node->val) {',
        '        node->left = deleteNode(node->left, x);',
        '        return node;',
        '    }',
        '    if (x > node->val) {',
        '        node->right = deleteNode(node->right, x);',
        '        return node;',
        '    }',
        '    if (node->left == nullptr) {',
        '        return node->right;',
        '    }',
        '    if (node->right == nullptr) {',
        '        return node->left;',
        '    }',
        '    TreeNode* next = node->right;',
        '    while (next->left != nullptr) {',
        '        next = next->left;',
        '    }',
        '    node->val = next->val;',
        '    node->right = deleteNode(node->right, next->val);',
        '    return node;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What has to stay true after the delete?',
          answer: 'Smaller values on the left, larger ones on the right, at every node.',
          choices: [
            { text: 'The order at every node', why: 'All other values stay in the tree.', right: true },
            { text: 'The height', why: 'It may get smaller.' },
            { text: 'The root', why: 'It may be the one that goes.' }
          ],
          code: ['find x, close the hole so that the order holds'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats until $x$ is found?',
          answer: 'One step down, as in a search.',
          choices: [
            { text: 'Go to the side where $x$ must be', why: 'Each call returns what now stands in this place.', right: true },
            { text: 'Look at both sides', why: 'The order tells you the side.' },
            { text: 'Move values up by one', why: 'Nothing moves before $x$ is found.' }
          ],
          code: ['delete(node, x):', '  x smaller: delete it in the left side', '  x larger: delete it in the right side', '  equal: close the hole'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The node has only a right child. What takes its place?',
          answer: 'That child, with everything below it.',
          choices: [
            { text: 'The right child', why: 'All below it is on the correct side of the parent already.', right: true },
            { text: 'The parent', why: 'It stays where it is.' },
            { text: 'Nothing', why: 'Then the whole side would be lost.' }
          ],
          code: [plan[0], plan[2], plan[3], plan[4], plan[5], '  two children: another value must take the place'],
          added: [3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `next`?',
          answer: 'The smallest node of the right side.',
          choices: [
            { text: 'The next larger value after $x$', why: 'Go right once, then left as long as you can.', right: true },
            { text: 'The right child', why: 'It may have smaller ones on its left.' },
            { text: 'The largest node of the right side', why: 'Then smaller ones would stand on its right.' }
          ],
          code: [plan[0], ...plan.slice(2, 8), '  put next.val into node, and take next out of the right side', plan[10]],
          added: [5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is deleting `next` easier than deleting $x$?',
          answer: 'It has no left child.',
          choices: [
            { text: 'It has at most one child', why: 'If it had a left one, that would be smaller.', right: true },
            { text: 'It is always a leaf', why: 'It may have a right child.' },
            { text: 'It is close to the root', why: 'It can be deep down.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if $x$ is not in the tree?',
          answer: 'The walk ends at `null`, and nothing changes.',
          choices: [
            { text: 'Return `null` there', why: 'It was empty before, and it stays empty.', right: true },
            { text: 'Delete the last node seen', why: 'It has another value.' },
            { text: 'Start again on the other side', why: '$x$ cannot be there.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root, x }) {
        const steps = [];
        const stack = [];
        let top = grow(root);
        let asks = 0;
        const push = (on, o, extra = {}) => steps.push({ items: [], ...(top ? { graph: draw(top, { active: on.filter(Boolean).map((k) => k.id), ...extra }) } : {}), callStack: [...stack], vars: { x }, ...o });
        if (!top) {
          push([], { say: 'The tree is empty.', pseudoLine: 1, cppLine: 8, ask: ask(`What is there after deleting ${x}?`, ['Still an empty tree', 'There was nothing to take out.', true], [`A tree with ${x}`, 'Deleting never adds a node.'], ['An error', 'The first line covers this case.']) });
          push([], { say: 'Nothing changes.', pseudoLine: 1, cppLine: [8, 9], result: [] });
          return steps;
        }
        // hang(new part) puts the result of the call into its place, so that the picture is right at once.
        const del = (node, v, hang) => {
          stack.push(`delete(${node ? node.val : 'null'}, ${v})`);
          if (!node) {
            push([], { say: `There is no node here. ${v} is not in the tree.`, pseudoLine: 1, cppLine: [8, 9] });
          } else if (v !== node.val) {
            const left = v < node.val;
            const o = { say: `${v} is ${left ? 'smaller' : 'larger'} than ${node.val}. Look on the ${left ? 'left' : 'right'}.`, pseudoLine: left ? 2 : 3, cppLine: left ? [11, 12] : [15, 16] };
            push([node], o);
            del(left ? node.left : node.right, v, (part) => { if (left) node.left = part; else node.right = part; });
          } else {
            const kids = [node.left, node.right].filter(Boolean);
            const o = { say: `${v} is found. It has ${['no children', 'one child', 'two children'][kids.length]}.`, pseudoLine: [4, ...(node.left ? [5] : [])], cppLine: [19, ...(node.left ? [22] : [])] };
            if (asks < 2) {
              asks++;
              if (!kids.length) o.ask = ask('What takes its place?', ['Nothing', 'There is nothing below it.', true], ['Its parent', 'The parent stays where it is.'], ['The smallest value of the tree', 'All others may stay where they are.']);
              else if (kids.length === 1) o.ask = ask('What takes its place?', [`${kids[0].val}, with all below it`, 'It stays on the correct side of everything above.', true], ['Nothing', `Then ${kids[0].val} would be lost.`], [`Only ${kids[0].val}, without the nodes below it`, 'They must stay in the tree.']);
              else {
                const all = list(node.right).map((k) => k.val);
                const up = Math.min(...all);
                const low = Math.min(...list(node.left).map((k) => k.val));
                o.ask = all.length > 1 ? ask('Which value can take its place?', [`${up}`, 'It is the smallest of the right side.', true], [`${Math.max(...all)}`, `Then ${up} would stand on its right, but it is smaller.`], [list(node.left).length > 1 ? `${low}` : 'None', list(node.left).length > 1 ? `Then ${Math.max(...list(node.left).map((k) => k.val))} would stand on its left, but it is larger.` : 'The next larger value always fits.']) : ask('Where do you find the next larger value?', [`On its right: ${up}`, 'All larger ones below it are there.', true], ['On its left', 'Only smaller ones are there.'], ['Above it', 'Those nodes keep their places.']);
              }
            }
            push([node], o);
            if (kids.length < 2) {
              const up = kids[0] ?? null;
              hang(up);
              push([up], { say: up ? `${up.val} moves up into its place.` : `The place of ${v} is empty now.`, pseudoLine: node.left ? 5 : 4, cppLine: node.left ? [22, 23] : [19, 20] });
            } else {
              let next = node.right;
              push([node], { say: `Go right once, to ${next.val}.`, pseudoLine: 6, cppLine: 25 }, { pointers: { next: next.id } });
              while (next.left) {
                next = next.left;
                push([node], { say: `Go left to ${next.val}.`, pseudoLine: 7, cppLine: [26, 27] }, { pointers: { next: next.id } });
              }
              node.val = next.val;
              push([node], { say: `${next.val} takes the place of ${v}. For a moment it is in the tree twice.`, pseudoLine: 8, cppLine: 29 }, { pointers: { next: next.id } });
              push([node], { say: `Now take the old ${next.val} out of the right side.`, pseudoLine: 9, cppLine: 30 }, { pointers: { next: next.id } });
              del(node.right, next.val, (part) => { node.right = part; });
            }
          }
          stack.pop();
        };
        del(top, x, (part) => { top = part; });
        push([], { say: top ? 'The order holds at every node again.' : 'The tree is empty now.', pseudoLine: 0, cppLine: 7, result: rows(top) });
        if (!steps.some((s) => s.ask)) {
          steps[0].ask = ask(`What do you do if ${x} is not in the tree?`, ['Change nothing', 'There is nothing to take out.', true], ['Take out the closest value', 'Only the value itself may go.'], ['Take out the root', 'It has another value.']);
        }
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to hang the result of the call back on: `node.left = delete(...)`.',
    'Taking the right child instead of the smallest node of the right side.',
    'Copying the value and forgetting to delete the old node.'
  ],
  quiz: [
    {
      q: 'Which other value could take the place of a node with two children?',
      choices: [
        { text: 'The largest one of the left side', why: 'It also fits between both sides.', right: true },
        { text: 'The smallest one of the left side', why: 'Larger ones would stay on its left.' },
        { text: 'The left child', why: 'Only if it has no right child.' }
      ]
    },
    {
      q: 'How deep does the second delete go again?',
      choices: [
        { text: 'It never goes into two children again', why: '`next` has no left child, so it ends in an easy case.', right: true },
        { text: 'It can repeat many times', why: 'One extra delete is always enough.' },
        { text: 'It starts at the root', why: 'It starts at the right child of the node.' }
      ]
    },
    {
      q: 'Why does each call return a node?',
      choices: [
        { text: 'The place may hold another node afterwards', why: 'The caller hangs the result on.', right: true },
        { text: 'To report whether $x$ was found', why: 'It returns the tree, not a yes or no.' },
        { text: 'To free memory', why: 'That would be a separate step.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'One way down to $x$ and further down to the next larger value. $h$ is the height.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/delete-a-node-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/delete-node-in-a-bst'
  }
};
