// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertHead(head, x):',
  '  node = new node with x',
  '  node.next = head',
  '  return node'
];

export default {
  slug: 'insertion-at-the-head-of-ll',
  topic: 'linked-list',
  title: 'Insertion at the Head of Linked List',
  summary: 'Put a new node with the value $x$ in front of a linked list and return the new head.',
  defaultInput: { head: [2, 5, 9], x: 7 },
  extraInputs: [{ head: [], x: 4 }, { head: [1], x: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 1 + Math.floor(Math.random() * 5);
    return { head: pool.slice(0, n), x: pool[n] };
  },
  expected({ head, x }) {
    return [x, ...head];
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  ListNode* head = nullptr;',
    '  for (int n = 0; n < 50; ++n) {',
    '    head = insertHead(head, n);',
    '    int want = n;',
    '    for (ListNode* q = head; q; q = q->next) if (q->val != want--) return 1;',
    '    if (want != -1) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a plain list, putting something in front moves everything. Here it takes two steps, always.',
    uses: [
      { title: 'Stacks', detail: 'New things go on top, and the top is the head of the chain.' },
      { title: 'Latest first', detail: 'A list of visited pages or messages that begins with the newest one.' }
    ]
  },
  story: {
    title: 'A new engine',
    text: 'A train gets a new engine. The engine is coupled to the front wagon, and from now on the train begins with the engine. The wagons do not notice anything. In the list, the new node points to the old head. Then the new node is the head. The order matters: first couple, then call it the front.'
  },
  guessFirst: {
    question: 'You put $1$, then $2$, then $3$ at the head of an empty list. What does the list look like?',
    choices: ['$1, 2, 3$', '$3, 2, 1$', '$3, 1, 2$'],
    correctIndex: 1,
    explanation: 'Each new node goes to the front, so the last one stands first.'
  },
  onlyOneNote: 'There is only one way: link the new node to the old head and return it.',
  approaches: [
    {
      id: 'link-and-return',
      name: 'Link to the old head',
      wasteful: null,
      idea: 'Make a node, let it point to the old head, and return it as the new head.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* insertHead(ListNode* head, int x) {',
        '    ListNode* node = new ListNode(x);',
        '    node->next = head;',
        '    return node;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What comes after the new first node?',
          answer: 'The whole old list.',
          choices: [
            { text: 'The old list, as it is', why: 'Whoever points to its head has all of it.', right: true },
            { text: 'Nothing', why: 'Then the old list would be lost.' },
            { text: 'The old list without its first node', why: 'Nothing is removed.' }
          ],
          code: ['the new node points to the old list'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. The place is known.',
          choices: [
            { text: 'Nothing', why: 'You hold the head, and that is where the node goes.', right: true },
            { text: 'A walk to the end', why: 'The end is not touched.' },
            { text: 'Moving each node by one', why: 'Nodes stay where they are.' }
          ],
          code: ['make a node', 'link it to the old head'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which arrow is set?',
          answer: 'Only the arrow of the new node.',
          choices: [
            { text: '`node.next = head`', why: 'The arrows of the old nodes stay the same.', right: true },
            { text: '`head.next = node`', why: 'Then the rest of the list would be cut off.' },
            { text: '`head = node.next`', why: 'The new node points to nothing at first, so the list would be gone.' }
          ],
          code: ['node = new node with x', 'node.next = head'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the function return?',
          answer: 'The new node, for it is the head now.',
          choices: [
            { text: '`node`', why: 'The list begins there.', right: true },
            { text: '`head`', why: 'From the old head you cannot reach the new node.' },
            { text: 'Nothing', why: 'The caller has to learn the new head.' }
          ],
          code: plan,
          added: [0, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is a test needed anywhere?',
          answer: 'None is needed. The two steps are right for every list.',
          choices: [
            { text: 'None is needed', why: 'Even an empty list works.', right: true },
            { text: 'Whether the list is empty', why: 'Then the node points to `null`, as it should.' },
            { text: 'Whether $x$ is in the list already', why: 'Equal values are allowed.' }
          ],
          code: plan,
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is empty. Where does the new node point?',
          answer: 'To `null`, since `head` is `null`.',
          choices: [
            { text: 'To `null`', why: 'It is the first and the last node.', right: true },
            { text: 'To itself', why: 'That would be a ring.' },
            { text: 'It is an error', why: '`node.next = null` is fine.' }
          ],
          code: plan,
          added: [2, 3]
        }
      ],
      generateSteps({ head, x }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const push = (state, pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: [...(state ? [{ id: 'new', val: x, tag: 'new' }] : []), ...head.map((val, i) => ({ id: id(i), val }))], edges: [...(state > 1 && n ? [{ from: 'new', to: id(0), tone: 'sage' }] : []), ...head.slice(1).map((_, i) => ({ from: id(i), to: id(i + 1) }))], pointers, active: state ? ['new'] : [] }, vars: { x }, ...o });
        const old = n ? { head: id(0) } : {};
        push(0, old, { say: n ? `The list begins with ${head[0]}. ${x} shall go in front.` : `The list is empty. ${x} shall be its first node.`, pseudoLine: 0, cppLine: 8 });
        push(1, { ...old, node: 'new' }, { say: `Make a node with ${x}. It points to nothing yet.`, pseudoLine: 1, cppLine: 9,
          ask: ask('Which arrow has to be set?',
            [n ? `From ${x} to the old head` : `None that leads to a node: ${x} is alone`, n ? 'Then the old list hangs behind the new node.' : 'node.next = head sets it to null here.', true],
            [n ? `From the old head to ${x}` : `From ${x} to itself`, n ? 'Then the rest of the old list would be cut off.' : 'Then a walk would never end.'],
            [n ? `From the last node to ${x}` : 'From null to the node', n ? `Then ${x} would stand at the end.` : 'null has no arrow.']) });
        push(2, { ...old, node: 'new' }, { say: n ? `${x} points to the old head, ${head[0]}.` : `${x} points to null.`, pseudoLine: 2, cppLine: 10 });
        push(2, { head: 'new' }, { say: `Return the new node. The list is now ${[x, ...head].join(', ')}.`, pseudoLine: 3, cppLine: 11, result: [x, ...head] });
        return steps;
      }
    }
  ],
  slips: [
    'Returning the old head. The new node is then never seen.',
    'Setting `head = node` before the new node was linked. The old list is then lost.',
    'Walking through the list, although the place is known.'
  ],
  quiz: [
    {
      q: 'How long does it take in a list of a million nodes?',
      choices: [
        { text: 'As long as in a short one', why: 'The other nodes are not touched.', right: true },
        { text: 'A million steps', why: 'The list is not walked through.' },
        { text: 'About $20$ steps', why: 'Nothing is halved here.' }
      ]
    },
    {
      q: 'You put the numbers of a list one by one at the head of a new list. What do you get?',
      choices: [
        { text: 'The list in reverse', why: 'What comes first ends up last.', right: true },
        { text: 'A copy in the same order', why: 'For that, each must go to the end.' },
        { text: 'A sorted list', why: 'Values are not compared.' }
      ]
    },
    {
      q: 'Someone writes `head = node` first and `node.next = head` second. What happens?',
      choices: [
        { text: 'The node points to itself, and the old list is lost', why: '`head` is already the new node.', right: true },
        { text: 'The same as before', why: 'The order matters here.' },
        { text: 'The node goes to the end', why: 'The end is never reached.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'One new node and one arrow.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-at-the-head-of-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/insert-a-node-at-the-beginning-of-a-singly-linked-list'
  }
};
