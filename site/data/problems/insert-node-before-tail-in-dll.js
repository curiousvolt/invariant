// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertBeforeTail(head, x):',
  '  tail = head',
  '  while tail.next is not null:',
  '    tail = tail.next',
  '  left = tail.prev',
  '  node = new node with x',
  '  node.prev = left',
  '  node.next = tail',
  '  tail.prev = node',
  '  if left is null:',
  '    return node',
  '  left.next = node',
  '  return head'
];

export default {
  slug: 'insert-node-before-tail-in-dll',
  topic: 'linked-list',
  title: 'Insert Node Before Tail in Doubly Linked List',
  summary: 'Put a new node with the value $x$ right before the last node of a doubly linked list. The list has at least one node. Return the head.',
  defaultInput: { head: [2, 5, 9], x: 7 },
  extraInputs: [{ head: [4], x: 1 }, { head: [1, 3], x: 2 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 1 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), x: pool[n] };
  },
  expected({ head, x }) {
    return [...head.slice(0, -1), x, head.at(-1)];
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  Node* head = new Node(100);',
    '  vector<int> want = {100};',
    '  for (int n = 0; n < 20; ++n) {',
    '    head = insertBeforeTail(head, n);',
    '    want.insert(want.end() - 1, n);',
    '    Node* q = head;',
    '    Node* before = nullptr;',
    '    for (int v : want) { if (!q || q->val != v || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You may walk to the very end and still put something before it.',
    uses: [
      { title: 'A fixed last entry', detail: 'The entry "Exit" stays at the bottom of a menu, and new ones go right above it.' },
      { title: 'Lists with a guard node', detail: 'Many programs keep an empty last node and always insert before it.' }
    ]
  },
  story: {
    title: 'The last one stays last',
    text: 'In the row of children, the last one carries a flag and must stay last. A new child wants to join right before it. Walk to the flag, ask who stands to its left, and the new child steps between the two. If the flag bearer is alone, nobody stands to the left. Then the new child becomes the first of the row.'
  },
  guessFirst: {
    question: 'The list has only one node. Where does the new node go?',
    choices: ['Behind it', 'It becomes the new head', 'Nowhere'],
    correctIndex: 1,
    explanation: 'The only node is the tail, and before it means at the front.'
  },
  onlyOneNote: 'If the list also stores its tail, the walk is not needed. The four arrows stay the same.',
  approaches: [
    {
      id: 'between-left-and-tail',
      name: 'Between the tail and the node before it',
      wasteful: null,
      idea: 'Walk to the tail, read the node before it, and put the new node between them. If there is none before, the new node is the head.',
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
        'Node* insertBeforeTail(Node* head, int x) {',
        '    Node* tail = head;',
        '    while (tail->next != nullptr) {',
        '        tail = tail->next;',
        '    }',
        '    Node* left = tail->prev;',
        '    Node* node = new Node(x);',
        '    node->prev = left;',
        '    node->next = tail;',
        '    tail->prev = node;',
        '    if (left == nullptr) {',
        '        return node;',
        '    }',
        '    left->next = node;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Between which two nodes does the new one go?',
          answer: 'Between the tail and the node before it.',
          choices: [
            { text: 'The tail and its left neighbour', why: 'So the tail stays the last one.', right: true },
            { text: 'The tail and `null`', why: 'Then the new node would be the last one.' },
            { text: 'The head and the second node', why: 'That is right only in a list with two nodes.' }
          ],
          code: ['put the node between the tail and the node before it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Steps to the last node.',
          choices: [
            { text: 'Following `next` to the end', why: 'The tail has to be found.', right: true },
            { text: 'Following `next` and stopping one early', why: 'It would work, but `prev` makes it needless.' },
            { text: 'Setting arrows in each node', why: 'Only the two neighbours change.' }
          ],
          code: ['walk to the tail', 'put the node before it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which four arrows are set?',
          answer: 'Both of the new node, `tail.prev` and `left.next`.',
          choices: [
            { text: '`node.prev`, `node.next`, `tail.prev`, `left.next`', why: 'Two links, each with two directions.', right: true },
            { text: '`node.prev`, `node.next`, `tail.next`, `left.prev`', why: 'The last two lead to the outside and stay.' },
            { text: 'Only `tail.prev` and `left.next`', why: 'The new node needs arrows of its own.' }
          ],
          code: ['tail = last node, left = tail.prev', 'node.prev = left, node.next = tail', 'tail.prev = node', 'left.next = node'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'When must `left` be read?',
          answer: 'Before `tail.prev` changes.',
          choices: [
            { text: 'Before `tail.prev = node`', why: 'Afterwards `tail.prev` is the new node.', right: true },
            { text: 'After `tail.prev = node`', why: 'Then `left` would be the new node itself.' },
            { text: 'It does not matter', why: 'The arrow changes in between.' }
          ],
          code: [plan[0], '  walk to the last node with tail', ...plan.slice(4, 9), plan[11], plan[12]],
          added: [0, 1, 2, 3, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does `left.next` not exist?',
          answer: 'When the tail was the only node.',
          choices: [
            { text: 'When `left` is `null`', why: 'Then the new node is the first one.', right: true },
            { text: 'When the list has two nodes', why: 'Then `left` is the head.' },
            { text: 'Never', why: 'A list with one node has no left neighbour of the tail.' }
          ],
          code: plan,
          added: [1, 2, 3, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned when the list had one node?',
          answer: 'The new node.',
          choices: [
            { text: 'The new node', why: 'It is the head now.', right: true },
            { text: 'The old head', why: 'It is the tail, and the new node stands before it.' },
            { text: '`null`', why: 'The list has two nodes.' }
          ],
          code: plan,
          added: [9, 10, 12]
        }
      ],
      generateSteps({ head, x }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: nodes.map(({ id, val, tag }) => ({ id, val, ...(tag ? { tag } : {}) })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers: { ...pointers }, active: Object.values(pointers) }, vars: { x }, ...o });
        push({ tail: 'n0' }, { say: `tail starts at the head, ${head[0]}.`, pseudoLine: 1, cppLine: 10 });
        for (let i = 1; i < n; i++) push({ tail: `n${i}` }, { say: `Step on to ${head[i]}.`, pseudoLine: [2, 3], cppLine: [11, 12] });
        const t = head[n - 1];
        const names = { ...(n > 1 ? { left: `n${n - 2}` } : {}), tail: `n${n - 1}` };
        push(names, { say: `${t} is the last node. ${n > 1 ? `Before it stands ${head[n - 2]}` : 'Nobody stands before it, so left is null'}.`, pseudoLine: [2, 4], cppLine: [11, 14] });
        const node = { id: 'new', val: x, tag: 'new', next: null, prev: null };
        nodes.splice(n - 1, 0, node);
        names.node = 'new';
        push(names, { say: `Make a node with ${x}.`, pseudoLine: 5, cppLine: 15,
          ask: ask(`${x} shall stand right before ${t}. What becomes its next?`, [`${t}, the tail`, 'The tail stays the last node.', true], ['null, nothing', `Then ${x} would be the last node.`], [n > 1 ? `${head[n - 2]}` : 'The node itself', n > 1 ? 'That one stands before it.' : 'That would be a ring.']) });
        node.prev = n > 1 ? `n${n - 2}` : null;
        node.next = `n${n - 1}`;
        push(names, { say: `${x} leads on to ${t} and back to ${n > 1 ? head[n - 2] : 'nothing'}.`, pseudoLine: [6, 7], cppLine: [16, 17] });
        nodes[n].prev = 'new';
        push(names, { say: `prev of ${t} leads to ${x}.`, pseudoLine: 8, cppLine: 18 });
        const result = [...head.slice(0, -1), x, t];
        if (n > 1) {
          nodes[n - 2].next = 'new';
          push(names, { say: `next of ${head[n - 2]} leads to ${x}.`, pseudoLine: 11, cppLine: 22 });
          push({}, { say: `The list is now ${result.join(', ')}.`, pseudoLine: 12, cppLine: 23, result });
        } else push({ head: 'new' }, { say: `Nobody stands before ${x}, so it is the new head. The list is now ${result.join(', ')}.`, pseudoLine: [9, 10], cppLine: [19, 20], result });
        return steps;
      }
    }
  ],
  slips: [
    'Putting the node behind the tail.',
    'Reading `left` after `tail.prev` has changed.',
    'Forgetting that the new node is the head when the list had one node.'
  ],
  quiz: [
    {
      q: 'The list is $1, 9$. You insert $4$ and then $6$ before the tail. What comes out?',
      choices: [
        { text: '$1, 4, 6, 9$', why: 'Each new node goes right before $9$.', right: true },
        { text: '$1, 6, 4, 9$', why: 'The $6$ goes behind the $4$, next to the tail.' },
        { text: '$1, 9, 4, 6$', why: 'The tail stays last.' }
      ]
    },
    {
      q: 'The tail is stored. How much work is the insertion then?',
      choices: [
        { text: 'A fixed number of moves', why: '`tail.prev` is at hand.', right: true },
        { text: 'A walk through the list', why: 'It was only needed to find the tail.' },
        { text: 'It is not possible without the head', why: 'The head matters only if the list has one node.' }
      ]
    },
    {
      q: 'Which arrow of the tail changes?',
      choices: [
        { text: 'Only `prev`', why: 'Behind it there is still nothing.', right: true },
        { text: 'Only `next`', why: 'It stays `null`.' },
        { text: 'Both', why: '`next` stays `null`.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'A walk to the end, then four arrows.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insert-node-before-tail-in-dll',
    blog: null
  }
};
