// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertTail(head, x):',
  '  node = new node with x',
  '  if head is null:',
  '    return node',
  '  tail = head',
  '  while tail.next is not null:',
  '    tail = tail.next',
  '  tail.next = node',
  '  return head'
];

export default {
  slug: 'insertion-at-the-tail-of-ll',
  topic: 'linked-list',
  title: 'Insertion at the Tail of Linked List',
  summary: 'Hang a new node with the value $x$ on the end of a linked list and return the head.',
  defaultInput: { head: [2, 5, 9], x: 7 },
  extraInputs: [{ head: [], x: 4 }, { head: [1], x: 8 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 1 + Math.floor(Math.random() * 5);
    return { head: pool.slice(0, n), x: pool[n] };
  },
  expected({ head, x }) {
    return [...head, x];
  },
  cppTest: [
    'int main() {',
    '  ListNode* head = nullptr;',
    '  for (int n = 0; n < 50; ++n) {',
    '    head = insertTail(head, n);',
    '    int want = 0;',
    '    for (ListNode* q = head; q; q = q->next) if (q->val != want++) return 1;',
    '    if (want != n + 1) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Setting the arrow is quick. Getting to the end is the long part.',
    uses: [
      { title: 'Queues', detail: 'Whoever comes last stands at the end of the line.' },
      { title: 'Keeping the tail', detail: 'Programs that often add at the end remember the last node, and the walk is saved.' }
    ]
  },
  story: {
    title: 'Join the back of the line',
    text: 'You want to join a line of people, but you see only the first one. So you walk along the line until you reach a person with nobody behind. That is the end, and you stand there. In the list, the end is the node whose arrow is `null`. Stop on this node, not behind it, for its arrow must now point to you.'
  },
  guessFirst: {
    question: 'How do you recognise the last node while walking?',
    choices: ['Its `next` is `null`', 'Its value is $0$', 'You counted the nodes before'],
    correctIndex: 0,
    explanation: 'Only the last node leads to nothing.'
  },
  onlyOneNote: 'If you store an arrow to the tail beside the head, the walk is not needed. With only the head, there is no shorter way.',
  approaches: [
    {
      id: 'walk-to-the-end',
      name: 'Walk to the last node',
      wasteful: null,
      idea: 'Follow the arrows until a node has none. Let this node point to the new one.',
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
        'ListNode* insertTail(ListNode* head, int x) {',
        '    ListNode* node = new ListNode(x);',
        '    if (head == nullptr) {',
        '        return node;',
        '    }',
        '    ListNode* tail = head;',
        '    while (tail->next != nullptr) {',
        '        tail = tail->next;',
        '    }',
        '    tail->next = node;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which arrow must change?',
          answer: 'The arrow of the last node.',
          choices: [
            { text: 'The arrow of the last node', why: 'It is `null` and must lead to the new node.', right: true },
            { text: 'The arrow of the head', why: 'Then the nodes in between would be lost.' },
            { text: 'All arrows', why: 'The other nodes keep their neighbours.' }
          ],
          code: ['the last node points to the new node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Step on until the end.',
          choices: [
            { text: 'Following the arrows to the last node', why: 'Only the head is known at first.', right: true },
            { text: 'Hanging the node on each node', why: 'It is hung on once.' },
            { text: 'Nothing', why: 'The end has to be found.' }
          ],
          code: ['walk to the last node', 'let it point to the new node'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does one round do?',
          answer: '`tail` steps on by one.',
          choices: [
            { text: '`tail = tail.next`', why: 'Your finger moves, the list stays the same.', right: true },
            { text: '`tail.next = tail`', why: 'That would make a ring.' },
            { text: '`head = head.next`', why: 'Then the front would be lost.' }
          ],
          code: ['tail = head', 'while tail is not the last node:', '  tail = tail.next', 'tail.next = node'],
          added: [0, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `head` left alone?',
          answer: 'It is returned at the end.',
          choices: [
            { text: 'The list still begins there', why: 'A walking `tail` saves it.', right: true },
            { text: '`head` cannot move', why: 'It could, but then the front would be lost.' },
            { text: 'The head has the smallest value', why: 'Values play no role.' }
          ],
          code: [plan[0], plan[1], ...plan.slice(4)],
          added: [0, 1, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the walk stop?',
          answer: 'When `tail.next` is `null`.',
          choices: [
            { text: 'On the node without a next one', why: 'Its arrow can still be changed.', right: true },
            { text: 'When `tail` itself is `null`', why: 'Then you have left the list and hold nothing to hang the node on.' },
            { text: 'When $x$ is found', why: 'Values are not compared.' }
          ],
          code: [plan[0], plan[1], ...plan.slice(4)],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is empty. What is returned?',
          answer: 'The new node. It is head and tail at once.',
          choices: [
            { text: 'The new node', why: 'There is no last node to hang it on.', right: true },
            { text: '`null`', why: 'Then the new node would be lost.' },
            { text: 'The old head', why: 'That is `null`.' }
          ],
          code: plan,
          added: [2, 3]
        }
      ],
      generateSteps({ head, x }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        let asks = 0;
        const push = (linked, at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: [...head.map((val, i) => ({ id: id(i), val, ...(i ? {} : { tag: 'head' }) })), { id: 'new', val: x, tag: 'new' }], edges: [...head.slice(1).map((_, i) => ({ from: id(i), to: id(i + 1) })), ...(linked && n ? [{ from: id(n - 1), to: 'new', tone: 'sage' }] : [])], pointers: at < 0 ? {} : { tail: id(at) }, active: at < 0 ? ['new'] : [id(at)] }, vars: { x }, ...o });
        push(false, -1, { say: `Make a node with ${x}. It points to nothing.`, pseudoLine: 1, cppLine: 9 });
        if (!n) {
          push(false, -1, { say: 'The list is empty.', pseudoLine: 2, cppLine: 10, ask: ask('Where does the new node go?', ['It is the whole list', 'It is the first and the last node.', true], ['Behind the head', 'There is no head.'], ['Nowhere', 'A list with one node is fine.']) });
          push(false, -1, { say: `Return the new node. The list is ${x}.`, pseudoLine: 3, cppLine: 11, result: [x] });
          return steps;
        }
        push(false, 0, { say: `tail starts at the head, ${head[0]}.`, pseudoLine: 4, cppLine: 13 });
        for (let i = 0; i < n; i++) {
          const end = i === n - 1;
          const o = { say: end ? `Behind ${head[i]} there is nothing. It is the last node.` : `Behind ${head[i]} comes ${head[i + 1]}.`, pseudoLine: 5, cppLine: 14 };
          if (asks < 2 && (end || i === 0)) {
            asks++;
            o.ask = ask(`tail stands on ${head[i]}, and ${end ? 'its arrow leads to nothing' : `its arrow leads to ${head[i + 1]}`}. What now?`,
              ['Step on', end ? 'Then tail would leave the list.' : 'It is not the last node.', !end],
              [`Hang ${x} on ${head[i]}`, end ? 'This is the end of the list.' : `Then ${head[i + 1]} and everything behind it would be lost.`, end],
              [`Put ${x} before ${head[i]}`, 'The new node belongs at the end.']);
          }
          push(false, i, o);
          if (!end) push(false, i + 1, { say: `Step on to ${head[i + 1]}.`, pseudoLine: 6, cppLine: 15 });
        }
        push(true, n - 1, { say: `The arrow of ${head[n - 1]} now leads to ${x}.`, pseudoLine: 7, cppLine: 17 });
        push(true, -1, { say: `The list is now ${[...head, x].join(', ')}.`, pseudoLine: 8, cppLine: 18, result: [...head, x] });
        return steps;
      }
    }
  ],
  slips: [
    'Walking until `tail` is `null`. Then there is no node left to hang the new one on.',
    'Forgetting the empty list.',
    'Returning `tail` instead of `head`.'
  ],
  quiz: [
    {
      q: 'You add $n$ numbers one by one at the end and walk from the head each time. How many steps in all?',
      choices: [
        { text: 'About $n^2 / 2$', why: 'The walks have $1, 2, 3, \\dots$ steps.', right: true },
        { text: 'About $n$', why: 'That holds if you remember the tail.' },
        { text: 'About $\\log n$', why: 'The walk cannot be halved.' }
      ]
    },
    {
      q: 'You remember the tail between two insertions. What must be updated each time?',
      choices: [
        { text: 'The remembered tail becomes the new node', why: 'It is the last one now.', right: true },
        { text: 'The head becomes the new node', why: 'The front has not changed.' },
        { text: 'Nothing', why: 'The next node would then be hung on the wrong place.' }
      ]
    },
    {
      q: 'Where does the arrow of the new node point?',
      choices: [
        { text: 'To `null`', why: 'It is the last node.', right: true },
        { text: 'To the old tail', why: 'Arrows lead forwards.' },
        { text: 'To the head', why: 'That would make a ring.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'A walk through the whole list, then one arrow.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-at-the-tail-of-ll',
    blog: null
  }
};
