// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const rec = [
  'procedure carryInto(node):',
  '  if node is null:',
  '    return 1',
  '  sum = node.val + carryInto(node.next)',
  '  node.val = sum mod 10',
  '  return sum // 10',
  'procedure addOne(head):',
  '  if carryInto(head) == 1:',
  '    put a new node with 1 before head',
  '  return head'
];

const walk = [
  'procedure addOne(head):',
  '  start = helper node with 0 before head',
  '  stop = start',
  '  for each node in list:',
  '    if node.val != 9:',
  '      stop = node',
  '  stop.val = stop.val + 1',
  '  for each node behind stop:',
  '    node.val = 0',
  '  if start.val == 1:',
  '    return start',
  '  return head'
];

export default {
  slug: 'add-one-to-a-number-represented-by-ll',
  topic: 'linked-list',
  title: 'Add One to a Number Represented by LL',
  summary: 'A number is given as a linked list of digits, with the highest digit first: $1 \\to 5 \\to 9$ means $159$. Add $1$ and return the head of the new number.',
  defaultInput: { head: [1, 5, 9] },
  extraInputs: [{ head: [9, 9] }, { head: [0] }, { head: [4, 9, 9] }, { head: [1, 2, 3] }],
  makeInput() {
    const n = 2 + Math.floor(Math.random() * 3);
    return { head: Array.from({ length: n }, (_, i) => (i ? (Math.random() < 0.5 ? 9 : Math.floor(Math.random() * 10)) : 1 + Math.floor(Math.random() * 9))) };
  },
  expected({ head }) {
    return [...String(Number(head.join('')) + 1)].map(Number);
  },
  cppTest: [
    '#include <string>',
    'int main() {',
    '  for (int v = 0; v < 12000; ++v) {',
    '    string s = to_string(v), got;',
    "    ListNode* head = nullptr;",
    "    for (int i = (int)s.size() - 1; i >= 0; --i) { ListNode* q = new ListNode(s[i] - '0'); q->next = head; head = q; }",
    "    for (ListNode* q = addOne(head); q; q = q->next) got += char('0' + q->val);",
    '    if (got != to_string(v + 1)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Adding begins at the last digit, but the arrows lead away from the first one. How do you get back?',
    uses: [
      { title: 'Counters', detail: 'A mileage counter turns nines to zeros and moves the next wheel.' },
      { title: 'Working from the back', detail: 'Recursion walks to the end and does its work on the way back.' }
    ]
  },
  story: {
    title: 'The mileage counter',
    text: 'Look at the counter in a car at $1599$. One more kilometre, and the two nines turn to zeros, and the $5$ becomes a $6$: $1600$. The $1$ does not move. So the $1$ that is added goes from the back through all the nines and stops at the first digit that is not a $9$. If all digits are nines, a new $1$ appears in front.'
  },
  guessFirst: {
    question: 'Which digits change in $2399 + 1$?',
    choices: ['Only the last one', 'The last two', 'The last three'],
    correctIndex: 2,
    explanation: 'Both nines become $0$, and the $3$ becomes a $4$: $2400$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'recursion',
      name: 'Carry on the way back',
      wasteful: null,
      idea: 'Call yourself for the next node until the end. On the way back, each node adds what is carried to it and passes the rest on.',
      hasCallStack: true,
      pseudo: rec,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'int carryInto(ListNode* node) {',
        '    if (node == nullptr) {',
        '        return 1;',
        '    }',
        '    int sum = node->val + carryInto(node->next);',
        '    node->val = sum % 10;',
        '    return sum / 10;',
        '}',
        '',
        'ListNode* addOne(ListNode* head) {',
        '    if (carryInto(head) == 1) {',
        '        ListNode* node = new ListNode(1);',
        '        node->next = head;',
        '        head = node;',
        '    }',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where does the work begin?',
          answer: 'At the last digit.',
          choices: [
            { text: 'At the last node', why: 'There the $1$ is added.', right: true },
            { text: 'At the head', why: 'Whether it changes depends on all digits behind it.' },
            { text: 'At the largest digit', why: 'Places count, not sizes.' }
          ],
          code: ['go to the end, then carry the 1 back to the front'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does each node ask the next one?',
          answer: 'Do you pass a $1$ on to me?',
          choices: [
            { text: 'What is carried to me?', why: 'With that, it can work out its own new digit.', right: true },
            { text: 'What is your digit?', why: 'Only the carry matters.' },
            { text: 'How far is the end?', why: 'The distance plays no role.' }
          ],
          code: ['carryInto(node):', '  ask the next node what it carries, then add it here'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A node holds $9$, and $1$ is carried to it. What does it do?',
          answer: 'It becomes $0$ and passes on a $1$.',
          choices: [
            { text: 'Becomes $0$, passes on $1$', why: '$9 + 1 = 10$.', right: true },
            { text: 'Becomes $10$, passes on $0$', why: 'A node holds one digit.' },
            { text: 'Stays $9$, passes on $1$', why: 'The $1$ must be added here.' }
          ],
          code: ['carryInto(node):', '  sum = node.val + carryInto(node.next)', '  node.val = sum mod 10', '  return sum // 10'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What waits in each open call?',
          answer: 'Its node, until the carry comes back.',
          choices: [
            { text: 'The node itself', why: 'So the calls give you the way back that the arrows do not.', right: true },
            { text: 'All digits behind it', why: 'Only the carry comes back.' },
            { text: 'The whole number', why: 'It could be far too long.' }
          ],
          code: ['procedure carryInto(node):', '  behind the last node: 1 is carried', ...rec.slice(3, 6)],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'What does the call for `null`, behind the last node, return?',
          answer: '$1$, the one that is to be added.',
          choices: [
            { text: '$1$', why: 'So the last digit gets it as if it were carried.', right: true },
            { text: '$0$', why: 'Then nothing would be added at all.' },
            { text: 'The last digit', why: 'There is no digit behind the end.' }
          ],
          code: rec.slice(0, 6),
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The head passes on a $1$. What now?',
          answer: 'A new node with $1$ is put in front.',
          choices: [
            { text: 'Put a $1$ before the head', why: 'As in $99 + 1 = 100$.', right: true },
            { text: 'Set the head to $1$', why: 'Then $99$ would become $10$.' },
            { text: 'Ignore it', why: 'Then $99$ would become $00$.' }
          ],
          code: rec,
          added: [6, 7, 8, 9]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const n = head.length;
        const vals = [...head];
        const open = [];
        let asks = 0;
        let extra = false;
        const push = (at, o) => steps.push({ items: [], graph: { layout: 'list', nodes: [...(extra ? [{ id: 'new', val: 1, tag: 'new' }] : []), ...vals.map((val, i) => ({ id: `n${i}`, val }))], edges: [...(extra ? [{ from: 'new', to: 'n0' }] : []), ...vals.slice(1).map((_, i) => ({ from: `n${i}`, to: `n${i + 1}` }))], pointers: at >= 0 && at < n ? { node: `n${at}` } : {}, active: at >= 0 && at < n ? [`n${at}`] : [] }, callStack: [...open], vars: {}, ...o });
        const go = (i) => {
          open.push(i < n ? `carryInto(${head[i]})` : 'carryInto(null)');
          if (i === n) {
            push(i, { say: 'Behind the last node. Return 1, the one to be added.', pseudoLine: [1, 2], cppLine: [9, 10] });
            open.pop();
            return 1;
          }
          push(i, { say: `The ${head[i]} asks the next node what is carried.`, pseudoLine: 3, cppLine: 12 });
          const c = go(i + 1);
          const sum = head[i] + c;
          const o = { say: `${c} is carried to the ${head[i]}: ${head[i]} + ${c} = ${sum}.`, pseudoLine: 3, cppLine: 12 };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The digit is ${head[i]}, and ${c} is carried to it. What happens?`, [`It becomes ${sum % 10} and passes on ${Math.floor(sum / 10)}`, 'The last digit of the sum stays, the rest goes on.', true], [`It becomes ${sum % 10} and passes on ${sum > 9 ? 0 : 1}`, sum > 9 ? 'The sum has two digits.' : 'The sum has only one digit.'], [`It becomes ${sum % 10 === head[i] ? (head[i] + 1) % 10 : head[i]} and passes on ${c}`, c ? 'The carried 1 is added here.' : 'Nothing is carried, so the digit stays.']);
          }
          push(i, o);
          vals[i] = sum % 10;
          push(i, { say: `Write ${sum % 10} and pass on ${Math.floor(sum / 10)}.`, pseudoLine: [4, 5], cppLine: [13, 14] });
          open.pop();
          return Math.floor(sum / 10);
        };
        const last = go(0);
        if (last) {
          extra = true;
          push(-1, { say: 'The head passes on a 1. It gets a node of its own in front.', pseudoLine: [7, 8], cppLine: [18, 19, 20, 21] });
        }
        const result = last ? [1, ...vals] : [...vals];
        push(-1, { say: `The number is now ${result.join('')}.`, pseudoLine: 9, cppLine: 23, result });
        return steps;
      }
    },
    {
      id: 'last-non-nine',
      name: 'Find the last digit that is not 9',
      wasteful: 'Each node has a waiting call, which takes memory for every digit.',
      idea: 'The carry stops at the last digit that is not $9$. Remember it while walking. Add $1$ there and set all digits behind it to $0$.',
      hasCallStack: false,
      pseudo: walk,
      cpp: [
        'using namespace std;',
        '',
        'struct ListNode {',
        '    int val;',
        '    ListNode* next;',
        '    ListNode(int v) : val(v), next(nullptr) {}',
        '};',
        '',
        'ListNode* addOne(ListNode* head) {',
        '    ListNode* start = new ListNode(0);',
        '    start->next = head;',
        '    ListNode* stop = start;',
        '    ListNode* node = head;',
        '    while (node != nullptr) {',
        '        if (node->val != 9) {',
        '            stop = node;',
        '        }',
        '        node = node->next;',
        '    }',
        '    stop->val++;',
        '    node = stop->next;',
        '    while (node != nullptr) {',
        '        node->val = 0;',
        '        node = node->next;',
        '    }',
        '    if (start->val == 1) {',
        '        return start;',
        '    }',
        '    delete start;',
        '    return head;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Where does the carry stop?',
          answer: 'At the last digit that is not $9$.',
          choices: [
            { text: 'At the last digit that is not $9$', why: 'All digits behind it are nines and let the carry through.', right: true },
            { text: 'At the first digit that is not $9$', why: 'In $1529$, that would be the $1$.' },
            { text: 'Always at the last digit', why: 'If it is a $9$, the carry goes on.' }
          ],
          code: ['add 1 at the last digit that is not 9; nines behind it become 0'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One walk to find the place, one to write the zeros.',
          choices: [
            { text: 'Find the place, then write zeros behind it', why: 'Only at the end do you know which one was the last.', right: true },
            { text: 'Walk back from the end', why: 'Arrows lead only forwards.' },
            { text: 'Add $1$ to each digit', why: 'Only one digit grows.' }
          ],
          code: ['for each node: remember it if it is not 9', 'add 1 there', 'for each node behind it: write 0'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You meet another digit that is not $9$. What do you do?',
          answer: 'Remember this one instead.',
          choices: [
            { text: 'Replace the old place', why: 'The last one counts.', right: true },
            { text: 'Keep the old place', why: 'Then the carry would jump over a digit that can take it.' },
            { text: 'Stop walking', why: 'A later one may follow.' }
          ],
          code: ['for each node:', '  if node.val != 9: stop = node', 'stop.val = stop.val + 1', 'for each node behind stop:', '  node.val = 0'],
          added: [1, 2, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is the helper node with $0$ for?',
          answer: 'If all digits are nines, the carry stops there.',
          choices: [
            { text: 'It is a digit that is never $9$', why: 'So there is always a place where the carry stops.', right: true },
            { text: 'It counts the nines', why: 'Nothing is counted.' },
            { text: 'It marks the end of the list', why: 'It stands in front.' }
          ],
          code: [...walk.slice(0, 9), '  return the number'],
          added: [1, 2, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the helper node belong to the result?',
          answer: 'When it has become $1$.',
          choices: [
            { text: 'When it holds $1$', why: 'Then the number has one digit more.', right: true },
            { text: 'Always', why: 'A number is not written with a leading $0$.' },
            { text: 'Never', why: '$99 + 1$ needs a third digit.' }
          ],
          code: walk,
          added: [9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The number is $0$. What happens?',
          answer: '`stop` is the only digit, and it becomes $1$.',
          choices: [
            { text: 'The $0$ becomes $1$', why: '$0$ is not $9$, so the carry stops there.', right: true },
            { text: 'A new $1$ is put in front', why: 'That happens only if all digits are nines.' },
            { text: 'Nothing', why: '$0 + 1 = 1$.' }
          ],
          code: walk,
          added: [4, 6]
        }
      ],
      generateSteps({ head }) {
        const steps = [];
        const vals = [0, ...head];
        let stop = 0;
        const push = (at, from, o) => steps.push({ items: [], graph: { layout: 'list', nodes: vals.map((val, i) => ({ id: `n${i}`, val, ...(i ? {} : { tag: 'helper' }) })).slice(from), edges: vals.slice(from + 1).map((_, i) => ({ from: `n${from + i}`, to: `n${from + i + 1}` })), pointers: { ...(stop >= from ? { stop: `n${stop}` } : {}), ...(at ? { node: `n${at}` } : {}) }, active: at ? [`n${at}`] : [] }, vars: {}, ...o });
        push(0, 0, { say: 'Put a 0 in front. The carry can always stop there.', pseudoLine: [1, 2], cppLine: [9, 10, 11, 12] });
        for (let i = 1; i < vals.length; i++) {
          const nine = vals[i] === 9;
          if (!nine) stop = i;
          push(i, 0, { say: nine ? 'A 9 lets the carry through. Do not stop here.' : `${vals[i]} is not 9. The carry could stop here.`, pseudoLine: nine ? [3, 4] : [3, 4, 5], cppLine: nine ? [13, 14, 17] : [13, 14, 15, 17] });
        }
        const old = vals[stop];
        const behind = vals.length - 1 - stop;
        push(0, 0, { say: `The last digit that is not 9 is ${stop ? `the ${old}` : 'the 0 of the helper'}.`, pseudoLine: 6, cppLine: 19,
          ask: ask('Which digits change now?', [behind ? `This ${old}, and the ${behind === 1 ? '9' : `${behind} nines`} behind it` : `Only this ${old}`, behind ? 'It grows by one, and the nines become 0.' : 'Behind it there is no 9.', true], ['All digits', 'Digits before it stay as they are.'], ['None', 'One is added somewhere.']) });
        vals[stop]++;
        push(0, 0, { say: `${old} becomes ${old + 1}.`, pseudoLine: 6, cppLine: 19 });
        for (let i = stop + 1; i < vals.length; i++) {
          vals[i] = 0;
          push(i, 0, { say: 'This 9 becomes 0.', pseudoLine: [7, 8], cppLine: [21, 22, 23] });
        }
        const from = vals[0] ? 0 : 1;
        const result = vals.slice(from);
        push(0, from, { say: from ? `The helper is still 0 and is left out. The number is ${result.join('')}.` : `The helper has become 1 and belongs to the number: ${result.join('')}.`, pseudoLine: from ? [9, 11] : [9, 10], cppLine: from ? [25, 28, 29] : [25, 26], result });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the new digit when all digits are nines.',
    'Stopping at the first digit that is not $9$ instead of the last one.',
    'Setting digits to $0$ that are not behind the place where the carry stops.'
  ],
  quiz: [
    {
      q: 'Another way is to turn the list around first. What must be done at the end?',
      choices: [
        { text: 'Turn it around again', why: 'The highest digit has to be in front.', right: true },
        { text: 'Sort it', why: 'Digits must keep their places.' },
        { text: 'Nothing', why: 'The number would be written backwards.' }
      ]
    },
    {
      q: 'How many digits of $4\\,999\\,999$ change when $1$ is added?',
      choices: [
        { text: 'All seven', why: 'Six nines become zeros, and the $4$ becomes a $5$.', right: true },
        { text: 'Six', why: 'The $4$ changes too.' },
        { text: 'One', why: 'The last digit is a $9$, so the carry goes on.' }
      ]
    },
    {
      q: 'When does the result have more digits than before?',
      choices: [
        { text: 'Only when all digits are nines', why: 'Then the carry gets past the front.', right: true },
        { text: 'When the last digit is a $9$', why: 'As long as another digit is not $9$, the carry stops there.' },
        { text: 'When the first digit is a $9$', why: '$95 + 1 = 96$ still has two digits.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'At most two walks through the digits.',
    space: '$O(1)$',
    spaceExplain: 'A helper node and two arrows.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/add-one-to-a-number-represented-by-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/add-one-to-number-linked-list'
  }
};
