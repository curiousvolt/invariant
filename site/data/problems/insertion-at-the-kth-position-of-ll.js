// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertAt(head, k, x):',
  '  node = new node with x',
  '  if k == 1:',
  '    node.next = head',
  '    return node',
  '  prev = head',
  '  for i from 2 to k - 1:',
  '    prev = prev.next',
  '  node.next = prev.next',
  '  prev.next = node',
  '  return head'
];

export default {
  slug: 'insertion-at-the-kth-position-of-ll',
  topic: 'linked-list',
  title: 'Insertion at the Kth Position of Linked List',
  summary: 'Put a new node with the value $x$ into a linked list so that it becomes node number $k$, counted from $1$. $k$ is at most one more than the number of nodes. Return the head.',
  defaultInput: { head: [5, 8, 3], k: 3, x: 6 },
  extraInputs: [{ head: [], k: 1, x: 4 }, { head: [1, 2], k: 3, x: 7 }, { head: [9, 4], k: 1, x: 2 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 2 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), k: 1 + Math.floor(Math.random() * (n + 1)), x: pool[n] };
  },
  expected({ head, k, x }) {
    return [...head.slice(0, k - 1), x, ...head.slice(k - 1)];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    ListNode* head = nullptr;',
    '    vector<int> want, got;',
    '    for (int i = 0; i < 8; ++i) {',
    '      int k = 1 + rand() % (want.size() + 1);',
    '      head = insertAt(head, k, i);',
    '      want.insert(want.begin() + k - 1, i);',
    '    }',
    '    for (ListNode* q = head; q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The new node becomes number $k$. So the old number $k$ moves back, without moving at all.',
    uses: [
      { title: 'Jump the line', detail: 'Put a song at place three of a playlist.' },
      { title: 'One rule for front, middle and end', detail: 'Only the front needs a word of its own.' }
    ]
  },
  story: {
    title: 'A new wagon at place three',
    text: 'A wagon shall become number three of a train. Which couplings change? The one behind wagon two. So walk to wagon two, couple the old rest to the new wagon, and then the new wagon to wagon two. If the wagon shall become number one, there is no wagon before it: couple the whole train to it.'
  },
  guessFirst: {
    question: 'The new node shall become number $4$. On which node do you stop?',
    choices: ['Number $3$', 'Number $4$', 'Number $5$'],
    correctIndex: 0,
    explanation: 'Its arrow must lead to the new node.'
  },
  onlyOneNote: 'With a helper node before the head, the special rule for $k = 1$ is not needed. The move itself stays the same.',
  approaches: [
    {
      id: 'stop-before-k',
      name: 'Stop before place $k$',
      wasteful: null,
      idea: 'Walk to node $k - 1$. Link the new node to the rest, then link node $k - 1$ to the new node. For $k = 1$, the new node is the head.',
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
        'ListNode* insertAt(ListNode* head, int k, int x) {',
        '    ListNode* node = new ListNode(x);',
        '    if (k == 1) {',
        '        node->next = head;',
        '        return node;',
        '    }',
        '    ListNode* prev = head;',
        '    for (int i = 2; i <= k - 1; i++) {',
        '        prev = prev->next;',
        '    }',
        '    node->next = prev->next;',
        '    prev->next = node;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which two nodes become the neighbours of the new one?',
          answer: 'The old number $k - 1$ and the old number $k$.',
          choices: [
            { text: 'Old number $k - 1$ and old number $k$', why: 'The new node goes between them.', right: true },
            { text: 'Old number $k$ and old number $k + 1$', why: 'Then it would become number $k + 1$.' },
            { text: 'The head and the tail', why: 'Only in a very short list.' }
          ],
          code: ['put the node between old number k - 1 and old number k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Steps to node $k - 1$.',
          choices: [
            { text: 'Steps from node $1$ to node $k - 1$', why: 'There you can change the right arrow.', right: true },
            { text: 'Steps to the end', why: 'The end is not needed.' },
            { text: 'Moving each later node back', why: 'Their numbers change, but not their arrows.' }
          ],
          code: ['walk to node k - 1', 'set two arrows'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand on node $k - 1$. In which order are the arrows set?',
          answer: 'First the one of the new node, then the one of node $k - 1$.',
          choices: [
            { text: 'New node to the rest, then `prev` to the new node', why: 'The rest is never let go.', right: true },
            { text: '`prev` to the new node, then the new node to the rest', why: 'The rest can no longer be found by then.' },
            { text: 'Only `prev` to the new node', why: 'Then the rest is lost.' }
          ],
          code: ['prev = node k - 1', 'node.next = prev.next', 'prev.next = node'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The head, the new node and the walking `prev`.',
          choices: [
            { text: '`head`, `node` and `prev`', why: 'The rest hangs on `prev.next`.', right: true },
            { text: 'All nodes with their numbers', why: 'Counting along the way is enough.' },
            { text: 'Only `node`', why: 'It must be hung on something.' }
          ],
          code: [plan[0], plan[1], '  prev = node k - 1', ...plan.slice(8)],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'How many steps does `prev` take for $k = 2$?',
          answer: 'None. It stands on node $1$ already.',
          choices: [
            { text: 'None', why: 'The loop from $2$ to $1$ does not run.', right: true },
            { text: 'One', why: 'Then it would stand on node $2$, one too far.' },
            { text: 'Two', why: 'That is right for $k = 4$.' }
          ],
          code: [plan[0], plan[1], ...plan.slice(5)],
          added: [2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if $k$ is one more than the number of nodes?',
          answer: 'The node goes to the end. `prev.next` is `null`, and that is copied.',
          choices: [
            { text: 'It works without a special rule', why: 'The new node points to `null` and is the last one.', right: true },
            { text: 'It needs a special rule', why: 'The two arrows are right as they are.' },
            { text: 'It is an error', why: 'Only a larger $k$ would leave a gap.' }
          ],
          code: plan,
          added: [2, 3, 4]
        }
      ],
      generateSteps({ head, k, x }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const out = [...head.slice(0, k - 1), x, ...head.slice(k - 1)];
        // state 0: only the list; 1: node made; 2: node points to the rest; 3: linked
        const push = (state, pointers, o) => {
          const nodes = head.map((val, i) => ({ id: id(i), val }));
          const edges = head.slice(1).map((_, i) => ({ from: id(i), to: id(i + 1) })).filter((e) => state < 3 || e.to !== id(k - 1));
          if (state) nodes.splice(k - 1, 0, { id: 'new', val: x, tag: 'new' });
          if (state > 1 && k <= n) edges.push({ from: 'new', to: id(k - 1), tone: 'sage' });
          if (state > 2 && k > 1) edges.push({ from: id(k - 2), to: 'new', tone: 'sage' });
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: { k, x }, ...o });
        };
        if (k === 1) {
          push(1, { node: 'new', ...(n ? { head: id(0) } : {}) }, { say: `Make a node with ${x}. It shall become number 1.`, pseudoLine: [1, 2], cppLine: [9, 10],
            ask: ask('The new node becomes number 1. What must it point to?', [n ? `The old head, ${head[0]}` : 'null, nothing', n ? 'It becomes number 2.' : 'The list was empty.', true], ['Itself', 'Then a walk would never end.'], [n > 1 ? `The last node, ${head[n - 1]}` : 'Another new node', n > 1 ? 'Then the nodes before it would be lost.' : 'Only one node is made.']) });
          push(2, { head: 'new' }, { say: `The list is now ${out.join(', ')}.`, pseudoLine: [3, 4], cppLine: [11, 12], result: out });
          return steps;
        }
        push(0, { prev: id(0) }, { say: `The new node shall become number ${k}. So prev has to get to node ${k - 1}.`, pseudoLine: 5, cppLine: 14 });
        for (let i = 2; i < k; i++) push(0, { prev: id(i - 1) }, { say: `Step on. prev stands on node ${i}, with the value ${head[i - 1]}.`, pseudoLine: [6, 7], cppLine: [15, 16] });
        push(1, { prev: id(k - 2), node: 'new' }, { say: `prev is in place. The new node with ${x} waits.`, pseudoLine: 8, cppLine: 18,
          ask: ask('What does the new node have to point to?', [k <= n ? `The node with ${head[k - 1]}` : 'null, nothing', k <= n ? `It was number ${k} so far and becomes number ${k + 1}.` : 'The new node becomes the last one.', true], [`The node with ${head[k - 2]}`, 'That one stands before it.'], ['Itself', 'Then a walk would never end.']) });
        push(2, { prev: id(k - 2), node: 'new' }, { say: k <= n ? `${x} points to ${head[k - 1]}.` : `${x} points to null.`, pseudoLine: 8, cppLine: 18 });
        push(3, { prev: id(k - 2), node: 'new' }, { say: `${head[k - 2]} points to ${x}.`, pseudoLine: 9, cppLine: 19 });
        push(3, {}, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 10, cppLine: 20, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Stopping on node $k$. The new node then becomes number $k + 1$.',
    'Setting the arrow of `prev` first and losing the rest.',
    'Not returning the new node for $k = 1$.'
  ],
  quiz: [
    {
      q: 'The list is $1, 2, 4, 5$. Which $k$ puts a $3$ in the right place?',
      choices: [
        { text: '$3$', why: 'The $3$ becomes the third node.', right: true },
        { text: '$2$', why: 'Then it would stand before the $2$.' },
        { text: '$4$', why: 'Then it would stand behind the $4$.' }
      ]
    },
    {
      q: 'What is the number of the old node $k$ afterwards?',
      choices: [
        { text: '$k + 1$', why: 'One node more stands before it.', right: true },
        { text: '$k$', why: 'That is the new node now.' },
        { text: '$k - 1$', why: 'Nothing was removed before it.' }
      ]
    },
    {
      q: 'For which $k$ is the work largest?',
      choices: [
        { text: 'For the largest $k$', why: 'The walk is longest.', right: true },
        { text: 'For $k = 1$', why: 'There is no walk at all.' },
        { text: 'It is the same for all', why: 'Setting the arrows is, but the walk is not.' }
      ]
    }
  ],
  cost: {
    time: '$O(k)$',
    timeExplain: 'A walk to node $k - 1$ and two arrows.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-at-the-kth-position-of-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/insert-node-at-kth-position-in-linked-list'
  }
};
