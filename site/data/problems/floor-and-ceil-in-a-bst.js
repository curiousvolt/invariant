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
  'procedure floorAndCeil(root, x):',
  '  floor = -1, ceil = -1, node = root',
  '  while node is not null:',
  '    if node.val = x: return [x, x]',
  '    if node.val < x: floor = node.val, node = node.right',
  '    else: ceil = node.val, node = node.left',
  '  return [floor, ceil]'
];

export default {
  slug: 'floor-and-ceil-in-a-bst',
  topic: 'bst',
  title: 'Floor and Ceil in a BST',
  summary: 'The floor of `x` is the largest value in the tree that is not larger than `x`. The ceil is the smallest value that is not smaller than `x`. Find both in a binary search tree of positive numbers. If one of them does not exist, use $-1$.',
  defaultInput: { root: [8, 4, 12, 2, 6, 10, 14], x: 11 },
  extraInputs: [{ root: [8, 4, 12, 2, 6, 10, 14], x: 6 }, { root: [8, 4, 12], x: 1 }, { root: [5], x: 9 }, { root: [], x: 3 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 9)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    return { root: Array.from(root, (v) => v ?? null), x: 1 + Math.floor(Math.random() * 31) };
  },
  expected({ root, x }) {
    const all = root.filter((v) => v !== null);
    const [low, high] = [all.filter((v) => v <= x), all.filter((v) => v >= x)];
    return [low.length ? Math.max(...low) : -1, high.length ? Math.min(...high) : -1];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::set<int> all;',
    '    for (int k = rand() % 20; k > 0; --k) {',
    '      int v = 1 + rand() % 40;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    for (int x = 0; x <= 42; ++x) {',
    '      auto up = all.lower_bound(x);',
    '      auto past = all.upper_bound(x);',
    '      std::vector<int> want = {past == all.begin() ? -1 : *std::prev(past), up == all.end() ? -1 : *up};',
    '      if (floorAndCeil(root, x) != want) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The value you look for is not there. Which ones are closest, from below and from above?',
    uses: [
      { title: 'The next free slot', detail: 'A calendar looks for the first appointment after a given time. That is a ceil.' },
      { title: 'Prices in steps', detail: 'A parcel of $11$ kg needs the smallest tariff that covers at least $11$ kg.' }
    ]
  },
  story: {
    title: 'Two walls that move closer',
    text: 'Walk down as if you were searching for $x$. Each node you pass is either too small or too large. If it is too small, it is the best floor so far: note it and go right, where the larger ones are. If it is too large, it is the best ceil so far: note it and go left. Each new note is closer than the old one, for you always move towards $x$. When the way ends, $x$ lies right between the two notes.'
  },
  guessFirst: {
    question: 'You look for the floor of $11$ and stand at $8$. Where could a better floor be?',
    choices: ['In the right side of $8$', 'In the left side of $8$', 'Nowhere, $8$ is the floor'],
    correctIndex: 0,
    explanation: 'Only there are values larger than $8$ that may still be below $11$.'
  },
  onlyOneNote: 'You could walk down twice, once for each answer. One walk finds both.',
  approaches: [
    {
      id: 'note-on-the-way',
      name: 'Search and note both sides',
      wasteful: null,
      idea: 'Search for $x$. Note each smaller node as floor and go right. Note each larger node as ceil and go left.',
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
        'vector<int> floorAndCeil(TreeNode* root, int x) {',
        '    int floor = -1;',
        '    int ceil = -1;',
        '    TreeNode* node = root;',
        '    while (node != nullptr) {',
        '        if (node->val == x) {',
        '            return {x, x};',
        '        }',
        '        if (node->val < x) {',
        '            floor = node->val;',
        '            node = node->right;',
        '        } else {',
        '            ceil = node->val;',
        '            node = node->left;',
        '        }',
        '    }',
        '    return {floor, ceil};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are floor and ceil?',
          answer: 'The closest values below and above $x$, or $x$ itself.',
          choices: [
            { text: 'Closest from below, closest from above', why: 'If $x$ is in the tree, both are $x$.', right: true },
            { text: 'Smallest and largest value', why: 'That does not depend on $x$.' },
            { text: 'The two children of $x$', why: '$x$ need not be in the tree.' }
          ],
          code: ['find the closest value on each side of x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step of a normal search for $x$.',
          choices: [
            { text: 'One step towards $x$', why: 'The closest values lie on this way.', right: true },
            { text: 'A visit to each node', why: 'Most of them can be skipped.' },
            { text: 'Two searches at the same time', why: 'One way is enough for both.' }
          ],
          code: ['node = root', 'while node is not null:', '  step towards x'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The node is smaller than $x$. What happens?',
          answer: 'It is the best floor so far. Go right.',
          choices: [
            { text: 'Note it as floor, go right', why: 'A better floor must be larger.', right: true },
            { text: 'Note it as ceil, go right', why: 'A ceil is not smaller than $x$.' },
            { text: 'Note it as floor, go left', why: 'On the left are only worse floors.' }
          ],
          code: ['node = root', 'while node is not null:', '  if node.val < x: note it as floor, go right', '  else: note it as ceil, go left'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The two best values so far.',
          choices: [
            { text: '`floor` and `ceil`', why: 'Each new one is closer, so it replaces the old one.', right: true },
            { text: 'All nodes on the way', why: 'Only the last ones on each side count.' },
            { text: 'The distance to $x$', why: 'You need not compare: later ones are always closer.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[4], plan[5], plan[6]],
          added: [0, 1, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What if a node is equal to $x$?',
          answer: 'Then both answers are $x$.',
          choices: [
            { text: 'Return $x$ twice', why: 'Nothing can be closer.', right: true },
            { text: 'Go on to both sides', why: 'You will find only values further away.' },
            { text: 'Note it only as floor', why: 'It is the ceil as well.' }
          ],
          code: plan,
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$x$ is larger than all values. What is the ceil?',
          answer: '$-1$. It was never noted.',
          choices: [
            { text: '$-1$', why: 'The start value stays.', right: true },
            { text: 'The largest value', why: 'It is the floor.' },
            { text: '$x$', why: '$x$ is not in the tree.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root, x }) {
        const steps = [];
        let [i, floor, ceil, asks] = [0, -1, -1, 0];
        const at = (v) => root.indexOf(v);
        const push = (o) => steps.push({ items: [], ...(root.length ? { graph: draw(root, { active: has(root, i) ? [`t${i}`] : [], pointers: { ...(floor > 0 ? { floor: `t${at(floor)}` } : {}), ...(ceil > 0 ? { ceil: `t${at(ceil)}` } : {}) } }) } : {}), vars: { x, floor, ceil }, ...o });
        if (!root.length) {
          push({ say: 'The tree is empty.', pseudoLine: [1, 2], cppLine: [11, 12, 13, 14], ask: ask('What are floor and ceil?', ['Both are -1', 'Nothing was noted.', true], [`Both are ${x}`, `${x} is not in the tree.`], ['Both are 0', 'The start value is -1.']) });
          push({ say: 'Neither of them exists.', pseudoLine: 6, cppLine: 26, result: [-1, -1] });
          return steps;
        }
        push({ say: `Look for ${x} and note what you pass.`, pseudoLine: 1, cppLine: [11, 12, 13] });
        while (has(root, i)) {
          const v = root[i];
          const o = { say: `Compare ${v} with ${x}.`, pseudoLine: [2, 3], cppLine: [14, 15] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`What is ${v} for ${x}?`, ['The best floor so far', v < x ? 'It is smaller, and closer than all before.' : v > x ? 'It is larger, so it cannot be the floor.' : 'It is more than that, for it is equal.', v < x], ['The best ceil so far', v > x ? 'It is larger, and closer than all before.' : v < x ? 'It is smaller, so it cannot be the ceil.' : 'It is more than that, for it is equal.', v > x], ['Floor and ceil at once', v === x ? 'It is equal.' : 'Only an equal value is both.', v === x]);
          }
          push(o);
          if (v === x) {
            [floor, ceil] = [x, x];
            push({ say: `${x} is in the tree. It is its own floor and ceil.`, pseudoLine: 3, cppLine: [15, 16], result: [x, x] });
            return steps;
          }
          if (v < x) floor = v;
          else ceil = v;
          i = 2 * i + (v < x ? 2 : 1);
          push({ say: `${v < x ? 'Floor' : 'Ceil'} is now ${v}. Go ${v < x ? 'right' : 'left'}${has(root, i) ? ` to ${root[i]}` : ', but there is no node'}.`, pseudoLine: v < x ? 4 : 5, cppLine: v < x ? [18, 19, 20] : [21, 22, 23] });
        }
        push({ say: `The way ends. ${floor < 0 ? 'There is no floor' : `The floor is ${floor}`}, ${ceil < 0 ? 'there is no ceil' : `the ceil is ${ceil}`}.`, pseudoLine: 6, cppLine: 26, result: [floor, ceil] });
        return steps;
      }
    }
  ],
  slips: [
    'Going left after noting a floor. Better ones are on the right.',
    'Comparing distances at each node. The later note is always the closer one.',
    'Forgetting the case that $x$ is in the tree.'
  ],
  quiz: [
    {
      q: 'Why is a later floor always better than an earlier one?',
      choices: [
        { text: 'After noting a floor you only see larger values', why: 'You went to its right side.', right: true },
        { text: 'Deeper nodes are always larger', why: 'On the left they are smaller.' },
        { text: 'It is not always better', why: 'All nodes after a floor lie in its right side.' }
      ]
    },
    {
      q: 'The tree holds $4, 8, 12$. What are floor and ceil of $8$?',
      choices: [
        { text: '$8$ and $8$', why: 'It is in the tree.', right: true },
        { text: '$4$ and $12$', why: 'Those are its neighbours, but $8$ itself is closer.' },
        { text: '$8$ and $12$', why: 'The ceil may be equal to $x$.' }
      ]
    },
    {
      q: 'Can both answers be $-1$?',
      choices: [
        { text: 'Only if the tree is empty', why: 'Any value is either not larger or not smaller than $x$.', right: true },
        { text: 'If $x$ is very large', why: 'Then there is still a floor.' },
        { text: 'If $x$ is not in the tree', why: 'Then at least one neighbour exists.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'One step for each level. $h$ is the height.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers and one pointer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/floor-and-ceil-in-a-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/floor-and-ceil-in-a-bst'
  }
};
