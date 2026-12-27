// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure split(head):',
  '  if head is null:',
  '    return null',
  '  odd = head',
  '  even = head.next',
  '  evenHead = even',
  '  while even is not null and even.next is not null:',
  '    odd.next = even.next',
  '    odd = odd.next',
  '    even.next = odd.next',
  '    even = even.next',
  '  odd.next = evenHead',
  '  return head'
];

export default {
  slug: 'segregate-odd-and-even-nodes-in-ll',
  topic: 'linked-list',
  title: 'Segregate Odd and Even Nodes in Linked List',
  summary: 'Put the nodes at the odd places ($1, 3, 5, \\dots$) first and those at the even places ($2, 4, 6, \\dots$) behind them. In each group, the order stays. The places count, not the values. Change only arrows.',
  defaultInput: { head: [4, 7, 1, 8, 5] },
  extraInputs: [{ head: [] }, { head: [3] }, { head: [1, 2] }, { head: [9, 6, 2, 4] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 3 + Math.floor(Math.random() * 4)) };
  },
  expected({ head }) {
    return [...head.filter((_, i) => i % 2 === 0), ...head.filter((_, i) => i % 2 === 1)];
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 0; n < 15; ++n) {',
    '    ListNode* head = nullptr;',
    '    for (int i = n; i >= 1; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 1; i <= n; i += 2) want.push_back(i);',
    '    for (int i = 2; i <= n; i += 2) want.push_back(i);',
    '    for (ListNode* q = split(head); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One chain becomes two while you walk along it once. At the end, they are tied together.',
    uses: [
      { title: 'Taking turns', detail: 'Two teams were mixed one by one. Now each team shall stand together.' },
      { title: 'Two chains at once', detail: 'Splitting a list by any rule works with one tail for each part.' }
    ]
  },
  story: {
    title: 'Two lines from one',
    text: 'Children stand in a row and count off: one, two, one, two. The "ones" shall form a line, and the "twos" another. Each child looks past its neighbour to the next child with the same number and takes that hand. Walk along the row with two fingers, one for each line. When the row ends, the last "one" takes the hand of the first "two". So this first "two" must be remembered from the start.'
  },
  guessFirst: {
    question: 'The list is $2, 1, 3, 5$. What comes out?',
    choices: ['$2, 3, 1, 5$', '$1, 3, 5, 2$', '$3, 5, 2, 1$'],
    correctIndex: 0,
    explanation: 'Places $1$ and $3$ hold $2$ and $3$. Places $2$ and $4$ hold $1$ and $5$.'
  },
  onlyOneNote: 'You could copy the values into a plain list and write them back in the new order. Changing arrows needs no copy.',
  approaches: [
    {
      id: 'two-fingers',
      name: 'Two chains with two fingers',
      wasteful: null,
      idea: 'Let `odd` and `even` each jump over the other one\'s node. At the end, hang the even chain behind the odd one.',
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
        'ListNode* split(ListNode* head) {',
        '    if (head == nullptr) {',
        '        return nullptr;',
        '    }',
        '    ListNode* odd = head;',
        '    ListNode* even = head->next;',
        '    ListNode* evenHead = even;',
        '    while (even != nullptr && even->next != nullptr) {',
        '        odd->next = even->next;',
        '        odd = odd->next;',
        '        even->next = odd->next;',
        '        even = even->next;',
        '    }',
        '    odd->next = evenHead;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What comes after node $1$ in the result?',
          answer: 'Node $3$, then node $5$, and so on.',
          choices: [
            { text: 'Node $3$', why: 'Each node of a group links to the one two places further.', right: true },
            { text: 'Node $2$', why: 'It belongs to the other group.' },
            { text: 'The next odd value', why: 'Places count, not values.' }
          ],
          code: ['link each node to the one two places further, then join both chains'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One more node goes to each chain.',
          choices: [
            { text: 'The next two nodes are dealt out, one to each chain', why: 'So one walk is enough.', right: true },
            { text: 'One walk for the odd and one for the even places', why: 'It works, but both can be done together.' },
            { text: 'Two neighbours swap', why: 'That would mix the order within a group.' }
          ],
          code: ['while nodes are left:', '  odd jumps over even, even jumps over odd', 'join the chains'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`odd` is node $1$ and `even` is node $2$. What is the first move?',
          answer: '`odd.next = even.next`: node $1$ now leads to node $3$.',
          choices: [
            { text: 'Node $1$ leads to node $3$', why: 'Node $2$ still knows where node $3$ is.', right: true },
            { text: 'Node $2$ leads to node $1$', why: 'Then node $3$ and the rest would be lost.' },
            { text: 'Node $1$ leads to `null`', why: 'Its chain goes on.' }
          ],
          code: ['while nodes are left:', '  odd.next = even.next, odd steps on', '  even.next = odd.next, even steps on', 'join the chains'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `evenHead` stored at the start?',
          answer: 'At the end, the odd chain is hung on it.',
          choices: [
            { text: 'It is the front of the second chain', why: '`even` walks away from it.', right: true },
            { text: 'It is returned', why: 'The old head is returned.' },
            { text: 'It counts the even places', why: 'It is a node, not a number.' }
          ],
          code: [plan[0], ...plan.slice(3, 6), '  while nodes are left:', ...plan.slice(7)],
          added: [1, 2, 3, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the loop end?',
          answer: 'When there is no further odd node behind `even`.',
          choices: [
            { text: 'When `even` or `even.next` is `null`', why: 'Then nothing is left to deal out.', right: true },
            { text: 'When `odd` is `null`', why: '`odd` must stay on a node, for the even chain is hung on it.' },
            { text: 'When `odd` meets `even`', why: 'They walk one place apart and never meet.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens with two nodes?',
          answer: 'The loop does not run, and node $1$ is linked to node $2$ again.',
          choices: [
            { text: 'The list stays as it is', why: 'One odd and one even place are in order already.', right: true },
            { text: 'The two are swapped', why: 'The odd place comes first.' },
            { text: 'It fails', why: '`even.next` is `null`, and that is tested.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const next = head.map((_, i) => (i + 1 < n ? i + 1 : null));
        const push = (pointers, o) => {
          const p = Object.fromEntries(Object.entries(pointers).filter(([, i]) => i !== null && i < n).map(([k, i]) => [k, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val, tag: `${i + 1}` })), edges: next.flatMap((t, i) => (t === null ? [] : [{ from: `n${i}`, to: `n${t}`, tone: i % 2 ? 'clay' : 'sage' }])), pointers: p, active: Object.values(p) }, vars: {}, ...o });
        };
        if (n < 3) {
          push({}, { say: n ? `There ${n === 1 ? 'is 1 node' : 'are 2 nodes'}.` : 'The list is empty.', pseudoLine: n ? 6 : 1, cppLine: n ? 15 : 9, ask: ask('What has to be moved?', ['Nothing', 'The odd places stand in front already.', true], ['The first node', 'Place 1 is odd and comes first.'], ['All nodes', 'They are in order.']) });
          if (!n) {
            push({}, { say: 'Return null.', pseudoLine: 2, cppLine: 10, result: [] });
            return steps;
          }
          push({}, { say: 'The list stays as it is.', pseudoLine: [11, 12], cppLine: [21, 22], result: [...head] });
          return steps;
        }
        let [odd, even, asks] = [0, 1, 0];
        push({ odd, even }, { say: `odd starts on place 1, even on place 2. Remember ${head[1]} as the front of the even chain.`, pseudoLine: [3, 4, 5], cppLine: [12, 13, 14] });
        while (even !== null && next[even] !== null) {
          const o = { say: `odd stands on ${head[odd]}, even on ${head[even]}.`, pseudoLine: 6, cppLine: 15 };
          if (asks < 2) {
            asks++;
            const t = next[even];
            o.ask = ask(`Where must next of ${head[odd]} lead?`, [`To ${head[t]}`, `It is the next node at an odd place.`, true], [`To ${head[even]}`, 'That one stands at an even place.'], [next[t] !== null ? `To ${head[next[t]]}` : 'To null, nothing', next[t] !== null ? 'That one stands at an even place.' : 'The odd chain still goes on.']);
          }
          push({ odd, even }, o);
          next[odd] = next[even];
          odd = next[odd];
          push({ odd, even }, { say: `The odd chain gets ${head[odd]}, and odd steps onto it.`, pseudoLine: [7, 8], cppLine: [16, 17] });
          next[even] = next[odd];
          const from = even;
          even = next[even];
          push({ odd, even }, { say: even === null ? `Behind ${head[odd]} there is nothing. The even chain ends with ${head[from]}.` : `The even chain gets ${head[even]}, and even steps onto it.`, pseudoLine: [9, 10], cppLine: [18, 19] });
        }
        next[odd] = 1;
        push({ odd, evenHead: 1 }, { say: `Hang the even chain on: ${head[odd]} leads to ${head[1]}.`, pseudoLine: 11, cppLine: 21 });
        const result = [];
        for (let i = 0; i !== null; i = next[i]) result.push(head[i]);
        push({}, { say: `The list is now ${result.join(', ')}.`, pseudoLine: 12, cppLine: 22, result });
        return steps;
      }
    }
  ],
  slips: [
    'Sorting by odd and even values. Here only the places count.',
    'Not remembering the front of the even chain.',
    'Letting `odd` run off the list. Then there is nothing to hang the even chain on.'
  ],
  quiz: [
    {
      q: 'The list has $6$ nodes. In which order do the old places stand in the result?',
      choices: [
        { text: '$1, 3, 5, 2, 4, 6$', why: 'First the odd places, then the even ones.', right: true },
        { text: '$2, 4, 6, 1, 3, 5$', why: 'The odd ones come first.' },
        { text: '$1, 2, 3, 4, 5, 6$', why: 'That is the old order.' }
      ]
    },
    {
      q: 'Which node is the last one in the result, with $n \\geq 2$ nodes?',
      choices: [
        { text: 'The last node at an even place', why: 'The even chain stands behind.', right: true },
        { text: 'Always the old last node', why: 'With an odd number of nodes it belongs to the first chain.' },
        { text: 'Node $1$', why: 'It stays the head.' }
      ]
    },
    {
      q: 'What would the list look like if `odd.next = evenHead` were forgotten?',
      choices: [
        { text: 'Only the odd places would be reached', why: 'Nothing leads to the even chain.', right: true },
        { text: 'It would be a ring', why: 'The odd chain simply ends.' },
        { text: 'It would be complete', why: 'Half of the nodes would be missing.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is touched once.',
    space: '$O(1)$',
    spaceExplain: 'Three arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/segregate-odd-and-even-nodes-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/segregate-odd-and-even-nodes-in-linked-list'
  }
};
