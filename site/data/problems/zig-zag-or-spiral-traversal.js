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
  'procedure zigZag(root):',
  '  answer = empty list, leftToRight = true',
  '  if root is null: return answer',
  '  queue = [root]',
  '  while queue is not empty:',
  '    size = number of nodes in queue',
  '    row = list with size empty places',
  '    for i from 0 to size - 1:',
  '      node = take the front of queue',
  '      if leftToRight: row[i] = node.val',
  '      else: row[size - 1 - i] = node.val',
  '      add the children of node to queue',
  '    append row to answer, leftToRight = not leftToRight',
  '  return answer'
];

export default {
  slug: 'zig-zag-or-spiral-traversal',
  topic: 'binary-trees',
  title: 'Zig Zag or Spiral Traversal',
  summary: 'List a binary tree level by level. The first level is read from left to right, the next from right to left, and so on in turn.',
  defaultInput: { root: [1, 2, 3, 4, 5, null, 6] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, null, 2] }, { root: [3, 1, 8] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 11; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.75 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const out = [];
    for (let from = 0, turn = false; from < root.length; from = 2 * from + 1, turn = !turn) {
      const level = root.slice(from, 2 * from + 1).filter((x) => x !== null);
      out.push(turn ? level.reverse() : level);
    }
    return out;
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, size_t d, vector<vector<int>>& w) { if (!x) return; if (w.size() == d) w.push_back({}); w[d].push_back(x->val); walk(x->left, d + 1, w); walk(x->right, d + 1, w); }',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = grow(6);',
    '    vector<vector<int>> want;',
    '    walk(root, 0, want);',
    '    for (size_t d = 1; d < want.size(); d += 2) reverse(want[d].begin(), want[d].end());',
    '    if (zigZag(root) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You walk as always. You only write every other row down from the back.',
    uses: [
      { title: 'Printers and ploughs', detail: 'Going back and forth saves the empty way to the start of the line.' },
      { title: 'Keep the walk, change the writing', detail: 'Often a new task needs only another way of noting down what a known walk finds.' }
    ]
  },
  story: {
    title: 'The seats in the row are known',
    text: 'Think of each level as a row of seats. You know how many people come, for they all stand in the queue. They always come from left to right. In a normal row the first one takes seat $0$. In a reversed row the first one takes the last seat, the second the one before it, and so on. When all are seated, the row reads from right to left. The queue never notices.'
  },
  guessFirst: {
    question: 'The third level holds $4, 5, 6$ from left to right. How is it listed?',
    choices: ['$4, 5, 6$', '$6, 5, 4$', '$4, 6, 5$'],
    correctIndex: 0,
    explanation: 'Levels $1$ and $3$ are read from left to right, level $2$ from right to left.'
  },
  onlyOneNote: 'You can also collect each level as usual and turn every second one around. That is the same amount of work, written in another way.',
  approaches: [
    {
      id: 'fill-from-both-ends',
      name: 'Level by level, filled from either end',
      wasteful: null,
      idea: 'Walk level by level with a queue. The size of the level is known, so each value can be put straight to its place, counted from the left or from the right.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <queue>',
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
        'vector<vector<int>> zigZag(TreeNode* root) {',
        '    vector<vector<int>> answer;',
        '    bool leftToRight = true;',
        '    if (root == nullptr) {',
        '        return answer;',
        '    }',
        '    queue<TreeNode*> line;',
        '    line.push(root);',
        '    while (!line.empty()) {',
        '        int size = (int)line.size();',
        '        vector<int> row(size);',
        '        for (int i = 0; i < size; i++) {',
        '            TreeNode* node = line.front();',
        '            line.pop();',
        '            if (leftToRight) {',
        '                row[i] = node->val;',
        '            } else {',
        '                row[size - 1 - i] = node->val;',
        '            }',
        '            if (node->left != nullptr) {',
        '                line.push(node->left);',
        '            }',
        '            if (node->right != nullptr) {',
        '                line.push(node->right);',
        '            }',
        '        }',
        '        answer.push_back(row);',
        '        leftToRight = !leftToRight;',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is new compared with a usual walk by levels?',
          answer: 'Every second level is written down backwards.',
          choices: [
            { text: 'Every second row is reversed', why: 'The walk itself stays the same.', right: true },
            { text: 'The queue is reversed', why: 'Then the next level would come in a wrong order.' },
            { text: 'Right children come first', why: 'They keep their place.' }
          ],
          code: ['walk level by level; write every second level backwards'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One round per level, and in it one step per node.',
          choices: [
            { text: 'Levels outside, nodes inside', why: 'So you know when a row is complete.', right: true },
            { text: 'Only nodes', why: 'Then you would not see where a level ends.' },
            { text: 'Two walks, one each way', why: 'One walk is enough.' }
          ],
          code: ['while the queue is not empty:', '  take out one level and fill a row'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is done with each node of a level?',
          answer: 'Its value is put into the row, its children into the queue.',
          choices: [
            { text: 'Value to the row, children to the queue', why: 'The children wait for the next round.', right: true },
            { text: 'Value to the queue, children to the row', why: 'The row is for this level.' },
            { text: 'Only the value is noted', why: 'Then the next level would be missing.' }
          ],
          code: ['while the queue is not empty:', '  size = number of nodes in the queue', '  size times: take a node, note its value, add its children'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store beyond the queue?',
          answer: 'The direction, which changes after each level.',
          choices: [
            { text: 'A switch `leftToRight`', why: 'It is turned over after every level.', right: true },
            { text: 'The number of each node', why: 'The place in the row is enough.' },
            { text: 'Two queues', why: 'One is enough when the size is known.' }
          ],
          code: [plan[0], plan[1], plan[3], plan[4], plan[5], plan[6], plan[7], plan[8], '      put its value into row', plan[11], plan[12], plan[13]],
          added: [1, 5, 10, 11]
        },
        {
          label: '5. The decision (condition)',
          question: 'In a reversed row of $5$: where does the first node ($i = 0$) go?',
          answer: 'To place $4$, that is `size - 1 - i`.',
          choices: [
            { text: 'Place $4$', why: 'The first one from the left is the last one in the row.', right: true },
            { text: 'Place $5$', why: 'The places are $0$ to $4$.' },
            { text: 'Place $0$', why: 'That is for a normal row.' }
          ],
          code: [plan[0], plan[1], ...plan.slice(3)],
          added: [8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about an empty tree?',
          answer: 'The answer is an empty list.',
          choices: [
            { text: 'Return the empty list', why: 'There is no level at all.', right: true },
            { text: 'Return one empty row', why: 'There is no first level.' },
            { text: 'Put `null` into the queue', why: 'Reading its value would fail.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const answer = [];
        const done = [];
        let line = [];
        let [dir, asks] = [true, 0];
        let row = null;
        const push = (i, o) => steps.push({ items: [], graph: draw(root, { active: i === null ? [] : [`t${i}`], done: done.map((x) => `t${x}`) }), trays: [tray('queue (front on the left)', line.map((x) => root[x])), ...(row ? [tray('row', row)] : []), tray('answer', answer.map((r) => r.join(' ')))], vars: { direction: dir ? 'left to right' : 'right to left' }, ...o });
        if (!root.length) {
          push(null, { say: 'There is no root.', pseudoLine: 2, cppLine: 14, ask: ask('What is the answer?', ['An empty list', 'There are no levels.', true], ['A list with one empty row', 'There is no first level.'], ['An error', 'An empty tree is allowed.']) });
          push(null, { say: 'The answer is empty.', pseudoLine: 2, cppLine: 15, result: [] });
          return steps;
        }
        line = [0];
        push(null, { say: `Put the root ${root[0]} into the queue. The first row goes from left to right.`, pseudoLine: [1, 3], cppLine: [12, 13, 17, 18] });
        while (line.length) {
          const size = line.length;
          row = Array(size).fill('·');
          const o = { say: `This level has ${size} ${size === 1 ? 'node' : 'nodes'}. Read it from ${dir ? 'left to right' : 'right to left'}.`, pseudoLine: [4, 5, 6], cppLine: [19, 20, 21] };
          if (asks < 3 && (size > 1 || (root.length < 4 && !asks))) {
            asks++;
            o.ask = size > 1 ? ask(`The first node to come is ${root[line[0]]}. The row goes from ${dir ? 'left to right' : 'right to left'} and has ${size} places. Where does it go?`, ['Place 0', dir ? 'The first from the left opens the row.' : `In a reversed row it goes to the last place, ${size - 1}.`, dir], [`Place ${size - 1}`, dir ? 'That is the place in a reversed row.' : 'The first from the left is the last in the row.', !dir], [`Place ${size}`, `The places are 0 to ${size - 1}.`]) : ask('A level with one node. Does the direction matter?', ['It does not', 'One value reads the same both ways.', true], ['It does', 'There is only one place.'], ['The level is skipped', 'Each level gets its row.']);
          }
          push(null, o);
          for (let i = 0; i < size; i++) {
            const x = line.shift();
            const at = dir ? i : size - 1 - i;
            row[at] = root[x];
            done.push(x);
            const kids = [2 * x + 1, 2 * x + 2].filter((k) => has(root, k));
            line.push(...kids);
            push(x, { say: `${root[x]} goes to place ${at}. ${kids.length ? `${kids.map((k) => root[k]).join(' and ')} ${kids.length === 1 ? 'joins' : 'join'} the queue.` : 'It has no children.'}`, pseudoLine: [7, 8, dir ? 9 : 10, 11], cppLine: [22, 23, 24, ...(dir ? [25, 26] : [27, 28]), 30, ...(kids.some((k) => k % 2) ? [31] : []), 33, ...(kids.some((k) => k % 2 === 0) ? [34] : [])] });
          }
          answer.push(row);
          const was = row;
          row = null;
          dir = !dir;
          push(null, { say: `The row ${was.join(', ')} is complete. The direction changes.`, pseudoLine: 12, cppLine: [37, 38] });
        }
        push(null, { say: 'The queue is empty. All levels are listed.', pseudoLine: 13, cppLine: 40, result: answer.map((r) => [...r]) });
        return steps;
      }
    }
  ],
  slips: [
    'Adding the children in reverse order for reversed rows. Then the level below gets mixed up.',
    'Reading the size of the queue inside of the loop, while it is changing.',
    'Forgetting to change the direction.'
  ],
  quiz: [
    {
      q: 'A row has $6$ places and is reversed. Where does the node with $i = 2$ go?',
      choices: [
        { text: 'Place $3$', why: '$6 - 1 - 2 = 3$.', right: true },
        { text: 'Place $4$', why: 'The places start at $0$.' },
        { text: 'Place $2$', why: 'That is for a normal row.' }
      ]
    },
    {
      q: 'What would a list with two open ends (a deque) change?',
      choices: [
        { text: 'You could add values at the front in reversed rows', why: 'Then you need not know the size of the row.', right: true },
        { text: 'The queue would not be needed', why: 'The nodes still have to wait somewhere.' },
        { text: 'Nothing would work any more', why: 'It is another good way.' }
      ]
    },
    {
      q: 'Which levels are the same as in a usual walk by levels?',
      choices: [
        { text: 'The first, third, fifth and so on', why: 'They are read from left to right.', right: true },
        { text: 'All of them', why: 'Every second one is reversed.' },
        { text: 'Only the first', why: 'The direction changes back again.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node enters and leaves the queue once.',
    space: '$O(n)$',
    spaceExplain: 'The queue holds at most about one level, and the answer all nodes.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/zig-zag-or-spiral-traversal',
    blog: null
  }
};
