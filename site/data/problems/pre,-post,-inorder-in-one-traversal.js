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
const randomTree = (size, chance = 0.75) => {
  const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
  const root = [pool.pop()];
  for (let i = 1; i < size; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < chance ? pool.pop() : null);
  while (root[root.length - 1] === null) root.pop();
  return root;
};

const plan = [
  'procedure allThree(root):',
  '  pre = empty list, mid = empty list, post = empty list',
  '  if root is null: return pre, mid, post',
  '  stack = [(root, 1)]',
  '  while stack is not empty:',
  '    look at the top pair (node, visit), and raise its visit by 1',
  '    if visit == 1:',
  '      append node.val to pre, push (node.left, 1) if there is one',
  '    else if visit == 2:',
  '      append node.val to mid, push (node.right, 1) if there is one',
  '    else:',
  '      append node.val to post, remove the top pair',
  '  return pre, mid, post'
];

export default {
  slug: 'pre,-post,-inorder-in-one-traversal',
  topic: 'binary-trees',
  title: 'Pre, Post, Inorder in one traversal',
  summary: 'Return the preorder, the inorder and the postorder of a binary tree, all from a single walk and without recursion. The result lists them in this order.',
  defaultInput: { root: [1, 2, 3, 4, 5, null, 6] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, null, 2] }, { root: [3, 1] }],
  makeInput() {
    return { root: randomTree(7) };
  },
  expected({ root }) {
    const walk = (i, k) => {
      if (!has(root, i)) return [];
      const [l, r] = [walk(2 * i + 1, k), walk(2 * i + 2, k)];
      return k === 0 ? [root[i], ...l, ...r] : k === 1 ? [...l, root[i], ...r] : [...l, ...r, root[i]];
    };
    return [0, 1, 2].map((k) => walk(0, k));
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, vector<vector<int>>& w) { if (!x) return; w[0].push_back(x->val); walk(x->left, w); w[1].push_back(x->val); walk(x->right, w); w[2].push_back(x->val); }',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = grow(5);',
    '    vector<vector<int>> want(3);',
    '    walk(root, want);',
    '    if (allThree(root) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Three orders, but only one walk: you come to each node three times anyway.',
    uses: [
      { title: 'What recursion does for you', detail: 'A recursive walk remembers where to go on in each open call. Here you write this memory down yourself.' },
      { title: 'One walk, several results', detail: 'If two tasks walk the same way, they can share the walk.' }
    ]
  },
  story: {
    title: 'Three visits to each node',
    text: 'Walk around a tree with your left hand on it. You pass each node three times: when you arrive, when you come back from the left, and when you come back from the right. If you write a node down at the first visit, you get the preorder. At the second visit it is the inorder, at the third the postorder. So keep with each node on the stack the number of the next visit. That number says both where to write and where to go.'
  },
  guessFirst: {
    question: 'At which visit is a node written into the inorder?',
    choices: ['At the first', 'At the second', 'At the third'],
    correctIndex: 1,
    explanation: 'Its left side is complete by then, and its right side is still to come.'
  },
  onlyOneNote: 'Three separate recursive walks give the same lists. They pass each node three times as often.',
  approaches: [
    {
      id: 'count-visits',
      name: 'Count the visits on a stack',
      wasteful: null,
      idea: 'Keep pairs of a node and the number of its next visit on a stack. Visit 1 writes to preorder and goes left, visit 2 writes to inorder and goes right, visit 3 writes to postorder and leaves.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        '#include <utility>',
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
        'vector<vector<int>> allThree(TreeNode* root) {',
        '    vector<int> pre, mid, post;',
        '    if (root == nullptr) {',
        '        return {pre, mid, post};',
        '    }',
        '    stack<pair<TreeNode*, int>> open;',
        '    open.push({root, 1});',
        '    while (!open.empty()) {',
        '        TreeNode* node = open.top().first;',
        '        int visit = open.top().second;',
        '        open.top().second++;',
        '        if (visit == 1) {',
        '            pre.push_back(node->val);',
        '            if (node->left != nullptr) {',
        '                open.push({node->left, 1});',
        '            }',
        '        } else if (visit == 2) {',
        '            mid.push_back(node->val);',
        '            if (node->right != nullptr) {',
        '                open.push({node->right, 1});',
        '            }',
        '        } else {',
        '            post.push_back(node->val);',
        '            open.pop();',
        '        }',
        '    }',
        '    return {pre, mid, post};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the difference between the three orders?',
          answer: 'Only when a node is written down: before, between or after its two sides.',
          choices: [
            { text: 'The moment of writing', why: 'The walk itself is the same.', right: true },
            { text: 'The way through the tree', why: 'All three go left before right.' },
            { text: 'The nodes that are visited', why: 'All of them visit every node.' }
          ],
          code: ['walk once; write each node at its first, second and third visit'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the top of the stack and do its next visit.',
          choices: [
            { text: 'One visit per round', why: 'With $n$ nodes there are $3n$ rounds.', right: true },
            { text: 'One node per round', why: 'Each node needs three visits.' },
            { text: 'One level per round', why: 'That is another kind of walk.' }
          ],
          code: ['while the stack is not empty:', '  do the next visit of the node on top'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens at the second visit?',
          answer: 'Write the node into the inorder and go to the right.',
          choices: [
            { text: 'Write to inorder, push the right child', why: 'The left side is done.', right: true },
            { text: 'Write to postorder, leave the stack', why: 'That is the third visit.' },
            { text: 'Write to preorder, push the left child', why: 'That is the first visit.' }
          ],
          code: ['while the stack is not empty:', '  visit 1: write to pre, go left', '  visit 2: write to mid, go right', '  visit 3: write to post, leave the stack'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What stands on the stack?',
          answer: 'Pairs: a node and the number of its next visit.',
          choices: [
            { text: 'Nodes with their next visit', why: 'So you know where to go on when you come back.', right: true },
            { text: 'Only nodes', why: 'Then you would not know whether the left side is done.' },
            { text: 'Only values', why: 'From a value you cannot reach the children.' }
          ],
          code: ['procedure allThree(root):', plan[1], plan[3], plan[4], plan[5], '    visit 1: write to pre, go left', '    visit 2: write to mid, go right', '    visit 3: write to post, leave the stack', plan[12]],
          added: [0, 1, 2, 4, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a node leave the stack?',
          answer: 'At its third visit.',
          choices: [
            { text: 'At the third visit', why: 'Both sides are done then.', right: true },
            { text: 'At the first visit', why: 'You still have to come back to it.' },
            { text: 'When it has no children', why: 'A leaf also has three visits, one right after the other.' }
          ],
          code: [plan[0], plan[1], ...plan.slice(3)],
          added: [5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about an empty tree?',
          answer: 'All three lists are empty.',
          choices: [
            { text: 'Return three empty lists', why: 'There is no root to push.', right: true },
            { text: 'Push `null`', why: 'Then reading its value would fail.' },
            { text: 'Return one list', why: 'The answer always has three.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const lists = [[], [], []];
        const open = [];
        let asks = 0;
        const push = (o) => steps.push({ items: [], graph: draw(root, { active: open.length ? [`t${open.at(-1)[0]}`] : [], done: root.map((_, i) => i).filter((i) => has(root, i) && lists[2].includes(root[i])).map((i) => `t${i}`) }), trays: [tray('stack: node, next visit', open.map(([i, v]) => `${root[i]}, ${v}`), open.length ? [open.length - 1] : []), tray('pre', lists[0]), tray('in', lists[1]), tray('post', lists[2])], vars: {}, ...o });
        if (!root.length) {
          push({ say: 'There is no root.', pseudoLine: 2, cppLine: 14, ask: ask('What is the answer?', ['Three empty lists', 'There is nothing to write.', true], ['One empty list', 'Three orders were asked for.'], ['An error', 'An empty tree is allowed.']) });
          push({ say: 'All three lists stay empty.', pseudoLine: 2, cppLine: 15, result: [[], [], []] });
          return steps;
        }
        open.push([0, 1]);
        push({ say: `Put the root ${root[0]} on the stack. Its next visit is the first.`, pseudoLine: [1, 3], cppLine: [13, 17, 18] });
        const names = ['pre', 'in', 'post'];
        while (open.length) {
          const top = open.at(-1);
          const [i, visit] = top;
          if (asks < 3 && visit === asks + 1) {
            asks++;
            push({ say: `On top is ${root[i]}, visit ${visit}.`, pseudoLine: [4, 5], cppLine: [19, 20, 21], ask: ask(`${root[i]} has its visit number ${visit}. What happens?`, ['Write to preorder, then go left', visit === 1 ? 'You have just arrived.' : 'That was the first visit.', visit === 1], ['Write to inorder, then go right', visit === 2 ? 'The left side is done.' : visit === 1 ? 'The left side is not done yet.' : 'That was the second visit.', visit === 2], ['Write to postorder and leave', visit === 3 ? 'Both sides are done.' : 'Not both sides are done yet.', visit === 3]) });
          }
          top[1]++;
          lists[visit - 1].push(root[i]);
          const child = visit === 1 ? 2 * i + 1 : visit === 2 ? 2 * i + 2 : -1;
          const go = child > 0 && has(root, child);
          if (visit === 3) open.pop();
          else if (go) open.push([child, 1]);
          push({ say: `Visit ${visit} of ${root[i]}: write it to the ${names[visit - 1]}order. ${visit === 3 ? 'It leaves the stack.' : go ? `Go ${visit === 1 ? 'left' : 'right'} to ${root[child]}.` : `There is no ${visit === 1 ? 'left' : 'right'} child.`}`, pseudoLine: [5, ...[[6, 7], [8, 9], [10, 11]][visit - 1]], cppLine: [22, ...[go ? [23, 24, 25, 26] : [23, 24, 25], go ? [28, 29, 30, 31] : [28, 29, 30], [33, 34, 35]][visit - 1]] });
        }
        push({ say: 'The stack is empty. All three orders are complete.', pseudoLine: 12, cppLine: 38, result: lists.map((l) => [...l]) });
        return steps;
      }
    }
  ],
  slips: [
    'Popping a node at its first visit. You must come back to it twice.',
    'Forgetting to raise the number of the visit. Then the loop never ends.',
    'Mixing up which visit belongs to which order.'
  ],
  quiz: [
    {
      q: 'A tree has $8$ nodes. How many rounds does the loop make?',
      choices: [
        { text: '$24$', why: 'Three visits for each node.', right: true },
        { text: '$8$', why: 'That would be one visit each.' },
        { text: '$64$', why: 'Nobody is compared with all others.' }
      ]
    },
    {
      q: 'Which node is the last one in the postorder?',
      choices: [
        { text: 'The root', why: 'Its third visit comes after everything else.', right: true },
        { text: 'The rightmost leaf', why: 'Its parents come after it.' },
        { text: 'The leftmost leaf', why: 'It is among the first.' }
      ]
    },
    {
      q: 'In which list does a leaf appear right after its first visit has ended?',
      choices: [
        { text: 'In the inorder', why: 'It has no left child, so the second visit follows at once.', right: true },
        { text: 'In the postorder', why: 'That is the visit after the next.' },
        { text: 'In none', why: 'All three visits follow right after each other.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Three visits per node.',
    space: '$O(n)$',
    spaceExplain: 'The three lists. The stack holds at most as many nodes as the tree is high.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pre,-post,-inorder-in-one-traversal',
    blog: null
  }
};
