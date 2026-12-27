// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure build(nums):',
  '  head = null',
  '  tail = null',
  '  for each v in nums:',
  '    node = new node with v',
  '    node.prev = tail',
  '    if tail is null:',
  '      head = node',
  '    else:',
  '      tail.next = node',
  '    tail = node',
  '  return head'
];

export default {
  slug: 'convert-array-to-dll',
  topic: 'linked-list',
  title: 'Convert Array to Doubly Linked List',
  summary: 'Build a doubly linked list from a list of numbers, in the same order, and return its head. Each node must know the node after it and the node before it.',
  defaultInput: { nums: [4, 9, 2] },
  extraInputs: [{ nums: [] }, { nums: [5] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { nums: pool.slice(0, 3 + Math.floor(Math.random() * 3)) };
  },
  expected({ nums }) {
    return [...nums];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 10);',
    '    for (int& x : a) x = rand() % 50;',
    '    Node* q = build(a);',
    '    Node* before = nullptr;',
    '    for (int v : a) { if (!q || q->val != v || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Each new node needs only one look back: at the node that was last before it.',
    uses: [
      { title: 'Loading a playlist', detail: 'The songs come as a plain list and become a chain with "next" and "back".' },
      { title: 'Growing at the end', detail: 'A `tail` that moves along builds any chain in one pass.' }
    ]
  },
  story: {
    title: 'Coupling wagon after wagon',
    text: 'You put a train together. Each new wagon is coupled to the last one, and the coupling holds from both sides: the new wagon holds the old one, and the old one holds the new. Then the new wagon is the last. Only the very first wagon has nothing to be coupled to. It is the front of the train, so remember it.'
  },
  guessFirst: {
    question: 'A new node is hung on the end. Which arrows are set?',
    choices: ['Only `next` of the old tail', '`next` of the old tail and `prev` of the new node', 'Both arrows of the new node'],
    correctIndex: 1,
    explanation: 'The link has two directions. `next` of the new node stays `null` for now.'
  },
  onlyOneNote: 'You could also go through the numbers from the back and put each in front. The work is the same.',
  approaches: [
    {
      id: 'hang-on-the-tail',
      name: 'Hang each node on the tail',
      wasteful: null,
      idea: 'Keep the last node. Link each new node with it in both directions, then make the new node the last.',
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
        'Node* build(const vector<int>& nums) {',
        '    Node* head = nullptr;',
        '    Node* tail = nullptr;',
        '    for (int v : nums) {',
        '        Node* node = new Node(v);',
        '        node->prev = tail;',
        '        if (tail == nullptr) {',
        '            head = node;',
        '        } else {',
        '            tail->next = node;',
        '        }',
        '        tail = node;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does each new node need?',
          answer: 'A link with the node that was last before.',
          choices: [
            { text: 'A link with the last node, in both directions', why: 'Then you can walk either way.', right: true },
            { text: 'A link with the head', why: 'Only the second node is a neighbour of the head.' },
            { text: 'A link with all nodes before it', why: 'Nodes know only their neighbours.' }
          ],
          code: ['link each new node with the last one, both ways'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Make a node, link it, call it the last.',
          choices: [
            { text: 'One new node for each number', why: 'In the order of the numbers.', right: true },
            { text: 'One pass for `next` and one for `prev`', why: 'It works, but both can be set at once.' },
            { text: 'A walk from the head to the end', why: 'You remember the end.' }
          ],
          code: ['for each number:', '  make a node and hang it on the tail'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In which order: link, or move `tail`?',
          answer: 'First link, then `tail = node`.',
          choices: [
            { text: 'Link first', why: 'The old tail is needed for both arrows.', right: true },
            { text: 'Move `tail` first', why: 'Then the node would be linked with itself.' },
            { text: 'The order does not matter', why: 'After moving, the old tail is no longer at hand.' }
          ],
          code: ['for each number:', '  node = new node', '  node.prev = tail, tail.next = node', '  tail = node'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The head to return, the tail to build on.',
          choices: [
            { text: '`head` and `tail`', why: 'The numbers come one after the other, so the end is all you need.', right: true },
            { text: 'Only `tail`', why: 'You could walk back to the head, but that is extra work.' },
            { text: 'All nodes in a list', why: 'They are linked, that is enough.' }
          ],
          code: [...plan.slice(0, 6), '    link the old tail with node', plan[10], plan[11]],
          added: [1, 2, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is different for the first node?',
          answer: 'There is no tail. The node becomes the head.',
          choices: [
            { text: '`tail` is `null`, so the node is the head', why: 'There is nobody whose `next` could be set.', right: true },
            { text: 'It gets no value', why: 'It holds the first number.' },
            { text: 'Nothing is different', why: '`null` has no arrow to set.' }
          ],
          code: plan,
          added: [6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are no numbers. What is returned?',
          answer: '`null`, for `head` was never set.',
          choices: [
            { text: '`null`', why: 'That is the start value of `head`.', right: true },
            { text: 'A node without a value', why: 'Nodes are made only for numbers.' },
            { text: 'An error', why: 'The loop just does not run.' }
          ],
          code: plan,
          added: [1, 2, 11]
        }
      ],
      generateSteps({ nums }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        const nodes = [];
        const push = (pointers, o) => steps.push({ items, graph: { layout: 'list', nodes: nodes.map(({ id, val }) => ({ id, val })), edges: nodes.flatMap((v) => [...(v.next ? [{ from: v.id, to: v.next }] : []), ...(v.prev ? [{ from: v.id, to: v.prev, tone: 'faded' }] : [])]), pointers: { ...pointers }, active: Object.values(pointers) }, vars: {}, ...o });
        push({}, { say: 'There is no node yet. head and tail are null.', pseudoLine: [1, 2], cppLine: [11, 12] });
        let asks = 0;
        nums.forEach((v, i) => {
          nodes.push({ id: `n${i}`, val: v, next: null, prev: i ? `n${i - 1}` : null });
          const o = { say: i ? `Make a node for ${v}. Its prev leads to the tail, ${nums[i - 1]}.` : `Make a node for ${v}. Its prev is null.`, active: [i], pseudoLine: [3, 4, 5], cppLine: [13, 14, 15] };
          if (i && asks < 2) {
            asks++;
            o.ask = ask(`${v} knows ${nums[i - 1]} now. Which arrow is still missing?`, [`next of ${nums[i - 1]}`, `It must lead to ${v}.`, true], [`next of ${v}`, 'It is the last node, so null is right.'], [`prev of ${nums[i - 1]}`, 'That one leads to what came before and is right already.']);
          }
          push({ ...(i ? { head: 'n0', tail: `n${i - 1}` } : {}), node: `n${i}` }, o);
          if (i) nodes[i - 1].next = `n${i}`;
          push({ head: 'n0', tail: `n${i}` }, { say: i ? `next of ${nums[i - 1]} leads to ${v}. Now ${v} is the tail.` : `There was no tail, so ${v} is the head. It is the tail as well.`, active: [i], pseudoLine: i ? [8, 9, 10] : [6, 7, 10], cppLine: i ? [18, 19, 21] : [16, 17, 21] });
        });
        if (!asks) push(nums.length ? { head: 'n0', tail: 'n0' } : {}, { say: 'There are no more numbers.', pseudoLine: 3, cppLine: 13, ask: ask('What does head hold?', [nums.length ? 'The only node' : 'null, nothing', nums.length ? 'It is first and last.' : 'It was never set.', true], [nums.length ? 'null, nothing' : 'A node with 0', nums.length ? 'It was set with the first node.' : 'Nodes are made only for numbers.'], ['The number of nodes', 'head is an arrow, not a number.']) });
        push(nums.length ? { head: 'n0' } : {}, { say: nums.length ? 'The list is built. Return the head.' : 'Return null, an empty list.', pseudoLine: 11, cppLine: 23, result: [...nums] });
        return steps;
      }
    }
  ],
  slips: [
    'Setting only `next`. The way back is then missing.',
    'Moving `tail` before the links are set.',
    'Using `tail.next` for the first node, when there is no tail.'
  ],
  quiz: [
    {
      q: 'What is `prev` of the first node?',
      choices: [
        { text: '`null`', why: '`tail` was `null` when it was made.', right: true },
        { text: 'The last node', why: 'That would be a ring.' },
        { text: 'The second node', why: 'That is its `next`.' }
      ]
    },
    {
      q: 'The list has $n$ nodes. How many arrows lead to a node?',
      choices: [
        { text: '$2(n - 1)$', why: 'Each of the $n - 1$ links has two directions.', right: true },
        { text: '$2n$', why: 'Two arrows, at the ends, are `null`.' },
        { text: '$n - 1$', why: 'That counts one direction only.' }
      ]
    },
    {
      q: 'How often is the head set?',
      choices: [
        { text: 'Once, at the first number', why: 'After that, `tail` is never `null` again.', right: true },
        { text: 'At each number', why: 'Then the last node would be returned.' },
        { text: 'Never', why: 'Then `null` would always be returned.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'A fixed number of moves for each number.',
    space: '$O(n)$',
    spaceExplain: 'The nodes themselves.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/convert-array-to-dll',
    blog: null
  }
};
