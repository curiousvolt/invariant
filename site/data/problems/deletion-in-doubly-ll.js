// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteBehind(head, p):',
  '  left = head',
  '  for i from 1 to p:',
  '    left = left.next',
  '  gone = left.next',
  '  if gone is null:',
  '    return head',
  '  right = gone.next',
  '  left.next = right',
  '  if right is not null:',
  '    right.prev = left',
  '  free gone',
  '  return head'
];

export default {
  slug: 'deletion-in-doubly-ll',
  topic: 'linked-list',
  title: 'Deletion in Doubly LL',
  summary: 'The basic move behind every deletion in a doubly linked list: go to node number $p$ (counted from $0$) and remove the node behind it. Two arrows must be set. If nothing is behind it, the list stays as it is.',
  defaultInput: { head: [5, 8, 3, 9], p: 1 },
  extraInputs: [{ head: [4], p: 0 }, { head: [1, 2, 3], p: 1 }, { head: [7, 6], p: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 2);
    return { head: pool.slice(0, n), p: Math.floor(Math.random() * n) };
  },
  expected({ head, p }) {
    return head.filter((_, i) => i !== p + 1);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'Node* make(const vector<int>& a) {',
    '  Node *head = nullptr, *tail = nullptr;',
    '  for (int v : a) { Node* q = new Node(v); q->prev = tail; if (tail) tail->next = q; else head = q; tail = q; }',
    '  return head;',
    '}',
    'bool good(Node* q, const vector<int>& want) {',
    '  Node* before = nullptr;',
    '  for (int v : want) { if (!q || q->val != v || q->prev != before) return false; before = q; q = q->next; }',
    '  return q == nullptr;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 8, p = rand() % n;',
    '    vector<int> a, want;',
    '    for (int i = 0; i < n; ++i) { a.push_back(i); if (i != p + 1) want.push_back(i); }',
    '    if (!good(deleteBehind(make(a), p), want)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One arrow is enough in a simple chain. Here there are two, and the second one is easily forgotten.',
    uses: [
      { title: 'Closing a tab', detail: 'The tab before and the tab after become neighbours, in both directions.' },
      { title: 'The key to the next lessons', detail: 'Deleting the head, the tail or the $k$-th node is this move with one side missing.' }
    ]
  },
  story: {
    title: 'Two hands to join',
    text: 'Children stand in a row and hold hands on both sides. One child leaves. The child on the left and the child on the right now have to take each other\'s hands: the left one reaches to the right, and the right one reaches to the left. If the child who leaves was the last one, there is nobody on the right, and only the left child has something to do.'
  },
  guessFirst: {
    question: 'In $5, 8, 3, 9$ the $3$ leaves. Which two arrows must be set anew?',
    choices: ['`next` of $8$ and `prev` of $9$', '`next` of $5$ and `prev` of $8$', 'Both arrows of $3$'],
    correctIndex: 0,
    explanation: 'These two led to $3$. Now they must lead to each other.'
  },
  onlyOneNote: 'There is just this one move. What changes from task to task is only how you find the place and whether one side is missing.',
  approaches: [
    {
      id: 'join-the-neighbours',
      name: 'Join the two neighbours',
      wasteful: null,
      idea: 'Name the neighbours `left` and `right`. Let them point to each other, and free the node between them.',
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
        'Node* deleteBehind(Node* head, int p) {',
        '    Node* left = head;',
        '    for (int i = 1; i <= p; i++) {',
        '        left = left->next;',
        '    }',
        '    Node* gone = left->next;',
        '    if (gone == nullptr) {',
        '        return head;',
        '    }',
        '    Node* right = gone->next;',
        '    left->next = right;',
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
          question: 'What has to be true after a node was removed?',
          answer: 'Its two neighbours point to each other.',
          choices: [
            { text: 'Left and right neighbour point to each other', why: 'Then the list is whole in both directions.', right: true },
            { text: 'Only the left one points to the right one', why: 'On the way back you would still meet the removed node.' },
            { text: 'Both neighbours point to `null`', why: 'Then the list would be cut in two.' }
          ],
          code: ['join the neighbours of the node that leaves, in both directions'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Only the walk to node $p$.',
          choices: [
            { text: 'The steps to node number $p$', why: 'The deletion itself has a fixed number of moves.', right: true },
            { text: 'Setting arrows in each node', why: 'Only the two neighbours change.' },
            { text: 'A walk from both ends', why: 'You hold only the head.' }
          ],
          code: ['walk to node p, call it left', 'join left and the node after the next'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines that join the neighbours?',
          answer: '`left.next = right` and `right.prev = left`.',
          choices: [
            { text: '`left.next = right`, `right.prev = left`', why: 'One arrow for each direction.', right: true },
            { text: '`left.next = right`, `left.prev = right`', why: 'Both would belong to the same node, and its way back would be wrong.' },
            { text: '`gone.next = null`, `gone.prev = null`', why: 'The neighbours would still lead to it.' }
          ],
          code: ['left = node p', 'gone = left.next', 'right = gone.next', 'left.next = right', 'right.prev = left'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why give all three nodes a name?',
          answer: 'With names, the order of the moves no longer matters.',
          choices: [
            { text: 'So that nothing is lost while arrows change', why: '`right` is held even after `left.next` has changed.', right: true },
            { text: 'Because the program needs three nodes', why: 'It could do with fewer, but errors come easily.' },
            { text: 'To return all three', why: 'Only the head is returned.' }
          ],
          code: [plan[0], '  left = node number p', plan[4], plan[7], plan[8], '  right.prev = left', plan[11], plan[12]],
          added: [0, 1, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Before which line must you test `right`?',
          answer: 'Before `right.prev = left`.',
          choices: [
            { text: 'Before setting `right.prev`', why: 'If the last node leaves, `right` is `null` and has no arrows.', right: true },
            { text: 'Before setting `left.next`', why: '`left.next = null` is fine: `left` is then the last node.' },
            { text: 'Before freeing `gone`', why: '`gone` was tested before.' }
          ],
          code: [...plan.slice(0, 5), ...plan.slice(7)],
          added: [1, 2, 3, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Node $p$ is the last one. What happens?',
          answer: '`gone` is `null`. The list is returned unchanged.',
          choices: [
            { text: 'Nothing changes', why: 'Behind the last node there is nothing to remove.', right: true },
            { text: 'Node $p$ is removed', why: 'The node behind it was meant.' },
            { text: 'The program fails', why: '`gone` is tested before it is used.' }
          ],
          code: plan,
          added: [5, 6]
        }
      ],
      generateSteps({ head, p }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        let shown = nodes;
        const push = (pointers, o) => {
          const here = new Set(shown.map((x) => x.id));
          steps.push({ items: [], graph: { layout: 'list', nodes: shown.map(({ id, val }) => ({ id, val })), edges: shown.flatMap((x) => [[x.next, ''], [x.prev, 'faded']].filter(([t]) => t && here.has(t)).map(([to, tone]) => ({ from: x.id, to, ...(tone ? { tone } : {}) }))), pointers, active: Object.values(pointers) }, vars: { p }, ...o });
        };
        push({ left: 'n0' }, { say: `left starts at the head and has to get to node number ${p}.`, pseudoLine: 1, cppLine: 10 });
        for (let i = 1; i <= p; i++) push({ left: `n${i}` }, { say: `Step ${i}: left stands on ${head[i]}.`, pseudoLine: [2, 3], cppLine: [11, 12] });
        if (p + 1 === n) {
          push({ left: `n${p}` }, { say: `Behind ${head[p]} there is nothing.`, pseudoLine: [4, 5], cppLine: [14, 15], ask: ask('gone is null. What has to be done?', ['Nothing', 'There is no node to remove.', true], [`Remove ${head[p]}`, 'Only the node behind it was meant.'], ['Set prev of the head', 'The head is right as it is.']) });
          push({}, { say: 'The list stays as it is.', pseudoLine: 6, cppLine: 16, result: [...head] });
          return steps;
        }
        const last = p + 2 === n;
        const names = { left: `n${p}`, gone: `n${p + 1}`, ...(last ? {} : { right: `n${p + 2}` }) };
        push(names, { say: `${head[p + 1]} has to go. ${last ? 'Nothing stands on its right.' : `Its neighbours are ${head[p]} and ${head[p + 2]}.`}`, pseudoLine: [4, 7], cppLine: [14, 18],
          ask: ask('How many arrows have to be set anew?',
            ['One', last ? `Only next of ${head[p]}: on the right there is nobody.` : `prev of ${head[p + 2]} leads to ${head[p + 1]} as well.`, last],
            ['Two', last ? 'There is no right neighbour whose prev could change.' : `next of ${head[p]} and prev of ${head[p + 2]}.`, !last],
            ['Four', 'The arrows of the node that leaves do not matter.']) });
        nodes[p].next = last ? null : `n${p + 2}`;
        push(names, { say: last ? `next of ${head[p]} becomes null.` : `next of ${head[p]} leads to ${head[p + 2]}.`, pseudoLine: 8, cppLine: 19 });
        if (!last) {
          nodes[p + 2].prev = `n${p}`;
          push(names, { say: `prev of ${head[p + 2]} leads to ${head[p]}. No neighbour leads to ${head[p + 1]} any more.`, pseudoLine: [9, 10], cppLine: [20, 21] });
        }
        shown = nodes.filter((_, i) => i !== p + 1);
        push({ left: `n${p}`, ...(last ? {} : { right: `n${p + 2}` }) }, { say: `Free ${head[p + 1]}.`, pseudoLine: 11, cppLine: 23 });
        const result = head.filter((_, i) => i !== p + 1);
        push({}, { say: `The list is now ${result.join(', ')}, from both ends.`, pseudoLine: 12, cppLine: 24, result });
        return steps;
      }
    }
  ],
  slips: [
    'Setting only `left.next`. Read backwards, the removed node is still there.',
    'Setting `right.prev` without testing whether there is a right neighbour.',
    'Freeing the node before its `next` was read.'
  ],
  quiz: [
    {
      q: 'Only `left.next = right` was done. What do you see from the end, walking back?',
      choices: [
        { text: 'The removed node is still met', why: '`right.prev` still leads to it.', right: true },
        { text: 'Everything is right', why: 'The two directions no longer agree.' },
        { text: 'The walk stops at `right`', why: 'Its `prev` is not `null`.' }
      ]
    },
    {
      q: 'You hold only `gone`. Can you remove it in a doubly linked list?',
      choices: [
        { text: 'You can: `gone.prev` and `gone.next` name the neighbours', why: 'That is the strength of the second arrow.', right: true },
        { text: 'You cannot, the node before is unknown', why: 'That is so in a singly linked list.' },
        { text: 'Only if it is the last one', why: 'It works in the middle too.' }
      ]
    },
    {
      q: 'How many arrows change when a node in the middle leaves?',
      choices: [
        { text: 'Two', why: 'One for each direction.', right: true },
        { text: 'One', why: 'That is right for a singly linked list.' },
        { text: 'As many as nodes behind it', why: 'Those nodes keep their neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(p)$',
    timeExplain: 'The walk to node $p$. The deletion itself takes a fixed number of steps.',
    space: '$O(1)$',
    spaceExplain: 'Three arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/deletion-in-doubly-ll',
    blog: null
  }
};
