// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertBehind(head, p, x):',
  '  left = head',
  '  for i from 1 to p:',
  '    left = left.next',
  '  right = left.next',
  '  node = new node with x',
  '  node.prev = left',
  '  node.next = right',
  '  left.next = node',
  '  if right is not null:',
  '    right.prev = node',
  '  return head'
];

export default {
  slug: 'insertion-in-dll',
  topic: 'linked-list',
  title: 'Insertion in DLL',
  summary: 'The basic move behind every insertion in a doubly linked list: go to node number $p$ (counted from $0$) and put a new node with the value $x$ right behind it. Up to four arrows must be set.',
  defaultInput: { head: [5, 8, 3], p: 1, x: 6 },
  extraInputs: [{ head: [4], p: 0, x: 9 }, { head: [1, 2], p: 0, x: 7 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 2 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, n), p: Math.floor(Math.random() * n), x: pool[n] };
  },
  expected({ head, p, x }) {
    return [...head.slice(0, p + 1), x, ...head.slice(p + 1)];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'bool good(Node* q, const vector<int>& want) {',
    '  Node* before = nullptr;',
    '  for (int v : want) { if (!q || q->val != v || q->prev != before) return false; before = q; q = q->next; }',
    '  return q == nullptr;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    Node* head = new Node(-1);',
    '    vector<int> want = {-1};',
    '    for (int i = 0; i < 9; ++i) {',
    '      int p = rand() % want.size();',
    '      head = insertBehind(head, p, i);',
    '      want.insert(want.begin() + p + 1, i);',
    '      if (!good(head, want)) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Four arrows sound like a puzzle. With names for both neighbours, the order does not matter any more.',
    uses: [
      { title: 'Opening a tab', detail: 'The new tab appears right behind the present one, with neighbours on both sides.' },
      { title: 'The key to the next lessons', detail: 'Inserting before the head, the tail or the $k$-th node is this move with one side missing or known.' }
    ]
  },
  story: {
    title: 'Name both neighbours first',
    text: 'A child joins a row in which everybody holds hands on both sides. First point at the two who will stand next to it: this one is left, that one is right. Now nobody can get lost. The new child gives one hand to each. Then the left one takes the new child\'s hand, and so does the right one. That makes four hands. At the end of the row there is no right one, and two hands are enough.'
  },
  guessFirst: {
    question: 'A node goes between two others. How many arrows have to be set?',
    choices: ['$2$', '$3$', '$4$'],
    correctIndex: 2,
    explanation: 'Two of the new node, one of the left and one of the right neighbour.'
  },
  onlyOneNote: 'You can do it without the name `right`, but then the order matters: the arrow of `left` must be changed last. A name is cheaper than an error.',
  approaches: [
    {
      id: 'name-then-link',
      name: 'Name the neighbours, then link',
      wasteful: null,
      idea: 'Find `left` and `right`. Set both arrows of the new node, then the arrow of each neighbour.',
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
        'Node* insertBehind(Node* head, int p, int x) {',
        '    Node* left = head;',
        '    for (int i = 1; i <= p; i++) {',
        '        left = left->next;',
        '    }',
        '    Node* right = left->next;',
        '    Node* node = new Node(x);',
        '    node->prev = left;',
        '    node->next = right;',
        '    left->next = node;',
        '    if (right != nullptr) {',
        '        right->prev = node;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Who has to know the new node?',
          answer: 'Both neighbours, and it has to know both of them.',
          choices: [
            { text: 'The left and the right neighbour', why: 'One arrow from each, and one to each.', right: true },
            { text: 'Only the left neighbour', why: 'Then the way back would miss the new node.' },
            { text: 'All nodes', why: 'Only neighbours are linked.' }
          ],
          code: ['link the new node with its left and its right neighbour'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Only the walk to node $p$.',
          choices: [
            { text: 'The steps to node number $p$', why: 'The linking is a fixed number of moves.', right: true },
            { text: 'Setting arrows in all later nodes', why: 'They keep their neighbours.' },
            { text: 'Making a node', why: 'Only one is made.' }
          ],
          code: ['walk to node p, call it left', 'put the new node behind left'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which arrows does the new node itself get?',
          answer: '`prev` to `left` and `next` to `right`.',
          choices: [
            { text: '`node.prev = left`, `node.next = right`', why: 'It stands between them.', right: true },
            { text: '`node.prev = right`, `node.next = left`', why: 'That is the wrong way round.' },
            { text: 'None, the neighbours are enough', why: 'From the new node, there would be no way on.' }
          ],
          code: ['left = node p, right = left.next', 'node = new node with x', 'node.prev = left, node.next = right', 'left.next = node, right.prev = node'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the name `right` save you from?',
          answer: 'Losing the rest when `left.next` changes.',
          choices: [
            { text: 'From losing the rest of the list', why: 'It is held even when no arrow leads to it for a moment.', right: true },
            { text: 'From walking to the end', why: 'You would not walk there anyway.' },
            { text: 'From making the new node', why: 'It is still needed.' }
          ],
          code: [plan[0], '  left = node number p', ...plan.slice(4, 9), '  right.prev = node', plan[11]],
          added: [0, 1, 2, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may `right.prev` not be set?',
          answer: 'When `right` is `null`.',
          choices: [
            { text: 'When `left` was the last node', why: 'Then there is no right neighbour.', right: true },
            { text: 'When `left` is the head', why: 'The head can have a right neighbour.' },
            { text: 'When $x$ is in the list already', why: 'Equal values are allowed.' }
          ],
          code: plan,
          added: [1, 2, 3, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can this move put a node before the head?',
          answer: 'It cannot. There is no left neighbour then.',
          choices: [
            { text: 'It cannot, that has its own rule', why: 'The new node then becomes the head.', right: true },
            { text: 'It can, with $p = 0$', why: 'That puts it behind the head.' },
            { text: 'It can, if the list has one node', why: 'Even then the node goes behind it.' }
          ],
          code: plan,
          added: [1, 11]
        }
      ],
      generateSteps({ head, p, x }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: nodes.map(({ id, val, tag }) => ({ id, val, ...(tag ? { tag } : {}) })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers: { ...pointers }, active: Object.values(pointers) }, vars: { p, x }, ...o });
        push({ left: 'n0' }, { say: `left starts at the head and has to get to node number ${p}.`, pseudoLine: 1, cppLine: 10 });
        for (let i = 1; i <= p; i++) push({ left: `n${i}` }, { say: `Step ${i}: left stands on ${head[i]}.`, pseudoLine: [2, 3], cppLine: [11, 12] });
        const last = p + 1 === n;
        const names = { left: `n${p}`, ...(last ? {} : { right: `n${p + 1}` }) };
        push(names, { say: last ? 'Behind left there is nothing, so right is null.' : `The node behind it, ${head[p + 1]}, is right.`, pseudoLine: 4, cppLine: 14 });
        const node = { id: 'new', val: x, tag: 'new', next: null, prev: null };
        nodes.splice(p + 1, 0, node);
        names.node = 'new';
        push(names, { say: `Make a node with ${x}. It is not linked yet.`, pseudoLine: 5, cppLine: 15,
          ask: ask('How many arrows must be set now?', [last ? 'Two that lead to a node' : 'Four', last ? `prev of ${x} and next of ${head[p]}. Behind ${x} there is nothing.` : `Two of ${x}, next of ${head[p]} and prev of ${head[p + 1]}.`, true], ['One', 'Each neighbour needs links in both directions.'], ['All arrows of the list', 'Only the neighbours are touched.']) });
        node.prev = `n${p}`;
        node.next = last ? null : `n${p + 1}`;
        push(names, { say: `${x} gets its own arrows: back to ${head[p]}, ${last ? 'and next stays null' : `and on to ${head[p + 1]}`}.`, pseudoLine: [6, 7], cppLine: [16, 17] });
        nodes[p].next = 'new';
        push(names, { say: `next of ${head[p]} leads to ${x}.`, pseudoLine: 8, cppLine: 18 });
        if (!last) {
          nodes[p + 2].prev = 'new';
          push(names, { say: `prev of ${head[p + 1]} leads to ${x}.`, pseudoLine: [9, 10], cppLine: [19, 20] });
        }
        const result = [...head.slice(0, p + 1), x, ...head.slice(p + 1)];
        push({}, { say: `The list is now ${result.join(', ')}, from both ends.`, pseudoLine: 11, cppLine: 22, result });
        return steps;
      }
    }
  ],
  slips: [
    'Changing `left.next` before the right neighbour has a name.',
    'Forgetting `right.prev`. Read backwards, the new node is then missing.',
    'Setting `right.prev` although there is no right neighbour.'
  ],
  quiz: [
    {
      q: 'A node is put behind the last node. Which arrows are not needed?',
      choices: [
        { text: 'The two between the new node and a right neighbour', why: 'There is none, so `node.next` stays `null`.', right: true },
        { text: 'The two between the new node and the left neighbour', why: 'They link it to the list.' },
        { text: 'All four are needed', why: 'Behind the last node there is nobody.' }
      ]
    },
    {
      q: 'Everything was done except `right.prev = node`. What is wrong?',
      choices: [
        { text: 'The way back jumps over the new node', why: '`right` still leads back to `left`.', right: true },
        { text: 'The way forwards jumps over it', why: '`left.next` is right.' },
        { text: 'The list is a ring', why: 'The ends are still `null`.' }
      ]
    },
    {
      q: 'Both neighbours have names. In which order must the four arrows be set?',
      choices: [
        { text: 'In any order', why: 'Nothing can be lost any more.', right: true },
        { text: '`left.next` first', why: 'It may come first, but it need not.' },
        { text: '`right.prev` last', why: 'It may come last, but it need not.' }
      ]
    }
  ],
  cost: {
    time: '$O(p)$',
    timeExplain: 'The walk to node $p$. The insertion itself takes a fixed number of steps.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-in-dll',
    blog: null
  }
};
