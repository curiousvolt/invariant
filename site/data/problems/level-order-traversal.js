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
  slug: 'level-order-traversal',
  topic: 'binary-trees',
  title: 'Level Order Traversal',
  summary: 'Return the values of a binary tree level by level: one list for each level, from the top down, and inside a level from left to right.',
  defaultInput: { root: [5, 3, 8, 1, 4, null, 9] },
  extraInputs: [{ root: [] }, { root: [4] }, { root: [1, null, 2, null, null, 3] }],
  makeInput() {
    const val = () => 1 + Math.floor(Math.random() * 40);
    const root = [val()];
    for (let i = 1; i < 8; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? val() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const out = [];
    root.forEach((v, i) => {
      if (v === null) return;
      const level = Math.floor(Math.log2(i + 1));
      (out[level] = out[level] || []).push(v);
    });
    return out;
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
    '  if (!levels(nullptr).empty()) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a = random(1 + rand() % 60, 0, 50);',
    '    vector<vector<int>> want;',
    '    for (int i = 0; i < (int)a.size(); ++i) if (a[i] != NONE) {',
    '      int d = -1;',
    '      for (int j = i + 1; j; j /= 2) ++d;',
    '      if ((int)want.size() <= d) want.push_back({});',
    '      want[d].push_back(a[i]);',
    '    }',
    '    if (levels(build(build, a, 0)) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Many tree tasks are this walk with one more line: the view from the right, the widest level, the average of each level.',
    uses: [
      { title: 'Who reports to whom', detail: 'Print a company chart by rank: first the head, then everyone one step below, and so on.' },
      { title: 'The view from the side', detail: 'Look at a tree from the right. You see the last node of each level, which this walk hands you directly.' }
    ]
  },
  story: {
    title: 'Freeze the line',
    text: 'A waiting line gives the nodes in the right order, but as one long list. Where does a level end? Here is the trick: when a level begins, the line holds exactly that level and nothing else. So write down how long the line is now, and take out just that many. Everything that joins meanwhile belongs to the next level.'
  },
  guessFirst: {
    question: 'The line holds the three nodes of level $2$. You take them out one by one, and their children join at the back. How do you know when level $2$ is finished?',
    choices: ['After three nodes, the number counted at the start of the level', 'When the line is empty', 'When a node without children comes'],
    correctIndex: 0,
    explanation: 'The line does not become empty, because the next level is already joining. A leaf can stand anywhere in a level. Only the number counted at the start is reliable.'
  },
  onlyOneNote: 'A recursive walk can do it too: pass the level number down and add each value to the list of its level. The waiting line is the way to learn, because it also works for the shortest path in any graph.',
  approaches: [
    {
      id: 'queue',
      name: 'Waiting line, one level at a time',
      wasteful: null,
      idea: 'Put the root into a waiting line. For each level, note how many nodes are waiting. Take out exactly that many, write down their values, and let their children join the line.',
      hasCallStack: false,
      pseudo: [
        'procedure levels(root):',
        '  answer = empty list',
        '  if root == null:',
        '    return answer',
        '  line = [root]',
        '  head = 0',
        '  while head < length of line:',
        '    last = length of line',
        '    level = empty list',
        '    while head < last:',
        '      node = line[head]',
        '      head = head + 1',
        '      append node.val to level',
        '      if node.left != null:',
        '        append node.left to line',
        '      if node.right != null:',
        '        append node.right to line',
        '    append level to answer',
        '  return answer'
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
        'vector<vector<int>> levels(TreeNode* root) {',
        '    vector<vector<int>> answer;',
        '    if (root == nullptr) {',
        '        return answer;',
        '    }',
        '    vector<TreeNode*> line = {root};',
        '    int head = 0;',
        '    while (head < static_cast<int>(line.size())) {',
        '        int last = static_cast<int>(line.size());',
        '        vector<int> level;',
        '        while (head < last) {',
        '            TreeNode* node = line[head];',
        '            head++;',
        '            level.push_back(node->val);',
        '            if (node->left != nullptr) {',
        '                line.push_back(node->left);',
        '            }',
        '            if (node->right != nullptr) {',
        '                line.push_back(node->right);',
        '            }',
        '        }',
        '        answer.push_back(level);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You greet a family: first the grandmother, then all her children, then all the grandchildren. How do you know whom to greet next?',
          answer: 'Whenever you greet someone, write their children at the end of your list. The list then has the right order.',
          choices: [
            { text: 'Write the children of each person at the end of a list', why: 'All children are on the list before any grandchild.', right: true },
            { text: 'Greet a person\'s children right away', why: 'Then grandchildren come before other children.' },
            { text: 'Ask everyone for their age', why: 'An old grandchild can be older than a young child.' }
          ],
          code: ['take nodes from the front of a line, add their children at the back'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do for every node you take out?',
          answer: 'Write down its value and let its children join, the left one first.',
          choices: [
            { text: 'Write its value, then add left and right child', why: 'Adding left first keeps each level in order from left to right.', right: true },
            { text: 'Write its value, then add right and left child', why: 'Each level would come out from right to left.' },
            { text: 'Add its children, then put it at the end again', why: 'It would come a second time.' }
          ],
          code: ['line = [root]', 'while the line has a waiting node:', '  node = the front of the line', '  write down node.val', '  append its children to line'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The values must be split into levels. What does the line hold at the moment when a level begins?',
          answer: 'All nodes of this level and no others.',
          choices: [
            { text: 'Exactly the nodes of this level', why: 'Those above have left, and those below have not joined yet.', right: true },
            { text: 'This level and the next one', why: 'The next one joins while this level is being taken out.' },
            { text: 'All nodes that are left in the tree', why: 'Nodes further down are not known yet.' }
          ],
          code: ['line = [root]', 'while the line has a waiting node:', '  last = where the line ends now', '  level = empty list', '  take out all nodes before last:', '    write node.val into level, append its children to line', '  append level to answer'],
          added: [2, 3, 4, 5, 6]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why store `last` before the inner loop and not compare with the length of the line each time?',
          answer: 'The line grows inside the loop. Compared with its current length, the level would never end before the whole tree does.',
          choices: [
            { text: 'The line grows while the level is being read', why: '`last` keeps the old end, so new children stay out of this level.', right: true },
            { text: 'Asking for the length is slow', why: 'It takes one step.' },
            { text: 'The line gets shorter', why: 'Nothing is removed here. Only `head` moves on.' }
          ],
          code: ['answer = empty list', 'line = [root]', 'head = 0', 'while head < length of line:', '  last = length of line', '  level = empty list', '  while head < last:', '    node = line[head]', '    head = head + 1', '    append node.val to level', '    append its children to line', '  append level to answer', 'return answer'],
          added: [0, 2, 3, 4, 6, 7, 8, 9, 12]
        },
        {
          label: '5. The decision (condition)',
          question: 'A node has no left child. What do you do about it?',
          answer: 'Add nothing for that side. Only real nodes join the line.',
          choices: [
            { text: 'Add nothing', why: 'Then every node in the line can be read safely.', right: true },
            { text: 'Add `null` and read its value later', why: 'Reading the value of a missing node crashes the program.' },
            { text: 'Stop the level', why: 'Other nodes of the level may still have children.' }
          ],
          code: ['answer = empty list', 'line = [root]', 'head = 0', 'while head < length of line:', '  last = length of line', '  level = empty list', '  while head < last:', '    node = line[head]', '    head = head + 1', '    append node.val to level', '    if node.left != null:', '      append node.left to line', '    if node.right != null:', '      append node.right to line', '  append level to answer', 'return answer'],
          added: [10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The tree is empty. What happens if you begin with `line = [root]` anyway?',
          answer: 'The line would hold a missing node, and reading its value crashes. Return an empty list first.',
          choices: [
            { text: 'The first node taken out is missing, and reading it crashes', why: 'So test the root before anything else.', right: true },
            { text: 'The loop is skipped', why: 'The line has one entry, so the loop runs.' },
            { text: 'The answer is one empty level', why: 'It never gets that far.' }
          ],
          code: ['procedure levels(root):', '  answer = empty list', '  if root == null:', '    return answer', '  line = [root]', '  head = 0', '  while head < length of line:', '    last = length of line', '    level = empty list', '    while head < last:', '      node = line[head]', '      head = head + 1', '      append node.val to level', '      if node.left != null:', '        append node.left to line', '      if node.right != null:', '        append node.right to line', '    append level to answer', '  return answer'],
          added: [0, 2, 3]
        }
      ],
      generateSteps({ root }) {
        const line = has(root, 0) ? [0] : [];
        const answer = [];
        const steps = [];
        let head = 0;
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: [],
          graph: draw(root, { active: active.map((i) => `t${i}`), done: line.slice(0, head).filter((i) => !active.includes(i)).map((i) => `t${i}`) }),
          trays: [
            { label: 'waiting', items: line.slice(head).map((i) => ({ id: `w${i}`, val: root[i] })), active: [] },
            { label: 'answer', items: answer.map((l, i) => ({ id: `l${i}`, val: `[${l.join(', ')}]` })), active: [] }
          ],
          ...o
        });
        if (!line.length) {
          push({ say: 'The tree is empty, so there are no levels.', vars: {}, pseudoLine: [2, 3], cppLine: [13, 14], result: [] });
          return steps;
        }
        push({ say: `Put the root ${root[0]} into the line.`, vars: { head }, pseudoLine: [4, 5], cppLine: [16, 17] }, [0]);
        while (head < line.length) {
          const last = line.length;
          const now = line.slice(head);
          const kids = now.flatMap((i) => [2 * i + 1, 2 * i + 2]).filter((i) => has(root, i));
          if (asks < 3 && (asks > 0 || line.length > 1)) {
            asks++;
            push({
              say: `A new level begins. The line holds ${now.length} node${now.length === 1 ? '' : 's'}.`,
              ask: { q: `The line holds ${now.map((i) => root[i]).join(', ')}. Children will join while you work. How many nodes do you take out for this level?`, choices: [
                { text: String(now.length), why: 'Exactly those that are waiting at this moment.', right: true },
                { text: String(now.length + (kids.length || 1)), why: kids.length ? 'The children belong to the next level.' : 'There are not that many nodes waiting.' },
                { text: 'As many as there are until the line is empty', why: 'The next levels join in the meantime, so all of them would run together.' }
              ] },
              vars: { head, last }, pseudoLine: [6, 7, 8], cppLine: [18, 19, 20]
            }, now);
          } else push({ say: `A new level begins. ${now.length} node${now.length === 1 ? ' is' : 's are'} waiting, so take out ${now.length}.`, vars: { head, last }, pseudoLine: [6, 7, 8], cppLine: [18, 19, 20] }, now);
          const level = [];
          while (head < last) {
            const i = line[head++];
            level.push(root[i]);
            const mine = [2 * i + 1, 2 * i + 2].filter((k) => has(root, k));
            mine.forEach((k) => line.push(k));
            push({ say: `Take out ${root[i]}. ${mine.length ? `${mine.map((k) => root[k]).join(' and ')} join${mine.length === 1 ? 's' : ''} the line.` : 'It has no children.'}`, vars: { head, last, level: `[${level.join(', ')}]` }, pseudoLine: [10, 11, 12, 13, 15], cppLine: [22, 23, 24, 25, 28] }, [i]);
          }
          answer.push(level);
          push({ say: `The level is complete: ${level.join(', ')}.`, vars: { head, last }, pseudoLine: 17, cppLine: 32 });
        }
        push({ say: `Nobody is waiting. The tree has ${answer.length} level${answer.length === 1 ? '' : 's'}.`, vars: { head }, pseudoLine: 18, cppLine: 34, result: answer.map((l) => [...l]) });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing with the current length of the line, which mixes all the levels together.',
    'Adding missing children to the line.',
    'Forgetting the empty tree.'
  ],
  quiz: [
    {
      q: 'You want only what is seen from the right side: the last node of each level. What do you change?',
      choices: [
        { text: 'Keep only the last value of each level', why: 'Nodes are read from left to right, so the last one is the rightmost.', right: true },
        { text: 'Follow the right children from the root', why: 'A level may have its rightmost node on the left side of the tree.' },
        { text: 'Read only every second level', why: 'Every level shows one node.' }
      ]
    },
    {
      q: 'A full tree has $1{,}023$ nodes on $10$ levels. How many nodes can be waiting at once?',
      choices: [
        { text: '$512$', why: 'The lowest level holds half of all the nodes.', right: true },
        { text: '$10$', why: 'That is how many calls a recursive walk would have open.' },
        { text: '$2$', why: 'Each level doubles, so the line grows.' }
      ]
    },
    {
      q: 'Every second level should be listed from right to left. What is the simplest way?',
      choices: [
        { text: 'Reverse the finished list of every second level', why: 'The walk itself stays the same.', right: true },
        { text: 'Add right children before left ones on every second level', why: 'The order of the next level would then be mixed up.' },
        { text: 'Walk the tree from the bottom up', why: 'The levels should still come from the top down.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ nodes joins the line once and leaves it once.',
    space: '$O(n)$',
    spaceExplain: 'The line and the answer hold up to $n$ nodes.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/level-order-traversal',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/binary-tree-level-order-traversal'
  }
};
