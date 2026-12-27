// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure insertBefore(head, x, v):',
  '  if head is null:',
  '    return null',
  '  node = new node with v',
  '  if head.val == x:',
  '    node.next = head',
  '    return node',
  '  prev = head',
  '  while prev.next is not null and prev.next.val != x:',
  '    prev = prev.next',
  '  if prev.next is not null:',
  '    node.next = prev.next',
  '    prev.next = node',
  '  return head'
];

export default {
  slug: 'insertion-before-the-value-x-in-ll',
  topic: 'linked-list',
  title: 'Insertion Before the Value X in Linked List',
  summary: 'Put a new node with the value $v$ right before the first node that holds $x$. If no node holds $x$, the list stays as it is. Return the head.',
  defaultInput: { head: [4, 7, 1, 9], x: 1, v: 5 },
  extraInputs: [{ head: [], x: 3, v: 1 }, { head: [5, 2], x: 5, v: 8 }, { head: [6, 8], x: 3, v: 4 }],
  makeInput() {
    const pool = Array.from({ length: 14 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const head = pool.slice(0, 3 + Math.floor(Math.random() * 2));
    return { head, x: Math.random() < 0.8 ? head[Math.floor(Math.random() * head.length)] : pool[13], v: pool[12] };
  },
  expected({ head, x, v }) {
    const at = head.indexOf(x);
    return at < 0 ? [...head] : [...head.slice(0, at), v, ...head.slice(at)];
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
    '    for (size_t i = 0; i < a.size(); ++i) if (a[i] == x) { a.insert(a.begin() + i, 77); break; }',
    '    for (ListNode* q = insertBefore(head, x, 77); q; q = q->next) got.push_back(q->val);',
    '    if (got != a) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Putting something behind a node is easy. Before a node means behind the one that comes earlier.',
    uses: [
      { title: 'Keeping a list sorted', detail: 'A new number goes right before the first larger one.' },
      { title: 'Looking ahead', detail: 'The same look at the next node also deletes by value.' }
    ]
  },
  story: {
    title: 'Before means behind the one before',
    text: 'Someone wants to stand in line right before Ann. Then the person who stands before Ann must make room: they get a new neighbour. So walk along the line and ask at each person: is Ann the next one? If she is, you are in the right place. If Ann is the first in line, there is nobody before her, and the new person becomes the first.'
  },
  guessFirst: {
    question: 'The list is $4, 7, 1$ and $5$ shall go before $1$. On which node do you have to stand?',
    choices: ['$1$', '$7$', '$4$'],
    correctIndex: 1,
    explanation: '$7$ comes right before $1$. Its arrow must lead to $5$.'
  },
  onlyOneNote: 'There is a trick without looking ahead: put the new node behind $x$ and swap the two values. It moves values between nodes, which is not always allowed.',
  approaches: [
    {
      id: 'look-ahead',
      name: 'Look one node ahead',
      wasteful: null,
      idea: 'Test the head first. Then walk until the next node holds $x$, and put the new node between.',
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
        'ListNode* insertBefore(ListNode* head, int x, int v) {',
        '    if (head == nullptr) {',
        '        return nullptr;',
        '    }',
        '    ListNode* node = new ListNode(v);',
        '    if (head->val == x) {',
        '        node->next = head;',
        '        return node;',
        '    }',
        '    ListNode* prev = head;',
        '    while (prev->next != nullptr && prev->next->val != x) {',
        '        prev = prev->next;',
        '    }',
        '    if (prev->next != nullptr) {',
        '        node->next = prev->next;',
        '        prev->next = node;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does "before $x$" mean for the arrows?',
          answer: 'The node that led to $x$ leads to the new node, and the new node leads to $x$.',
          choices: [
            { text: 'The new node goes between $x$ and the node before it', why: 'Two arrows change.', right: true },
            { text: 'The arrow of $x$ leads to the new node', why: 'Then it would stand behind $x$.' },
            { text: 'The new node takes the place of $x$', why: '$x$ stays in the list.' }
          ],
          code: ['put the new node between x and the node before x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Step on until the next node holds $x$.',
          choices: [
            { text: 'Look at the next node, step on if it is not $x$', why: 'You stop on the node before $x$.', right: true },
            { text: 'Step on until you stand on $x$', why: 'Then you cannot reach the arrow that leads to it.' },
            { text: 'Put a copy before each node', why: 'Only one node is added.' }
          ],
          code: ['prev = head', 'while the next node is not x: step on', 'put the new node behind prev'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`prev` stands before $x$. What are the two moves?',
          answer: 'The new node to $x$, then `prev` to the new node.',
          choices: [
            { text: '`node.next = prev.next`, then `prev.next = node`', why: '$x$ and the rest are held at all times.', right: true },
            { text: '`prev.next = node`, then `node.next = prev.next`', why: 'Then the node points to itself.' },
            { text: '`node.next = prev`, then `prev.next = node`', why: 'Then the two point to each other, and the rest is lost.' }
          ],
          code: ['prev = head', 'while prev.next does not hold x:', '  prev = prev.next', 'node.next = prev.next', 'prev.next = node'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The head, the new node and `prev`.',
          choices: [
            { text: '`head`, `node` and `prev`', why: '$x$ itself is reached through `prev.next`.', right: true },
            { text: 'The number of nodes before $x$', why: 'You act as soon as you are there.' },
            { text: 'The node with $x$ only', why: 'The node before it is the one to change.' }
          ],
          code: [plan[0], plan[3], plan[7], '  while prev.next does not hold x:', plan[9], '  put node between prev and prev.next', plan[13]],
          added: [0, 1, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The walk ended because `prev.next` is `null`. What then?',
          answer: '$x$ is not there. Nothing is put in.',
          choices: [
            { text: 'Leave the list as it is', why: 'There is no place "before $x$".', right: true },
            { text: 'Put the node at the end', why: 'Nobody asked for that.' },
            { text: 'Put the node at the head', why: 'It would stand before a different value.' }
          ],
          code: [plan[0], ...plan.slice(3, 4), ...plan.slice(7)],
          added: [3, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The head holds $x$. What is returned?',
          answer: 'The new node.',
          choices: [
            { text: 'The new node', why: 'It stands before the old head and is the new one.', right: true },
            { text: 'The old head', why: 'From there you cannot reach the new node.' },
            { text: '`null`', why: 'The list is not empty.' }
          ],
          code: plan,
          added: [1, 2, 4, 5, 6]
        }
      ],
      generateSteps({ head, x, v }) {
        const steps = [];
        const n = head.length;
        const id = (i) => `n${i}`;
        const at = head.indexOf(x);
        const out = at < 0 ? [...head] : [...head.slice(0, at), v, ...head.slice(at)];
        let asks = 0;
        const push = (state, pointers, o) => {
          const nodes = head.map((val, i) => ({ id: id(i), val }));
          const edges = head.slice(1).map((_, i) => ({ from: id(i), to: id(i + 1) })).filter((e) => state < 2 || e.to !== id(at));
          if (state) nodes.splice(at, 0, { id: 'new', val: v, tag: 'new' });
          if (state) edges.push({ from: 'new', to: id(at), tone: 'sage' });
          if (state > 1 && at > 0) edges.push({ from: id(at - 1), to: 'new', tone: 'sage' });
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: { x, v }, ...o });
        };
        if (!n) {
          push(0, {}, { say: 'The list is empty.', pseudoLine: 1, cppLine: 9, ask: ask(`Where is the place before ${x}?`, ['There is none', `${x} is not in the list.`, true], ['At the head', 'An empty list has no head.'], ['At the end', 'The place is given by a value that is missing.']) });
          push(0, {}, { say: 'It stays empty.', pseudoLine: 2, cppLine: 10, result: [] });
          return steps;
        }
        const first = { say: `Test the head first. It holds ${head[0]}.`, pseudoLine: 4, cppLine: 13 };
        if (at === 0) first.ask = ask(`The head holds ${x}. Where does the new node go?`, ['In front of the whole list', 'It becomes the new head.', true], [`Right behind ${x}`, `It shall stand before ${x}.`], ['Nowhere', `${x} was found.`]);
        push(0, { head: id(0) }, first);
        if (at === 0) {
          push(2, { head: 'new' }, { say: `${v} points to ${x} and is the new head. The list is now ${out.join(', ')}.`, pseudoLine: [5, 6], cppLine: [14, 15], result: out });
          return steps;
        }
        push(0, { prev: id(0) }, { say: 'prev starts at the head.', pseudoLine: 7, cppLine: 17 });
        for (let i = 0; ; i++) {
          const end = i + 1 === n;
          const hit = !end && head[i + 1] === x;
          const o = { say: end ? `prev stands on ${head[i]}. There is no next node.` : `prev stands on ${head[i]}. The next node holds ${head[i + 1]}.`, pseudoLine: 8, cppLine: 18 };
          if (asks < 3) {
            asks++;
            o.ask = ask(end ? `prev stands on the last node, and ${x} was not found. What now?` : `The next node holds ${head[i + 1]}, and you look for ${x}. What now?`,
              ['Step on', end ? 'There is nothing to step onto.' : hit ? 'Then prev would be one too far.' : `${head[i + 1]} is not ${x}.`, !end && !hit],
              [`Put ${v} behind ${head[i]}`, hit ? `There it stands right before ${x}.` : `Then it would not stand before ${x}.`, hit],
              ['Stop, nothing is put in', end ? `${x} is not in the list.` : hit ? 'The place was just found.' : 'There are more nodes to look at.', end]);
          }
          push(0, { prev: id(i) }, o);
          if (end) {
            push(0, {}, { say: `${x} is not in the list. It stays as it is.`, pseudoLine: [10, 13], cppLine: [21, 25], result: out });
            return steps;
          }
          if (hit) break;
          push(0, { prev: id(i + 1) }, { say: `Step on to ${head[i + 1]}.`, pseudoLine: 9, cppLine: 19 });
        }
        push(1, { prev: id(at - 1), node: 'new' }, { say: `${v} points to ${x}.`, pseudoLine: [10, 11], cppLine: [21, 22] });
        push(2, { prev: id(at - 1), node: 'new' }, { say: `${head[at - 1]} points to ${v}.`, pseudoLine: 12, cppLine: 23 });
        push(2, {}, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 13, cppLine: 25, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Stopping on $x$ itself and putting the new node behind it.',
    'Not handling $x$ in the head.',
    'Hanging the node on the end when $x$ is missing.'
  ],
  quiz: [
    {
      q: 'The list is $2, 6, 6, 9$ and $x = 6$. Where does the new node go?',
      choices: [
        { text: 'Between $2$ and the first $6$', why: 'The walk stops at the first one.', right: true },
        { text: 'Between the two $6$', why: 'That would be before the second one.' },
        { text: 'Before each $6$', why: 'Only one node is added.' }
      ]
    },
    {
      q: 'You want to keep a rising list sorted. What must the loop test?',
      choices: [
        { text: 'Whether the next value is smaller than the new one', why: 'You step on as long as it is and stop before the first larger one.', right: true },
        { text: 'Whether the next value equals the new one', why: 'It may not be in the list yet.' },
        { text: 'Whether the next value is the largest', why: 'You need the first larger one.' }
      ]
    },
    {
      q: 'How many arrows change when the node is put in between two nodes?',
      choices: [
        { text: 'Two', why: 'The one of `prev` and the one of the new node.', right: true },
        { text: 'One', why: 'The new node needs an arrow of its own too.' },
        { text: 'All behind the place', why: 'Those nodes keep their neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'At worst every node is looked at once.',
    space: '$O(1)$',
    spaceExplain: 'One new node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/insertion-before-the-value-x-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/insert-node-before-value-x-in-linked-list'
  }
};
