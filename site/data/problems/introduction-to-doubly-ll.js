// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bothWays(head):',
  '  out = empty list',
  '  last = null',
  '  curr = head',
  '  while curr is not null:',
  '    append curr.val to out',
  '    last = curr',
  '    curr = curr.next',
  '  curr = last',
  '  while curr is not null:',
  '    append curr.val to out',
  '    curr = curr.prev',
  '  return out'
];

export default {
  slug: 'introduction-to-doubly-ll',
  topic: 'linked-list',
  title: 'Introduction to Doubly LL',
  summary: 'In a doubly linked list, each node has two arrows: `next` to the node after it and `prev` to the node before it. Walk to the end and back again, and write down each value on both ways.',
  defaultInput: { head: [4, 9, 2] },
  extraInputs: [{ head: [] }, { head: [5] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 2 + Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return [...head, ...[...head].reverse()];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int n = 0; n < 12; ++n) {',
    '    vector<int> want;',
    '    Node* head = nullptr;',
    '    Node* tail = nullptr;',
    '    for (int i = 0; i < n; ++i) {',
    '      Node* q = new Node(i * i);',
    '      q->prev = tail;',
    '      if (tail) tail->next = q; else head = q;',
    '      tail = q;',
    '      want.push_back(i * i);',
    '    }',
    '    for (int i = n - 1; i >= 0; --i) want.push_back(i * i);',
    '    if (bothWays(head) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a simple chain you can only go forwards. One more arrow per node, and you can turn around at any time.',
    uses: [
      { title: 'Back and forward', detail: 'The two buttons of a web browser move along such a list.' },
      { title: 'Undo and redo', detail: 'An editor steps back through your changes, and forwards again.' }
    ]
  },
  story: {
    title: 'A street with two-way traffic',
    text: 'In a singly linked list, all streets are one-way. If you have gone too far, you must start again at the head. In a doubly linked list, each house also knows the house before it. So you can walk back. The price is one more arrow in each node, and with every change both directions must be kept right. The `prev` of the head and the `next` of the last node are both `null`.'
  },
  guessFirst: {
    question: 'The list is $4, 9, 2$. Where do the two arrows of $9$ lead?',
    choices: ['Both to $2$', '`next` to $2$, `prev` to $4$', '`next` to $4$, `prev` to $2$'],
    correctIndex: 1,
    explanation: '$2$ comes after it and $4$ before it.'
  },
  onlyOneNote: 'With a singly linked list you would need a stack or a recursion for the way back. Here the arrows are already there.',
  approaches: [
    {
      id: 'there-and-back',
      name: 'There with next, back with prev',
      wasteful: null,
      idea: 'Follow `next` to the end and remember the last node. Then follow `prev` back to the start.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* prev;',
        '    Node(int v) : val(v), next(nullptr), prev(nullptr) {}',
        '};',
        '',
        'vector<int> bothWays(Node* head) {',
        '    vector<int> out;',
        '    Node* last = nullptr;',
        '    Node* curr = head;',
        '    while (curr != nullptr) {',
        '        out.push_back(curr->val);',
        '        last = curr;',
        '        curr = curr->next;',
        '    }',
        '    curr = last;',
        '    while (curr != nullptr) {',
        '        out.push_back(curr->val);',
        '        curr = curr->prev;',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What can you do here that a singly linked list does not allow?',
          answer: 'Go back from a node to the one before it.',
          choices: [
            { text: 'Walk backwards', why: 'Each node also knows the node before it.', right: true },
            { text: 'Jump to any node', why: 'You still go from neighbour to neighbour.' },
            { text: 'Store two values in each node', why: 'It has two arrows, but one value.' }
          ],
          code: ['go to the end with next, come back with prev'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Two walks: one forwards, one backwards.',
          choices: [
            { text: 'One walk along `next`, then one along `prev`', why: 'Each visits all nodes once.', right: true },
            { text: 'A walk from the head for each value on the way back', why: 'The `prev` arrows save that.' },
            { text: 'One step forwards, one step back', why: 'Then you would never leave the first two nodes.' }
          ],
          code: ['while there is a node: write its value, go to next', 'while there is a node: write its value, go to prev'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is different in the second loop?',
          answer: 'Only the arrow that is followed.',
          choices: [
            { text: '`prev` instead of `next`', why: 'All else is the same.', right: true },
            { text: 'The values are read twice', why: 'Each loop reads each value once.' },
            { text: 'The nodes are removed', why: 'A walk does not change the list.' }
          ],
          code: ['while there is a node:', '  append curr.val to out', '  curr = curr.next', 'while there is a node:', '  append curr.val to out', '  curr = curr.prev'],
          added: [1, 2, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After the first loop, `curr` is `null`. From where does the way back start?',
          answer: 'From `last`, the node you stood on before.',
          choices: [
            { text: 'From a remembered last node', why: '`null` has no arrow back.', right: true },
            { text: 'From `null.prev`', why: 'Nothing has no arrows.' },
            { text: 'From the head', why: 'The way back begins at the other end.' }
          ],
          code: [...plan.slice(0, 4), '  while there is a node:', ...plan.slice(5, 9), '  while there is a node:', ...plan.slice(10)],
          added: [1, 2, 3, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the second loop end?',
          answer: 'After the head, whose `prev` is `null`.',
          choices: [
            { text: 'When `curr` is `null` again', why: 'Nothing comes before the head.', right: true },
            { text: 'When `curr` is the head', why: 'Then the first value would be missing.' },
            { text: 'After as many steps as there are values', why: 'It is true, but you need not count.' }
          ],
          code: plan,
          added: [4, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens with an empty list?',
          answer: '`last` stays `null`, and neither loop runs.',
          choices: [
            { text: 'An empty list comes back', why: 'Both loops find `null` at once.', right: true },
            { text: 'The second loop fails', why: '`last` was set to `null` before.' },
            { text: 'One value is written', why: 'There is no node to read.' }
          ],
          code: plan,
          added: [2, 12]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const out = [];
        const push = (at, last, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: id(i), val, ...(i ? {} : { tag: 'head' }) })), edges: head.slice(1).flatMap((_, i) => [{ from: id(i), to: id(i + 1) }, { from: id(i + 1), to: id(i), tone: 'faded' }]), pointers: { ...(last >= 0 ? { last: id(last) } : {}), ...(at >= 0 && at < n ? { curr: id(at) } : {}) }, active: at >= 0 && at < n ? [id(at)] : [] }, trays: [{ label: 'out', items: out.map((val, i) => ({ id: i, val })), active: [] }], vars: {}, ...o });
        push(0, -1, { say: n ? 'curr starts at the head. Each node has an arrow to both sides.' : 'The list is empty.', pseudoLine: [1, 2, 3], cppLine: [11, 12, 13] });
        for (let i = 0; i < n; i++) {
          out.push(head[i]);
          push(i, i, { say: `Write down ${head[i]} and remember this node as last.`, pseudoLine: [4, 5, 6], cppLine: [14, 15, 16] });
          push(i + 1, i, { say: i + 1 < n ? `Follow next to ${head[i + 1]}.` : 'Follow next. It is null, so the end is reached.', pseudoLine: 7, cppLine: 17 });
        }
        if (!n) push(-1, -1, { say: 'Is there a way back?', pseudoLine: 8, cppLine: 19, ask: ask('last is null. What does the second loop do?', ['It does not run', 'There is no node to visit.', true], ['It visits the head', 'There is no head.'], ['It runs for ever', 'Its condition is false at once.']) });
        for (let i = n - 1; i >= 0; i--) {
          if (i === n - 1) push(i, i, { say: `Turn around: curr goes to last, the node with ${head[i]}.`, pseudoLine: 8, cppLine: 19 });
          out.push(head[i]);
          push(i, n - 1, { say: `Write down ${head[i]} once more.`, pseudoLine: [9, 10], cppLine: [20, 21],
            ...(i === n - 1 ? { ask: ask(`curr stands on ${head[i]}. Where does curr.prev lead?`, [n > 1 ? `To ${head[i - 1]}` : 'To null, nothing', n > 1 ? `It comes right before ${head[i]}.` : 'Nothing comes before the head.', true], ['To a new node', 'Following an arrow makes nothing new.'], [`To ${head[i]} itself`, 'A node is not its own neighbour.']) } : {}) });
          push(i - 1, n - 1, { say: i ? `Follow prev to ${head[i - 1]}.` : 'Follow prev. It is null, so the start is reached.', pseudoLine: 11, cppLine: 22 });
        }
        push(-1, -1, { say: n ? `There and back: ${out.join(', ')}.` : 'Nothing was written down.', pseudoLine: 12, cppLine: 24, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Trying to go back from `null`.',
    'Changing one direction and forgetting the other. The list then looks different from both ends.',
    'Expecting to reach any node in one step. Two arrows still lead only to neighbours.'
  ],
  quiz: [
    {
      q: 'What is always true for a node `a` with a next node `b`?',
      choices: [
        { text: '`b.prev` is `a`', why: 'Both arrows belong to the same link.', right: true },
        { text: '`b.next` is `a`', why: 'That would be a ring of two.' },
        { text: '`a.prev` is `b`', why: '`b` comes after `a`.' }
      ]
    },
    {
      q: 'What does the second arrow cost?',
      choices: [
        { text: 'More memory, and more arrows to set at each change', why: 'Both directions must stay right.', right: true },
        { text: 'Slower walking', why: 'A step is one arrow, as before.' },
        { text: 'Nothing', why: 'Each node becomes larger.' }
      ]
    },
    {
      q: 'You hold a node in the middle and want to remove it. Why is that easy here?',
      choices: [
        { text: 'The node itself knows the one before it', why: 'In a singly linked list you would have to search for it.', right: true },
        { text: 'The list closes by itself', why: 'You still have to set two arrows.' },
        { text: 'Its value can be ignored', why: 'That is so in every list.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is visited twice.',
    space: '$O(1)$',
    spaceExplain: 'Two arrows, besides the values written down.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-to-doubly-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/doubly-linked-list'
  }
};
