// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure length(head):',
  '  count = 0',
  '  curr = head',
  '  while curr is not null:',
  '    count = count + 1',
  '    curr = curr.next',
  '  return count'
];

export default {
  slug: 'find-the-length-of-the-linked-list',
  topic: 'linked-list',
  title: 'Find the Length of the Linked List',
  summary: 'Count the nodes of a linked list.',
  defaultInput: { head: [8, 3, 5, 1] },
  extraInputs: [{ head: [] }, { head: [6] }],
  makeInput() {
    return { head: Array.from({ length: 2 + Math.floor(Math.random() * 5) }, () => 1 + Math.floor(Math.random() * 20)) };
  },
  expected({ head }) {
    return head.length;
  },
  cppTest: [
    'int main() {',
    '  ListNode* head = nullptr;',
    '  for (int n = 0; n < 100; ++n) {',
    '    if (length(head) != n) return 1;',
    '    ListNode* q = new ListNode(n);',
    '    q->next = head;',
    '    head = q;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A plain list knows its length. A chain does not. You have to walk and count.',
    uses: [
      { title: 'The middle, or the last but two', detail: 'If you know the length, you know how far to walk.' },
      { title: 'Dividing work', detail: 'Before a chain is cut into equal parts, its length is needed.' }
    ]
  },
  story: {
    title: 'Counting wagons',
    text: 'A train stands at the platform. You walk along it and say a number at each wagon: one, two, three. Behind the last wagon there is nothing, and the last number you said is the length. Begin with $0$ before the first wagon. Then the count is right even for a train without wagons.'
  },
  guessFirst: {
    question: 'With which number does the count begin, before you look at any node?',
    choices: ['$0$', '$1$', 'The value of the head'],
    correctIndex: 0,
    explanation: 'Nothing has been counted yet, and the list may be empty.'
  },
  onlyOneNote: 'A recursion can say: the length is $1$ plus the length of the rest. It counts the same nodes but needs one waiting call for each.',
  approaches: [
    {
      id: 'walk-and-count',
      name: 'Walk and count',
      wasteful: null,
      idea: 'Follow the arrows from the head to the end and add one for each node.',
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
        'int length(ListNode* head) {',
        '    int count = 0;',
        '    ListNode* curr = head;',
        '    while (curr != nullptr) {',
        '        count++;',
        '        curr = curr->next;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you find out the length?',
          answer: 'Walk to the end and count the nodes.',
          choices: [
            { text: 'Count while you walk', why: 'A single node does not know how many there are.', right: true },
            { text: 'Ask the head', why: 'It knows only its value and its neighbour.' },
            { text: 'Look at the value of the last node', why: 'Values have nothing to do with places.' }
          ],
          code: ['walk through the list and count the nodes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Count one node and step on.',
          choices: [
            { text: 'One count and one step per node', why: 'So each node is counted once.', right: true },
            { text: 'One walk for each node', why: 'One walk in all is enough.' },
            { text: 'Adding up the values', why: 'That gives the sum, not the length.' }
          ],
          code: ['curr = head', 'while there is a node: count it, step on'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines inside the loop?',
          answer: '`count = count + 1` and `curr = curr.next`.',
          choices: [
            { text: 'Add one, follow the arrow', why: 'Both are needed in each round.', right: true },
            { text: 'Only add one', why: 'Then you would count the same node for ever.' },
            { text: 'Only follow the arrow', why: 'Then nothing is counted.' }
          ],
          code: ['curr = head', 'while there is a node:', '  count = count + 1', '  curr = curr.next'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The count and the node where you stand.',
          choices: [
            { text: '`count` and `curr`', why: 'Nothing about earlier nodes is needed.', right: true },
            { text: 'All values', why: 'They are not asked.' },
            { text: 'Only `curr`', why: 'Then the number would be forgotten.' }
          ],
          code: ['procedure length(head):', '  count = 0', '  curr = head', '  while there is a node:', ...plan.slice(4)],
          added: [1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'What happens if you test `curr.next` instead of `curr`?',
          answer: 'The last node is not counted, and an empty list fails.',
          choices: [
            { text: 'The count is one too small', why: 'The loop stops on the last node without counting it.', right: true },
            { text: 'The count is one too large', why: 'The loop stops earlier, not later.' },
            { text: 'Nothing changes', why: 'The last node has no next one, so it is left out.' }
          ],
          code: plan,
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What comes out for an empty list?',
          answer: '$0$, for the loop never runs.',
          choices: [
            { text: '$0$', why: 'That is the start value.', right: true },
            { text: '$1$', why: 'There is no node to count.' },
            { text: 'An error', why: '`curr` is tested before it is used.' }
          ],
          code: plan,
          added: [1, 6]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const push = (at, count, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val, ...(i < count ? { tag: `${i + 1}` } : {}) })), edges: head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), pointers: at < n ? { curr: `n${at}` } : {}, active: at < n ? [`n${at}`] : [], done: head.slice(0, count).map((_, i) => `n${i}`) }, vars: { count }, ...o });
        push(0, 0, { say: n ? 'Nothing is counted yet. curr starts at the head.' : 'Nothing is counted yet, and the head is null.', pseudoLine: [1, 2], cppLine: [9, 10] });
        head.forEach((_, i) => {
          push(i, i + 1, { say: `Count this node: ${i + 1}.`, pseudoLine: [3, 4], cppLine: [11, 12] });
          const o = { say: i + 1 < n ? 'Step on to the next node.' : 'Step on. There is no node any more.', pseudoLine: 5, cppLine: 13 };
          if (i === n - 1) o.ask = ask(`curr is null now, and count is ${i + 1}. What is returned?`, [`${i + 1}`, 'Each node was counted once.', true], [`${i + 2}`, 'null is not a node.'], [`${i}`, 'The last node counts too.']);
          push(i + 1, i + 1, o);
        });
        if (!n) push(0, 0, { say: 'Is there a node to count?', pseudoLine: 3, cppLine: 11, ask: ask('The list is empty. What is its length?', ['0', 'Nothing is counted.', true], ['1', 'null is not a node.'], ['It has no length', 'An empty list has the length 0.']) });
        push(n, n, { say: `The list has ${n} ${n === 1 ? 'node' : 'nodes'}.`, pseudoLine: 6, cppLine: 15, result: n });
        return steps;
      }
    }
  ],
  slips: [
    'Beginning with $1$. An empty list then has the length $1$.',
    'Testing `curr.next` and missing the last node.',
    'Adding values instead of counting nodes.'
  ],
  quiz: [
    {
      q: 'What does the recursion for the length return for `null`?',
      choices: [
        { text: '$0$', why: 'Then each node adds one.', right: true },
        { text: '$1$', why: 'Every result would be one too large.' },
        { text: '`null`', why: 'A number is needed to add to.' }
      ]
    },
    {
      q: 'You need the length very often. What is a good idea?',
      choices: [
        { text: 'Keep a number beside the list and update it at each change', why: 'Then no walk is needed.', right: true },
        { text: 'Walk twice as fast', why: 'Skipping nodes still means a walk.' },
        { text: 'Sort the list', why: 'The length does not depend on the order.' }
      ]
    },
    {
      q: 'The list has $n$ nodes. How many arrows are followed?',
      choices: [
        { text: '$n$', why: 'One from each node, the last one to `null`.', right: true },
        { text: '$n - 1$', why: 'The step to `null` ends the walk and counts too.' },
        { text: '$2n$', why: 'Each arrow is followed once.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is visited once.',
    space: '$O(1)$',
    spaceExplain: 'A count and an arrow.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-length-of-the-linked-list',
    blog: null
  }
};
