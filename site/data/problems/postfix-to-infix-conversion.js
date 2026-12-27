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
  '  for each c in s:',
  '    if c is a letter or digit: push c onto parts',
  '    else:',
  '      b = pop from parts',
  '      a = pop from parts',
  '      push "(" + a + c + b + ")" onto parts',
  '  return the only part left'
];

export default {
  slug: 'postfix-to-infix-conversion',
  topic: 'stacks-queues',
  title: 'Postfix to Infix Conversion',
  summary: 'In postfix each operator stands behind its two values: `ab+` means `a+b`. Turn a postfix text into the usual form, with brackets around each operation: `ab+c*` becomes `((a+b)*c)`.',
  defaultInput: { s: 'ab+cd-*' },
  extraInputs: [{ s: 'a' }, { s: 'ab-' }, { s: 'abc*+' }],
  makeInput() {
    const letters = [...'abcdefgh'];
    const make = (n) => {
      if (n === 1) return letters.shift();
      const k = 1 + Math.floor(Math.random() * (n - 1));
      const left = make(k);
      return `${left}${make(n - k)}${'+-*/^'[Math.floor(Math.random() * 5)]}`;
    };
    return { s: make(3 + Math.floor(Math.random() * 2)) };
  },
  expected({ s }) {
    // read from the right: an operator, then its second value, then its first
    let i = s.length - 1;
    const read = () => {
      const c = s[i--];
      if (/[a-z]/.test(c)) return c;
      const b = read();
      return `(${read()}${c}${b})`;
    };
    return read();
  },
  cppTest: [
    '#include <utility>',
    '#include <vector>',
    'int main() {',
    '  vector<pair<string, string>> t = {{"a", "a"}, {"ab+", "(a+b)"}, {"ab+c*", "((a+b)*c)"}, {"abc*+", "(a+(b*c))"}, {"ab-de+f*/", "((a-b)/((d+e)*f))"}, {"abc^^", "(a^(b^c))"}};',
    '  for (auto& [in, out] : t) if (toInfix(in) != out) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A machine likes `ab+cd-*`. People like `(a+b)*(c-d)`. The way back is shorter than the way there.',
    uses: [
      { title: 'Showing formulas', detail: 'A calculator that stores a formula in postfix must show it to people in the usual form.' },
      { title: 'Stacks of texts', detail: 'A stack can hold whole finished pieces, not only single signs.' }
    ]
  },
  story: {
    title: 'Finished pieces on a pile',
    text: 'Read from left to right. A letter is a finished piece, so lay it on the pile. An operator joins the two pieces on top: take both, write the operator between them, put brackets around, and lay the new piece back. The one on top was laid down last, so it is the right-hand value. At the end one piece is left, and it is the whole expression.'
  },
  guessFirst: {
    question: 'The pile holds `a` and on top `b`. Now `-` comes. What is laid back?',
    choices: ['`(b-a)`', '`(a-b)`', '`(ab-)`'],
    correctIndex: 1,
    explanation: '`b` came later, so it is the second value.'
  },
  onlyOneNote: 'Reading from the right with recursion works too: each operator asks for its second value first, then for its first.',
  approaches: [
    {
      id: 'stack-of-parts',
      name: 'A stack of finished pieces',
      wasteful: null,
      idea: 'Push letters. For an operator pop two pieces, join them with brackets, and push the result.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        '#include <string>',
        'using namespace std;',
        '',
        'string toInfix(string s) {',
        '    stack<string> parts;',
        '    for (char c : s) {',
        '        if (isalnum(c)) {',
        '            parts.push(string(1, c));',
        '        } else {',
        '            string b = parts.top();',
        '            parts.pop();',
        '            string a = parts.top();',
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
          question: 'What does an operator in postfix belong to?',
          answer: 'To the two finished pieces right before it.',
          choices: [
            { text: 'The two latest pieces', why: 'They are complete by then.', right: true },
            { text: 'The two next letters', why: 'That would be prefix.' },
            { text: 'The first and the last letter', why: 'Only what stands right before it counts.' }
          ],
          code: ['join the two latest pieces at each operator'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One sign after the other, from the left.',
          choices: [
            { text: 'One look at each sign, left to right', why: 'So the values are there before their operator.', right: true },
            { text: 'One look at each sign, right to left', why: 'Then operators would come before their values.' },
            { text: 'One round per bracket', why: 'Postfix has none.' }
          ],
          code: ['for each c in s:', '  letter: a new piece', '  operator: join two pieces'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is laid back after joining?',
          answer: 'One piece: bracket, first, operator, second, bracket.',
          choices: [
            { text: 'One new piece', why: 'It is a complete value and may be joined again.', right: true },
            { text: 'Both pieces and the operator', why: 'Then nothing would be joined.' },
            { text: 'Nothing', why: 'Then the piece would be lost.' }
          ],
          code: ['for each c in s:', '  letter: push c', '  operator: take two pieces a and b, push (a c b)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the stack hold?',
          answer: 'Finished pieces of text.',
          choices: [
            { text: 'Pieces of text', why: 'Letters and joined expressions alike.', right: true },
            { text: 'Operators that wait', why: 'In postfix, an operator can be used at once.' },
            { text: 'Numbers', why: 'Nothing is computed.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '      take two pieces, join them with c, push the result', plan[8]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Two pieces are popped. Which one is the left value?',
          answer: 'The one that is popped second.',
          choices: [
            { text: 'The second one popped', why: 'It was laid down earlier, so it stands further left.', right: true },
            { text: 'The first one popped', why: 'Then `a-b` would become `b-a`.' },
            { text: 'It makes no difference', why: 'For `-`, `/` and `^` it does.' }
          ],
          code: plan,
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What must be on the stack at the end?',
          answer: 'Exactly one piece.',
          choices: [
            { text: 'One piece', why: 'Each operator turns two into one. More pieces would mean that the text was not valid.', right: true },
            { text: 'Nothing', why: 'The answer would be lost.' },
            { text: 'One piece for each letter', why: 'They have been joined.' }
          ],
          code: plan,
          added: [8]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const parts = [];
        let asks = 0;
        const push = (i, o) => steps.push({ items: [...s].map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: [...s].map((_, k) => k).filter((k) => i !== null && k < i), trays: [tray('parts (top on the right)', parts, parts.length ? [parts.length - 1] : [])], vars: {}, ...o });
        push(null, { say: 'There are no pieces yet.', pseudoLine: 1, cppLine: 5 });
        [...s].forEach((c, i) => {
          if (/[a-z]/.test(c)) {
            const o = { say: `${c} is a letter: a new piece.`, pseudoLine: [2, 3], cppLine: [6, 7, 8] };
            parts.push(c);
            push(i, o);
            return;
          }
          const [a, b] = [parts.at(-2), parts.at(-1)];
          const made = `(${a}${c}${b})`;
          const o = { say: `${c} joins the two pieces on top.`, pseudoLine: [2, 4], cppLine: [6, 9] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`${c} comes. On top lies ${b}, below it ${a}. What is laid back?`, [made, 'The lower piece came first, so it stands on the left.', true], [`(${b}${c}${a})`, 'The piece on top came later, so it stands on the right.'], [`(${a}${b}${c})`, 'In the usual form, the operator stands between.']);
          }
          push(i, o);
          parts.splice(-2);
          push(i, { say: `Take ${b} as the second value and ${a} as the first.`, pseudoLine: [5, 6], cppLine: [10, 11, 12, 13] });
          parts.push(made);
          push(i, { say: `Lay ${made} back.`, pseudoLine: 7, cppLine: 14 });
        });
        if (!asks) push(null, { say: 'The text is over.', pseudoLine: 2, cppLine: 6, ask: ask('There is one letter and no operator. What is the answer?', [parts[0], 'A single letter stays as it is.', true], [`(${parts[0]})`, 'Brackets come only with an operator.'], ['Nothing', 'There is one piece.']) });
        push(null, { say: `One piece is left: ${parts[0]}.`, pseudoLine: 8, cppLine: 17, result: parts[0] });
        return steps;
      }
    }
  ],
  slips: [
    'Mixing up the two values. The first one popped is the right one.',
    'Leaving out the brackets. `ab+c*` would become `a+b*c`, which means something else.',
    'Pushing the operator onto the stack.'
  ],
  quiz: [
    {
      q: 'What does `abc-+` become?',
      choices: [
        { text: '`(a+(b-c))`', why: '`-` joins `b` and `c`, then `+` joins `a` with that.', right: true },
        { text: '`((a-b)+c)`', why: 'The `-` takes the two latest pieces, `b` and `c`.' },
        { text: '`((a+b)-c)`', why: 'The `-` comes first.' }
      ]
    },
    {
      q: 'A valid text has $5$ letters. How many operators has it?',
      choices: [
        { text: '$4$', why: 'Each one turns two pieces into one, and one is left.', right: true },
        { text: '$5$', why: 'The last operator would find only one piece.' },
        { text: '$2$', why: 'Then three pieces would be left.' }
      ]
    },
    {
      q: 'Is `ab+-c` a valid postfix text?',
      choices: [
        { text: 'It is not', why: 'When `-` comes, there is only one piece.', right: true },
        { text: 'It is', why: 'Each operator needs two pieces before it.' },
        { text: 'Only with brackets', why: 'Postfix has no brackets.' }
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
    practice: 'https://takeuforward.org/practice/dsa/postfix-to-infix-conversion',
    blog: null
  }
};
