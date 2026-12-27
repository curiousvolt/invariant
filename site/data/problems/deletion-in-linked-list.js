// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteBehind(head, p):',
  '  prev = head',
  '  for i from 1 to p:',
  '    prev = prev.next',
  '  gone = prev.next',
  '  if gone is not null:',
  '    prev.next = gone.next',
  '    free gone',
  '  return head'
];

export default {
  slug: 'deletion-in-linked-list',
  topic: 'linked-list',
  title: 'Deletion in Linked List',
  summary: 'The basic move behind every deletion: go to node number $p$ (counted from $0$) and remove the node right behind it. If nothing is behind it, the list stays as it is.',
  defaultInput: { head: [5, 8, 3, 9], p: 1 },
  extraInputs: [{ head: [4], p: 0 }, { head: [1, 2, 3], p: 2 }, { head: [7, 6], p: 0 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, n), p: Math.floor(Math.random() * n) };
  },
  expected({ head, p }) {
    return head.filter((_, i) => i !== p + 1);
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
    '    for (int i = 0; i < n; ++i) if (i != p + 1) want.push_back(i);',
    '    for (ListNode* q = deleteBehind(head, p); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a plain list, everything behind a removed item moves up. Here a single arrow changes, and nothing moves.',
    uses: [
      { title: 'Undo lists and queues', detail: 'Programs that often remove things in the middle profit from it.' },
      { title: 'The key to the next lessons', detail: 'Deleting the $k$-th node or the node with a certain value is the same move after a different search.' }
    ]
  },
  story: {
    title: 'Let go of one hand',
    text: 'Children stand in a row, each holding the hand of the next one. One child has to leave. The child before it lets go and takes the hand of the child after it. That is all. Note who had to act: not the one who leaves, but the one before. In a linked list you can walk only forwards, so you must stop one node early.'
  },
  guessFirst: {
    question: 'In the chain $5, 8, 3, 9$ the $3$ shall go. Which arrow must change?',
    choices: ['The arrow of $5$', 'The arrow of $8$', 'The arrow of $9$'],
    correctIndex: 1,
    explanation: '$8$ points to $3$ now. It must point to $9$ instead.'
  },
  onlyOneNote: 'There is only one arrow to change. All ways to delete a node in a singly linked list end with this move, except at the head, which has no node before it.',
  approaches: [
    {
      id: 'jump-over',
      name: 'Let one arrow jump over the node',
      wasteful: null,
      idea: 'Go to the node before. Let its arrow point to the node after the one that leaves.',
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
        'ListNode* deleteBehind(ListNode* head, int p) {',
        '    ListNode* prev = head;',
        '    for (int i = 1; i <= p; i++) {',
        '        prev = prev->next;',
        '    }',
        '    ListNode* gone = prev->next;',
        '    if (gone != nullptr) {',
        '        prev->next = gone->next;',
        '        delete gone;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does it mean to remove a node?',
          answer: 'No arrow of the chain leads to it any more.',
          choices: [
            { text: 'The chain goes past it', why: 'A walk from the head will not meet it.', right: true },
            { text: 'Its value is set to $0$', why: 'Then it would still be in the chain.' },
            { text: 'All nodes behind it move up', why: 'Nodes stay where they are, only an arrow changes.' }
          ],
          code: ['let the node before point past the one that leaves'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats here?',
          answer: 'Only the walk to the node before.',
          choices: [
            { text: 'Following arrows to node number $p$', why: 'The deletion itself is one move.', right: true },
            { text: 'Moving each later node', why: 'Nothing has to be moved.' },
            { text: 'Nothing at all', why: 'You start at the head and have to get to node $p$.' }
          ],
          code: ['walk to node number p', 'let its arrow jump over the next node'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is the move, written as one line?',
          answer: '`prev.next = prev.next.next`',
          choices: [
            { text: '`prev.next = prev.next.next`', why: 'The arrow now leads to the node after the next.', right: true },
            { text: '`prev = prev.next.next`', why: 'That moves your finger. The chain stays the same.' },
            { text: '`prev.next = null`', why: 'Then all nodes behind it would be lost too.' }
          ],
          code: ['prev = node number p', 'gone = the node behind prev', 'prev.next = gone.next'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why store `gone` before the arrow changes?',
          answer: 'Afterwards nothing points to it, and it still has to be freed.',
          choices: [
            { text: 'To be able to free its memory', why: 'Without `gone` you could not find it any more.', right: true },
            { text: 'To put it back later', why: 'It is removed for good.' },
            { text: 'To count the nodes', why: 'Nothing is counted.' }
          ],
          code: ['procedure deleteBehind(head, p):', ...plan.slice(1, 5), '  prev.next = gone.next', '  free gone', '  return head'],
          added: [1, 2, 3, 4, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When must nothing be done?',
          answer: 'When there is no node behind `prev`.',
          choices: [
            { text: 'When `gone` is `null`', why: '`gone.next` would then read from nothing.', right: true },
            { text: 'When `gone.next` is `null`', why: 'Then the last node leaves, and `prev` points to `null`. That works.' },
            { text: 'When `prev` is the head', why: 'The head can have a node behind it like any other.' }
          ],
          code: plan,
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Can this move delete the head?',
          answer: 'It cannot, for no node stands before the head.',
          choices: [
            { text: 'It cannot, the head needs its own rule', why: 'To remove it, you simply start at the second node.', right: true },
            { text: 'It can, with $p = 0$', why: 'That removes the second node.' },
            { text: 'It can, with $p = -1$', why: 'There is no node with this number.' }
          ],
          code: plan,
          added: [1, 8]
        }
      ],
      generateSteps({ head, p }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const next = head.map((_, i) => (i + 1 < n ? i + 1 : null));
        let freed = false;
        const push = (pointers, o) => {
          const show = head.map((val, i) => ({ id: id(i), val, ...(i ? {} : { tag: 'head' }) })).filter((_, i) => !(freed && i === p + 1));
          steps.push({ items: [], graph: { layout: 'list', nodes: show, edges: next.flatMap((t, i) => (t === null || (freed && i === p + 1) ? [] : [{ from: id(i), to: id(t) }])), pointers, active: Object.values(pointers) }, vars: { p }, ...o });
        };
        push({ prev: id(0) }, { say: `prev starts at the head. It has to get to node number ${p}.`, pseudoLine: 1, cppLine: 9 });
        for (let i = 1; i <= p; i++) push({ prev: id(i) }, { say: `Step ${i}: prev stands on ${head[i]}.`, pseudoLine: [2, 3], cppLine: [10, 11] });
        if (p + 1 >= n) {
          push({ prev: id(p) }, { say: `Behind ${head[p]} there is nothing.`, pseudoLine: [4, 5], cppLine: [13, 14], ask: ask(`${head[p]} is the last node. What has to be done?`, ['Nothing', 'There is no node to remove.', true], [`Remove ${head[p]}`, 'Only the node behind it was meant.'], ['Remove the head', 'The head is not behind this node.']) });
          push({ prev: id(p) }, { say: 'The list stays as it is.', pseudoLine: 8, cppLine: 18, result: [...head] });
          return steps;
        }
        const g = head[p + 1];
        const after = p + 2 < n ? `${head[p + 2]}` : null;
        push({ prev: id(p), gone: id(p + 1) }, {
          say: `The node behind ${head[p]} is ${g}. It has to go.`, pseudoLine: [4, 5], cppLine: [13, 14],
          ask: ask(`${g} has to go. What must the arrow of ${head[p]} point to?`,
            [after ? `The node with ${after}` : 'null, nothing', after ? `It comes right after ${g}.` : `${g} is the last node, so nothing comes after it.`, true],
            [`Still the node with ${g}`, 'Then it would stay in the chain.'],
            ['The head', 'Then the chain would become a ring.'])
        });
        next[p] = next[p + 1];
        push({ prev: id(p), gone: id(p + 1) }, { say: `The arrow of ${head[p]} now ${after ? `jumps over ${g} to ${after}` : 'points to nothing'}. No arrow leads to ${g} any more.`, pseudoLine: 6, cppLine: 15 });
        freed = true;
        push({ prev: id(p) }, { say: `Free the node with ${g}.`, pseudoLine: 7, cppLine: 16 });
        const result = head.filter((_, i) => i !== p + 1);
        push({}, { say: `The chain is now ${result.join(', ')}.`, pseudoLine: 8, cppLine: 18, result });
        return steps;
      }
    }
  ],
  slips: [
    'Walking to the node that shall go instead of the one before it.',
    'Reading `gone.next` without testing whether `gone` is there.',
    'Freeing the node before its arrow has been read.'
  ],
  quiz: [
    {
      q: 'You already hold the node before. How many steps does the deletion take?',
      choices: [
        { text: 'A fixed small number', why: 'One arrow changes, however long the list is.', right: true },
        { text: 'As many as nodes behind it', why: 'They do not move.' },
        { text: 'As many as nodes in the list', why: 'Only the search for the place can take that long.' }
      ]
    },
    {
      q: 'The chain is $1, 2, 3$ and `prev` is the node with $2$. What comes out?',
      choices: [
        { text: '$1, 2$', why: 'The node behind $2$ is removed.', right: true },
        { text: '$1, 3$', why: 'For that, `prev` would have to be the node with $1$.' },
        { text: '$2, 3$', why: 'The head is not touched.' }
      ]
    },
    {
      q: 'Someone writes `free gone` first and `prev.next = gone.next` second. What is wrong?',
      choices: [
        { text: 'The arrow is read from memory that was given back', why: 'It may hold anything by then.', right: true },
        { text: 'Nothing, the order does not matter', why: 'After freeing, `gone` must not be used.' },
        { text: '`prev` is lost', why: '`prev` is not touched by freeing.' }
      ]
    }
  ],
  cost: {
    time: '$O(p)$',
    timeExplain: 'The walk to node $p$. The deletion itself takes a fixed number of steps.',
    space: '$O(1)$',
    spaceExplain: 'Two arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/deletion-in-linked-list',
    blog: null
  }
};
