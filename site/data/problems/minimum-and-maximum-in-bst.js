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
  'procedure minAndMax(root):   // root is not null',
  '  low = root',
  '  while low.left is not null: low = low.left',
  '  high = root',
  '  while high.right is not null: high = high.right',
  '  return [low.val, high.val]'
];

export default {
  slug: 'minimum-and-maximum-in-bst',
  topic: 'bst',
  title: 'Minimum and Maximum in BST',
  summary: 'Find the smallest and the largest value of a binary search tree with at least one node. Look at as few nodes as you can.',
  defaultInput: { root: [8, 3, 10, 1, 6, null, 14] },
  extraInputs: [{ root: [5] }, { root: [2, null, 6, null, null, 4, 9] }, { root: [9, 5, null, 3] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 9)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    return { root: Array.from(root, (v) => v ?? null) };
  },
  expected({ root }) {
    const all = root.filter((v) => v !== null);
    return [Math.min(...all), Math.max(...all)];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::set<int> all;',
    '    for (int k = 1 + rand() % 20; k > 0; --k) {',
    '      int v = rand() % 200 - 100;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    if (minAndMax(root) != std::vector<int>{*all.begin(), *all.rbegin()}) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You need not compare a single value. The shape of the tree already knows the answer.',
    uses: [
      { title: 'Deleting a node', detail: 'To delete a node with two children you need the smallest value of its right side.' },
      { title: 'Who is next?', detail: 'A tree of waiting tasks, ordered by time, has the next task at its left end.' }
    ]
  },
  story: {
    title: 'Keep left',
    text: 'You stand at the root and want the smallest number. Everything smaller is on the left, so go left. There the same is true again. Keep going left until there is no left child any more. Nothing smaller can exist now: if it did, it would have to be to the left of where you stand. For the largest number, keep right in the same way.'
  },
  guessFirst: {
    question: 'The root has no left child. Where is the smallest value?',
    choices: ['At the root', 'At the left end of the right side', 'In a leaf'],
    correctIndex: 0,
    explanation: 'Everything in the right side is larger than the root.'
  },
  onlyOneNote: 'Visiting all nodes would also find both values, but in $O(n)$. The order in the tree makes that needless.',
  approaches: [
    {
      id: 'keep-left-keep-right',
      name: 'Go to both ends',
      wasteful: null,
      idea: 'Go left as long as you can: that is the smallest. Go right as long as you can: that is the largest.',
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
        'vector<int> minAndMax(TreeNode* root) {',
        '    TreeNode* low = root;',
        '    while (low->left != nullptr) {',
        '        low = low->left;',
        '    }',
        '    TreeNode* high = root;',
        '    while (high->right != nullptr) {',
        '        high = high->right;',
        '    }',
        '    return {low->val, high->val};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where are the two values?',
          answer: 'At the left end and at the right end of the tree.',
          choices: [
            { text: 'At the left end and the right end', why: 'Smaller is left, larger is right, at every node.', right: true },
            { text: 'At the root and at a leaf', why: 'The root is in the middle of the order.' },
            { text: 'On the lowest level', why: 'The ends can be higher up.' }
          ],
          code: ['smallest = left end, largest = right end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step to the left, later one step to the right.',
          choices: [
            { text: 'Steps in one direction', why: 'You never turn.', right: true },
            { text: 'Left and right in turn', why: 'That leads into the middle.' },
            { text: 'Visits to all nodes', why: 'Only the two edges matter.' }
          ],
          code: ['from the root: left, left, left ... = smallest', 'from the root: right, right, right ... = largest'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is one step?',
          answer: 'Move the pointer to the child on that side.',
          choices: [
            { text: 'Move to the child', why: 'It is smaller on the left, larger on the right.', right: true },
            { text: 'Compare two values', why: 'The order is known already.' },
            { text: 'Store the value in a list', why: 'Only the last one counts.' }
          ],
          code: ['low goes from the root to the left as long as it can', 'high goes from the root to the right as long as it can', 'return both values'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Two pointers, `low` and `high`.',
          choices: [
            { text: '`low` and `high`', why: 'Both start at the root.', right: true },
            { text: 'The best value so far', why: 'Each step is better by itself.' },
            { text: 'The height', why: 'It is not asked for.' }
          ],
          code: [plan[0], plan[1], '  move low to the left end', plan[3], '  move high to the right end', plan[5]],
          added: [0, 1, 3, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does `low` stop?',
          answer: 'When it has no left child.',
          choices: [
            { text: '`low.left` is `null`', why: 'It must stop on a node, not behind it.', right: true },
            { text: '`low` is `null`', why: 'Then you have lost the node and its value.' },
            { text: '`low` is a leaf', why: 'It may still have a right side.' }
          ],
          code: plan,
          added: [2, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the tree is a single node?',
          answer: 'It is the smallest and the largest.',
          choices: [
            { text: 'Both answers are the root', why: 'Neither loop runs.', right: true },
            { text: 'There is no largest value', why: 'The only value is the largest one.' },
            { text: 'It needs its own line', why: 'The loops end at once.' }
          ],
          code: plan,
          added: [1, 3]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        let [low, high, asks] = [0, 0, 0];
        const push = (i, o, pointers) => steps.push({ items: [], graph: draw(root, { active: [`t${i}`], pointers: Object.fromEntries(Object.entries(pointers).map(([k, v]) => [k, `t${v}`])) }), vars: {}, ...o });
        const walk = (side, word, line, cpp) => {
          let i = 0;
          const name = side === 1 ? 'low' : 'high';
          const at = () => (side === 1 ? { low: i } : { low, high: i });
          push(i, { say: `${name} starts at the root ${root[0]}.`, pseudoLine: line, cppLine: cpp }, at());
          for (;;) {
            const next = 2 * i + side;
            const more = has(root, next);
            const o = { say: `Does ${root[i]} have a ${word} child?`, pseudoLine: line + 1, cppLine: cpp + 1 };
            if (asks < 3 && (!more || asks < 1)) {
              asks++;
              o.ask = ask(`Is ${root[i]} the ${side === 1 ? 'smallest' : 'largest'} value?`, ['It is', more ? `${root[next]} on the ${word} is ${side === 1 ? 'smaller' : 'larger'}.` : `Nothing is on its ${word}.`, !more], ['It is not, go on', more ? `${root[next]} on the ${word} is ${side === 1 ? 'smaller' : 'larger'}.` : `There is nowhere to go on the ${word}.`, more], ['Look at the other side first', `The other side holds only ${side === 1 ? 'larger' : 'smaller'} values.`]);
            }
            push(i, o, at());
            if (!more) {
              push(i, { say: `It has none. ${root[i]} is the ${side === 1 ? 'smallest' : 'largest'}.`, pseudoLine: line + 1, cppLine: cpp + 1 }, at());
              return i;
            }
            i = next;
            push(i, { say: `It has. Go ${word} to ${root[i]}.`, pseudoLine: line + 1, cppLine: [cpp + 1, cpp + 2] }, at());
          }
        };
        low = walk(1, 'left', 1, 11);
        high = walk(2, 'right', 3, 15);
        push(high, { say: `Smallest ${root[low]}, largest ${root[high]}.`, pseudoLine: 5, cppLine: 19, result: [root[low], root[high]] }, { low, high });
        return steps;
      }
    }
  ],
  slips: [
    'Stopping at `low` is `null`. Then the node is lost.',
    'Looking for the smallest value among the leaves only.',
    'Using this in a tree without order. There you must visit every node.'
  ],
  quiz: [
    {
      q: 'Can the smallest value have children?',
      choices: [
        { text: 'It can have a right child', why: 'That one is larger.', right: true },
        { text: 'It is always a leaf', why: 'Only the left side must be empty.' },
        { text: 'It can have a left child', why: 'That one would be smaller.' }
      ]
    },
    {
      q: 'How do you find the second smallest value?',
      choices: [
        { text: 'If the smallest has a right side, its left end; otherwise the parent', why: 'That is the next one in inorder.', right: true },
        { text: 'It is always the parent of the smallest', why: 'A right side of the smallest comes before the parent.' },
        { text: 'It is always the root', why: 'Many values can be smaller than the root.' }
      ]
    },
    {
      q: 'When are the smallest and the largest value the same?',
      choices: [
        { text: 'Only if the tree has one node', why: 'All values are different.', right: true },
        { text: 'If the tree is a chain', why: 'A chain has two different ends.' },
        { text: 'If the tree is balanced', why: 'The ends are far apart then.' }
      ]
    }
  ],
  cost: {
    time: '$O(h)$',
    timeExplain: 'Two ways down. $h$ is the height.',
    space: '$O(1)$',
    spaceExplain: 'Two pointers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-and-maximum-in-bst',
    blog: null
  }
};
