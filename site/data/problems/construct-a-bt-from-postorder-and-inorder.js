// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const span = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => from + k);

const plan = [
  'procedure buildTree(postorder, inorder):',
  '  at = map from each value to its place in inorder',
  '  next = n - 1',
  '  return build(0, n - 1)',
  '',
  'procedure build(from, to):   // this part of inorder',
  '  if from > to: return null',
  '  node = new node with value postorder[next], next = next - 1',
  '  mid = at[node.val]',
  '  node.right = build(mid + 1, to)',
  '  node.left = build(from, mid - 1)',
  '  return node'
];

export default {
  slug: 'construct-a-bt-from-postorder-and-inorder',
  topic: 'binary-trees',
  title: 'Construct a BT from Postorder and Inorder',
  summary: 'Two lists come from the same binary tree with different values: `postorder` (left side, right side, node) and `inorder` (left side, node, right side). Build the tree. The result is shown row by row, with `null` for places without a node.',
  defaultInput: { postorder: [9, 15, 7, 20, 3], inorder: [9, 3, 15, 20, 7] },
  extraInputs: [{ postorder: [1], inorder: [1] }, { postorder: [2, 1], inorder: [2, 1] }, { postorder: [2, 1], inorder: [1, 2] }, { postorder: [1, 3, 2, 5, 7, 6, 4], inorder: [1, 2, 3, 4, 5, 6, 7] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 9; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? pool.pop() : null);
    const there = (i) => i < root.length && root[i] !== null;
    const post = (i) => (there(i) ? [...post(2 * i + 1), ...post(2 * i + 2), root[i]] : []);
    const mid = (i) => (there(i) ? [...mid(2 * i + 1), root[i], ...mid(2 * i + 2)] : []);
    return { postorder: post(0), inorder: mid(0) };
  },
  expected({ postorder, inorder }) {
    const out = [];
    const put = (post, ino, i) => {
      if (!post.length) return;
      const k = ino.indexOf(post.at(-1));
      out[i] = post.at(-1);
      put(post.slice(0, k), ino.slice(0, k), 2 * i + 1);
      put(post.slice(k, -1), ino.slice(k + 1), 2 * i + 2);
    };
    put(postorder, inorder, 0);
    return Array.from(out, (x) => x ?? null);
  },
  cppTest: [
    '#include <cstdlib>',
    'int number = 0;',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(0); x->left = grow(depth - 1); x->val = (++number * 7) % 1009; x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, vector<int>& p, vector<int>& i) { if (!x) return; walk(x->left, p, i); i.push_back(x->val); walk(x->right, p, i); p.push_back(x->val); }',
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
    hook: 'The same task as with preorder, but the root now stands at the end. What else has to turn around?',
    uses: [
      { title: 'Reading backwards', detail: 'Many tasks that look hard from the front are easy from the back.' },
      { title: 'Carrying an idea over', detail: 'If you know why a program works, you can turn it around instead of learning a second one.' }
    ]
  },
  story: {
    title: 'The queue from its end',
    text: 'In the postorder list the boss of the whole tree stands last. Read the list from its end: boss, then the whole right side, then the whole left side. So it is a queue of bosses again, only with right before left. When a boss is called, find this person in the inorder row and split the row. The next one in the queue is the boss of the right team. If you built the left team first, it would get the wrong boss.'
  },
  guessFirst: {
    question: 'Postorder is $2, 8, 5$. You read it from the end. Who comes right after the root $5$?',
    choices: ['$8$, from the right side', '$2$, from the left side', 'It cannot be known'],
    correctIndex: 0,
    explanation: 'Just before the root stands the root of the right side, if there is one.'
  },
  onlyOneNote: 'It is the way with preorder, turned around. You can also cut both lists into smaller ones in each call, but the copying costs time.',
  approaches: [
    {
      id: 'last-boss',
      name: 'Take roots from the end, right side first',
      wasteful: null,
      idea: 'Take the values of postorder from the end. Each becomes the root of the current part of inorder and splits it. Build the right part first, then the left one.',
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
        'TreeNode* build(vector<int>& postorder, unordered_map<int, int>& at, int& next, int from, int to) {',
        '    if (from > to) {',
        '        return nullptr;',
        '    }',
        '    TreeNode* node = new TreeNode(postorder[next]);',
        '    next--;',
        '    int mid = at[node->val];',
        '    node->right = build(postorder, at, next, mid + 1, to);',
        '    node->left = build(postorder, at, next, from, mid - 1);',
        '    return node;',
        '}',
        '',
        'TreeNode* buildTree(vector<int> postorder, vector<int> inorder) {',
        '    unordered_map<int, int> at;',
        '    for (int i = 0; i < (int)inorder.size(); i++) {',
        '        at[inorder[i]] = i;',
        '    }',
        '    int next = (int)postorder.size() - 1;',
        '    return build(postorder, at, next, 0, (int)inorder.size() - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where does the root stand in postorder?',
          answer: 'At the end.',
          choices: [
            { text: 'At the end', why: 'Left side, right side, node.', right: true },
            { text: 'At the start', why: 'That is preorder.' },
            { text: 'In the middle', why: 'That is inorder, if both sides are equally large.' }
          ],
          code: ['last of postorder = root; its place in inorder splits left and right'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same work for each smaller part of the inorder list.',
          choices: [
            { text: 'Build a part: root, right part, left part', why: 'Each part is a tree of its own.', right: true },
            { text: 'Read both lists from the start', why: 'The roots stand at the end of postorder.' },
            { text: 'Add leaves one by one', why: 'You would not know where they belong.' }
          ],
          code: ['build(part of inorder):', '  node = its root', '  node.right = build(right part)', '  node.left = build(left part)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The part goes from `from` to `to`, and the root stands at `mid`. What is the right part?',
          answer: 'From `mid + 1` to `to`.',
          choices: [
            { text: '`mid + 1` to `to`', why: 'All behind the root, within this part.', right: true },
            { text: '`mid` to `to`', why: 'The root would be used again.' },
            { text: '`mid + 1` to `n - 1`', why: 'Places behind `to` belong to other parts.' }
          ],
          code: ['procedure build(from, to):', '  node = the next root from postorder', '  mid = place of node in inorder', plan[9], plan[10], plan[11]],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where does `next` start, and how does it move?',
          answer: 'It starts at the last place and goes down.',
          choices: [
            { text: 'At $n - 1$, one down each time', why: 'So you read postorder from its end.', right: true },
            { text: 'At $0$, one up each time', why: 'The first value is a leaf, not the root.' },
            { text: 'At $n$, one down each time', why: 'There is no value at place $n$.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [1, 2, 3, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is the right side built first here?',
          answer: 'Read from the end, postorder names the right side first.',
          choices: [
            { text: 'The value before the root belongs to the right side', why: 'If there is a right side at all.', right: true },
            { text: 'It makes no difference', why: 'The left side would take roots that belong to the right.' },
            { text: 'The right side is larger', why: 'It can be smaller.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if there is no right side?',
          answer: 'The part is empty, `null` is returned, and `next` stays where it is.',
          choices: [
            { text: 'Return `null` and leave `next` alone', why: 'So the next value goes to the left side, as it should.', right: true },
            { text: 'Move `next` anyway', why: 'One root would be lost.' },
            { text: 'Build the left side in its place', why: 'Then nodes would change sides.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ postorder, inorder }) {
        const steps = [];
        const n = postorder.length;
        const made = new Map(); // place in the tree -> value
        const stack = [];
        let [next, asks] = [n - 1, 0];
        const push = (i, from, to, o, vars = {}) => steps.push({ items: [], ...(made.size ? { graph: { layout: 'tree', directed: false, nodes: [...made].map(([k, val]) => ({ id: `t${k}`, val })), edges: [...made.keys()].filter((k) => k).map((k) => ({ from: `t${(k - 1) >> 1}`, to: `t${k}`, side: k % 2 ? 'L' : 'R' })), active: made.has(i) ? [`t${i}`] : [] } } : {}), trays: [tray('postorder', postorder, next >= 0 ? [next] : []), tray('inorder (this part)', inorder, span(from, to))], callStack: [...stack], vars: { next, ...vars }, ...o });
        push(-1, 0, n - 1, { say: 'Note the place of each value in inorder. The first root is the last value of postorder.', pseudoLine: [1, 2, 3], cppLine: [23, 24, 25, 26, 28, 29] });
        const build = (from, to, i, side) => {
          stack.push(`build(${from}, ${to})`);
          if (from > to) {
            push(i, from, to, { say: `The ${side} part is empty. There is no node.`, pseudoLine: 6, cppLine: [12, 13] });
            stack.pop();
            return;
          }
          const val = postorder[next];
          if (asks < 1) {
            asks++;
            const others = postorder.filter((x) => x !== val);
            const [w1, w2] = [others[0], others[others.length - 1]];
            push(i, from, to, { say: `Build the part ${inorder.slice(from, to + 1).join(', ')}.`, pseudoLine: 5, cppLine: 11, ask: ask('Which value is the root?', [`${val}`, 'It stands last in postorder.', true], [w1 === undefined ? 'None' : `${w1}`, w1 === undefined ? 'The part holds a value.' : 'The first one of postorder is a leaf.'], [w2 === undefined || w2 === w1 ? 'It cannot be known' : `${w2}`, w2 === undefined || w2 === w1 ? 'Postorder names it.' : 'It stands before the last one.']) });
          }
          next--;
          made.set(i, val);
          push(i, from, to, { say: `${val} is the next root. Make a node${i ? ` and hang it on the ${side}` : ''}.`, pseudoLine: 7, cppLine: [15, 16] });
          const mid = inorder.indexOf(val);
          const [l, r] = [inorder.slice(from, mid), inorder.slice(mid + 1, to + 1)];
          const o = { say: `${val} stands at place ${mid} of inorder.`, pseudoLine: 8, cppLine: 17 };
          if (asks < 3 && l.length + r.length > 0) {
            asks++;
            o.ask = ask(`Before ${val}: ${l.length ? l.join(', ') : 'nothing'}. After ${val}: ${r.length ? r.join(', ') : 'nothing'}. To which side does the next root ${postorder[next]} belong?`, ['To the right side', r.length ? 'Read from the end, the right side comes first.' : 'There is nothing on the right.', r.length > 0], ['To the left side', r.length ? 'Read from the end, the right side comes first.' : 'The right side is empty, so the left one is next.', !r.length], ['To neither', `It is a part of the tree below ${val}.`]);
          }
          push(i, from, to, o, { mid });
          build(mid + 1, to, 2 * i + 2, 'right');
          build(from, mid - 1, 2 * i + 1, 'left');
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
    'Building the left side first, as with preorder.',
    'Starting `next` at the beginning of postorder.',
    'Searching the root in inorder with a loop each time. That can take $O(n^2)$.'
  ],
  quiz: [
    {
      q: 'What do you get when you read postorder from its end?',
      choices: [
        { text: 'Node, right side, left side', why: 'It is preorder with the sides swapped.', right: true },
        { text: 'Node, left side, right side', why: 'That is preorder itself.' },
        { text: 'Right side, node, left side', why: 'That is inorder from its end.' }
      ]
    },
    {
      q: 'Postorder and inorder are the same list. What does the tree look like?',
      choices: [
        { text: 'Each node has only a left child', why: 'Nothing ever stands after the root.', right: true },
        { text: 'Each node has only a right child', why: 'Then the two lists would be reversed to each other.' },
        { text: 'It is full', why: 'Then the root would stand in the middle of inorder.' }
      ]
    },
    {
      q: 'Is the first value of postorder always a leaf?',
      choices: [
        { text: 'It is', why: 'A node with children comes after them.', right: true },
        { text: 'It is not', why: 'Something would have to come before it.' },
        { text: 'Only in full trees', why: 'It holds for all trees.' }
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
    practice: 'https://takeuforward.org/practice/dsa/construct-a-bt-from-postorder-and-inorder',
    blog: null
  }
};
