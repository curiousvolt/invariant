// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure removeNode(node):',
  '  left = node.prev',
  '  right = node.next',
  '  left.next = right',
  '  if right is not null:',
  '    right.prev = left',
  '  free node'
];

export default {
  slug: 'removing-given-node-in-dll',
  topic: 'linked-list',
  title: 'Removing Given Node in Doubly Linked List',
  summary: 'You are handed a node of a doubly linked list, and nothing else. Remove it from its list. It is never the head. In this lesson the place $p$ of the node (counted from $0$) only says which node you are handed.',
  defaultInput: { head: [5, 8, 3, 9], p: 2 },
  extraInputs: [{ head: [1, 2], p: 1 }, { head: [6, 4, 7], p: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, n), p: 1 + Math.floor(Math.random() * (n - 1)) };
  },
  expected({ head, p }) {
    return head.filter((_, i) => i !== p);
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 2; n < 9; ++n) for (int p = 1; p < n; ++p) {',
    '    vector<Node*> all;',
    '    for (int i = 0; i < n; ++i) {',
    '      all.push_back(new Node(i));',
    '      if (i) { all[i]->prev = all[i - 1]; all[i - 1]->next = all[i]; }',
    '    }',
    '    removeNode(all[p]);',
    '    Node* q = all[0];',
    '    Node* before = nullptr;',
    '    for (int i = 0; i < n; ++i) { if (i == p) continue; if (!q || q->val != i || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'No head, no place number, no search. The node itself is all you need.',
    uses: [
      { title: 'Caches', detail: 'A cache finds an entry by its key and must then take it out of its list at once.' },
      { title: 'Closing a tab', detail: 'The program knows the tab you clicked on, not how many stand before it.' }
    ]
  },
  story: {
    title: 'Leaving the row by yourself',
    text: 'You stand in a row of children who hold hands. You want to leave. You need nobody to count along the row, for you know your two neighbours: you hold their hands. You put their hands together and step out. If nobody stands on your right, the left child simply lets its hand down. That is why this takes the same short time in a row of any length.'
  },
  guessFirst: {
    question: 'The list has a million nodes, and you are handed one in the middle. How long does its removal take?',
    choices: ['Half a million steps', 'A few steps', 'A million steps'],
    correctIndex: 1,
    explanation: 'Both neighbours are known at once through `prev` and `next`.'
  },
  onlyOneNote: 'In a singly linked list there is a trick: copy the value of the next node and remove that one instead. It fails for the last node. Here no trick is needed.',
  approaches: [
    {
      id: 'ask-the-node',
      name: 'Let the node name its neighbours',
      wasteful: null,
      idea: 'Read both neighbours from the node and let them point to each other.',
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
        'void removeNode(Node* node) {',
        '    Node* left = node->prev;',
        '    Node* right = node->next;',
        '    left->next = right;',
        '    if (right != nullptr) {',
        '        right->prev = left;',
        '    }',
        '    delete node;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you know when you hold only this node?',
          answer: 'Its two neighbours, and that is enough.',
          choices: [
            { text: 'Both neighbours', why: 'The node has an arrow to each of them.', right: true },
            { text: 'Only what comes after it', why: 'That is so in a singly linked list.' },
            { text: 'Nothing about the list', why: 'Its arrows lead into the list.' }
          ],
          code: ['join the neighbours of the given node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Nothing. No search is needed.',
          choices: [
            { text: 'Nothing', why: 'You are at the right place from the start.', right: true },
            { text: 'A walk from the head', why: 'You do not even have the head.' },
            { text: 'A walk back to the head', why: 'It is possible, but useless.' }
          ],
          code: ['left = node.prev', 'right = node.next', 'join left and right'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines that join them?',
          answer: '`left.next = right` and `right.prev = left`.',
          choices: [
            { text: '`left.next = right`, `right.prev = left`', why: 'These are the two arrows that led to the node.', right: true },
            { text: '`node.next = null`, `node.prev = null`', why: 'The neighbours would still lead to it.' },
            { text: '`left = right`', why: 'That only changes a name.' }
          ],
          code: ['left = node.prev', 'right = node.next', 'left.next = right', 'right.prev = left'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why name the neighbours before freeing the node?',
          answer: 'After freeing, the node must not be read any more.',
          choices: [
            { text: 'Its arrows are gone after freeing', why: 'So read first, free last.', right: true },
            { text: 'The program runs faster', why: 'It is about being right, not fast.' },
            { text: 'They must be returned', why: 'Nothing is returned.' }
          ],
          code: [...plan.slice(0, 4), '  right.prev = left', plan[6]],
          added: [0, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is `right` tested, but not `left`?',
          answer: 'The node is never the head, so there is always a left neighbour.',
          choices: [
            { text: 'The node may be the last, but never the first', why: 'The task promises that it is not the head.', right: true },
            { text: '`left` can never be `null` in any list', why: 'For the head it is.' },
            { text: 'It was forgotten', why: 'It is not needed here.' }
          ],
          code: plan,
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the task leave out the head?',
          answer: 'Then the caller would have to learn a new head.',
          choices: [
            { text: 'The way into the list would change', why: 'The function returns nothing, so it could not tell anybody.', right: true },
            { text: 'The head cannot be removed', why: 'It can, with another function.' },
            { text: 'The head has no neighbours', why: 'It has one on the right, unless it is alone.' }
          ],
          code: plan,
          added: [0, 1]
        }
      ],
      generateSteps({ head, p }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (shown, pointers, o) => {
          const here = new Set(shown.map((v) => v.id));
          steps.push({ items: [], graph: { layout: 'list', nodes: shown.map(({ id, val }) => ({ id, val })), edges: shown.flatMap((v) => [...(here.has(v.next) ? [{ from: v.id, to: v.next }] : []), ...(here.has(v.prev) ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers, active: Object.values(pointers) }, vars: {}, ...o });
        };
        const last = p === n - 1;
        const names = { left: `n${p - 1}`, node: `n${p}`, ...(last ? {} : { right: `n${p + 1}` }) };
        push(nodes, { node: `n${p}` }, { say: `You are handed the node with ${head[p]}. You hold nothing else.`, pseudoLine: 0, cppLine: 9 });
        push(nodes, names, { say: `Its prev is ${head[p - 1]}, and its next is ${last ? 'null' : head[p + 1]}.`, pseudoLine: [1, 2], cppLine: [10, 11],
          ask: ask(`Which arrows lead to ${head[p]}?`,
            [last ? `Only next of ${head[p - 1]}` : `next of ${head[p - 1]} and prev of ${head[p + 1]}`, 'These have to change.', true],
            [`Its own prev and next`, 'They lead away from it.'],
            [last ? `prev of ${head[p - 1]}` : `prev of ${head[p - 1]} and next of ${head[p + 1]}`, 'They lead to the outside, away from this node.']) });
        nodes[p - 1].next = last ? null : `n${p + 1}`;
        push(nodes, names, { say: `next of ${head[p - 1]} ${last ? 'becomes null' : `leads to ${head[p + 1]}`}.`, pseudoLine: 3, cppLine: 12 });
        if (!last) {
          nodes[p + 1].prev = `n${p - 1}`;
          push(nodes, names, { say: `prev of ${head[p + 1]} leads to ${head[p - 1]}.`, pseudoLine: [4, 5], cppLine: [13, 14] });
        }
        const shown = nodes.filter((_, i) => i !== p);
        push(shown, {}, { say: `Free ${head[p]}. The list is now ${shown.map((v) => v.val).join(', ')}.`, pseudoLine: 6, cppLine: 16, result: shown.map((v) => v.val) });
        return steps;
      }
    }
  ],
  slips: [
    'Searching for the node from the head, although it is already at hand.',
    'Reading `node.next` after the node was freed.',
    'Setting `right.prev` when the node is the last one.'
  ],
  quiz: [
    {
      q: 'Why does the same task need a walk in a singly linked list?',
      choices: [
        { text: 'The node does not know the one before it', why: 'It has only the arrow `next`.', right: true },
        { text: 'The nodes are not in order', why: 'They have an order in both kinds of list.' },
        { text: 'Its nodes cannot be freed', why: 'They can.' }
      ]
    },
    {
      q: 'You are handed the last node. Which arrows are set?',
      choices: [
        { text: 'Only `left.next`', why: 'It becomes `null`, and there is no right neighbour.', right: true },
        { text: '`left.next` and `right.prev`', why: '`right` is `null` here.' },
        { text: 'None', why: 'The new last node would still lead to the freed one.' }
      ]
    },
    {
      q: 'The program should also work for the head. What would be needed?',
      choices: [
        { text: 'A test for `left`, and a way to pass on the new head', why: 'Otherwise the caller would hold a freed node.', right: true },
        { text: 'Only a test for `left`', why: 'The caller would still not know the new head.' },
        { text: 'Nothing', why: '`left.next` fails when `left` is `null`.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'A fixed number of moves, however long the list is.',
    space: '$O(1)$',
    spaceExplain: 'Two arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/removing-given-node-in-dll',
    blog: null
  }
};
