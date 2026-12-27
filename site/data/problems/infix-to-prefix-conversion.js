// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const rank = (c) => ({ '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 })[c] || 0;

const plan = [
  'procedure toPrefix(s):',
  '  answer = empty text, ops = empty stack',
  '  for each c in s, from the last to the first:',
  '    if c is a letter or digit: append c to answer',
  '    else if c is a closing bracket: push c onto ops',
  '    else if c is an opening bracket:',
  '      move operators from ops to answer until the closing bracket, drop it',
  '    else:',
  '      while the top of ops goes before c:',
  '        move the top of ops to answer',
  '      push c onto ops',
  '  move all that is left in ops to answer',
  '  return answer, reversed'
];

export default {
  slug: 'infix-to-prefix-conversion',
  topic: 'stacks-queues',
  title: 'Infix to Prefix Conversion',
  summary: 'In prefix an operator stands before its two values: `a+b` becomes `+ab`. Turn a usual expression with letters, brackets and the operators `^`, `*`, `/`, `+`, `-` into prefix.',
  defaultInput: { s: 'a+b*(c-d)' },
  extraInputs: [{ s: 'a' }, { s: 'a-b-c' }, { s: 'a^b^c' }, { s: '(a+b)*c' }],
  makeInput() {
    const letters = [...'abcdefgh'];
    const ops = '+-*/^';
    const make = (n) => {
      if (n === 1) return letters.shift();
      const k = 1 + Math.floor(Math.random() * (n - 1));
      const part = (m) => (m > 1 && Math.random() < 0.5 ? `(${make(m)})` : make(m));
      const left = part(k);
      return `${left}${ops[Math.floor(Math.random() * 5)]}${part(n - k)}`;
    };
    return { s: make(3 + Math.floor(Math.random() * 3)) };
  },
  expected({ s }) {
    // read the expression by its rules: sums of products of powers
    let i = 0;
    const value = () => {
      if (s[i] !== '(') return s[i++];
      i++;
      const inside = sum();
      i++;
      return inside;
    };
    const power = () => {
      const a = value();
      if (s[i] !== '^') return a;
      i++;
      return `^${a}${power()}`;
    };
    const chain = (next, signs) => {
      let a = next();
      while (i < s.length && signs.includes(s[i])) {
        const op = s[i++];
        a = `${op}${a}${next()}`;
      }
      return a;
    };
    const product = () => chain(power, '*/');
    const sum = () => chain(product, '+-');
    return sum();
  },
  cppTest: [
    '#include <utility>',
    '#include <vector>',
    'int main() {',
    '  vector<pair<string, string>> t = {{"a", "a"}, {"a+b", "+ab"}, {"a+b*c", "+a*bc"}, {"(a+b)*c", "*+abc"}, {"a-b-c", "--abc"}, {"a^b^c", "^a^bc"},',
    '    {"a*b/c", "/*abc"}, {"((a))", "a"}, {"a/(b-c)*d", "*/a-bcd"}, {"a+b^c*d-e", "-+a*^bcde"}, {"(a+b)*(c-d)", "*+ab-cd"}};',
    '  for (auto& [in, out] : t) if (toPrefix(in) != out) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You know the way to postfix. Read the expression backwards, and nearly the same procedure gives prefix.',
    uses: [
      { title: 'Operator first', detail: 'Some programming languages write everything like this: first what to do, then with what.' },
      { title: 'Using symmetry', detail: 'If a task is the mirror image of one you can solve, look into the mirror.' }
    ]
  },
  story: {
    title: 'In the mirror',
    text: 'Postfix writes the operator after its values, prefix before them. Seen from the right end, "before" is "after". So walk through the text from right to left, write letters at once, let operators wait on a stack, and turn the answer around at the end. Brackets change their roles: from the right, you meet the closing one first. And one more thing flips: with equal strength, the operator further left must now be the outer one, so the waiting one stays.'
  },
  guessFirst: {
    question: 'What is `a-b-c` in prefix? It means `(a-b)-c`.',
    choices: ['`--abc`', '`-a-bc`', '`abc--`'],
    correctIndex: 0,
    explanation: 'First `a-b`, that is `-ab`. Then minus `c`: `-` in front, `--abc`. The second one means `a-(b-c)`.'
  },
  onlyOneNote: 'You can also build the prefix text of each part on a stack of texts, as in the other conversions of this group.',
  approaches: [
    {
      id: 'from-the-right',
      name: 'Read from the right',
      wasteful: null,
      idea: 'Walk from right to left with a stack for the operators, as for postfix. Turn the answer around at the end.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <stack>',
        '#include <string>',
        'using namespace std;',
        '',
        'int strength(char c) {',
        '    if (c == \'^\') {',
        '        return 3;',
        '    }',
        '    if (c == \'*\' || c == \'/\') {',
        '        return 2;',
        '    }',
        '    if (c == \'+\' || c == \'-\') {',
        '        return 1;',
        '    }',
        '    return 0;',
        '}',
        '',
        'bool goesBefore(char waiting, char c) {',
        '    if (strength(waiting) == strength(c)) {',
        '        return c == \'^\';',
        '    }',
        '    return strength(waiting) > strength(c);',
        '}',
        '',
        'string toPrefix(string s) {',
        '    string answer = "";',
        '    stack<char> ops;',
        '    for (int i = (int)s.size() - 1; i >= 0; i--) {',
        '        char c = s[i];',
        '        if (isalnum(c)) {',
        '            answer += c;',
        '        } else if (c == \')\') {',
        '            ops.push(c);',
        '        } else if (c == \'(\') {',
        '            while (ops.top() != \')\') {',
        '                answer += ops.top();',
        '                ops.pop();',
        '            }',
        '            ops.pop();',
        '        } else {',
        '            while (!ops.empty() && goesBefore(ops.top(), c)) {',
        '                answer += ops.top();',
        '                ops.pop();',
        '            }',
        '            ops.push(c);',
        '        }',
        '    }',
        '    while (!ops.empty()) {',
        '        answer += ops.top();',
        '        ops.pop();',
        '    }',
        '    reverse(answer.begin(), answer.end());',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How is prefix related to postfix?',
          answer: 'Read from the right, the operator comes after its values again.',
          choices: [
            { text: 'It is the same idea, read from the right', why: 'So the known procedure can be used.', right: true },
            { text: 'It is postfix, reversed', why: '`ab-` reversed is `-ba`, and that is `b-a`.' },
            { text: 'They have nothing in common', why: 'Both put the operator to one side of its values.' }
          ],
          code: ['do the same as for postfix, but from right to left, and reverse at the end'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One sign after the other, starting with the last.',
          choices: [
            { text: 'One look at each sign, from the right', why: 'At the end, the answer is turned around.', right: true },
            { text: 'One look at each sign, from the left', why: 'Then operators would come too late.' },
            { text: 'Two walks, one each way', why: 'One is enough, plus the reversing.' }
          ],
          code: ['for each c in s, from the last to the first:', '  letter: write it', '  operator or bracket: use the waiting room', 'write all that still wait, then reverse the answer'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which bracket is the wall now?',
          answer: 'The closing one, for it is met first.',
          choices: [
            { text: 'The closing one goes onto the stack', why: 'The opening one ends the part inside.', right: true },
            { text: 'The opening one goes onto the stack', why: 'From the right it comes last.' },
            { text: 'Both go onto the stack', why: 'One of them ends the waiting.' }
          ],
          code: ['for each c in s, from the last to the first:', '  letter: write it', '  closing bracket: push it', '  opening bracket: write operators until the closing one', '  operator: let stronger ones out first, then push it', 'write all that still wait, then reverse the answer'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The answer, still backwards, and the waiting operators.',
          choices: [
            { text: '`answer` and `ops`', why: 'As for postfix.', right: true },
            { text: 'A reversed copy of $s$', why: 'You can just walk backwards.' },
            { text: 'The strength of each operator', why: 'It is looked up when needed.' }
          ],
          code: [...plan.slice(0, 7), '    else: let stronger ones out first, then push c onto ops', plan[11], plan[12]],
          added: [0, 1, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'From the right, `-` waits and another `-` comes, as in `a-b-c`. Does the waiting one leave?',
          answer: 'It stays. The left one is computed first, so it must be further inside.',
          choices: [
            { text: 'It stays', why: 'Only strictly stronger ones leave.', right: true },
            { text: 'It leaves', why: 'Then the result would mean `a-(b-c)`.' },
            { text: 'Both leave', why: 'The new one still needs its left value.' }
          ],
          code: plan,
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'And with `^` in `a^b^c`?',
          answer: 'There the waiting one leaves, for `b^c` is computed first.',
          choices: [
            { text: 'The waiting one leaves', why: 'The rule for equal strength is just the other way round than for postfix.', right: true },
            { text: 'The waiting one stays', why: 'Then it would mean `(a^b)^c`.' },
            { text: 'It is an error', why: 'Powers may follow each other.' }
          ],
          code: plan,
          added: [8, 11]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const ops = [];
        let [answer, asks] = ['', 0];
        const push = (i, o) => steps.push({ items: [...s].map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: [...s].map((_, k) => k).filter((k) => i !== null && k > i), trays: [tray('ops (top on the right)', ops, ops.length ? [ops.length - 1] : []), tray('answer, still backwards', [...answer])], vars: {}, ...o });
        const before = (w, c) => w !== ')' && (rank(w) > rank(c) || (rank(w) === rank(c) && c === '^'));
        push(null, { say: 'Start at the right end. Nothing is written and nobody waits.', pseudoLine: 1, cppLine: [26, 27] });
        for (let i = s.length - 1; i >= 0; i--) {
          const c = s[i];
          if (/[a-z]/.test(c)) {
            answer += c;
            push(i, { say: `${c} is a letter. Write it at once.`, pseudoLine: [2, 3], cppLine: [28, 29, 30, 31] });
          } else if (c === ')') {
            ops.push(c);
            push(i, { say: 'A closing bracket comes first here. Put it on the stack like a wall.', pseudoLine: 4, cppLine: [32, 33] });
          } else if (c === '(') {
            const inside = ops.slice(ops.lastIndexOf(')') + 1);
            push(i, { say: 'An opening bracket: what is inside is complete.', pseudoLine: 5, cppLine: 34 });
            while (ops.at(-1) !== ')') answer += ops.pop();
            ops.pop();
            push(i, { say: `${inside.length ? `Write ${[...inside].reverse().join(' and ')}, then` : 'Nobody waits inside.'} ${inside.length ? 'drop' : 'Drop'} the closing bracket.`, pseudoLine: 6, cppLine: [35, 36, 37, 39] });
          } else {
            const top = ops.at(-1);
            const go = top !== undefined && before(top, c);
            const o = { say: top === undefined ? `${c} comes. Nobody waits.` : `${c} comes. On top waits ${top === ')' ? 'the bracket' : top}.`, pseudoLine: 8, cppLine: 41 };
            if (asks < 3 && top !== undefined) {
              asks++;
              const reason = top === ')' ? 'Inside of brackets, a new expression begins.' : rank(top) > rank(c) ? `${top} binds more strongly, so it is computed first.` : rank(top) < rank(c) ? `${c} binds more strongly and is computed first.` : c === '^' ? 'Powers are computed from right to left, so the right one goes first.' : `Both are equally strong. The left one, ${c}, is computed first and must be further inside.`;
              o.ask = ask(`From the right, ${c} comes, and ${top === ')' ? 'a closing bracket is' : `${top} waits`} on top. What happens first?`, [`${top === ')' ? 'The bracket' : top} leaves the stack`, reason, go], [`${c} is pushed on top`, reason, !go], [`${c} is written at once`, 'Its left value is still missing.']);
            }
            push(i, o);
            while (ops.length && before(ops.at(-1), c)) {
              const w = ops.pop();
              answer += w;
              push(i, { say: `${w} is written, for both its values are complete.`, pseudoLine: [8, 9], cppLine: [41, 42, 43] });
            }
            ops.push(c);
            push(i, { say: `${c} waits on top.`, pseudoLine: 10, cppLine: 45 });
          }
        }
        const left = [...ops].reverse();
        push(null, { say: left.length ? `The left end is reached. ${left.length === 1 ? 'One operator waits' : `${left.length} operators wait`}.` : 'The left end is reached. Nobody waits.', pseudoLine: 11, cppLine: 48 });
        while (ops.length) answer += ops.pop();
        const result = [...answer].reverse().join('');
        const o = { say: left.length ? `Write ${left.join(', then ')}.` : 'Nothing is left to write.', pseudoLine: 11, cppLine: [48, 49, 50] };
        o.ask = result.length > 1 ? ask(`The answer reads ${answer}, still backwards. What is the prefix form?`, [result, 'Turned around, each operator stands before its values.', true], [answer, 'It was written from the right end.'], [`${result.slice(1)}${result[0]}`, 'All signs must be turned around, not only one.'], [`${answer.slice(1)}${answer[0]}`, 'All signs must be turned around, not only one.']) : ask('One letter only. What is the prefix form?', [result, 'There is no operator to move.', true], [`+${result}`, 'There is no operator.'], ['It has none', 'A single letter is an expression too.']);
        push(null, o);
        push(null, { say: `Turn it around: ${result}.`, pseudoLine: 12, cppLine: [52, 53], result });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to turn the answer around at the end.',
    'Using the rule for equal strength from postfix. Here it is the other way round.',
    'Not swapping the roles of the two brackets.'
  ],
  quiz: [
    {
      q: 'What is `(a+b)*c` in prefix?',
      choices: [
        { text: '`*+abc`', why: '`+ab` is the first value of `*`, `c` the second.', right: true },
        { text: '`+a*bc`', why: 'That is `a+b*c`.' },
        { text: '`*c+ab`', why: 'That is `c*(a+b)`.' }
      ]
    },
    {
      q: 'What does `-a-bc` mean?',
      choices: [
        { text: '`a-(b-c)`', why: 'The second value of the first `-` is `-bc`.', right: true },
        { text: '`(a-b)-c`', why: 'That is `--abc`.' },
        { text: '`(b-c)-a`', why: '`a` comes first.' }
      ]
    },
    {
      q: 'Which sign stands first in the prefix form?',
      choices: [
        { text: 'The operator that is computed last', why: 'It holds all the rest together.', right: true },
        { text: 'The operator that is computed first', why: 'It stands deep inside.' },
        { text: 'The first operator of the text', why: 'In `a+b*c-d` it is the `-`.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each sign is pushed and popped at most once, and the reversing is one walk.',
    space: '$O(n)$',
    spaceExplain: 'The stack and the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/infix-to-prefix-conversion',
    blog: null
  }
};
