// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const span = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => from + k);

const plan = [
  'procedure buildTree(preorder, inorder):',
  '  at = map from each value to its place in inorder',
  '  next = 0',
  '  return build(0, n - 1)',
  '',
  'procedure build(from, to):   // this part of inorder',
  '  if from > to: return null',
  '  node = new node with value preorder[next], next = next + 1',
  '  mid = at[node.val]',
  '  node.left = build(from, mid - 1)',
  '  node.right = build(mid + 1, to)',
  '  return node'
];

export default {
  slug: 'construct-a-bt-from-preorder-and-inorder',
  topic: 'binary-trees',
  title: 'Construct a BT from Preorder and Inorder',
  summary: 'Two lists come from the same binary tree with different values: `preorder` (node, left side, right side) and `inorder` (left side, node, right side). Build the tree. The result is shown row by row, with `null` for places without a node.',
  defaultInput: { preorder: [3, 9, 20, 15, 7], inorder: [9, 3, 15, 20, 7] },
  extraInputs: [{ preorder: [1], inorder: [1] }, { preorder: [1, 2], inorder: [2, 1] }, { preorder: [1, 2], inorder: [1, 2] }, { preorder: [4, 2, 1, 3, 6, 5, 7], inorder: [1, 2, 3, 4, 5, 6, 7] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 9; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? pool.pop() : null);
    const there = (i) => i < root.length && root[i] !== null;
    const pre = (i) => (there(i) ? [root[i], ...pre(2 * i + 1), ...pre(2 * i + 2)] : []);
    const mid = (i) => (there(i) ? [...mid(2 * i + 1), root[i], ...mid(2 * i + 2)] : []);
    return { preorder: pre(0), inorder: mid(0) };
  },
  expected({ preorder, inorder }) {
    const out = [];
    const put = (pre, ino, i) => {
      if (!pre.length) return;
      const k = ino.indexOf(pre[0]);
      out[i] = pre[0];
      put(pre.slice(1, k + 1), ino.slice(0, k), 2 * i + 1);
      put(pre.slice(k + 1), ino.slice(k + 1), 2 * i + 2);
    };
    put(preorder, inorder, 0);
    return Array.from(out, (x) => x ?? null);
  },
  cppTest: [
    '#include <cstdlib>',
    'int number = 0;',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(0); x->left = grow(depth - 1); x->val = (++number * 7) % 1009; x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, vector<int>& p, vector<int>& i) { if (!x) return; p.push_back(x->val); walk(x->left, p, i); i.push_back(x->val); walk(x->right, p, i); }',
    'bool same(TreeNode* a, TreeNode* b) { if (!a || !b) return a == b; return a->val == b->val && same(a->left, b->left) && same(a->right, b->right); }',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    number = 0;',
    '    TreeNode* root = grow(7);',
    '    vector<int> p, i;',
    '    walk(root, p, i);',
    '    if (!same(buildTree(p, i), root)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two lists look like a jumble of numbers. Together they hold the whole tree.',
    uses: [
      { title: 'Storing a tree', detail: 'Two plain lists are enough to save a tree with different values and to load it again.' },
      { title: 'Division of labour', detail: 'One list says who comes next, the other says where the borders are. Combining two views is a good habit.' }
    ]
  },
  story: {
    title: 'One calls, the other divides',
    text: 'The preorder list is a queue of bosses: the first one is the boss of the whole tree. The inorder list is a row of people. When a boss is called, find this person in the row. All who stand on the left of the boss form the left team, all on the right form the right team. The next one in the queue is the boss of the left team, for preorder names the whole left side first. When a team is empty, nobody is called.'
  },
  guessFirst: {
    question: 'Preorder is $5, 2, 8$ and inorder is $2, 5, 8$. Who is the root?',
    choices: ['$5$', '$2$', '$8$'],
    correctIndex: 0,
    explanation: 'Preorder names the root first.'
  },
  onlyOneNote: 'You can also cut both lists into new smaller lists in each call. It is the same idea, but the copying makes it slower.',
  approaches: [
    {
      id: 'next-boss',
      name: 'Take the next root, split the inorder part',
      wasteful: null,
      idea: 'Take the values of preorder one after another. Each becomes the root of the current part of inorder and splits it into a left and a right part. Build the left one first.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <unordered_map>',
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
        'TreeNode* build(vector<int>& preorder, unordered_map<int, int>& at, int& next, int from, int to) {',
        '    if (from > to) {',
        '        return nullptr;',
        '    }',
        '    TreeNode* node = new TreeNode(preorder[next]);',
        '    next++;',
        '    int mid = at[node->val];',
        '    node->left = build(preorder, at, next, from, mid - 1);',
        '    node->right = build(preorder, at, next, mid + 1, to);',
        '    return node;',
        '}',
        '',
        'TreeNode* buildTree(vector<int> preorder, vector<int> inorder) {',
        '    unordered_map<int, int> at;',
        '    for (int i = 0; i < (int)inorder.size(); i++) {',
        '        at[inorder[i]] = i;',
        '    }',
        '    int next = 0;',
        '    return build(preorder, at, next, 0, (int)inorder.size() - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does each list tell you?',
          answer: 'Preorder tells the root, inorder tells the two sides.',
          choices: [
            { text: 'Preorder: the root. Inorder: the sides', why: 'Together they fix the tree.', right: true },
            { text: 'Preorder: the sides. Inorder: the root', why: 'It is the other way round.' },
            { text: 'Both tell the same', why: 'Then one would be enough.' }
          ],
          code: ['first of preorder = root; its place in inorder splits left and right'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same work for each smaller part of the inorder list.',
          choices: [
            { text: 'Build a part: root, left part, right part', why: 'Each part is a tree of its own.', right: true },
            { text: 'Add one node to a leaf', why: 'You would not know to which one.' },
            { text: 'Swap values until both lists fit', why: 'You can build it directly.' }
          ],
          code: ['build(part of inorder):', '  node = its root', '  node.left = build(left part)', '  node.right = build(right part)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The part goes from `from` to `to`, and the root stands at `mid`. What is the left part?',
          answer: 'From `from` to `mid - 1`.',
          choices: [
            { text: '`from` to `mid - 1`', why: 'The root itself is left out.', right: true },
            { text: '`from` to `mid`', why: 'Then the root would be used twice.' },
            { text: '`0` to `mid - 1`', why: 'Places before `from` belong to other parts.' }
          ],
          code: ['procedure build(from, to):', '  node = the next root from preorder', '  mid = place of node in inorder', plan[9], plan[10], plan[11]],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do all calls share?',
          answer: '`next`, the place of the next root in preorder.',
          choices: [
            { text: 'One counter `next`', why: 'Each call takes one value and moves it on.', right: true },
            { text: 'One counter for each call', why: 'Then roots would be used twice.' },
            { text: 'Nothing', why: 'You would not know which root is next.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [1, 2, 3, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is the left side built before the right one?',
          answer: 'Because preorder names the left side first.',
          choices: [
            { text: 'Preorder goes on with the left side', why: 'So `next` points to the root of the left part.', right: true },
            { text: 'It makes no difference', why: 'The right side would take roots that belong to the left.' },
            { text: 'The left side is smaller', why: 'It can be larger.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if a part is empty?',
          answer: 'Return `null`, and take nothing from preorder.',
          choices: [
            { text: 'Return `null`', why: 'There is no node on this side.', right: true },
            { text: 'Take the next root anyway', why: 'It belongs to another part.' },
            { text: 'Stop everything', why: 'Other parts still wait.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ preorder, inorder }) {
        const steps = [];
        const n = preorder.length;
        const made = new Map(); // place in the tree -> value
        const stack = [];
        let [next, asks] = [0, 0];
        const push = (i, from, to, o, vars = {}) => steps.push({ items: [], ...(made.size ? { graph: { layout: 'tree', directed: false, nodes: [...made].map(([k, val]) => ({ id: `t${k}`, val })), edges: [...made.keys()].filter((k) => k).map((k) => ({ from: `t${(k - 1) >> 1}`, to: `t${k}`, side: k % 2 ? 'L' : 'R' })), active: made.has(i) ? [`t${i}`] : [] } } : {}), trays: [tray('preorder', preorder, next < n ? [next] : []), tray('inorder (this part)', inorder, span(from, to))], callStack: [...stack], vars: { next, ...vars }, ...o });
        push(-1, 0, n - 1, { say: 'Note the place of each value in inorder. The first root is the first value of preorder.', pseudoLine: [1, 2, 3], cppLine: [23, 24, 25, 26, 28, 29] });
        const build = (from, to, i, side) => {
          stack.push(`build(${from}, ${to})`);
          if (from > to) {
            push(i, from, to, { say: `The ${side} part is empty. There is no node.`, pseudoLine: 6, cppLine: [12, 13] });
            stack.pop();
            return;
          }
          if (asks < 2) {
            asks++;
            const right = preorder[next];
            const others = preorder.filter((x) => x !== right);
            const [w1, w2] = [others[others.length - 1], others[0]];
            push(i, from, to, { say: `Build the part ${inorder.slice(from, to + 1).join(', ')}.`, pseudoLine: 5, cppLine: 11, ask: ask('Which value is the root of this part?', [`${right}`, 'It is the next one in preorder.', true], [w1 === undefined ? 'None' : `${w1}`, w1 === undefined ? 'The part holds a value.' : 'It is not the next one in preorder.'], [w2 === undefined || w2 === w1 ? 'It cannot be known' : `${w2}`, w2 === undefined || w2 === w1 ? 'Preorder names it.' : 'It is not the next one in preorder.']) });
          }
          const val = preorder[next++];
          made.set(i, val);
          push(i, from, to, { say: `${val} is the next root. Make a node${i ? ` and hang it on the ${side}` : ''}.`, pseudoLine: 7, cppLine: [15, 16] });
          const mid = inorder.indexOf(val);
          const [l, r] = [inorder.slice(from, mid), inorder.slice(mid + 1, to + 1)];
          const o = { say: `${val} stands at place ${mid} of inorder.`, pseudoLine: 8, cppLine: 17 };
          if (asks < 3 && l.length + r.length > 0) {
            asks++;
            const show = (x) => (x.length ? x.join(', ') : 'nothing');
            const wrong = [...new Set([show(r), show([...l, ...r]), show([...l, val]), show([val, ...r])])].filter((x) => x !== show(l)).slice(0, 2);
            o.ask = ask(`Which values go to the left of ${val}?`, [show(l), 'These stand before it in this part.', true], ...wrong.map((x) => [x, x === show(r) ? (r.length ? 'These stand after it.' : 'Something stands before it.') : 'Only those before it, and not the root itself.']));
          }
          push(i, from, to, o, { mid });
          build(from, mid - 1, 2 * i + 1, 'left');
          build(mid + 1, to, 2 * i + 2, 'right');
          stack.pop();
        };
        build(0, n - 1, 0, '');
        const result = Array.from({ length: Math.max(...made.keys()) + 1 }, (_, i) => made.get(i) ?? null);
        push(-1, 0, -1, { say: 'All values are used. The tree is complete.', pseudoLine: 11, cppLine: 20, result });
        return steps;
      }
    }
  ],
  slips: [
    'Building the right side first. Then it takes the roots of the left side.',
    'Searching the root in inorder with a loop each time. That can take $O(n^2)$.',
    'Passing `next` by value in C++. Then the calls do not share it.'
  ],
  quiz: [
    {
      q: 'Preorder and inorder are the same list. What does the tree look like?',
      choices: [
        { text: 'Each node has only a right child', why: 'Nothing ever stands before the root.', right: true },
        { text: 'Each node has only a left child', why: 'Then inorder would be reversed.' },
        { text: 'It has one node', why: 'It can have any number.' }
      ]
    },
    {
      q: 'What goes wrong if two values are equal?',
      choices: [
        { text: 'The place of the root in inorder is no longer clear', why: 'Several trees may fit.', right: true },
        { text: 'Preorder is no longer clear', why: 'It is still a plain list.' },
        { text: 'Nothing', why: 'The map can keep only one place for each value.' }
      ]
    },
    {
      q: 'How many calls of `build` are made for $n$ nodes?',
      choices: [
        { text: '$2n + 1$', why: 'One for each node, and one for each of the $n + 1$ empty places.', right: true },
        { text: '$n$', why: 'Empty parts are called too.' },
        { text: '$n^2$', why: 'Each node is built once.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One call per node, and the map finds each place at once.',
    space: '$O(n)$',
    spaceExplain: 'The map, the tree and the open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/construct-a-bt-from-preorder-and-inorder',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/construct-a-binary-tree-from-preorder-and-inorder'
  }
};
