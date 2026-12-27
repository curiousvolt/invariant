// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure toPrefix(s):',
  '  parts = empty stack',
  '  for each c in s:',
  '    if c is a letter or digit: push c onto parts',
  '    else:',
  '      b = pop from parts',
  '      a = pop from parts',
  '      push c + a + b onto parts',
  '  return the only part left'
];

export default {
  slug: 'postfix-to-prefix-conversion',
  topic: 'stacks-queues',
  title: 'Postfix to Prefix Conversion',
  summary: 'In postfix each operator stands behind its two values, in prefix before them. Turn a postfix text into prefix: `ab+c*` becomes `*+abc`.',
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
    return { s: make(3 + Math.floor(Math.random() * 3)) };
  },
  expected({ s }) {
    // read from the right: an operator, then its second value, then its first
    let i = s.length - 1;
    const read = () => {
      const c = s[i--];
      if (/[a-z]/.test(c)) return c;
      const b = read();
      return `${c}${read()}${b}`;
    };
    return read();
  },
  cppTest: [
    '#include <utility>',
    '#include <vector>',
    'int main() {',
    '  vector<pair<string, string>> t = {{"a", "a"}, {"ab+", "+ab"}, {"ab+c*", "*+abc"}, {"abc*+", "+a*bc"}, {"ABC/-AK/L-*", "*-A/BC-/AKL"}, {"abc^^", "^a^bc"}};',
    '  for (auto& [in, out] : t) if (toPrefix(in) != out) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The last of the conversions, and by now you can guess the only line that is new.',
    uses: [
      { title: 'Seeing what stays', detail: 'Reading direction and the order of the pops belong to the input. The way of joining belongs to the output.' },
      { title: 'Formulas as trees', detail: 'Prefix and postfix are two walks through the same tree: node first, or node last.' }
    ]
  },
  story: {
    title: 'Two questions are enough',
    text: 'For any of these conversions ask two things. First: how is the input read? Postfix is read from the left, and the first pop gives the second value. Second: how is the output written? Prefix wants the operator, then the first value, then the second. Put both answers together, and the procedure is there. Nothing else has to be learned by heart.'
  },
  guessFirst: {
    question: 'The pile holds `+ab` and on top `c`. Now `*` comes. What is laid back?',
    choices: ['`*+abc`', '`*c+ab`', '`+abc*`'],
    correctIndex: 0,
    explanation: 'Operator first, then the lower piece, then the one on top.'
  },
  onlyOneNote: 'You could go through the usual form, but that adds brackets only to drop them again.',
  approaches: [
    {
      id: 'stack-of-parts',
      name: 'A stack of finished pieces',
      wasteful: null,
      idea: 'Walk from left to right. Push letters. For an operator pop two pieces and push them back as one, with the operator in front.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        '#include <string>',
        'using namespace std;',
        '',
        'string toPrefix(string s) {',
        '    stack<string> parts;',
        '    for (char c : s) {',
        '        if (isalnum(c)) {',
        '            parts.push(string(1, c));',
        '        } else {',
        '            string b = parts.top();',
        '            parts.pop();',
        '            string a = parts.top();',
        '            parts.pop();',
        '            parts.push(c + a + b);',
        '        }',
        '    }',
        '    return parts.top();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What happens to each operator?',
          answer: 'It moves from behind its two values to the front of them.',
          choices: [
            { text: 'It moves in front of its values', why: 'The letters keep their order.', right: true },
            { text: 'It moves between its values', why: 'That is the usual form.' },
            { text: 'It stays', why: 'Then it would still be postfix.' }
          ],
          code: ['move each operator in front of its two values'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which direction is postfix read?',
          answer: 'From the left. There the values come before their operator.',
          choices: [
            { text: 'From left to right', why: 'When an operator comes, both pieces are finished.', right: true },
            { text: 'From right to left', why: 'That is for prefix.' },
            { text: 'The direction does not matter', why: 'From the right, operators come too early.' }
          ],
          code: ['for each c in s:', '  letter: a new piece', '  operator: join two pieces'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How are the parts put together?',
          answer: 'Operator, first value, second value.',
          choices: [
            { text: '`c + a + b`', why: 'Here `c` is the operator, and it goes to the front.', right: true },
            { text: '`a + b + c`', why: 'That is postfix again.' },
            { text: '`c + b + a`', why: 'Then the values would be swapped.' }
          ],
          code: ['for each c in s:', '  letter: push c', '  operator: take two pieces a and b, push c a b'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What lies on the stack?',
          answer: 'Pieces that are in prefix already.',
          choices: [
            { text: 'Finished pieces in prefix', why: 'Joining them only needs one more sign in front.', right: true },
            { text: 'The operators seen so far', why: 'Each is used at once.' },
            { text: 'All letters, until the end', why: 'They are joined on the way.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '      take two pieces, put c in front of them, push the result', plan[8]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which value does the first pop give?',
          answer: 'The second one, for it was pushed last.',
          choices: [
            { text: 'The second value', why: 'So name it `b`.', right: true },
            { text: 'The first value', why: 'It lies one place below.' },
            { text: 'The operator', why: 'Operators are never on the stack.' }
          ],
          code: plan,
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'At an operator there is only one piece. What does that mean?',
          answer: 'The text was not a valid postfix expression.',
          choices: [
            { text: 'The input is not valid', why: 'Each operator needs two values before it.', right: true },
            { text: 'The operator is skipped', why: 'Then the answer would mean something else.' },
            { text: 'It happens at every first operator', why: 'Before it stand at least two letters.' }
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
            parts.push(c);
            push(i, { say: `${c} is a letter: a new piece.`, pseudoLine: [2, 3], cppLine: [6, 7, 8] });
            return;
          }
          const [a, b] = [parts.at(-2), parts.at(-1)];
          const made = `${c}${a}${b}`;
          const o = { say: `${c} joins the two pieces on top.`, pseudoLine: [2, 4], cppLine: [6, 9] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`${c} comes. On top lies ${b}, below it ${a}. What is laid back?`, [made, 'Operator, first value, second value.', true], [`${c}${b}${a}`, 'The lower piece came first, so it is the first value.'], [`${a}${b}${c}`, 'That is postfix. The operator must go to the front.']);
          }
          push(i, o);
          parts.splice(-2);
          push(i, { say: `Take ${b} as the second value and ${a} as the first.`, pseudoLine: [5, 6], cppLine: [10, 11, 12, 13] });
          parts.push(made);
          push(i, { say: `Lay ${made} back, with ${c} in front.`, pseudoLine: 7, cppLine: 14 });
        });
        if (!asks) push(null, { say: 'The text is over.', pseudoLine: 2, cppLine: 6, ask: ask('There is one letter and no operator. What is the answer?', [parts[0], 'A single letter is the same in every form.', true], [`+${parts[0]}`, 'There is no operator.'], ['Nothing', 'There is one piece.']) });
        push(null, { say: `One piece is left: ${parts[0]}.`, pseudoLine: 8, cppLine: 17, result: parts[0] });
        return steps;
      }
    }
  ],
  slips: [
    'Swapping the two values after popping.',
    'Reversing the text and calling it prefix. `ab-` reversed means `b-a`.',
    'Reading from the right, as for prefix.'
  ],
  quiz: [
    {
      q: 'What is `abc-+` in prefix?',
      choices: [
        { text: '`+a-bc`', why: '`bc-` becomes `-bc`, then `+` with `a` in front.', right: true },
        { text: '`-+abc`', why: 'That is `(a+b)-c`.' },
        { text: '`+-cba`', why: 'The letters keep their order.' }
      ]
    },
    {
      q: 'You turn a text into prefix and then back into postfix. What do you get?',
      choices: [
        { text: 'The same text', why: 'Each expression has just one postfix form.', right: true },
        { text: 'The text reversed', why: 'Nothing is reversed.' },
        { text: 'It depends on the operators', why: 'It holds for all of them.' }
      ]
    },
    {
      q: 'Which part of the procedure belongs to the input form?',
      choices: [
        { text: 'The direction of the walk and the order of the pops', why: 'The way of joining belongs to the output form.', right: true },
        { text: 'The way of joining', why: 'That decides what is written.' },
        { text: 'The check for letters', why: 'It is the same in all of them.' }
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
    practice: 'https://takeuforward.org/practice/dsa/postfix-to-prefix-conversion',
    blog: null
  }
};
