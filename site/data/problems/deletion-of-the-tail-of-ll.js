// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteTail(head):',
  '  if head is null or head.next is null:',
  '    return null',
  '  prev = head',
  '  while prev.next.next is not null:',
  '    prev = prev.next',
  '  free prev.next',
  '  prev.next = null',
  '  return head'
];

export default {
  slug: 'deletion-of-the-tail-of-ll',
  topic: 'linked-list',
  title: 'Deletion of the Tail of Linked List',
  summary: 'Remove the last node of a linked list and return its head. If nothing is left, return an empty list.',
  defaultInput: { head: [7, 2, 5, 9] },
  extraInputs: [{ head: [] }, { head: [4] }, { head: [1, 2] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 2 + Math.floor(Math.random() * 4)) };
  },
  expected({ head }) {
    return head.slice(0, -1);
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 0; n < 10; ++n) {',
    '    ListNode* head = nullptr;',
    '    for (int i = n - 1; i >= 0; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 0; i < n - 1; ++i) want.push_back(i);',
    '    for (ListNode* q = deleteTail(head); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The last node is easy to find. But it is the node before it that has to act.',
    uses: [
      { title: 'Undo the last step', detail: 'When entries are hung on the end, undoing takes the last one away.' },
      { title: 'Looking two nodes ahead', detail: 'Stopping one node early is a trick that many list tasks need.' }
    ]
  },
  story: {
    title: 'The last wagon but one',
    text: 'To take off the last wagon of a train, you uncouple it from the wagon before it. So walk along the train and stop at the last wagon but one. How do you know that you are there? The wagon after yours has none behind it. In a linked list, that is the test `prev.next.next is null`. Then your arrow is set to `null`, and the last node is out.'
  },
  guessFirst: {
    question: 'The chain is $7, 2, 5, 9$. At which node must you stop to remove the last one?',
    choices: ['$9$', '$5$', '$7$'],
    correctIndex: 1,
    explanation: 'The arrow of $5$ leads to $9$. It is the one that has to become `null`.'
  },
  onlyOneNote: 'In a singly linked list you always have to walk to the last node but one. A doubly linked list can find it from the end in one step.',
  approaches: [
    {
      id: 'stop-one-early',
      name: 'Stop one node early',
      wasteful: null,
      idea: 'Walk until the next node is the last one. Free it and set the arrow to `null`.',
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
        'ListNode* deleteTail(ListNode* head) {',
        '    if (head == nullptr || head->next == nullptr) {',
        '        delete head;',
        '        return nullptr;',
        '    }',
        '    ListNode* prev = head;',
        '    while (prev->next->next != nullptr) {',
        '        prev = prev->next;',
        '    }',
        '    delete prev->next;',
        '    prev->next = nullptr;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What makes a node the last one?',
          answer: 'Its arrow leads to nothing.',
          choices: [
            { text: 'Its arrow is `null`', why: 'So the node before the tail must get this arrow.', right: true },
            { text: 'Its value is the largest', why: 'Values have no part in it.' },
            { text: 'It was made last', why: 'New nodes can be put in anywhere.' }
          ],
          code: ['the last node but one gets the arrow null'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Step on until the next node is the last.',
          choices: [
            { text: 'A walk that stops one node early', why: 'From the last node you could not get back.', right: true },
            { text: 'A walk to the last node', why: 'Then you cannot change the arrow before it.' },
            { text: 'Nothing, the end is known', why: 'Only the head is known.' }
          ],
          code: ['prev = head', 'while the next node is not the last: step on', 'cut off the next node'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you test that the next node is the last?',
          answer: '`prev.next.next` is `null`.',
          choices: [
            { text: 'Look at the arrow of the next node', why: 'If it is `null`, the next node is the tail.', right: true },
            { text: 'Look at your own arrow', why: 'If that is `null`, you have gone too far.' },
            { text: 'Count the nodes first', why: 'It works, but it needs a second walk.' }
          ],
          code: ['prev = head', 'while prev.next.next is not null:', '  prev = prev.next', 'free prev.next, then prev.next = null'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you hold?',
          answer: 'The head and the walking `prev`.',
          choices: [
            { text: '`head` and `prev`', why: 'The head is returned, `prev` does the work.', right: true },
            { text: 'Only `prev`', why: 'At the end you could not return the front.' },
            { text: 'All nodes', why: 'They hold each other.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'For which lists does `prev.next.next` fail?',
          answer: 'For lists with no node or one node.',
          choices: [
            { text: 'With fewer than two nodes', why: '`prev.next` is then `null` or not even there.', right: true },
            { text: 'With exactly two nodes', why: 'There `prev.next` is the tail, and its arrow is `null`. The loop does not run.' },
            { text: 'With equal values', why: 'Values are not looked at.' }
          ],
          code: plan,
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node. What is returned?',
          answer: '`null`, since the head was the tail.',
          choices: [
            { text: '`null`', why: 'Nothing is left.', right: true },
            { text: 'The head', why: 'It is the node that had to go.' },
            { text: 'A node without a value', why: 'Nothing new is made.' }
          ],
          code: plan,
          added: [1, 2, 8]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        let asks = 0;
        const push = (len, at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.slice(0, len).map((val, i) => ({ id: id(i), val, ...(i ? {} : { tag: 'head' }) })), edges: head.slice(1, len).map((_, i) => ({ from: id(i), to: id(i + 1) })), pointers: at < 0 ? {} : { prev: id(at) }, active: at < 0 ? [] : [id(at)] }, vars: {}, ...o });
        if (n < 2) {
          push(n, -1, { say: n ? 'There is only one node.' : 'The list is empty.', pseudoLine: 1, cppLine: 9, ask: ask('What is left after the deletion?', ['An empty list', n ? 'The only node is the last one.' : 'There was nothing to delete.', true], ['The head', n ? 'The head is the node that goes.' : 'There is no head.'], ['One node with 0', 'Nothing new is made.']) });
          push(0, -1, { say: 'Return null.', pseudoLine: 2, cppLine: [10, 11], result: [] });
          return steps;
        }
        push(n, 0, { say: `prev starts at the head, ${head[0]}.`, pseudoLine: 3, cppLine: 13 });
        for (let i = 0; i < n - 1; i++) {
          const stop = i === n - 2;
          const o = { say: `prev stands on ${head[i]}. The next node is ${head[i + 1]}.`, pseudoLine: 4, cppLine: 14 };
          if (asks < 3) {
            asks++;
            o.ask = ask(`prev stands on ${head[i]}, and ${stop ? `behind ${head[i + 1]} there is nothing` : `behind ${head[i + 1]} comes ${head[i + 2]}`}. What now?`,
              ['Step on', stop ? 'Then prev would stand on the tail and could not cut it off.' : `${head[i + 1]} is not the last node.`, !stop],
              [`Cut off ${head[i + 1]}`, stop ? 'It is the last node.' : 'Then the nodes behind it would be lost as well.', stop],
              [`Cut off ${head[i]}`, 'prev stays in the list.']);
          }
          push(n, i, o);
          if (!stop) push(n, i + 1, { say: `Step on to ${head[i + 1]}.`, pseudoLine: 5, cppLine: 15 });
        }
        push(n - 1, n - 2, { say: `Free ${head[n - 1]} and set the arrow of ${head[n - 2]} to null.`, pseudoLine: [6, 7], cppLine: [17, 18] });
        push(n - 1, -1, { say: `The list is now ${head.slice(0, -1).join(', ')}.`, pseudoLine: 8, cppLine: 19, result: head.slice(0, -1) });
        return steps;
      }
    }
  ],
  slips: [
    'Walking to the last node. From there you cannot reach the node before it.',
    'Freeing the last node but leaving the arrow to it.',
    'Forgetting the list with only one node.'
  ],
  quiz: [
    {
      q: 'Why does deleting the tail take longer than deleting the head?',
      choices: [
        { text: 'The node before the tail has to be found', why: 'That is a walk through the whole list.', right: true },
        { text: 'The tail has more arrows', why: 'Each node has one.' },
        { text: 'All nodes have to move', why: 'They stay where they are.' }
      ]
    },
    {
      q: 'You also keep an arrow to the tail. Is the deletion then fast?',
      choices: [
        { text: 'It is not, the node before it is still unknown', why: 'Arrows lead only forwards.', right: true },
        { text: 'It is, you can go to it at once', why: 'You need the node before it, not the tail.' },
        { text: 'It is, if the list is sorted', why: 'The order of values does not help.' }
      ]
    },
    {
      q: 'The list has $n \\geq 2$ nodes. How often does `prev` step on?',
      choices: [
        { text: '$n - 2$ times', why: 'From the first node to the last but one.', right: true },
        { text: '$n$ times', why: 'It would leave the list.' },
        { text: '$n - 1$ times', why: 'That would end on the tail.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'A walk to the last node but one.',
    space: '$O(1)$',
    spaceExplain: 'One arrow.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/deletion-of-the-tail-of-ll',
    blog: null
  }
};
