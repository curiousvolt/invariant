// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure loopStart(head):',
  '  slow = head, fast = head',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next',
  '    fast = fast.next.next',
  '    if slow == fast:',
  '      slow = head',
  '      while slow != fast:',
  '        slow = slow.next, fast = fast.next',
  '      return slow',
  '  return null'
];

export default {
  slug: 'find-the-starting-point-in-ll',
  topic: 'linked-list',
  title: 'Find the Starting Point in LL',
  summary: 'The last node of a linked list may lead back to an earlier one. Return the node where this loop begins, or `null` if there is no loop. In this lesson, `back` is the place (counted from $0$) that the last node leads to, with $-1$ for no loop, and the result shows the nodes of the loop, beginning with its start.',
  defaultInput: { head: [3, 1, 6, 4, 8], back: 2 },
  extraInputs: [{ head: [5, 2], back: -1 }, { head: [7, 9], back: 0 }, { head: [1, 2, 3, 4], back: -1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), back: Math.random() < 0.85 ? Math.floor(Math.random() * (n - 1)) : -1 };
  },
  expected({ head, back }) {
    return back < 0 ? [] : head.slice(back);
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  if (loopStart(nullptr)) return 1;',
    '  for (int n = 1; n < 15; ++n) for (int back = -1; back < n; ++back) {',
    '    vector<ListNode*> all;',
    '    for (int i = 0; i < n; ++i) { all.push_back(new ListNode(1)); if (i) all[i - 1]->next = all[i]; }',
    '    if (back >= 0) all[n - 1]->next = all[back];',
    '    if (loopStart(all[0]) != (back >= 0 ? all[back] : nullptr)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The two fingers have met somewhere in the loop. From this spot, a short walk leads to its beginning.',
    uses: [
      { title: 'Repairing a list', detail: 'If you know where the loop begins, you can cut it.' },
      { title: 'Finding a repeated number', detail: 'When numbers lead from place to place, the start of the loop is the number that occurs twice.' }
    ]
  },
  story: {
    title: 'Why the two ways are equally long',
    text: 'Let the way from the head to the loop be $a$ steps long. The fingers meet $b$ steps into the loop. The slow one has gone $a + b$ steps and the fast one twice that. The fast one\'s extra steps, again $a + b$, were spent on full rounds of the loop. So if you go $a + b$ steps from the start of the loop, you are at its start again. You stand at $b$ already. That leaves $a$ steps, and $a$ steps is just the way from the head. So walk from both places, one step each, and you meet at the start.'
  },
  guessFirst: {
    question: 'The fingers have met. One stays, one goes back to the head. How fast do they walk now?',
    choices: ['One twice as fast as the other', 'Both one step at a time', 'Only the one at the head walks'],
    correctIndex: 1,
    explanation: 'Both have the same distance to the start of the loop, so they must be equally fast.'
  },
  onlyOneNote: 'You can also put the nodes into a set. The first node that is in it already is the start. That takes memory for every node.',
  approaches: [
    {
      id: 'meet-twice',
      name: 'Meet twice',
      wasteful: null,
      idea: 'Let a slow and a fast finger meet in the loop. Then put one back to the head and move both one step at a time. They meet at the start of the loop.',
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
        'ListNode* loopStart(ListNode* head) {',
        '    ListNode* slow = head;',
        '    ListNode* fast = head;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '        if (slow == fast) {',
        '            slow = head;',
        '            while (slow != fast) {',
        '                slow = slow->next;',
        '                fast = fast->next;',
        '            }',
        '            return slow;',
        '        }',
        '    }',
        '    return nullptr;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are the two parts?',
          answer: 'First meet in the loop, then walk to its start.',
          choices: [
            { text: 'Meet once, then meet at the start', why: 'The first meeting shows that there is a loop, the second shows where it begins.', right: true },
            { text: 'Count all nodes, then divide', why: 'In a loop, counting never ends.' },
            { text: 'Take the place of the first meeting', why: 'It is usually not the start.' }
          ],
          code: ['meet in the loop, then walk from there and from the head'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do the two walks differ?',
          answer: 'In the first, one finger is twice as fast. In the second, both are equally fast.',
          choices: [
            { text: 'Different speeds first, equal speeds then', why: 'Different speeds make them meet, equal ones keep both ways equally long.', right: true },
            { text: 'Equal speeds first, different ones then', why: 'With equal speeds from the head they would never part.' },
            { text: 'Both walks are the same', why: 'Then they would just meet at the same spot again.' }
          ],
          code: ['walk 1: slow one step, fast two, until they meet', 'walk 2: from the head and from there, one step each, until they meet'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens right after the first meeting?',
          answer: 'One finger goes back to the head.',
          choices: [
            { text: '`slow = head`', why: 'The other one stays where they met.', right: true },
            { text: 'Both go to the head', why: 'Then nothing would be gained.' },
            { text: '`slow` is returned', why: 'It stands somewhere in the loop, not always at its start.' }
          ],
          code: ['slow one step, fast two, until they meet', 'slow = head', 'both one step, until they meet again', 'return slow'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you need the lengths $a$ and $b$ from the story?',
          answer: 'You do not. They only explain why it works.',
          choices: [
            { text: 'Only the two fingers are needed', why: 'The lengths stay unknown.', right: true },
            { text: 'You need $a$', why: 'The second walk has this length by itself.' },
            { text: 'You need the length of the loop', why: 'It cancels out.' }
          ],
          code: [plan[0], plan[1], '  while fast can go two steps:', ...plan.slice(3, 7), '      walk one step each until they meet', plan[9], plan[10]],
          added: [0, 1, 2, 3, 4, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the second walk end?',
          answer: 'When both stand on the same node.',
          choices: [
            { text: 'When `slow == fast`', why: 'The first node they share is the start of the loop.', right: true },
            { text: 'When `fast` is `null`', why: 'In a loop that never happens.' },
            { text: 'After $b$ steps', why: '$b$ is not known.' }
          ],
          code: plan,
          added: [5, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The loop begins at the head. How many steps has the second walk?',
          answer: 'None. The fingers met at the head already.',
          choices: [
            { text: 'None', why: 'With $a = 0$ they stand together at once.', right: true },
            { text: 'One full round', why: 'The test comes before the first step.' },
            { text: 'It never ends', why: 'Both are at the head from the beginning.' }
          ],
          code: plan,
          added: [2, 7, 10]
        }
      ],
      generateSteps({ head, back }) {
        const steps = [];
        const n = head.length;
        const after = (i) => (i === null ? null : i + 1 < n ? i + 1 : back >= 0 ? back : null);
        let [s, f, asks] = [0, 0, 0];
        const push = (o) => {
          const pointers = Object.fromEntries(Object.entries({ slow: s, fast: f }).filter(([, i]) => i !== null).map(([k, i]) => [k, `n${i}`]));
          steps.push({ items: [], graph: { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val })), edges: [...head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), ...(back >= 0 ? [{ from: `n${n - 1}`, to: `n${back}`, tone: 'clay' }] : [])], pointers, active: Object.values(pointers) }, vars: {}, ...o });
        };
        push({ say: 'Both fingers start at the head.', pseudoLine: 1, cppLine: [9, 10] });
        while (f !== null && after(f) !== null) {
          s = after(s);
          f = after(after(f));
          push({ say: `slow goes to ${head[s]}, fast ${f === null ? 'leaves the list' : `to ${head[f]}`}.`, pseudoLine: [3, 4], cppLine: [12, 13] });
          if (s !== f) continue;
          push({ say: `They meet on ${head[s]}. There is a loop.`, pseudoLine: 5, cppLine: 14,
            ask: ask(`They have met on ${head[s]}. What comes next?`, ['slow goes back to the head', 'From there and from here, the start of the loop is equally far.', true], ['Return this node', 'The meeting place need not be the start of the loop.'], ['Return null', 'Meeting shows that there is a loop.']) });
          s = 0;
          push({ say: `slow goes back to the head. fast stays on ${head[f]}.`, pseudoLine: 6, cppLine: 15 });
          while (s !== f) {
            const o = { say: `slow is on ${head[s]}, fast on ${head[f]}. They are apart.`, pseudoLine: 7, cppLine: 16 };
            if (asks < 2) {
              asks++;
              o.ask = ask(`slow is on ${head[s]}, fast on ${head[f]}. How do they move?`, ['One step each', 'Both have the same distance to go.', true], ['slow one step, fast two', 'That was the first walk.'], ['Only slow moves', 'Then they would not arrive together.']);
            }
            push(o);
            s = after(s);
            f = after(f);
            push({ say: `One step each: slow to ${head[s]}, fast to ${head[f]}.`, pseudoLine: 8, cppLine: [17, 18] });
          }
          push({ say: `Both stand on ${head[s]}. Here the loop begins.`, pseudoLine: 9, cppLine: 20, result: head.slice(s) });
          return steps;
        }
        push({ say: `${f === null ? 'fast is null' : 'fast stands on the last node'}.`, pseudoLine: 2, cppLine: 11, ask: ask('fast has reached an end. What follows?', ['There is no loop', 'A loop has no end.', true], ['The loop begins at the head', 'Then fast could have gone on.'], ['slow stands at the start of the loop', 'There is no loop at all.']) });
        push({ say: 'There is no loop.', pseudoLine: 10, cppLine: 23, result: [] });
        return steps;
      }
    }
  ],
  slips: [
    'Returning the place of the first meeting.',
    'Letting `fast` take two steps in the second walk too.',
    'Moving before testing in the second walk. Then a loop that starts at the head goes wrong.'
  ],
  quiz: [
    {
      q: 'The head is $3$ steps away from the loop. How many steps has the second walk?',
      choices: [
        { text: '$3$', why: 'It is as long as the way from the head to the loop.', right: true },
        { text: 'As many as the loop has nodes', why: 'The length of the loop does not matter here.' },
        { text: '$6$', why: 'Both walk one step at a time.' }
      ]
    },
    {
      q: 'The slow finger went $6$ steps until the meeting, and the loop has $6$ nodes. How often did the fast one go round more?',
      choices: [
        { text: 'Once', why: 'It went $6$ steps more, and that is one round.', right: true },
        { text: 'Six times', why: 'That would be $36$ steps more.' },
        { text: 'Not at all', why: 'It went twice as far.' }
      ]
    },
    {
      q: 'How could you now remove the loop?',
      choices: [
        { text: 'Walk from its start to the node before it and set that arrow to `null`', why: 'The last node of the loop then becomes the end of the list.', right: true },
        { text: 'Set the arrow of the start to `null`', why: 'Then the other nodes of the loop would be lost.' },
        { text: 'Delete the start node', why: 'Its value would be lost.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Both walks together take at most about $2n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-the-starting-point-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/find-start-of-cycle-linked-list'
  }
};
