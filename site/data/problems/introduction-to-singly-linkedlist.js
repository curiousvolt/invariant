// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure build(nums):',
  '  if nums is empty:',
  '    return null',
  '  head = new node with nums[0]',
  '  tail = head',
  '  for i from 1 to length of nums - 1:',
  '    node = new node with nums[i]',
  '    tail.next = node',
  '    tail = node',
  '  return head'
];

export default {
  slug: 'introduction-to-singly-linkedlist',
  topic: 'linked-list',
  title: 'Introduction to Singly Linked List',
  summary: 'A linked list is a chain of nodes. Each node holds a value and an arrow to the next node. Build such a chain from a plain list of numbers and return its first node, the head.',
  defaultInput: { nums: [4, 9, 2, 7] },
  extraInputs: [{ nums: [] }, { nums: [5] }, { nums: [3, 3] }],
  makeInput() {
    return { nums: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 20)) };
  },
  expected({ nums }) {
    return [...nums];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 10), got;',
    '    for (int& x : a) x = rand() % 100;',
    '    for (ListNode* p = build(a); p; p = p->next) got.push_back(p->val);',
    '    if (got != a) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A plain list needs one long free stretch of memory. A chain can lie scattered anywhere, as long as each part knows where the next one is.',
    uses: [
      { title: 'Playlists', detail: 'Each song only needs to know which one comes next.' },
      { title: 'Building block', detail: 'Stacks, queues and the drawers of a hash table are often made of such chains.' }
    ]
  },
  story: {
    title: 'A treasure hunt',
    text: 'In a treasure hunt, each note holds a clue and tells you where the next note is. Nobody gives you a map of all places. You only get the first note. A linked list is just like that: a node holds a value and an arrow `next`. The arrow of the last node points to nothing, which is written `null`. Whoever has the head can reach everything. Whoever loses the head loses the whole list.'
  },
  guessFirst: {
    question: 'You hold the head of a chain with $100$ nodes. How do you get to the last one?',
    choices: ['Jump there directly', 'Follow the arrows one by one', 'Ask the head for its place'],
    correctIndex: 1,
    explanation: 'Each node knows only its neighbour, so there is no shortcut.'
  },
  onlyOneNote: 'You could also build the chain from the back and put each new node in front. Building from the front with a `tail` pointer is what you will need most often.',
  approaches: [
    {
      id: 'append-at-the-tail',
      name: 'Hang each node on the tail',
      wasteful: null,
      idea: 'Make the first node and remember it as the head. Then hang each new node on the last one, and call the new node the last one.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* build(const vector<int>& nums) {',
        '    if (nums.empty()) {',
        '        return nullptr;',
        '    }',
        '    ListNode* head = new ListNode(nums[0]);',
        '    ListNode* tail = head;',
        '    int n = nums.size();',
        '    for (int i = 1; i < n; i++) {',
        '        ListNode* node = new ListNode(nums[i]);',
        '        tail->next = node;',
        '        tail = node;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is a node made of?',
          answer: 'A value and an arrow to the next node.',
          choices: [
            { text: 'A value and an arrow to the next node', why: 'With that, one node leads to the next.', right: true },
            { text: 'A value and its place number', why: 'Nodes do not know how many come before them.' },
            { text: 'A value and arrows to all other nodes', why: 'One arrow is enough to form a chain.' }
          ],
          code: ['make a node for each number and link each to the next'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Make a node and hang it on the end.',
          choices: [
            { text: 'One new node for each further number', why: 'The first number makes the head.', right: true },
            { text: 'Walk from the head to the end for each number', why: 'It works, but it is slow. You can remember the end.' },
            { text: 'Copy the whole chain', why: 'The chain just grows.' }
          ],
          code: ['head = node for the first number', 'for each further number: hang a new node on the end'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have a new node. What are the two steps?',
          answer: 'Let the old tail point to it, then call it the tail.',
          choices: [
            { text: '`tail.next = node`, then `tail = node`', why: 'The old tail must get its arrow before you let go of it.', right: true },
            { text: '`tail = node`, then `tail.next = node`', why: 'Then the node would point to itself, and the old tail to nothing.' },
            { text: 'Only `tail = node`', why: 'Without an arrow, the node does not belong to the chain.' }
          ],
          code: ['head = node for the first number', 'for each further number:', '  node = new node', '  the old tail points to node', '  node is the new tail'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you need `head` and `tail`?',
          answer: '`head` to return the chain, `tail` to make it longer.',
          choices: [
            { text: 'One end is returned, the other one grows', why: 'If you had only the tail, the front would be lost.', right: true },
            { text: '`head` alone is enough for both', why: 'Then you would walk to the end each time.' },
            { text: '`tail` alone is enough for both', why: 'Arrows point only forwards, so there is no way back.' }
          ],
          code: ['procedure build(nums):', ...plan.slice(3)],
          added: [1, 2, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Where does the arrow of a new node point at first?',
          answer: 'To nothing, `null`.',
          choices: [
            { text: 'To `null`', why: 'It is the last one until another node comes.', right: true },
            { text: 'To the head', why: 'Then the chain would be a ring.' },
            { text: 'To itself', why: 'Then a walk would never end.' }
          ],
          code: ['procedure build(nums):', ...plan.slice(3)],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are no numbers. What is returned?',
          answer: '`null`: an empty chain has no head.',
          choices: [
            { text: '`null`', why: 'There is no node to return.', right: true },
            { text: 'A node with the value $0$', why: 'That would be a chain with one node.' },
            { text: 'It is an error', why: 'An empty chain is a proper chain.' }
          ],
          code: plan,
          added: [1, 2, 9]
        }
      ],
      generateSteps({ nums }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        const nodes = [];
        let linked = 0;
        let asks = 0;
        const push = (pointers, o) => steps.push({ items, graph: { layout: 'list', nodes: nodes.map((val, i) => ({ id: `n${i}`, val })), edges: nodes.slice(1).flatMap((_, i) => (i < linked ? [{ from: `n${i}`, to: `n${i + 1}` }] : [])), pointers }, vars: {}, ...o });
        if (!nums.length) {
          push({}, { say: 'There are no numbers.', pseudoLine: 1, cppLine: 10, ask: ask('What is the head of an empty chain?', ['null, nothing', 'There is no first node.', true], ['A node with 0', 'That chain would not be empty.'], ['The number 0', 'A head is a node, not a number.']) });
          push({}, { say: 'Return null.', pseudoLine: 2, cppLine: 11, result: [] });
          return steps;
        }
        nodes.push(nums[0]);
        push({ head: 'n0', tail: 'n0' }, { say: `Make a node for ${nums[0]}. It is the head, and also the tail.`, active: [0], pseudoLine: [3, 4], cppLine: [13, 14] });
        for (let i = 1; i < nums.length; i++) {
          nodes.push(nums[i]);
          const o = { say: `Make a node for ${nums[i]}. Nothing points to it yet.`, active: [i], pseudoLine: [5, 6], cppLine: [16, 17] };
          if (asks < 2 && i > 1) {
            asks++;
            o.ask = ask('The new node is not linked yet. Which arrow has to be set?',
              ['The arrow of the tail', 'It must point to the new node.', true],
              ['The arrow of the head', 'The rest of the chain would be lost.'],
              ['The arrow of the new node', 'It is the last one, so it points to nothing.']);
          }
          push({ head: 'n0', tail: `n${i - 1}`, node: `n${i}` }, o);
          linked = i;
          push({ head: 'n0', tail: `n${i}` }, { say: `The old tail now points to ${nums[i]}, and ${nums[i]} is the new tail.`, active: [i], pseudoLine: [7, 8], cppLine: [18, 19] });
        }
        if (!asks) push({ head: 'n0', tail: 'n0' }, { say: 'There are no more numbers.', pseudoLine: 5, cppLine: 16, ask: ask('Where does the arrow of the last node point?', ['To null, nothing', 'Nothing comes after it.', true], ['To itself', 'Then a walk would never end.'], ['Back to the head', 'That would be a ring.']) });
        push({ head: 'n0' }, { say: `The chain is built. Return its head, the node with ${nums[0]}.`, pseudoLine: 9, cppLine: 21, result: [...nums] });
        return steps;
      }
    }
  ],
  slips: [
    'Returning the tail instead of the head.',
    'Moving `tail` on before its arrow has been set.',
    'Expecting to reach node number $5$ in one step, as in a plain list.'
  ],
  quiz: [
    {
      q: 'What can a linked list do better than a plain list?',
      choices: [
        { text: 'Put something in at a known place without moving the rest', why: 'Only two arrows change.', right: true },
        { text: 'Get to the middle at once', why: 'You have to follow the arrows.' },
        { text: 'Use less memory', why: 'Each node also needs room for its arrow.' }
      ]
    },
    {
      q: 'How do you know that a node is the last one?',
      choices: [
        { text: 'Its arrow is `null`', why: 'Nothing comes after it.', right: true },
        { text: 'It has the largest value', why: 'Values can stand in any order.' },
        { text: 'Its arrow points to the head', why: 'That would be a ring.' }
      ]
    },
    {
      q: 'You set `head = head.next` by mistake. What happens?',
      choices: [
        { text: 'The first node can no longer be reached', why: 'Only `head` led to it.', right: true },
        { text: 'The first two nodes swap', why: 'The arrows inside the chain are unchanged.' },
        { text: 'The chain becomes one longer', why: 'Nothing was added.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One node for each number, and the tail is always at hand.',
    space: '$O(n)$',
    spaceExplain: 'The nodes themselves.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/introduction-to-singly-linkedlist',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/singly-linked-list'
  }
};
