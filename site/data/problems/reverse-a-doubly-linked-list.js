// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// Nodes { id, val, next, prev } as a picture: arrows to the next node, pale arrows back.
const draw = (nodes, pointers, more = {}) => ({ layout: 'list', nodes: nodes.map(({ id, val }) => ({ id, val })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers, active: Object.values(pointers), ...more });
const chain = (vals) => vals.map((val, i) => ({ id: `n${i}`, val, next: i + 1 < vals.length ? `n${i + 1}` : null, prev: i ? `n${i - 1}` : null }));

const slow = [
  'procedure turn(head):',
  '  pile = empty stack',
  '  for each node in list:',
  '    push node.val onto pile',
  '  for each node in list:',
  '    node.val = pop from pile',
  '  return head'
];

const fast = [
  'procedure turn(head):',
  '  first = head',
  '  curr = head',
  '  while curr is not null:',
  '    swap curr.next and curr.prev',
  '    first = curr',
  '    curr = curr.prev',
  '  return first'
];

export default {
  slug: 'reverse-a-doubly-linked-list',
  topic: 'linked-list',
  title: 'Reverse a Doubly Linked List',
  summary: 'Turn a doubly linked list around, so that the last node comes first, and return the new head.',
  defaultInput: { head: [4, 9, 2, 7] },
  extraInputs: [{ head: [] }, { head: [5] }, { head: [1, 2] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 2 + Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return [...head].reverse();
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 0; n < 12; ++n) {',
    '    Node *head = nullptr, *tail = nullptr;',
    '    for (int i = 0; i < n; ++i) { Node* q = new Node(i); q->prev = tail; if (tail) tail->next = q; else head = q; tail = q; }',
    '    Node* q = turn(head);',
    '    Node* before = nullptr;',
    '    for (int i = n - 1; i >= 0; --i) { if (!q || q->val != i || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Turning around a street with two-way traffic: just swap the signs at each house.',
    uses: [
      { title: 'Newest first, oldest first', detail: 'A list of messages shown in the other order.' },
      { title: 'Swapping instead of rebuilding', detail: 'Each node already knows both neighbours. They only change roles.' }
    ]
  },
  story: {
    title: 'Everybody turns around',
    text: 'Children stand in a row, and each holds a hand on the left and on the right. Now each child turns around on the spot. Nobody lets go, but what was left is right now. The last child has become the first. In the list, a node turns around when its arrows `next` and `prev` are swapped. Just mind the next step: after the swap, the old next node is found in `prev`.'
  },
  guessFirst: {
    question: 'The arrows of a node have just been swapped. How do you get to the next node of the old order?',
    choices: ['By `next`', 'By `prev`', 'Not at all'],
    correctIndex: 1,
    explanation: 'The old `next` is stored in `prev` now.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'swap-the-values',
      name: 'Rewrite the values with a stack',
      wasteful: null,
      idea: 'Put all values on a stack. In a second walk, take them off again and write them into the nodes.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <stack>',
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* prev;',
        '    Node(int v) : val(v), next(nullptr), prev(nullptr) {}',
        '};',
        '',
        'Node* turn(Node* head) {',
        '    stack<int> pile;',
        '    Node* p = head;',
        '    while (p != nullptr) {',
        '        pile.push(p->val);',
        '        p = p->next;',
        '    }',
        '    p = head;',
        '    while (p != nullptr) {',
        '        p->val = pile.top();',
        '        pile.pop();',
        '        p = p->next;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which value must the first node get?',
          answer: 'The one of the last node.',
          choices: [
            { text: 'The last value', why: 'That is what turning around means.', right: true },
            { text: 'The largest value', why: 'Nothing is sorted.' },
            { text: 'Its own', why: 'Then nothing would change.' }
          ],
          code: ['write the values back in reverse order'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Two walks: one to read, one to write.',
          choices: [
            { text: 'One walk to collect, one to write back', why: 'All values must be known before the first is overwritten.', right: true },
            { text: 'One walk that does both', why: 'In the first node you do not know the last value yet.' },
            { text: 'One walk for each node', why: 'Two in all are enough.' }
          ],
          code: ['for each node: remember its value', 'for each node: write a value into it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which value comes back first?',
          answer: 'The one that was stored last.',
          choices: [
            { text: 'The one stored last', why: 'It lies on top of the stack.', right: true },
            { text: 'The one stored first', why: 'It lies at the bottom.' },
            { text: 'Any', why: 'The order is what matters.' }
          ],
          code: ['for each node: push its value', 'for each node: pop a value into it'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why a stack?',
          answer: 'It gives things back in reverse order.',
          choices: [
            { text: 'Last in, first out', why: 'This is just the order that is wanted.', right: true },
            { text: 'It sorts the values', why: 'It keeps their order and turns it around.' },
            { text: 'It saves memory', why: 'It needs room for every value.' }
          ],
          code: ['pile = empty stack', ...slow.slice(2, 6).map((l) => l.slice(2))],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'Can the stack be empty while nodes are left?',
          answer: 'It cannot. Both walks visit the same number of nodes.',
          choices: [
            { text: 'It cannot', why: 'As many values went in as nodes are visited.', right: true },
            { text: 'It can, with equal values', why: 'Each node pushes its value, equal or not.' },
            { text: 'It can, in long lists', why: 'The length does not matter.' }
          ],
          code: slow,
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which node is returned?',
          answer: 'The old head. The nodes have not moved, only the values.',
          choices: [
            { text: 'The old head', why: 'It holds the last value now.', right: true },
            { text: 'The old tail', why: 'The arrows are unchanged, so the list still begins at the old head.' },
            { text: 'A new node', why: 'None was made.' }
          ],
          code: slow,
          added: [0, 6]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const nodes = chain(head);
        const n = head.length;
        const pile = [];
        const push = (at, o) => steps.push({ items: [], graph: draw(nodes, at >= 0 && at < n ? { p: `n${at}` } : {}), trays: [{ label: 'pile (top on the right)', items: pile.map(([id, val]) => ({ id, val })), active: [] }], vars: {}, ...o });
        push(-1, { say: 'The pile is empty.', pseudoLine: 1, cppLine: 11 });
        for (let i = 0; i < n; i++) {
          pile.push([i, head[i]]);
          push(i, { say: `Push ${head[i]}.`, pseudoLine: [2, 3], cppLine: [13, 14, 15] });
        }
        for (let i = 0; i < n; i++) {
          const top = pile.at(-1)[1];
          if (i < 2 && n > 1) push(i, { say: `Second walk: this node holds ${nodes[i].val}.`, pseudoLine: 4, cppLine: 18, ask: ask('Which value is written into this node?', [`${top}`, 'It lies on top of the pile.', true], [`${top === head[0] ? head[1] : head[0]}`, 'It lies further down in the pile, or is gone already.'], ['The node keeps its value', 'Then the list would not be turned around.']) });
          pile.pop();
          nodes[i].val = top;
          push(i, { say: `Take ${top} off and write it here.`, pseudoLine: [4, 5], cppLine: [18, 19, 20, 21] });
        }
        if (n < 2) push(-1, { say: n ? 'There was only one node.' : 'There are no nodes.', pseudoLine: 4, cppLine: 18, ask: ask('What does the turned list look like?', ['The same as before', 'With fewer than two nodes, both directions are alike.', true], ['It has one node more', 'Nothing is added.'], ['It has one node less', 'Nothing is removed.']) });
        push(-1, { say: `The list is now ${nodes.map((v) => v.val).join(', ') || 'still empty'}.`, pseudoLine: 6, cppLine: 23, result: nodes.map((v) => v.val) });
        return steps;
      }
    },
    {
      id: 'swap-the-arrows',
      name: 'Swap the two arrows of each node',
      wasteful: 'The stack holds a copy of every value, and the list is walked twice.',
      idea: 'In each node, swap `next` and `prev`. The last node visited is the new head.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        '#include <utility>',
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* prev;',
        '    Node(int v) : val(v), next(nullptr), prev(nullptr) {}',
        '};',
        '',
        'Node* turn(Node* head) {',
        '    Node* first = head;',
        '    Node* curr = head;',
        '    while (curr != nullptr) {',
        '        swap(curr->next, curr->prev);',
        '        first = curr;',
        '        curr = curr->prev;',
        '    }',
        '    return first;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does turning around mean for a single node?',
          answer: 'Its two arrows change roles.',
          choices: [
            { text: 'What came after it now comes before it', why: 'So `next` and `prev` are swapped.', right: true },
            { text: 'Its value moves to another node', why: 'That is the way with the stack.' },
            { text: 'Both arrows become `null`', why: 'Then the node would be alone.' }
          ],
          code: ['in each node, swap next and prev'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Swap in one node, then go on.',
          choices: [
            { text: 'One swap for each node', why: 'One walk is enough.', right: true },
            { text: 'One swap for each pair of nodes from both ends', why: 'That would swap values, and you would need the tail first.' },
            { text: 'One walk for each node', why: 'Each node needs only one visit.' }
          ],
          code: ['for each node:', '  swap its arrows'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The swap is done. Which arrow leads on?',
          answer: '`prev`, which now holds the old `next`.',
          choices: [
            { text: '`curr = curr.prev`', why: 'The old way forward is stored there.', right: true },
            { text: '`curr = curr.next`', why: 'That leads back to where you came from.' },
            { text: '`curr = head`', why: 'Then you would start over for ever.' }
          ],
          code: ['curr = head', 'while there is a node:', '  swap curr.next and curr.prev', '  curr = curr.prev'],
          added: [0, 1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `first` for?',
          answer: 'It holds the last node that was visited, the new head.',
          choices: [
            { text: 'For the new head', why: 'When the walk ends, `curr` is `null` and no longer helps.', right: true },
            { text: 'For the old head', why: 'That one becomes the last node.' },
            { text: 'For the number of nodes', why: 'Nothing is counted.' }
          ],
          code: ['procedure turn(head):', '  first = head', '  curr = head', '  while there is a node:', ...fast.slice(4)],
          added: [1, 5, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the walk end?',
          answer: 'When `curr` is `null`, after the old tail.',
          choices: [
            { text: 'When there is no node any more', why: 'Then every node has been turned.', right: true },
            { text: 'When `curr.prev` is `null` before the swap', why: 'That is true for the first node already.' },
            { text: 'When `curr` is the old tail', why: 'The tail has to be turned too.' }
          ],
          code: fast,
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned for an empty list?',
          answer: '`null`, for `first` was set to `head`.',
          choices: [
            { text: '`null`', why: 'The loop does not run.', right: true },
            { text: 'Something undefined', why: '`first` has a start value.' },
            { text: 'An error', why: 'The loop ends before anything is read.' }
          ],
          code: fast,
          added: [1, 7]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const nodes = chain(head);
        const n = head.length;
        let asks = 0;
        const push = (pointers, o) => steps.push({ items: [], graph: draw(nodes, pointers), vars: {}, ...o });
        push(n ? { curr: 'n0' } : {}, { say: n ? `curr starts at the head, ${head[0]}.` : 'The list is empty.', pseudoLine: [1, 2], cppLine: [11, 12] });
        for (let i = 0; i < n; i++) {
          [nodes[i].next, nodes[i].prev] = [nodes[i].prev, nodes[i].next];
          const o = { say: `Swap the arrows of ${head[i]}: next is ${i ? head[i - 1] : 'null'} now, and prev is ${i + 1 < n ? head[i + 1] : 'null'}.`, pseudoLine: [3, 4], cppLine: [13, 14] };
          if (asks < 2 && i + 1 < n) {
            asks++;
            o.ask = ask(`The next node to visit is ${head[i + 1]}. Which arrow of ${head[i]} leads there?`, ['prev', 'The swap has put it there.', true], ['next', i ? `It leads back to ${head[i - 1]}.` : 'It is null now.'], ['Neither', 'The old arrow was kept, only under the other name.']);
          }
          push({ curr: `n${i}` }, o);
          push(i + 1 < n ? { first: `n${i}`, curr: `n${i + 1}` } : { first: `n${i}` }, { say: `first is ${head[i]}. ${i + 1 < n ? `Go on to ${head[i + 1]}.` : 'There is no node to go on to.'}`, pseudoLine: [5, 6], cppLine: [15, 16] });
        }
        if (!asks) push(n ? { first: 'n0' } : {}, { say: 'The walk is over.', pseudoLine: 3, cppLine: 13, ask: ask('What does the turned list look like?', ['The same as before', 'With fewer than two nodes, both directions are alike.', true], ['It has one node more', 'Nothing is added.'], ['It has one node less', 'Nothing is removed.']) });
        const result = [...head].reverse();
        push(n ? { first: `n${n - 1}` } : {}, { say: n ? `The list now begins with ${result[0]}: ${result.join(', ')}.` : 'It stays empty.', pseudoLine: 7, cppLine: 18, result });
        return steps;
      }
    }
  ],
  slips: [
    'Following `next` after the swap. That leads back.',
    'Returning the old head, which is the last node now.',
    'Swapping values from both ends without having the tail.'
  ],
  quiz: [
    {
      q: 'What are the arrows of the old head after turning?',
      choices: [
        { text: '`next` is `null`, `prev` is the old second node', why: 'It is the last node now.', right: true },
        { text: 'Both are `null`', why: 'Only if it is alone.' },
        { text: '`next` is the old second node', why: 'That was so before.' }
      ]
    },
    {
      q: 'You turn a list around twice. What do you get?',
      choices: [
        { text: 'The list as it was', why: 'Two swaps cancel out.', right: true },
        { text: 'An empty list', why: 'All nodes are still there.' },
        { text: 'A sorted list', why: 'Values are not compared.' }
      ]
    },
    {
      q: 'Why is turning easier here than in a singly linked list?',
      choices: [
        { text: 'Each node already knows the node before it', why: 'There you must carry it along in a variable.', right: true },
        { text: 'The list has fewer nodes', why: 'The number of nodes is the same.' },
        { text: 'The values can stay', why: 'They can stay in both.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One swap for each node.',
    space: '$O(1)$',
    spaceExplain: 'Two arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-a-doubly-linked-list',
    blog: null
  }
};
