// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure repair(root):',
  '  prev = null, first = null, second = null',
  '  walk(root)',
  '  swap the values of first and second',
  '',
  'procedure walk(node):',
  '  if node is null: return',
  '  walk(node.left)',
  '  if prev is not null and prev.val > node.val:',
  '    if first is null: first = prev',
  '    second = node',
  '  prev = node',
  '  walk(node.right)'
];

export default {
  slug: 'correct-bst-with-two-nodes-swapped',
  topic: 'bst',
  title: 'Correct BST with two nodes swapped',
  summary: 'In a binary search tree the values of exactly two nodes have been swapped by mistake. Put them right without changing the shape of the tree. The result is shown row by row.',
  defaultInput: { root: [8, 12, 4, 2, 6, 10, 14] },
  extraInputs: [{ root: [3, 1, 4, null, null, 2] }, { root: [1, 2] }, { root: [2, 3, 1] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 8)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const [x, y] = root.map((_, i) => i).filter((i) => has(root, i)).sort(() => Math.random() - 0.5);
    [root[x], root[y]] = [root[y], root[x]];
    return { root: Array.from(root, (v) => v ?? null) };
  },
  expected({ root }) {
    const walk = (i) => (has(root, i) ? [...walk(2 * i + 1), i, ...walk(2 * i + 2)] : []);
    const all = root.filter((v) => v !== null).sort((x, y) => x - y);
    const out = [...root];
    walk(0).forEach((i, k) => { out[i] = all[k]; });
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'void all(TreeNode* x, std::vector<TreeNode*>& w) { if (!x) return; all(x->left, w); w.push_back(x); all(x->right, w); }',
    'int number = 0;',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(0); x->left = grow(depth - 1); x->val = ++number; x->right = grow(depth - 1); return x; }',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    number = 0;',
    '    TreeNode* root = grow(5);',
    '    std::vector<TreeNode*> w;',
    '    all(root, w);',
    '    if (w.size() < 2) continue;',
    '    int a = rand() % (int)w.size(), b = rand() % (int)w.size();',
    '    if (a == b) continue;',
    '    int keep = w[a]->val; w[a]->val = w[b]->val; w[b]->val = keep;',
    '    repair(root);',
    '    for (size_t i = 0; i < w.size(); ++i) if (w[i]->val != (int)i + 1) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two values are in the wrong place, and nobody tells you which. The order gives them away.',
    uses: [
      { title: 'Finding a fault in sorted data', detail: 'Wherever a sorted row goes down for once, something is wrong right there.' },
      { title: 'Mending instead of rebuilding', detail: 'Two values are moved, and all other nodes stay as they are.' }
    ]
  },
  story: {
    title: 'Two children who swapped places',
    text: 'A class stands in a row by height, and two children have secretly swapped places. Walk along the row and compare each child with the one before. Normally everyone is taller. Where it goes down for the first time, the taller one of the two is too far to the left. Where it goes down for the last time, the smaller one is too far to the right. If the two stood side by side, it goes down only once, and that place shows you both of them.'
  },
  guessFirst: {
    question: 'In $2, 12, 6, 8, 10, 4, 14$ two values are swapped. Which ones?',
    choices: ['$12$ and $4$', '$12$ and $6$', '$10$ and $4$'],
    correctIndex: 0,
    explanation: 'It goes down from $12$ to $6$ and from $10$ to $4$. Take the larger one of the first pair and the smaller one of the last pair.'
  },
  onlyOneNote: 'You can also write all values into a list, sort it, and put them back in inorder. That is easy, but needs $O(n)$ extra space and $O(n \\log n)$ time.',
  approaches: [
    {
      id: 'find-the-drops',
      name: 'Find where the order goes down',
      wasteful: null,
      idea: 'Walk in inorder and compare each node with the one before. The first drop gives the first wrong node (the larger one), the last drop gives the second (the smaller one). Swap their values.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        'using namespace std;',
        '',
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'void walk(TreeNode* node, TreeNode*& prev, TreeNode*& first, TreeNode*& second) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    walk(node->left, prev, first, second);',
        '    if (prev != nullptr && prev->val > node->val) {',
        '        if (first == nullptr) {',
        '            first = prev;',
        '        }',
        '        second = node;',
        '    }',
        '    prev = node;',
        '    walk(node->right, prev, first, second);',
        '}',
        '',
        'void repair(TreeNode* root) {',
        '    TreeNode* prev = nullptr;',
        '    TreeNode* first = nullptr;',
        '    TreeNode* second = nullptr;',
        '    walk(root, prev, first, second);',
        '    swap(first->val, second->val);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does the mistake show itself?',
          answer: 'The inorder list goes down somewhere.',
          choices: [
            { text: 'Inorder goes down at one or two places', why: 'Without the mistake it would only rise.', right: true },
            { text: 'A left child is larger than its parent', why: 'The two nodes can be far apart, and all children may still look right.' },
            { text: 'Two values are equal', why: 'They are only swapped, not copied.' }
          ],
          code: ['walk in inorder, find where it goes down, swap the two back'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compare each node with the one before it in inorder.',
          choices: [
            { text: 'Compare with the one before', why: 'So every drop is found.', right: true },
            { text: 'Compare with the parent', why: 'In the order, the parent may be far away.' },
            { text: 'Compare with all others', why: 'Neighbours are enough.' }
          ],
          code: ['for each node in inorder:', '  if the one before is larger: here is a drop', 'swap the two wrong values'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'At the first drop, which of the two is surely wrong?',
          answer: 'The larger one, which stands before.',
          choices: [
            { text: 'The one before', why: 'A large value has come too far to the front.', right: true },
            { text: 'The current one', why: 'It is wrong only if there is no second drop.' },
            { text: 'Neither', why: 'A drop always shows a wrong one.' }
          ],
          code: ['for each node in inorder:', '  if the one before is larger:', '    at the first drop: first = the one before', '    at every drop: second = this node', 'swap the values of first and second'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: '`prev`, `first` and `second`.',
          choices: [
            { text: 'The node before, and the two wrong ones', why: 'The whole list is not needed.', right: true },
            { text: 'All values in a list', why: 'That works, but needs more space.' },
            { text: 'The number of drops', why: '`first` tells you whether there has been one.' }
          ],
          code: [...plan.slice(0, 6), plan[7], '  if prev.val > node.val: note first and second', plan[11], plan[12]],
          added: [0, 1, 2, 3, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is `second` set at every drop, but `first` only once?',
          answer: 'With two drops, the second wrong node is at the last one.',
          choices: [
            { text: 'The last drop shows the smaller wrong value', why: 'If there is only one drop, it shows both.', right: true },
            { text: '`first` must not be larger than `second`', why: '`first` holds the larger value.' },
            { text: 'It makes no difference', why: 'With two drops you would swap the wrong nodes.' }
          ],
          code: [...plan.slice(0, 6), plan[7], ...plan.slice(8)],
          added: [7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about the very first node in inorder?',
          answer: 'There is no node before it, so nothing is compared.',
          choices: [
            { text: '`prev` is `null`, skip the comparison', why: 'Otherwise a value of nothing would be read.', right: true },
            { text: 'Compare it with the root', why: 'Only neighbours in inorder are compared.' },
            { text: 'It is always right', why: 'It can be one of the two; then a drop shows it later.' }
          ],
          code: plan,
          added: [6, 8]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const a = [...root];
        const seen = [];
        const stack = [];
        let [prev, first, second] = [null, null, null];
        let asks = 0;
        const marks = () => Object.fromEntries(Object.entries({ first, second }).filter(([, v]) => v !== null).map(([k, v]) => [k, `t${v}`]));
        const push = (on, o) => steps.push({ items: [], graph: draw(a, { active: on.map((i) => `t${i}`), done: seen.map((i) => `t${i}`), pointers: marks() }), trays: [tray('inorder so far', seen.map((i) => a[i]))], callStack: [...stack], vars: { prev: prev === null ? 'null' : a[prev], first: first === null ? 'null' : a[first], second: second === null ? 'null' : a[second] }, ...o });
        push([], { say: 'Walk in inorder. The values should rise.', pseudoLine: [1, 2], cppLine: [26, 27, 28, 29] });
        const walk = (i) => {
          if (!has(a, i)) return;
          stack.push(`walk(${a[i]})`);
          walk(2 * i + 1);
          const drop = prev !== null && a[prev] > a[i];
          if (drop) {
            const o = { say: `${a[prev]} comes before ${a[i]}. The order goes down here.`, pseudoLine: 8, cppLine: 15 };
            if (asks < 2) {
              asks++;
              o.ask = first === null ? ask('Which one is surely in the wrong place?', [`${a[prev]}`, 'It is too large for a place so early.', true], [`${a[i]}`, 'That is not sure yet. A later drop may show another one.'], ['Neither', 'Without a mistake the order never goes down.']) : ask(`This is the second drop. Which two are swapped?`, [`${a[first]} and ${a[i]}`, 'The larger one of the first drop, the smaller one of the last.', true], [`${a[first]} and ${a[second]}`, 'They were neighbours at the first drop, but there is a second one.'], [`${a[prev]} and ${a[i]}`, 'Then the first drop would stay.']);
            }
            push([prev, i], o);
            const fresh = first === null;
            if (fresh) first = prev;
            second = i;
            push([prev, i], { say: fresh ? `first is ${a[first]}. second is ${a[second]} for now.` : `second becomes ${a[second]}. first stays ${a[first]}.`, pseudoLine: [9, 10], cppLine: fresh ? [16, 17, 19] : [16, 19] });
          }
          seen.push(i);
          prev = i;
          push([i], { say: `${a[i]} is the node before for the next one.`, pseudoLine: 11, cppLine: 21 });
          walk(2 * i + 2);
          stack.pop();
        };
        walk(0);
        push([first, second], { say: `The walk is over. The two wrong ones are ${a[first]} and ${a[second]}.`, pseudoLine: 3, cppLine: 30 });
        [a[first], a[second]] = [a[second], a[first]];
        push([first, second], { say: 'Swap the two values. Now the order rises again.', pseudoLine: 3, cppLine: 30, result: [...a] });
        return steps;
      }
    }
  ],
  slips: [
    'Swapping the two values of the first drop at once. There may be a second drop.',
    'Swapping nodes instead of values. That needs many pointers and changes nothing more.',
    'Passing `prev` by value in C++. Then the calls do not share it.'
  ],
  quiz: [
    {
      q: 'When is there only one drop?',
      choices: [
        { text: 'When the two are neighbours in inorder', why: 'Then the only wrong pair is the two themselves.', right: true },
        { text: 'When one of them is the root', why: 'The place in the tree does not decide it.' },
        { text: 'When both are leaves', why: 'Leaves can be far apart in the order.' }
      ]
    },
    {
      q: 'Can there be three drops?',
      choices: [
        { text: 'There cannot', why: 'Each of the two wrong values causes at most one.', right: true },
        { text: 'There can in large trees', why: 'All other values are still in order.' },
        { text: 'There can if both are at the ends', why: 'At the ends each still causes one drop.' }
      ]
    },
    {
      q: 'How could you do it with $O(1)$ extra space?',
      choices: [
        { text: 'With the Morris walk in place of recursion', why: 'It gives the same order without a stack.', right: true },
        { text: 'With a list of values', why: 'That needs $O(n)$.' },
        { text: 'It is not possible', why: 'Only `prev`, `first` and `second` are needed besides the walk.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk through the tree.',
    space: '$O(h)$',
    spaceExplain: 'One open call for each level. $h$ is the height.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/correct-bst-with-two-nodes-swapped',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/recover-binary-search-tree'
  }
};
