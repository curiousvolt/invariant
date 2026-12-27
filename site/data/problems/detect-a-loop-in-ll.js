// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

// A list whose last node may lead back to place `back` (-1: it leads to nothing).
const draw = (head, back, fingers, more = {}) => {
  const pointers = Object.fromEntries(Object.entries(fingers).filter(([, i]) => i !== null).map(([k, i]) => [k, `n${i}`]));
  return { layout: 'list', nodes: head.map((val, i) => ({ id: `n${i}`, val })), edges: [...head.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` })), ...(back >= 0 && back < head.length - 1 ? [{ from: `n${head.length - 1}`, to: `n${back}`, tone: 'clay' }] : [])], pointers, active: Object.values(pointers), ...more };
};

const slow = [
  'procedure hasLoop(head):',
  '  seen = empty set',
  '  curr = head',
  '  while curr is not null:',
  '    if curr is in seen:',
  '      return true',
  '    add curr to seen',
  '    curr = curr.next',
  '  return false'
];

const fast = [
  'procedure hasLoop(head):',
  '  slow = head, fast = head',
  '  while fast is not null and fast.next is not null:',
  '    slow = slow.next',
  '    fast = fast.next.next',
  '    if slow == fast:',
  '      return true',
  '  return false'
];

export default {
  slug: 'detect-a-loop-in-ll',
  topic: 'linked-list',
  title: 'Detect a Loop in LL',
  summary: 'In a broken linked list, the last node may lead back to an earlier one. A walk would then never end. Find out whether there is such a loop. In this lesson, `back` is the place (counted from $0$) that the last node leads to, and $-1$ means that there is no loop.',
  defaultInput: { head: [3, 1, 6, 4, 8], back: 1 },
  extraInputs: [{ head: [5, 2], back: -1 }, { head: [7, 9], back: 0 }, { head: [1, 2, 3, 4], back: -1 }],
  makeInput() {
    const pool = Array.from({ length: 20 }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
    const n = 3 + Math.floor(Math.random() * 4);
    return { head: pool.slice(0, n), back: Math.random() < 0.7 ? Math.floor(Math.random() * (n - 1)) : -1 };
  },
  expected({ back }) {
    return back >= 0;
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  if (hasLoop(nullptr)) return 1;',
    '  for (int n = 1; n < 12; ++n) for (int back = -1; back < n; ++back) {',
    '    vector<ListNode*> all;',
    '    for (int i = 0; i < n; ++i) { all.push_back(new ListNode(1)); if (i) all[i - 1]->next = all[i]; }',
    '    if (back >= 0) all[n - 1]->next = all[back];',
    '    if (hasLoop(all[0]) != (back >= 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'If you walk in a circle in thick fog, how do you notice?',
    uses: [
      { title: 'Programs that hang', detail: 'A walk through a list with a loop never ends. Checking first avoids that.' },
      { title: 'Repeating number rows', detail: 'When each number leads to a next one, the same two fingers show whether the row repeats.' }
    ]
  },
  story: {
    title: 'Two runners on a track',
    text: 'Two runners start together, and one is twice as fast. If the road is straight, the fast one reaches the end and never sees the other again. If the road leads into a round track, both will run on it for ever. In each round, the fast one gets one step closer from behind. So at some moment both stand on the same spot. Nobody has to write anything down.'
  },
  guessFirst: {
    question: 'Both runners are on the round track. The fast one is $4$ steps behind the slow one. After how many rounds do they meet?',
    choices: ['$2$', '$4$', '$8$'],
    correctIndex: 1,
    explanation: 'The fast one takes two steps, the slow one takes one, so the gap shrinks by one each time.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'remember-nodes',
      name: 'Remember all nodes',
      wasteful: null,
      idea: 'Put each node into a set. If you come to a node that is in it already, you have walked in a circle.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <unordered_set>',
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'bool hasLoop(ListNode* head) {',
        '    unordered_set<ListNode*> seen;',
        '    ListNode* curr = head;',
        '    while (curr != nullptr) {',
        '        if (seen.count(curr)) {',
        '            return true;',
        '        }',
        '        seen.insert(curr);',
        '        curr = curr->next;',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you notice that you walk in a circle?',
          answer: 'You come to a node where you have been before.',
          choices: [
            { text: 'You meet the same node again', why: 'In a list without a loop that never happens.', right: true },
            { text: 'You meet the same value again', why: 'Different nodes may hold equal values.' },
            { text: 'The list is very long', why: 'A long list need not have a loop.' }
          ],
          code: ['walk on; a node seen before means a loop'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look the node up, remember it, step on.',
          choices: [
            { text: 'One look-up and one step per node', why: 'It ends at `null` or at a node seen before.', right: true },
            { text: 'A walk from the head for each node', why: 'The set saves that.' },
            { text: 'A fixed number of steps', why: 'You do not know how long the list is.' }
          ],
          code: ['for each node on the way:', '  seen before? otherwise remember it'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In which order: look up, or remember?',
          answer: 'First look up.',
          choices: [
            { text: 'Look up first, then remember', why: 'Otherwise each node would find itself.', right: true },
            { text: 'Remember first, then look up', why: 'Then the first node would already count as a loop.' },
            { text: 'The order does not matter', why: 'It decides whether a node finds itself.' }
          ],
          code: ['for each node on the way:', '  if it is in seen: return true', '  add it to seen'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What goes into the set?',
          answer: 'Nodes, not values.',
          choices: [
            { text: 'The nodes', why: 'Only the same node means a loop.', right: true },
            { text: 'The values', why: 'Then a list with two equal values would seem to have a loop.' },
            { text: 'The number of steps', why: 'It does not show where you have been.' }
          ],
          code: ['procedure hasLoop(head):', ...slow.slice(1, 3), '  while there is a node:', ...slow.slice(4)],
          added: [1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'What are the two ways to end?',
          answer: '`null` means no loop, a known node means a loop.',
          choices: [
            { text: 'At `null`: false. At a known node: true', why: 'One of the two must happen.', right: true },
            { text: 'At the head: false. At the end: true', why: 'With a loop there is no end.' },
            { text: 'Only at `null`', why: 'With a loop `null` never comes.' }
          ],
          code: slow,
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about an empty list?',
          answer: 'It has no loop.',
          choices: [
            { text: '`false`', why: 'The walk ends before it begins.', right: true },
            { text: '`true`', why: 'There is no node to come back to.' },
            { text: 'An error', why: '`null` is tested first.' }
          ],
          code: slow,
          added: [3, 8]
        }
      ],
      generateSteps({ head, back }) {
        const steps = [];
        const n = head.length;
        const after = (i) => (i + 1 < n ? i + 1 : back >= 0 ? back : null);
        const seen = [];
        let [curr, asks] = [0, 0];
        const push = (o) => steps.push({ items: [], graph: draw(head, back, { curr }, { done: seen.map((i) => `n${i}`) }), trays: [{ label: 'seen', items: seen.map((i) => ({ id: i, val: head[i] })), active: [] }], vars: {}, ...o });
        push({ say: 'The set is empty. curr starts at the head.', pseudoLine: [1, 2], cppLine: [10, 11] });
        while (curr !== null) {
          const known = seen.includes(curr);
          const o = { say: `curr stands on ${head[curr]}. ${known ? 'This node is in the set already.' : 'It is new.'}`, pseudoLine: [3, 4], cppLine: [12, 13] };
          if (asks < 3 && (known || asks < 1)) {
            asks++;
            o.ask = ask(`The node with ${head[curr]} is ${known ? 'in the set already' : 'not in the set'}. What does that mean?`, ['There is a loop', known ? 'You have come back to it.' : 'It is met for the first time.', known], ['Nothing yet, go on', known ? 'Coming back is only possible in a loop.' : 'A loop may still come.', !known], ['There is no loop', known ? 'You have just walked in a circle.' : 'That is known only at the end of the list.']);
          }
          push(o);
          if (known) {
            push({ say: `You are back at ${head[curr]}. There is a loop.`, pseudoLine: 5, cppLine: 14, result: true });
            return steps;
          }
          seen.push(curr);
          const from = curr;
          curr = after(curr);
          push({ say: `Remember ${head[from]} and step on${curr === null ? '. There is no next node' : ` to ${head[curr]}`}.`, pseudoLine: [6, 7], cppLine: [16, 17] });
        }
        push({ say: 'The end is reached. There is no loop.', pseudoLine: 8, cppLine: 19, result: false });
        return steps;
      }
    },
    {
      id: 'slow-and-fast',
      name: 'A slow and a fast finger',
      wasteful: 'Every node is stored.',
      idea: 'One finger takes one step, the other two. In a loop, the fast one catches up with the slow one. Without a loop, it reaches the end.',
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
        'bool hasLoop(ListNode* head) {',
        '    ListNode* slow = head;',
        '    ListNode* fast = head;',
        '    while (fast != nullptr && fast->next != nullptr) {',
        '        slow = slow->next;',
        '        fast = fast->next->next;',
        '        if (slow == fast) {',
        '            return true;',
        '        }',
        '    }',
        '    return false;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two fingers are in a loop, one of them faster. What must happen?',
          answer: 'The fast one catches up with the slow one.',
          choices: [
            { text: 'They meet', why: 'The gap shrinks by one node in each round.', right: true },
            { text: 'They always keep the same distance', why: 'One is faster, so the distance changes.' },
            { text: 'The fast one leaves the loop', why: 'A loop has no exit.' }
          ],
          code: ['let a slow and a fast finger run; if they meet, there is a loop'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One step for slow, two for fast, then compare.',
          choices: [
            { text: 'Move both, then see whether they meet', why: 'It ends when they meet or the list ends.', right: true },
            { text: 'Move only the fast one', why: 'Then it would come back to the slow one only if that stands in the loop.' },
            { text: 'Move both by one step', why: 'Then the gap would never change.' }
          ],
          code: ['both start at the head', 'while fast can go two steps:', '  move both and compare'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When do you compare: before or after moving?',
          answer: 'After moving.',
          choices: [
            { text: 'After moving', why: 'At the start both stand on the head, and that means nothing.', right: true },
            { text: 'Before moving', why: 'Then every list would seem to have a loop at once.' },
            { text: 'Only at the end', why: 'With a loop there is no end.' }
          ],
          code: ['both start at the head', 'while fast can go two steps:', '  slow = slow.next', '  fast = fast.next.next', '  if they meet: return true'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Two fingers and nothing else.',
          choices: [
            { text: '`slow` and `fast`', why: 'That is the gain over the set.', right: true },
            { text: 'The nodes seen so far', why: 'That is the other way.' },
            { text: 'The number of rounds', why: 'It is not needed.' }
          ],
          code: ['procedure hasLoop(head):', fast[1], '  while fast can go two steps:', ...fast.slice(3)],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: '`fast` cannot take two steps any more. What does that show?',
          answer: 'The list has an end, so there is no loop.',
          choices: [
            { text: 'There is no loop', why: 'In a loop, every node has a next one.', right: true },
            { text: 'There is a loop', why: 'In a loop, `fast` can always go on.' },
            { text: 'Nothing', why: 'An end is only possible without a loop.' }
          ],
          code: fast,
          added: [2, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A single node leads to itself. Do the fingers meet?',
          answer: 'They do, after the first round.',
          choices: [
            { text: 'After one round', why: 'Both can only stand on this node.', right: true },
            { text: 'Never', why: 'There is no other place where they could be.' },
            { text: 'The loop does not run', why: '`fast.next` is the node itself, not `null`.' }
          ],
          code: fast,
          added: [2, 5, 6]
        }
      ],
      generateSteps({ head, back }) {
        const steps = [];
        const n = head.length;
        const after = (i) => (i === null ? null : i + 1 < n ? i + 1 : back >= 0 ? back : null);
        let [s, f, asks] = [0, 0, 0];
        const push = (o) => steps.push({ items: [], graph: draw(head, back, { slow: s, fast: f }), vars: {}, ...o });
        push({ say: 'Both fingers start at the head.', pseudoLine: 1, cppLine: [9, 10] });
        while (f !== null && after(f) !== null) {
          s = after(s);
          f = after(after(f));
          const meet = s === f;
          const o = { say: `slow goes to ${head[s]}, fast ${f === null ? 'leaves the list' : `to ${head[f]}`}.`, pseudoLine: [3, 4], cppLine: [12, 13] };
          if (asks < 3 && (meet || asks < 1)) {
            asks++;
            o.ask = ask(`slow stands on ${head[s]}, fast ${f === null ? 'is null' : `on ${head[f]}`}. What does that show?`, ['There is a loop', meet ? 'The fast one can only catch up in a circle.' : 'They have not met.', meet], ['There is no loop', f === null ? 'The list has an end.' : 'That is known only when fast reaches an end.', f === null], ['Nothing yet, go on', meet ? 'Meeting settles it.' : f === null ? 'The end settles it.' : 'They have neither met nor come to an end.', !meet && f !== null]);
          }
          push(o);
          if (meet) {
            push({ say: `They meet on ${head[s]}. There is a loop.`, pseudoLine: [5, 6], cppLine: [14, 15], result: true });
            return steps;
          }
        }
        push({ say: `${f === null ? 'fast is null' : `fast stands on the last node, ${head[f]}`}. The list has an end, so there is no loop.`, pseudoLine: [2, 7], cppLine: [11, 18], result: false });
        return steps;
      }
    }
  ],
  slips: [
    'Comparing the fingers before the first move.',
    'Comparing values instead of nodes.',
    'Reading `fast.next.next` without testing `fast.next`.'
  ],
  quiz: [
    {
      q: 'Could the fast finger jump over the slow one for ever?',
      choices: [
        { text: 'It cannot', why: 'The gap shrinks by exactly one node per round, so it becomes $0$ at some point.', right: true },
        { text: 'It can, in loops of odd length', why: 'The length does not matter, for the gap shrinks one by one.' },
        { text: 'It can, in short loops', why: 'In short loops they meet even sooner.' }
      ]
    },
    {
      q: 'Where do the fingers meet?',
      choices: [
        { text: 'Somewhere in the loop', why: 'Not always where the loop begins.', right: true },
        { text: 'Always at the start of the loop', why: 'Finding that takes a second part.' },
        { text: 'At the head', why: 'Only if the head belongs to the loop.' }
      ]
    },
    {
      q: 'Can a linked list have two loops?',
      choices: [
        { text: 'It cannot', why: 'Each node has one arrow, so a loop is never left again.', right: true },
        { text: 'It can', why: 'For a second loop, a node would need two ways on.' },
        { text: 'Only if it is long', why: 'The length does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Without a loop, about $n / 2$ rounds. With one, the fingers meet before the slow one has gone round once.',
    space: '$O(1)$',
    spaceExplain: 'Two fingers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/detect-a-loop-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/detect-cycle-linked-list'
  }
};
