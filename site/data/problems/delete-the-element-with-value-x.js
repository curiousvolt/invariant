// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteValue(head, x):',
  '  if head is null:',
  '    return null',
  '  if head.val == x:',
  '    return head.next',
  '  prev = head',
  '  while prev.next is not null and prev.next.val != x:',
  '    prev = prev.next',
  '  if prev.next is not null:',
  '    prev.next = prev.next.next',
  '  return head'
];

export default {
  slug: 'delete-the-element-with-value-x',
  topic: 'linked-list',
  title: 'Delete the Element with Value X',
  summary: 'Remove the first node that holds the value $x$. If no node holds it, the list stays as it is. Return the head.',
  defaultInput: { head: [4, 7, 1, 9], x: 1 },
  extraInputs: [{ head: [], x: 3 }, { head: [5, 2], x: 5 }, { head: [6, 8, 2], x: 3 }, { head: [1, 2, 2], x: 2 }],
  makeInput() {
    const pool = Array.from({ length: 12 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const head = pool.slice(0, 3 + Math.floor(Math.random() * 3));
    return { head, x: Math.random() < 0.8 ? head[Math.floor(Math.random() * head.length)] : pool[11] };
  },
  expected({ head, x }) {
    const at = head.indexOf(x);
    return head.filter((_, i) => i !== at);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <vector>',
    'int main() {',
    '  for (int t = 0; t < 600; ++t) {',
    '    vector<int> a(rand() % 8), got;',
    '    for (int& v : a) v = rand() % 6;',
    '    int x = rand() % 6;',
    '    ListNode* head = nullptr;',
    '    for (int i = (int)a.size() - 1; i >= 0; --i) { ListNode* q = new ListNode(a[i]); q->next = head; head = q; }',
    '    for (size_t i = 0; i < a.size(); ++i) if (a[i] == x) { a.erase(a.begin() + i); break; }',
    '    for (ListNode* q = deleteValue(head, x); q; q = q->next) got.push_back(q->val);',
    '    if (got != a) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You do not know where the node is. And when you find it, it is already too late to be before it.',
    uses: [
      { title: 'Cancel an order', detail: 'Find the order with this number in a chain and take it out.' },
      { title: 'Drawers of a hash table', detail: 'Each drawer is often a short chain, and removing a key works like this.' }
    ]
  },
  story: {
    title: 'Look one node ahead',
    text: 'If you walk until you stand on $x$, you have gone too far, because the node before must act. So look ahead: stand on a node and read the value of the next one. If the next one holds $x$, you are at the right place, and your arrow jumps over it. If there is no next one, $x$ is not in the list. The head has nobody in front who could look ahead, so test it first.'
  },
  guessFirst: {
    question: 'You stand on a node. Which value do you compare with $x$?',
    choices: ['The value of this node', 'The value of the next node', 'The value of the last node'],
    correctIndex: 1,
    explanation: 'If the next node is the one, you stand just where you have to be.'
  },
  onlyOneNote: 'You can also walk with two arrows, one on the node and one right behind it. Looking ahead does the same with one arrow.',
  approaches: [
    {
      id: 'look-ahead',
      name: 'Look one node ahead',
      wasteful: null,
      idea: 'Test the head first. Then walk as long as the next node exists and does not hold $x$. Jump over it if it is there.',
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
        'ListNode* deleteValue(ListNode* head, int x) {',
        '    if (head == nullptr) {',
        '        return nullptr;',
        '    }',
        '    if (head->val == x) {',
        '        return head->next;',
        '    }',
        '    ListNode* prev = head;',
        '    while (prev->next != nullptr && prev->next->val != x) {',
        '        prev = prev->next;',
        '    }',
        '    if (prev->next != nullptr) {',
        '        prev->next = prev->next->next;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are the two parts of this task?',
          answer: 'Find the node before $x$, then jump over $x$.',
          choices: [
            { text: 'Find the node before it, then change its arrow', why: 'The second part is the same in every deletion.', right: true },
            { text: 'Find $x$ and set it to $0$', why: 'The node would still be there.' },
            { text: 'Sort the list, then cut', why: 'The order must stay.' }
          ],
          code: ['find the node before x and let it point past x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Step on until the next node holds $x$.',
          choices: [
            { text: 'Look at the next node, step on if it is not $x$', why: 'So you always stop one node early.', right: true },
            { text: 'Look at this node, step on if it is not $x$', why: 'Then you would stop on $x$ itself, one too far.' },
            { text: 'Delete each node that is not $x$', why: 'All others must stay.' }
          ],
          code: ['prev = head', 'while the next node is not x: step on', 'jump over the next node'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next node does not hold $x$. What do you do?',
          answer: 'Step onto it.',
          choices: [
            { text: '`prev = prev.next`', why: 'Then look at the one after it.', right: true },
            { text: '`prev.next = prev.next.next`', why: 'That would remove a node that must stay.' },
            { text: 'Start again at the head', why: 'Then you would never get further.' }
          ],
          code: ['prev = head', 'while prev.next does not hold x:', '  prev = prev.next', 'prev.next = prev.next.next'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The head and the walking `prev`.',
          choices: [
            { text: '`head` and `prev`', why: '`prev` always stands on a node that has been tested.', right: true },
            { text: 'The place number of $x$', why: 'You act as soon as you find it.' },
            { text: 'All values seen', why: 'None of them is needed again.' }
          ],
          code: [plan[0], plan[5], '  while prev.next does not hold x:', plan[7], '  prev.next = prev.next.next', plan[10]],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The loop has two reasons to stop. How do you tell them apart?',
          answer: 'Test whether there is a next node.',
          choices: [
            { text: 'If `prev.next` is `null`, $x$ was not found', why: 'Otherwise the next node holds $x$.', right: true },
            { text: 'Compare `prev.val` with $x$', why: '`prev` never holds $x$.' },
            { text: 'They need not be told apart', why: '`null` has no `next` that could be read.' }
          ],
          code: [plan[0], ...plan.slice(5)],
          added: [2, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which two cases are handled before the walk?',
          answer: 'An empty list, and $x$ in the head.',
          choices: [
            { text: 'An empty list, and $x$ in the head', why: 'In both cases there is no node before it.', right: true },
            { text: 'One node, and $x$ in the tail', why: 'The walk finds $x$ in the tail like anywhere else.' },
            { text: '$x$ twice in the list', why: 'Only the first one is removed, and the walk stops there by itself.' }
          ],
          code: plan,
          added: [1, 2, 3, 4]
        }
      ],
      generateSteps({ head, x }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const at = head.indexOf(x);
        const out = head.filter((_, i) => i !== at);
        let asks = 0;
        const push = (state, pointers, o) => {
          const nodes = head.map((val, i) => ({ id: id(i), val, ...(i ? {} : { tag: 'head' }) })).filter((_, i) => state < 2 || i !== at);
          const edges = head.slice(1).map((_, i) => ({ from: id(i), to: id(i + 1) })).filter((e) => state === 0 || (e.to !== id(at) && (state === 1 || e.from !== id(at))));
          if (state > 0 && at > 0 && at < n - 1) edges.push({ from: id(at - 1), to: id(at + 1), tone: 'sage' });
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: { x }, ...o });
        };
        if (!n) {
          push(0, {}, { say: 'The list is empty.', pseudoLine: 1, cppLine: 9, ask: ask(`Where is ${x}?`, ['Nowhere', 'The list has no nodes.', true], ['In the head', 'There is no head.'], ['At the end', 'There is no end either.']) });
          push(0, {}, { say: 'Return null.', pseudoLine: 2, cppLine: 10, result: [] });
          return steps;
        }
        const first = { say: `Test the head first. It holds ${head[0]}.`, pseudoLine: 3, cppLine: 12 };
        if (at === 0) first.ask = ask(`The head holds ${x} itself. What is returned?`, ['The second node, or null', 'The list begins one node later.', true], ['The head', 'It is the node that goes.'], ['Always null', 'The rest of the list must stay.']);
        push(0, { head: id(0) }, first);
        if (at === 0) {
          push(2, n > 1 ? { head: id(1) } : {}, { say: out.length ? `The list is now ${out.join(', ')}.` : 'The list is empty now.', pseudoLine: 4, cppLine: 13, result: out });
          return steps;
        }
        push(0, { prev: id(0) }, { say: 'prev starts at the head.', pseudoLine: 5, cppLine: 15 });
        for (let i = 0; ; i++) {
          const end = i + 1 === n;
          const hit = !end && head[i + 1] === x;
          const o = { say: end ? `prev stands on ${head[i]}. There is no next node.` : `prev stands on ${head[i]}. The next node holds ${head[i + 1]}.`, pseudoLine: 6, cppLine: 16 };
          if (asks < 3) {
            asks++;
            o.ask = ask(end ? `prev stands on the last node, and ${x} was not found. What now?` : `The next node holds ${head[i + 1]}, and ${x} shall go. What now?`,
              ['Step on', end ? 'There is nothing to step onto.' : hit ? `Then prev would stand on ${x}, one too far.` : `${head[i + 1]} is not ${x}.`, !end && !hit],
              ['Jump over the next node', hit ? 'prev stands right before it.' : end ? 'There is no next node.' : `${head[i + 1]} must stay.`, hit],
              ['Stop, nothing is removed', end ? `${x} is not in the list.` : hit ? `${x} was just found.` : 'There are more nodes to look at.', end]);
          }
          push(0, { prev: id(i) }, o);
          if (end) {
            push(0, {}, { say: `${x} is not in the list. It stays as it is.`, pseudoLine: [8, 10], cppLine: [19, 22], result: out });
            return steps;
          }
          if (hit) break;
          push(0, { prev: id(i + 1) }, { say: `Step on to ${head[i + 1]}.`, pseudoLine: 7, cppLine: 17 });
        }
        push(1, { prev: id(at - 1) }, { say: at < n - 1 ? `The arrow of ${head[at - 1]} jumps over ${x} to ${head[at + 1]}.` : `The arrow of ${head[at - 1]} now leads to nothing.`, pseudoLine: [8, 9], cppLine: [19, 20] });
        push(2, {}, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 10, cppLine: 22, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Walking until you stand on $x$. The arrow before it can then no longer be reached.',
    'Reading `prev.next.val` before testing whether there is a next node.',
    'Forgetting that the head itself may hold $x$.'
  ],
  quiz: [
    {
      q: 'The list is $3, 5, 5, 8$ and $x = 5$. What comes out?',
      choices: [
        { text: '$3, 5, 8$', why: 'Only the first $5$ is removed.', right: true },
        { text: '$3, 8$', why: 'That would remove all of them.' },
        { text: '$3, 5, 5, 8$', why: '$5$ is in the list, so something changes.' }
      ]
    },
    {
      q: 'Why does the condition test `prev.next` before `prev.next.val`?',
      choices: [
        { text: 'Nothing has no value to read', why: 'If the first test fails, the second is not carried out.', right: true },
        { text: 'It is faster', why: 'It is about avoiding an error.' },
        { text: 'The order does not matter', why: 'The other way round, the program fails at the end of the list.' }
      ]
    },
    {
      q: '$x$ is not in the list of $n$ nodes. How much work is done?',
      choices: [
        { text: 'All $n$ nodes are looked at', why: 'Only at the end do you know that it is missing.', right: true },
        { text: 'None', why: 'You have to look to find out.' },
        { text: 'Half of them', why: 'That would need a sorted plain list.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'At worst every node is looked at once.',
    space: '$O(1)$',
    spaceExplain: 'One arrow.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/delete-the-element-with-value-x',
    blog: null
  }
};
