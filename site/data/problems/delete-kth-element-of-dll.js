// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteKth(head, k):',
  '  gone = head',
  '  for i from 2 to k:',
  '    gone = gone.next',
  '  left = gone.prev',
  '  right = gone.next',
  '  if left is null:',
  '    head = right',
  '  else:',
  '    left.next = right',
  '  if right is not null:',
  '    right.prev = left',
  '  free gone',
  '  return head'
];

export default {
  slug: 'delete-kth-element-of-dll',
  topic: 'linked-list',
  title: 'Delete Kth Element of Doubly Linked List',
  summary: 'Remove node number $k$ of a doubly linked list, counted from $1$. The list has at least $k$ nodes. Return the head.',
  defaultInput: { head: [5, 8, 6, 9], k: 3 },
  extraInputs: [{ head: [4], k: 1 }, { head: [1, 2, 3], k: 3 }, { head: [7, 6], k: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 2);
    return { head: pool.slice(0, n), k: 1 + Math.floor(Math.random() * n) };
  },
  expected({ head, k }) {
    return head.filter((_, i) => i !== k - 1);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'Node* make(const vector<int>& a) {',
    '  Node *head = nullptr, *tail = nullptr;',
    '  for (int v : a) { Node* q = new Node(v); q->prev = tail; if (tail) tail->next = q; else head = q; tail = q; }',
    '  return head;',
    '}',
    'int main() {',
    '  for (int n = 1; n < 9; ++n) for (int k = 1; k <= n; ++k) {',
    '    vector<int> a, want;',
    '    for (int i = 1; i <= n; ++i) { a.push_back(i); if (i != k) want.push_back(i); }',
    '    Node* q = deleteKth(make(a), k);',
    '    Node* before = nullptr;',
    '    for (int v : want) { if (!q || q->val != v || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You may walk right onto the node that shall go. It tells you both of its neighbours.',
    uses: [
      { title: 'Four cases, one rule', detail: 'Head, tail, middle and the only node are all covered by two small tests.' },
      { title: 'Lists that people edit', detail: 'Take the third entry out, whatever stands around it.' }
    ]
  },
  story: {
    title: 'Ask left and right',
    text: 'Count along the row to child number $k$ and stop there. Ask: who is on your left, who is on your right? Then those two take each other\'s hands. If there is nobody on the left, the right one becomes the first in the row. If there is nobody on the right, the left one simply lets its hand down. If there is nobody at all, the row is empty afterwards.'
  },
  guessFirst: {
    question: 'On which node do you stop to remove node $k$ in a doubly linked list?',
    choices: ['On node $k - 1$', 'On node $k$', 'On node $k + 1$'],
    correctIndex: 1,
    explanation: 'Node $k$ knows the nodes before and after it.'
  },
  onlyOneNote: 'You could treat head, tail, middle and "only node" as four separate cases. Two tests, one for each side, cover them all.',
  approaches: [
    {
      id: 'join-the-neighbours',
      name: 'Walk to node $k$, join its neighbours',
      wasteful: null,
      idea: 'Go to node $k$. Name its neighbours and let them point to each other. If one is missing, only the other one changes.',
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
        'Node* deleteKth(Node* head, int k) {',
        '    Node* gone = head;',
        '    for (int i = 2; i <= k; i++) {',
        '        gone = gone->next;',
        '    }',
        '    Node* left = gone->prev;',
        '    Node* right = gone->next;',
        '    if (left == nullptr) {',
        '        head = right;',
        '    } else {',
        '        left->next = right;',
        '    }',
        '    if (right != nullptr) {',
        '        right->prev = left;',
        '    }',
        '    delete gone;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must happen around node $k$?',
          answer: 'Its left and right neighbour are joined.',
          choices: [
            { text: 'Join its two neighbours', why: 'Then the row is closed again.', right: true },
            { text: 'Move all later values forward', why: 'That is how a plain list closes a gap.' },
            { text: 'Set its value to $0$', why: 'It would still be there.' }
          ],
          code: ['join the neighbours of node k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: '$k - 1$ steps from the head.',
          choices: [
            { text: 'Steps from node $1$ to node $k$', why: 'You stand on the head at first.', right: true },
            { text: 'Steps to the tail', why: 'You can stop at node $k$.' },
            { text: 'Joining neighbours', why: 'It happens once.' }
          ],
          code: ['walk to node k', 'join its neighbours'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines for a node in the middle?',
          answer: '`left.next = right` and `right.prev = left`.',
          choices: [
            { text: '`left.next = right`, `right.prev = left`', why: 'Both directions go past the node.', right: true },
            { text: '`gone.next = left`, `gone.prev = right`', why: 'The arrows of the node that leaves do not matter.' },
            { text: '`left.prev = right`, `right.next = left`', why: 'These arrows lead away from the gap.' }
          ],
          code: ['gone = node k', 'left = gone.prev, right = gone.next', 'left.next = right', 'right.prev = left'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are the names for?',
          answer: 'For the node that leaves and its two neighbours.',
          choices: [
            { text: '`gone`, `left` and `right`', why: 'With names, nothing is lost while arrows change.', right: true },
            { text: 'Only `gone`', why: 'It works, but lines like `gone.prev.next` are easy to get wrong.' },
            { text: 'Only `k`', why: 'A number leads to no node.' }
          ],
          code: [plan[0], '  gone = node number k', plan[4], plan[5], '  left.next = right', '  right.prev = left', plan[12], plan[13]],
          added: [0, 1, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'What if there is no left neighbour?',
          answer: 'The head leaves, so `right` becomes the head.',
          choices: [
            { text: '`head = right`', why: 'Nobody has a `next` that could be set.', right: true },
            { text: '`head = null`', why: 'The rest of the list would be lost.' },
            { text: '`right.next = head`', why: 'That would make a ring with a node that leaves.' }
          ],
          code: plan,
          added: [6, 7, 8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node, and $k = 1$. What comes out?',
          answer: '`null`. Both neighbours are missing.',
          choices: [
            { text: 'An empty list', why: '`head = right`, and `right` is `null`.', right: true },
            { text: 'The same node', why: 'It is removed.' },
            { text: 'An error', why: 'Both tests handle the missing neighbours.' }
          ],
          code: plan,
          added: [1, 2, 3, 13]
        }
      ],
      generateSteps({ head, k }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (shown, pointers, o) => {
          const here = new Set(shown.map((v) => v.id));
          steps.push({ items: [], graph: { layout: 'list', nodes: shown.map(({ id, val }) => ({ id, val, tag: `${Number(id.slice(1)) + 1}` })), edges: shown.flatMap((v) => [...(here.has(v.next) ? [{ from: v.id, to: v.next }] : []), ...(here.has(v.prev) ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers, active: Object.values(pointers) }, vars: { k }, ...o });
        };
        const g = k - 1;
        push(nodes, { gone: 'n0' }, { say: `Start on node 1 and go to node ${k}.`, pseudoLine: 1, cppLine: 10 });
        for (let i = 1; i < k; i++) push(nodes, { gone: `n${i}` }, { say: `Step on to node ${i + 1}.`, pseudoLine: [2, 3], cppLine: [11, 12] });
        const hasL = g > 0;
        const hasR = g < n - 1;
        const names = { ...(hasL ? { left: `n${g - 1}` } : {}), gone: `n${g}`, ...(hasR ? { right: `n${g + 1}` } : {}) };
        push(nodes, names, { say: `Node ${k} holds ${head[g]}. Left: ${hasL ? head[g - 1] : 'nobody'}. Right: ${hasR ? head[g + 1] : 'nobody'}.`, pseudoLine: [4, 5], cppLine: [14, 15],
          ask: ask(`${head[g]} leaves. What has to be done on the left side?`,
            [hasL ? `next of ${head[g - 1]} must lead to ${hasR ? head[g + 1] : 'nothing'}` : `The head becomes ${hasR ? head[g + 1] : 'null'}`, hasL ? `It leads to ${head[g]} now.` : 'Nobody stands on the left, so the list begins on the right.', true],
            [hasL ? `prev of ${head[g - 1]} must change` : 'Nothing at all', hasL ? 'That arrow leads away from the gap.' : 'The list would still begin with the node that leaves.'],
            [`prev of ${head[g]} must change`, 'The arrows of the node that leaves do not matter.']) });
        if (hasL) nodes[g - 1].next = hasR ? `n${g + 1}` : null;
        push(nodes, { ...names, ...(!hasL && hasR ? { head: `n${g + 1}` } : {}) }, { say: hasL ? `next of ${head[g - 1]} ${hasR ? `leads to ${head[g + 1]}` : 'becomes null'}.` : hasR ? `The head moves to ${head[g + 1]}.` : 'The head becomes null.', pseudoLine: hasL ? [8, 9] : [6, 7], cppLine: hasL ? [18, 19] : [16, 17] });
        if (hasR) {
          nodes[g + 1].prev = hasL ? `n${g - 1}` : null;
          push(nodes, names, { say: `prev of ${head[g + 1]} ${hasL ? `leads to ${head[g - 1]}` : 'becomes null'}.`, pseudoLine: [10, 11], cppLine: [21, 22] });
        }
        const shown = nodes.filter((_, i) => i !== g);
        const result = shown.map((v) => v.val);
        push(shown, {}, { say: `Free ${head[g]}.`, pseudoLine: 12, cppLine: 24 });
        push(shown, {}, { say: result.length ? `The list is now ${result.join(', ')}.` : 'The list is empty now.', pseudoLine: 13, cppLine: 25, result });
        return steps;
      }
    }
  ],
  slips: [
    'Stopping one node early, as in a singly linked list, and removing the wrong node.',
    'Forgetting that the head changes for $k = 1$.',
    'Setting `right.prev` when the last node leaves.'
  ],
  quiz: [
    {
      q: 'For which $k$ does the returned head differ from the old one?',
      choices: [
        { text: 'Only for $k = 1$', why: 'Only then the first node leaves.', right: true },
        { text: 'For each $k$', why: 'If a later node leaves, the front stays.' },
        { text: 'For $k = n$', why: 'Only with $n = 1$.' }
      ]
    },
    {
      q: 'The last node leaves. How many arrows change?',
      choices: [
        { text: 'One', why: '`next` of the node before it becomes `null`.', right: true },
        { text: 'Two', why: 'On the right there is no node whose `prev` could change.' },
        { text: 'None', why: 'The node before it must learn that it is the last one.' }
      ]
    },
    {
      q: 'The length $n$ and the tail are known, and $k$ is near $n$. What is faster?',
      choices: [
        { text: 'Walk back from the tail', why: 'That takes only $n - k$ steps.', right: true },
        { text: 'Walk from the head', why: 'That takes $k - 1$ steps, which is more here.' },
        { text: 'Jump to node $k$', why: 'A list has no jumps.' }
      ]
    }
  ],
  cost: {
    time: '$O(k)$',
    timeExplain: 'A walk to node $k$, then a fixed number of changes.',
    space: '$O(1)$',
    spaceExplain: 'Three arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/delete-kth-element-of-dll',
    blog: null
  }
};
