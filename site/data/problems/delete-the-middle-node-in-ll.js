// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteMiddle(head):',
  '  if head.next is null:',
  '    return null',
  '  slow = head',
  '  fast = head.next.next',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next',
  '    fast = fast.next.next',
  '  slow.next = slow.next.next',
  '  return head'
];

export default {
  slug: 'delete-the-middle-node-in-ll',
  topic: 'linked-list',
  title: 'Delete the Middle Node in LL',
  summary: 'Remove the middle node of a linked list and return the head. With an even number of nodes, the second of the two middles is removed. The list has at least one node.',
  defaultInput: { head: [3, 8, 5, 1, 6] },
  extraInputs: [{ head: [7] }, { head: [4, 2] }, { head: [1, 2, 3, 4] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 3 + Math.floor(Math.random() * 4)) };
  },
  expected({ head }) {
    return head.filter((_, i) => i !== Math.floor(head.length / 2));
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 1; n < 20; ++n) {',
    '    ListNode* head = nullptr;',
    '    for (int i = n - 1; i >= 0; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 0; i < n; ++i) if (i != n / 2) want.push_back(i);',
    '    for (ListNode* q = deleteMiddle(head); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Finding the middle is not enough. You must stop one node before it.',
    uses: [
      { title: 'Combining two tricks', detail: 'Slow and fast fingers find the place, and jumping over a node deletes it.' },
      { title: 'A head start', detail: 'A small change at the start shifts the place where the slow finger ends.' }
    ]
  },
  story: {
    title: 'The hare gets a head start',
    text: 'The tortoise takes one step at a time, the hare two. If both start at the head, the tortoise ends on the middle node. That is one too far, for the node before the middle must change its arrow. So let the hare start two nodes ahead: it has already made its first jump. Then the race is one round shorter, and the tortoise stops right before the middle.'
  },
  guessFirst: {
    question: 'The list has $5$ nodes. On which node must the slow finger stop?',
    choices: ['Number $2$', 'Number $3$', 'Number $4$'],
    correctIndex: 0,
    explanation: 'Number $3$ is the middle, and the node before it has to act.'
  },
  onlyOneNote: 'You can also count first and walk to node $count // 2$. That walks the first half twice.',
  approaches: [
    {
      id: 'head-start',
      name: 'Slow and fast with a head start',
      wasteful: null,
      idea: 'Let the fast finger start two nodes ahead. When it is at the end, the slow one stands before the middle, and its arrow jumps over it.',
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
        'ListNode* deleteMiddle(ListNode* head) {',
        '    if (head->next == nullptr) {',
        '        return nullptr;',
        '    }',
        '    ListNode* slow = head;',
        '    ListNode* fast = head->next->next;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '    }',
        '    slow->next = slow->next->next;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are the two parts of the task?',
          answer: 'Find the node before the middle, and jump over the middle.',
          choices: [
            { text: 'Stop before the middle, then jump over it', why: 'Every deletion needs the node before.', right: true },
            { text: 'Find the middle, then set it to $0$', why: 'The node would still be there.' },
            { text: 'Cut the list in two halves', why: 'It must stay one list.' }
          ],
          code: ['stop on the node before the middle and jump over the middle'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step for slow, two for fast.',
          choices: [
            { text: 'The race of the slow and the fast finger', why: 'It finds half of the way without counting.', right: true },
            { text: 'Deleting nodes from both ends', why: 'Only one node shall go.' },
            { text: 'Counting the nodes', why: 'That is the other way, with two walks.' }
          ],
          code: ['race until fast is at the end', 'jump over the node behind slow'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you make `slow` stop one node earlier than usual?',
          answer: 'Give `fast` a head start of one jump.',
          choices: [
            { text: 'Start `fast` two nodes ahead', why: 'Then it needs one round less, and `slow` takes one step less.', right: true },
            { text: 'Start `slow` one node ahead', why: 'Then it would end one node later.' },
            { text: 'Let `slow` take one step back', why: 'Arrows lead only forwards.' }
          ],
          code: ['slow = head, fast = two nodes ahead', 'while fast can go two steps:', '  slow one step, fast two', 'slow.next = slow.next.next'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The head and the two fingers.',
          choices: [
            { text: '`head`, `slow` and `fast`', why: 'The head is returned at the end.', right: true },
            { text: 'The length', why: 'The race makes it needless.' },
            { text: 'The value of the middle', why: 'It is not asked.' }
          ],
          code: [plan[0], plan[3], plan[4], '  while fast can go two steps:', ...plan.slice(6)],
          added: [0, 1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The list has $4$ nodes. How many rounds does the loop make?',
          answer: 'One. `fast` starts on node $3$ and jumps out of the list.',
          choices: [
            { text: 'One', why: '`slow` then stands on node $2$, right before the second middle.', right: true },
            { text: 'None', why: 'Node $3$ has a next one, so one jump is possible.' },
            { text: 'Two', why: 'After one jump `fast` is `null`.' }
          ],
          code: [plan[0], ...plan.slice(3)],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node. What is returned?',
          answer: '`null`. The only node is the middle.',
          choices: [
            { text: '`null`', why: 'It has no node before it, so it needs its own rule.', right: true },
            { text: 'The node', why: 'It is the middle and must go.' },
            { text: 'An error', why: 'The case is caught at the start.' }
          ],
          code: plan,
          added: [1, 2]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const m = Math.floor(n / 2);
        const out = head.filter((_, i) => i !== m);
        const push = (state, fingers, o) => {
          const nodes = head.map((val, i) => ({ id: `n${i}`, val })).filter((_, i) => state < 2 || i !== m);
          const edges = head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })).filter((e) => !state || (e.to !== `n${m}` && (state === 1 || e.from !== `n${m}`)));
          if (state && m > 0 && m < n - 1) edges.push({ from: `n${m - 1}`, to: `n${m + 1}`, tone: 'sage' });
          const pointers = Object.fromEntries(Object.entries(fingers).filter(([, i]) => i < n).map(([k, i]) => [k, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: {}, ...o });
        };
        if (n === 1) {
          push(0, {}, { say: 'There is only one node.', pseudoLine: 1, cppLine: 9, ask: ask('Which node is the middle?', ['This one', 'It is the only node.', true], ['There is none', 'A list with one node has a middle.'], ['null', 'null is not a node.']) });
          push(2, {}, { say: 'It goes. The list is empty.', pseudoLine: 2, cppLine: 10, result: [] });
          return steps;
        }
        let [slow, fast, asks] = [0, 2, 0];
        push(0, { slow, fast }, { say: `slow starts on ${head[0]}. fast starts two nodes ahead${n > 2 ? `, on ${head[2]}` : ', which is null here'}.`, pseudoLine: [3, 4], cppLine: [12, 13] });
        for (;;) {
          const go = fast + 1 < n;
          const where = fast >= n ? 'is null' : `stands on ${head[fast]}${go ? '' : ', the last node'}`;
          const o = { say: `fast ${where}.`, pseudoLine: 5, cppLine: 14 };
          if (asks < 3) {
            asks++;
            o.ask = ask(`fast ${where}, and slow stands on ${head[slow]}. What now?`, ['Both move on', go ? 'fast can take two more steps.' : 'fast cannot take two steps any more.', go], [`Remove ${head[slow + 1]}`, go ? 'fast is not at the end yet.' : 'It stands behind slow and is the middle.', !go], [`Remove ${head[slow]}`, 'slow stops before the middle, not on it.']);
          }
          push(0, { slow, fast }, o);
          if (!go) break;
          slow++;
          fast += 2;
          push(0, { slow, fast }, { say: `slow goes to ${head[slow]}, fast ${fast < n ? `to ${head[fast]}` : 'out of the list'}.`, pseudoLine: [6, 7], cppLine: [15, 16] });
        }
        push(1, { slow }, { say: `The arrow of ${head[slow]} ${m < n - 1 ? `jumps over ${head[m]} to ${head[m + 1]}` : 'becomes null'}.`, pseudoLine: 8, cppLine: 18 });
        push(2, {}, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 9, cppLine: 19, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Starting both fingers at the head. `slow` then ends on the middle itself.',
    'Forgetting the list with only one node.',
    'Mixing up the first and the second middle in lists of even length.'
  ],
  quiz: [
    {
      q: 'What is left of $1, 2, 3, 4$?',
      choices: [
        { text: '$1, 2, 4$', why: 'The second middle, $3$, goes.', right: true },
        { text: '$1, 3, 4$', why: 'That removes the first middle.' },
        { text: '$1, 4$', why: 'Only one node goes.' }
      ]
    },
    {
      q: 'What else could you do to be able to stop before the middle?',
      choices: [
        { text: 'Keep a third finger one node behind `slow`', why: 'Then you have the node before at the end.', right: true },
        { text: 'Turn the list around first', why: 'Then the middle is still in the middle.' },
        { text: 'Let `fast` walk back', why: 'There is no way back.' }
      ]
    },
    {
      q: 'Which list becomes empty?',
      choices: [
        { text: 'The one with one node', why: 'Its only node is the middle.', right: true },
        { text: 'The one with two nodes', why: 'The first node stays.' },
        { text: 'Each list, in the end', why: 'Only one node goes per call.' }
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
    practice: 'https://takeuforward.org/practice/dsa/delete-the-middle-node-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/delete-the-middle-node-of-a-linked-list'
  }
};
