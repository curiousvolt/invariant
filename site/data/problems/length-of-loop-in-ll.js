// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure loopLength(head):',
  '  slow = head, fast = head',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next',
  '    fast = fast.next.next',
  '    if slow == fast:',
  '      count = 1',
  '      fast = fast.next',
  '      while fast != slow:',
  '        count = count + 1',
  '        fast = fast.next',
  '      return count',
  '  return 0'
];

export default {
  slug: 'length-of-loop-in-ll',
  topic: 'linked-list',
  title: 'Length of Loop in LL',
  summary: 'The last node of a linked list may lead back to an earlier one. Return how many nodes this loop has, or $0$ if there is no loop. In this lesson, `back` is the place (counted from $0$) that the last node leads to, with $-1$ for no loop.',
  defaultInput: { head: [3, 1, 6, 4, 8], back: 2 },
  extraInputs: [{ head: [5, 2], back: -1 }, { head: [7, 9], back: 0 }, { head: [1, 2, 3, 4], back: -1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), back: Math.random() < 0.85 ? Math.floor(Math.random() * (n - 1)) : -1 };
  },
  expected({ head, back }) {
    return back < 0 ? 0 : head.length - back;
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  if (loopLength(nullptr) != 0) return 1;',
    '  for (int n = 1; n < 15; ++n) for (int back = -1; back < n; ++back) {',
    '    vector<ListNode*> all;',
    '    for (int i = 0; i < n; ++i) { all.push_back(new ListNode(1)); if (i) all[i - 1]->next = all[i]; }',
    '    if (back >= 0) all[n - 1]->next = all[back];',
    '    if (loopLength(all[0]) != (back >= 0 ? n - back : 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You are on a round road without signs. How do you measure one round?',
    uses: [
      { title: 'How often something repeats', detail: 'If a row of numbers repeats, the length of the loop is the length of its pattern.' },
      { title: 'A first step', detail: 'Finding the loop comes first, and measuring it is one more short walk.' }
    ]
  },
  story: {
    title: 'Leave a friend behind',
    text: 'Two friends have met on a round road. One stays where they are. The other walks on and counts the steps, until the first one comes into sight again. That is one full round, wherever they have met. The straight road before the loop plays no part.'
  },
  guessFirst: {
    question: 'The list has $9$ nodes, and the loop begins at the $4$th one. How long is the loop?',
    choices: ['$9$', '$6$', '$5$'],
    correctIndex: 1,
    explanation: 'Nodes $4$ to $9$ belong to it. These are $6$ nodes.'
  },
  onlyOneNote: 'You can also write the step number at each node when you visit it. When you meet a known node, subtract its number. That takes memory for every node.',
  approaches: [
    {
      id: 'meet-and-count',
      name: 'Meet, then walk one round',
      wasteful: null,
      idea: 'Let a slow and a fast finger meet in the loop. Then one stays, and the other walks one round and counts.',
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
        'int loopLength(ListNode* head) {',
        '    ListNode* slow = head;',
        '    ListNode* fast = head;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '        if (slow == fast) {',
        '            int count = 1;',
        '            fast = fast->next;',
        '            while (fast != slow) {',
        '                count++;',
        '                fast = fast->next;',
        '            }',
        '            return count;',
        '        }',
        '    }',
        '    return 0;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you measure a loop?',
          answer: 'Mark a node in it and count the steps until you are back.',
          choices: [
            { text: 'Walk one round from a node in the loop', why: 'Each node of the loop is passed once.', right: true },
            { text: 'Count from the head', why: 'Then nodes before the loop would be counted too.' },
            { text: 'Subtract the smallest from the largest value', why: 'Values have nothing to do with it.' }
          ],
          code: ['get into the loop, then walk one round and count'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two walks are there?',
          answer: 'One to meet in the loop, one round to count.',
          choices: [
            { text: 'Meeting, then counting', why: 'The meeting gives a node that surely lies in the loop.', right: true },
            { text: 'Counting, then meeting', why: 'Without a node in the loop you do not know when to stop.' },
            { text: 'Only counting', why: 'You must first know that there is a loop.' }
          ],
          code: ['walk 1: slow one step, fast two, until they meet', 'walk 2: one stays, one goes round and counts'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens at each step of the second walk?',
          answer: 'Count one and move on, unless you are back.',
          choices: [
            { text: '`count + 1` and one step', why: 'One step for each node of the loop.', right: true },
            { text: '`count + 2` and two steps', why: 'Then you could jump over the friend.' },
            { text: 'Both fingers move', why: 'Then they would never be apart by a full round.' }
          ],
          code: ['slow one step, fast two, until they meet', 'count = 1, fast one step', 'until fast is back at slow: count one more, one step', 'return count'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Two fingers and a counter.',
          choices: [
            { text: '`slow`, `fast` and `count`', why: '`slow` marks the spot in the second walk.', right: true },
            { text: 'The nodes of the loop', why: 'Counting them is enough.' },
            { text: 'The start of the loop', why: 'Any node in it will do.' }
          ],
          code: [plan[0], plan[1], '  while fast can go two steps:', ...plan.slice(3, 8), '      go round until fast is back at slow, counting', plan[11], plan[12]],
          added: [0, 1, 6, 7, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does `count` start with $1$?',
          answer: 'The first step was made already, before the loop tests.',
          choices: [
            { text: '`fast` has taken one step before the test', why: 'Without it, both would stand together and the loop would not start.', right: true },
            { text: 'The head is counted', why: 'The head need not lie in the loop.' },
            { text: 'Loops have at least two nodes', why: 'A node can also lead to itself.' }
          ],
          code: plan,
          added: [6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned without a loop?',
          answer: '$0$, when `fast` has reached the end.',
          choices: [
            { text: '$0$', why: 'The fingers never met.', right: true },
            { text: '$1$', why: 'That is a node that leads to itself.' },
            { text: 'The length of the list', why: 'Only nodes in a loop count.' }
          ],
          code: plan,
          added: [2, 12]
        }
      ],
      generateSteps({ head, back }) {
        const steps = [];
        const n = head.length;
        const after = (i) => (i === null ? null : i + 1 < n ? i + 1 : back >= 0 ? back : null);
        let [s, f, count, asks] = [0, 0, null, 0];
        const push = (o) => {
          const pointers = Object.fromEntries(Object.entries({ slow: s, fast: f }).filter(([, i]) => i !== null).map(([k, i]) => [k, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val })), edges: [...head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), ...(back >= 0 ? [{ from: `n${n - 1}`, to: `n${back}`, tone: 'clay' }] : [])], pointers, active: Object.values(pointers) }, vars: count === null ? {} : { count }, ...o });
        };
        push({ say: 'Both fingers start at the head.', pseudoLine: 1, cppLine: [9, 10] });
        while (f !== null && after(f) !== null) {
          s = after(s);
          f = after(after(f));
          push({ say: `slow goes to ${head[s]}, fast ${f === null ? 'leaves the list' : `to ${head[f]}`}.`, pseudoLine: [3, 4], cppLine: [12, 13] });
          if (s !== f) continue;
          push({ say: `They meet on ${head[s]}.`, pseudoLine: 5, cppLine: 14 });
          count = 1;
          f = after(f);
          push({ say: `slow stays on ${head[s]}. fast takes the first step, to ${head[f]}.`, pseudoLine: [6, 7], cppLine: [15, 16] });
          for (;;) {
            const home = f === s;
            const o = { say: home ? 'fast is back at slow.' : `fast is on ${head[f]}, not yet back at ${head[s]}.`, pseudoLine: 8, cppLine: 17 };
            if (asks < 3 && (home || asks < 2)) {
              asks++;
              o.ask = ask(`fast is on ${head[f]}, slow waits on ${head[s]}, count is ${count}. What now?`, ['Count one more and step on', home ? 'The round is complete.' : 'The round is not complete yet.', !home], [`The loop has ${count} ${count === 1 ? 'node' : 'nodes'}`, home ? 'One step was taken for each node.' : 'fast is not back yet.', home], ['Move slow too', 'It marks the spot and must stay.']);
            }
            push(o);
            if (home) break;
            count++;
            f = after(f);
            push({ say: `Count ${count} and step to ${head[f]}.`, pseudoLine: [9, 10], cppLine: [18, 19] });
          }
          push({ say: `The loop has ${count} ${count === 1 ? 'node' : 'nodes'}.`, pseudoLine: 11, cppLine: 21, result: count });
          return steps;
        }
        push({ say: `${f === null ? 'fast is null' : 'fast stands on the last node'}.`, pseudoLine: 2, cppLine: 11, ask: ask('fast has reached an end. How long is the loop?', ['0', 'A list with an end has no loop.', true], [`${n}`, 'That is the length of the list.'], ['1', 'Then a node would lead to itself.']) });
        push({ say: 'There is no loop.', pseudoLine: 12, cppLine: 24, result: 0 });
        return steps;
      }
    }
  ],
  slips: [
    'Testing before the first step of the round. Then the count stays at the start value.',
    'Returning the number of rounds until the meeting. It need not be the length of the loop.',
    'Counting the nodes before the loop too.'
  ],
  quiz: [
    {
      q: 'A node leads to itself. How long is this loop?',
      choices: [
        { text: '$1$', why: 'One step leads back to it.', right: true },
        { text: '$0$', why: 'That stands for no loop.' },
        { text: '$2$', why: 'Only one node belongs to it.' }
      ]
    },
    {
      q: 'Does it matter where in the loop the fingers meet?',
      choices: [
        { text: 'It does not', why: 'A full round has the same length from everywhere.', right: true },
        { text: 'It does, they must meet at the start', why: 'The start is a node like any other in the loop.' },
        { text: 'It does, they must meet at the last node', why: 'In a loop, no node is the last one.' }
      ]
    },
    {
      q: 'You know the length $n$ of the whole list and the length $c$ of the loop. How many nodes come before it?',
      choices: [
        { text: '$n - c$', why: 'Each node lies either before the loop or in it.', right: true },
        { text: '$n + c$', why: 'That is more than there are.' },
        { text: '$n / c$', why: 'Parts are subtracted, not divided.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The meeting takes at most $n$ rounds, and one round of the loop at most $n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers and a counter.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/length-of-loop-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/length-of-cycle-linked-list'
  }
};
