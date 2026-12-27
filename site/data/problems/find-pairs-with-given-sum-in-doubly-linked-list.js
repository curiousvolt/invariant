// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure pairs(head, target):',
  '  left = head, right = head',
  '  while right is not null and right.next is not null:',
  '    right = right.next',
  '  answer = empty list',
  '  while left is not null and left.val < right.val:',
  '    sum = left.val + right.val',
  '    if sum == target:',
  '      append (left.val, right.val) to answer',
  '      left = left.next, right = right.prev',
  '    else if sum < target: left = left.next',
  '    else: right = right.prev',
  '  return answer'
];

export default {
  slug: 'find-pairs-with-given-sum-in-doubly-linked-list',
  topic: 'linked-list',
  title: 'Find Pairs with Given Sum in Doubly Linked List',
  summary: 'A doubly linked list is sorted and holds different values. List all pairs of nodes whose values add up to `target`.',
  defaultInput: { head: [1, 2, 4, 6, 8, 9], target: 10 },
  extraInputs: [{ head: [5], target: 5 }, { head: [], target: 3 }, { head: [2, 3], target: 9 }, { head: [1, 4], target: 5 }],
  makeInput() {
    const pool = Array.from({ length: 12 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const head = pool.slice(0, 4 + Math.floor(Math.random() * 3)).sort((x, y) => x - y);
    return { head, target: head[Math.floor(Math.random() * 2)] + head[head.length - 1 - Math.floor(Math.random() * 2)] };
  },
  expected({ head, target }) {
    const out = [];
    for (let i = 0; i < head.length; i++) for (let j = i + 1; j < head.length; j++) if (head[i] + head[j] === target) out.push([head[i], head[j]]);
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> v;',
    '    for (int x = 1; x < 15; ++x) if (rand() % 2) v.push_back(x);',
    '    if (t == 0) v.clear();',
    '    Node *head = nullptr, *tail = nullptr;',
    '    for (int x : v) { Node* q = new Node(x); q->prev = tail; if (tail) tail->next = q; else head = q; tail = q; }',
    '    int target = rand() % 28;',
    '    vector<pair<int, int>> want;',
    '    for (int i = 0; i < (int)v.size(); ++i) for (int j = i + 1; j < (int)v.size(); ++j) if (v[i] + v[j] == target) want.push_back({v[i], v[j]});',
    '    if (pairs(head, target) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two fingers, one at each end, walking towards each other. In a doubly linked list both can walk.',
    uses: [
      { title: 'Spending a voucher exactly', detail: 'Which two items cost exactly the value of the voucher?' },
      { title: 'Two fingers', detail: 'The same idea works in a sorted array. Here you see what arrows back are good for.' }
    ]
  },
  story: {
    title: 'Too little, too much',
    text: 'Stand with one finger on the smallest and one on the largest value. If the sum is too small, the smallest value is out: even with the largest partner it does not reach the target. So the left finger moves on. If the sum is too large, the largest value is out in the same way. If it fits, note the pair and move both. Each step settles at least one node for good.'
  },
  guessFirst: {
    question: 'The ends are $2$ and $9$, the target is $12$. Which node can be ruled out?',
    choices: ['$2$', '$9$', 'Neither'],
    correctIndex: 0,
    explanation: '$2 + 9 = 11$ is too small, and $9$ is the best partner $2$ can get.'
  },
  onlyOneNote: 'You could also walk through the rest of the list for each node. That takes about $n^2$ steps.',
  approaches: [
    {
      id: 'two-fingers',
      name: 'One finger from each end',
      wasteful: null,
      idea: 'Compare the sum of the two ends with the target. Too small: move the left finger. Too large: move the right one. Equal: note the pair and move both.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <utility>',
        '#include <vector>',
        'using namespace std;',
        '',
        'struct Node {',
        '    int val;',
        '    Node* next;',
        '    Node* prev;',
        '    Node(int v) : val(v), next(nullptr), prev(nullptr) {}',
        '};',
        '',
        'vector<pair<int, int>> pairs(Node* head, int target) {',
        '    Node* left = head;',
        '    Node* right = head;',
        '    while (right != nullptr && right->next != nullptr) {',
        '        right = right->next;',
        '    }',
        '    vector<pair<int, int>> answer;',
        '    while (left != nullptr && left->val < right->val) {',
        '        int sum = left->val + right->val;',
        '        if (sum == target) {',
        '            answer.push_back({left->val, right->val});',
        '            left = left->next;',
        '            right = right->prev;',
        '        } else if (sum < target) {',
        '            left = left->next;',
        '        } else {',
        '            right = right->prev;',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the sum of both ends tell you?',
          answer: 'Whether the smaller or the larger value is out.',
          choices: [
            { text: 'Which end can be ruled out', why: 'Too small: the left one. Too large: the right one.', right: true },
            { text: 'How many pairs there are', why: 'That shows only at the end.' },
            { text: 'Whether the list is sorted', why: 'It is.' }
          ],
          code: ['add both ends; rule out one of them'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Add, compare, move a finger.',
          choices: [
            { text: 'One sum per round', why: 'It goes on until the fingers meet.', right: true },
            { text: 'One walk per node', why: 'That is the slow way.' },
            { text: 'One round per pair found', why: 'Most rounds only rule out a node.' }
          ],
          code: ['left at the first node, right at the last', 'until they meet: add, compare, move'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The sum fits. Which finger moves?',
          answer: 'Both. Each value has only one partner.',
          choices: [
            { text: 'Both', why: 'All values are different, so neither can be used again.', right: true },
            { text: 'Only the left one', why: 'It would still be right, for the next sum is too large. But moving both saves a round.' },
            { text: 'Neither', why: 'Then the loop would never end.' }
          ],
          code: ['left at the first node, right at the last', 'until they meet:', '  equal: note the pair, move both', '  too small: move left', '  too large: move right'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you get to the last node?',
          answer: 'Walk there once from the head.',
          choices: [
            { text: 'Walk along `next` until the end', why: 'That is one walk before the search.', right: true },
            { text: 'Follow `head.prev`', why: 'It is `null`, unless the list is a ring.' },
            { text: 'You cannot get there', why: 'It just takes $n - 1$ steps.' }
          ],
          code: [...plan.slice(0, 5), '  until the fingers meet:', ...plan.slice(6)],
          added: [1, 2, 3, 4, 12]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you notice that the fingers have met or passed each other?',
          answer: 'By the values: the left one is no longer smaller.',
          choices: [
            { text: '`left.val < right.val` is false', why: 'The list is sorted and the values differ.', right: true },
            { text: '`left == right` is enough', why: 'After a hit both move, and they may pass each other without meeting.' },
            { text: '`left` is `null`', why: 'They would have used pairs twice by then.' }
          ],
          code: plan,
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has one node. How many pairs?',
          answer: 'None. Both fingers stand on the same node.',
          choices: [
            { text: 'None', why: 'A node cannot be its own partner.', right: true },
            { text: 'One, if it is half of the target', why: 'A pair needs two nodes.' },
            { text: 'One in any case', why: 'The loop does not even start.' }
          ],
          code: plan,
          added: [2, 5]
        }
      ],
      generateSteps({ head: list, target }) {
        const steps = [];
        const n = list.length;
        const answer = [];
        let [l, r, asks] = [0, 0, 0];
        const nodes = list.map((val, i) => ({ id: `n${i}`, val }));
        const edges = list.slice(1).flatMap((_, i) => [{ from: `n${i}`, to: `n${i + 1}` }, { from: `n${i + 1}`, to: `n${i}`, tone: 'faded' }]);
        const push = (o) => {
          const pointers = n ? { ...(l < n ? { left: `n${l}` } : {}), ...(r >= 0 ? { right: `n${r}` } : {}) } : {};
          steps.push({ items: [], graph: { layout: 'list', nodes, edges, pointers, active: [...new Set(Object.values(pointers))] }, trays: [{ label: 'answer', items: answer.map(([x, y]) => ({ id: x, val: `${x} + ${y}` })), active: [] }], vars: { target }, ...o });
        };
        push({ say: n ? 'Both fingers start at the head.' : 'The list is empty.', pseudoLine: 1, cppLine: [12, 13] });
        if (n > 1) {
          r = n - 1;
          push({ say: `right walks to the last node, ${list[r]}.`, pseudoLine: [2, 3], cppLine: [14, 15] });
        }
        if (n < 2 || list[l] >= list[r]) push({ say: n ? 'left and right stand on the same node.' : 'There is no node at all.', pseudoLine: [4, 5], cppLine: [17, 18], ask: ask('How many pairs are there?', ['0', 'A pair needs two nodes.', true], ['1', 'There are not two nodes.'], ['2', 'There are not two nodes.']) });
        while (n && l < n && r >= 0 && list[l] < list[r]) {
          const [a, b] = [list[l], list[r]];
          const sum = a + b;
          const o = { say: `${a} + ${b} = ${sum}. The target is ${target}.`, pseudoLine: [5, 6, 7], cppLine: [18, 19, 20] };
          if (asks < 4) {
            asks++;
            o.ask = ask(`${a} + ${b} = ${sum}, and the target is ${target}. Which finger moves?`, ['Only left', sum < target ? `Too small: ${a} is out.` : sum > target ? 'The sum would only grow.' : 'Both values are used up.', sum < target], ['Only right', sum > target ? `Too large: ${b} is out.` : sum < target ? 'The sum would only get smaller.' : 'Both values are used up.', sum > target], ['Both', sum === target ? 'A hit. Note the pair and move both.' : 'Only one of them is ruled out.', sum === target]);
          }
          push(o);
          if (sum === target) {
            answer.push([a, b]);
            l++;
            r--;
            push({ say: `Note ${a} and ${b}. Move both fingers.`, pseudoLine: [8, 9], cppLine: [21, 22, 23] });
          } else if (sum < target) {
            l++;
            push({ say: `Too small. left goes to ${list[l]}.`, pseudoLine: 10, cppLine: [24, 25] });
          } else {
            r--;
            push({ say: `Too large. right goes back to ${list[r]}.`, pseudoLine: 11, cppLine: [26, 27] });
          }
        }
        push({ say: answer.length ? `${answer.length} ${answer.length === 1 ? 'pair' : 'pairs'} found.` : 'There is no such pair.', pseudoLine: 12, cppLine: 30, result: answer.map((p) => [...p]) });
        return steps;
      }
    }
  ],
  slips: [
    'Testing only `left != right`. After a hit the fingers may pass each other.',
    'Starting `right` at the head and forgetting to walk to the end.',
    'Moving the wrong finger. Too small means left, too large means right.'
  ],
  quiz: [
    {
      q: 'Why does a singly linked list not fit here?',
      choices: [
        { text: 'The right finger could not go back', why: 'It needs the `prev` arrows.', right: true },
        { text: 'It cannot be sorted', why: 'It can.' },
        { text: 'It has no last node', why: 'It has one, too.' }
      ]
    },
    {
      q: 'How many sums are computed at most for $n$ nodes?',
      choices: [
        { text: '$n - 1$', why: 'Each round rules out at least one node.', right: true },
        { text: '$n^2$', why: 'Then every pair would be tried.' },
        { text: '$2n$', why: 'The fingers together pass each node once.' }
      ]
    },
    {
      q: 'What would you use if the list were not sorted?',
      choices: [
        { text: 'A set with the values seen so far', why: 'For each value, look up `target - value`.', right: true },
        { text: 'The same two fingers', why: 'Without the order, a sum rules out nothing.' },
        { text: 'It cannot be done', why: 'It can, with extra memory or by sorting first.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk to the end, and then the two fingers together pass each node once.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers, apart from the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-pairs-with-given-sum-in-doubly-linked-list',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/find-pairs-with-given-sum-in-doubly-linked-list'
  }
};
