// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertBeforeKth(head, k, x):',
  '  right = head',
  '  for i from 2 to k:',
  '    right = right.next',
  '  left = right.prev',
  '  node = new node with x',
  '  node.prev = left',
  '  node.next = right',
  '  right.prev = node',
  '  if left is null:',
  '    return node',
  '  left.next = node',
  '  return head'
];

export default {
  slug: 'insert-node-before-kth-node-in-dll',
  topic: 'linked-list',
  title: 'Insert Node Before (kth Node) in Doubly Linked List',
  summary: 'Put a new node with the value $x$ right before node number $k$ of a doubly linked list, counted from $1$. The list has at least $k$ nodes. Return the head.',
  defaultInput: { head: [5, 8, 6, 9], k: 3, x: 7 },
  extraInputs: [{ head: [4], k: 1, x: 2 }, { head: [1, 3], k: 2, x: 6 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 2 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, n), k: 1 + Math.floor(Math.random() * n), x: pool[n] };
  },
  expected({ head, k, x }) {
    return [...head.slice(0, k - 1), x, ...head.slice(k - 1)];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    Node* head = new Node(100);',
    '    vector<int> want = {100};',
    '    for (int n = 0; n < 9; ++n) {',
    '      int k = 1 + rand() % want.size();',
    '      head = insertBeforeKth(head, k, n);',
    '      want.insert(want.begin() + k - 1, n);',
    '      Node* q = head;',
    '      Node* before = nullptr;',
    '      for (int v : want) { if (!q || q->val != v || q->prev != before) return 1; before = q; q = q->next; }',
    '      if (q) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Walk onto node $k$, then look back once. The gap lies between the two nodes you hold.',
    uses: [
      { title: 'A song at place three', detail: 'The new song goes before the present third one.' },
      { title: 'No counting trouble', detail: 'You stop on the node that is named in the task, not one before it.' }
    ]
  },
  story: {
    title: 'May I stand before you?',
    text: 'Count along the row to child number $k$ and ask it: who stands on your left? The new child steps in between. It gives one hand to each, and both take it. If child $k$ is the first one, nobody stands on its left. Then the new child is the new first.'
  },
  guessFirst: {
    question: 'The new node goes before node $k$. Which number does it get itself?',
    choices: ['$k - 1$', '$k$', '$k + 1$'],
    correctIndex: 1,
    explanation: 'It takes the place of the old node $k$, which becomes number $k + 1$.'
  },
  onlyOneNote: 'You could stop on node $k - 1$ and insert behind it. For $k = 1$ there is no such node, so stopping on node $k$ is simpler.',
  approaches: [
    {
      id: 'between-left-and-k',
      name: 'Between node $k$ and the node before it',
      wasteful: null,
      idea: 'Walk to node $k$, read the node before it, and put the new node between them.',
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
        'Node* insertBeforeKth(Node* head, int k, int x) {',
        '    Node* right = head;',
        '    for (int i = 2; i <= k; i++) {',
        '        right = right->next;',
        '    }',
        '    Node* left = right->prev;',
        '    Node* node = new Node(x);',
        '    node->prev = left;',
        '    node->next = right;',
        '    right->prev = node;',
        '    if (left == nullptr) {',
        '        return node;',
        '    }',
        '    left->next = node;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does "before node $k$" mean?',
          answer: 'Between node $k - 1$ and node $k$.',
          choices: [
            { text: 'Between node $k - 1$ and node $k$', why: 'Node $k$ is the right neighbour of the new one.', right: true },
            { text: 'Between node $k$ and node $k + 1$', why: 'That is behind node $k$.' },
            { text: 'In place of node $k$', why: 'Node $k$ stays in the list.' }
          ],
          code: ['put the node between node k - 1 and node k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: '$k - 1$ steps to node $k$.',
          choices: [
            { text: 'Steps from node $1$ to node $k$', why: 'You begin on the head, which is number $1$.', right: true },
            { text: 'Steps to the end', why: 'You can stop at node $k$.' },
            { text: 'Steps back from node $k$', why: 'One look back is enough.' }
          ],
          code: ['walk to node k, call it right', 'put the node before right'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is done with the four arrows?',
          answer: 'Both of the new node are set, then `right.prev` and `left.next`.',
          choices: [
            { text: 'New node to both sides, both sides to the new node', why: 'Two links with two directions each.', right: true },
            { text: 'Only the new node to both sides', why: 'A walk through the list would miss it.' },
            { text: 'Only both sides to the new node', why: 'A walk would get stuck there.' }
          ],
          code: ['right = node k, left = right.prev', 'node.prev = left, node.next = right', 'right.prev = node', 'left.next = node'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What are `left` and `right`?',
          answer: 'The neighbours of the gap, named before any arrow changes.',
          choices: [
            { text: 'The two nodes around the gap', why: 'With both named, the order of the moves does not matter.', right: true },
            { text: 'The two ends of the list', why: 'The ends play no role.' },
            { text: 'The smaller and the larger value', why: 'Values are not compared.' }
          ],
          code: [plan[0], '  right = node number k', ...plan.slice(4, 9), plan[11], plan[12]],
          added: [0, 1, 2, 3, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is `left` tested, but not `right`?',
          answer: 'Node $k$ always exists, but node $k - 1$ may not.',
          choices: [
            { text: 'For $k = 1$ there is no left neighbour', why: 'Node $k$ itself is promised by the task.', right: true },
            { text: 'For the last node there is no right neighbour', why: '`right` is node $k$ itself, not what comes behind it.' },
            { text: 'Both should be tested', why: '`right` is never `null` here.' }
          ],
          code: plan,
          added: [1, 2, 3, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can a node be put at the very end with this function?',
          answer: 'It cannot. The last place it reaches is before the last node.',
          choices: [
            { text: 'It cannot', why: 'It always goes before a node that exists.', right: true },
            { text: 'It can, with $k = n$', why: 'That puts it before the last node.' },
            { text: 'It can, with $k = n + 1$', why: 'There is no node with this number.' }
          ],
          code: plan,
          added: [9, 10, 12]
        }
      ],
      generateSteps({ head, k, x }) {
        const steps = [];
        const n = head.length;
        const nodes = head.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < n ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));
        const push = (pointers, o) => steps.push({ items: [], graph: { layout: 'list', nodes: nodes.map(({ id, val, tag }) => ({ id, val, ...(tag ? { tag } : {}) })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers: { ...pointers }, active: Object.values(pointers) }, vars: { k, x }, ...o });
        push({ right: 'n0' }, { say: `Start on node 1 and go to node ${k}.`, pseudoLine: 1, cppLine: 10 });
        for (let i = 1; i < k; i++) push({ right: `n${i}` }, { say: `Step on to node ${i + 1}, with the value ${head[i]}.`, pseudoLine: [2, 3], cppLine: [11, 12] });
        const r = head[k - 1];
        const l = k > 1 ? head[k - 2] : null;
        const names = { ...(k > 1 ? { left: `n${k - 2}` } : {}), right: `n${k - 1}` };
        push(names, { say: k > 1 ? `Before ${r} stands ${l}. The gap is between them.` : `Nobody stands before ${r}.`, pseudoLine: 4, cppLine: 14 });
        const node = { id: 'new', val: x, tag: 'new', next: null, prev: null };
        nodes.splice(k - 1, 0, node);
        names.node = 'new';
        push(names, { say: `Make a node with ${x}.`, pseudoLine: 5, cppLine: 15,
          ask: ask(`Where does prev of ${x} have to lead?`, [k > 1 ? `To ${l}` : 'To null, nothing', k > 1 ? 'It is the left neighbour.' : `${x} becomes the first node.`, true], [`To ${r}`, 'That is the right neighbour.'], [k < n ? `To ${head[k]}` : 'To itself', k < n ? `It stands behind ${r}.` : 'A node is not its own neighbour.']) });
        node.prev = k > 1 ? `n${k - 2}` : null;
        node.next = `n${k - 1}`;
        push(names, { say: `${x} leads back to ${k > 1 ? l : 'nothing'} and on to ${r}.`, pseudoLine: [6, 7], cppLine: [16, 17] });
        nodes[k].prev = 'new';
        push(names, { say: `prev of ${r} leads to ${x}.`, pseudoLine: 8, cppLine: 18 });
        const result = [...head.slice(0, k - 1), x, ...head.slice(k - 1)];
        if (k > 1) {
          nodes[k - 2].next = 'new';
          push(names, { say: `next of ${l} leads to ${x}.`, pseudoLine: 11, cppLine: 22 });
          push({}, { say: `The list is now ${result.join(', ')}.`, pseudoLine: 12, cppLine: 23, result });
        } else push({ head: 'new' }, { say: `${x} is the new head. The list is now ${result.join(', ')}.`, pseudoLine: [9, 10], cppLine: [19, 20], result });
        return steps;
      }
    }
  ],
  slips: [
    'Putting the node behind node $k$.',
    'Not returning the new head for $k = 1$.',
    'Forgetting `right.prev`, so that the way back misses the new node.'
  ],
  quiz: [
    {
      q: 'The list is $2, 4, 6$ and $k = 2$, $x = 9$. What comes out?',
      choices: [
        { text: '$2, 9, 4, 6$', why: 'Node $2$ is the $4$, and $9$ goes before it.', right: true },
        { text: '$2, 4, 9, 6$', why: 'That is behind node $2$.' },
        { text: '$9, 2, 4, 6$', why: 'That would be $k = 1$.' }
      ]
    },
    {
      q: 'Which node numbers change?',
      choices: [
        { text: 'All from the old number $k$ on grow by one', why: 'One more node stands before them.', right: true },
        { text: 'All numbers', why: 'The nodes before the gap keep theirs.' },
        { text: 'None', why: 'The new node pushes the later ones back.' }
      ]
    },
    {
      q: 'What would be different in a singly linked list?',
      choices: [
        { text: 'You would have to stop on node $k - 1$', why: 'From node $k$ there is no way back.', right: true },
        { text: 'Nothing', why: '`right.prev` does not exist there.' },
        { text: 'It is not possible', why: 'It is, with a stop one node earlier.' }
      ]
    }
  ],
  cost: {
    time: '$O(k)$',
    timeExplain: 'A walk to node $k$, then four arrows.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insert-node-before-kth-node-in-dll',
    blog: null
  }
};
