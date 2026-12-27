// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteHead(head):',
  '  if head is null:',
  '    return null',
  '  gone = head',
  '  head = head.next',
  '  free gone',
  '  return head'
];

export default {
  slug: 'deletion-of-the-head-of-ll',
  topic: 'linked-list',
  title: 'Deletion of the Head of LL',
  summary: 'Remove the first node of a linked list and return the new head. If the list is empty, return an empty list.',
  defaultInput: { head: [7, 2, 5] },
  extraInputs: [{ head: [] }, { head: [4] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 2 + Math.floor(Math.random() * 4)) };
  },
  expected({ head }) {
    return head.slice(1);
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 0; n < 10; ++n) {',
    '    ListNode* head = nullptr;',
    '    for (int i = n - 1; i >= 0; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 1; i < n; ++i) want.push_back(i);',
    '    for (ListNode* q = deleteHead(head); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The easiest place to delete. Not one arrow inside the list has to change.',
    uses: [
      { title: 'Queues', detail: 'Whoever is first in line is served and leaves at the front.' },
      { title: 'Stacks', detail: 'A stack made of nodes takes its top off in just this way.' }
    ]
  },
  story: {
    title: 'The front wagon is uncoupled',
    text: 'A train loses its front wagon. The second wagon is now the first, and everything behind it stays as it was. In a linked list the head is just an arrow that you hold in your hand. Let it point to the second node, and the first one is no longer part of the list. Remember the old node for a moment, so that you can give its memory back.'
  },
  guessFirst: {
    question: 'The head of a list with a million nodes is deleted. How many arrows inside the nodes change?',
    choices: ['None', 'One', 'A million'],
    correctIndex: 0,
    explanation: 'Only your own arrow `head` moves on. The arrows inside the nodes stay.'
  },
  onlyOneNote: 'There is only this one way: let the head move on by one node.',
  approaches: [
    {
      id: 'move-the-head',
      name: 'Move the head on',
      wasteful: null,
      idea: 'Remember the first node, let the head point to the second one, and free the first.',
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
        'ListNode* deleteHead(ListNode* head) {',
        '    if (head == nullptr) {',
        '        return nullptr;',
        '    }',
        '    ListNode* gone = head;',
        '    head = head->next;',
        '    delete gone;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the list without its first node?',
          answer: 'Everything from the second node on.',
          choices: [
            { text: 'The chain that begins at the second node', why: 'It is complete already.', right: true },
            { text: 'The same chain with $0$ as its first value', why: 'The node would still be there.' },
            { text: 'A new chain that has to be built', why: 'The nodes are there and linked.' }
          ],
          code: ['the new head is the second node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. There is no walk.',
          choices: [
            { text: 'Nothing', why: 'You hold the head already.', right: true },
            { text: 'A walk to the end', why: 'The end plays no role.' },
            { text: 'Moving each value one node forward', why: 'Values stay in their nodes.' }
          ],
          code: ['head = head.next'],
          added: [0]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What must be done with the old first node?',
          answer: 'Its memory is given back.',
          choices: [
            { text: 'Free it', why: 'Otherwise it stays in memory without use.', right: true },
            { text: 'Hang it on the end', why: 'It shall leave the list.' },
            { text: 'Set its arrow to the new head', why: 'It points there already, and it does not matter any more.' }
          ],
          code: ['head = head.next', 'free the old first node'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why store the old head in `gone`?',
          answer: 'Once the head has moved on, nothing leads to it.',
          choices: [
            { text: 'To find it again for freeing', why: 'Arrows do not lead back.', right: true },
            { text: 'To return it', why: 'The new head is returned.' },
            { text: 'To compare its value', why: 'The value does not matter.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [1, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you not write `head = head.next`?',
          answer: 'When `head` is `null`.',
          choices: [
            { text: 'When the list is empty', why: 'Nothing has no arrow that could be read.', right: true },
            { text: 'When the list has one node', why: 'Then `head.next` is `null`, and that is the right new head.' },
            { text: 'When the list is very long', why: 'The length does not matter.' }
          ],
          code: plan,
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node. What is returned?',
          answer: '`null`, an empty list.',
          choices: [
            { text: '`null`', why: 'Nothing came after the only node.', right: true },
            { text: 'The same node', why: 'It was freed.' },
            { text: 'A new node without a value', why: 'Nothing is created.' }
          ],
          code: plan,
          added: [4, 6]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const push = (from, pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: id(i), val })).slice(from), edges: head.slice(from + 1).map((_, i) => ({ from: id(from + i), to: id(from + i + 1) })), pointers, active: Object.values(pointers) }, vars: {}, ...o });
        if (!n) {
          push(0, {}, { say: 'The head is null.', pseudoLine: 1, cppLine: 9, ask: ask('The list is empty. What can be deleted?', ['Nothing', 'It holds no node.', true], ['A node with the value 0', 'There is no such node.'], ['The arrow head', 'It is only your way in.']) });
          push(0, {}, { say: 'Return null.', pseudoLine: 2, cppLine: 10, result: [] });
          return steps;
        }
        push(0, { head: id(0) }, { say: `The head is the node with ${head[0]}.`, pseudoLine: 1, cppLine: 9 });
        push(0, { head: id(0), gone: id(0) }, {
          say: `Remember this node as gone.`, pseudoLine: 3, cppLine: 12,
          ask: ask('Where must head point now?',
            [n > 1 ? `To the node with ${head[1]}` : 'To null, nothing', n > 1 ? 'It is the second node.' : 'There is no second node.', true],
            [`Still to the node with ${head[0]}`, 'Then it would stay in the list.'],
            [n > 2 ? `To the last node, ${head[n - 1]}` : 'To a new node', n > 2 ? 'Then the nodes before it would be lost.' : 'Nothing new is made.'])
        });
        push(0, n > 1 ? { gone: id(0), head: id(1) } : { gone: id(0) }, { say: n > 1 ? `head moves on to ${head[1]}.` : 'head moves on. It is null now.', pseudoLine: 4, cppLine: 13 });
        push(1, n > 1 ? { head: id(1) } : {}, { say: `Free the node with ${head[0]}.`, pseudoLine: 5, cppLine: 14 });
        push(1, n > 1 ? { head: id(1) } : {}, { say: n > 1 ? `The list is now ${head.slice(1).join(', ')}.` : 'The list is empty now.', pseudoLine: 6, cppLine: 15, result: head.slice(1) });
        return steps;
      }
    }
  ],
  slips: [
    'Freeing the first node before its arrow has been read.',
    'Returning the old head.',
    'Not testing for an empty list.'
  ],
  quiz: [
    {
      q: 'Why does deleting the head not need a walk?',
      choices: [
        { text: 'You hold the head already', why: 'And no node before it has to be found.', right: true },
        { text: 'The head has no arrow', why: 'It has one, and that leads to the new head.' },
        { text: 'The list is sorted', why: 'The order of values plays no role.' }
      ]
    },
    {
      q: 'You call it twice on $3, 1, 4$. What is left?',
      choices: [
        { text: '$4$', why: 'First $3$ leaves, then $1$.', right: true },
        { text: '$3$', why: 'It leaves first.' },
        { text: '$1, 4$', why: 'That is the list after one call.' }
      ]
    },
    {
      q: 'The function returns the new head, but the caller ignores it. What does the caller hold?',
      choices: [
        { text: 'An arrow to a freed node', why: 'The caller\'s own arrow was not changed.', right: true },
        { text: 'The new list', why: 'Only the returned head leads there.' },
        { text: '`null`', why: 'Nobody has changed the caller\'s arrow.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'A few steps, however long the list is.',
    space: '$O(1)$',
    spaceExplain: 'One arrow.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/deletion-of-the-head-of-ll',
    blog: null
  }
};
