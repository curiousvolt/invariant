// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure toPostfix(s):',
  '  parts = empty stack',
  '  for each c in s, from the last to the first:',
  '    if c is a letter or digit: push c onto parts',
  '    else:',
  '      a = pop from parts',
  '      b = pop from parts',
  '      push a + b + c onto parts',
  '  return the only part left'
];

export default {
  slug: 'prefix-to-postfix-conversion',
  topic: 'stacks-queues',
  title: 'Prefix to Postfix Conversion',
  summary: 'In prefix each operator stands before its two values, in postfix behind them. Turn a prefix text into postfix: `*+abc` becomes `ab+c*`.',
  defaultInput: { s: '*+ab-cd' },
  extraInputs: [{ s: 'a' }, { s: '-ab' }, { s: '+a*bc' }],
  makeInput() {
    const letters = [...'abcdefgh'];
    const make = (n) => {
      if (n === 1) return letters.shift();
      const k = 1 + Math.floor(Math.random() * (n - 1));
      const left = make(k);
      return `${'+-*/^'[Math.floor(Math.random() * 5)]}${left}${make(n - k)}`;
    };
    return { s: make(3 + Math.floor(Math.random() * 3)) };
  },
  expected({ s }) {
    // read from the left: an operator, then its first value, then its second
    let i = 0;
    const read = () => {
      const c = s[i++];
      if (/[a-z]/.test(c)) return c;
      const a = read();
      return `${a}${read()}${c}`;
    };
    return read();
  },
  cppTest: [
    '#include <utility>',
    '#include <vector>',
    'int main() {',
    '  vector<pair<string, string>> t = {{"a", "a"}, {"+ab", "ab+"}, {"*+abc", "ab+c*"}, {"+a*bc", "abc*+"}, {"/-ab*+def", "ab-de+f*/"}, {"^a^bc", "abc^^"}};',
    '  for (auto& [in, out] : t) if (toPostfix(in) != out) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'From prefix to postfix without the usual form in between, and without a single bracket.',
    uses: [
      { title: 'From one tool to another', detail: 'One program writes operators first, another wants them last. A short walk translates.' },
      { title: 'The same skeleton', detail: 'All four conversions between these forms are one procedure. Only one line changes.' }
    ]
  },
  story: {
    title: 'Only the place of the operator changes',
    text: 'Think of an operation as three parts: operator, first value, second value. Prefix writes them in this order. Postfix writes first value, second value, operator. So for every operation just move the operator to the end. But the values can be operations themselves, and they must be rewritten first. If you read from the right and keep finished pieces on a stack, they always are.'
  },
  guessFirst: {
    question: 'The first value is already `ab+`, the second is `c`, and the operator is `*`. What is the postfix form?',
    choices: ['`*ab+c`', '`ab+c*`', '`cab+*`'],
    correctIndex: 1,
    explanation: 'First value, second value, operator.'
  },
  onlyOneNote: 'You could go to the usual form first and from there to postfix. That is two walks and many brackets for nothing.',
  approaches: [
    {
      id: 'stack-from-the-right',
      name: 'A stack, read from the right',
      wasteful: null,
      idea: 'Walk from right to left. Push letters. For an operator pop two pieces and push them back as one, with the operator at the end.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        '#include <string>',
        'using namespace std;',
        '',
        'string toPostfix(string s) {',
        '    stack<string> parts;',
        '    for (int i = (int)s.size() - 1; i >= 0; i--) {',
        '        char c = s[i];',
        '        if (isalnum(c)) {',
        '            parts.push(string(1, c));',
        '        } else {',
        '            string a = parts.top();',
        '            parts.pop();',
        '            string b = parts.top();',
        '            parts.pop();',
        '            parts.push(a + b + c);',
        '        }',
        '    }',
        '    return parts.top();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What moves, and what stays?',
          answer: 'Each operator moves behind its two values. The letters keep their order.',
          choices: [
            { text: 'Only operators move', why: 'From before their values to behind them.', right: true },
            { text: 'The whole text is reversed', why: '`-ab` reversed is `ba-`, and that is `b-a`.' },
            { text: 'Only letters move', why: 'Their order stays the same.' }
          ],
          code: ['move each operator behind its two values'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Why walk from the right?',
          answer: 'Then the two values are finished when their operator comes.',
          choices: [
            { text: 'The values come before their operator', why: 'So nothing has to wait.', right: true },
            { text: 'The text must be reversed anyway', why: 'It is not reversed.' },
            { text: 'From the left it is the same', why: 'There the operator comes too early.' }
          ],
          code: ['for each c in s, from the last to the first:', '  letter: a new piece', '  operator: join two pieces'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How are the parts put together?',
          answer: 'First value, second value, operator.',
          choices: [
            { text: '`a + b + c`', why: 'Here `c` is the operator, and it goes to the end.', right: true },
            { text: '`c + a + b`', why: 'That is prefix again.' },
            { text: '`a + c + b`', why: 'That is the usual form without brackets.' }
          ],
          code: ['for each c in s, from the last to the first:', '  letter: push c', '  operator: take two pieces a and b, push a b c'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What lies on the stack?',
          answer: 'Pieces that are in postfix already.',
          choices: [
            { text: 'Finished pieces in postfix', why: 'So they can be used as they are.', right: true },
            { text: 'Pieces in prefix', why: 'They are rewritten when they are joined.' },
            { text: 'Operators', why: 'They are used at once.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '      take two pieces, put c behind them, push the result', plan[8]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which one is the first value?',
          answer: 'The piece on top, for you come from the right.',
          choices: [
            { text: 'The first one popped', why: 'It stands right behind the operator in the text.', right: true },
            { text: 'The second one popped', why: 'Then the letters would change their order.' },
            { text: 'Either one', why: 'For `-` it makes a difference.' }
          ],
          code: plan,
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Do you need brackets anywhere?',
          answer: 'You do not. Neither form has any.',
          choices: [
            { text: 'Nowhere', why: 'The place of the operator settles everything.', right: true },
            { text: 'Around each piece', why: 'That is for the usual form.' },
            { text: 'Around the answer', why: 'Postfix has no brackets.' }
          ],
          code: plan,
          added: [8]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const parts = [];
        let asks = 0;
        const push = (i, o) => steps.push({ items: [...s].map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: [...s].map((_, k) => k).filter((k) => i !== null && k > i), trays: [tray('parts (top on the right)', parts, parts.length ? [parts.length - 1] : [])], vars: {}, ...o });
        push(null, { say: 'Start at the right end. There are no pieces yet.', pseudoLine: 1, cppLine: 5 });
        for (let i = s.length - 1; i >= 0; i--) {
          const c = s[i];
          if (/[a-z]/.test(c)) {
            parts.push(c);
            push(i, { say: `${c} is a letter: a new piece.`, pseudoLine: [2, 3], cppLine: [6, 7, 8, 9] });
            continue;
          }
          const [a, b] = [parts.at(-1), parts.at(-2)];
          const made = `${a}${b}${c}`;
          const o = { say: `${c} joins the two pieces on top.`, pseudoLine: [2, 4], cppLine: [6, 7, 10] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`${c} comes. On top lies ${a}, below it ${b}. What is laid back?`, [made, 'First value, second value, operator.', true], [`${b}${a}${c}`, `In the text, ${a} stands right behind the operator, so it comes first.`], [`${c}${a}${b}`, 'That is prefix. The operator must go to the end.']);
          }
          push(i, o);
          parts.splice(-2);
          push(i, { say: `Take ${a} as the first value and ${b} as the second.`, pseudoLine: [5, 6], cppLine: [11, 12, 13, 14] });
          parts.push(made);
          push(i, { say: `Lay ${made} back, with ${c} at the end.`, pseudoLine: 7, cppLine: 15 });
        }
        if (!asks) push(null, { say: 'The left end is reached.', pseudoLine: 2, cppLine: 6, ask: ask('There is one letter and no operator. What is the answer?', [parts[0], 'A single letter is the same in every form.', true], [`${parts[0]}+`, 'There is no operator.'], ['Nothing', 'There is one piece.']) });
        push(null, { say: `One piece is left: ${parts[0]}.`, pseudoLine: 8, cppLine: 18, result: parts[0] });
        return steps;
      }
    }
  ],
  slips: [
    'Just reversing the text. Then the values are swapped.',
    'Putting the operator between the values. Without brackets that has no clear meaning.',
    'Reading from the left with this stack.'
  ],
  quiz: [
    {
      q: 'What is `-+abc` in postfix?',
      choices: [
        { text: '`ab+c-`', why: '`+ab` becomes `ab+`, then `c` and the `-`.', right: true },
        { text: '`abc+-`', why: 'That is `a-(b+c)`.' },
        { text: '`cba+-`', why: 'The letters keep their order.' }
      ]
    },
    {
      q: 'How many signs has the answer?',
      choices: [
        { text: 'As many as the text', why: 'Only the places of the operators change.', right: true },
        { text: 'More, because of brackets', why: 'There are none.' },
        { text: 'Fewer', why: 'Nothing is dropped.' }
      ]
    },
    {
      q: 'Which line changes if the usual form is wanted instead?',
      choices: [
        { text: 'The one that joins the pieces', why: 'It becomes bracket, `a`, operator, `b`, bracket.', right: true },
        { text: 'The direction of the walk', why: 'It is prefix that is read, so it stays from the right.' },
        { text: 'All of them', why: 'The skeleton stays the same.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'There are $n$ signs, and joining can copy a text of length up to $n$ each time.',
    space: '$O(n)$',
    spaceExplain: 'All pieces together hold each sign once.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/prefix-to-postfix-conversion',
    blog: null
  }
};
