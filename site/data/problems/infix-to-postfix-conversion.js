// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });
const rank = (c) => ({ '^': 3, '*': 2, '/': 2, '+': 1, '-': 1 })[c] || 0;

const plan = [
  'procedure toPostfix(s):',
  '  answer = empty text, ops = empty stack',
  '  for each c in s:',
  '    if c is a letter or digit: append c to answer',
  '    else if c is an opening bracket: push c onto ops',
  '    else if c is a closing bracket:',
  '      move operators from ops to answer until the opening bracket, drop it',
  '    else:',
  '      while the top of ops goes before c:',
  '        move the top of ops to answer',
  '      push c onto ops',
  '  move all that is left in ops to answer',
  '  return answer'
];

export default {
  slug: 'infix-to-postfix-conversion',
  topic: 'stacks-queues',
  title: 'Infix to Postfix Conversion',
  summary: 'In the usual way of writing, an operator stands between its two values: `a+b`. In postfix it stands behind them: `ab+`. Turn a usual expression with letters, brackets and the operators `^`, `*`, `/`, `+`, `-` into postfix.',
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
      return `${a}${power()}^`;
    };
    const chain = (next, signs) => {
      let a = next();
      while (i < s.length && signs.includes(s[i])) {
        const op = s[i++];
        a = `${a}${next()}${op}`;
      }
      return a;
    };
    const product = () => chain(power, '*/');
    const sum = () => chain(product, '+-');
    return sum();
  },
  cppTest: [
    'int main() {',
    '  vector<pair<string, string>> t = {{"a", "a"}, {"a+b", "ab+"}, {"a+b*c", "abc*+"}, {"(a+b)*c", "ab+c*"}, {"a-b-c", "ab-c-"}, {"a^b^c", "abc^^"},',
    '    {"a+b*(c^d-e)^(f+g*h)-i", "abcd^e-fgh*+^*+i-"}, {"a*b/c", "ab*c/"}, {"((a))", "a"}, {"a/(b-c)*d", "abc-/d*"}, {"a+b^c*d-e", "abc^d*+e-"}};',
    '  for (auto& [in, out] : t) if (toPostfix(in) != out) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'In postfix there are no brackets and no rules about what comes first. A machine can compute it from left to right.',
    uses: [
      { title: 'How computers read formulas', detail: 'Calculators and compilers first bring a formula into an order in which it can be computed step by step.' },
      { title: 'Waiting operators', detail: 'An operator must wait until its second value is complete. A stack is the waiting room.' }
    ]
  },
  story: {
    title: 'The waiting room for operators',
    text: 'Letters go straight to the answer, in the same order. An operator cannot follow at once, for its second value is still to come. So it waits. When the next operator arrives, ask: does the waiting one bind at least as strongly? Then its second value is complete, and it may leave. Otherwise the new one goes first, and both wait, the newer on top. An opening bracket is like a wall: nobody below it may leave until the bracket is closed.'
  },
  guessFirst: {
    question: 'What is `a+b*c` in postfix?',
    choices: ['`ab+c*`', '`abc*+`', '`abc+*`'],
    correctIndex: 1,
    explanation: 'First `b*c`, that is `bc*`. Then `a` plus this: `abc*+`.'
  },
  onlyOneNote: 'You can also set all brackets by hand and move each operator behind its closing bracket. The stack does the same without rewriting.',
  approaches: [
    {
      id: 'operator-stack',
      name: 'A stack for waiting operators',
      wasteful: null,
      idea: 'Write letters at once. Keep operators on a stack until a weaker one, a closing bracket or the end shows that their second value is complete.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <stack>',
        '#include <string>',
        '#include <vector>',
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
        '        return c != \'^\';',
        '    }',
        '    return strength(waiting) > strength(c);',
        '}',
        '',
        'string toPostfix(string s) {',
        '    string answer = "";',
        '    stack<char> ops;',
        '    for (char c : s) {',
        '        if (isalnum(c)) {',
        '            answer += c;',
        '        } else if (c == \'(\') {',
        '            ops.push(c);',
        '        } else if (c == \')\') {',
        '            while (ops.top() != \'(\') {',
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
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When may an operator be written in postfix?',
          answer: 'When both its values have been written.',
          choices: [
            { text: 'After its second value is complete', why: 'So it must wait for a while.', right: true },
            { text: 'As soon as it is read', why: 'Its second value is still missing.' },
            { text: 'At the very end', why: 'Only the last one waits that long.' }
          ],
          code: ['write letters at once, let operators wait until their second value is complete'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One sign after the other, from left to right.',
          choices: [
            { text: 'One look at each sign', why: 'The letters keep their order.', right: true },
            { text: 'One round for each strength', why: 'The stack handles all strengths in one walk.' },
            { text: 'One round for each bracket', why: 'Brackets are signs like the others.' }
          ],
          code: ['for each c in s:', '  letter: write it', '  operator or bracket: use the waiting room', 'write all that still wait'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does a closing bracket do?',
          answer: 'It lets all operators out that came after the opening one.',
          choices: [
            { text: 'All above the opening bracket leave', why: 'What is inside of the brackets is complete.', right: true },
            { text: 'It waits too', why: 'It never goes onto the stack.' },
            { text: 'Everybody leaves', why: 'Those below the opening bracket still wait for their second value.' }
          ],
          code: ['for each c in s:', '  letter: write it', '  opening bracket: push it', '  closing bracket: write operators until the opening one', '  operator: let stronger ones out first, then push it', 'write all that still wait'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why a stack for the waiting operators?',
          answer: 'The one that came last is needed first.',
          choices: [
            { text: 'The newest leaves first', why: 'It binds more strongly than the ones below it, or stands in inner brackets.', right: true },
            { text: 'The oldest leaves first', why: 'In `a+b*c` the `*` must be written first.' },
            { text: 'The order does not matter', why: 'It decides what is computed first.' }
          ],
          code: [...plan.slice(0, 7), '    else: let stronger ones out first, then push c onto ops', plan[11], plan[12]],
          added: [0, 1, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: '`-` waits and another `-` comes. Who goes first?',
          answer: 'The waiting one. `a-b-c` means `(a-b)-c`.',
          choices: [
            { text: 'The waiting one leaves', why: 'Equal strength is computed from left to right.', right: true },
            { text: 'The new one is written first', why: 'Then it would be `a-(b-c)`.' },
            { text: 'Both leave', why: 'The new one still waits for its second value.' }
          ],
          code: plan,
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which operator is the exception with equal strength?',
          answer: '`^`. `a^b^c` means `a^(b^c)`.',
          choices: [
            { text: '`^`, so the waiting one stays', why: 'Powers are computed from right to left.', right: true },
            { text: '`/`', why: '`a/b/c` is `(a/b)/c`, from left to right.' },
            { text: 'None of them', why: 'Powers are an exception.' }
          ],
          code: plan,
          added: [8, 11]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const ops = [];
        let [answer, asks] = ['', 0];
        const push = (i, o) => steps.push({ items: [...s].map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: [...s].map((_, k) => k).filter((k) => i !== null && k < i), trays: [tray('ops (top on the right)', ops, ops.length ? [ops.length - 1] : []), tray('answer', [...answer])], vars: {}, ...o });
        const before = (w, c) => w !== '(' && (rank(w) > rank(c) || (rank(w) === rank(c) && c !== '^'));
        push(null, { say: 'Nothing is written and nobody waits.', pseudoLine: 1, cppLine: [26, 27] });
        [...s].forEach((c, i) => {
          if (/[a-z]/.test(c)) {
            answer += c;
            const o = { say: `${c} is a letter. Write it at once.`, pseudoLine: [2, 3], cppLine: [28, 29, 30] };
            push(i, o);
          } else if (c === '(') {
            ops.push(c);
            push(i, { say: 'An opening bracket: put it on the stack like a wall.', pseudoLine: 4, cppLine: [31, 32] });
          } else if (c === ')') {
            const o = { say: 'A closing bracket: what is inside is complete.', pseudoLine: 5, cppLine: 33 };
            const inside = ops.slice(ops.lastIndexOf('(') + 1);
            push(i, o);
            while (ops.at(-1) !== '(') answer += ops.pop();
            ops.pop();
            push(i, { say: `${inside.length ? `Write ${[...inside].reverse().join(' and ')}, then` : 'Nobody waits inside.'} ${inside.length ? 'drop' : 'Drop'} the opening bracket.`, pseudoLine: 6, cppLine: [34, 35, 36, 38] });
          } else {
            const top = ops.at(-1);
            const go = top !== undefined && before(top, c);
            const o = { say: top === undefined ? `${c} comes. Nobody waits.` : `${c} comes. On top waits ${top === '(' ? 'the bracket' : top}.`, pseudoLine: 8, cppLine: 40 };
            if (asks < 3 && top !== undefined) {
              asks++;
              o.ask = ask(`${c} comes, and ${top === '(' ? 'an opening bracket is' : `${top} waits`} on top. What happens first?`, [`${top === '(' ? 'The bracket' : top} leaves the stack`, go ? (rank(top) > rank(c) ? `${top} binds more strongly, so its second value is complete.` : 'Both are equally strong, and the left one goes first.') : top === '(' ? 'It stays until it is closed.' : rank(top) < rank(c) ? `${c} binds more strongly and must be computed first.` : 'Powers are computed from right to left.', go], [`${c} is pushed on top`, go ? 'Then it would be computed first.' : top === '(' ? 'Inside of brackets, a new expression begins.' : rank(top) < rank(c) ? `${c} binds more strongly and must be computed first.` : 'Powers are computed from right to left.', !go], [`${c} is written at once`, 'Its second value is still missing.']);
            }
            push(i, o);
            while (ops.length && before(ops.at(-1), c)) {
              const w = ops.pop();
              answer += w;
              push(i, { say: `${w} is written, for its second value is complete.`, pseudoLine: [8, 9], cppLine: [40, 41, 42] });
            }
            ops.push(c);
            push(i, { say: `${c} waits on top.`, pseudoLine: 10, cppLine: 44 });
          }
        });
        const left = [...ops].reverse();
        const last = { say: left.length ? `The end. ${left.length === 1 ? 'One operator waits' : `${left.length} operators wait`}.` : 'The end. Nobody waits.', pseudoLine: 11, cppLine: 47 };
        if (left.length !== 1 || !asks) last.ask = left.length > 1 ? ask(`${ops.join(' ')} are on the stack, the top on the right. In which order are they written?`, [left.join(' '), 'The top leaves first.', true], [ops.join(' '), 'A stack gives the newest first.'], ['They are not needed any more', 'Then operators would be missing.']) : left.length ? ask(`${left[0]} still waits. What happens with it?`, ['It is written at the end', 'Both its values are complete now.', true], ['It is dropped', 'Then an operator would be missing.'], ['It is written in front', 'In postfix it stands behind its values.']) : ask('What is the answer?', [answer, 'All has been written.', true], ['An empty text', 'Something was written already.'], [`${answer}+`, 'There is no operator left.']);
        push(null, last);
        while (ops.length) answer += ops.pop();
        push(null, { say: left.length ? `Write ${left.join(', then ')}.` : 'Nothing is left to write.', pseudoLine: 11, cppLine: [47, 48, 49] });
        push(null, { say: `In postfix it is ${answer}.`, pseudoLine: 12, cppLine: 51, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Treating `^` like the others. With equal strength it must wait.',
    'Letting operators leave past an opening bracket.',
    'Forgetting the operators that still wait at the end.'
  ],
  quiz: [
    {
      q: 'What is `(a+b)*c` in postfix?',
      choices: [
        { text: '`ab+c*`', why: 'The bracket is computed first.', right: true },
        { text: '`abc*+`', why: 'That is `a+b*c`.' },
        { text: '`ab+*c`', why: '`*` needs `c` before it.' }
      ]
    },
    {
      q: 'Does the order of the letters change?',
      choices: [
        { text: 'It never does', why: 'Only the operators move.', right: true },
        { text: 'It does, with brackets', why: 'Letters are written as they come.' },
        { text: 'It is reversed', why: 'Nothing is turned around.' }
      ]
    },
    {
      q: 'Why does postfix need no brackets?',
      choices: [
        { text: 'The place of each operator shows what it belongs to', why: 'It always takes the last two results.', right: true },
        { text: 'All operators are equally strong there', why: 'Strength plays no role any more, for the order is fixed.' },
        { text: 'Brackets are written differently', why: 'There are none at all.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each sign is pushed and popped at most once.',
    space: '$O(n)$',
    spaceExplain: 'The stack and the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/infix-to-postfix-conversion',
    blog: null
  }
};
