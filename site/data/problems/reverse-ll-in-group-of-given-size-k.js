// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure turnGroups(head, k):',
  '  dummy = new node, dummy.next = head',
  '  before = dummy',
  '  while true:',
  '    last = node k steps after before',
  '    if last is null: return dummy.next',
  '    first = before.next, after = last.next',
  '    prev = after, curr = first',
  '    while curr != after:',
  '      rest = curr.next',
  '      curr.next = prev',
  '      prev = curr, curr = rest',
  '    before.next = last',
  '    before = first'
];

export default {
  slug: 'reverse-ll-in-group-of-given-size-k',
  topic: 'linked-list',
  title: 'Reverse LL in Group of Given Size K',
  summary: 'Turn a linked list around in groups of $k$ nodes: the first $k$, the next $k$, and so on. If fewer than $k$ nodes are left at the end, they stay as they are. Only arrows may be changed, not values.',
  defaultInput: { head: [1, 2, 3, 4, 5], k: 2 },
  extraInputs: [{ head: [6], k: 2 }, { head: [3, 7, 4], k: 3 }, { head: [5, 9, 2], k: 1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 4 + Math.floor(Math.random() * 3)), k: 2 + Math.floor(Math.random() * 2) };
  },
  expected({ head, k }) {
    const out = [];
    for (let i = 0; i < head.length; i += k) {
      const group = head.slice(i, i + k);
      out.push(...(group.length === k ? group.reverse() : group));
    }
    return out;
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    'int main() {',
    '  for (int n = 1; n < 14; ++n) for (int k = 1; k <= n + 1; ++k) {',
    '    ListNode* head = nullptr;',
    '    vector<int> want;',
    '    for (int i = n - 1; i >= 0; --i) { ListNode* q = new ListNode(i); q->next = head; head = q; }',
    '    for (int i = 0; i < n; ++i) want.push_back(i);',
    '    for (int i = 0; i + k <= n; i += k) reverse(want.begin() + i, want.begin() + i + k);',
    '    vector<int> got;',
    '    for (ListNode* q = turnGroups(head, k); q; q = q->next) got.push_back(q->val);',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can already turn a whole list around. Now do it piece by piece, and join the pieces without losing any.',
    uses: [
      { title: 'Working in blocks', detail: 'Data often comes in blocks of a fixed size, and each block is handled by itself.' },
      { title: 'Clean seams', detail: 'The hard part is not the block but its two ends. Naming them makes it easy.' }
    ]
  },
  story: {
    title: 'Railway cars, two at a time',
    text: 'A train is to be changed so that each pair of cars swaps places. Uncouple two cars, turn their order around, couple them in again. For the coupling you need two neighbours: the car before the pair and the car after it. After the turn, the old first car of the pair is its last one. So it is the car before the next pair. If only one car is left, it stays.'
  },
  guessFirst: {
    question: 'Turn $1, 2, 3, 4, 5$ around in groups of $3$. What comes out?',
    choices: ['$3, 2, 1, 4, 5$', '$3, 2, 1, 5, 4$', '$5, 4, 3, 2, 1$'],
    correctIndex: 0,
    explanation: 'Only $4$ and $5$ are left after the first group. That is no full group, so they stay.'
  },
  onlyOneNote: 'You can also turn the first group and let a recursive call do the rest. It needs one stack frame per group.',
  approaches: [
    {
      id: 'group-by-group',
      name: 'Group by group',
      wasteful: null,
      idea: 'Look whether $k$ nodes are left. Turn their arrows around, with the last arrow leading to what comes after. Then join the group to what came before.',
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
        'ListNode* turnGroups(ListNode* head, int k) {',
        '    ListNode dummy(0);',
        '    dummy.next = head;',
        '    ListNode* before = &dummy;',
        '    while (true) {',
        '        ListNode* last = before;',
        '        for (int i = 0; i < k && last != nullptr; i++) {',
        '            last = last->next;',
        '        }',
        '        if (last == nullptr) {',
        '            return dummy.next;',
        '        }',
        '        ListNode* first = before->next;',
        '        ListNode* after = last->next;',
        '        ListNode* prev = after;',
        '        ListNode* curr = first;',
        '        while (curr != after) {',
        '            ListNode* rest = curr->next;',
        '            curr->next = prev;',
        '            prev = curr;',
        '            curr = rest;',
        '        }',
        '        before->next = last;',
        '        before = first;',
        '    }',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you do with each full group?',
          answer: 'Turn it around and join it to its neighbours.',
          choices: [
            { text: 'Turn it and join both ends', why: 'The group stays at its place, only its order changes.', right: true },
            { text: 'Move it to the front', why: 'The order of the groups stays.' },
            { text: 'Swap its first and last value', why: 'With more than three nodes that is not enough, and values stay in their nodes.' }
          ],
          code: ['turn each full group around and join it to its neighbours'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One round for each full group.',
          choices: [
            { text: 'One round per group', why: 'It ends when fewer than $k$ nodes are left.', right: true },
            { text: 'One round per node', why: 'That happens inside of a group.' },
            { text: '$k$ rounds', why: '$k$ is the size of a group, not their number.' }
          ],
          code: ['while a full group is left:', '  turn it around', '  join it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where does the first node of a group point after the turn?',
          answer: 'To the node after the group.',
          choices: [
            { text: 'To what comes after the group', why: 'It is the last node of the group now.', right: true },
            { text: 'To `null`', why: 'Then the rest of the list would be lost.' },
            { text: 'To the node before the group', why: 'That would make a loop.' }
          ],
          code: ['while a full group is left:', '  let each node of it point to the one before,', '  the first one to what comes after', '  let the node before the group point to its old last node'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which four nodes need a name?',
          answer: '`before`, `first`, `last` and `after`.',
          choices: [
            { text: 'Both ends of the group and both neighbours', why: 'All arrows at the seams are between these four.', right: true },
            { text: 'All $k$ nodes of the group', why: 'The inner ones are reached by walking.' },
            { text: 'Only the first node', why: 'Then the seams could not be closed.' }
          ],
          code: [...plan.slice(0, 4), '    find last, stop if there is none', plan[6], '    turn the arrows from first to last', plan[12], plan[13]],
          added: [1, 2, 5, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is `before` for the next group?',
          answer: 'The old first node, now the last one of this group.',
          choices: [
            { text: '`first`', why: 'It stands right before the next group.', right: true },
            { text: '`last`', why: 'It is at the front of the group now.' },
            { text: '`after`', why: 'That one belongs to the next group.' }
          ],
          code: [...plan.slice(0, 4), '    find last, stop if there is none', ...plan.slice(6)],
          added: [6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Only two nodes are left and $k = 3$. What happens?',
          answer: '`last` becomes `null`, and the list is returned with these two unchanged.',
          choices: [
            { text: 'They stay as they are', why: 'The group is tested before any arrow is changed.', right: true },
            { text: 'They are turned around', why: 'Only full groups are.' },
            { text: 'They are removed', why: 'Every node stays in the list.' }
          ],
          code: plan,
          added: [4, 5]
        }
      ],
      generateSteps({ head, k }) {
        const steps = [];
        const n = head.length;
        // node 0 is the dummy, nodes 1..n are the list
        const val = ['D', ...head];
        const next = val.map((_, i) => (i < n ? i + 1 : null));
        let order = val.map((_, i) => i);
        let asks = 0;
        const turned = new Set();
        const push = (fingers, o) => {
          const pointers = Object.fromEntries(Object.entries(fingers).filter(([, i]) => i !== null).map(([name, i]) => [name, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes: order.map((i) => ({ id: `n${i}`, val: val[i] })), edges: next.flatMap((t, i) => (t === null ? [] : [{ from: `n${i}`, to: `n${t}`, ...(turned.has(i) ? { tone: 'sage' } : {}) }])), pointers, active: Object.values(pointers) }, vars: { k }, ...o });
        };
        const name = (i) => (i === null ? 'null' : val[i]);
        let before = 0;
        push({ before }, { say: 'A dummy node, D, stands before the head. before starts there.', pseudoLine: [1, 2], cppLine: [9, 10, 11] });
        for (;;) {
          const left = order.length - 1 - order.indexOf(before);
          let last = before;
          for (let i = 0; i < k && last !== null; i++) last = next[last];
          const o = { say: last === null ? `Only ${left} ${left === 1 ? 'node is' : 'nodes are'} left behind ${name(before)}. That is no full group.` : `${k} ${k === 1 ? 'step' : 'steps'} after ${name(before)} stands ${name(last)}. The group is full.`, pseudoLine: [3, 4], cppLine: [12, 13, 14, 15] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`Behind ${name(before)}, ${left} ${left === 1 ? 'node is' : 'nodes are'} left. k is ${k}. What now?`, ['Turn the next group', last === null ? 'There are not enough nodes.' : 'There are enough nodes.', last !== null], ['Leave the rest as it is', last === null ? 'Fewer than k nodes stay in their order.' : 'A full group is left.', last === null], last === null ? ['Turn all that is left', 'Only full groups are turned.'] : [`Turn the next ${k + 1} nodes`, `Groups have ${k} ${k === 1 ? 'node' : 'nodes'}.`]);
          }
          push({ before, last }, o);
          if (last === null) {
            const out = order.slice(1).map((i) => val[i]);
            push({}, { say: `The list is now ${out.join(', ')}.`, pseudoLine: 5, cppLine: [17, 18], result: out });
            return steps;
          }
          const first = next[before];
          const after = next[last];
          push({ before, first, last, after }, { say: `The group goes from ${name(first)} to ${name(last)}. After it comes ${name(after)}.`, pseudoLine: [6, 7], cppLine: [20, 21, 22, 23] });
          let [prev, curr] = [after, first];
          turned.clear();
          while (curr !== after) {
            const rest = next[curr];
            next[curr] = prev;
            turned.add(curr);
            push({ before, curr }, { say: `${name(curr)} now leads to ${name(prev)}.`, pseudoLine: [8, 9, 10, 11], cppLine: [24, 25, 26, 27, 28] });
            prev = curr;
            curr = rest;
          }
          next[before] = last;
          turned.clear();
          turned.add(before);
          const at = order.indexOf(first);
          order = [...order.slice(0, at), ...order.slice(at, at + k).reverse(), ...order.slice(at + k)];
          push({ before: first }, { say: `${name(before)} leads to ${name(last)} now, so the group is joined. before goes to ${name(first)}.`, pseudoLine: [12, 13], cppLine: [30, 31] });
          turned.clear();
          before = first;
        }
      }
    }
  ],
  slips: [
    'Turning the last nodes too, although they are no full group.',
    'Letting the first node of a group point to `null`, so that the rest is lost.',
    'Setting `before` to `last` instead of `first`.'
  ],
  quiz: [
    {
      q: 'How often is each arrow changed at most?',
      choices: [
        { text: 'About twice', why: 'Once in the turn, and once more if the node stands right before the next group.', right: true },
        { text: '$k$ times', why: 'Each node is turned once.' },
        { text: '$n$ times', why: 'Groups do not overlap.' }
      ]
    },
    {
      q: 'What happens for $k = 1$?',
      choices: [
        { text: 'The list stays the same', why: 'A group with one node looks the same turned around.', right: true },
        { text: 'The list is turned around', why: 'That needs a group with all nodes.' },
        { text: 'The loop never ends', why: 'It goes one node further each round.' }
      ]
    },
    {
      q: 'Why does a dummy node help?',
      choices: [
        { text: 'The first group also has a node before it', why: 'So joining needs no special case for the head.', right: true },
        { text: 'It fills up the last group', why: 'The last group stays as it is.' },
        { text: 'It counts the groups', why: 'Nobody counts them.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each node is passed once when testing the group and once when turning it.',
    space: '$O(1)$',
    spaceExplain: 'A few fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/reverse-ll-in-group-of-given-size-k',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/reverse-linked-list-k-groups'
  }
};
