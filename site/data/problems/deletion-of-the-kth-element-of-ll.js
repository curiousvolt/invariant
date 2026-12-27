// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteKth(head, k):',
  '  if k == 1:',
  '    return head.next',
  '  prev = head',
  '  for i from 2 to k - 1:',
  '    prev = prev.next',
  '  gone = prev.next',
  '  prev.next = gone.next',
  '  free gone',
  '  return head'
];

export default {
  slug: 'deletion-of-the-kth-element-of-ll',
  topic: 'linked-list',
  title: 'Deletion of the Kth Element of Linked List',
  summary: 'Remove node number $k$ of a linked list, counted from $1$. The list has at least $k$ nodes. Return the head.',
  defaultInput: { head: [5, 8, 6, 9], k: 3 },
  extraInputs: [{ head: [4], k: 1 }, { head: [1, 2, 3], k: 3 }, { head: [7, 6], k: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, n), k: 1 + Math.floor(Math.random() * n) };
  },
  expected({ head, k }) {
    return head.filter((_, i) => i !== k - 1);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 8, k = 1 + rand() % n;',
    '    ListNode* head = nullptr;',
    '    for (int i = n; i >= 1; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 1; i <= n; ++i) if (i != k) want.push_back(i);',
    '    for (ListNode* q = deleteKth(head, k); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To remove number $k$, you must stand on number $k - 1$. Off by one, and the wrong node is gone.',
    uses: [
      { title: 'Playlists', detail: 'Take the fourth song out of the list.' },
      { title: 'Counting with care', detail: 'Many errors in programs are errors by one. This task trains the eye for them.' }
    ]
  },
  story: {
    title: 'Count and stop one early',
    text: 'You want to take the third wagon out of a train. Count along the train, but stop at the second one: it holds the coupling that has to change. Let it be coupled to the fourth wagon. Only for the first wagon is there none before it. Then the train simply begins at the second.'
  },
  guessFirst: {
    question: 'You start on node $1$ and want to remove node $5$. How many steps do you take?',
    choices: ['$3$', '$4$', '$5$'],
    correctIndex: 0,
    explanation: 'You have to stop on node $4$, and from node $1$ that is three steps.'
  },
  onlyOneNote: 'Some programs put a helper node in front of the head, so that node $1$ has a node before it too. Then the special rule for $k = 1$ is not needed.',
  approaches: [
    {
      id: 'stop-before-k',
      name: 'Stop before node $k$',
      wasteful: null,
      idea: 'Walk to node $k - 1$ and let its arrow jump over node $k$. For $k = 1$, the list begins at the second node.',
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
        'ListNode* deleteKth(ListNode* head, int k) {',
        '    if (k == 1) {',
        '        ListNode* second = head->next;',
        '        delete head;',
        '        return second;',
        '    }',
        '    ListNode* prev = head;',
        '    for (int i = 2; i <= k - 1; i++) {',
        '        prev = prev->next;',
        '    }',
        '    ListNode* gone = prev->next;',
        '    prev->next = gone->next;',
        '    delete gone;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'On which node do you have to stand?',
          answer: 'On node $k - 1$.',
          choices: [
            { text: 'On node $k - 1$', why: 'Its arrow leads to node $k$ and must change.', right: true },
            { text: 'On node $k$', why: 'From there you cannot reach the arrow before it.' },
            { text: 'On node $k + 1$', why: 'It stays, and arrows do not lead back.' }
          ],
          code: ['let node k - 1 point past node k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Steps from node $1$ to node $k - 1$.',
          choices: [
            { text: 'One step at a time, up to node $k - 1$', why: 'There is no way to jump.', right: true },
            { text: 'Deleting nodes until $k$ is reached', why: 'Only one node shall go.' },
            { text: 'Moving values forward', why: 'Only one arrow changes.' }
          ],
          code: ['walk from node 1 to node k - 1', 'jump over node k'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens in one round of the loop?',
          answer: '`prev` steps on by one node.',
          choices: [
            { text: '`prev = prev.next`', why: 'After round $i$, `prev` stands on node $i$.', right: true },
            { text: '`prev.next = prev.next.next`', why: 'That is the deletion, and it happens once, after the walk.' },
            { text: '`head = head.next`', why: 'Then the front would be lost.' }
          ],
          code: ['prev = node 1', 'for i from 2 to k - 1:', '  prev = prev.next', 'jump over the node behind prev'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you hold at the moment of deletion?',
          answer: 'The head, the node before and the node that goes.',
          choices: [
            { text: '`head`, `prev` and `gone`', why: '`gone` is needed to read its arrow and to free it.', right: true },
            { text: 'Only `gone`', why: 'It does not know who points to it.' },
            { text: 'Only `k`', why: 'A number is no way to a node.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [1, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does the loop run only up to $k - 1$?',
          answer: '`prev` must end on node $k - 1$.',
          choices: [
            { text: 'After round $k - 1$, `prev` stands on node $k - 1$', why: 'The counter and the node number go together.', right: true },
            { text: 'Because places start at $0$', why: 'Here they start at $1$.' },
            { text: 'Because the last node is `null`', why: 'The end of the list has nothing to do with it.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is different for $k = 1$?',
          answer: 'There is no node before it. The second node becomes the head.',
          choices: [
            { text: 'Return `head.next`', why: 'It is the new first node, or `null`.', right: true },
            { text: 'Nothing, the loop does not run', why: 'Then node $2$ would be removed.' },
            { text: 'Return `null`', why: 'The rest of the list would be lost.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ head, k }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const out = head.filter((_, i) => i !== k - 1);
        const push = (state, pointers, o) => {
          const shown = head.map((val, i) => ({ id: id(i), val, tag: `${i + 1}` })).filter((_, i) => state < 2 || i !== k - 1);
          const edges = head.slice(1).map((_, i) => ({ from: id(i), to: id(i + 1) })).filter((e) => state === 0 || !(e.to === id(k - 1) || (state === 2 && e.from === id(k - 1))));
          if (state > 0 && k > 1 && k < n) edges.push({ from: id(k - 2), to: id(k), tone: 'sage' });
          steps.push({ items: [], graph: { layout: 'list', nodes: shown, edges, pointers, active: Object.values(pointers) }, vars: { k }, ...o });
        };
        if (k === 1) {
          push(0, { head: id(0) }, { say: 'Node 1 shall go. It is the head.', pseudoLine: 1, cppLine: 9,
            ask: ask('The head itself is removed. What is returned?', [n > 1 ? `The node with ${head[1]}` : 'null, an empty list', n > 1 ? 'The second node becomes the first.' : 'Nothing comes after the only node.', true], [`The node with ${head[0]}`, 'It is the one that goes.'], [n > 2 ? `The node with ${head[2]}` : 'A new node', n > 2 ? 'Then one node too many would be gone.' : 'Nothing new is made.']) });
          push(2, n > 1 ? { head: id(1) } : {}, { say: out.length ? `The list is now ${out.join(', ')}.` : 'The list is empty now.', pseudoLine: 2, cppLine: [10, 11, 12], result: out });
          return steps;
        }
        push(0, { prev: id(0) }, { say: `prev starts on node 1. It has to get to node ${k - 1}.`, pseudoLine: 3, cppLine: 14 });
        for (let i = 2; i < k; i++) push(0, { prev: id(i - 1) }, { say: `Step on. prev stands on node ${i}, the ${head[i - 1]}.`, pseudoLine: [4, 5], cppLine: [15, 16] });
        push(0, { prev: id(k - 2), gone: id(k - 1) }, { say: `prev stands on node ${k - 1}. Behind it is node ${k}, the ${head[k - 1]}.`, pseudoLine: 6, cppLine: 18,
          ask: ask(`${head[k - 1]} shall go. Whose arrow has to change?`, [`The arrow of ${head[k - 2]}`, `It leads to ${head[k - 1]} now.`, true], [`The arrow of ${head[k - 1]}`, 'This node leaves, so its arrow does not matter.'], [k < n ? `The arrow of ${head[k]}` : 'None', k < n ? 'It leads to what comes later, and that stays.' : `Then ${head[k - 1]} would stay in the list.`]) });
        push(1, { prev: id(k - 2), gone: id(k - 1) }, { say: k < n ? `The arrow of ${head[k - 2]} jumps over ${head[k - 1]} to ${head[k]}.` : `The arrow of ${head[k - 2]} now leads to nothing.`, pseudoLine: 7, cppLine: 19 });
        push(2, { prev: id(k - 2) }, { say: `Free the node with ${head[k - 1]}.`, pseudoLine: 8, cppLine: 20 });
        push(2, {}, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 9, cppLine: 21, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Walking to node $k$ instead of node $k - 1$.',
    'Forgetting the special case $k = 1$.',
    'Mixing up counting from $0$ and counting from $1$.'
  ],
  quiz: [
    {
      q: 'The list has $6$ nodes and $k = 6$. What does the arrow of node $5$ hold afterwards?',
      choices: [
        { text: '`null`', why: 'Node $6$ had nothing behind it.', right: true },
        { text: 'Node $1$', why: 'The list does not become a ring.' },
        { text: 'Still node $6$', why: 'It leads past the removed node.' }
      ]
    },
    {
      q: 'You remove number $2$ twice from $4, 6, 8, 9$. What is left?',
      choices: [
        { text: '$4, 9$', why: 'First $6$ goes. Then $8$ is number $2$ and goes too.', right: true },
        { text: '$4, 8$', why: '$8$ moves up to place $2$ after the first call.' },
        { text: '$8, 9$', why: 'The head is never touched here.' }
      ]
    },
    {
      q: '$k$ could be larger than the list. What must be added?',
      choices: [
        { text: 'Stop the walk when `prev.next` is `null`', why: 'Then there is no node $k$, and nothing is removed.', right: true },
        { text: 'Remove the last node instead', why: 'Nobody asked for that.' },
        { text: 'Nothing', why: 'The walk would leave the list and fail.' }
      ]
    }
  ],
  cost: {
    time: '$O(k)$',
    timeExplain: 'A walk to node $k - 1$, then one change.',
    space: '$O(1)$',
    spaceExplain: 'Two arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/deletion-of-the-kth-element-of-ll',
    blog: null
  }
};
