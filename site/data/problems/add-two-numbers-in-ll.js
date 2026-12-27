// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure add(a, b):',
  '  start = new helper node',
  '  tail = start',
  '  carry = 0',
  '  while a is not null or b is not null or carry > 0:',
  '    sum = carry',
  '    if a is not null:',
  '      sum = sum + a.val, a = a.next',
  '    if b is not null:',
  '      sum = sum + b.val, b = b.next',
  '    tail.next = new node with sum mod 10',
  '    tail = tail.next',
  '    carry = sum // 10',
  '  return start.next'
];

export default {
  slug: 'add-two-numbers-in-ll',
  topic: 'linked-list',
  title: 'Add Two Numbers in Linked List',
  summary: 'Two numbers are given as linked lists of digits, with the ones digit first: $5 \\to 3 \\to 4$ means $435$. Return their sum in the same form.',
  defaultInput: { a: [5, 3, 4], b: [7, 8] },
  extraInputs: [{ a: [0], b: [0] }, { a: [9, 9], b: [1] }, { a: [2, 4], b: [5, 1, 3] }],
  makeInput() {
    const number = () => {
      const d = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => Math.floor(Math.random() * 10));
      if (d.length > 1 && !d.at(-1)) d[d.length - 1] = 1;
      return d;
    };
    return { a: number(), b: number() };
  },
  expected({ a, b }) {
    const value = (d) => Number([...d].reverse().join(''));
    return [...String(value(a) + value(b))].reverse().map(Number);
  },
  cppTest: [
    '#include <cstdlib>',
    'ListNode* make(long long v) {',
    '  ListNode* head = new ListNode(v % 10);',
    '  ListNode* t = head;',
    '  while (v /= 10) { t->next = new ListNode(v % 10); t = t->next; }',
    '  return head;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    long long x = rand() % (t % 3 ? 100000 : 12), y = rand() % (t % 5 ? 3000 : 1000000);',
    '    ListNode* p = add(make(x), make(y));',
    '    ListNode* q = make(x + y);',
    '    while (p && q && p->val == q->val) { p = p->next; q = q->next; }',
    '    if (p || q) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'It is adding on paper, as you learned it in school. The lists even begin at the right end.',
    uses: [
      { title: 'Very large numbers', detail: 'A number with a thousand digits fits into no ordinary variable, but into a list.' },
      { title: 'Walking two lists together', detail: 'One may be shorter. Handling that well is useful in many tasks.' }
    ]
  },
  story: {
    title: 'Adding on paper',
    text: 'On paper you begin on the right: add the two ones digits, write the last digit of the sum and carry the rest to the next column. If one number is shorter, its missing digits count as $0$. At the very end a carried $1$ may be left, and it gets a column of its own. Here the ones digit is the first node, so walking from the head is just the right direction.'
  },
  guessFirst: {
    question: 'In one column stand $8$ and $7$, and $1$ was carried. What is written and what is carried?',
    choices: ['Write $6$, carry $1$', 'Write $5$, carry $1$', 'Write $16$, carry $0$'],
    correctIndex: 0,
    explanation: '$8 + 7 + 1 = 16$: write the $6$, carry the $1$.'
  },
  onlyOneNote: 'Turning the lists into ordinary numbers and adding those works only for short lists. Long ones do not fit into a variable.',
  approaches: [
    {
      id: 'column-by-column',
      name: 'Column by column',
      wasteful: null,
      idea: 'Walk both lists together. Add the two digits and the carry, hang the last digit of the sum on the result, and carry the rest.',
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
        'ListNode* add(ListNode* a, ListNode* b) {',
        '    ListNode start(0);',
        '    ListNode* tail = &start;',
        '    int carry = 0;',
        '    while (a != nullptr || b != nullptr || carry > 0) {',
        '        int sum = carry;',
        '        if (a != nullptr) {',
        '            sum += a->val;',
        '            a = a->next;',
        '        }',
        '        if (b != nullptr) {',
        '            sum += b->val;',
        '            b = b->next;',
        '        }',
        '        tail->next = new ListNode(sum % 10);',
        '        tail = tail->next;',
        '        carry = sum / 10;',
        '    }',
        '    return start.next;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you do in one column?',
          answer: 'Add both digits and what was carried.',
          choices: [
            { text: 'Digit plus digit plus carry', why: 'The last digit is written, the rest is carried on.', right: true },
            { text: 'Digit plus digit', why: 'Then what was carried would be lost.' },
            { text: 'Take the larger digit', why: 'Numbers are added, not compared.' }
          ],
          code: ['add column by column, carry what is above 9'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How long do you go on?',
          answer: 'As long as a digit or a carry is left.',
          choices: [
            { text: 'Until both lists have ended and nothing is carried', why: 'The longer number decides, and maybe one more column.', right: true },
            { text: 'Until the shorter list ends', why: 'The digits of the longer one would be missing.' },
            { text: 'Three times', why: 'Numbers can have any length.' }
          ],
          code: ['while a digit or a carry is left:', '  add one column'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The sum of a column is $14$. What happens?',
          answer: 'A node with $4$ is hung on, and $1$ is carried.',
          choices: [
            { text: 'Write $4$, carry $1$', why: '`sum mod 10` and `sum // 10`.', right: true },
            { text: 'Write $1$, carry $4$', why: 'That is the wrong way round.' },
            { text: 'Write $14$', why: 'A node holds one digit.' }
          ],
          code: ['while a digit or a carry is left:', '  sum = digit of a + digit of b + carry', '  write sum mod 10 into a new node', '  carry = sum // 10'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is the helper node `start` for?',
          answer: 'So that the first digit is hung on like all others.',
          choices: [
            { text: 'It gives the first node something to hang on', why: 'Without it, the first digit would need its own rule.', right: true },
            { text: 'It holds the carry', why: 'The carry has its own variable.' },
            { text: 'It is part of the answer', why: 'The answer begins behind it.' }
          ],
          code: [...plan.slice(0, 4), '  while a digit or a carry is left:', '    sum = carry + the digits that are there', ...plan.slice(10)],
          added: [1, 2, 3, 6, 7, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'One list has ended. What about its digits?',
          answer: 'They count as $0$: nothing is added.',
          choices: [
            { text: 'Skip it and add only the other digit', why: 'Missing digits are zeros at the front of a number.', right: true },
            { text: 'Start it again from the beginning', why: 'Then digits would be counted twice.' },
            { text: 'Stop adding', why: 'The other number goes on.' }
          ],
          code: plan,
          added: [4, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What comes out for $99 + 1$?',
          answer: '$0 \\to 0 \\to 1$, with a last node for the carry.',
          choices: [
            { text: 'Three nodes: $0, 0, 1$', why: 'After both lists have ended, a $1$ is still carried.', right: true },
            { text: 'Two nodes: $0, 0$', why: 'The carry would be lost.' },
            { text: 'Three nodes: $1, 0, 0$', why: 'The ones digit comes first.' }
          ],
          code: plan,
          added: [4, 13]
        }
      ],
      generateSteps({ a, b }) {
        const steps = [];
        const out = [];
        let carry = 0;
        let asks = 0;
        const n = Math.max(a.length, b.length);
        const tray = (label, d, i) => ({ label, items: d.map((val, id) => ({ id, val })), active: i < d.length ? [i] : [] });
        const push = (i, o) => steps.push({ items: [], graph: { layout: 'list', nodes: [{ id: 'start', val: '·', tag: 'helper' }, ...out.map((val, t) => ({ id: `n${t}`, val }))], edges: out.map((_, t) => ({ from: t ? `n${t - 1}` : 'start', to: `n${t}` })), pointers: { tail: out.length ? `n${out.length - 1}` : 'start' } }, trays: [tray('a, ones first', a, i), tray('b, ones first', b, i)], vars: { carry }, ...o });
        push(99, { say: 'Begin with a helper node. Nothing is carried.', pseudoLine: [1, 2, 3], cppLine: [9, 10, 11] });
        for (let i = 0; i < n || carry; i++) {
          const parts = [...(i < a.length ? [a[i]] : []), ...(i < b.length ? [b[i]] : []), ...(carry ? [carry] : [])];
          const sum = parts.reduce((s, x) => s + x, 0);
          const lines = { pseudoLine: [4, 5, ...(i < a.length ? [6, 7] : []), ...(i < b.length ? [8, 9] : [])], cppLine: [12, 13, ...(i < a.length ? [14, 15, 16] : []), ...(i < b.length ? [18, 19, 20] : [])] };
          const o = { say: i >= n ? 'Both lists have ended, but a 1 is still carried.' : `Add this column: ${parts.join(' + ')}${parts.length > 1 ? ` = ${sum}` : ''}.${carry ? ' The last part was carried.' : ''}`, ...lines };
          if (asks < 3 && (i === 0 || sum > 9 || i >= n)) {
            asks++;
            const [w, c] = [sum % 10, Math.floor(sum / 10)];
            o.ask = ask(`The sum of the column is ${sum}. What is written, and what is carried?`, [`Write ${w}, carry ${c}`, 'The last digit stays here, the rest goes on.', true], [`Write ${sum > 9 ? 9 : sum + 1}, carry ${c === 0 ? 1 : 0}`, 'The two parts must give the sum again.'], [sum > 9 ? `Write ${sum}, carry 0` : `Write 0, carry ${sum || 2}`, sum > 9 ? 'A node holds one digit.' : 'Only what is above 9 is carried.']);
          }
          push(i, o);
          out.push(sum % 10);
          carry = Math.floor(sum / 10);
          push(i, { say: `Hang on a node with ${sum % 10}. Carry ${carry}.`, pseudoLine: [10, 11, 12], cppLine: [22, 23, 24] });
        }
        push(99, { say: `Nothing is left. The sum is ${[...out].reverse().join('')}, with the ones digit first: ${out.join(', ')}.`, pseudoLine: 13, cppLine: 26, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the last carry, so that $99 + 1$ gives $00$.',
    'Reading a digit from a list that has ended.',
    'Returning the helper node itself.'
  ],
  quiz: [
    {
      q: 'What is the largest value that can be carried?',
      choices: [
        { text: '$1$', why: 'At most $9 + 9 + 1 = 19$ stands in a column.', right: true },
        { text: '$9$', why: 'For that, a column would need a sum of $90$.' },
        { text: '$2$', why: 'A sum of $20$ cannot be reached with two digits.' }
      ]
    },
    {
      q: 'The lists have $n$ and $m$ nodes. How many nodes can the result have at most?',
      choices: [
        { text: 'One more than the longer list', why: 'The last carry can add one column.', right: true },
        { text: '$n + m$', why: 'Columns are shared, not put one after the other.' },
        { text: 'As many as the longer list', why: '$99 + 1$ needs one more.' }
      ]
    },
    {
      q: 'What if the lists began with the highest digit?',
      choices: [
        { text: 'You would first have to turn them around', why: 'Adding must begin with the ones digit.', right: true },
        { text: 'Nothing would change', why: 'The carry goes from the ones digit upwards.' },
        { text: 'The task could not be solved', why: 'Turning around or a stack solves it.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'One round for each column, and there are at most $\\max(n, m) + 1$.',
    space: '$O(1)$',
    spaceExplain: 'A few variables, besides the list for the result.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/add-two-numbers-in-ll',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/linked-lists/add-two-numbers-linked-lists-reverse-order'
  }
};
