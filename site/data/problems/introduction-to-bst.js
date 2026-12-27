// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// Draw one tree that has this inorder list: the middle value becomes the root, and so on in each half.
const draw = (list, more = {}) => {
  const nodes = [];
  const edges = [];
  const put = (from, to, parent, side) => {
    if (from > to) return;
    const mid = (from + to) >> 1;
    nodes.push({ id: `t${mid}`, val: list[mid] });
    if (parent !== null) edges.push({ from: `t${parent}`, to: `t${mid}`, side });
    put(from, mid - 1, mid, 'L');
    put(mid + 1, to, mid, 'R');
  };
  put(0, list.length - 1, null, '');
  return { layout: 'tree', directed: false, nodes, edges, ...more };
};

const plan = [
  'procedure canBeSearchTree(inorder):',
  '  for i from 1 to n - 1:',
  '    if inorder[i] <= inorder[i - 1]: return false',
  '  return true'
];

export default {
  slug: 'introduction-to-bst',
  topic: 'bst',
  title: 'Introduction to BST',
  summary: 'In a binary search tree every value in the left side of a node is smaller than the node, and every value in the right side is larger. You are given the inorder list (left side, node, right side) of a binary tree. Can the tree be a search tree?',
  defaultInput: { inorder: [1, 3, 4, 6, 7, 8] },
  extraInputs: [{ inorder: [2, 4, 3, 6, 7] }, { inorder: [5] }, { inorder: [2, 2] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const inorder = pool.slice(0, 1 + Math.floor(Math.random() * 7)).sort((x, y) => x - y);
    if (inorder.length > 1 && Math.random() < 0.5) {
      const k = Math.floor(Math.random() * (inorder.length - 1));
      [inorder[k], inorder[k + 1]] = [inorder[k + 1], inorder[k]];
    }
    return { inorder };
  },
  expected({ inorder }) {
    return JSON.stringify([...new Set(inorder)].sort((x, y) => x - y)) === JSON.stringify(inorder);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    std::vector<int> a(1 + rand() % 6);',
    '    for (int& x : a) x = rand() % 12;',
    '    std::set<int> s(a.begin(), a.end());',
    '    if (canBeSearchTree(a) != (std::vector<int>(s.begin(), s.end()) == a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A search tree is a sorted list that you can walk down like a flight of stairs.',
    uses: [
      { title: 'Finding fast', detail: 'At each node you know on which side to go on. So you skip the other side as a whole.' },
      { title: 'Sorted and easy to change', detail: 'In a sorted array, a new value makes many others move. In a tree it only needs a new node.' }
    ]
  },
  story: {
    title: 'Smaller to the left',
    text: 'At each node stands a guard with a number. Whoever has a smaller number must go left, whoever has a larger one must go right. So all small ones end up on the left and all large ones on the right, at every node of the tree. Now walk through it: first everything on the left, then the guard, then everything on the right. You meet the numbers from small to large. That is a quick test: if the walk is not sorted, someone stands on the wrong side.'
  },
  guessFirst: {
    question: 'A root $8$ has the left child $3$, and $3$ has the right child $10$. Is it a search tree?',
    choices: ['It is not', 'It is, for $10$ is larger than $3$', 'It is, for $3$ is smaller than $8$'],
    correctIndex: 0,
    explanation: '$10$ is in the left side of $8$, but it is larger. The rule is about whole sides, not just children.'
  },
  onlyOneNote: 'If you have the tree itself and not its inorder list, there is a direct test. It has its own lesson: check if a tree is a BST.',
  approaches: [
    {
      id: 'inorder-rises',
      name: 'Check that inorder rises',
      wasteful: null,
      idea: 'The inorder list of a search tree always rises. Compare each value with the one before it.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool canBeSearchTree(vector<int> inorder) {',
        '    for (int i = 1; i < (int)inorder.size(); i++) {',
        '        if (inorder[i] <= inorder[i - 1]) {',
        '            return false;',
        '        }',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the inorder list of a search tree look like?',
          answer: 'It is sorted, from small to large.',
          choices: [
            { text: 'Sorted from small to large', why: 'All smaller ones come before a node, all larger ones after it.', right: true },
            { text: 'Sorted from large to small', why: 'The small ones are on the left, and left comes first.' },
            { text: 'Any order', why: 'Then the rule would be broken somewhere.' }
          ],
          code: ['search tree = the inorder list rises'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One look at each neighbouring pair.',
          choices: [
            { text: 'Compare neighbours, from left to right', why: 'If all neighbours rise, the whole list rises.', right: true },
            { text: 'Compare every pair', why: 'That is more than you need.' },
            { text: 'Sort the list', why: 'You only have to check it.' }
          ],
          code: ['for each value but the first:', '  compare it with the one before'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A value is smaller than the one before it. What does that mean?',
          answer: 'Two nodes stand in the wrong order. It is no search tree.',
          choices: [
            { text: 'It is no search tree', why: 'One break is enough.', right: true },
            { text: 'Look at the next pair', why: 'Nothing later can repair it.' },
            { text: 'Swap the two', why: 'You are asked about this tree, not another one.' }
          ],
          code: ['for each value but the first:', '  if it is not larger than the one before: return false', 'return true'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the place `i`.',
          choices: [
            { text: 'The place `i`', why: 'The value before is at `i - 1`.', right: true },
            { text: 'The largest value so far', why: 'As long as the list rises, it is the one before.' },
            { text: 'The tree', why: 'The list is enough.' }
          ],
          code: [plan[0], plan[1], '    if the value at i is not larger than the one before: return false', plan[3]],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why `<=` and not `<`?',
          answer: 'Equal values are not allowed either.',
          choices: [
            { text: 'Each side must be strictly smaller or larger', why: 'So two equal values break the rule.', right: true },
            { text: 'It makes no difference', why: 'It does for the list $2, 2$.' },
            { text: 'To stop at the end', why: 'The loop does that.' }
          ],
          code: plan,
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about a tree with one node?',
          answer: 'It is a search tree. The loop does not run.',
          choices: [
            { text: '`true`', why: 'There is nobody on a wrong side.', right: true },
            { text: '`false`', why: 'Nothing breaks the rule.' },
            { text: 'It needs its own line', why: 'The loop starts at $1$ and ends at once.' }
          ],
          code: plan,
          added: [1, 3]
        }
      ],
      generateSteps({ inorder }) {
        const steps = [];
        const n = inorder.length;
        const push = (on, o) => steps.push({ items: inorder.map((val, id) => ({ id, val })), compare: on, graph: draw(inorder, { active: on.map((i) => `t${i}`) }), vars: {}, ...o });
        const top = (n - 1) >> 1;
        if (n === 1) push([], { say: 'The tree is a single node.', pseudoLine: [0, 1], cppLine: [3, 4], ask: ask('Can it be a search tree?', ['It can', 'Nobody stands on a wrong side.', true], ['It cannot', 'Nothing breaks the rule.'], ['It depends on the value', 'There is nothing to compare it with.']) });
        else push([], { say: `The list and one tree that has it as its inorder. Everything before ${inorder[top]} is on its left, everything after it on its right.`, pseudoLine: 0, cppLine: 3 });
        let asks = 0;
        for (let i = 1; i < n; i++) {
          const bad = inorder[i] <= inorder[i - 1];
          const o = { say: `Compare ${inorder[i - 1]} and ${inorder[i]}.`, pseudoLine: [1, 2], cppLine: [4, 5] };
          if (asks < 1 || (bad && asks < 3)) {
            asks++;
            o.ask = ask('What does this pair tell you?', ['The order is right so far', bad ? `${inorder[i]} is not larger than ${inorder[i - 1]}.` : `${inorder[i]} is larger than ${inorder[i - 1]}.`, !bad], ['It is no search tree', bad ? `${inorder[i]} is not larger than ${inorder[i - 1]}, though it comes later.` : 'The values rise, as they should.', bad], ['It is surely a search tree', bad ? 'The order is broken here.' : 'The other pairs must rise too.']);
          }
          push([i - 1, i], o);
          if (bad) {
            push([i - 1, i], { say: `${inorder[i]} comes after ${inorder[i - 1]} but is not larger. No search tree has this list.`, pseudoLine: 2, cppLine: [5, 6], result: false });
            return steps;
          }
        }
        push([], { say: 'The list rises all the way. It can be a search tree.', pseudoLine: 3, cppLine: 9, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Checking only each node against its children. A value further down can still be on the wrong side.',
    'Allowing equal values.',
    'Thinking that a search tree is always balanced. It can be a long chain.'
  ],
  quiz: [
    {
      q: 'Where is the smallest value of a search tree?',
      choices: [
        { text: 'At the end of the way that always goes left', why: 'There nothing is on the left any more.', right: true },
        { text: 'At the root', why: 'Only if the root has no left side.' },
        { text: 'On the lowest level', why: 'The left way may end earlier.' }
      ]
    },
    {
      q: 'You insert $1, 2, 3, 4$ in this order into an empty search tree. What do you get?',
      choices: [
        { text: 'A chain to the right', why: 'Each value is larger than all before.', right: true },
        { text: 'A tree with two levels', why: 'The values are not moved to balance the tree.' },
        { text: 'A chain to the left', why: 'Larger values go to the right.' }
      ]
    },
    {
      q: 'How long does a search take at most in a tree of height $h$?',
      choices: [
        { text: 'About $h$ steps', why: 'One step down for each level.', right: true },
        { text: 'About $n$ steps in every tree', why: 'That is so only for a chain.' },
        { text: 'One step', why: 'The value may be deep down.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One look at each neighbouring pair.',
    space: '$O(1)$',
    spaceExplain: 'Only the place in the list.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-to-bst',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search-trees/binary-search-tree'
  }
};
