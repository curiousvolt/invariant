// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure walk(num, target, i, text, value, last, out):',
  '  if i == length of num:',
  '    if value == target:',
  '      append text to out',
  '    return',
  '  for j from i to length of num - 1:',
  '    if j > i and num[i] == "0":',
  '      break',
  '    x = number made of the digits i to j',
  '    if i == 0:',
  '      walk(num, target, j + 1, x, x, x, out)',
  '    else:',
  '      walk(num, target, j + 1, text + "+" + x, value + x, x, out)',
  '      walk(num, target, j + 1, text + "-" + x, value - x, -x, out)',
  '      walk(num, target, j + 1, text + "*" + x, value - last + last * x, last * x, out)',
  'out = empty list',
  'walk(num, target, 0, "", 0, 0, out)'
];

export default {
  slug: 'expression-add-operators',
  topic: 'recursion',
  title: 'Expression Add Operators',
  summary: 'Between the digits of a text you may put `+`, `-` or `*`, or nothing, so that digits form a longer number. Find all formulas whose value is the target. A number with more than one digit must not begin with $0$. As usual, `*` goes before `+` and `-`.',
  defaultInput: { num: '123', target: 6 },
  extraInputs: [{ num: '105', target: 5 }, { num: '7', target: 7 }, { num: '00', target: 0 }, { num: '23', target: 9 }],
  makeInput() {
    const num = Array.from({ length: 3 }, () => Math.floor(Math.random() * 6)).join('');
    const [a, b, c] = [...num].map(Number);
    return { num, target: [a + b + c, a * b + c, a - b * c, a + b - c][Math.floor(Math.random() * 4)] };
  },
  expected({ num, target }) {
    // write down every filling of the gaps and work it out: first the products, then the sums
    const out = [];
    for (let pick = 0; pick < 4 ** (num.length - 1); pick++) {
      let text = num[0];
      for (let i = 1; i < num.length; i++) text += ['', '+', '-', '*'][Math.floor(pick / 4 ** (i - 1)) % 4] + num[i];
      if (/(^|[-+*])0\d/.test(text)) continue;
      const value = text.replaceAll('-', '+-').split('+').reduce((s, part) => s + part.split('*').reduce((p, x) => p * Number(x), 1), 0);
      if (value === target) out.push(text);
    }
    // the order of the calls: shorter first numbers first, then + before - before *
    const keys = (t) => t.match(/[-+*]?\d+/g).flatMap((p) => [p.replace(/^[-+*]/, '').length, '+-*'.indexOf(p[0])]);
    return out.sort((a, b) => { const [x, y] = [keys(a), keys(b)]; const i = x.findIndex((v, t) => v !== y[t]); return i < 0 ? 0 : x[i] - y[i]; });
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'long long work(const string& t) {',
    '  long long sum = 0, prod = 1;',
    "  char op = '+';",
    '  size_t i = 0;',
    '  int sign = 1;',
    '  while (i < t.size()) {',
    '    long long x = 0;',
    "    while (i < t.size() && t[i] >= '0' && t[i] <= '9') x = x * 10 + (t[i++] - '0');",
    "    if (op == '*') prod *= x; else { if (i > 0) { sum += sign * prod * (op != 'x'); } prod = x; sign = op == '-' ? -1 : 1; }",
    "    op = i < t.size() ? t[i++] : 'x';",
    '  }',
    '  return sum + sign * prod - 1;',
    '}',
    'int main() {',
    '  if (work("2+3*4-5") != 9) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    string num;',
    "    for (int i = 1 + rand() % 5; i > 0; --i) num += char('0' + rand() % 10);",
    '    int gaps = num.size() - 1, all = 1;',
    '    for (int i = 0; i < gaps; ++i) all *= 4;',
    '    long long target = rand() % 41 - 10;',
    '    vector<string> want;',
    '    for (int m = 0; m < all; ++m) {',
    '      string s(1, num[0]);',
    '      bool ok = true;',
    '      int y = m;',
    '      size_t from = 0;',
    '      for (int i = 1; i <= gaps; ++i, y /= 4) {',
    '        if (y % 4) { s += "+-*"[y % 4 - 1]; from = s.size(); }',
    "        else if (s[from] == '0') ok = false;",
    '        s += num[i];',
    '      }',
    '      if (ok && work(s) == target) want.push_back(s);',
    '    }',
    '    vector<string> got = formulas(num, target);',
    '    sort(got.begin(), got.end());',
    '    sort(want.begin(), want.end());',
    '    if (got != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Adding is easy to undo. The trouble starts when a `*` comes after a `+`.',
    uses: [
      { title: 'Number puzzles', detail: 'Put signs between the digits so that the result is right.' },
      { title: 'Correcting the last step', detail: 'Keeping the last part apart lets you change it later without working everything out again.' }
    ]
  },
  story: {
    title: 'Remember the last part',
    text: 'You have $1 + 2$, which is $3$, and the next step is `* 3`. The value is not $3 \\cdot 3$, because the $3$ belongs only to the $2$: $1 + 2 \\cdot 3 = 7$. So keep the last part, here $2$, beside the value. For a `*`, take the last part away, multiply it, and add it again: $3 - 2 + 2 \\cdot 3 = 7$. After a `-`, the last part is negative, and the same rule works.'
  },
  guessFirst: {
    question: 'The formula so far is `5+4`, with the value $9$ and the last part $4$. What is the value after `*2`?',
    choices: ['$18$', '$13$', '$17$'],
    correctIndex: 1,
    explanation: '$9 - 4 + 4 \\cdot 2 = 13$. Only the $4$ is multiplied.'
  },
  onlyOneNote: 'You could write down every formula and work each one out at the end. That does the same sums again and again, for many formulas begin alike.',
  approaches: [
    {
      id: 'keep-the-last-part',
      name: 'Keep the value and the last part',
      wasteful: null,
      idea: 'Cut off the next number and try `+`, `-` and `*` in front of it. Carry the value along, and beside it the last part, so that a `*` can correct it.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(const string& num, long long target, int i, const string& text, long long value, long long last, vector<string>& out) {',
        '    int n = num.size();',
        '    if (i == n) {',
        '        if (value == target) {',
        '            out.push_back(text);',
        '        }',
        '        return;',
        '    }',
        '    long long x = 0;',
        '    string part;',
        '    for (int j = i; j < n; j++) {',
        "        if (j > i && num[i] == '0') {",
        '            break;',
        '        }',
        "        x = x * 10 + (num[j] - '0');",
        '        part += num[j];',
        '        if (i == 0) {',
        '            walk(num, target, j + 1, part, x, x, out);',
        '        } else {',
        '            walk(num, target, j + 1, text + "+" + part, value + x, x, out);',
        '            walk(num, target, j + 1, text + "-" + part, value - x, -x, out);',
        '            walk(num, target, j + 1, text + "*" + part, value - last + last * x, last * x, out);',
        '        }',
        '    }',
        '}',
        '',
        'vector<string> formulas(const string& num, long long target) {',
        '    vector<string> out;',
        '    walk(num, target, 0, "", 0, 0, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is decided at each gap between two digits?',
          answer: 'One of the three signs, or no sign at all.',
          choices: [
            { text: '`+`, `-`, `*` or nothing', why: 'With nothing, the digits form a longer number.', right: true },
            { text: '`+`, `-` or `*`', why: 'Then `12+3` would never come up.' },
            { text: 'The order of the two digits', why: 'The digits stay where they are.' }
          ],
          code: ['fill each gap with +, -, * or nothing; keep formulas with the target value'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does one call do?',
          answer: 'It cuts off the next number and tries all signs before it.',
          choices: [
            { text: 'It chooses the next number and its sign', why: 'The rest of the digits is left to the next call.', right: true },
            { text: 'It fills all gaps at once', why: 'One gap after the other keeps it simple.' },
            { text: 'It works out one whole formula', why: 'The value grows along with the formula.' }
          ],
          code: ['walk(i, text, value):', '  for each next number x from place i:', '    go on with + x, - x and * x'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A number may have several digits. How do you get all of them?',
          answer: 'Let its end move on digit by digit.',
          choices: [
            { text: 'A loop over the end `j`', why: 'First one digit, then two, and so on.', right: true },
            { text: 'Always take one digit', why: 'Longer numbers would be missing.' },
            { text: 'Always take all digits', why: 'Then there would be no signs.' }
          ],
          code: ['walk(i, text, value):', '  for j from i to the last digit:', '    x = number made of the digits i to j', '    go on with + x, - x and * x'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is the value alone not enough?',
          answer: 'A `*` must change only the last part.',
          choices: [
            { text: 'A later `*` needs the last part', why: 'So `last` is carried along beside `value`.', right: true },
            { text: 'A later `+` needs the first number', why: 'For `+` the value is enough.' },
            { text: 'It is enough', why: 'From $3$ alone you cannot tell $1 + 2$ from $4 - 1$, but `* 2` treats them differently.' }
          ],
          code: [plan[0], '  at the end: keep the text if value == target', plan[5], plan[8], '    + : value + x, last = x;  - : value - x, last = -x', '    * : correct the last part'],
          added: [0, 1, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'What are the new value and the new last part for `* x`?',
          answer: '`value - last + last * x`, and `last * x`.',
          choices: [
            { text: 'Take `last` away, add `last * x`', why: 'The product is the new last part.', right: true },
            { text: '`value * x`', why: 'That would multiply everything before it as well.' },
            { text: '`value + last * x`', why: 'Then the old last part would still be in the value.' }
          ],
          code: [...plan.slice(0, 6), plan[8], ...plan.slice(9)],
          added: [7, 8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The digits are `105`. Why is `1*05` not allowed?',
          answer: 'A number with more than one digit must not begin with $0$.',
          choices: [
            { text: '`05` begins with $0$', why: 'After a $0$, the loop stops. The single digit $0$ is fine.', right: true },
            { text: 'A $0$ must not be used at all', why: '`1*0+5` is a proper formula.' },
            { text: 'Its value is wrong', why: 'Its value would be $5$, but the way it is written is not allowed.' }
          ],
          code: plan,
          added: [6, 7, 9, 10]
        }
      ],
      generateSteps({ num, target }) {
        const n = num.length;
        const items = [...num].map((val, id) => ({ id, val }));
        const steps = [];
        const out = [];
        const open = [];
        let asks = 0;
        const push = (v, o) => steps.push({ items, trays: [{ label: 'found', items: out.map((val) => ({ id: val, val })), active: [] }], callStack: [...open], vars: v, ...o });
        push({ target }, { say: `Fill the gaps between ${n} ${n === 1 ? 'digit' : 'digits'} so that the value is ${target}.`, pseudoLine: [15, 16], cppLine: [31, 32] });
        const walk = (i, text, value, last) => {
          open.push(text || '(start)');
          if (i === n) {
            const good = value === target;
            if (good) out.push(text);
            push({ target, value, last }, { say: good ? `${text} = ${value}. That is the target. Write it down.` : `${text} = ${value}. That is not ${target}.`, pseudoLine: good ? [1, 2, 3] : [1, 2, 4], cppLine: good ? [6, 7, 8] : [6, 7, 10] });
            open.pop();
            return;
          }
          for (let j = i; j < n; j++) {
            if (j > i && num[i] === '0') {
              push({ target, value, last }, { say: `A longer number must not begin with 0. Stop here.`, active: [i], range: [i, j], pseudoLine: [6, 7], cppLine: [15, 16] });
              break;
            }
            const part = num.slice(i, j + 1);
            const x = Number(part);
            const at = { range: [i, j], active: Array.from({ length: j - i + 1 }, (_, t) => i + t) };
            if (i === 0) {
              push({ target, value: x, last: x }, { say: `Begin with ${part}.`, ...at, pseudoLine: [8, 9, 10], cppLine: [18, 19, 20, 21] });
              walk(j + 1, part, x, x);
              continue;
            }
            push({ target, value: value + x, last: x }, { say: `Try ${text}+${part}: the value is ${value + x}.`, ...at, pseudoLine: [8, 12], cppLine: [18, 19, 23] });
            walk(j + 1, `${text}+${part}`, value + x, x);
            push({ target, value: value - x, last: x ? -x : 0 }, { say: `Try ${text}-${part}: the value is ${value - x}.`, ...at, pseudoLine: 13, cppLine: 24 });
            walk(j + 1, `${text}-${part}`, value - x, x ? -x : 0);
            const right = value - last + last * x;
            const wrong = [value * x, value + last * x, right + 1, right + 2].filter((w, t, all) => w !== right && all.indexOf(w) === t);
            if (asks < 3) {
              asks++;
              push({ target, value, last }, { say: `Now try ${text}*${part}. The value is ${value}, and its last part is ${last}.`, ...at, pseudoLine: 14, cppLine: 25,
                ask: ask(`${text} has the value ${value} and the last part ${last}. What is ${text}*${part}?`,
                  [`${right}`, `${value} - ${last < 0 ? `(${last})` : last} + ${last < 0 ? `(${last})` : last} · ${x}.`, true],
                  [`${wrong[0]}`, 'Only the last part is multiplied, and it must not be counted twice.'],
                  [`${wrong[1]}`, `Take ${last} away, then add ${last} · ${x}.`]) });
            }
            push({ target, value: right, last: last * x }, { say: `${text}*${part} has the value ${right}.`, ...at, pseudoLine: 14, cppLine: 25 });
            walk(j + 1, `${text}*${part}`, right, last * x);
          }
          open.pop();
        };
        walk(0, '', 0, 0);
        push({ target }, { say: out.length ? `${out.length} ${out.length === 1 ? 'formula has' : 'formulas have'} the value ${target}: ${out.join(', ')}.` : `No formula has the value ${target}.`, pseudoLine: 16, cppLine: 33, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Multiplying the whole value by the next number.',
    'Forgetting that the last part is negative after a `-`.',
    'Allowing numbers like `05`.'
  ],
  quiz: [
    {
      q: 'The value is $7$ and the last part is $-3$. What is the value after `*2`?',
      choices: [
        { text: '$4$', why: '$7 - (-3) + (-3) \\cdot 2 = 7 + 3 - 6$.', right: true },
        { text: '$14$', why: 'Only the last part is multiplied.' },
        { text: '$1$', why: 'The old $-3$ must be taken out first.' }
      ]
    },
    {
      q: 'A text has $n$ digits. How many ways are there to fill the gaps, at most?',
      choices: [
        { text: '$4^{n - 1}$', why: 'There are $n - 1$ gaps with four choices each.', right: true },
        { text: '$3^n$', why: '"Nothing" is a choice too, and there are only $n - 1$ gaps.' },
        { text: '$4n$', why: 'The choices multiply.' }
      ]
    },
    {
      q: 'The formula is `2*3` and `*4` comes. What is the last part before that?',
      choices: [
        { text: '$6$', why: 'A product counts as one part, so `2*3*4` becomes $6 \\cdot 4$.', right: true },
        { text: '$3$', why: 'Then $6 - 3 + 12 = 15$ would come out, and that is wrong.' },
        { text: '$2$', why: 'That is only the first factor.' }
      ]
    }
  ],
  cost: {
    time: '$O(4^n \\cdot n)$',
    timeExplain: 'There are up to $4^{n - 1}$ formulas, and each is a text with up to $2n$ characters.',
    space: '$O(n)$',
    spaceExplain: 'The waiting calls, besides the results.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/expression-add-operators',
    blog: null
  }
};
