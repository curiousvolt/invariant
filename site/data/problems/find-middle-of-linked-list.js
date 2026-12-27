// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// The list with named fingers; a finger outside the list is not drawn.
const draw = (vals, fingers, more = {}) => {
  const pointers = Object.fromEntries(Object.entries(fingers).filter(([, i]) => i >= 0 && i < vals.length).map(([k, i]) => [k, `n${i}`]));
  return { layout: 'list', nodes: vals.map((val, i) => ({ id: `n${i}`, val })), edges: vals.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), pointers, active: Object.values(pointers), ...more };
};

const slow = [
  'procedure middle(head):',
  '  count = number of nodes in list',
  '  curr = head',
  '  for i from 1 to count // 2:',
  '    curr = curr.next',
  '  return curr'
];

const fast = [
  'procedure middle(head):',
  '  slow = head, fast = head',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next',
  '    fast = fast.next.next',
  '  return slow'
];

export default {
  slug: 'find-middle-of-linked-list',
  topic: 'linked-list',
  title: 'Find Middle of Linked List',
  summary: 'Return the middle node of a linked list. With an even number of nodes there are two middles, and the second one is wanted. The list has at least one node. In this lesson the result shows the list from the middle on.',
  defaultInput: { head: [3, 8, 5, 1, 6] },
  extraInputs: [{ head: [7] }, { head: [4, 2] }, { head: [1, 2, 3, 4] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 3 + Math.floor(Math.random() * 4)) };
  },
  expected({ head }) {
    // take nodes off both ends, the front one first, until one is left
    let [a, b] = [0, head.length - 1];
    while (a < b) {
      a++;
      if (a < b) b--;
    }
    return head.slice(a);
  },
  cppTest: [
    'int main() {',
    '  for (int n = 1; n < 40; ++n) {',
    '    ListNode* head = nullptr;',
    '    for (int i = n; i >= 1; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    if (middle(head)->val != n / 2 + 1) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You do not know how long the list is, and yet one walk is enough to find its middle.',
    uses: [
      { title: 'Halving a list', detail: 'Sorting a list by merging cuts it in the middle again and again.' },
      { title: 'Slow and fast', detail: 'The same two fingers find loops and test whether a list reads the same both ways.' }
    ]
  },
  story: {
    title: 'The tortoise and the hare',
    text: 'A tortoise and a hare start at the head. At each beat the tortoise takes one step and the hare two. When the hare is at the end, it has gone twice as far as the tortoise. So the tortoise stands in the middle. Nobody had to count, and nobody had to know the length.'
  },
  guessFirst: {
    question: 'The list has $6$ nodes. Which one is wanted?',
    choices: ['Number $3$', 'Number $4$', 'Between $3$ and $4$'],
    correctIndex: 1,
    explanation: 'Numbers $3$ and $4$ are both in the middle, and the second one is wanted.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-first',
      name: 'Count first, then walk half',
      wasteful: null,
      idea: 'Count the nodes. Then start again and take half as many steps.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* middle(ListNode* head) {',
        '    int count = 0;',
        '    ListNode* p = head;',
        '    while (p != nullptr) {',
        '        count++;',
        '        p = p->next;',
        '    }',
        '    ListNode* curr = head;',
        '    for (int i = 1; i <= count / 2; i++) {',
        '        curr = curr->next;',
        '    }',
        '    return curr;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must you know to go to the middle?',
          answer: 'How many nodes there are.',
          choices: [
            { text: 'The length', why: 'Half of it is the way to the middle.', right: true },
            { text: 'The largest value', why: 'The middle is a matter of places.' },
            { text: 'The last node', why: 'From there you cannot walk back.' }
          ],
          code: ['count the nodes, then walk half of the way'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One walk to the end, one to the middle.',
          choices: [
            { text: 'Two walks from the head', why: 'The second one knows how far to go.', right: true },
            { text: 'One walk from each end', why: 'You cannot walk back from the end.' },
            { text: 'One walk for each node', why: 'Two in all are enough.' }
          ],
          code: ['walk 1: count the nodes', 'walk 2: go count // 2 steps'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The list has $5$ nodes. How many steps from the head?',
          answer: '$2$. You land on node $3$.',
          choices: [
            { text: '$2$', why: '$5 // 2 = 2$, and node $1 + 2$ is the middle.', right: true },
            { text: '$3$', why: 'You start on node $1$, not before it.' },
            { text: '$5$', why: 'Then you would have left the list.' }
          ],
          code: ['count = number of nodes', 'curr = head', 'count // 2 times: curr = curr.next'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The count and the walking node.',
          choices: [
            { text: '`count` and `curr`', why: 'More is not needed.', right: true },
            { text: 'All nodes in a list', why: 'Then you could jump, but it takes memory for every node.' },
            { text: 'The place of the end', why: 'It is the same as the count.' }
          ],
          code: slow,
          added: [1, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does rounding down give the second middle for even counts?',
          answer: 'With $4$ nodes, $2$ steps lead from node $1$ to node $3$.',
          choices: [
            { text: 'The steps start on node $1$', why: 'So $count / 2$ steps lead past exactly half of the nodes.', right: true },
            { text: 'Rounding up would give it', why: 'For even counts there is nothing to round.' },
            { text: 'It gives the first middle', why: 'With $4$ nodes that would be node $2$, after one step.' }
          ],
          code: slow,
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node. What is returned?',
          answer: 'This node, after $0$ steps.',
          choices: [
            { text: 'The head', why: '$1 // 2 = 0$.', right: true },
            { text: '`null`', why: 'That would be one step too far.' },
            { text: 'An error', why: 'The loop just does not run.' }
          ],
          code: slow,
          added: [3, 5]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const push = (at, count, o) => steps.push({ items: [], graph: draw(head, at < 0 ? {} : { curr: at }), vars: { count }, ...o });
        head.forEach((x, i) => steps.push({ items: [], graph: draw(head, { p: i }), vars: { count: i + 1 }, say: `Count the ${x}: ${i + 1}.`, pseudoLine: 1, cppLine: [11, 12, 13] }));
        const half = Math.floor(n / 2);
        push(0, n, { say: `There are ${n} ${n === 1 ? 'node' : 'nodes'}. curr starts at the head.`, pseudoLine: 2, cppLine: 15,
          ask: ask(`${n} ${n === 1 ? 'node' : 'nodes'}. How many steps does curr take?`, [`${half}`, `${n} // 2 = ${half}.`, true], [`${half + 1}`, 'curr stands on node 1 already.'], [`${n + 1}`, 'Then curr would leave the list.']) });
        for (let i = 1; i <= half; i++) push(i, n, { say: `Step ${i} of ${half}: curr stands on ${head[i]}.`, pseudoLine: [3, 4], cppLine: [16, 17] });
        push(half, n, { say: `${head[half]} is the middle node.`, pseudoLine: 5, cppLine: 19, result: head.slice(half) });
        return steps;
      }
    },
    {
      id: 'slow-and-fast',
      name: 'A slow and a fast finger',
      wasteful: 'The first half of the list is walked twice.',
      idea: 'Two fingers start at the head. One takes one step at a time, the other two. When the fast one is at the end, the slow one is in the middle.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* middle(ListNode* head) {',
        '    ListNode* slow = head;',
        '    ListNode* fast = head;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '    }',
        '    return slow;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'One finger is twice as fast. Where is the slow one when the fast one arrives?',
          answer: 'At half of the way.',
          choices: [
            { text: 'In the middle', why: 'In the same time it has gone half as far.', right: true },
            { text: 'At the end too', why: 'It is slower.' },
            { text: 'Still at the head', why: 'It moves in each round.' }
          ],
          code: ['one finger goes twice as fast as the other'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step for the slow finger, two for the fast one.',
          choices: [
            { text: 'Both move until the fast one is at the end', why: 'The end of the list stops the walk.', right: true },
            { text: 'First the fast one walks, then the slow one', why: 'Then you would have to count.' },
            { text: 'They move towards each other', why: 'Both go forwards.' }
          ],
          code: ['both fingers start at the head', 'while fast can go two steps: slow one step, fast two'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines?',
          answer: '`slow = slow.next` and `fast = fast.next.next`.',
          choices: [
            { text: 'One step for slow, two for fast', why: 'So their ways stay in the ratio one to two.', right: true },
            { text: 'One step for each', why: 'Then both would arrive at the end.' },
            { text: 'Two steps for each', why: 'Then slow would not be slow.' }
          ],
          code: ['slow = head, fast = head', 'while fast can go two steps:', '  slow = slow.next', '  fast = fast.next.next'],
          added: [0, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the two fingers.',
          choices: [
            { text: '`slow` and `fast`', why: 'Nothing is counted.', right: true },
            { text: 'The number of steps', why: 'It is not needed.' },
            { text: 'The length', why: 'It is never known.' }
          ],
          code: ['procedure middle(head):', '  slow = head, fast = head', '  while fast can go two steps:', ...fast.slice(3)],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When can `fast` take two steps?',
          answer: 'When it stands on a node and that node has a next one.',
          choices: [
            { text: 'When `fast` and `fast.next` are not `null`', why: 'Then `fast.next.next` can be read. It may be `null`.', right: true },
            { text: 'When `fast.next.next` is not `null`', why: 'Then an even list would give the first middle.' },
            { text: 'Always', why: 'At the end of the list it would fail.' }
          ],
          code: fast,
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has two nodes. Where does `slow` end?',
          answer: 'On the second one, as wanted.',
          choices: [
            { text: 'On node $2$', why: '`fast` takes two steps to `null`, `slow` takes one.', right: true },
            { text: 'On node $1$', why: 'One round is possible, for node $1$ has a next one.' },
            { text: 'On `null`', why: 'Only `fast` gets there.' }
          ],
          code: fast,
          added: [2, 5]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        let [slow_, fast_, asks] = [0, 0, 0];
        const push = (o) => steps.push({ items: [], graph: draw(head, { slow: slow_, fast: fast_ }), vars: {}, ...o });
        push({ say: 'Both fingers start at the head.', pseudoLine: 1, cppLine: [9, 10] });
        for (;;) {
          const go = fast_ < n && fast_ + 1 < n;
          const where = fast_ >= n ? 'has left the list' : `stands on ${head[fast_]}${fast_ + 1 < n ? '' : ', the last node'}`;
          const o = { say: `fast ${where}.`, pseudoLine: 2, cppLine: 11 };
          if (asks < 3) {
            asks++;
            o.ask = ask(`fast ${where}, and slow stands on ${head[slow_]}. What now?`, ['Both move on', go ? 'fast can take two more steps.' : 'fast cannot take two steps any more.', go], ['Stop, slow is in the middle', go ? 'The end is not reached yet.' : 'fast is at the end, and slow has gone half as far.', !go], ['Stop, fast is in the middle', 'fast runs to the end.']);
          }
          push(o);
          if (!go) break;
          slow_++;
          fast_ += 2;
          push({ say: `slow goes one step to ${head[slow_]}, fast two${fast_ < n ? ` to ${head[fast_]}` : ', out of the list'}.`, pseudoLine: [3, 4], cppLine: [12, 13] });
        }
        push({ say: `${head[slow_]} is the middle node.`, pseudoLine: 5, cppLine: 15, result: head.slice(slow_) });
        return steps;
      }
    }
  ],
  slips: [
    'Testing only `fast` and then reading `fast.next.next`.',
    'Returning `fast` instead of `slow`.',
    'Getting the first of two middles, because `fast` started one node ahead.'
  ],
  quiz: [
    {
      q: 'The list has $9$ nodes. How many rounds does the loop make?',
      choices: [
        { text: '$4$', why: '`fast` goes from node $1$ to node $9$ in steps of two.', right: true },
        { text: '$9$', why: 'Each round takes `fast` two nodes further.' },
        { text: '$5$', why: 'After $4$ rounds `fast` stands on the last node.' }
      ]
    },
    {
      q: 'You need the first of two middles. What helps?',
      choices: [
        { text: 'Let `fast` start on the second node', why: 'Then it arrives one round earlier in a list of even length.', right: true },
        { text: 'Let `slow` start on the second node', why: 'Then `slow` would end up further back.' },
        { text: 'Let `fast` take three steps', why: 'Then `slow` would stop at a third.' }
      ]
    },
    {
      q: '`fast` has left the list. What do you know about the length?',
      choices: [
        { text: 'It is even', why: '`fast` jumped over the last node.', right: true },
        { text: 'It is odd', why: 'Then `fast` would stand on the last node.' },
        { text: 'Nothing', why: 'The way `fast` ends tells you whether it is even.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Half as many rounds as there are nodes.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-middle-of-linked-list',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/find-middle-of-linked-list'
  }
};
