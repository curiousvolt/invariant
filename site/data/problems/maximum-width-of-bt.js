// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (a, tags, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i], ...(tags.has(i) ? { tag: `${tags.get(i)}` } : {}) })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure widestLevel(root):',
  '  if root is null: return 0',
  '  best = 0, queue = [(root, 0)]',
  '  while queue is not empty:',
  '    size = number of nodes in queue',
  '    first = place of the front, last = place of the back',
  '    best = max(best, last - first + 1)',
  '    repeat size times:',
  '      (node, place) = take the front of queue',
  '      place = place - first',
  '      if node.left is not null: add (node.left, 2 * place) to queue',
  '      if node.right is not null: add (node.right, 2 * place + 1) to queue',
  '  return best'
];

export default {
  slug: 'maximum-width-of-bt',
  topic: 'binary-trees',
  title: 'Maximum Width of BT',
  summary: 'The width of a level is the number of places from its first node to its last one, with the empty places between them counted. Find the largest width of all levels.',
  defaultInput: { root: [1, 3, 2, 5, 6, null, 9] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [1, 2, 3, 4, null, null, 5, 6, null, null, null, null, null, null, 7] }, { root: [1, null, 2, null, null, 3, 4] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 15; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.65 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    let best = 0;
    for (let from = 0; from < root.length; from = 2 * from + 1) {
      const level = root.slice(from, 2 * from + 1);
      best = Math.max(best, level.findLastIndex((x) => x !== null) - level.findIndex((x) => x !== null) + 1);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, size_t d, long long p, vector<pair<long long, long long>>& w) { if (!x) return; if (w.size() == d) w.push_back({p, p}); w[d].first = min(w[d].first, p); w[d].second = max(w[d].second, p); walk(x->left, d + 1, 2 * p, w); walk(x->right, d + 1, 2 * p + 1, w); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    TreeNode* root = grow(9);',
    '    vector<pair<long long, long long>> w;',
    '    walk(root, 0, 0, w);',
    '    long long want = 0;',
    '    for (auto& l : w) want = max(want, l.second - l.first + 1);',
    '    if (widestLevel(root) != (int)want) return 1;',
    '  }',
    '  TreeNode* top = new TreeNode(0);',
    '  TreeNode* x = top;',
    '  for (int i = 0; i < 500; ++i) { x->right = new TreeNode(i); x = x->right; }',
    '  x->left = new TreeNode(1); x->right = new TreeNode(2);',
    '  if (widestLevel(top) != 2) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Counting nodes is easy. Here the gaps count too, and there may be a huge number of them.',
    uses: [
      { title: 'Places without an array', detail: 'You give each node the place it would have in a full tree, but store only the nodes that exist.' },
      { title: 'Keeping numbers small', detail: 'Taking away a common start keeps numbers from growing without end.' }
    ]
  },
  story: {
    title: 'Numbered seats',
    text: 'Think of a hall where each row has twice as many seats as the row before. Whoever sits on seat $p$ keeps the seats $2p$ and $2p + 1$ in the next row for the two children. If a child is missing, the seat stays empty, but it keeps its number. So the width of a row is easy to find: number of the last person minus number of the first, plus one. You never need to look at the empty seats.'
  },
  guessFirst: {
    question: 'A level holds only two nodes, on places $2$ and $7$. How wide is it?',
    choices: ['$2$', '$6$', '$5$'],
    correctIndex: 1,
    explanation: 'The places $2, 3, 4, 5, 6, 7$ are six.'
  },
  onlyOneNote: 'A recursive walk can do the same if you store the place of the first node of each level.',
  approaches: [
    {
      id: 'number-the-places',
      name: 'Level by level with place numbers',
      wasteful: null,
      idea: 'Give each node its place in its level. The children of place $p$ get $2p$ and $2p + 1$. Compare the first and the last place of each level. Count from $0$ again in each level, so that the numbers stay small.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <queue>',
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
        'int widestLevel(TreeNode* root) {',
        '    if (root == nullptr) {',
        '        return 0;',
        '    }',
        '    long long best = 0;',
        '    queue<pair<TreeNode*, long long>> line;',
        '    line.push({root, 0});',
        '    while (!line.empty()) {',
        '        int size = (int)line.size();',
        '        long long first = line.front().second;',
        '        long long last = line.back().second;',
        '        best = max(best, last - first + 1);',
        '        for (int i = 0; i < size; i++) {',
        '            TreeNode* node = line.front().first;',
        '            long long place = line.front().second - first;',
        '            line.pop();',
        '            if (node->left != nullptr) {',
        '                line.push({node->left, 2 * place});',
        '            }',
        '            if (node->right != nullptr) {',
        '                line.push({node->right, 2 * place + 1});',
        '            }',
        '        }',
        '    }',
        '    return (int)best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the width of a level?',
          answer: 'All places from the first node to the last one, gaps included.',
          choices: [
            { text: 'From first to last node, with gaps', why: 'Gaps outside of them do not count.', right: true },
            { text: 'The number of nodes', why: 'Then gaps would not count.' },
            { text: 'All places the level could have', why: 'Only the part between the two outer nodes counts.' }
          ],
          code: ['for each level: last place - first place + 1; keep the largest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One round for each level.',
          choices: [
            { text: 'Level after level', why: 'Each one has its own width.', right: true },
            { text: 'Column after column', why: 'Width is measured within a level.' },
            { text: 'Leaf after leaf', why: 'Inner nodes count too.' }
          ],
          code: ['for each level:', '  measure its width', '  go on to the next level'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A node stands on place $p$. Where do its children stand?',
          answer: 'On $2p$ and $2p + 1$.',
          choices: [
            { text: '$2p$ and $2p + 1$', why: 'Each node before it keeps two places.', right: true },
            { text: '$p$ and $p + 1$', why: 'Then neighbours would share a place.' },
            { text: '$p - 1$ and $p + 1$', why: 'Those are columns, not places in a level.' }
          ],
          code: ['for each level:', '  width = last place - first place + 1', '  children of place p go to places 2p and 2p + 1 of the next level'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What waits in the queue?',
          answer: 'Nodes together with their places.',
          choices: [
            { text: 'Pairs of node and place', why: 'The front and the back give first and last place.', right: true },
            { text: 'Nodes and `null` for each gap', why: 'There may be far too many gaps.' },
            { text: 'Only the places', why: 'You need the nodes to get to the children.' }
          ],
          code: [plan[0], ...plan.slice(2, 5), '    width = place of the back - place of the front + 1', '    best = max(best, width)', plan[7], '      take (node, place) from the front', '      add its children with places 2 * place and 2 * place + 1', plan[12]],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is `first` taken away from each place?',
          answer: 'So that the numbers do not double with every level.',
          choices: [
            { text: 'To keep the numbers small', why: 'After $64$ levels they would no longer fit. The distances stay the same.', right: true },
            { text: 'To leave out the gaps', why: 'The gaps between the nodes remain.' },
            { text: 'To sort the queue', why: 'It is in the right order already.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [4, 5, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How wide is an empty tree?',
          answer: '$0$',
          choices: [
            { text: '$0$', why: 'There is no level.', right: true },
            { text: '$1$', why: 'That is a single node.' },
            { text: '$-1$', why: 'A width is never negative.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const tags = new Map();
        const done = [];
        let line = [];
        let [best, asks] = [0, 0];
        const push = (i, o, vars = {}) => steps.push({ items: [], graph: draw(root, tags, { active: i === null ? [] : i.map((x) => `t${x}`), done: done.map((x) => `t${x}`) }), trays: [tray('queue: node, place', line.map(([x, p]) => `${root[x]}, ${p}`))], vars: { ...vars, best }, ...o });
        if (!root.length) {
          push(null, { say: 'There is no root.', pseudoLine: 1, cppLine: 14, ask: ask('How wide is an empty tree?', ['0', 'It has no level.', true], ['1', 'That needs a node.'], ['It has no answer', 'The first line covers it.']) });
          push(null, { say: 'The width is 0.', pseudoLine: 1, cppLine: 15, result: 0 });
          return steps;
        }
        line = [[0, 0]];
        tags.set(0, 0);
        push([0], { say: `The root ${root[0]} takes place 0. The small numbers show the places.`, pseudoLine: 2, cppLine: [17, 18, 19] });
        while (line.length) {
          const size = line.length;
          const [first, last] = [line[0][1], line.at(-1)[1]];
          const width = last - first + 1;
          const level = line.map(([x]) => x);
          const o = { say: `This level goes from place ${first} to place ${last}.`, pseudoLine: [3, 4, 5], cppLine: [20, 21, 22, 23] };
          if (asks < 3 && (last > first || (root.length === 1 && !asks) || (2 * done.length + 2 >= root.length && !asks))) {
            asks++;
            const wrong = [...new Set([size, last - first, last, width + 1, width + 2])].filter((x) => x !== width).slice(0, 2);
            o.ask = ask('How wide is it?', [`${width}`, `${last} - ${first} + 1.`, true], ...wrong.map((x) => [`${x}`, x === size ? 'That is the number of nodes, without the gaps.' : x === last - first ? 'Both ends count, so add 1.' : `Count from place ${first} to place ${last}.`]));
          }
          push(level, o, { first, last });
          const old = best;
          best = Math.max(best, width);
          push(level, { say: `The width is ${width}. ${best > old ? `That is the best so far.` : `The best stays ${best}.`}`, pseudoLine: 6, cppLine: 24 }, { first, last });
          for (let k = 0; k < size; k++) {
            const [x, was] = line.shift();
            const p = was - first;
            const kids = [2 * x + 1, 2 * x + 2].filter((c) => has(root, c)).map((c) => [c, 2 * p + (c % 2 ? 0 : 1)]);
            line.push(...kids);
            kids.forEach(([c, q]) => tags.set(c, q));
            done.push(x);
            if (kids.length) push([x], { say: `${root[x]} counts as place ${p}${first ? ` (${was} - ${first})` : ''}. ${kids.map(([c, q]) => `${root[c]} gets place ${q}`).join(', ')}.`, pseudoLine: [7, 8, 9, ...(kids.some(([c]) => c % 2) ? [10] : []), ...(kids.some(([c]) => c % 2 === 0) ? [11] : [])], cppLine: [25, 26, 27, 28, 29, ...(kids.some(([c]) => c % 2) ? [30] : []), 32, ...(kids.some(([c]) => c % 2 === 0) ? [33] : [])] }, { first });
          }
        }
        push(null, { say: `The widest level has width ${best}.`, pseudoLine: 12, cppLine: 37, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the nodes in the queue. That leaves out the gaps.',
    'Letting the places grow without taking away `first`. In a deep tree they no longer fit.',
    'Forgetting the $+ 1$.'
  ],
  quiz: [
    {
      q: 'Is the last level always the widest?',
      choices: [
        { text: 'It is not', why: 'It may hold a single node.', right: true },
        { text: 'It is, for it has the most places', why: 'Only the places between its outer nodes count.' },
        { text: 'It is, if the tree has more than two levels', why: 'Think of one long branch below a wide level.' }
      ]
    },
    {
      q: 'A chain that always goes right has $50$ nodes. How wide is it?',
      choices: [
        { text: '$1$', why: 'Each level has one node.', right: true },
        { text: '$50$', why: 'Width is measured within one level.' },
        { text: '$2^{49}$', why: 'Empty places outside do not count.' }
      ]
    },
    {
      q: 'Why does taking away `first` not change the widths of later levels?',
      choices: [
        { text: 'All places of a level move by the same amount', why: 'The distances stay as they are.', right: true },
        { text: 'The width uses only the last place', why: 'It uses both ends.' },
        { text: '`first` is always $0$', why: 'It is larger when places at the left are empty.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node enters and leaves the queue once. The gaps cost nothing.',
    space: '$O(n)$',
    spaceExplain: 'The queue holds at most about one level.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-width-of-bt',
    blog: null
  }
};
