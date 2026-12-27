// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure removeDuplicates(head):',
  '  curr = head',
  '  while curr is not null and curr.next is not null:',
  '    if curr.next.val == curr.val:',
  '      curr.next = curr.next.next',
  '      if curr.next is not null: curr.next.prev = curr',
  '    else:',
  '      curr = curr.next',
  '  return head'
];

export default {
  slug: 'remove-duplicated-from-sorted-dll',
  topic: 'linked-list',
  title: 'Remove Duplicates from Sorted DLL',
  summary: 'A doubly linked list is sorted. Keep only the first node of each value and return the head.',
  defaultInput: { head: [2, 2, 5, 8, 8, 8] },
  extraInputs: [{ head: [4] }, { head: [] }, { head: [1, 3, 6] }, { head: [7, 7] }],
  makeInput() {
    return { head: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 5)).sort((x, y) => x - y) };
  },
  expected({ head }) {
    return [...new Set(head)];
  },
  cppTest: [
    '#include <vector>',
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> v(rand() % 8);',
    '    for (int& x : v) x = rand() % 4;',
    '    sort(v.begin(), v.end());',
    '    Node *head = nullptr, *tail = nullptr;',
    '    for (int x : v) { Node* q = new Node(x); q->prev = tail; if (tail) tail->next = q; else head = q; tail = q; }',
    '    v.erase(unique(v.begin(), v.end()), v.end());',
    '    Node* before = nullptr;',
    '    Node* q = removeDuplicates(head);',
    '    for (int x : v) { if (!q || q->val != x || q->prev != before) return 1; before = q; q = q->next; }',
    '    if (q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In a sorted list, equal values stand side by side. So one look at the neighbour is enough.',
    uses: [
      { title: 'Clean lists of names', detail: 'After sorting, each repeated entry is right behind the first one.' },
      { title: 'Using the order', detail: 'Without the order you would have to remember all values seen.' }
    ]
  },
  story: {
    title: 'Only one of each at the door',
    text: 'People stand in a row, sorted by the colour of their hats. The first with a red hat looks at the one behind. Another red hat? That person is sent out, and the first one looks again at whoever is behind now. A blue hat? Then it is the turn of the one with the blue hat to look back.'
  },
  guessFirst: {
    question: 'What remains of $1, 1, 1, 4, 4$?',
    choices: ['$1, 4$', '$1, 1, 4$', 'Nothing'],
    correctIndex: 0,
    explanation: 'One node of each value stays.'
  },
  onlyOneNote: 'You could put the values seen into a set. It would work without sorting too, but takes memory.',
  approaches: [
    {
      id: 'look-behind',
      name: 'Compare with the next node',
      wasteful: null,
      idea: 'As long as the next node has the same value, take it out. Otherwise go on to it.',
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
        'Node* removeDuplicates(Node* head) {',
        '    Node* curr = head;',
        '    while (curr != nullptr && curr->next != nullptr) {',
        '        if (curr->next->val == curr->val) {',
        '            curr->next = curr->next->next;',
        '            if (curr->next != nullptr) {',
        '                curr->next->prev = curr;',
        '            }',
        '        } else {',
        '            curr = curr->next;',
        '        }',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where are the copies of a value?',
          answer: 'Right behind its first node.',
          choices: [
            { text: 'Directly behind the first one', why: 'The list is sorted.', right: true },
            { text: 'Anywhere', why: 'Only without sorting.' },
            { text: 'At the end', why: 'Only copies of the largest value.' }
          ],
          code: ['take out each node that equals the one before it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compare a node with the next one.',
          choices: [
            { text: 'One comparison per round', why: 'Each round either deletes a node or steps on.', right: true },
            { text: 'Each node is compared with all others', why: 'Copies are neighbours.' },
            { text: 'One round per different value', why: 'A value can have many copies.' }
          ],
          code: ['while there is a next node:', '  same value: take it out', '  otherwise: go on to it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How is the next node taken out?',
          answer: '`curr` leads past it, and the node behind leads back to `curr`.',
          choices: [
            { text: 'Two arrows are set', why: 'One forwards, one backwards.', right: true },
            { text: 'Its value is changed', why: 'The node would stay.' },
            { text: '`curr` is moved back', why: '`curr` stays where it is.' }
          ],
          code: ['while there is a next node:', '  if curr.next.val == curr.val:', '    curr.next = curr.next.next', '    curr.next.prev = curr', '  else: curr = curr.next'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Can the head change?',
          answer: 'It cannot. The first node of each value stays.',
          choices: [
            { text: 'It cannot', why: 'So `head` is returned as it came.', right: true },
            { text: 'It can, if it has copies', why: 'The copies go, not the first one.' },
            { text: 'It always changes', why: 'It is never deleted.' }
          ],
          code: [plan[0], plan[1], '  while there is a next node:', plan[3], plan[4], '      curr.next.prev = curr', plan[6], plan[7], plan[8]],
          added: [0, 1, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'After deleting, does `curr` move?',
          answer: 'It does not. The new neighbour may be a copy too.',
          choices: [
            { text: 'It stays', why: 'With $8, 8, 8$ both copies are behind the first one.', right: true },
            { text: 'It moves one node on', why: 'Then the third $8$ would be kept.' },
            { text: 'It goes back to the head', why: 'Everything before is clean.' }
          ],
          code: [...plan.slice(0, 5), '      curr.next.prev = curr', ...plan.slice(6)],
          added: [2, 4, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The deleted node was the last one. What is different?',
          answer: '`curr.next` is `null` now and has no `prev`.',
          choices: [
            { text: 'There is no arrow back to set', why: 'Test `curr.next` before using it.', right: true },
            { text: 'The head must be set', why: 'The head stays.' },
            { text: 'The node must stay', why: 'It is a copy.' }
          ],
          code: plan,
          added: [5]
        }
      ],
      generateSteps({ head: list }) {
        const steps = [];
        const n = list.length;
        let live = list.map((_, i) => i);
        let asks = 0;
        const push = (curr, gone, o) => {
          const shown = list.map((_, i) => i).filter((i) => live.includes(i) || i === gone);
          const edges = live.slice(1).flatMap((to, i) => [{ from: `n${live[i]}`, to: `n${to}`, ...(to - live[i] > 1 ? { tone: 'sage' } : {}) }, { from: `n${to}`, to: `n${live[i]}`, tone: 'faded' }]);
          steps.push({ items: [], graph: { layout: 'list', nodes: shown.map((i) => ({ id: `n${i}`, val: list[i] })), edges, pointers: curr === null ? {} : { curr: `n${curr}` }, active: curr === null ? [] : [`n${curr}`] }, vars: {}, ...o });
        };
        push(n ? 0 : null, null, { say: n ? `curr starts at the head, ${list[0]}.` : 'The list is empty.', pseudoLine: 1, cppLine: 10 });
        let at = 0;
        let kept = 0;
        while (at + 1 < live.length) {
          const [c, d] = [live[at], live[at + 1]];
          const same = list[c] === list[d];
          const o = { say: `curr holds ${list[c]}, the next node ${list[d]}.`, pseudoLine: [2, 3], cppLine: [11, 12] };
          if (asks < 4 && (asks < 2 || kept)) {
            asks++;
            o.ask = ask(`curr holds ${list[c]}, the next node holds ${list[d]}. What now?`, ['Take the next node out, curr stays', same ? 'It is a copy, and another one may follow.' : 'The values differ.', same], ['Go on to the next node', same ? 'Then the copy would stay in the list.' : 'It is the first node of its value.', !same], ['Take both out', 'One node of each value stays.']);
          }
          kept = same ? 1 : 0;
          push(c, null, o);
          if (same) {
            live = live.filter((x) => x !== d);
            const r = live[at + 1];
            push(c, d, { say: `${list[c]} now leads to ${r === undefined ? 'null' : `${list[r]}, and that one leads back`}.`, pseudoLine: r === undefined ? 4 : [4, 5], cppLine: r === undefined ? [13, 14] : [13, 14, 15] });
          } else {
            at++;
            push(d, null, { say: `Different values. Go on to ${list[d]}.`, pseudoLine: [6, 7], cppLine: [17, 18] });
          }
        }
        if (!asks) push(n ? 0 : null, null, { say: n ? 'There is no next node.' : 'curr is null at once.', pseudoLine: 2, cppLine: 11, ask: ask('Can this list hold copies?', ['It cannot', 'For a copy you need two nodes.', true], ['It can', 'There are fewer than two nodes.'], ['It depends on the values', 'One value alone has no copy.']) });
        const result = live.map((i) => list[i]);
        push(null, null, { say: n ? `Done. The list is ${result.join(', ')}.` : 'It stays empty.', pseudoLine: 8, cppLine: 21, result });
        return steps;
      }
    }
  ],
  slips: [
    'Moving on after a deletion. With three equal values, one copy stays.',
    'Forgetting the arrow back.',
    'Reading `curr.next.val` when there is no next node.'
  ],
  quiz: [
    {
      q: 'The list has $n$ nodes. How many rounds does the loop make?',
      choices: [
        { text: '$n - 1$', why: 'Each round either deletes a node or passes one.', right: true },
        { text: '$n^2$', why: 'Only neighbours are compared.' },
        { text: 'As many as there are different values', why: 'Copies take a round each, too.' }
      ]
    },
    {
      q: 'What would happen with an unsorted list, like $3, 1, 3$?',
      choices: [
        { text: 'Both $3$s would stay', why: 'They are not neighbours.', right: true },
        { text: 'One $3$ would go', why: 'Only neighbours are compared.' },
        { text: 'An error', why: 'The walk works, but the answer is wrong.' }
      ]
    },
    {
      q: 'You want to delete every value that occurs more than once, all its nodes included. What is new?',
      choices: [
        { text: 'The head may change', why: 'The first node could go too.', right: true },
        { text: 'The list must be turned around', why: 'The direction does not matter.' },
        { text: 'It is the same task', why: 'Here one node of each value stays.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk through the list.',
    space: '$O(1)$',
    spaceExplain: 'One finger.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/remove-duplicated-from-sorted-dll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/remove-duplicates-from-a-sorted-doubly-linked-list'
  }
};
