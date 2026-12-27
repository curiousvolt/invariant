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
  '  if head is not null:',
  '    head.prev = null',
  '  free gone',
  '  return head'
];

export default {
  slug: 'delete-head-of-dll',
  topic: 'linked-list',
  title: 'Delete Head of Doubly Linked List',
  summary: 'Remove the first node of a doubly linked list and return the new head. The `prev` of the new head must be `null`.',
  defaultInput: { head: [7, 2, 5] },
  extraInputs: [{ head: [] }, { head: [4] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 2 + Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return head.slice(1);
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
    '    Node* q = deleteHead(make(a));',
    '    Node* before = nullptr;',
    '    for (int i = 1; i < n; ++i) { if (!q || q->val != i || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '    a.push_back(n);',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The same move as in a simple chain, with one thing to tidy up: the new head still looks back.',
    uses: [
      { title: 'Oldest entry out', detail: 'A list of recent things drops its oldest entry at one end.' },
      { title: 'No loose arrows', detail: 'An arrow to freed memory is one of the most common errors in C++.' }
    ]
  },
  story: {
    title: 'Nobody in front of me',
    text: 'The first child in the row leaves. The second child is the first now. But its left hand still reaches out to the one who is gone. It has to take the hand down: in front of it there is nobody. In the list, that is `head.prev = null`. If the row had only one child, nobody is left and no hand has to come down.'
  },
  guessFirst: {
    question: 'The head is gone, and the second node is the new head. Which arrow is still wrong?',
    choices: ['`next` of the new head', '`prev` of the new head', 'None'],
    correctIndex: 1,
    explanation: 'It still leads to the node that was removed.'
  },
  onlyOneNote: 'There is only this one way: move the head on and clear its `prev`.',
  approaches: [
    {
      id: 'move-and-clear',
      name: 'Move the head, clear its prev',
      wasteful: null,
      idea: 'Let the head move on to the second node and set the `prev` of this node to `null`.',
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
        'Node* deleteHead(Node* head) {',
        '    if (head == nullptr) {',
        '        return nullptr;',
        '    }',
        '    Node* gone = head;',
        '    head = head->next;',
        '    if (head != nullptr) {',
        '        head->prev = nullptr;',
        '    }',
        '    delete gone;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are the two things to do?',
          answer: 'Move the head on, and let the new head forget the old one.',
          choices: [
            { text: 'Second node becomes the head, its `prev` becomes `null`', why: 'Then nothing leads to the old head.', right: true },
            { text: 'Only the second node becomes the head', why: 'Its `prev` would lead to a freed node.' },
            { text: 'All `prev` arrows are set anew', why: 'The others lead to nodes that stay.' }
          ],
          code: ['the second node is the new head; nothing stands before it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. The place is known.',
          choices: [
            { text: 'Nothing', why: 'You hold the head.', right: true },
            { text: 'A walk to the tail', why: 'The tail is not touched.' },
            { text: 'Clearing `prev` in each node', why: 'Only one `prev` is wrong.' }
          ],
          code: ['head = head.next', 'head.prev = null'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why is the old head stored in `gone`?',
          answer: 'So that it can be freed at the end.',
          choices: [
            { text: 'To free it after the arrows are right', why: 'Once `head` has moved and `prev` is `null`, nothing else leads to it.', right: true },
            { text: 'To link it to the tail', why: 'It leaves the list.' },
            { text: 'To return it', why: 'The new head is returned.' }
          ],
          code: ['gone = head', 'head = head.next', 'head.prev = null', 'free gone'],
          added: [0, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the function return?',
          answer: 'The new head.',
          choices: [
            { text: '`head` after it moved on', why: 'The caller must learn where the list begins now.', right: true },
            { text: '`gone`', why: 'It was freed.' },
            { text: 'Nothing', why: 'The caller would still hold the old head.' }
          ],
          code: [plan[0], plan[3], plan[4], '  head.prev = null', plan[7], plan[8]],
          added: [0, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may `head.prev` not be set?',
          answer: 'When the list had only one node.',
          choices: [
            { text: 'When the new head is `null`', why: 'Nothing has no arrows.', right: true },
            { text: 'When the list has two nodes', why: 'Then one node is left, and its `prev` must be cleared.' },
            { text: 'It may always be set', why: 'With one node, `head` is `null` after the move.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned for an empty list?',
          answer: '`null`.',
          choices: [
            { text: '`null`', why: 'There is nothing to remove.', right: true },
            { text: 'A new node', why: 'Nothing is made.' },
            { text: 'An error', why: 'This case is tested first.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (shown, pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: shown.map(({ id, val }) => ({ id, val })), edges: shown.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers, active: Object.values(pointers) }, vars: {}, ...o });
        if (!n) {
          push([], {}, { say: 'The list is empty.', pseudoLine: 1, cppLine: 10, ask: ask('What can be removed?', ['Nothing', 'The list has no nodes.', true], ['A node with 0', 'There is no such node.'], ['The arrow head', 'It is only your way in.']) });
          push([], {}, { say: 'Return null.', pseudoLine: 2, cppLine: 11, result: [] });
          return steps;
        }
        push(nodes, { gone: 'n0' }, { say: `${head[0]} has to go. Remember it as gone.`, pseudoLine: 3, cppLine: 13 });
        push(nodes, { gone: 'n0', ...(n > 1 ? { head: 'n1' } : {}) }, { say: n > 1 ? `head moves on to ${head[1]}.` : 'head moves on. It is null now.', pseudoLine: 4, cppLine: 14,
          ask: n > 1 ? ask(`${head[1]} is the new head. Which arrow leads to the old one?`, [`prev of ${head[1]}`, 'It has to become null.', true], [`next of ${head[1]}`, n > 2 ? `It leads to ${head[2]}, and that is right.` : 'It is null, for this node is the last one.'], ['None', `${head[1]} still knows the node before it.`]) : ask('head is null. Is there a prev to clear?', ['There is none', 'The list is empty now.', true], ['prev of the head', 'There is no head.'], ['prev of gone', 'This node leaves anyway.']) });
        if (n > 1) {
          nodes[1].prev = null;
          push(nodes, { gone: 'n0', head: 'n1' }, { say: `Set prev of ${head[1]} to null.`, pseudoLine: [5, 6], cppLine: [15, 16] });
        }
        const shown = nodes.slice(1);
        push(shown, n > 1 ? { head: 'n1' } : {}, { say: `Free ${head[0]}.`, pseudoLine: 7, cppLine: 18 });
        push(shown, n > 1 ? { head: 'n1' } : {}, { say: n > 1 ? `The list is now ${head.slice(1).join(', ')}.` : 'The list is empty now.', pseudoLine: 8, cppLine: 19, result: head.slice(1) });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving `prev` of the new head as it was. It leads to freed memory.',
    'Setting `head.prev` when the list has become empty.',
    'Freeing the old head before its `next` was read.'
  ],
  quiz: [
    {
      q: 'What tells you that a node is the head of a doubly linked list?',
      choices: [
        { text: 'Its `prev` is `null`', why: 'Nobody stands before it.', right: true },
        { text: 'Its `next` is `null`', why: 'That marks the last node.' },
        { text: 'It has the smallest value', why: 'Values play no role.' }
      ]
    },
    {
      q: 'How long does it take in a list of $n$ nodes?',
      choices: [
        { text: 'A fixed number of steps', why: 'Only the first two nodes are touched.', right: true },
        { text: '$n$ steps', why: 'There is no walk.' },
        { text: '$n / 2$ steps', why: 'The middle plays no role.' }
      ]
    },
    {
      q: 'What is different from a singly linked list?',
      choices: [
        { text: 'One more line: `head.prev = null`', why: 'A singly linked list has no `prev`.', right: true },
        { text: 'You must start at the tail', why: 'You still hold the head.' },
        { text: 'The values move forward', why: 'Values stay in their nodes.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'A few moves at the front.',
    space: '$O(1)$',
    spaceExplain: 'One arrow.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/delete-head-of-dll',
    blog: null
  }
};
