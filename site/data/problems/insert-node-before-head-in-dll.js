// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertHead(head, x):',
  '  node = new node with x',
  '  node.next = head',
  '  if head is not null:',
  '    head.prev = node',
  '  return node'
];

export default {
  slug: 'insert-node-before-head-in-dll',
  topic: 'linked-list',
  title: 'Insert Node Before Head in Doubly Linked List',
  summary: 'Put a new node with the value $x$ in front of a doubly linked list and return the new head.',
  defaultInput: { head: [2, 5, 9], x: 7 },
  extraInputs: [{ head: [], x: 4 }, { head: [1], x: 3 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 1 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), x: pool[n] };
  },
  expected({ head, x }) {
    return [x, ...head];
  },
  cppTest: [
    'int main() {',
    '  Node* head = nullptr;',
    '  for (int n = 0; n < 30; ++n) {',
    '    head = insertHead(head, n);',
    '    int want = n;',
    '    Node* before = nullptr;',
    '    for (Node* q = head; q; q = q->next) { if (q->val != want-- || q->prev != before) return 1; before = q; }',
    '    if (want != -1) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The old head had nobody before it. Now it has.',
    uses: [
      { title: 'Latest first', detail: 'A cache puts whatever was just used at the front of its list.' },
      { title: 'Three arrows at most', detail: 'On the left side there is nothing to link, so one arrow stays `null`.' }
    ]
  },
  story: {
    title: 'A new first in the row',
    text: 'A child wants to stand at the front of the row. It takes the hand of the first child, and the first child takes its hand. Both hands are needed, because everybody in this row holds on to both sides. In front of the new child there is nobody, so its other hand stays free. From now on the row begins with the new child.'
  },
  guessFirst: {
    question: 'Which arrow of the old head has to change?',
    choices: ['Its `next`', 'Its `prev`', 'Both'],
    correctIndex: 1,
    explanation: 'It was `null` so far. What comes behind the old head stays the same.'
  },
  onlyOneNote: 'There is only this one way: link the new node and the old head in both directions.',
  approaches: [
    {
      id: 'link-both-ways',
      name: 'Link with the old head, both ways',
      wasteful: null,
      idea: 'Let the new node point to the old head and the old head back to the new node. Return the new node.',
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
        'Node* insertHead(Node* head, int x) {',
        '    Node* node = new Node(x);',
        '    node->next = head;',
        '    if (head != nullptr) {',
        '        head->prev = node;',
        '    }',
        '    return node;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which two nodes become neighbours?',
          answer: 'The new node and the old head.',
          choices: [
            { text: 'The new node and the old head', why: 'All other neighbours stay as they are.', right: true },
            { text: 'The new node and the tail', why: 'That would close a ring.' },
            { text: 'The old head and the tail', why: 'Nothing changes between them.' }
          ],
          code: ['link the new node with the old head, both ways'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. The front is known.',
          choices: [
            { text: 'Nothing', why: 'You hold the head.', right: true },
            { text: 'A walk to the end', why: 'The end is not touched.' },
            { text: 'Setting `prev` in each node', why: 'Only the old head gets a new `prev`.' }
          ],
          code: ['node.next = head', 'head.prev = node'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the steps?',
          answer: 'Make the node, set the two arrows, return the node.',
          choices: [
            { text: 'Make, link there, link back, return', why: 'After that the list is whole in both directions.', right: true },
            { text: 'Make, link there, return', why: 'The way back would end at the old head.' },
            { text: 'Make, link back, return', why: 'From the new node there would be no way on.' }
          ],
          code: ['node = new node with x', 'node.next = head', 'head.prev = node', 'return node'],
          added: [0, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `prev` of the new node?',
          answer: '`null`. It is the first one.',
          choices: [
            { text: '`null`', why: 'A new node starts like that, so nothing has to be done.', right: true },
            { text: 'The old head', why: 'That comes after it.' },
            { text: 'The tail', why: 'The list is not a ring.' }
          ],
          code: [...plan.slice(0, 3), '  head.prev = node', plan[5]],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may `head.prev` not be set?',
          answer: 'When the list was empty.',
          choices: [
            { text: 'When `head` is `null`', why: 'Nothing has no arrows.', right: true },
            { text: 'When the list has one node', why: 'That node gets a `prev` like any other head.' },
            { text: 'When $x$ equals the first value', why: 'Equal values are allowed.' }
          ],
          code: plan,
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list was empty. What do the arrows of the new node hold?',
          answer: 'Both hold `null`. It is head and tail.',
          choices: [
            { text: 'Both `null`', why: '`node.next = head` sets `null` here.', right: true },
            { text: 'Both the node itself', why: 'That would be a ring.' },
            { text: 'Something undefined', why: 'A new node starts with `null`.' }
          ],
          code: plan,
          added: [2, 5]
        }
      ],
      generateSteps({ head, x }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: nodes.map(({ id, val, tag }) => ({ id, val, ...(tag ? { tag } : {}) })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers, active: Object.values(pointers) }, vars: { x }, ...o });
        const old = n ? { head: 'n0' } : {};
        const node = { id: 'new', val: x, tag: 'new', next: null, prev: null };
        nodes.unshift(node);
        push({ ...old, node: 'new' }, { say: `Make a node with ${x}. It is not linked yet.`, pseudoLine: 1, cppLine: 10,
          ask: n ? ask(`${x} shall stand before ${head[0]}. Which arrows must be set?`, [`next of ${x} and prev of ${head[0]}`, 'One for each direction.', true], [`Only next of ${x}`, 'Then the way back would end too early.'], [`prev of ${x} and next of ${head[0]}`, `Then ${x} would stand behind ${head[0]}.`]) : ask('The list is empty. Which arrows lead to another node?', ['None', 'There is no other node.', true], ['next of the new node', 'There is nothing after it.'], ['prev of the new node', 'There is nothing before it.']) });
        node.next = n ? 'n0' : null;
        push({ ...old, node: 'new' }, { say: n ? `next of ${x} leads to the old head, ${head[0]}.` : `next of ${x} is null.`, pseudoLine: 2, cppLine: 11 });
        if (n) {
          nodes[1].prev = 'new';
          push({ ...old, node: 'new' }, { say: `prev of ${head[0]} leads back to ${x}.`, pseudoLine: [3, 4], cppLine: [12, 13] });
        } else push({ node: 'new' }, { say: 'There is no old head whose prev could be set.', pseudoLine: 3, cppLine: 12 });
        push({ head: 'new' }, { say: `Return the new head. The list is now ${[x, ...head].join(', ')}.`, pseudoLine: 5, cppLine: 15, result: [x, ...head] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `head.prev`. The way back then stops at the old head.',
    'Setting `head.prev` in an empty list.',
    'Returning the old head.'
  ],
  quiz: [
    {
      q: 'How many arrows that lead to a node are set in a list that is not empty?',
      choices: [
        { text: 'Two', why: '`node.next` and `head.prev`.', right: true },
        { text: 'Four', why: 'There is no left neighbour, so two of them are not needed.' },
        { text: 'One', why: 'That is right for a singly linked list.' }
      ]
    },
    {
      q: 'What did `head.prev` hold before?',
      choices: [
        { text: '`null`', why: 'Nobody stood before the head.', right: true },
        { text: 'The tail', why: 'Only in a ring.' },
        { text: 'The second node', why: 'That is `head.next`.' }
      ]
    },
    {
      q: 'You put $1$, $2$ and $3$ in front, one after the other. What do you read from the tail, walking back?',
      choices: [
        { text: '$1, 2, 3$', why: 'The list is $3, 2, 1$, and backwards it is $1, 2, 3$.', right: true },
        { text: '$3, 2, 1$', why: 'That is the way from the head.' },
        { text: 'Only $1$', why: 'The `prev` arrows lead on.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'One node and two arrows.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insert-node-before-head-in-dll',
    blog: null
  }
};
