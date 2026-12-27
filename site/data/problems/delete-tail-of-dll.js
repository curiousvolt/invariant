// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteTail(head):',
  '  if head is null or head.next is null:',
  '    return null',
  '  tail = head',
  '  while tail.next is not null:',
  '    tail = tail.next',
  '  before = tail.prev',
  '  before.next = null',
  '  free tail',
  '  return head'
];

export default {
  slug: 'delete-tail-of-dll',
  topic: 'linked-list',
  title: 'Delete Tail of Doubly Linked List',
  summary: 'Remove the last node of a doubly linked list and return the head. If nothing is left, return an empty list.',
  defaultInput: { head: [7, 2, 5, 9] },
  extraInputs: [{ head: [] }, { head: [4] }, { head: [1, 2] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 2 + Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return head.slice(0, -1);
  },
  cppTest: [
    '#include <vector>',
    'Node* make(const vector<int>& a) {',
    '  Node *head = nullptr, *tail = nullptr;',
    '  for (int v : a) { Node* q = new Node(v); q->prev = tail; if (tail) tail->next = q; else head = q; tail = q; }',
    '  return head;',
    '}',
    'int main() {',
    '  vector<int> a;',
    '  for (int n = 0; n < 12; ++n) {',
    '    Node* q = deleteTail(make(a));',
    '    Node* before = nullptr;',
    '    for (int i = 0; i < n - 1; ++i) { if (!q || q->val != i || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '    a.push_back(n);',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a simple chain you had to stop one node early. Here you may walk to the very end and look back.',
    uses: [
      { title: 'Undo', detail: 'The newest entry stands at the end and is taken away first.' },
      { title: 'With a stored tail', detail: 'If the list also remembers its last node, no walk is needed at all.' }
    ]
  },
  story: {
    title: 'Look over your shoulder',
    text: 'Walk along the row to the last child. In a singly linked list, that would be one step too far, for you could not turn around. Here the last child holds the hand of the one before. So ask: who stands before you? That child lets go. Now it is the last one, and the old last child may leave.'
  },
  guessFirst: {
    question: 'You stand on the last node. How do you find the node before it?',
    choices: ['Walk again from the head', 'Follow `prev`', 'It cannot be found'],
    correctIndex: 1,
    explanation: 'That is what the second arrow is for.'
  },
  onlyOneNote: 'Stopping one node early, as in a singly linked list, works here as well. Following `prev` is easier to get right.',
  approaches: [
    {
      id: 'go-and-look-back',
      name: 'Go to the end, look back',
      wasteful: null,
      idea: 'Walk to the last node. Its `prev` is the new last node, so set the `next` of that one to `null`.',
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
        'Node* deleteTail(Node* head) {',
        '    if (head == nullptr || head->next == nullptr) {',
        '        delete head;',
        '        return nullptr;',
        '    }',
        '    Node* tail = head;',
        '    while (tail->next != nullptr) {',
        '        tail = tail->next;',
        '    }',
        '    Node* before = tail->prev;',
        '    before->next = nullptr;',
        '    delete tail;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which node becomes the last one?',
          answer: 'The one before the old tail.',
          choices: [
            { text: 'The `prev` of the old tail', why: 'Its `next` must become `null`.', right: true },
            { text: 'The head', why: 'Only if the list has two nodes.' },
            { text: 'The `next` of the old tail', why: 'That is `null`.' }
          ],
          code: ['the node before the tail gets next = null'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Steps to the last node.',
          choices: [
            { text: 'Following `next` to the end', why: 'Only the head is known at first.', right: true },
            { text: 'Following `prev` to the start', why: 'You begin at the start.' },
            { text: 'Clearing arrows', why: 'Only one arrow is cleared.' }
          ],
          code: ['walk to the last node', 'cut it off from the node before it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand on the tail. What are the moves?',
          answer: 'Take its `prev`, clear the `next` there, free the tail.',
          choices: [
            { text: '`before = tail.prev`, `before.next = null`, free', why: 'Read the arrow first, free last.', right: true },
            { text: 'Free, then `tail.prev.next = null`', why: 'The tail must not be read after freeing.' },
            { text: '`tail = null`', why: 'That only moves your finger.' }
          ],
          code: ['tail = last node', 'before = tail.prev', 'before.next = null', 'free tail'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The head, the walking `tail` and `before`.',
          choices: [
            { text: '`head`, `tail` and `before`', why: 'The head is returned, the other two do the cut.', right: true },
            { text: 'The number of nodes', why: 'You stop at the end by its arrow.' },
            { text: 'Only `tail`', why: 'Then you would have to walk back to return the head.' }
          ],
          code: [plan[0], plan[3], '  walk to the last node with tail', ...plan.slice(6)],
          added: [0, 1, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the walk stop?',
          answer: 'When `tail.next` is `null`.',
          choices: [
            { text: 'On the node without a next one', why: 'That is the tail itself, and here that is where you want to be.', right: true },
            { text: 'On the node before it', why: 'That is needed only without `prev`.' },
            { text: 'When `tail` is `null`', why: 'Then you could not look back.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What goes wrong with only one node if you do not test for it?',
          answer: '`before` is `null`, and `before.next` fails.',
          choices: [
            { text: 'There is no node before it', why: 'So this case is handled at the start.', right: true },
            { text: 'Nothing', why: '`null` has no arrow to clear.' },
            { text: 'The walk never ends', why: 'It would not even begin.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (shown, pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: shown.map(({ id, val }, i) => ({ id, val, ...(i ? {} : { tag: 'head' }) })), edges: shown.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers, active: Object.values(pointers) }, vars: {}, ...o });
        if (n < 2) {
          push(nodes, {}, { say: n ? 'There is only one node.' : 'The list is empty.', pseudoLine: 1, cppLine: 10, ask: ask('What is left after the deletion?', ['An empty list', n ? 'The only node is the last one.' : 'There was nothing to delete.', true], ['The head', n ? 'The head is the node that goes.' : 'There is no head.'], ['One node with 0', 'Nothing new is made.']) });
          push([], {}, { say: 'Return null.', pseudoLine: 2, cppLine: [11, 12], result: [] });
          return steps;
        }
        push(nodes, { tail: 'n0' }, { say: `tail starts at the head, ${head[0]}.`, pseudoLine: 3, cppLine: 14 });
        for (let i = 1; i < n; i++) push(nodes, { tail: `n${i}` }, { say: `Step on to ${head[i]}.`, pseudoLine: [4, 5], cppLine: [15, 16] });
        const names = { before: `n${n - 2}`, tail: `n${n - 1}` };
        push(nodes, names, { say: `${head[n - 1]} is the last node. Before it stands ${head[n - 2]}.`, pseudoLine: [4, 6], cppLine: [15, 18],
          ask: ask(`${head[n - 1]} shall go. Which arrow leads to it?`, [`next of ${head[n - 2]}`, 'It has to become null.', true], [`prev of ${head[n - 2]}`, n > 2 ? `It leads to ${head[n - 3]}.` : 'It is null, for this node is the head.'], [`prev of ${head[n - 1]}`, 'It leads away from the tail, not to it.']) });
        nodes[n - 2].next = null;
        push(nodes, names, { say: `next of ${head[n - 2]} becomes null.`, pseudoLine: 7, cppLine: 19 });
        push(nodes.slice(0, -1), {}, { say: `Free ${head[n - 1]}.`, pseudoLine: 8, cppLine: 20 });
        push(nodes.slice(0, -1), {}, { say: `The list is now ${head.slice(0, -1).join(', ')}.`, pseudoLine: 9, cppLine: 21, result: head.slice(0, -1) });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the list with only one node.',
    'Freeing the tail before its `prev` was read.',
    'Leaving `next` of the new last node as it was.'
  ],
  quiz: [
    {
      q: 'The list also stores an arrow to its tail. How long does the deletion take?',
      choices: [
        { text: 'A fixed number of steps', why: '`tail.prev` is at hand at once.', right: true },
        { text: 'A walk through the list', why: 'The tail is known.' },
        { text: 'As long as in a singly linked list', why: 'There the node before the tail must be searched even then.' }
      ]
    },
    {
      q: 'Which arrows of the old tail must be cleared?',
      choices: [
        { text: 'None, it is freed', why: 'What counts is that nothing leads to it.', right: true },
        { text: 'Its `prev`', why: 'After freeing, its arrows are gone too.' },
        { text: 'Its `next`', why: 'That was `null` anyway.' }
      ]
    },
    {
      q: 'The list has exactly two nodes. What is `before`?',
      choices: [
        { text: 'The head', why: 'It is the only other node, and it becomes the only one.', right: true },
        { text: '`null`', why: 'That happens with one node.' },
        { text: 'The tail', why: 'The tail is the node that goes.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'A walk to the end, then one change.',
    space: '$O(1)$',
    spaceExplain: 'Two arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/delete-tail-of-dll',
    blog: null
  }
};
