// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure neighbours(root, key):',
  '  before = -1, node = root',
  '  while node is not null:',
  '    if node.val < key: before = node.val, node = node.right',
  '    else: node = node.left',
  '  after = -1, node = root',
  '  while node is not null:',
  '    if node.val > key: after = node.val, node = node.left',
  '    else: node = node.right',
  '  return [before, after]'
];

export default {
  slug: 'inorder-successor-and-predecessor-in-bst',
  topic: 'bst',
  title: 'Inorder successor and predecessor in BST',
  summary: 'The value `key` is in a binary search tree of positive numbers. Find its two neighbours in sorted order: the largest smaller value (predecessor) and the smallest larger value (successor). If one of them does not exist, use $-1$.',
  defaultInput: { root: [8, 4, 12, 2, 6, 10, 14], key: 8 },
  extraInputs: [{ root: [8, 4, 12, 2, 6, 10, 14], key: 6 }, { root: [8, 4, 12], key: 4 }, { root: [5], key: 5 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 9)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const all = root.filter((v) => v);
    return { root: Array.from(root, (v) => v ?? null), key: all[Math.floor(Math.random() * all.length)] };
  },
  expected({ root, key }) {
    const all = root.filter((v) => v !== null).sort((x, y) => x - y);
    const i = all.indexOf(key);
    return [all[i - 1] ?? -1, all[i + 1] ?? -1];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::set<int> all;',
    '    for (int k = 1 + rand() % 20; k > 0; --k) {',
    '      int v = 1 + rand() % 60;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    std::vector<int> w(all.begin(), all.end());',
    '    for (size_t i = 0; i < w.size(); ++i) if (neighbours(root, w[i]) != std::vector<int>{i ? w[i - 1] : -1, i + 1 < w.size() ? w[i + 1] : -1}) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Who comes right before you and right after you? In the tree these two may be far away.',
    uses: [
      { title: 'Next and previous', detail: 'Turning a page in a sorted list that is stored as a tree means finding the next value.' },
      { title: 'Deleting a node', detail: 'The value that takes the place of a deleted node is its successor.' }
    ]
  },
  story: {
    title: 'Closer and closer from one side',
    text: 'You look for the number just above $8$. Walk down from the root. Whenever you meet a number that is larger than $8$, it could be the one: note it and go left, for a closer one would be smaller. Whenever you meet one that is not larger, it is no use: go right. In the end your last note is the closest number above $8$. For the number just below, do the same with left and right swapped.'
  },
  guessFirst: {
    question: 'You look for the successor of $8$ and stand at $8$ itself. Where do you go?',
    choices: ['Right', 'Left', 'You stop'],
    correctIndex: 0,
    explanation: 'Larger values below $8$ are only on its right.'
  },
  onlyOneNote: 'You could also list all values in inorder and look beside the key. That takes $O(n)$ instead of $O(h)$.',
  approaches: [
    {
      id: 'two-walks',
      name: 'One walk for each neighbour',
      wasteful: null,
      idea: 'Walk down once for the predecessor and once for the successor. Note each node on the wanted side of the key and move closer to the key.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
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
        'vector<int> neighbours(TreeNode* root, int key) {',
        '    int before = -1;',
        '    TreeNode* node = root;',
        '    while (node != nullptr) {',
        '        if (node->val < key) {',
        '            before = node->val;',
        '            node = node->right;',
        '        } else {',
        '            node = node->left;',
        '        }',
        '    }',
        '    int after = -1;',
        '    node = root;',
        '    while (node != nullptr) {',
        '        if (node->val > key) {',
        '            after = node->val;',
        '            node = node->left;',
        '        } else {',
        '            node = node->right;',
        '        }',
        '    }',
        '    return {before, after};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the predecessor of a key?',
          answer: 'The largest value that is smaller than the key.',
          choices: [
            { text: 'The largest smaller value', why: 'It stands right before the key in inorder.', right: true },
            { text: 'Its parent', why: 'The parent can be far away in the order.' },
            { text: 'Its left child', why: 'A larger one may hang on the right of that child.' }
          ],
          code: ['before = largest smaller value, after = smallest larger value'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step down, always closer to the key from one side.',
          choices: [
            { text: 'One step down towards the key', why: 'The neighbours lie on the way to the key and just beyond it.', right: true },
            { text: 'A visit to each node', why: 'The order lets you skip most of them.' },
            { text: 'A step up from the key', why: 'Nodes do not know their parents.' }
          ],
          code: ['walk down from the root for before', 'walk down from the root for after'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You look for `before`, and the node is smaller than the key. What happens?',
          answer: 'Note it and go right.',
          choices: [
            { text: 'Note it, go right', why: 'A better one is larger, but still below the key.', right: true },
            { text: 'Note it, go left', why: 'There are only smaller ones, which are worse.' },
            { text: 'Skip it, go right', why: 'It may be the best one there is.' }
          ],
          code: ['for before: a smaller node is noted, then go right; otherwise go left', 'for after: a larger node is noted, then go left; otherwise go right'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The best value so far on each side.',
          choices: [
            { text: '`before` and `after`', why: 'Each new note is closer than the last one.', right: true },
            { text: 'The node of the key', why: 'It is not needed.' },
            { text: 'The way from the root', why: 'Only the last note counts.' }
          ],
          code: [plan[0], plan[1], '  walk down and note smaller nodes in before', plan[5], '  walk down and note larger nodes in after', plan[9]],
          added: [0, 1, 3, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What happens at the key itself while you look for `after`?',
          answer: 'It is not larger than itself, so you go right.',
          choices: [
            { text: 'Go right, note nothing', why: 'That leads to the larger ones below the key.', right: true },
            { text: 'Stop', why: 'The successor may be on its right side.' },
            { text: 'Note it', why: 'The key is not its own successor.' }
          ],
          code: plan,
          added: [2, 3, 4, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The key is the largest value. What is `after`?',
          answer: '$-1$. Nothing was noted.',
          choices: [
            { text: '$-1$', why: 'The start value stays.', right: true },
            { text: 'The key', why: 'It is not larger than itself.' },
            { text: 'The smallest value', why: 'The order does not start again.' }
          ],
          code: plan,
          added: [1, 5]
        }
      ],
      generateSteps({ root, key }) {
        const steps = [];
        const found = { before: -1, after: -1 };
        let asks = 0;
        const walk = (name, side) => {
          let i = 0;
          const [line, cpp] = side < 0 ? [1, 11] : [5, 21];
          const push = (o) => steps.push({ items: [], graph: draw(root, { active: has(root, i) ? [`t${i}`] : [], done: [`t${root.indexOf(key)}`], pointers: found[name] > 0 ? { [name]: `t${root.indexOf(found[name])}` } : {} }), vars: { key, ...found }, ...o });
          push({ say: side < 0 ? `First the largest value below ${key}. Start at the root.` : `Now the smallest value above ${key}. Start at the root again.`, pseudoLine: line, cppLine: [cpp, cpp + 1] });
          let mine = 0;
          while (has(root, i)) {
            const v = root[i];
            const good = side < 0 ? v < key : v > key;
            const o = { say: `Compare ${v} with ${key}.`, pseudoLine: [line + 1, line + 2], cppLine: [cpp + 2, cpp + 3] };
            if (asks < 4 && mine < 2) {
              asks++;
              mine++;
              const why = v === key ? 'It is the key itself.' : `${v} is ${v < key ? 'smaller' : 'larger'} than ${key}.`;
              o.ask = ask(`Can ${v} be the value just ${side < 0 ? 'below' : 'above'} ${key}?`, [`It can: note it, go ${side < 0 ? 'right' : 'left'}`, why, good], [`It cannot: go ${side < 0 ? 'left' : 'right'}`, why, !good], [`It is surely the one`, good ? 'A closer one may come further down.' : why]);
            }
            push(o);
            if (good) found[name] = v;
            const left = good === side > 0;
            i = 2 * i + (left ? 1 : 2);
            push({ say: `${good ? `Note ${v}. ` : ''}Go ${left ? 'left' : 'right'}${has(root, i) ? ` to ${root[i]}` : ', but there is no node'}.`, pseudoLine: good ? line + 2 : line + 3, cppLine: good ? [cpp + 3, cpp + 4, cpp + 5] : [cpp + 6, cpp + 7] });
          }
        };
        walk('before', -1);
        walk('after', 1);
        const result = [found.before, found.after];
        steps.push({ items: [], graph: draw(root, { done: [`t${root.indexOf(key)}`], found: result.filter((v) => v > 0).map((v) => `t${root.indexOf(v)}`) }), vars: { key, ...found }, say: `${found.before < 0 ? 'Nothing comes before' : `${found.before} comes right before`} ${key}, ${found.after < 0 ? 'nothing' : found.after} comes ${found.after < 0 ? 'after it' : 'right after it'}.`, pseudoLine: 9, cppLine: 31, result });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the left and the right child as the neighbours.',
    'Stopping at the key. A closer value may be below it.',
    'Looking only below the key. If it has no right side, the successor is further up.'
  ],
  quiz: [
    {
      q: 'The key has a right side. Where is its successor?',
      choices: [
        { text: 'At the left end of its right side', why: 'That is the smallest of all larger ones below it.', right: true },
        { text: 'It is its parent', why: 'If the parent is larger, all of the right side is still closer.' },
        { text: 'At the right end of its right side', why: 'That is the largest one there.' }
      ]
    },
    {
      q: 'The key has no right side. Where is its successor?',
      choices: [
        { text: 'It is the last node on the way down where you went left', why: 'That is the closest larger one above.', right: true },
        { text: 'There is none', why: 'Only if the way down never went left.' },
        { text: 'It is its left child', why: 'That one is smaller.' }
      ]
    },
    {
      q: 'What does this program give for a key that is not in the tree?',
      choices: [
        { text: 'The closest smaller and the closest larger value', why: 'It never needs the key itself.', right: true },
        { text: '$-1$ twice', why: 'The walks note values all the same.' },
        { text: 'It never ends', why: 'Each step goes one level down.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'Two ways down. $h$ is the height.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers and one pointer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/inorder-successor-and-predecessor-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/inorder-successor-and-predecessor-in-a-bst'
  }
};
