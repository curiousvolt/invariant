// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure removeFromBack(head, n):',
  '  count = number of nodes in list',
  '  if n == count:',
  '    return head.next',
  '  prev = head',
  '  for i from 1 to count - n - 1:',
  '    prev = prev.next',
  '  prev.next = prev.next.next',
  '  return head'
];

const fast = [
  'procedure removeFromBack(head, n):',
  '  start = helper node before head',
  '  front = start, back = start',
  '  for i from 1 to n:',
  '    front = front.next',
  '  while front.next is not null:',
  '    front = front.next',
  '    back = back.next',
  '  back.next = back.next.next',
  '  return start.next'
];

export default {
  slug: 'remove-nth-node-from-the-back-of-the-ll',
  topic: 'linked-list',
  title: 'Remove Nth Node from the Back of the LL',
  summary: 'Remove node number $n$ of a linked list, counted from the end: $n = 1$ is the last node. The list has at least $n$ nodes. Return the head.',
  defaultInput: { head: [6, 2, 9, 4, 7], n: 2 },
  extraInputs: [{ head: [5], n: 1 }, { head: [1, 2], n: 2 }, { head: [3, 8, 1], n: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const len = 3 + Math.floor(Math.random() * 3);
    return { head: pool.slice(0, len), n: 1 + Math.floor(Math.random() * len) };
  },
  expected({ head, n }) {
    return head.filter((_, i) => i !== head.length - n);
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int len = 1; len < 10; ++len) for (int n = 1; n <= len; ++n) {',
    '    ListNode* head = nullptr;',
    '    for (int i = len; i >= 1; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    vector<int> got, want;',
    '    for (int i = 1; i <= len; ++i) if (i != len - n + 1) want.push_back(i);',
    '    for (ListNode* q = removeFromBack(head, n); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can walk only forwards, but count from the end. Two fingers at a fixed distance solve that.',
    uses: [
      { title: 'The last but two', detail: 'In a stream you never know when it ends. A second finger that follows at a distance is always in the right place.' },
      { title: 'Fixed distance', detail: 'The same idea finds the middle, or the last few entries of a log.' }
    ]
  },
  story: {
    title: 'A rope between two hikers',
    text: 'Two hikers walk along a path. A rope of length $n$ is stretched between them. When the first one reaches the last stone, the second one stands exactly $n$ stones behind. The path may be as long as it likes. So let one finger go ahead by $n$ nodes and then move both. When the front finger stands on the last node, the back finger stands right before the node that has to go.'
  },
  guessFirst: {
    question: 'The list has $7$ nodes and $n = 3$. Which node is removed, counted from the front?',
    choices: ['Number $3$', 'Number $4$', 'Number $5$'],
    correctIndex: 2,
    explanation: 'From the end: $7$ is number one, $6$ number two, $5$ number three.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-first',
      name: 'Count first, then walk',
      wasteful: null,
      idea: 'Count the nodes. Then you know the place from the front, and you can delete as usual.',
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
        'ListNode* removeFromBack(ListNode* head, int n) {',
        '    int count = 0;',
        '    ListNode* p = head;',
        '    while (p != nullptr) {',
        '        count++;',
        '        p = p->next;',
        '    }',
        '    if (n == count) {',
        '        return head->next;',
        '    }',
        '    ListNode* prev = head;',
        '    for (int i = 1; i <= count - n - 1; i++) {',
        '        prev = prev->next;',
        '    }',
        '    prev->next = prev->next->next;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you need to turn "from the end" into "from the front"?',
          answer: 'The number of nodes.',
          choices: [
            { text: 'The length of the list', why: 'Node $n$ from the end is node $count - n + 1$ from the front.', right: true },
            { text: 'The value of the last node', why: 'Values say nothing about places.' },
            { text: 'Nothing', why: 'You cannot walk back from the end.' }
          ],
          code: ['count the nodes, then delete node count - n + 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Two walks: one to count, one to the right place.',
          choices: [
            { text: 'One walk to count, one to the node before', why: 'The second can start only when the count is known.', right: true },
            { text: 'One walk from the end', why: 'Arrows lead only forwards.' },
            { text: '$n$ walks', why: 'Two are enough.' }
          ],
          code: ['walk 1: count the nodes', 'walk 2: go to the node before', 'jump over the next node'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'On which node must the second walk stop?',
          answer: 'On node $count - n$, right before the one that goes.',
          choices: [
            { text: 'On node $count - n$', why: 'From node $1$ that is $count - n - 1$ steps.', right: true },
            { text: 'On node $count - n + 1$', why: 'That is the node that goes. Its arrow is not the one to change.' },
            { text: 'On node $n$', why: 'That would count from the front.' }
          ],
          code: ['count = number of nodes', 'prev = head, then count - n - 1 steps', 'prev.next = prev.next.next'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you carry from the first walk to the second?',
          answer: 'Only the count.',
          choices: [
            { text: 'The count', why: 'All else is found again in the second walk.', right: true },
            { text: 'All nodes', why: 'Then one could jump, but it takes much memory.' },
            { text: 'The last node', why: 'It does not know the ones before it.' }
          ],
          code: [slow[0], slow[1], ...slow.slice(4)],
          added: [1, 2, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the head the node that goes?',
          answer: 'When $n$ equals the count.',
          choices: [
            { text: 'When $n = count$', why: 'Then no node stands before it.', right: true },
            { text: 'When $n = 1$', why: 'That is the last node.' },
            { text: 'Never', why: 'The first node is node $count$ from the end.' }
          ],
          code: slow,
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node and $n = 1$. What is returned?',
          answer: '`null`. The only node is the head.',
          choices: [
            { text: '`null`', why: '$n = count$, and `head.next` is `null`.', right: true },
            { text: 'The node', why: 'It is removed.' },
            { text: 'An error', why: 'This case is caught before the walk.' }
          ],
          code: slow,
          added: [2, 3]
        }
      ],
      generateSteps({ head, n }) {
        const steps = [];
        const c = head.length;
        const g = c - n;
        const out = head.filter((_, i) => i !== g);
        const push = (state, pointers, v, o) => {
          const nodes = head.map((val, i) => ({ id: `n${i}`, val })).filter((_, i) => state < 2 || i !== g);
          const edges = head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })).filter((e) => state === 0 || (e.to !== `n${g}` && (state === 1 || e.from !== `n${g}`)));
          if (state > 0 && g > 0 && g < c - 1) edges.push({ from: `n${g - 1}`, to: `n${g + 1}`, tone: 'sage' });
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: { n, ...v }, ...o });
        };
        head.forEach((x, i) => push(0, { p: `n${i}` }, { count: i + 1 }, { say: `First walk: ${x} is node ${i + 1}.`, pseudoLine: 1, cppLine: [11, 12, 13] }));
        push(0, {}, { count: c }, { say: `There are ${c} ${c === 1 ? 'node' : 'nodes'}.`, pseudoLine: 2, cppLine: 15,
          ask: ask(`${c} ${c === 1 ? 'node' : 'nodes'}, and number ${n} from the end shall go. Which number is that from the front?`, [`${g + 1}`, `${c} - ${n} + 1.`, true], [`${g + 2}`, 'The last node is number 1 from the end, not number 0.'], [`${g || c + 2}`, g ? 'That is the node before it.' : 'The list is not that long.']) });
        if (!g) {
          push(2, {}, { count: c }, { say: out.length ? `The head goes. The list is now ${out.join(', ')}.` : 'The only node goes. The list is empty.', pseudoLine: 3, cppLine: 16, result: out });
          return steps;
        }
        push(0, { prev: 'n0' }, { count: c }, { say: `Second walk: prev starts on node 1 and goes to node ${g}.`, pseudoLine: 4, cppLine: 18 });
        for (let i = 1; i < g; i++) push(0, { prev: `n${i}` }, { count: c }, { say: `Step on to node ${i + 1}, the ${head[i]}.`, pseudoLine: [5, 6], cppLine: [19, 20] });
        push(1, { prev: `n${g - 1}` }, { count: c }, { say: `The arrow of ${head[g - 1]} ${g < c - 1 ? `jumps over ${head[g]} to ${head[g + 1]}` : 'becomes null'}.`, pseudoLine: 7, cppLine: 22 });
        push(2, {}, { count: c }, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 8, cppLine: 23, result: out });
        return steps;
      }
    },
    {
      id: 'two-fingers',
      name: 'Two fingers at a distance',
      wasteful: 'The list is walked nearly twice, only to learn its length.',
      idea: 'Let one finger go $n$ nodes ahead. Then move both. When the front one stands on the last node, the back one stands right before the node that goes.',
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
        'ListNode* removeFromBack(ListNode* head, int n) {',
        '    ListNode start(0);',
        '    start.next = head;',
        '    ListNode* front = &start;',
        '    ListNode* back = &start;',
        '    for (int i = 1; i <= n; i++) {',
        '        front = front->next;',
        '    }',
        '    while (front->next != nullptr) {',
        '        front = front->next;',
        '        back = back->next;',
        '    }',
        '    back->next = back->next->next;',
        '    return start.next;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does a fixed distance between two fingers give you?',
          answer: 'When the front one is at the end, the back one is at the wanted place.',
          choices: [
            { text: 'The back finger marks a place counted from the end', why: 'The distance never changes.', right: true },
            { text: 'The length of the list', why: 'It is never known here, and it need not be.' },
            { text: 'A way back', why: 'Both fingers only go forwards.' }
          ],
          code: ['two fingers, n nodes apart, walk to the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'First the front finger goes $n$ steps alone, then both go together.',
          choices: [
            { text: '$n$ steps alone, then steps for both', why: 'The first part makes the distance, the second keeps it.', right: true },
            { text: 'Both together from the start', why: 'Then there would be no distance.' },
            { text: 'The back finger first', why: 'The one in front has to find the end.' }
          ],
          code: ['front goes n steps ahead', 'both step on until front is on the last node', 'jump over the node behind back'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens in one round of the second loop?',
          answer: 'Both fingers step on by one.',
          choices: [
            { text: '`front` and `back` each take one step', why: 'The distance stays $n$.', right: true },
            { text: 'Only `front` steps on', why: 'Then the distance would grow.' },
            { text: '`front` takes two steps', why: 'That finds the middle, not the $n$-th from the end.' }
          ],
          code: ['front goes n steps ahead', 'while front is not on the last node:', '  front = front.next', '  back = back.next', 'back.next = back.next.next'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does a helper node stand before the head?',
          answer: 'So that the head has a node before it as well.',
          choices: [
            { text: 'Then the head can be removed like any other node', why: '`back` can stand on the helper.', right: true },
            { text: 'It makes the distance larger', why: 'The distance is $n$ in any case.' },
            { text: 'It is returned', why: 'The node behind it is returned.' }
          ],
          code: [fast[0], fast[1], fast[2], '  front goes n steps ahead', ...fast.slice(5)],
          added: [1, 2, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do the fingers stop?',
          answer: 'When `front` stands on the last node.',
          choices: [
            { text: 'When `front.next` is `null`', why: 'Then `back` stands right before the node that goes.', right: true },
            { text: 'When `front` is `null`', why: 'Then `back` would stand on the node that goes, one too far.' },
            { text: 'When `back.next` is `null`', why: '`back` never gets to the end.' }
          ],
          code: fast,
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$n$ equals the length. Where does `back` stand at the end?',
          answer: 'Still on the helper node.',
          choices: [
            { text: 'On the helper node', why: '`front` is on the last node after its $n$ steps, so the second loop does not run.', right: true },
            { text: 'On the head', why: 'Then the second node would be removed.' },
            { text: 'On the last node', why: 'That is where `front` stands.' }
          ],
          code: fast,
          added: [1, 9]
        }
      ],
      generateSteps({ head, n }) {
        const steps = [];
        const c = head.length;
        const vals = ['·', ...head];
        const g = c - n + 1;
        const name = (i) => (i ? `${vals[i]}` : 'the helper');
        const push = (state, front, back, o) => {
          const nodes = vals.map((val, i) => ({ id: `n${i}`, val, ...(i ? {} : { tag: 'helper' }) })).filter((_, i) => state < 2 || i !== g);
          const edges = vals.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })).filter((e) => state === 0 || (e.to !== `n${g}` && (state === 1 || e.from !== `n${g}`)));
          if (state > 0 && g < c) edges.push({ from: `n${g - 1}`, to: `n${g + 1}`, tone: 'sage' });
          const pointers = { ...(back >= 0 ? { back: `n${back}` } : {}), ...(front >= 0 ? { front: `n${front}` } : {}) };
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: Object.values(pointers) }, vars: { n }, ...o });
        };
        push(0, 0, 0, { say: 'Put a helper node in front. Both fingers start there.', pseudoLine: [1, 2], cppLine: [9, 10, 11, 12] });
        for (let i = 1; i <= n; i++) push(0, i, 0, { say: `front goes ahead: step ${i} of ${n}.`, pseudoLine: [3, 4], cppLine: [13, 14] });
        let [front, back, asks] = [n, 0, 0];
        for (;;) {
          const end = front === c;
          const o = { say: end ? `front stands on ${vals[front]}, the last node.` : `front stands on ${vals[front]}. There are more nodes.`, pseudoLine: 5, cppLine: 16 };
          if (asks < 2 && (end || asks === 0)) {
            asks++;
            o.ask = ask(`front stands on ${vals[front]}, back on ${name(back)}. What now?`,
              ['Both step on', end ? 'front is at the end already.' : 'front is not on the last node yet.', !end],
              [`Remove the node behind back`, end ? `That is ${vals[g]}, number ${n} from the end.` : 'Only at the end of the walk is it the right one.', end],
              ['Only front steps on', 'The distance must not change.']);
          }
          push(0, front, back, o);
          if (end) break;
          front++;
          back++;
          push(0, front, back, { say: 'Both step on.', pseudoLine: [6, 7], cppLine: [17, 18] });
        }
        push(1, front, back, { say: `The arrow of ${name(back)} ${g < c ? `jumps over ${vals[g]} to ${vals[g + 1]}` : 'becomes null'}.`, pseudoLine: 8, cppLine: 20 });
        const out = head.filter((_, i) => i !== g - 1);
        push(2, -1, -1, { say: out.length ? `The list begins behind the helper: ${out.join(', ')}.` : 'Behind the helper there is nothing. The list is empty.', pseudoLine: 9, cppLine: 21, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Making the distance one too small or one too large.',
    'Forgetting that the head itself may be the node that goes.',
    'Returning `head` although the head was removed.'
  ],
  quiz: [
    {
      q: 'The list has $6$ nodes and $n = 4$. How many steps do both fingers take together?',
      choices: [
        { text: '$2$', why: '`front` stands on node $4$ after its start and needs two more to reach node $6$.', right: true },
        { text: '$4$', why: 'These are the steps `front` takes alone.' },
        { text: '$6$', why: 'That is the length.' }
      ]
    },
    {
      q: 'Why is one walk an advantage, although both ways take about $n$ steps?',
      choices: [
        { text: 'It also works when the list can be read only once', why: 'For example, when nodes arrive one by one.', right: true },
        { text: 'It uses less memory', why: 'Both use only a few variables.' },
        { text: 'It is always twice as fast', why: 'Two fingers also take two steps per round.' }
      ]
    },
    {
      q: 'What stands behind `back` when `front` is on the last node?',
      choices: [
        { text: 'The node that goes', why: 'It is number $n$ from the end.', right: true },
        { text: 'The node after it', why: 'Then `back` would be one too far.' },
        { text: 'The head', why: 'Only when $n$ equals the length.' }
      ]
    }
  ],
  cost: {
    time: '$O(L)$',
    timeExplain: 'One walk through the $L$ nodes of the list.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers and a helper node.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/remove-nth-node-from-the-back-of-the-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/remove-the-nth-node-from-the-end-of-a-linked-list'
  }
};
