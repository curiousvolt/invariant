// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure rotate(head, k):',
  '  tail = head, n = 1',
  '  while tail.next is not null:',
  '    tail = tail.next, n = n + 1',
  '  k = k mod n',
  '  if k == 0: return head',
  '  tail.next = head',
  '  curr = head',
  '  for i from 1 to n - k - 1:',
  '    curr = curr.next',
  '  head = curr.next',
  '  curr.next = null',
  '  return head'
];

export default {
  slug: 'rotate-a-ll',
  topic: 'linked-list',
  title: 'Rotate a LL',
  summary: 'Move the last node of a linked list to the front, and do this $k$ times. Return the new head. The list has at least one node.',
  defaultInput: { head: [1, 2, 3, 4, 5], k: 2 },
  extraInputs: [{ head: [7], k: 3 }, { head: [4, 9], k: 5 }, { head: [6, 2, 8], k: 3 }, { head: [1, 2, 3], k: 0 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 3 + Math.floor(Math.random() * 3)), k: 1 + Math.floor(Math.random() * 8) };
  },
  expected({ head, k }) {
    const list = [...head];
    for (let i = 0; i < k; i++) list.unshift(list.pop());
    return list;
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  for (int n = 1; n < 9; ++n) for (int k = 0; k < 25; ++k) {',
    '    ListNode* head = nullptr;',
    '    for (int i = n - 1; i >= 0; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    head = rotate(head, k);',
    '    for (int i = 0; i < n; ++i) { if (!head || head->val != (i + 100 * n - k) % n) return 1; head = head->next; }',
    '    if (head) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Moving nodes one by one is slow. Close the list to a ring, and you only have to choose where to open it.',
    uses: [
      { title: 'Turning in a circle', detail: 'Whose turn is it after $k$ rounds in a game? The order stays, only the start moves.' },
      { title: 'The use of `mod`', detail: 'After $n$ turns all is as before, so only the remainder counts.' }
    ]
  },
  story: {
    title: 'A string of beads',
    text: 'Tie both ends of a string of beads together. Now it is a ring, and it has no start. Cut it somewhere, and you have a string again, with the same order but another first bead. That is a rotation. So the whole task is: tie, count to the right place, cut.'
  },
  guessFirst: {
    question: 'The list has $5$ nodes and $k = 12$. What is the same as $12$ turns?',
    choices: ['$2$ turns', '$7$ turns, and no fewer', '$12$ turns, no shortcut'],
    correctIndex: 0,
    explanation: 'After $5$ and after $10$ turns, the list is as before. Two are left.'
  },
  onlyOneNote: 'Moving the last node to the front $k$ times also works. It walks through the list $k$ times.',
  approaches: [
    {
      id: 'ring',
      name: 'Close the ring, cut elsewhere',
      wasteful: null,
      idea: 'Find the last node and the length. Let the last node lead to the head. Then cut after node $n - k$.',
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
        'ListNode* rotate(ListNode* head, int k) {',
        '    ListNode* tail = head;',
        '    int n = 1;',
        '    while (tail->next != nullptr) {',
        '        tail = tail->next;',
        '        n++;',
        '    }',
        '    k = k % n;',
        '    if (k == 0) {',
        '        return head;',
        '    }',
        '    tail->next = head;',
        '    ListNode* curr = head;',
        '    for (int i = 1; i < n - k; i++) {',
        '        curr = curr->next;',
        '    }',
        '    head = curr->next;',
        '    curr->next = nullptr;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What changes in a rotation?',
          answer: 'Only where the list begins. The round order stays.',
          choices: [
            { text: 'Only the start', why: 'The last $k$ nodes come to the front as one piece.', right: true },
            { text: 'The order of all nodes', why: 'Each node keeps its follower, apart from two places.' },
            { text: 'The values', why: 'They stay in their nodes.' }
          ],
          code: ['the last k nodes come to the front as one piece'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One walk to the end, one to the cut.',
          choices: [
            { text: 'Two walks', why: 'One finds the end and the length, one the place to cut.', right: true },
            { text: '$k$ walks', why: 'That is the slow way, one node at a time.' },
            { text: 'One walk for each node', why: 'Two in all are enough.' }
          ],
          code: ['walk to the last node, count the nodes', 'walk to the node before the cut'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'After which node do you cut, for $n = 5$ and $k = 2$?',
          answer: 'After node $3$. The last two come to the front.',
          choices: [
            { text: 'After node $3$', why: '$n - k = 3$ nodes stay behind.', right: true },
            { text: 'After node $2$', why: 'Then three nodes would come to the front.' },
            { text: 'After node $5$', why: 'There is the old end.' }
          ],
          code: ['tail = last node, n = length', 'tail.next = head', 'curr = node number n - k', 'cut behind curr'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Before cutting, what must be saved?',
          answer: 'The node behind the cut. It is the new head.',
          choices: [
            { text: '`curr.next`, as the new head', why: 'After the cut no arrow leads there from `curr`.', right: true },
            { text: '`curr`, as the new head', why: '`curr` becomes the last node.' },
            { text: '`tail`, as the new head', why: 'That is only right for $k = 1$.' }
          ],
          code: [plan[0], '  tail = last node, n = length', plan[6], plan[7], ...plan.slice(8)],
          added: [0, 3, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is `k mod n` needed?',
          answer: '`k` may be larger than the list, and full rounds change nothing.',
          choices: [
            { text: 'Full rounds change nothing', why: 'Only the remainder moves the start.', right: true },
            { text: 'It makes `k` even', why: 'It gives the remainder, whatever that is.' },
            { text: 'It avoids `k = 0`', why: 'It can even produce $0$.' }
          ],
          code: [...plan.slice(0, 5), ...plan.slice(6)],
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The remainder is $0$. What then?',
          answer: 'Return the list as it is.',
          choices: [
            { text: 'Nothing changes', why: 'Return the head before the ring is closed.', right: true },
            { text: 'Turn the list around', why: 'That is another task.' },
            { text: 'Cut after the head', why: 'Then the start would move.' }
          ],
          code: plan,
          added: [5]
        }
      ],
      generateSteps({ head, k }) {
        const steps = [];
        const n = head.length;
        const vars = { k };
        const push = (state, fingers, o) => {
          const cut = n - (k % n);
          const order = state === 3 ? [...head.keys()].slice(cut).concat([...head.keys()].slice(0, cut)) : [...head.keys()];
          const edges = order.slice(1).map((to, i) => ({ from: `n${order[i]}`, to: `n${to}`, ...(state === 3 && order[i] === n - 1 ? { tone: 'sage' } : {}) }));
          if (state === 2 && n > 1) edges.push({ from: `n${n - 1}`, to: 'n0', tone: 'sage' });
          const pointers = Object.fromEntries(Object.entries(fingers).map(([name, i]) => [name, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes: order.map((i) => ({ id: `n${i}`, val: head[i] })), edges, pointers, active: Object.values(pointers) }, vars: { ...vars }, ...o });
        };
        vars.n = 1;
        push(1, { tail: 0 }, { say: 'tail starts at the head. One node is counted.', pseudoLine: 1, cppLine: [9, 10] });
        for (let t = 1; t < n; t++) {
          vars.n = t + 1;
          push(1, { tail: t }, { say: `tail goes to ${head[t]}. ${t + 1} nodes are counted.`, pseudoLine: [2, 3], cppLine: [11, 12, 13] });
        }
        const r = k % n;
        const wrong = [r + 1, r + 2];
        push(1, { tail: n - 1 }, { say: `tail is the last node. ${n} ${n === 1 ? 'node' : 'nodes'} in all.`, pseudoLine: 2, cppLine: 11,
          ask: ask(`k is ${k} and the list has ${n} ${n === 1 ? 'node' : 'nodes'}. How many turns really count?`, [`${r}`, `The remainder of ${k} divided by ${n} is ${r}.`, true], [`${wrong[0]}`, 'Take off full rounds as often as you can.'], [`${wrong[1]}`, 'Take off full rounds as often as you can.']) });
        vars.k = r;
        push(1, { tail: n - 1 }, { say: `k mod ${n} is ${r}.`, pseudoLine: 4, cppLine: 15 });
        if (r === 0) {
          push(1, {}, { say: 'Full rounds change nothing. The list stays as it is.', pseudoLine: 5, cppLine: [16, 17], result: [...head] });
          return steps;
        }
        push(2, { tail: n - 1 }, { say: `The last node, ${head[n - 1]}, now leads to the head. The list is a ring.`, pseudoLine: 6, cppLine: 19,
          ask: n > 2 ? ask('After which node will the ring be cut?', [`After ${head[n - r - 1]}`, `It is number ${n} - ${r} = ${n - r}.`, true], [`After ${head[(n - r) % n]}`, 'That is the new head.'], n - r - 2 >= 0 ? [`After ${head[n - r - 2]}`, `Then ${r + 1} nodes would come to the front.`] : [`After ${head[n - r + 1 < n ? n - r + 1 : n - 1]}`, 'Count the nodes that stay behind.']) : undefined });
        let c = 0;
        push(2, { curr: 0 }, { say: `curr starts on ${head[0]}. It has to become node number ${n - r}.`, pseudoLine: 7, cppLine: 20 });
        for (let i = 1; i < n - r; i++) {
          c++;
          push(2, { curr: c }, { say: `curr goes to ${head[c]}, node number ${c + 1}.`, pseudoLine: [8, 9], cppLine: [21, 22] });
        }
        push(2, { curr: c, head: c + 1 }, { say: `The node behind it, ${head[c + 1]}, is the new head.`, pseudoLine: 10, cppLine: 24 });
        const out = [...head.slice(n - r), ...head.slice(0, n - r)];
        push(3, { head: c + 1, curr: c }, { say: `Cut behind ${head[c]}. It is the last node now.`, pseudoLine: 11, cppLine: 25 });
        push(3, { head: c + 1 }, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 12, cppLine: 26, result: out });
        for (const s of steps) if (!s.ask) delete s.ask;
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting `k mod n`. A large $k$ then runs round the ring many times or gives a negative count.',
    'Cutting first and losing the new head.',
    'Leaving the ring closed. A walk through the list then never ends.'
  ],
  quiz: [
    {
      q: 'Rotate $1, 2, 3, 4$ once. What comes out?',
      choices: [
        { text: '$4, 1, 2, 3$', why: 'The last node came to the front.', right: true },
        { text: '$2, 3, 4, 1$', why: 'Here the first went to the end. That is the other direction.' },
        { text: '$4, 3, 2, 1$', why: 'That is turning around, not rotating.' }
      ]
    },
    {
      q: 'You want to rotate the other way, moving the first node to the end $k$ times. After which node do you cut?',
      choices: [
        { text: 'After node $k$', why: 'The first $k$ nodes go to the end.', right: true },
        { text: 'After node $n - k$', why: 'That is for the direction in this lesson.' },
        { text: 'After node $k + 1$', why: 'Then one node too many would move.' }
      ]
    },
    {
      q: 'How many arrows change in the end?',
      choices: [
        { text: 'Two', why: 'The old end now leads to the old head, and the new end leads to nothing.', right: true },
        { text: '$k$', why: 'The $k$ nodes move as one piece.' },
        { text: 'All', why: 'Most nodes keep their follower.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two walks through the list, whatever $k$ is.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers and two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rotate-a-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/rotate-linked-list-right-k-places'
  }
};
