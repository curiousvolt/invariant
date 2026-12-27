// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure toInfix(s):',
  '  parts = empty stack',
  '  for each c in s, from the last to the first:',
  '    if c is a letter or digit: push c onto parts',
  '    else:',
  '      a = pop from parts',
  '      b = pop from parts',
  '      push "(" + a + c + b + ")" onto parts',
  '  return the only part left'
];

export default {
  slug: 'prefix-to-infix-conversion',
  topic: 'stacks-queues',
  title: 'Prefix to Infix Conversion',
  summary: 'In prefix each operator stands before its two values: `+ab` means `a+b`. Turn a prefix text into the usual form, with brackets around each operation: `*+abc` becomes `((a+b)*c)`.',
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
    return { s: make(3 + Math.floor(Math.random() * 2)) };
  },
  expected({ s }) {
    // read from the left: an operator, then its first value, then its second
    let i = 0;
    const read = () => {
      const c = s[i++];
      if (/[a-z]/.test(c)) return c;
      const a = read();
      return `(${a}${c}${read()})`;
    };
    return read();
  },
  cppTest: [
    '#include <utility>',
    '#include <vector>',
    'int main() {',
    '  vector<pair<string, string>> t = {{"a", "a"}, {"+ab", "(a+b)"}, {"*+abc", "((a+b)*c)"}, {"+a*bc", "(a+(b*c))"}, {"*+PQ-MN", "((P+Q)*(M-N))"}, {"^a^bc", "(a^(b^c))"}};',
    '  for (auto& [in, out] : t) if (toInfix(in) != out) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In prefix the operator speaks before its values are there. So start reading at the other end.',
    uses: [
      { title: 'Choosing the direction', detail: 'Some tasks are hard from the left and easy from the right.' },
      { title: 'Making formulas readable', detail: 'Programs that store the operator first still have to show the usual form.' }
    ]
  },
  story: {
    title: 'Read it from the end',
    text: 'From the left, an operator comes before its values, and you would have to wait. From the right, the values come first. So walk from right to left. A letter is a finished piece and goes on the pile. An operator joins the two pieces on top. Mind the order: since you walk to the left, the piece on top was found last, so it stands further left in the text. It is the first value.'
  },
  guessFirst: {
    question: 'You read `-ab` from the right. The pile holds `b` and on top `a`. What does `-` make?',
    choices: ['`(a-b)`', '`(b-a)`', '`(-ab)`'],
    correctIndex: 0,
    explanation: 'The piece on top, `a`, stands further left, so it is the first value.'
  },
  onlyOneNote: 'Reading from the left with recursion works too: each operator asks for its first value and then for its second.',
  approaches: [
    {
      id: 'stack-from-the-right',
      name: 'A stack, read from the right',
      wasteful: null,
      idea: 'Walk from right to left. Push letters. For an operator pop two pieces, join them with brackets, and push the result.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        '#include <string>',
        'using namespace std;',
        '',
        'string toInfix(string s) {',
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
        '            parts.push("(" + a + c + b + ")");',
        '        }',
        '    }',
        '    return parts.top();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'From which side are the values there before their operator?',
          answer: 'From the right.',
          choices: [
            { text: 'From the right', why: 'In prefix, the operator stands to the left of its values.', right: true },
            { text: 'From the left', why: 'There the operator comes first.' },
            { text: 'From the middle', why: 'You would not know where to begin.' }
          ],
          code: ['read from the right and join the two latest pieces at each operator'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One sign after the other, from the last to the first.',
          choices: [
            { text: 'One look at each sign, right to left', why: 'A letter makes a piece, an operator joins two.', right: true },
            { text: 'Search for the innermost operator each time', why: 'That would take many walks.' },
            { text: 'One round per letter', why: 'The operators do the joining.' }
          ],
          code: ['for each c in s, from the last to the first:', '  letter: a new piece', '  operator: join two pieces'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does an operator do with the pile?',
          answer: 'It takes two pieces and lays one back.',
          choices: [
            { text: 'Two pieces become one', why: 'With the operator between and brackets around.', right: true },
            { text: 'It goes on the pile itself', why: 'It can be used at once.' },
            { text: 'It waits for the next letter', why: 'Its values are there already.' }
          ],
          code: ['for each c in s, from the last to the first:', '  letter: push c', '  operator: take two pieces a and b, push (a c b)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The pile of finished pieces.',
          choices: [
            { text: 'One stack of texts', why: 'The newest pieces are needed first.', right: true },
            { text: 'Two stacks', why: 'Operators never wait here.' },
            { text: 'The reversed text', why: 'Walking backwards is enough.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '      take two pieces, join them with c, push the result', plan[8]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which piece is the first value: the one popped first or second?',
          answer: 'The one popped first.',
          choices: [
            { text: 'The first one popped', why: 'It was found last, so it stands right behind the operator.', right: true },
            { text: 'The second one popped', why: 'That is the rule for postfix, read from the left.' },
            { text: 'The longer one', why: 'The length says nothing.' }
          ],
          code: plan,
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text is a single letter. What comes out?',
          answer: 'The letter itself, without brackets.',
          choices: [
            { text: 'Just the letter', why: 'Brackets come only with an operator.', right: true },
            { text: 'The letter in brackets', why: 'Nothing was joined.' },
            { text: 'An error', why: 'One piece is left, as it should be.' }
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
          const made = `(${a}${c}${b})`;
          const o = { say: `${c} joins the two pieces on top.`, pseudoLine: [2, 4], cppLine: [6, 7, 10] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`${c} comes. On top lies ${a}, below it ${b}. What is laid back?`, [made, 'You read from the right, so the piece on top stands further left.', true], [`(${b}${c}${a})`, `In the text, ${a} stands right behind the operator, so it comes first.`], [`(${c}${a}${b})`, 'In the usual form, the operator stands between.']);
          }
          push(i, o);
          parts.splice(-2);
          push(i, { say: `Take ${a} as the first value and ${b} as the second.`, pseudoLine: [5, 6], cppLine: [11, 12, 13, 14] });
          parts.push(made);
          push(i, { say: `Lay ${made} back.`, pseudoLine: 7, cppLine: 15 });
        }
        if (!asks) push(null, { say: 'The left end is reached.', pseudoLine: 2, cppLine: 6, ask: ask('There is one letter and no operator. What is the answer?', [parts[0], 'A single letter stays as it is.', true], [`(${parts[0]})`, 'Brackets come only with an operator.'], ['Nothing', 'There is one piece.']) });
        push(null, { say: `One piece is left: ${parts[0]}.`, pseudoLine: 8, cppLine: 18, result: parts[0] });
        return steps;
      }
    }
  ],
  slips: [
    'Reading from the left with this stack. The operator then finds no values.',
    'Using the order of the two values from postfix.',
    'Leaving out the brackets, so that the meaning changes.'
  ],
  quiz: [
    {
      q: 'What does `-+abc` become?',
      choices: [
        { text: '`((a+b)-c)`', why: '`+ab` is the first value of `-`.', right: true },
        { text: '`(a+(b-c))`', why: 'That is `+a-bc`.' },
        { text: '`(c-(a+b))`', why: '`c` is the second value.' }
      ]
    },
    {
      q: 'Which sign is read last?',
      choices: [
        { text: 'The operator that joins the whole expression', why: 'It stands at the very front.', right: true },
        { text: 'The first letter', why: 'Before it stands at least one operator.' },
        { text: 'The innermost operator', why: 'It is used much earlier.' }
      ]
    },
    {
      q: 'Is `+ab` read from the right the same as `ab+` read from the left?',
      choices: [
        { text: 'Almost: the values come in the other order', why: 'First `b`, then `a`. So the roles of the two pops are swapped.', right: true },
        { text: 'Exactly the same', why: 'Then `-ab` would become `(b-a)`.' },
        { text: 'It has nothing in common', why: 'In both, the values come before the operator.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'There are $n$ signs, and joining can copy a text of length up to about $n$ each time.',
    space: '$O(n)$',
    spaceExplain: 'All pieces together hold each sign once, plus the brackets.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/prefix-to-infix-conversion',
    blog: null
  }
};
