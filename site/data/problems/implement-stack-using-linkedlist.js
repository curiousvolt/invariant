// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'head = null',
  'procedure push(x):',
  '  node = new node with x',
  '  node.next = head',
  '  head = node',
  'procedure pop():',
  '  if head is null: return -1',
  '  x = head.val',
  '  head = head.next',
  '  return x',
  'procedure top():',
  '  if head is null: return -1',
  '  return head.val'
];

export default {
  slug: 'implement-stack-using-linkedlist',
  topic: 'stacks-queues',
  title: 'Implement stack using Linkedlist',
  summary: 'Build a stack out of linked nodes. `push` puts a value on top, `pop` takes the top value away, and `top` only looks at it.',
  defaultInput: { calls: [['push', 4], ['push', 7], ['push', 2], ['pop'], ['top'], ['push', 9], ['pop']] },
  extraInputs: [{ calls: [['push', 5], ['pop']] }, { calls: [['push', 1], ['push', 2], ['pop'], ['pop']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['push', pool.pop()], ['push', pool.pop()]];
    let size = 2;
    while (calls.length < 8) {
      const roll = Math.random();
      if (size === 0 || (size < 5 && roll < 0.45)) { calls.push(['push', pool.pop()]); size++; } else if (roll < 0.85) { calls.push(['pop']); size--; } else calls.push(['top']);
    }
    return { calls };
  },
  expected({ calls }) {
    const [kept, out] = [[], []];
    for (const [name, x] of calls) {
      if (name === 'push') kept.push(x);
      else out.push(name === 'pop' ? kept.pop() : kept[kept.length - 1]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <stack>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    ListStack mine;',
    '    std::stack<int> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      int roll = rand() % 5;',
    '      if (roll < 2) { int x = rand() % 1000; mine.push(x); ref.push(x); }',
    '      else if (roll == 2) { int want = ref.empty() ? -1 : ref.top(); if (!ref.empty()) ref.pop(); if (mine.pop() != want) return 1; }',
    '      else if (mine.top() != (ref.empty() ? -1 : ref.top())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'An array has a fixed number of places. Linked nodes grow one by one, as long as there is memory.',
    uses: [
      { title: 'No limit', detail: 'You need not know in advance how high the stack will get.' },
      { title: 'The right end', detail: 'At the head of a list, adding and deleting are one step each. That is just what a stack needs.' }
    ]
  },
  story: {
    title: 'Where is the top?',
    text: 'In a linked list, the head is the easy place. A new node in front needs two arrows, and removing the first node needs one. At the other end it is hard: to remove the last node, you would have to walk to the one before it. So let the head be the top of the stack. Then every node leads to the one below it.'
  },
  guessFirst: {
    question: 'You push $1$, then $2$, then $3$. In which order do the nodes stand, starting at the head?',
    choices: ['$1, 2, 3$', '$3, 2, 1$', '$3, 1, 2$'],
    correctIndex: 1,
    explanation: 'Each new node comes to the front.'
  },
  onlyOneNote: 'You could put the top at the end of the list, but then each pop needs a walk through all nodes.',
  approaches: [
    {
      id: 'head-is-top',
      name: 'The head is the top',
      wasteful: null,
      idea: 'Insert at the head and delete at the head. Each is one step.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'class ListStack {',
        '    Node* head = nullptr;',
        'public:',
        '    void push(int x) {',
        '        Node* node = new Node(x);',
        '        node->next = head;',
        '        head = node;',
        '    }',
        '    int pop() {',
        '        if (head == nullptr) {',
        '            return -1;',
        '        }',
        '        Node* old = head;',
        '        int x = old->val;',
        '        head = head->next;',
        '        delete old;',
        '        return x;',
        '    }',
        '    int top() {',
        '        if (head == nullptr) {',
        '            return -1;',
        '        }',
        '        return head->val;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'At which end of the list should the top be?',
          answer: 'At the head.',
          choices: [
            { text: 'At the head', why: 'There both adding and removing are one step.', right: true },
            { text: 'At the last node', why: 'To remove it you would need the node before it.' },
            { text: 'In the middle', why: 'You would have to walk there.' }
          ],
          code: ['add and remove nodes at the head'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Is there a loop in any of the calls?',
          answer: 'There is none. The head is always at hand.',
          choices: [
            { text: 'There is none', why: 'Nobody walks through the list.', right: true },
            { text: 'In `push`', why: 'The new node comes to the front.' },
            { text: 'In `pop`', why: 'The first node goes.' }
          ],
          code: ['push(x): insert a node at the head', 'pop(): remove the first node', 'top(): read the first node'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In `push`: which arrow is set first?',
          answer: 'The one of the new node. Then the head moves.',
          choices: [
            { text: '`node.next = head`, then `head = node`', why: 'The other way round, the old list would be lost.', right: true },
            { text: '`head = node`, then `node.next = head`', why: 'Then the node would lead to itself.' },
            { text: 'Only `head = node`', why: 'Then all older values would be gone.' }
          ],
          code: ['push(x):', '  node = new node with x', '  node.next = head', '  head = node', 'pop(): remove the first node', 'top(): read the first node'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the head.',
          choices: [
            { text: '`head`', why: 'All other nodes are reached from it.', right: true },
            { text: '`head` and `tail`', why: 'Nobody works at the end.' },
            { text: 'The place of the top as a number', why: 'That was for the array.' }
          ],
          code: [...plan.slice(0, 5), 'pop(): remove the first node', 'top(): read the first node'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'In `pop`: what must be done before the head moves?',
          answer: 'Read its value.',
          choices: [
            { text: 'Keep `head.val`', why: 'After moving, the node can no longer be reached.', right: true },
            { text: 'Set `head.next` to `null`', why: 'Then the rest would be lost.' },
            { text: 'Walk to the end', why: 'It is not needed.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7, 11), plan[12]],
          added: [5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do you see that the stack is empty?',
          answer: '`head` is `null`.',
          choices: [
            { text: '`head` is `null`', why: 'Then return $-1$ as a sign.', right: true },
            { text: '`head.next` is `null`', why: 'Then there is still one node.' },
            { text: '`head.val` is $0$', why: '$0$ can be a real value, and there may be no node to ask.' }
          ],
          code: plan,
          added: [6, 11]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        let list = []; // [id, value], the head first
        const out = [];
        let [asks, made] = [0, 0];
        const push = (k, o, more = {}) => steps.push({ items: [], graph: { layout: 'list', nodes: [...(more.extra ? [more.extra] : []), ...list].map(([id, val]) => ({ id, val })), edges: [...(more.extra && more.linked && list.length ? [{ from: more.extra[0], to: list[0][0], tone: 'sage' }] : []), ...list.slice(1).map(([id], i) => ({ from: list[i][0], to: id }))], pointers: list.length ? { head: list[0][0] } : {}, active: more.extra ? [more.extra[0]] : more.lit && list.length ? [list[0][0]] : [] }, trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('returned', out)], vars: {}, ...o });
        push(-1, { say: 'The stack is empty. head is null.', pseudoLine: 0, cppLine: 7 });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            const node = [`n${made++}`, x];
            const o = { say: `push ${x}: make a new node. It leads to ${list.length ? `the old head, ${list[0][1]}` : 'nothing'}.`, pseudoLine: [1, 2, 3], cppLine: [9, 10, 11] };
            push(k, o, { extra: node, linked: true });
            list = [node, ...list];
            push(k, { say: `head moves to ${x}.`, pseudoLine: 4, cppLine: 12 }, { lit: true });
            return;
          }
          const v = list[0][1];
          if (asks < 3) {
            asks++;
            push(k, { say: `Next call: ${name}.`, pseudoLine: name === 'pop' ? [5, 6] : [10, 11], cppLine: name === 'pop' ? [14, 15] : [24, 25], ask: list.length > 1 ? ask(`What does ${name} return, and where is head then?`, [`${v}, head on ${name === 'pop' ? list[1][1] : v}`, name === 'pop' ? 'The first node goes, the next one is the top.' : 'top only looks.', true], [`${v}, head on ${name === 'pop' ? v : list[1][1]}`, name === 'pop' ? 'Then the value would still be there.' : 'That would take the value away.'], [`${list.at(-1)[1]}, head on ${v}`, 'That is the oldest value, at the end of the list.']) : ask(`What does ${name} return, and what is head then?`, [`${v}, and head is ${name === 'pop' ? 'null' : 'the same node'}`, name === 'pop' ? 'It was the only node.' : 'top only looks.', true], [`${v}, and head is ${name === 'pop' ? 'the same node' : 'null'}`, name === 'pop' ? 'Then the value would still be there.' : 'That would take the value away.'], ['-1, for the stack is empty', 'There is one node.']) }, { lit: true });
          }
          out.push(v);
          if (name === 'pop') list = list.slice(1);
          push(k, name === 'pop' ? { say: `pop returns ${v}. head moves to ${list.length ? list[0][1] : 'null'}.`, pseudoLine: [7, 8, 9], cppLine: [18, 19, 20, 21, 22] } : { say: `top returns ${v}. Nothing changes.`, pseudoLine: 12, cppLine: 28 }, { lit: name === 'top' });
        });
        push(calls.length, { say: `All calls are done. ${list.length} ${list.length === 1 ? 'value is' : 'values are'} still inside.`, pseudoLine: 0, cppLine: 7, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Setting `head` before the arrow of the new node.',
    'Putting the top at the end of the list. Each pop would need a walk.',
    'Forgetting to free the removed node in C++.'
  ],
  quiz: [
    {
      q: 'What does the array need less of than the list?',
      choices: [
        { text: 'Memory per value', why: 'Each node also stores an arrow.', right: true },
        { text: 'Checks for being empty', why: 'Both need them.' },
        { text: 'Steps per call', why: 'Both take a fixed number.' }
      ]
    },
    {
      q: 'Which value stands in the last node?',
      choices: [
        { text: 'The oldest', why: 'It was pushed first and has moved back ever since.', right: true },
        { text: 'The newest', why: 'It is at the head.' },
        { text: 'The smallest', why: 'Values are not sorted.' }
      ]
    },
    {
      q: 'After push $6$, push $1$, pop, push $3$: which nodes are there, head first?',
      choices: [
        { text: '$3, 6$', why: '$1$ was popped, and $3$ came to the front.', right: true },
        { text: '$6, 3$', why: 'New nodes come to the front.' },
        { text: '$3, 1, 6$', why: '$1$ is gone.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call works only at the head.',
    space: '$O(n)$',
    spaceExplain: 'One node for each value.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-stack-using-linkedlist',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/implement-a-stack-using-a-linked-list'
  }
};
