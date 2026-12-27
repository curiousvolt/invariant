// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertBefore(given, x):',
  '  left = given.prev',
  '  node = new node with x',
  '  node.prev = left',
  '  node.next = given',
  '  left.next = node',
  '  given.prev = node'
];

export default {
  slug: 'insert-before-given-node-in-dll',
  topic: 'linked-list',
  title: 'Insert Before Given Node in Doubly Linked List',
  summary: 'You are handed a node of a doubly linked list, and nothing else. Put a new node with the value $x$ right before it. The given node is never the head. In this lesson the place $p$ (counted from $0$) only says which node you are handed.',
  defaultInput: { head: [5, 8, 3], p: 2, x: 6 },
  extraInputs: [{ head: [1, 2], p: 1, x: 7 }, { head: [6, 4, 9], p: 1, x: 5 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 2 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, n), p: 1 + Math.floor(Math.random() * (n - 1)), x: pool[n] };
  },
  expected({ head, p, x }) {
    return [...head.slice(0, p), x, ...head.slice(p)];
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 2; n < 9; ++n) for (int p = 1; p < n; ++p) {',
    '    vector<Node*> all;',
    '    vector<int> want;',
    '    for (int i = 0; i < n; ++i) {',
    '      all.push_back(new Node(i));',
    '      if (i) { all[i]->prev = all[i - 1]; all[i - 1]->next = all[i]; }',
    '      if (i == p) want.push_back(77);',
    '      want.push_back(i);',
    '    }',
    '    insertBefore(all[p], 77);',
    '    Node* q = all[0];',
    '    Node* before = nullptr;',
    '    for (int v : want) { if (!q || q->val != v || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'No walk and no test. Four arrows, and all four always exist.',
    uses: [
      { title: 'Insert here', detail: 'An editor puts a new line above the one where you stand. It does not count lines from the top.' },
      { title: 'Working at a known place', detail: 'If a program keeps an arrow to a node, changes around it cost the same in a short and in a long list.' }
    ]
  },
  story: {
    title: 'Excuse me, may I?',
    text: 'You go straight to a child in the middle of the row and want to stand on its left. You ask: whose hand are you holding there? Then you give one hand to that child and one to the child you asked, and both take yours. Nobody else in the row even notices. Since the child you asked is not the first, there is always somebody on its left.'
  },
  guessFirst: {
    question: 'Which arrow of the given node changes?',
    choices: ['`next`', '`prev`', 'Both'],
    correctIndex: 1,
    explanation: 'The new node becomes its left neighbour. On the right nothing changes.'
  },
  onlyOneNote: 'In a singly linked list you would have to search the node before from the head. Here the given node tells you.',
  approaches: [
    {
      id: 'ask-the-node',
      name: 'Let the node name its left neighbour',
      wasteful: null,
      idea: 'Read the left neighbour from the given node and put the new node between the two.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* prev;',
        '    Node(int v) : val(v), next(nullptr), prev(nullptr) {}',
        '};',
        '',
        'void insertBefore(Node* given, int x) {',
        '    Node* left = given->prev;',
        '    Node* node = new Node(x);',
        '    node->prev = left;',
        '    node->next = given;',
        '    left->next = node;',
        '    given->prev = node;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which two nodes stand around the gap?',
          answer: 'The left neighbour of the given node, and the given node.',
          choices: [
            { text: '`given.prev` and `given`', why: 'The new node goes between them.', right: true },
            { text: '`given` and `given.next`', why: 'That gap is behind the given node.' },
            { text: 'The head and `given`', why: 'Many nodes may stand between those.' }
          ],
          code: ['put the node between given.prev and given'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. You are at the right place already.',
          choices: [
            { text: 'Nothing', why: 'The node was handed to you.', right: true },
            { text: 'A walk from the head', why: 'You do not have the head and do not need it.' },
            { text: 'A walk to the end', why: 'The end is not touched.' }
          ],
          code: ['left = given.prev', 'link left, the new node and given'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which arrows are set?',
          answer: 'Two of the new node, one of each neighbour.',
          choices: [
            { text: '`node.prev`, `node.next`, `left.next`, `given.prev`', why: 'Two links with two directions each.', right: true },
            { text: '`node.prev`, `node.next`, `left.prev`, `given.next`', why: 'The last two lead to the outside and stay.' },
            { text: 'Only `node.prev` and `node.next`', why: 'A walk through the list would miss the new node.' }
          ],
          code: ['left = given.prev', 'node = new node with x', 'node.prev = left, node.next = given', 'left.next = node, given.prev = node'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `left` read at the very start?',
          answer: '`given.prev` is changed later.',
          choices: [
            { text: 'Later `given.prev` is the new node', why: 'With the name, the old neighbour stays at hand.', right: true },
            { text: 'It must be returned', why: 'Nothing is returned.' },
            { text: 'It could be `null`', why: 'It never is, for the given node is not the head.' }
          ],
          code: plan,
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is a test needed?',
          answer: 'None is needed. Both neighbours always exist.',
          choices: [
            { text: 'None is needed', why: 'The task promises that the node is not the head.', right: true },
            { text: 'Whether `given` is the last node', why: 'Its `next` is never used.' },
            { text: 'Whether `left` is the head', why: 'The head can be a left neighbour like any other.' }
          ],
          code: plan,
          added: [3, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What would go wrong if the given node were the head?',
          answer: '`left` would be `null`, and `left.next` would fail.',
          choices: [
            { text: '`left.next` would fail', why: 'And the caller would not learn the new head.', right: true },
            { text: 'Nothing', why: '`null` has no arrows.' },
            { text: 'The node would go to the end', why: 'The program would stop with an error.' }
          ],
          code: plan,
          added: [1, 5]
        }
      ],
      generateSteps({ head, p, x }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: nodes.map(({ id, val, tag }) => ({ id, val, ...(tag ? { tag } : {}) })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers: { ...pointers }, active: Object.values(pointers) }, vars: { x }, ...o });
        const [l, g] = [head[p - 1], head[p]];
        push({ given: `n${p}` }, { say: `You are handed the node with ${g}. You hold nothing else.`, pseudoLine: 0, cppLine: 9 });
        push({ left: `n${p - 1}`, given: `n${p}` }, { say: `Its prev is ${l}. Call it left.`, pseudoLine: 1, cppLine: 10 });
        const node = { id: 'new', val: x, tag: 'new', next: null, prev: null };
        nodes.splice(p, 0, node);
        const names = { left: `n${p - 1}`, node: 'new', given: `n${p}` };
        push(names, { say: `Make a node with ${x}.`, pseudoLine: 2, cppLine: 11,
          ask: ask(`${x} goes between ${l} and ${g}. Which arrows of the old nodes change?`, [`next of ${l} and prev of ${g}`, 'They led to each other until now.', true], [`prev of ${l} and next of ${g}`, 'They lead to the outside and stay.'], ['None of them', `Then a walk would miss ${x}.`]) });
        node.prev = `n${p - 1}`;
        node.next = `n${p}`;
        push(names, { say: `${x} leads back to ${l} and on to ${g}.`, pseudoLine: [3, 4], cppLine: [12, 13] });
        nodes[p - 1].next = 'new';
        push(names, { say: `next of ${l} leads to ${x}.`, pseudoLine: 5, cppLine: 14 });
        nodes[p + 1].prev = 'new';
        const result = nodes.map((v) => v.val);
        push(names, { say: `prev of ${g} leads to ${x}. The list is now ${result.join(', ')}.`, pseudoLine: 6, cppLine: 15, result });
        return steps;
      }
    }
  ],
  slips: [
    'Setting `given.prev` first and then reading the left neighbour from it.',
    'Putting the new node behind the given one.',
    'Using the function for the head.'
  ],
  quiz: [
    {
      q: 'Someone writes `given.prev = node` first and `left = given.prev` second. What is `left`?',
      choices: [
        { text: 'The new node', why: 'The arrow was already changed when it was read.', right: true },
        { text: 'The old left neighbour', why: 'It can no longer be read there.' },
        { text: '`null`', why: 'The arrow leads to the new node.' }
      ]
    },
    {
      q: 'How does the work grow with the length of the list?',
      choices: [
        { text: 'It does not', why: 'Four arrows are set, and nobody walks.', right: true },
        { text: 'In step with the length', why: 'That would need a search.' },
        { text: 'With the place of the node', why: 'The place is not used at all.' }
      ]
    },
    {
      q: 'What changes if the node shall go right behind the given one?',
      choices: [
        { text: 'The right neighbour is needed, and it may be missing', why: 'The given node could be the last one.', right: true },
        { text: 'Nothing', why: 'Another gap has other neighbours.' },
        { text: 'You need the head', why: '`given.next` is known.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'A fixed number of moves.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insert-before-given-node-in-dll',
    blog: null
  }
};
