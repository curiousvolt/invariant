// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const rowOf = (i) => Math.floor(Math.log2(i + 1));
// one column further left for each step to the left, one further right for each step to the right
const colOf = (i) => (i ? colOf((i - 1) >> 1) + (i % 2 ? -1 : 1) : 0);
const draw = (a, more = {}) => {
  const ids = a.map((_, i) => i).filter((i) => has(a, i));
  return { layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i], tag: `${colOf(i)}` })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more };
};

const plan = [
  'procedure verticalOrder(root):',
  '  found = empty list',
  '  visit(root, 0, 0, found)',
  '  sort found by column, then by row, then by value',
  '  answer = one list of values for each column, from left to right',
  '  return answer',
  '',
  'procedure visit(node, row, col, found):',
  '  if node is null: return',
  '  append (col, row, node.val) to found',
  '  visit(node.left, row + 1, col - 1, found)',
  '  visit(node.right, row + 1, col + 1, found)'
];

export default {
  slug: 'vertical-order-traversal',
  topic: 'binary-trees',
  title: 'Vertical Order Traversal',
  summary: 'Give the root column $0$. A left child stands one column further left than its parent, a right child one further right. List the values column by column from left to right, each column from top to bottom. If two nodes share a row and a column, the smaller value comes first.',
  defaultInput: { root: [1, 2, 3, 4, 6, 5, 7] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [3, 9, 20, null, null, 15, 7] }],
  makeInput() {
    const pool = Array.from({ length: 30 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const root = [pool.pop()];
    for (let i = 1; i < 9; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.8 ? pool.pop() : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    const out = [];
    for (let c = -5; c <= 5; c++) {
      const ids = root.map((_, i) => i).filter((i) => has(root, i) && colOf(i) === c);
      if (ids.length) out.push(ids.sort((x, y) => rowOf(x) - rowOf(y) || root[x] - root[y]).map((i) => root[i]));
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    '#include <set>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 5 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'void walk(TreeNode* x, int r, int c, map<int, map<int, multiset<int>>>& w) { if (!x) return; w[c][r].insert(x->val); walk(x->left, r + 1, c - 1, w); walk(x->right, r + 1, c + 1, w); }',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    TreeNode* root = grow(6);',
    '    map<int, map<int, multiset<int>>> w;',
    '    walk(root, 0, 0, w);',
    '    vector<vector<int>> want;',
    '    for (auto& c : w) { want.push_back({}); for (auto& r : c.second) for (int v : r.second) want.back().push_back(v); }',
    '    if (verticalOrder(root) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You look at a tree from above and read it like a table with columns. The tree itself knows nothing of columns.',
    uses: [
      { title: 'Giving things an address', detail: 'Once each node has a row and a column, the rest is only sorting.' },
      { title: 'Drawing trees', detail: 'Programs that draw a tree need such places for each node.' }
    ]
  },
  story: {
    title: 'An address for each node',
    text: 'Tell each node its address on the way down. The root lives in row $0$, column $0$. Whoever goes left subtracts one from the column, whoever goes right adds one, and in both cases the row grows by one. Two nodes can have the same address: one that went left and then right, and one that went right and then left. When all addresses are written down, sort the notes: first by column, then by row, then by value. Now the columns stand side by side.'
  },
  guessFirst: {
    question: 'A node is reached by going right, left, left. In which column is it?',
    choices: ['$-1$', '$1$', '$-3$'],
    correctIndex: 0,
    explanation: '$0 + 1 - 1 - 1 = -1$.'
  },
  onlyOneNote: 'You can also walk level by level and collect in a map from column to values. The rule for equal places still needs some sorting.',
  approaches: [
    {
      id: 'address-and-sort',
      name: 'Note addresses, then sort',
      wasteful: null,
      idea: 'Visit every node and note its column, row and value. Sort the notes and cut the list where a new column begins.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <tuple>',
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
        'void visit(TreeNode* node, int row, int col, vector<tuple<int, int, int>>& found) {',
        '    if (node == nullptr) {',
        '        return;',
        '    }',
        '    found.push_back({col, row, node->val});',
        '    visit(node->left, row + 1, col - 1, found);',
        '    visit(node->right, row + 1, col + 1, found);',
        '}',
        '',
        'vector<vector<int>> verticalOrder(TreeNode* root) {',
        '    vector<tuple<int, int, int>> found;',
        '    visit(root, 0, 0, found);',
        '    sort(found.begin(), found.end());',
        '    vector<vector<int>> answer;',
        '    for (int i = 0; i < (int)found.size(); i++) {',
        '        if (i == 0 || get<0>(found[i]) != get<0>(found[i - 1])) {',
        '            answer.push_back({});',
        '        }',
        '        answer.back().push_back(get<2>(found[i]));',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you need to know of each node?',
          answer: 'Its column, its row and its value.',
          choices: [
            { text: 'Column, row and value', why: 'These three decide its place in the answer.', right: true },
            { text: 'Only its value', why: 'Then you would not know where it stands.' },
            { text: 'Its parent', why: 'The address is enough.' }
          ],
          code: ['note column, row and value of each node, then sort'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Each node is visited once and gets its address.',
          choices: [
            { text: 'One visit per node', why: 'In any order, for the sorting comes later.', right: true },
            { text: 'One walk per column', why: 'You do not know the columns in advance.' },
            { text: 'One walk per level', why: 'It is possible, but not needed.' }
          ],
          code: ['visit every node: note its address', 'sort the notes', 'cut them into columns'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What address does the left child get?',
          answer: 'Row plus one, column minus one.',
          choices: [
            { text: '`row + 1`, `col - 1`', why: 'One down and one to the left.', right: true },
            { text: '`row + 1`, `col + 1`', why: 'That is the right child.' },
            { text: '`row`, `col - 1`', why: 'A child stands one row lower.' }
          ],
          code: ['visit(node, row, col):', '  note (col, row, node.val)', '  visit(node.left, row + 1, col - 1)', '  visit(node.right, row + 1, col + 1)', 'sort the notes', 'cut them into columns'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'A list of notes, one for each node.',
          choices: [
            { text: 'One list of all notes', why: 'The order comes from sorting.', right: true },
            { text: 'One list for each column', why: 'That also works, but then you must sort within them.' },
            { text: 'Only the current column', why: 'Then nothing would be noted down.' }
          ],
          code: [plan[0], plan[1], plan[2], '  sort found', '  cut found into columns', '', plan[7], ...plan.slice(9)],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'In which order of importance are the notes sorted?',
          answer: 'Column, then row, then value.',
          choices: [
            { text: 'Column, row, value', why: 'The columns come first, then from top to bottom, then the smaller value.', right: true },
            { text: 'Row, column, value', why: 'That gives levels, not columns.' },
            { text: 'Value, column, row', why: 'Then all values would be sorted.' }
          ],
          code: [...plan.slice(0, 8), ...plan.slice(9)],
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Where does the walk stop?',
          answer: 'At missing nodes. They get no note.',
          choices: [
            { text: 'At `null`', why: 'So an empty tree gives an empty answer.', right: true },
            { text: 'At the leaves', why: 'They must be noted too.' },
            { text: 'At column $0$', why: 'The walk passes it many times.' }
          ],
          code: plan,
          added: [8]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const found = [];
        const done = [];
        let asks = 0;
        const show = (i) => `(${colOf(i)}, ${rowOf(i)}, ${root[i]})`;
        const push = (i, o, more = []) => steps.push({ items: [], graph: draw(root, { active: i === null ? [] : [`t${i}`], done: done.map((x) => `t${x}`) }), trays: [tray('found: column, row, value', found.map(show)), ...more], vars: {}, ...o });
        push(null, { say: 'Small numbers beside the nodes show their columns. Nothing is noted yet.', pseudoLine: [1, 2], cppLine: [22, 23] });
        if (!root.length) push(null, { say: 'There is no node.', pseudoLine: 8, cppLine: [13, 14], ask: ask('How many columns has an empty tree?', ['0', 'Without nodes there are no columns.', true], ['1', 'Column 0 belongs to the root, and there is none.'], ['It cannot be said', 'It can: nothing is noted.']) });
        const visit = (i) => {
          if (!has(root, i)) return;
          const [r, c] = [rowOf(i), colOf(i)];
          if (asks < 2 && i > 0) {
            asks++;
            const p = (i - 1) >> 1;
            push(i, { say: `${root[i]} is the ${i % 2 ? 'left' : 'right'} child of ${root[p]}, which has row ${rowOf(p)}, column ${colOf(p)}.`, pseudoLine: i % 2 ? 10 : 11, cppLine: i % 2 ? 17 : 18, ask: ask(`What is the address of ${root[i]}?`, [`Row ${r}, column ${c}`, `One row down, one column to the ${i % 2 ? 'left' : 'right'}.`, true], [`Row ${r}, column ${c + (i % 2 ? 2 : -2)}`, `That is the ${i % 2 ? 'right' : 'left'} child.`], [`Row ${r - 1}, column ${c}`, 'A child stands one row lower.']) });
          }
          found.push(i);
          done.push(i);
          push(i, { say: `Note ${root[i]}: column ${c}, row ${r}.`, pseudoLine: 9, cppLine: 16 });
          visit(2 * i + 1);
          visit(2 * i + 2);
        };
        visit(0);
        found.sort((x, y) => colOf(x) - colOf(y) || rowOf(x) - rowOf(y) || root[x] - root[y]);
        const answer = [];
        found.forEach((i, k) => {
          if (!k || colOf(i) !== colOf(found[k - 1])) answer.push([]);
          answer.at(-1).push(root[i]);
        });
        const clash = found.findIndex((i, k) => k && colOf(i) === colOf(found[k - 1]) && rowOf(i) === rowOf(found[k - 1]));
        const o = { say: 'Sort the notes by column, then by row, then by value.', pseudoLine: 3, cppLine: 24 };
        if (clash > 0) o.ask = ask(`${root[found[clash - 1]]} and ${root[found[clash]]} have the same row and column. Which one comes first?`, [`${root[found[clash - 1]]}`, 'The smaller value goes first.', true], [`${root[found[clash]]}`, 'It is the larger one.'], ['They share one place', 'Both must be listed.']);
        else if (root.length === 1) o.ask = ask('There is one note. How many columns are there?', ['1', 'Only column 0.', true], ['0', 'The root stands in column 0.'], ['2', 'One node has one column.']);
        push(null, o);
        push(null, { say: `Cut where a new column begins: ${answer.length} ${answer.length === 1 ? 'column' : 'columns'}.`, pseudoLine: 4, cppLine: answer.length ? [25, 26, 27, 28, 30] : [25, 26] }, [tray('answer', answer.map((c) => c.join(' ')))]);
        push(null, { say: answer.length ? `From left to right: ${answer.map((c) => c.join(', ')).join(' | ')}.` : 'The answer is empty.', pseudoLine: 5, cppLine: 32, result: answer }, [tray('answer', answer.map((c) => c.join(' ')))]);
        return steps;
      }
    }
  ],
  slips: [
    'Sorting only by column. Then nodes from different rows get mixed up.',
    'Forgetting that two nodes can share the same place.',
    'Using negative columns as places in an array.'
  ],
  quiz: [
    {
      q: 'Which two nodes always share a column with their grandparent?',
      choices: [
        { text: 'Left-right and right-left grandchildren', why: 'One step each way cancels out.', right: true },
        { text: 'Left-left and right-right grandchildren', why: 'They are two columns away.' },
        { text: 'All grandchildren', why: 'Two of the four are two columns away.' }
      ]
    },
    {
      q: 'How many columns can a tree with $n$ nodes have at most?',
      choices: [
        { text: '$n$', why: 'A chain that always goes left has one column per node.', right: true },
        { text: '$2n$', why: 'Each column needs at least one node.' },
        { text: 'As many as it has levels', why: 'With branches to both sides there can be more columns than levels.' }
      ]
    },
    {
      q: 'Why does the order of the visits not matter?',
      choices: [
        { text: 'The sorting afterwards sets the order', why: 'Every note holds all that is needed.', right: true },
        { text: 'All values are different', why: 'Even equal values would work.' },
        { text: 'It does matter', why: 'Try the right child first: the notes are the same.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'The visits take $O(n)$, the sorting takes the most.',
    space: '$O(n)$',
    spaceExplain: 'One note for each node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/vertical-order-traversal',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/vertical-order-traversal-of-a-binary-tree'
  }
};
