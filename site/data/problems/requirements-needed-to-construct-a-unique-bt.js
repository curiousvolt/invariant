// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const names = { 1: 'preorder', 2: 'inorder', 3: 'postorder' };
// Two small trees side by side. Each is [root, left child, right child].
const pair = (one, two, more = {}) => {
  const nodes = [];
  const edges = [];
  [one, two].forEach((t, k) => {
    if (!t) return;
    const x = two ? 25 + 50 * k : 50;
    t.forEach((val, i) => {
      if (val === null) return;
      nodes.push({ id: `${k}${i}`, val, x: x + [0, -12, 12][i], y: i ? 75 : 25 });
      if (i) edges.push({ from: `${k}0`, to: `${k}${i}`, label: i === 1 ? 'L' : 'R' });
    });
  });
  return { layout: 'free', directed: false, nodes, edges, ...more };
};
const walk = (t, kind) => ({ 1: [t[0], t[1], t[2]], 2: [t[1], t[0], t[2]], 3: [t[1], t[2], t[0]] })[kind].filter((x) => x !== null);

const plan = [
  'procedure isUnique(a, b):   // 1 = preorder, 2 = inorder, 3 = postorder',
  '  if a = b: return false',
  '  if a != 2 and b != 2: return false',
  '  return true'
];

export default {
  slug: 'requirements-needed-to-construct-a-unique-bt',
  topic: 'binary-trees',
  title: 'Requirements needed to construct a unique BT',
  summary: 'You are given two traversals of a binary tree whose values are all different. $1$ means preorder, $2$ inorder and $3$ postorder. Do the two kinds `a` and `b` always leave only one possible tree?',
  defaultInput: { a: 1, b: 2 },
  extraInputs: [{ a: 1, b: 3 }, { a: 2, b: 3 }, { a: 2, b: 2 }],
  makeInput() {
    return { a: 1 + Math.floor(Math.random() * 3), b: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ a, b }) {
    // Try all trees with two and three nodes: do two different ones give the same pair of traversals?
    const shapes = [[1, 2, null], [1, null, 2], [2, 1, null], [2, null, 1], [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
    return new Set(shapes.map((t) => `${walk(t, a)}|${walk(t, b)}`)).size === shapes.length;
  },
  cppTest: [
    'int main() {',
    '  bool want[3][3] = {{false, true, false}, {true, false, true}, {false, true, false}};',
    '  for (int a = 1; a <= 3; ++a)',
    '    for (int b = 1; b <= 3; ++b)',
    '      if (isUnique(a, b) != want[a - 1][b - 1]) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A tree is lost, and two lists of its nodes are left. Can you bring it back for sure?',
    uses: [
      { title: 'Saving and loading', detail: 'If you store a tree as lists, you must know which lists are enough.' },
      { title: 'One counterexample is enough', detail: 'To show that something is not unique, two small examples that look the same are a full proof.' }
    ]
  },
  story: {
    title: 'Two witnesses',
    text: 'Two witnesses describe the same tree. The preorder witness always names the root first, the postorder witness names it last. Both can tell you who the boss is. But if only one other node is left, neither can say whether it stands to the left or to the right. The inorder witness can: whatever comes before the root is on the left, whatever comes after it is on the right. But alone this witness does not know who the root is. So you need one who knows the root and one who knows the sides.'
  },
  guessFirst: {
    question: 'Preorder is $1, 2$ and postorder is $2, 1$. Is $2$ the left or the right child?',
    choices: ['Left', 'Right', 'You cannot tell'],
    correctIndex: 2,
    explanation: 'Both trees give exactly these two lists.'
  },
  onlyOneNote: 'This is about an idea, not about a clever program. The next two lessons show how to build the tree.',
  approaches: [
    {
      id: 'root-and-sides',
      name: 'One for the root, one for the sides',
      wasteful: null,
      idea: 'Inorder tells the sides, preorder or postorder tells the root. You need both kinds of knowledge.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'bool isUnique(int a, int b) {',
        '    if (a == b) {',
        '        return false;',
        '    }',
        '    if (a != 2 && b != 2) {',
        '        return false;',
        '    }',
        '    return true;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must the two lists tell you together?',
          answer: 'Which node is the root, and which nodes are on which side.',
          choices: [
            { text: 'The root and the two sides', why: 'Then you can go on in the same way in each side.', right: true },
            { text: 'The number of nodes', why: 'Any single list tells you that.' },
            { text: 'The largest value', why: 'Values are only names here.' }
          ],
          code: ['unique = the root is known and the sides are known'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats while a tree is rebuilt?',
          answer: 'Find the root, split into sides, do the same with each side.',
          choices: [
            { text: 'Root, split, then both sides', why: 'So it is enough to look at one round.', right: true },
            { text: 'Compare both lists place by place', why: 'They are in different orders.' },
            { text: 'Try all trees', why: 'There are far too many.' }
          ],
          code: ['find the root', 'split the others into left and right', 'the same for each side'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which traversal tells you the sides?',
          answer: 'Inorder, once you know the root.',
          choices: [
            { text: 'Inorder', why: 'Before the root is left, after it is right.', right: true },
            { text: 'Preorder', why: 'It names the root first, and then left and right follow without a mark between them.' },
            { text: 'Postorder', why: 'It names left and right without a mark between them, then the root.' }
          ],
          code: ['root: from preorder (first) or postorder (last)', 'sides: from inorder (before the root, after the root)'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are the inputs?',
          answer: 'Two kinds, `a` and `b`.',
          choices: [
            { text: 'Two numbers from $1$ to $3$', why: 'Only the kinds matter, not the lists themselves.', right: true },
            { text: 'Two lists', why: 'The question is about all trees at once.' },
            { text: 'A tree', why: 'It is the thing you do not have.' }
          ],
          code: [plan[0], '  return true if inorder and one other kind are given'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Preorder and postorder are given. What is missing?',
          answer: 'The sides.',
          choices: [
            { text: 'The sides', why: 'With a single child you cannot say where it stands.', right: true },
            { text: 'The root', why: 'Both tell you the root.' },
            { text: 'Nothing', why: 'There are two trees with the lists $1, 2$ and $2, 1$.' }
          ],
          code: [plan[0], plan[2], plan[3]],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if both lists are inorder?',
          answer: 'Then you know nothing about the root.',
          choices: [
            { text: 'It is not unique', why: 'The same list twice says no more than once.', right: true },
            { text: 'It is unique, for inorder is there', why: 'Someone must name the root.' },
            { text: 'It is unique if they are equal', why: 'They always are, for it is the same tree.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ a, b }) {
        const steps = [];
        const push = (o) => steps.push({ items: [], trays: [], vars: { a: names[a], b: names[b] }, ...o });
        if (a === b) {
          const [one, two] = a === 2 ? [[1, null, 2], [2, 1, null]] : [[1, 2, null], [1, null, 2]];
          push({ say: `Both lists are ${names[a]}. That is the same list twice.`, graph: pair(one, two), pseudoLine: 1, cppLine: 1, ask: ask(`Here are two trees. What are their ${names[a]} lists?`, [`${walk(one, a).join(', ')} for both`, 'One list fits two trees.', true], [`${walk(one, a).join(', ')} and ${[...walk(one, a)].reverse().join(', ')}`, a === 2 ? 'Read left side, node, right side in both.' : 'With one child it makes no difference on which side it stands.'], ['They cannot be given', 'Just walk through each tree.']) });
          push({ say: `Two different trees, one list. The tree is not unique.`, graph: pair(one, two), trays: [tray(`${names[a]} of both`, walk(one, a))], pseudoLine: 1, cppLine: [1, 2], result: false });
          return steps;
        }
        push({ say: 'The two kinds are different. Is one of them inorder?', graph: pair([1, 2, 3], null), pseudoLine: [1, 2], cppLine: [1, 4], ask: ask(`Given are ${names[a]} and ${names[b]}. Who can tell left from right?`, [a === 2 || b === 2 ? 'The inorder list' : 'Neither of them', a === 2 || b === 2 ? 'What comes before the root is left, what comes after it is right.' : 'Both name the left nodes and the right nodes without a mark between them.', true], [`The ${names[a === 2 ? b : a]} list`, 'It names left and right nodes one after another, without a mark between them.'], ['Both of them', `The ${names[a === 2 ? b : a]} list cannot.`]) });
        if (a !== 2 && b !== 2) {
          const [one, two] = [[1, 2, null], [1, null, 2]];
          push({ say: 'Look at these two trees.', graph: pair(one, two), trays: [tray(`${names[a]} of both`, walk(one, a)), tray(`${names[b]} of both`, walk(one, b))], pseudoLine: 2, cppLine: 4 });
          push({ say: 'Both lists fit both trees. The tree is not unique.', graph: pair(one, two), trays: [tray(`${names[a]} of both`, walk(one, a)), tray(`${names[b]} of both`, walk(one, b))], pseudoLine: 2, cppLine: [4, 5], result: false });
          return steps;
        }
        const other = a === 2 ? b : a;
        const t = [1, 2, 3];
        const lists = (x, y) => [tray(names[other], walk(t, other), x), tray('inorder', walk(t, 2), y)];
        push({ say: `The ${names[other]} list names the root ${other === 1 ? 'first' : 'last'}.`, graph: pair([1, null, null], null, { active: ['00'] }), trays: lists([other === 1 ? 0 : 2], []), pseudoLine: 3, cppLine: 7 });
        push({ say: 'Find this root in the inorder list. Left of it is the left side, right of it the right side.', graph: pair(t, null, { active: ['01', '02'] }), trays: lists([], [0, 2]), pseudoLine: 3, cppLine: 7, ask: ask('Both sides hold more nodes in a larger tree. What then?', ['Do the same again in each side', 'Each side has its own two lists.', true], ['Another list is needed', 'The two lists still hold all that is needed.'], ['The tree is not unique any more', 'Root and sides stay clear on every level.']) });
        push({ say: 'Each step leaves no choice. The tree is unique.', graph: pair(t, null, { done: ['00', '01', '02'] }), trays: lists([], []), pseudoLine: 3, cppLine: 7, result: true });
        return steps;
      }
    }
  ],
  slips: [
    'Thinking that any two different traversals are enough.',
    'Forgetting that the values must be different. With equal values the root cannot be found in the inorder list.',
    'Thinking that inorder alone is enough.'
  ],
  quiz: [
    {
      q: 'For which trees are preorder and postorder enough after all?',
      choices: [
        { text: 'If each node has either two children or none', why: 'Then no single child leaves the side open.', right: true },
        { text: 'If all values are positive', why: 'Values are only names.' },
        { text: 'If the tree has an even number of nodes', why: 'Two nodes are the smallest counterexample.' }
      ]
    },
    {
      q: 'A search tree is given by its preorder alone. Is it unique?',
      choices: [
        { text: 'It is, for sorting gives the inorder list', why: 'In a search tree inorder is sorted.', right: true },
        { text: 'It is not, for one list is never enough', why: 'The rule of the search tree is a second source.' },
        { text: 'Only if it is balanced', why: 'The shape does not matter.' }
      ]
    },
    {
      q: 'Which list tells you the root of the whole tree at its last place?',
      choices: [
        { text: 'Postorder', why: 'Left, right, node.', right: true },
        { text: 'Preorder', why: 'There it is the first.' },
        { text: 'Inorder', why: 'There it is somewhere between the sides.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Two comparisons.',
    space: '$O(1)$',
    spaceExplain: 'Nothing is stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/requirements-needed-to-construct-a-unique-bt',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/trees/requirements-needed-to-construct-a-unique-binary-tree'
  }
};
