// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure contains(head, x):',
  '  curr = head',
  '  while curr is not null:',
  '    if curr.val == x:',
  '      return true',
  '    curr = curr.next',
  '  return false'
];

export default {
  slug: 'search-in-linked-list',
  topic: 'linked-list',
  title: 'Search in Linked List',
  summary: 'Does a linked list hold the value $x$? Answer true or false.',
  defaultInput: { head: [6, 2, 9, 4], x: 9 },
  extraInputs: [{ head: [], x: 1 }, { head: [3, 5], x: 8 }, { head: [7], x: 7 }],
  makeInput() {
    const pool = Array.from({ length: 12 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const head = pool.slice(0, 3 + Math.floor(Math.random() * 3));
    return { head, x: Math.random() < 0.65 ? head[Math.floor(Math.random() * head.length)] : pool[11] };
  },
  expected({ head, x }) {
    return head.includes(x);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    ListNode* head = nullptr;',
    '    int x = rand() % 8;',
    '    bool want = false;',
    '    for (int i = rand() % 7; i > 0; --i) {',
    '      ListNode* q = new ListNode(rand() % 8);',
    '      want = want || q->val == x;',
    '      q->next = head;',
    '      head = q;',
    '    }',
    '    if (contains(head, x) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Even if the list is sorted, you cannot jump to its middle. In a chain, searching means walking.',
    uses: [
      { title: 'Is the name on the list?', detail: 'Go from entry to entry and stop when you find it.' },
      { title: 'Drawers of a hash table', detail: 'Inside a drawer, keys are often searched like this. The chains are kept short.' }
    ]
  },
  story: {
    title: 'Asking from door to door',
    text: 'You look for a friend in a street, and each house knows only the next one. You ring at the first door: is it here? If so, you are done and need not ask anywhere else. If not, you go on to the next door. Only when the street ends without success do you know that your friend does not live here.'
  },
  guessFirst: {
    question: 'You have looked at half of the nodes, and $x$ was not among them. What do you know?',
    choices: ['$x$ is not in the list', '$x$ is in the other half', 'Nothing certain yet'],
    correctIndex: 2,
    explanation: 'It may be in the rest or not at all. "Not there" is certain only at the end.'
  },
  onlyOneNote: 'Halving the range, as in a sorted plain list, needs a jump to the middle. A chain has no such jump.',
  approaches: [
    {
      id: 'walk-and-compare',
      name: 'Walk and compare',
      wasteful: null,
      idea: 'Compare each node with $x$. Stop with true at the first match, and with false at the end of the list.',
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
        'bool contains(ListNode* head, int x) {',
        '    ListNode* curr = head;',
        '    while (curr != nullptr) {',
        '        if (curr->val == x) {',
        '            return true;',
        '        }',
        '        curr = curr->next;',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When do you know the answer?',
          answer: 'At the first match, or at the end of the list.',
          choices: [
            { text: 'At a match, or when no node is left', why: 'One match proves "there", only the end proves "not there".', right: true },
            { text: 'Always only at the end', why: 'After a match, the rest does not matter.' },
            { text: 'After the first node', why: 'The value may stand further back.' }
          ],
          code: ['compare node after node; stop at a match or at the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compare one node, then step on.',
          choices: [
            { text: 'One comparison and one step', why: 'Each node is looked at once at most.', right: true },
            { text: 'Halve the list', why: 'You cannot jump to the middle.' },
            { text: 'Compare each node with its neighbour', why: 'They are compared with $x$.' }
          ],
          code: ['curr = head', 'while there is a node: compare it, step on'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The node does not hold $x$. What now?',
          answer: 'Go to the next node.',
          choices: [
            { text: 'Step on', why: 'The value may come later.', right: true },
            { text: 'Return false', why: 'One miss proves nothing.' },
            { text: 'Remove the node', why: 'Searching does not change the list.' }
          ],
          code: ['curr = head', 'while there is a node:', '  a match: return true', '  otherwise: curr = curr.next'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the node where you stand.',
          choices: [
            { text: '`curr`', why: 'All nodes before it are known to be misses.', right: true },
            { text: 'The values seen so far', why: 'They are of no more use.' },
            { text: 'A flag that is set at a match', why: 'It works, but returning at once is shorter.' }
          ],
          code: [plan[0], plan[1], '  while there is a node:', '    a match: return true', plan[5], plan[6]],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Where does `return false` belong?',
          answer: 'Behind the loop.',
          choices: [
            { text: 'Behind the loop', why: 'Only after all nodes is "not there" certain.', right: true },
            { text: 'In an `else` inside the loop', why: 'Then the search would end after the first node.' },
            { text: 'Before the loop', why: 'Then nothing would be compared.' }
          ],
          code: plan,
          added: [2, 3, 4, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the answer for an empty list?',
          answer: '`false`, whatever $x$ is.',
          choices: [
            { text: '`false`', why: 'The loop does not run.', right: true },
            { text: '`true`', why: 'Nothing is in the list.' },
            { text: 'An error', why: 'The test for `null` comes first.' }
          ],
          code: plan,
          added: [2, 6]
        }
      ],
      generateSteps({ head, x }) {
        const steps = [];
        const n = head.length;
        let asks = 0;
        const push = (at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val })), edges: head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), pointers: at < n ? { curr: `n${at}` } : {}, active: at < n ? [`n${at}`] : [], done: head.slice(0, at).map((_, i) => `n${i}`) }, vars: { x }, ...o });
        push(0, { say: n ? `Look for ${x}. curr starts at the head.` : `Look for ${x}. The list is empty.`, pseudoLine: 1, cppLine: 9 });
        for (let i = 0; i < n; i++) {
          const hit = head[i] === x;
          const o = { say: `This node holds ${head[i]}.`, pseudoLine: [2, 3], cppLine: [10, 11] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`curr holds ${head[i]}, and you look for ${x}. What now?`,
              ['Return true', hit ? 'It is found.' : `${head[i]} is not ${x}.`, hit],
              ['Step on', hit ? `${x} is found, so nothing more has to be looked at.` : 'It may come later.', !hit],
              ['Return false', hit ? `${x} is right here.` : i === n - 1 ? 'That comes after the step, when no node is left.' : 'There are more nodes.']);
          }
          push(i, o);
          if (hit) {
            push(i, { say: `${x} is found.`, pseudoLine: 4, cppLine: 12, result: true });
            return steps;
          }
          push(i + 1, { say: i + 1 < n ? `Step on to ${head[i + 1]}.` : 'Step on. No node is left.', pseudoLine: 5, cppLine: 14 });
        }
        if (!n) push(0, { say: 'Is there a node to compare?', pseudoLine: 2, cppLine: 10, ask: ask(`Can an empty list hold ${x}?`, ['It cannot', 'It has no nodes.', true], ['It can', 'There is no node that could hold it.'], ['Only if x is 0', 'The list has no node, whatever x is.']) });
        push(n, { say: `${x} is not in the list.`, pseudoLine: 6, cppLine: 16, result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Returning false as soon as one node does not match.',
    'Forgetting to step on when there is no match.',
    'Reading `curr.val` before testing for `null`.'
  ],
  quiz: [
    {
      q: 'The list rises from node to node, and `curr.val` is larger than $x$. What may you do?',
      choices: [
        { text: 'Stop with false', why: 'All later values are larger still.', right: true },
        { text: 'Jump back to the middle', why: 'There is no way back in a chain.' },
        { text: 'Nothing, you must go on to the end', why: 'In a sorted list you can stop earlier.' }
      ]
    },
    {
      q: 'When does the search take longest?',
      choices: [
        { text: 'When $x$ is last or missing', why: 'Then every node is looked at.', right: true },
        { text: 'When $x$ is in the head', why: 'Then one look is enough.' },
        { text: 'When $x$ appears twice', why: 'The first one ends the search.' }
      ]
    },
    {
      q: 'Why does halving not help in a sorted chain?',
      choices: [
        { text: 'Getting to the middle is a walk by itself', why: 'So nothing is saved.', right: true },
        { text: 'A chain cannot be sorted', why: 'It can.' },
        { text: 'Values may be equal', why: 'That does not disturb halving.' }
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
    practice: 'https://takeuforward.org/practice/dsa/search-in-linked-list',
    blog: null
  }
};
