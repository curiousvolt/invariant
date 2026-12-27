// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// The input lists the tree row by row: the children of position i are at 2i + 1 and 2i + 2, and null means "no node".
const has = (a, i) => i < a.length && a[i] !== null && a[i] !== undefined;
const draw = (ids, a, more = {}) => ({ layout: 'tree', directed: false, nodes: ids.map((i) => ({ id: `t${i}`, val: a[i] })), edges: ids.filter((i) => i > 0).map((i) => ({ from: `t${(i - 1) >> 1}`, to: `t${i}`, side: i % 2 ? 'L' : 'R' })), ...more });

const plan = [
  'procedure write(node, text):',
  '  if node is null: append "#" to text and return',
  '  append node.val to text',
  '  write(node.left, text)',
  '  write(node.right, text)',
  '',
  'procedure read(text):',
  '  word = take the next word of text',
  '  if word is "#": return null',
  '  node = new node with value word',
  '  node.left = read(text)',
  '  node.right = read(text)',
  '  return node'
];

export default {
  slug: 'serialize-and-de-serialize-bt',
  topic: 'binary-trees',
  title: 'Serialize and De-serialize BT',
  summary: 'Write a binary tree as a single text, and build the same tree again from this text alone. How the text looks is up to you. The result is the tree after writing and reading, shown row by row.',
  defaultInput: { root: [1, 2, 3, null, null, 4, 5] },
  extraInputs: [{ root: [7] }, { root: [] }, { root: [5, 5, 5] }, { root: [1, null, 2, null, null, 3] }],
  makeInput() {
    const root = [Math.floor(Math.random() * 40) - 9];
    for (let i = 1; i < 7; i++) root.push(root[(i - 1) >> 1] !== null && Math.random() < 0.7 ? Math.floor(Math.random() * 40) - 9 : null);
    while (root[root.length - 1] === null) root.pop();
    return { root };
  },
  expected({ root }) {
    return [...root];
  },
  cppTest: [
    '#include <cstdlib>',
    'TreeNode* grow(int depth) { if (!depth || rand() % 4 == 0) return nullptr; TreeNode* x = new TreeNode(rand() % 100 - 50); x->left = grow(depth - 1); x->right = grow(depth - 1); return x; }',
    'bool same(TreeNode* a, TreeNode* b) { if (!a || !b) return a == b; return a->val == b->val && same(a->left, b->left) && same(a->right, b->right); }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) { TreeNode* root = grow(7); if (!same(deserialize(serialize(root)), root)) return 1; }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A tree lives in the memory of one program. How does it get into a file, or to another computer?',
    uses: [
      { title: 'Saving and sending', detail: 'Files and networks carry only a row of characters. Everything with a shape must be written as such a row.' },
      { title: 'Nothing left to guess', detail: 'A good text also tells where something is missing. Then the reader never has to guess.' }
    ]
  },
  story: {
    title: 'Reading a tree aloud',
    text: 'You describe a tree over the phone. You say a node, then its whole left side, then its whole right side. Where there is no node you say "nothing". Your friend draws along. After each node the friend knows: next comes its left side. When that side has ended, the right side comes. Because you say "nothing" out loud, your friend always knows when a side has ended. No word about the shape is needed.'
  },
  guessFirst: {
    question: 'You write only the values in preorder, like $1, 2, 3$. Can the tree be built again?',
    choices: ['It cannot, many trees give the same text', 'It can', 'Only if all values are different'],
    correctIndex: 0,
    explanation: 'The empty places are missing. They say where a side ends.'
  },
  onlyOneNote: 'Writing the tree level by level with a queue works as well. What matters is that empty places are written down.',
  approaches: [
    {
      id: 'preorder-with-gaps',
      name: 'Preorder with marks for empty places',
      wasteful: null,
      idea: 'Write node, left side, right side, and a `#` for each empty place. Read the text in the same order.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <sstream>',
        '#include <string>',
        'using namespace std;',
        '',
        'struct TreeNode {',
        '    int val;',
        '    TreeNode* left;',
        '    TreeNode* right;',
        '    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}',
        '};',
        '',
        'void write(TreeNode* node, string& text) {',
        '    if (node == nullptr) {',
        '        text += "# ";',
        '        return;',
        '    }',
        '    text += to_string(node->val) + " ";',
        '    write(node->left, text);',
        '    write(node->right, text);',
        '}',
        '',
        'TreeNode* read(istringstream& words) {',
        '    string word;',
        '    words >> word;',
        '    if (word == "#") {',
        '        return nullptr;',
        '    }',
        '    TreeNode* node = new TreeNode(stoi(word));',
        '    node->left = read(words);',
        '    node->right = read(words);',
        '    return node;',
        '}',
        '',
        'string serialize(TreeNode* root) {',
        '    string text;',
        '    write(root, text);',
        '    return text;',
        '}',
        '',
        'TreeNode* deserialize(string text) {',
        '    istringstream words(text);',
        '    return read(words);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must the text hold?',
          answer: 'All values, and all places where a child is missing.',
          choices: [
            { text: 'Values and empty places', why: 'Then the shape can be found again.', right: true },
            { text: 'Only the values', why: 'Then the shape is lost.' },
            { text: 'Values and the height', why: 'Many trees have the same values and height.' }
          ],
          code: ['write values and empty places in a fixed order; read in the same order'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats while writing?',
          answer: 'Node, left side, right side, for each part.',
          choices: [
            { text: 'Write the node, then both sides', why: 'Each side is a tree that is written in the same way.', right: true },
            { text: 'Write all leaves', why: 'Inner nodes are needed too.' },
            { text: 'Write from right to left', why: 'It would work too if the reader did the same, but left first is usual.' }
          ],
          code: ['write(node):', '  write its value', '  write(node.left)', '  write(node.right)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The reader has just read a node. What comes next in the text?',
          answer: 'Its whole left side.',
          choices: [
            { text: 'Its left side', why: 'The writer did it in this order.', right: true },
            { text: 'Its right side', why: 'That comes after the left one.' },
            { text: 'Its parent', why: 'It has been read before.' }
          ],
          code: ['write(node):', '  write its value', '  write(node.left)', '  write(node.right)', '', 'read(text):', '  node = the next value', '  node.left = read(text)', '  node.right = read(text)', '  return node'],
          added: [5, 6, 7, 8, 9]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do all calls of `read` share?',
          answer: 'The place in the text.',
          choices: [
            { text: 'How far the text has been read', why: 'Each call takes over where the last one stopped.', right: true },
            { text: 'The number of nodes', why: 'The marks tell when to stop.' },
            { text: 'The parent', why: 'The call returns the node, and the caller hangs it on.' }
          ],
          code: [plan[0], ...plan.slice(2, 8), ...plan.slice(9)],
          added: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'What does the reader do with a `#`?',
          answer: 'Return `null`. This side has ended.',
          choices: [
            { text: 'Return `null`', why: 'An empty place uses only this one word.', right: true },
            { text: 'Skip it and read on', why: 'Then the next value would land on the wrong side.' },
            { text: 'Stop reading for good', why: 'Other sides may still come.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What text does an empty tree give?',
          answer: 'A single `#`.',
          choices: [
            { text: '`#`', why: 'The reader then returns `null`.', right: true },
            { text: 'An empty text', why: 'Then the reader would find no word.' },
            { text: '`0`', why: 'That is a node with the value $0$.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ root }) {
        const steps = [];
        const text = [];
        const stack = [];
        const done = [];
        const all = root.map((_, i) => i).filter((i) => has(root, i));
        let asks = 0;
        const push = (i, o) => steps.push({ items: [], ...(all.length ? { graph: draw(all, root, { active: i !== null && has(root, i) ? [`t${i}`] : [], done: done.map((x) => `t${x}`) }) } : {}), trays: [tray('text', text, text.length ? [text.length - 1] : [])], callStack: [...stack], vars: {}, ...o });
        const write = (i) => {
          const val = has(root, i) ? root[i] : null;
          stack.push(`write(${val})`);
          if (val === null) {
            const o = { say: 'There is no node here.', pseudoLine: [0, 1], cppLine: [11, 12] };
            if (!asks) {
              asks++;
              push(i, { ...o, ask: ask('What is written?', ['#', 'So the reader knows that this side is empty.', true], ['Nothing', 'Then the reader could not tell where a side ends.'], ['0', 'That could be a real value.']) });
            }
            text.push('#');
            push(i, { say: 'Write # for the empty place.', pseudoLine: 1, cppLine: [12, 13, 14] });
          } else {
            text.push(val);
            done.push(i);
            push(i, { say: `Write ${val}. Then its left side, then its right side.`, pseudoLine: [2, 3, 4], cppLine: [16, 17, 18] });
            write(2 * i + 1);
            write(2 * i + 2);
          }
          stack.pop();
        };
        write(0);
        push(null, { say: `The text is ${text.join(' ')}. Now forget the tree and read the text.`, pseudoLine: 6, cppLine: [39, 40, 41] });
        const made = new Map();
        let next = 0;
        const show = (i, o) => steps.push({ items: [], ...(made.size ? { graph: draw([...made.keys()], Array.from({ length: Math.max(...made.keys()) + 1 }, (_, k) => made.get(k)), { active: made.has(i) ? [`t${i}`] : [] }) } : {}), trays: [tray('text', text, next < text.length ? [next] : [])], callStack: [...stack], vars: {}, ...o });
        const read = (i) => {
          stack.push('read(text)');
          const word = text[next];
          const parent = i ? made.get((i - 1) >> 1) : null;
          const place = i ? `${i % 2 ? 'left' : 'right'} child of ${parent}` : 'root';
          const o = { say: `The next word is ${word}. It stands for the ${place}.`, pseudoLine: [6, 7], cppLine: [21, 22, 23] };
          if (asks < 3 && i > 0 && (word === '#' || asks < 2)) {
            asks++;
            o.ask = ask(`What becomes the ${place}?`, word === '#' ? ['Nothing, it stays empty', 'That is what # means.', true] : [`A new node ${word}`, 'The word is a value.', true], word === '#' ? ['The next value in the text', 'It belongs to another place.'] : ['Nothing, it stays empty', 'That would be a #.'], ['A second root', 'There is one root, and it has been read.']);
          }
          show(i, o);
          next++;
          if (word === '#') {
            show(i, { say: `The ${place} stays empty.`, pseudoLine: 8, cppLine: [24, 25] });
          } else {
            made.set(i, word);
            show(i, { say: `Make the node ${word}. Its left side comes next.`, pseudoLine: [9, 10], cppLine: [27, 28] });
            read(2 * i + 1);
            read(2 * i + 2);
          }
          stack.pop();
        };
        read(0);
        const result = made.size ? Array.from({ length: Math.max(...made.keys()) + 1 }, (_, k) => made.get(k) ?? null) : [];
        show(-1, { say: 'The text is used up. The same tree is back.', pseudoLine: made.size ? 12 : 8, cppLine: made.size ? 30 : 25, result });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving out the empty places.',
    'Writing values without anything between them. Then $1, 2$ and $12$ look the same.',
    'Reading in another order than writing.'
  ],
  quiz: [
    {
      q: 'How many `#` does the text of a tree with $n$ nodes hold?',
      choices: [
        { text: '$n + 1$', why: 'There are $2n$ child places, and $n - 1$ of them are used.', right: true },
        { text: '$n$', why: 'A single node has already two empty places.' },
        { text: '$2n$', why: 'Some places hold nodes.' }
      ]
    },
    {
      q: 'Why do equal values cause no trouble here?',
      choices: [
        { text: 'The place in the text says where a value belongs', why: 'Values are never searched for.', right: true },
        { text: 'They are written only once', why: 'Each node writes its own value.' },
        { text: 'They do cause trouble', why: 'That is so when building from two traversals, not here.' }
      ]
    },
    {
      q: 'Which tree does the text `1 # 2 # #` stand for?',
      choices: [
        { text: '$1$ with right child $2$', why: 'The left side of $1$ is empty.', right: true },
        { text: '$1$ with left child $2$', why: 'That would be `1 2 # # #`.' },
        { text: '$2$ with left child $1$', why: 'The first word is the root.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node and each empty place is written once and read once.',
    space: '$O(n)$',
    spaceExplain: 'The text, the new tree and the open calls.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/serialize-and-de-serialize-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/serialize-and-deserialize-a-binary-tree'
  }
};
