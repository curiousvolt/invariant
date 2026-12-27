// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertBehind(head, p, x):',
  '  prev = head',
  '  for i from 1 to p:',
  '    prev = prev.next',
  '  node = new node with x',
  '  node.next = prev.next',
  '  prev.next = node',
  '  return head'
];

export default {
  slug: 'insertion-in-linked-list',
  topic: 'linked-list',
  title: 'Insertion in Linked List',
  summary: 'The basic move behind every insertion: go to node number $p$ (counted from $0$) and put a new node with the value $x$ right behind it.',
  defaultInput: { head: [5, 8, 3], p: 1, x: 6 },
  extraInputs: [{ head: [4], p: 0, x: 9 }, { head: [1, 2, 3], p: 2, x: 7 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 2 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), p: Math.floor(Math.random() * n), x: pool[n] };
  },
  expected({ head, p, x }) {
    return [...head.slice(0, p + 1), x, ...head.slice(p + 1)];
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 8, p = rand() % n;',
    '    ListNode* head = nullptr;',
    '    for (int i = n - 1; i >= 0; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 0; i < n; ++i) { want.push_back(i); if (i == p) want.push_back(99); }',
    '    for (ListNode* q = insertBehind(head, p, 99); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two arrows have to be set. In the wrong order, you lose the rest of the list.',
    uses: [
      { title: 'Putting something in between', detail: 'A song into a playlist, a stop into a route: nothing else has to move.' },
      { title: 'The key to the next lessons', detail: 'Insertion at the $k$-th place or before a value is this move after a different search.' }
    ]
  },
  story: {
    title: 'Take the new hand first',
    text: 'Children stand in a row, each holding the hand of the next one. A new child wants to join between two of them. If the front child lets go first, the rest of the row runs away. So the new child takes the hand of the child behind first. Now the rest is held twice. Then the front child lets go and takes the hand of the new child. Nobody was lost at any moment.'
  },
  guessFirst: {
    question: 'The chain is $5, 8, 3$ and $6$ shall go between $8$ and $3$. Which arrow do you set first?',
    choices: ['$8 \\to 6$', '$6 \\to 3$', '$3 \\to 6$'],
    correctIndex: 1,
    explanation: 'As long as $8$ still points to $3$, you can read where $3$ is. After $8 \\to 6$ that is gone.'
  },
  onlyOneNote: 'Two arrows, one safe order. You can also remember the rest in an extra variable first. Then the order no longer matters, but it is one line more.',
  approaches: [
    {
      id: 'two-arrows',
      name: 'New arrow first, old arrow second',
      wasteful: null,
      idea: 'Go to the node before the gap. Let the new node point to the rest, then let the node before point to the new node.',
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
        'ListNode* insertBehind(ListNode* head, int p, int x) {',
        '    ListNode* prev = head;',
        '    for (int i = 1; i <= p; i++) {',
        '        prev = prev->next;',
        '    }',
        '    ListNode* node = new ListNode(x);',
        '    node->next = prev->next;',
        '    prev->next = node;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What has to change to put a node between two others?',
          answer: 'The front one points to the new one, and the new one to the back one.',
          choices: [
            { text: 'Two arrows', why: 'One into the new node, one out of it.', right: true },
            { text: 'All arrows behind the gap', why: 'The nodes there keep their neighbours.' },
            { text: 'The values of the later nodes', why: 'That is how a plain list makes room.' }
          ],
          code: ['link the new node to the rest, then the node before to the new node'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Only the walk to the node before the gap.',
          choices: [
            { text: 'Following arrows to node number $p$', why: 'After that, two arrows are set and it is done.', right: true },
            { text: 'Setting an arrow for each later node', why: 'Their arrows stay as they are.' },
            { text: 'Nothing', why: 'You begin at the head and have to get to node $p$.' }
          ],
          code: ['walk to node number p', 'put the new node behind it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines, in the right order?',
          answer: '`node.next = prev.next`, then `prev.next = node`.',
          choices: [
            { text: '`node.next = prev.next`, then `prev.next = node`', why: 'The rest is held before the old arrow goes.', right: true },
            { text: '`prev.next = node`, then `node.next = prev.next`', why: '`prev.next` is the new node by then, so it would point to itself.' },
            { text: 'Only `prev.next = node`', why: 'Then the rest of the list is lost.' }
          ],
          code: ['prev = node number p', 'node = new node with x', 'node.next = prev.next', 'prev.next = node'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you hold?',
          answer: 'The head, the node before the gap and the new node.',
          choices: [
            { text: '`head`, `prev` and `node`', why: 'The rest is reached through `prev.next`.', right: true },
            { text: 'All nodes behind the gap', why: 'Whoever holds the first of them holds them all.' },
            { text: 'Only `node`', why: 'Then you could not hang it anywhere.' }
          ],
          code: [plan[0], plan[1], '  walk p steps with prev', ...plan.slice(4)],
          added: [1, 2, 3, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The node before the gap is the last one. Is a special rule needed?',
          answer: 'None is. The new node then points to `null`.',
          choices: [
            { text: 'None is needed', why: '`prev.next` is `null`, and exactly that is right for a last node.', right: true },
            { text: 'The new node must point to the head', why: 'That would make a ring.' },
            { text: 'The insertion must be refused', why: 'Putting something at the end is allowed.' }
          ],
          code: plan,
          added: [2, 3, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can this move put a node before the head?',
          answer: 'It cannot. The head has no node before it.',
          choices: [
            { text: 'It cannot, that place needs its own rule', why: 'There the new node points to the old head and becomes the head itself.', right: true },
            { text: 'It can, with $p = 0$', why: 'That puts it behind the head.' },
            { text: 'It can, with a larger $p$', why: 'That goes further to the back.' }
          ],
          code: plan,
          added: [1, 7]
        }
      ],
      generateSteps({ head, p, x }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        let stage = 0;
        const push = (pointers, o) => {
          const nodes = head.map((val, i) => ({ id: id(i), val, ...(i ? {} : { tag: 'head' }) }));
          const edges = head.slice(1).flatMap((_, i) => (stage === 3 && i === p ? [] : [{ from: id(i), to: id(i + 1) }]));
          if (stage > 0) nodes.splice(p + 1, 0, { id: 'new', val: x, tag: 'new' });
          if (stage > 1 && p + 1 < n) edges.push({ from: 'new', to: id(p + 1), tone: 'sage' });
          if (stage > 2) edges.push({ from: id(p), to: 'new', tone: 'sage' });
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: { p, x }, ...o });
        };
        const rest = p + 1 < n ? `the node with ${head[p + 1]}` : 'null, nothing';
        push({ prev: id(0) }, { say: `prev starts at the head. It has to get to node number ${p}.`, pseudoLine: 1, cppLine: 9 });
        for (let i = 1; i <= p; i++) push({ prev: id(i) }, { say: `Step ${i}: prev stands on ${head[i]}.`, pseudoLine: [2, 3], cppLine: [10, 11] });
        stage = 1;
        push({ prev: id(p), node: 'new' }, {
          say: `Make a new node with ${x}. Nothing points to it yet.`, pseudoLine: 4, cppLine: 13,
          ask: ask(`The node with ${x} shall stand behind ${head[p]}. Which arrow is set first?`,
            [`From ${x} to ${rest}`, `${head[p]} still knows what comes next, so it can be read there.`, true],
            [`From ${head[p]} to ${x}`, 'Then it could no longer be read what came behind.'],
            [`From ${x} to ${head[p]}`, 'Arrows lead forwards.'])
        });
        stage = 2;
        push({ prev: id(p), node: 'new' }, { say: `${x} points to ${rest}, just like ${head[p]} still does.`, pseudoLine: 5, cppLine: 14 });
        stage = 3;
        push({ prev: id(p), node: 'new' }, { say: `Now ${head[p]} points to ${x}. The gap is closed.`, pseudoLine: 6, cppLine: 15 });
        const result = [...head.slice(0, p + 1), x, ...head.slice(p + 1)];
        push({}, { say: `The chain is now ${result.join(', ')}.`, pseudoLine: 7, cppLine: 16, result });
        return steps;
      }
    }
  ],
  slips: [
    'Setting the arrow of the node before first. The rest of the list is then lost.',
    'Walking one node too far.',
    'Forgetting to give the new node its own arrow.'
  ],
  quiz: [
    {
      q: 'You already hold the node before the gap. How much work is the insertion?',
      choices: [
        { text: 'A fixed small number of steps', why: 'Two arrows, however long the list is.', right: true },
        { text: 'One step for each later node', why: 'They do not move.' },
        { text: 'One step for each node of the list', why: 'Only the search for the place can take that long.' }
      ]
    },
    {
      q: 'The two arrows were set in the wrong order. Where does the new node point?',
      choices: [
        { text: 'To itself', why: '`prev.next` was already the new node when it was read.', right: true },
        { text: 'To the head', why: 'The head is never read there.' },
        { text: 'To the rest, all is well', why: 'The rest can no longer be reached.' }
      ]
    },
    {
      q: 'The chain is $2, 4$, with $p = 1$ and $x = 9$. What comes out?',
      choices: [
        { text: '$2, 4, 9$', why: 'Node number $1$ is the $4$.', right: true },
        { text: '$2, 9, 4$', why: 'For that, $p$ would have to be $0$.' },
        { text: '$9, 2, 4$', why: 'This move never puts anything before the head.' }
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
    practice: 'https://takeuforward.org/practice/dsa/insertion-in-linked-list',
    blog: null
  }
};
