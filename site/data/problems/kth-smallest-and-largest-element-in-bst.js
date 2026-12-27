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
  'procedure kthBoth(root, k):',
  '  return [find(root, k, left first), find(root, k, right first)]',
  '',
  'procedure find(node, k, order):',
  '  stack = empty',
  '  repeat:',
  '    while node is not null: push node on stack, node = its first side',
  '    node = pop from stack, k = k - 1',
  '    if k = 0: return node.val',
  '    node = its other side'
];

export default {
  slug: 'kth-smallest-and-largest-element-in-bst',
  topic: 'bst',
  title: 'Kth Smallest and Largest element in BST',
  summary: 'Find the $k$-th smallest and the $k$-th largest value of a binary search tree. $k$ is at least $1$ and at most the number of nodes.',
  defaultInput: { root: [8, 3, 12, 1, 6, 10, 14], k: 3 },
  extraInputs: [{ root: [5], k: 1 }, { root: [2, 1, 3], k: 2 }, { root: [9, 5, null, 3], k: 1 }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [];
    for (const v of pool.slice(0, 8)) {
      let i = 0;
      while (has(root, i)) i = 2 * i + (v < root[i] ? 1 : 2);
      if (i < 15) root[i] = v;
    }
    const n = root.filter((v) => v).length;
    return { root: Array.from(root, (v) => v ?? null), k: 1 + Math.floor(Math.random() * Math.min(n, 5)) };
  },
  expected({ root, k }) {
    const all = root.filter((v) => v !== null).sort((x, y) => x - y);
    return [all[k - 1], all[all.length - k]];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = nullptr;',
    '    std::set<int> all;',
    '    for (int k = 1 + rand() % 20; k > 0; --k) {',
    '      int v = rand() % 200 - 100;',
    '      if (!all.insert(v).second) continue;',
    '      TreeNode** at = &root;',
    '      while (*at) at = v < (*at)->val ? &(*at)->left : &(*at)->right;',
    '      *at = new TreeNode(v);',
    '    }',
    '    std::vector<int> w(all.begin(), all.end());',
    '    for (int k = 1; k <= (int)w.size(); ++k) if (kthBoth(root, k) != std::vector<int>{w[k - 1], w[w.size() - k]}) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A search tree hands out its values in sorted order, one by one. You can stop as soon as you have enough.',
    uses: [
      { title: 'Rankings', detail: 'Third place from the top, or the tenth cheapest offer: both ask for a value by its rank.' },
      { title: 'Stopping early', detail: 'A walk with its own stack can be left at any moment. That is harder with recursion.' }
    ]
  },
  story: {
    title: 'Count while you walk',
    text: 'The inorder walk of a search tree meets the values from small to large. So walk and count: one, two, three, and the third one is the third smallest. For the third largest, turn the walk around: always the right side first. Then you meet the values from large to small, and count in the same way. In both cases you go home when the count is reached. The rest of the tree does not matter.'
  },
  guessFirst: {
    question: 'In which order does a walk "right side, node, left side" meet the values?',
    choices: ['From large to small', 'From small to large', 'In no fixed order'],
    correctIndex: 0,
    explanation: 'It is the inorder walk turned around.'
  },
  onlyOneNote: 'If each node also stored how many nodes hang below it, you could walk straight down to rank $k$ in $O(h)$. For a plain tree, counting is the way.',
  approaches: [
    {
      id: 'count-inorder',
      name: 'Walk in order and count',
      wasteful: null,
      idea: 'Walk in inorder with your own stack and stop at the $k$-th node. For the largest, swap the two sides.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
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
        'int find(TreeNode* node, int k, bool rightFirst) {',
        '    stack<TreeNode*> open;',
        '    while (true) {',
        '        while (node != nullptr) {',
        '            open.push(node);',
        '            node = rightFirst ? node->right : node->left;',
        '        }',
        '        node = open.top();',
        '        open.pop();',
        '        k--;',
        '        if (k == 0) {',
        '            return node->val;',
        '        }',
        '        node = rightFirst ? node->left : node->right;',
        '    }',
        '}',
        '',
        'vector<int> kthBoth(TreeNode* root, int k) {',
        '    return {find(root, k, false), find(root, k, true)};',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you get the values in sorted order?',
          answer: 'With an inorder walk.',
          choices: [
            { text: 'Left side, node, right side', why: 'In a search tree this gives small to large.', right: true },
            { text: 'Level by level', why: 'That mixes small and large.' },
            { text: 'Node, left side, right side', why: 'Then the root would come first.' }
          ],
          code: ['walk from small to large and stop at the k-th value'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go to the next value and count it.',
          choices: [
            { text: 'Next value, count one', why: 'After $k$ rounds you are there.', right: true },
            { text: 'Find the smallest and delete it', why: 'That destroys the tree.' },
            { text: 'Sort all values', why: 'They come out sorted.' }
          ],
          code: ['repeat:', '  node = the next one in order', '  k = k - 1', '  if k = 0: return node.val'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you reach the next one in order?',
          answer: 'Go left as far as you can, then take the last node back from the stack.',
          choices: [
            { text: 'All the way left, then pop', why: 'The node on top has no unvisited left side.', right: true },
            { text: 'Pop first, then go left', why: 'On its left are smaller ones, which would be missed.' },
            { text: 'Go to the parent', why: 'Nodes do not know their parents.' }
          ],
          code: [plan[3], plan[5], '    go left as long as possible, push each node', '    node = pop from stack, k = k - 1', plan[8], '    node = node.right'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What waits on the stack?',
          answer: 'Nodes whose left side is being visited, but which are not counted yet.',
          choices: [
            { text: 'Nodes still to be counted', why: 'The one on top is the next one.', right: true },
            { text: 'Nodes counted already', why: 'They are taken off for good.' },
            { text: 'All leaves', why: 'Leaves stay there only for a moment.' }
          ],
          code: [plan[3], plan[4], plan[5], '    while node is not null: push node on stack, node = node.left', '    node = pop from stack, k = k - 1', plan[8], '    node = node.right'],
          added: [1, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'What changes for the $k$-th largest?',
          answer: 'Left and right swap their roles.',
          choices: [
            { text: 'The right side comes first', why: 'Then you count from the top.', right: true },
            { text: 'You count to $n - k$', why: 'That would be the $(n-k)$-th smallest, which is off by one, and you do not know $n$.' },
            { text: 'Nothing', why: 'You would get the smallest ones again.' }
          ],
          code: plan,
          added: [0, 1, 3, 6, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the loop need no other end?',
          answer: 'Because $k$ is at most the number of nodes.',
          choices: [
            { text: 'The $k$-th node always exists', why: 'So the loop returns before the stack runs empty.', right: true },
            { text: 'The stack never runs empty', why: 'It would, if $k$ were too large.' },
            { text: 'The tree is endless', why: 'It has $n$ nodes.' }
          ],
          code: plan,
          added: [8]
        }
      ],
      generateSteps({ root, k }) {
        const steps = [];
        const answer = [];
        let asks = 0;
        const find = (rightFirst) => {
          const open = [];
          const seen = [];
          let left = k;
          let node = 0;
          const push = (o) => steps.push({ items: [], graph: draw(root, { active: has(root, node) ? [`t${node}`] : [], done: seen.map((x) => `t${x}`) }), trays: [tray('stack (top at the right)', open.map((x) => root[x])), tray('counted', seen.map((x) => root[x])), ...(answer.length ? [tray('answer', answer)] : [])], vars: { k: left }, ...o });
          const [first, other] = rightFirst ? [2, 1] : [1, 2];
          const word = rightFirst ? 'right' : 'left';
          push({ say: rightFirst ? `Now the ${k === 1 ? 'largest' : `${k}. largest`}: walk with the right side first.` : `First the ${k === 1 ? 'smallest' : `${k}. smallest`}: walk with the left side first.`, pseudoLine: [1, 3, 4], cppLine: [29, 11, 12] });
          for (;;) {
            const added = [];
            while (has(root, node)) {
              open.push(node);
              added.push(root[node]);
              node = 2 * node + first;
            }
            if (added.length) {
              const o = { say: `Go ${word} as far as you can and push ${added.join(', ')}.`, pseudoLine: 6, cppLine: [14, 15, 16] };
              if (asks < 3 && (added.length > 1 || asks < 1)) {
                asks++;
                const top = root[open.at(-1)];
                const others = root.filter((v) => v !== null && v !== top);
                const low = open.length > 1 ? root[open[0]] : others[0];
                o.ask = ask(`Which value is counted next?`, [`${top}`, `It is on top of the stack. Nothing ${rightFirst ? 'larger' : 'smaller'} is left to count.`, true], [low === undefined ? 'None' : `${low}`, low === undefined ? 'There is one value to count.' : 'It is not on top of the stack.'], ['It cannot be known', 'The stack tells you.']);
              }
              push(o);
            }
            node = open.pop();
            seen.push(node);
            left--;
            push({ say: `Take ${root[node]}. It is number ${seen.length}${left ? `, ${left} more to go` : ', and that is the one'}.`, pseudoLine: left ? 7 : [7, 8], cppLine: left ? [18, 19, 20] : [18, 19, 20, 21, 22] });
            if (!left) return root[node];
            node = 2 * node + other;
            if (has(root, node)) push({ say: `Go to its ${rightFirst ? 'left' : 'right'} side, ${root[node]}.`, pseudoLine: 9, cppLine: 24 });
          }
        };
        answer.push(find(false));
        answer.push(find(true));
        steps.push({ items: [], graph: draw(root, { found: answer.map((v) => `t${root.indexOf(v)}`) }), trays: [tray('answer', answer)], vars: {}, say: `Number ${k} from below is ${answer[0]}, number ${k} from above is ${answer[1]}.`, pseudoLine: 1, cppLine: 29, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Counting a node when it is pushed instead of when it is taken off.',
    'Collecting all values first. That works, but needs $O(n)$ space.',
    'Using the same `k` for the second walk after it has been counted down.'
  ],
  quiz: [
    {
      q: 'The tree has $7$ nodes. For which $k$ are both answers the same?',
      choices: [
        { text: '$4$', why: 'Three are smaller and three are larger.', right: true },
        { text: '$7$', why: 'Then you get the largest and the smallest.' },
        { text: 'For no $k$', why: 'With an odd number there is a middle one.' }
      ]
    },
    {
      q: 'How many nodes does the stack hold at most?',
      choices: [
        { text: 'As many as the tree is high', why: 'They all lie on one way down.', right: true },
        { text: '$k$', why: 'For $k = 1$ it may hold a whole edge.' },
        { text: 'All $n$ in every tree', why: 'Only if the tree is a chain.' }
      ]
    },
    {
      q: 'What would the same walk give in a tree without order?',
      choices: [
        { text: 'The $k$-th node in inorder, which need not be the $k$-th smallest', why: 'The order of the values comes from the search tree.', right: true },
        { text: 'The $k$-th smallest', why: 'Small values may stand on the right.' },
        { text: 'An error', why: 'The walk works in any tree.' }
      ]
    }
  ],
  cost: {
    time: '$O(h + k)$',
    timeExplain: 'Down one edge, then $k$ values in order. $h$ is the height.',
    space: '$O(h)$',
    spaceExplain: 'The stack holds nodes of one way down.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/kth-smallest-and-largest-element-in-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/kth-smallest-and-largest-elements-in-a-bst'
  }
};
