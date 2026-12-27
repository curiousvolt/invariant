// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure values(head):',
  '  out = empty list',
  '  curr = head',
  '  while curr is not null:',
  '    append curr.val to out',
  '    curr = curr.next',
  '  return out'
];

export default {
  slug: 'traversal-in-linked-list',
  topic: 'linked-list',
  title: 'Traversal in Linked List',
  summary: 'Walk through a linked list from the head to the end and write down the values in this order.',
  defaultInput: { head: [6, 1, 8, 3] },
  extraInputs: [{ head: [] }, { head: [9] }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    return { head: pool.slice(0, 3 + Math.floor(Math.random() * 3)) };
  },
  expected({ head }) {
    return [...head];
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 10);',
    '    for (int& x : a) x = rand() % 100;',
    '    ListNode* head = nullptr;',
    '    for (int i = (int)a.size() - 1; i >= 0; --i) { ListNode* p = new ListNode(a[i]); p->next = head; head = p; }',
    '    if (values(head) != a) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Nearly everything you do with a linked list begins with this walk.',
    uses: [
      { title: 'Printing, counting, searching', detail: 'All of them are the same walk with a different small job at each node.' },
      { title: 'Following references', detail: 'A page with a link "next" is read in just this way.' }
    ]
  },
  story: {
    title: 'From stone to stone',
    text: 'You cross a brook on stepping stones. You stand on one stone and see only the next one. At each stone you do your job, here writing down a number, and step on. When there is no next stone, you are across. The finger that moves is called `curr`. The head stays where it is, so that you can start again later.'
  },
  guessFirst: {
    question: 'What is the last thing `curr` holds in this walk?',
    choices: ['The last node', '`null`', 'The head'],
    correctIndex: 1,
    explanation: 'After the last node, the step to its `next` leads to nothing. That ends the walk.'
  },
  onlyOneNote: 'You could also write it as a recursion: handle the head, then the rest. The loop does the same and needs no waiting calls.',
  approaches: [
    {
      id: 'walk-along',
      name: 'Walk along the arrows',
      wasteful: null,
      idea: 'Start at the head. As long as there is a node, write down its value and follow its arrow.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'vector<int> values(ListNode* head) {',
        '    vector<int> out;',
        '    ListNode* curr = head;',
        '    while (curr != nullptr) {',
        '        out.push_back(curr->val);',
        '        curr = curr->next;',
        '    }',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you visit all nodes?',
          answer: 'Start at the head and follow the arrows to the end.',
          choices: [
            { text: 'Follow `next` from node to node', why: 'It is the only way from one node to another.', right: true },
            { text: 'Count up a place number', why: 'Nodes have no place numbers.' },
            { text: 'Start at the last node', why: 'You hold only the head, and arrows do not lead back.' }
          ],
          code: ['from the head, follow the arrows and write down each value'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Do the job at this node, then step on.',
          choices: [
            { text: 'One visit and one step', why: 'Each node is visited once.', right: true },
            { text: 'One walk from the head for each node', why: 'You can go on from where you stand.' },
            { text: 'A fixed number of steps', why: 'You do not know how long the list is.' }
          ],
          code: ['curr = head', 'while there is a node: write its value down, step on'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which of the two comes first, writing or stepping?',
          answer: 'Writing. After the step you stand on another node.',
          choices: [
            { text: 'Write first, then step', why: 'Otherwise the first value would be missing.', right: true },
            { text: 'Step first, then write', why: 'At the end you would try to read a value from nothing.' },
            { text: 'The order does not matter', why: 'The step changes which node you read.' }
          ],
          code: ['curr = head', 'while there is a node:', '  append curr.val to out', '  curr = curr.next'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why use `curr` and not move `head` itself?',
          answer: 'So that the start of the list is not lost.',
          choices: [
            { text: 'The head may be needed again', why: 'It is the only way into the list.', right: true },
            { text: '`head` cannot be changed', why: 'It can, and that is the danger.' },
            { text: '`curr` is faster', why: 'Both are just arrows.' }
          ],
          code: ['procedure values(head):', '  out = empty list', '  curr = head', '  while there is a node:', ...plan.slice(4)],
          added: [1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the walk go on?',
          answer: 'As long as `curr` is a node.',
          choices: [
            { text: 'While `curr` is not `null`', why: 'Then the last node is visited too.', right: true },
            { text: 'While `curr.next` is not `null`', why: 'Then the last node would be left out.' },
            { text: 'While `curr` is not the head', why: 'Then it would stop before it begins.' }
          ],
          code: plan,
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is empty. What does the plan do?',
          answer: 'The loop never runs, and an empty list comes back.',
          choices: [
            { text: 'It returns an empty list', why: '`curr` is `null` from the start.', right: true },
            { text: 'It fails at `curr.val`', why: 'The test comes before the reading.' },
            { text: 'It returns `[0]`', why: 'The loop never writes a value.' }
          ],
          code: plan,
          added: [3, 6]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const out = [];
        let asks = 0;
        const push = (at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val, ...(i ? {} : { tag: 'head' }) })), edges: head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), pointers: at < n ? { curr: `n${at}` } : {}, active: at < n ? [`n${at}`] : [], done: head.slice(0, at).map((_, i) => `n${i}`) }, trays: [{ label: 'out', items: out.map((val, id) => ({ id, val })), active: [] }], vars: { curr: at < n ? head[at] : 'null' }, ...o });
        push(0, { say: n ? `curr starts at the head, the node with ${head[0]}.` : 'The list is empty, so curr is null at once.', pseudoLine: [1, 2], cppLine: [10, 11] });
        head.forEach((v, i) => {
          out.push(v);
          const o = { say: `Write down ${v}.`, pseudoLine: [3, 4], cppLine: [12, 13] };
          if (asks < 2 && (i === 0 || i === n - 1)) {
            asks++;
            const last = i === n - 1;
            o.ask = ask(`curr stands on ${v}. What will curr be after the next step?`,
              [last ? 'null, nothing' : `The node with ${head[i + 1]}`, last ? 'This node is the last one.' : `The arrow of ${v} leads there.`, true],
              ['The head again', 'Arrows lead only forwards.'],
              [`Still the node with ${v}`, 'The step follows the arrow.']);
          }
          push(i, o);
          push(i + 1, { say: i + 1 < n ? `Follow the arrow to ${head[i + 1]}.` : 'Follow the arrow. It leads to nothing.', pseudoLine: 5, cppLine: 14 });
        });
        if (!n) push(0, { say: 'Is there a node to visit?', pseudoLine: 3, cppLine: 12, ask: ask('curr is null. What does the loop do?', ['It does not run at all', 'There is no node.', true], ['It runs once', 'The test comes first.'], ['It runs for ever', 'The condition is false at once.']) });
        push(n, { say: `curr is null, so the walk is over. ${n} ${n === 1 ? 'value was' : 'values were'} written down.`, pseudoLine: 6, cppLine: 16, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Testing `curr.next` instead of `curr`. The last node is then left out.',
    'Forgetting the step. The loop then stays on one node for ever.',
    'Moving the head itself and losing the start of the list.'
  ],
  quiz: [
    {
      q: 'A list has $n$ nodes. How often is the loop condition tested?',
      choices: [
        { text: '$n + 1$ times', why: 'Once for each node and once for `null`.', right: true },
        { text: '$n$ times', why: 'The last test finds `null`.' },
        { text: '$n - 1$ times', why: 'That is the number of arrows between nodes.' }
      ]
    },
    {
      q: 'What happens if the last node points back to the head?',
      choices: [
        { text: 'The walk never ends', why: '`curr` never becomes `null`.', right: true },
        { text: 'The walk ends after one round', why: 'Nothing tells it that it has been there before.' },
        { text: 'The head is left out', why: 'It is visited again and again.' }
      ]
    },
    {
      q: 'You want only the third value. How many steps does it take?',
      choices: [
        { text: 'Two steps from the head', why: 'From the first node to the second, then to the third.', right: true },
        { text: 'None, you can jump there', why: 'Only a plain list allows that.' },
        { text: 'As many as the list is long', why: 'You may stop when you are there.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One visit for each node.',
    space: '$O(1)$',
    spaceExplain: 'One arrow `curr`, besides the values written down.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/traversal-in-linked-list',
    blog: null
  }
};
