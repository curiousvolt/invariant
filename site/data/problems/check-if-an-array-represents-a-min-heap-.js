// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The children of position i are at 2i + 1 and 2i + 2. The list and the tree show the same values.
const draw = (a, more = {}) => ({ layout: 'tree', directed: false, nodes: a.map((val, i) => ({ id: `t${i}`, val })), edges: a.map((_, i) => i).slice(1).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });

const plan = [
  'procedure isMinHeap(nums):',
  '  for i from 1 to n - 1:',
  '    parent = (i - 1) / 2',
  '    if nums[parent] > nums[i]: return false',
  '  return true'
];

export default {
  slug: 'check-if-an-array-represents-a-min-heap-',
  topic: 'heaps',
  title: 'Check if an array represents a min heap',
  summary: 'A list is a min-heap if no value is larger than its children. The children of position $i$ are at $2i + 1$ and $2i + 2$. Check whether a list is one.',
  defaultInput: { nums: [2, 4, 3, 9, 5, 7, 1] },
  extraInputs: [{ nums: [1, 3, 2, 7, 4, 2] }, { nums: [5] }, { nums: [3, 1] }],
  makeInput() {
    const nums = Array.from({ length: 1 + Math.floor(Math.random() * 8) }, () => 1 + Math.floor(Math.random() * 20)).sort((x, y) => x - y);
    if (nums.length > 1 && Math.random() < 0.6) {
      const [x, y] = nums.map((_, i) => i).sort(() => Math.random() - 0.5);
      [nums[x], nums[y]] = [nums[y], nums[x]];
    }
    return { nums };
  },
  expected({ nums }) {
    return nums.every((x, i) => [2 * i + 1, 2 * i + 2].every((c) => c >= nums.length || x <= nums[c]));
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 20000; ++t) {',
    '    vector<int> a(rand() % 7);',
    '    for (int& x : a) x = rand() % 9;',
    '    if (t % 2) make_heap(a.begin(), a.end(), [](int x, int y) { return x > y; });',
    '    if (isMinHeap(a) != is_heap(a.begin(), a.end(), [](int x, int y) { return x > y; })) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A plain list can be a tree in disguise. You only have to know where the children stand.',
    uses: [
      { title: 'Testing your own heap', detail: 'After insert or remove, this short check shows whether everything is still in order.' },
      { title: 'Looking up instead of down', detail: 'Each node has up to two children but only one parent. Asking from below saves a case.' }
    ]
  },
  story: {
    title: 'Ask upwards',
    text: 'Each person in the tree has exactly one boss, except for the one at the top. So go through the list and ask each one: "Is your boss larger than you?" If someone nods, it is no min-heap, and you can stop. If nobody complains, every boss has been checked by the whole team below. You need not ask the bosses themselves whether they have one child or two.'
  },
  guessFirst: {
    question: 'Where is the parent of position $6$?',
    choices: ['At position $2$', 'At position $3$', 'At position $5$'],
    correctIndex: 0,
    explanation: '$(6 - 1) / 2 = 2$, rounded down.'
  },
  onlyOneNote: 'You can also go through the parents and compare each with its one or two children. It is the same work with more cases.',
  approaches: [
    {
      id: 'ask-the-parent',
      name: 'Compare each value with its parent',
      wasteful: null,
      idea: 'Every position but the first has a parent at $(i - 1) / 2$. If one parent is larger, the answer is no.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool isMinHeap(vector<int> nums) {',
        '    for (int i = 1; i < (int)nums.size(); i++) {',
        '        int parent = (i - 1) / 2;',
        '        if (nums[parent] > nums[i]) {',
        '            return false;',
        '        }',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must hold for each value?',
          answer: 'Its parent is not larger.',
          choices: [
            { text: 'The parent is not larger', why: 'If that holds for all, it is a min-heap.', right: true },
            { text: 'The neighbour is not smaller', why: 'Neighbours in the list need not be ordered.' },
            { text: 'It is smaller than its parent', why: 'That is the rule of a max-heap.' }
          ],
          code: ['no value may have a larger parent'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One check for each value that has a parent.',
          choices: [
            { text: 'All positions from $1$ on', why: 'Position $0$ is the top and has no parent.', right: true },
            { text: 'All positions from $0$ on', why: 'The top has nobody above it.' },
            { text: 'Only the leaves', why: 'Mistakes can be further up.' }
          ],
          code: ['for each position but the first:', '  compare it with its parent'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A parent is larger than its child. What then?',
          answer: 'It is no min-heap. Stop.',
          choices: [
            { text: 'Return `false`', why: 'One mistake is enough.', right: true },
            { text: 'Swap them', why: 'You only check, you do not repair.' },
            { text: 'Look at the other child', why: 'It cannot change the answer.' }
          ],
          code: ['for each position but the first:', '  if its parent is larger: return false', 'return true'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The position `i` and the position of its parent.',
          choices: [
            { text: '`i` and `parent`', why: 'Both are positions in the list.', right: true },
            { text: 'The smallest value so far', why: 'Only parent and child are compared.' },
            { text: 'The tree with pointers', why: 'The list is the tree.' }
          ],
          code: [plan[0], plan[1], '    parent = the position above i', plan[3], plan[4]],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is the position of the parent?',
          answer: '$(i - 1) / 2$, rounded down.',
          choices: [
            { text: '`(i - 1) / 2`', why: 'It turns $2p + 1$ and $2p + 2$ both back into $p$.', right: true },
            { text: '`i / 2`', why: 'That is right only if the list starts at $1$.' },
            { text: '`i - 1`', why: 'That is the neighbour.' }
          ],
          code: plan,
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Is a list with one value a min-heap?',
          answer: 'It is. The loop does not run.',
          choices: [
            { text: '`true`', why: 'There is no parent that could be larger.', right: true },
            { text: '`false`', why: 'Nothing breaks the rule.' },
            { text: 'It needs its own line', why: 'The loop starts at $1$ and ends at once.' }
          ],
          code: plan,
          added: [1, 4]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const n = nums.length;
        const done = [];
        let asks = 0;
        const push = (on, o) => steps.push({ items: nums.map((val, id) => ({ id, val })), compare: on, graph: draw(nums, { active: on.map((i) => `t${i}`), done: done.map((i) => `t${i}`) }), vars: {}, ...o });
        if (n === 1) push([], { say: 'The list has one value.', pseudoLine: [0, 1], cppLine: [3, 4], ask: ask('Is it a min-heap?', ['It is', 'There is no parent that could be larger.', true], ['It is not', 'Nothing breaks the rule.'], ['It depends on the value', 'There is nothing to compare it with.']) });
        else push([], { say: 'The list as a tree. The top has no parent, so start at position 1.', pseudoLine: [0, 1], cppLine: [3, 4] });
        for (let i = 1; i < n; i++) {
          const p = (i - 1) >> 1;
          const bad = nums[p] > nums[i];
          if (asks < 1 && (i > 2 || i === n - 1)) {
            asks++;
            const v = [i - 1, i >> 1, p + 1, p + 2].filter((x, k, all) => x !== p && all.indexOf(x) === k).slice(0, 2);
            push([i], { say: `Position ${i} holds ${nums[i]}.`, pseudoLine: [1, 2], cppLine: [4, 5], vars: { i }, ask: ask('At which position is its parent?', [`${p}`, `(${i} - 1) / 2, rounded down.`, true], ...v.map((x) => [`${x}`, `The children of position ${x} are at ${2 * x + 1} and ${2 * x + 2}.`])) });
          }
          const o = { say: `Position ${i} holds ${nums[i]}. Its parent at ${p} holds ${nums[p]}.`, pseudoLine: [2, 3], cppLine: [5, 6], vars: { i, parent: p } };
          if (asks < 3 && (bad || asks > 0)) {
            asks++;
            o.ask = ask('Is this pair in order?', ['It is', bad ? `${nums[p]} is larger than ${nums[i]}.` : `${nums[p]} is not larger than ${nums[i]}.`, !bad], ['It is not', bad ? `${nums[p]} is larger than ${nums[i]}.` : `${nums[p]} is not larger than ${nums[i]}.`, bad], ['Only the other child can tell', 'Each pair counts by itself.']);
          }
          push([p, i], o);
          if (bad) {
            push([p, i], { say: `${nums[p]} stands above ${nums[i]}, but is larger. It is no min-heap.`, pseudoLine: 3, cppLine: [6, 7], vars: { i, parent: p }, result: false });
            return steps;
          }
          done.push(i);
        }
        push([], { say: 'No value has a larger parent. It is a min-heap.', pseudoLine: 4, cppLine: 10, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing neighbours in the list. A heap is not sorted.',
    'Using `i / 2` as the parent when positions start at $0$.',
    'Not allowing equal values. A child may be equal to its parent.'
  ],
  quiz: [
    {
      q: 'Can a list be a min-heap and a max-heap at once?',
      choices: [
        { text: 'It can, if all values are equal', why: 'Then no parent is larger or smaller than its child.', right: true },
        { text: 'It never can', why: 'Think of $5, 5, 5$.' },
        { text: 'It can, if it is sorted', why: 'A list that rises is only a min-heap.' }
      ]
    },
    {
      q: 'Where can the largest value of a min-heap stand?',
      choices: [
        { text: 'In a leaf', why: 'If all values differ, nothing below it could be larger or equal.', right: true },
        { text: 'At the top', why: 'There stands the smallest.' },
        { text: 'Always at the last position', why: 'It can be any leaf.' }
      ]
    },
    {
      q: 'The position of a node is $7$. Where are its children?',
      choices: [
        { text: '$15$ and $16$', why: '$2 \\cdot 7 + 1$ and $2 \\cdot 7 + 2$.', right: true },
        { text: '$14$ and $15$', why: 'That is for lists that start at $1$.' },
        { text: '$8$ and $9$', why: 'Those are its neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One comparison per value.',
    space: '$O(1)$',
    spaceExplain: 'Two positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-an-array-represents-a-min-heap-',
    blog: null
  }
};
