// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deleteAll(head, key):',
  '  curr = head',
  '  while curr is not null:',
  '    if curr.val == key:',
  '      if curr.prev is null: head = curr.next',
  '      else: curr.prev.next = curr.next',
  '      if curr.next is not null: curr.next.prev = curr.prev',
  '    curr = curr.next',
  '  return head'
];

export default {
  slug: 'delete-all-occurrences-of-a-key-in-dll',
  topic: 'linked-list',
  title: 'Delete All Occurrences of a Key in DLL',
  summary: 'Remove every node with the value `key` from a doubly linked list and return the head.',
  defaultInput: { head: [4, 7, 4, 2, 4], key: 4 },
  extraInputs: [{ head: [5, 5], key: 5 }, { head: [3, 8], key: 1 }, { head: [], key: 2 }, { head: [9, 1, 1, 6], key: 1 }],
  makeInput() {
    const key = 1 + Math.floor(Math.random() * 9);
    return { head: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => (Math.random() < 0.4 ? key : 1 + Math.floor(Math.random() * 9))), key };
  },
  expected({ head, key }) {
    return head.filter((x) => x !== key);
  },
  cppTest: [
    '#include <vector>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = rand() % 7;',
    '    Node *head = nullptr, *tail = nullptr;',
    '    vector<int> want;',
    '    for (int i = 0; i < n; ++i) {',
    '      Node* q = new Node(rand() % 3);',
    '      if (q->val != 1) want.push_back(q->val);',
    '      q->prev = tail; if (tail) tail->next = q; else head = q; tail = q;',
    '    }',
    '    Node* before = nullptr;',
    '    Node* q = deleteAll(head, 1);',
    '    for (int v : want) { if (!q || q->val != v || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a doubly linked list, a node knows both neighbours. So it can take itself out.',
    uses: [
      { title: 'Cleaning a list', detail: 'All entries of a closed account are taken out in one walk.' },
      { title: 'Deleting while walking', detail: 'The rule for deleting one node, used again and again without losing the way.' }
    ]
  },
  story: {
    title: 'Leaving a row of people holding hands',
    text: 'In a row, everyone holds hands with both neighbours. When someone leaves, the left and the right neighbour take each other\'s hands. If the first one leaves, the second becomes the first. If the last one leaves, the one before has a free hand. You walk along the row once, and everyone with the wrong number leaves in this way.'
  },
  guessFirst: {
    question: 'You delete a node in the middle. How many arrows of its neighbours change?',
    choices: ['$1$', '$2$', '$4$'],
    correctIndex: 1,
    explanation: 'The `next` of the left neighbour and the `prev` of the right one.'
  },
  onlyOneNote: 'You could also build a new list without the key. That needs new nodes for all the others.',
  approaches: [
    {
      id: 'one-walk',
      name: 'One walk',
      wasteful: null,
      idea: 'Walk through the list. At each node with the key, let its two neighbours point to each other.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* prev;',
        '    Node(int v) : val(v), next(nullptr), prev(nullptr) {}',
        '};',
        '',
        'Node* deleteAll(Node* head, int key) {',
        '    Node* curr = head;',
        '    while (curr != nullptr) {',
        '        if (curr->val == key) {',
        '            if (curr->prev == nullptr) {',
        '                head = curr->next;',
        '            } else {',
        '                curr->prev->next = curr->next;',
        '            }',
        '            if (curr->next != nullptr) {',
        '                curr->next->prev = curr->prev;',
        '            }',
        '        }',
        '        curr = curr->next;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What happens at a node with the key?',
          answer: 'Its neighbours are joined, so it is out of the list.',
          choices: [
            { text: 'Its neighbours are joined', why: 'Then nothing leads to it any more.', right: true },
            { text: 'Its value is set to $0$', why: 'The node would still be there.' },
            { text: 'The list ends there', why: 'The nodes behind it must stay.' }
          ],
          code: ['join the neighbours of each node with the key'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at one node, then go to the next.',
          choices: [
            { text: 'One look at each node', why: 'The key can be anywhere, and more than once.', right: true },
            { text: 'A new search from the head after each deletion', why: 'The part already seen is clean.' },
            { text: 'Stop at the first hit', why: 'All of them must go.' }
          ],
          code: ['for each node curr:', '  if it holds the key: join its neighbours'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which two arrows are set?',
          answer: '`curr.prev.next` and `curr.next.prev`.',
          choices: [
            { text: 'The ones that led to `curr`', why: 'They now lead past it.', right: true },
            { text: 'The ones that start at `curr`', why: 'They lead away from it and do no harm.' },
            { text: 'All four', why: 'Two are enough.' }
          ],
          code: ['for each node curr:', '  if curr.val == key:', '    curr.prev.next = curr.next', '    curr.next.prev = curr.prev'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After a deletion, how do you go on?',
          answer: '`curr.next` still leads to the next node.',
          choices: [
            { text: 'Follow `curr.next` as always', why: 'The arrows of the deleted node were not touched.', right: true },
            { text: 'Start again at the head', why: 'It works, but it is slow.' },
            { text: 'Go back one node', why: 'That one was checked already.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], '      join the neighbours', plan[7], plan[8]],
          added: [0, 1, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The node has nothing before it. What then?',
          answer: 'It is the head, so the head moves on.',
          choices: [
            { text: '`head = curr.next`', why: 'The next node becomes the first.', right: true },
            { text: 'It cannot be deleted', why: 'The head may hold the key too.' },
            { text: '`curr.prev.next = curr.next`', why: '`curr.prev` is `null` here.' }
          ],
          code: [...plan.slice(0, 6), ...plan.slice(7)],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The node is the last one. What is different?',
          answer: 'There is no node behind it whose `prev` must change.',
          choices: [
            { text: 'Only the arrow of the left neighbour changes', why: 'So test `curr.next` for `null` first.', right: true },
            { text: 'The head changes', why: 'Only if it is the first one too.' },
            { text: 'It must stay', why: 'It can go like any other.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ head: list, key }) {
        const steps = [];
        const n = list.length;
        let live = list.map((_, i) => i);
        let asks = 0;
        const push = (curr, o) => {
          const shown = list.map((_, i) => i).filter((i) => live.includes(i) || i === curr);
          const edges = live.slice(1).flatMap((to, i) => [{ from: `n${live[i]}`, to: `n${to}`, ...(to - live[i] > 1 ? { tone: 'sage' } : {}) }, { from: `n${to}`, to: `n${live[i]}`, tone: 'faded' }]);
          const pointers = { ...(live.length ? { head: `n${live[0]}` } : {}), ...(curr === null ? {} : { curr: `n${curr}` }) };
          steps.push({ items: [], graph: { layout: 'list', nodes: shown.map((i) => ({ id: `n${i}`, val: list[i] })), edges, pointers, active: curr === null ? [] : [`n${curr}`] }, vars: { key }, ...o });
        };
        push(n ? 0 : null, { say: n ? `curr starts at the head, ${list[0]}.` : 'The list is empty.', pseudoLine: 1, cppLine: 10 });
        for (let i = 0; i < n; i++) {
          const hit = list[i] === key;
          const o = { say: `curr holds ${list[i]}.`, pseudoLine: [2, 3], cppLine: [11, 12] };
          if (asks < 1 || (asks < 4 && hit)) {
            asks++;
            const at = live.indexOf(i);
            const [l, r] = [at > 0 ? list[live[at - 1]] : null, i + 1 < n ? list[i + 1] : null];
            o.ask = hit
              ? ask(`curr holds the key ${key}. ${l === null ? 'It is the head.' : r === null ? 'It is the last node.' : 'It has nodes on both sides.'} What has to change?`, ['The arrow leading to it from the left', l === null ? 'Nothing stands to its left.' : 'It must lead past curr, together with the one from the right.', l !== null && r === null], ['The head, which moves on', l === null ? 'The next node becomes the first.' : 'The head stays where it is.', l === null], ['The arrows leading to it from both sides', l === null || r === null ? 'It has a node on one side at most.' : 'The two neighbours are joined.', l !== null && r !== null])
              : ask(`curr holds ${list[i]}, and the key is ${key}. What now?`, ['Go on to the next node', 'This node stays.', true], ['Take the node out', 'Its value is not the key.'], ['Stop', 'The key may still come.']);
          }
          push(i, o);
          if (hit) {
            const at = live.indexOf(i);
            const left = at > 0 ? live[at - 1] : null;
            const right = at + 1 < live.length ? live[at + 1] : null;
            live = live.filter((x) => x !== i);
            const first = left === null;
            push(i, { say: `${first ? `head goes to ${right === null ? 'null' : list[right]}` : `${list[left]} now leads to ${right === null ? 'null' : list[right]}`}${right === null ? '' : `, and ${list[right]} leads back to ${first ? 'nothing' : list[left]}`}.`, pseudoLine: [first ? 4 : 5, ...(right === null ? [] : [6])], cppLine: [...(first ? [13, 14] : [15, 16]), ...(right === null ? [] : [18, 19])] });
          }
          push(i + 1 < n ? i + 1 : null, { say: i + 1 < n ? 'Go to the next node.' : 'There is no next node.', pseudoLine: 7, cppLine: 22 });
        }
        if (!n) push(null, { say: 'curr is null at once.', pseudoLine: 2, cppLine: 11, ask: ask('How many nodes are deleted?', ['0', 'There are none.', true], ['1', 'The list is empty.'], ['It depends on the key', 'Whatever the key is, there is no node.']) });
        const result = live.map((i) => list[i]);
        push(null, { say: result.length ? `The list is now ${result.join(', ')}.` : 'The list is empty now.', pseudoLine: 8, cppLine: 24, result });
        return steps;
      }
    }
  ],
  slips: [
    'Changing only `next` and forgetting `prev`.',
    'Not moving the head when the first node is deleted.',
    'Freeing the node before reading its `next`. Then the way on is lost.'
  ],
  quiz: [
    {
      q: 'All nodes hold the key. What is returned?',
      choices: [
        { text: '`null`', why: 'The head moves on until nothing is left.', right: true },
        { text: 'The last node', why: 'It holds the key too.' },
        { text: 'The old head', why: 'It is deleted first.' }
      ]
    },
    {
      q: 'Why is this harder in a singly linked list?',
      choices: [
        { text: 'You must carry the node before with you', why: 'A node there does not know who leads to it.', right: true },
        { text: 'You cannot walk through it', why: 'Forwards you can.' },
        { text: 'Two nodes cannot hold the same value', why: 'They can.' }
      ]
    },
    {
      q: 'Two nodes with the key stand side by side. Is that a problem?',
      choices: [
        { text: 'It is not', why: 'After the first deletion, the second one has a new left neighbour, and the rule works again.', right: true },
        { text: 'The second one is skipped', why: '`curr.next` leads right to it.' },
        { text: 'The list breaks there', why: 'Both deletions join neighbours correctly.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk, with a fixed number of steps at each node.',
    space: '$O(1)$',
    spaceExplain: 'One finger.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/delete-all-occurrences-of-a-key-in-dll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/delete-all-occurrences-of-a-key-in-a-doubly-linked-list'
  }
};
