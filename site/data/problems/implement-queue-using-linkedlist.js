// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const showCall = ([name, x]) => (x === undefined ? name : `${name} ${x}`);

const plan = [
  'first = null, last = null',
  'procedure push(x):',
  '  node = new node with x',
  '  if first is null: first = node',
  '  else: last.next = node',
  '  last = node',
  'procedure pop():',
  '  if first is null: return -1',
  '  x = first.val',
  '  first = first.next',
  '  if first is null: last = null',
  '  return x',
  'procedure peek():',
  '  if first is null: return -1',
  '  return first.val'
];

export default {
  slug: 'implement-queue-using-linkedlist',
  topic: 'stacks-queues',
  title: 'Implement queue using Linkedlist',
  summary: 'Build a queue out of linked nodes. `push` adds a value at the back, `pop` takes the one at the front, and `peek` only looks at it.',
  defaultInput: { calls: [['push', 4], ['push', 7], ['pop'], ['push', 2], ['peek'], ['pop'], ['pop'], ['push', 9]] },
  extraInputs: [{ calls: [['push', 5], ['pop']] }, { calls: [['push', 1], ['push', 2], ['pop'], ['pop']] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const calls = [['push', pool.pop()], ['push', pool.pop()]];
    let size = 2;
    while (calls.length < 8) {
      const roll = Math.random();
      if (size === 0 || (size < 5 && roll < 0.45)) { calls.push(['push', pool.pop()]); size++; } else if (roll < 0.85) { calls.push(['pop']); size--; } else calls.push(['peek']);
    }
    return { calls };
  },
  expected({ calls }) {
    const [q, out] = [[], []];
    for (const [name, x] of calls) {
      if (name === 'push') q.push(x);
      else out.push(name === 'pop' ? q.shift() : q[0]);
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <queue>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    ListQueue mine;',
    '    std::queue<int> ref;',
    '    for (int i = 0; i < 200; ++i) {',
    '      int roll = rand() % 5;',
    '      if (roll < 2) { int x = rand() % 1000; mine.push(x); ref.push(x); }',
    '      else if (roll == 2) { int want = ref.empty() ? -1 : ref.front(); if (!ref.empty()) ref.pop(); if (mine.pop() != want) return 1; }',
    '      else if (mine.peek() != (ref.empty() ? -1 : ref.front())) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A stack works at one end only. A queue needs both ends at once, and a list can offer that.',
    uses: [
      { title: 'Waiting lines of any length', detail: 'Jobs for a printer or a server: nobody knows how many will come.' },
      { title: 'Two marks', detail: 'With a mark at the last node, adding at the end is one step instead of a walk.' }
    ]
  },
  story: {
    title: 'The front and the back of the line',
    text: 'In a line of people, everyone knows who stands behind them. The one at the front leaves, and the next is at the front. Someone new asks "who is last?" and stands behind that person. For this you must know both ends. When the last person leaves, both ends are gone at once. The next one to come is first and last at the same time.'
  },
  guessFirst: {
    question: 'In which direction must the arrows lead, if you take from the front?',
    choices: ['From the front to the back', 'From the back to the front', 'Either works equally well'],
    correctIndex: 0,
    explanation: 'When the first node goes, you must find the one behind it.'
  },
  onlyOneNote: 'Without the mark `last` it works too, but each push needs a walk through the whole list.',
  approaches: [
    {
      id: 'two-ends',
      name: 'Marks at both ends',
      wasteful: null,
      idea: 'Keep the first and the last node. Add behind the last, take away the first.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'class ListQueue {',
        '    Node* first = nullptr;',
        '    Node* last = nullptr;',
        'public:',
        '    void push(int x) {',
        '        Node* node = new Node(x);',
        '        if (first == nullptr) {',
        '            first = node;',
        '        } else {',
        '            last->next = node;',
        '        }',
        '        last = node;',
        '    }',
        '    int pop() {',
        '        if (first == nullptr) {',
        '            return -1;',
        '        }',
        '        Node* old = first;',
        '        int x = old->val;',
        '        first = first->next;',
        '        if (first == nullptr) {',
        '            last = nullptr;',
        '        }',
        '        delete old;',
        '        return x;',
        '    }',
        '    int peek() {',
        '        if (first == nullptr) {',
        '            return -1;',
        '        }',
        '        return first->val;',
        '    }',
        '};'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What happens at which end?',
          answer: 'New nodes come behind the last one, old ones leave at the front.',
          choices: [
            { text: 'Add at the back, take at the front', why: 'So the oldest leaves first.', right: true },
            { text: 'Add and take at the front', why: 'That is a stack.' },
            { text: 'Add at the front, take at the back', why: 'Taking the last node of a list needs a walk.' }
          ],
          code: ['add nodes at the back, take them from the front'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How can both ends be reached without a loop?',
          answer: 'By keeping a mark on each.',
          choices: [
            { text: 'With one mark on each end', why: 'Then every call takes only a few steps.', right: true },
            { text: 'They cannot', why: 'A second mark is all it takes.' },
            { text: 'With arrows in both directions', why: 'They are not needed here.' }
          ],
          code: ['push(x): hang a node behind the last one', 'pop(): remove the first node', 'peek(): read the first node'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does `push` do with a list that has nodes?',
          answer: '`last.next = node`, then `last = node`.',
          choices: [
            { text: 'Hang it on, then move `last`', why: 'In the other order, the node would hang on itself.', right: true },
            { text: 'Only move `last`', why: 'Then the old last node would not lead to the new one.' },
            { text: 'Move `first`', why: 'The front does not change.' }
          ],
          code: ['push(x):', '  node = new node with x', '  last.next = node', '  last = node', 'pop(): x = first.val, first = first.next, return x', 'peek(): read the first node'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The first and the last node.',
          choices: [
            { text: '`first` and `last`', why: 'Both are `null` at the start.', right: true },
            { text: 'Only `first`', why: 'Then each push would need a walk.' },
            { text: 'The number of values', why: 'It may be useful, but it is not needed here.' }
          ],
          code: [plan[0], plan[1], plan[2], '  hang node behind last, or let it be the first', plan[5], plan[6], ...plan.slice(8, 10), plan[11], plan[12], plan[14]],
          added: [0, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'What if the queue is empty when a value comes?',
          answer: 'Then the new node is the first and the last.',
          choices: [
            { text: 'Set `first` too', why: 'There is no last node to hang it on.', right: true },
            { text: '`last.next = node`', why: '`last` is `null` here.' },
            { text: 'Refuse the value', why: 'An empty queue can take values.' }
          ],
          code: [...plan.slice(0, 7), ...plan.slice(8, 10), ...plan.slice(11, 13), plan[14]],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The only node is popped. What about `last`?',
          answer: 'It must become `null` too.',
          choices: [
            { text: 'Set it to `null`', why: 'Otherwise it would lead to a node that is gone.', right: true },
            { text: 'Leave it', why: 'It would point to a removed node.' },
            { text: 'Set it to `first.next`', why: '`first` is `null` now.' }
          ],
          code: plan,
          added: [7, 10, 13]
        }
      ],
      generateSteps({ calls }) {
        const steps = [];
        let list = []; // [id, value], the front first
        const out = [];
        let [asks, made] = [0, 0];
        const push = (k, o, lit = null) => steps.push({ items: [], graph: { layout: 'list', nodes: list.map(([id, val]) => ({ id, val })), edges: list.slice(1).map(([id], i) => ({ from: list[i][0], to: id, ...(lit === id ? { tone: 'sage' } : {}) })), pointers: list.length ? { first: list[0][0], last: list.at(-1)[0] } : {}, active: lit ? [lit] : [] }, trays: [tray('calls', calls.map(showCall), k >= 0 && k < calls.length ? [k] : []), tray('returned', out)], vars: {}, ...o });
        push(-1, { say: 'The queue is empty. first and last are null.', pseudoLine: 0, cppLine: [7, 8] });
        calls.forEach(([name, x], k) => {
          if (name === 'push') {
            const empty = !list.length;
            const before = empty ? null : list.at(-1)[1];
            const node = [`n${made++}`, x];
            list = [...list, node];
            push(k, { say: empty ? `push ${x}: it is the only node, so it is first and last.` : `push ${x}: ${before} leads to it, and last moves to ${x}.`, pseudoLine: [2, empty ? 3 : 4, 5], cppLine: empty ? [11, 12, 13, 17] : [11, 14, 15, 17] }, node[0]);
            return;
          }
          const v = list[0][1];
          if (asks < 3) {
            asks++;
            const one = list.length === 1;
            push(k, { say: `Next call: ${name}.`, pseudoLine: name === 'pop' ? [6, 7] : [12, 13], cppLine: name === 'pop' ? [19, 20] : [32, 33], ask: name === 'pop' && one ? ask('This is the only node. What changes?', ['first and last become null', 'The queue is empty afterwards.', true], ['Only first becomes null', 'Then last would lead to a node that is gone.'], ['Nothing', 'The node is taken away.']) : ask(`What does ${name} return?`, [`${v}`, 'It stands at the front, so it came first.', true], [`${list.at(-1)[1]}`, 'That is the newest value.'], ['-1', 'That is the sign for an empty queue.'], ['0', 'There is a value at the front.']) }, list[0][0]);
          }
          out.push(v);
          if (name === 'pop') list = list.slice(1);
          push(k, name === 'pop' ? { say: `pop returns ${v}. ${list.length ? `first moves to ${list[0][1]}.` : 'The queue is empty, so last is null as well.'}`, pseudoLine: [8, 9, ...(list.length ? [] : [10]), 11], cppLine: [23, 24, 25, ...(list.length ? [] : [26, 27]), 29, 30] } : { say: `peek returns ${v}. Nothing changes.`, pseudoLine: 14, cppLine: 36 }, name === 'peek' ? list[0][0] : null);
        });
        push(calls.length, { say: `All calls are done. ${list.length} ${list.length === 1 ? 'value is' : 'values are'} still inside.`, pseudoLine: 0, cppLine: [7, 8], result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to set `last` to `null` when the queue becomes empty.',
    'Forgetting to set `first` when a value comes into an empty queue.',
    'Letting the arrows lead from the back to the front. Then pop cannot find the next node.'
  ],
  quiz: [
    {
      q: 'When are `first` and `last` the same node?',
      choices: [
        { text: 'When there is exactly one value', why: 'It is at both ends.', right: true },
        { text: 'When the queue is empty', why: 'Then both are `null`, not a node.' },
        { text: 'When all values are equal', why: 'Equal values still sit in different nodes.' }
      ]
    },
    {
      q: 'What is the advantage over an array used as a ring?',
      choices: [
        { text: 'It never gets full', why: 'Nodes are made when they are needed.', right: true },
        { text: 'It needs less memory per value', why: 'Each node also stores an arrow.' },
        { text: 'You can read the middle quickly', why: 'You would have to walk there.' }
      ]
    },
    {
      q: 'After push $3$, push $8$, pop, push $5$: what are the nodes, front first?',
      choices: [
        { text: '$8, 5$', why: '$3$ was the first to come and to leave.', right: true },
        { text: '$3, 5$', why: 'That would be a stack.' },
        { text: '$5, 8$', why: 'New values go to the back.' }
      ]
    }
  ],
  cost: {
    time: '$O(1)$',
    timeExplain: 'Each call works only at one end.',
    space: '$O(n)$',
    spaceExplain: 'One node for each value.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/implement-queue-using-linkedlist',
    blog: null
  }
};
