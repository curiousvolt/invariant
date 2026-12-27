// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure build(text, n, out):',
  '  if length of text == n:',
  '    append text to out',
  '    return',
  '  build(text + "0", n, out)',
  '  if text is empty or its last digit is "0":',
  '    build(text + "1", n, out)',
  'out = empty list',
  'build("", n, out)'
];

export default {
  slug: 'generate-binary-strings-without-consecutive-1s',
  topic: 'recursion',
  title: 'Generate Binary Strings Without Consecutive 1s',
  summary: 'Write down all texts of $n$ digits $0$ and $1$ in which no two $1$ stand side by side.',
  defaultInput: { n: 3 },
  extraInputs: [{ n: 1 }, { n: 2 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 4) };
  },
  expected({ n }) {
    return Array.from({ length: 2 ** n }, (_, x) => x.toString(2).padStart(n, '0')).filter((t) => !t.includes('11'));
  },
  cppTest: [
    '#include <algorithm>',
    'int main() {',
    '  for (int n = 1; n <= 12; ++n) {',
    '    vector<string> want;',
    '    for (int m = 0; m < 1 << n; ++m) {',
    '      if (m & (m >> 1)) continue;',
    '      string s;',
    "      for (int b = n - 1; b >= 0; --b) s += m >> b & 1 ? '1' : '0';",
    '      want.push_back(s);',
    '    }',
    '    if (allTexts(n) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You could write down all $2^n$ texts and cross out the bad ones. Better never to write a bad one.',
    uses: [
      { title: 'Seats with distance', detail: 'A $1$ is a taken seat, a $0$ a free one. Nobody may have a direct neighbour.' },
      { title: 'Rules while building', detail: 'When a rule looks only at neighbours, it can be checked with each new part.' }
    ]
  },
  story: {
    title: 'One digit at a time',
    text: 'Write the text from left to right. A $0$ is always allowed. A $1$ is allowed only if the digit before it is not a $1$. So the last digit alone tells you what may follow. At each point go first with $0$, come back, and then go with $1$ if it is allowed. When the text has $n$ digits, write it down.'
  },
  guessFirst: {
    question: 'The text so far is `01`. What may come next?',
    choices: ['Only `0`', 'Only `1`', 'Both'],
    correctIndex: 0,
    explanation: 'After a `1`, another `1` would break the rule.'
  },
  onlyOneNote: 'Making all $2^n$ texts and testing each also works. For $n = 20$ that is about a million texts, and only $17\\,711$ of them are good.',
  approaches: [
    {
      id: 'only-allowed-digits',
      name: 'Add only digits that are allowed',
      wasteful: null,
      idea: 'Add a $0$ and go on. Then, if the last digit is not a $1$, add a $1$ and go on.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void build(const string& text, int n, vector<string>& out) {',
        '    if ((int)text.size() == n) {',
        '        out.push_back(text);',
        '        return;',
        '    }',
        '    build(text + "0", n, out);',
        "    if (text.empty() || text.back() == '0') {",
        '        build(text + "1", n, out);',
        '    }',
        '}',
        '',
        'vector<string> allTexts(int n) {',
        '    vector<string> out;',
        '    build("", n, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What decides whether a $1$ may be added?',
          answer: 'The last digit so far.',
          choices: [
            { text: 'The digit before it', why: 'The rule speaks only of neighbours.', right: true },
            { text: 'The number of $1$ so far', why: 'There may be many, only not side by side.' },
            { text: 'The first digit', why: 'It is far away from the new one.' }
          ],
          code: ['add digits one by one, never a 1 after a 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Add one digit and build the rest.',
          choices: [
            { text: 'The same step with a text longer by one', why: 'It ends when the text has $n$ digits.', right: true },
            { text: 'Count from $0$ to $2^n - 1$', why: 'That meets the bad texts too.' },
            { text: 'Swap two digits', why: 'Texts are built, not rearranged.' }
          ],
          code: ['build(text):', '  add an allowed digit and build on'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Which branches does a call open?',
          answer: 'One with a $0$, and one with a $1$ if that is allowed.',
          choices: [
            { text: 'Always the $0$, sometimes the $1$', why: 'A $0$ never breaks the rule.', right: true },
            { text: 'Always both', why: 'After a $1$, a second $1$ is not allowed.' },
            { text: 'Only one of them, by chance', why: 'All good texts are wanted.' }
          ],
          code: ['build(text):', '  build(text + "0")', '  if a 1 is allowed: build(text + "1")'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call need?',
          answer: 'The text so far.',
          choices: [
            { text: '`text`, and the list for finished ones', why: 'Its end shows what may follow and its length when to stop.', right: true },
            { text: 'All texts written so far', why: 'They are never looked at again.' },
            { text: 'The digits that are left', why: 'Both digits can be used as often as you like.' }
          ],
          code: ['build(text, n, out):', '  a full text goes to out', '  build(text + "0", n, out)', '  if a 1 is allowed: build(text + "1", n, out)', ...plan.slice(7)],
          added: [0, 1, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is a $1$ allowed?',
          answer: 'When the text is empty or ends with $0$.',
          choices: [
            { text: 'With no digit before it or a $0$', why: 'Then no two $1$ are neighbours.', right: true },
            { text: 'When the text ends with $1$', why: 'That is exactly what is forbidden.' },
            { text: 'When the text has room for two digits', why: 'A $1$ may also be the last digit.' }
          ],
          code: ['build(text, n, out):', '  a full text goes to out', ...plan.slice(4)],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text is empty. Why is this case named in the condition?',
          answer: 'An empty text has no last digit to look at.',
          choices: [
            { text: 'There is no last digit yet', why: 'Looking at it would be an error.', right: true },
            { text: 'A text must not begin with $1$', why: 'It may: `101` is good.' },
            { text: 'It is only for $n = 1$', why: 'Every text begins empty.' }
          ],
          code: plan,
          added: [1, 2, 3, 5]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const out = [];
        const open = [];
        let asks = 0;
        const push = (text, o) => steps.push({ items: [...text].map((val, id) => ({ id, val })), trays: [{ label: 'out', items: out.map((val) => ({ id: val, val })), active: [] }], callStack: [...open], vars: { n, length: text.length }, ...o });
        push('', { say: `Build all texts with ${n} ${n === 1 ? 'digit' : 'digits'}.`, pseudoLine: [7, 8], cppLine: [16, 17] });
        const build = (text) => {
          open.push(`build("${text}")`);
          if (text.length === n) {
            out.push(text);
            push(text, { say: `"${text}" is complete. Write it down.`, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
            open.pop();
            return;
          }
          push(text, { say: text ? `Add a 0 to "${text}".` : 'Begin with a 0.', pseudoLine: 4, cppLine: 9 });
          build(text + '0');
          const ok = !text || text.endsWith('0');
          const o = { say: `Back at "${text}". May a 1 come next?`, pseudoLine: 5, cppLine: 10 };
          if (asks < 4) {
            asks++;
            o.ask = ask(`${text ? `The text is "${text}"` : 'The text is still empty'}. May a 1 be added?`,
              ['It may', ok ? 'It does not follow a 1.' : 'The last digit is a 1.', ok],
              ['It may not, the last digit is a 1', ok ? 'There is no 1 at the end.' : 'Two of them would stand side by side.', !ok],
              ['It may not, the text would be too long', 'There is still room for a digit.']);
          }
          push(text, o);
          if (ok) {
            push(text, { say: text ? `Add a 1 to "${text}".` : 'Begin with a 1.', pseudoLine: 6, cppLine: 11 });
            build(text + '1');
          }
          open.pop();
        };
        build('');
        push('', { say: `There are ${out.length} such texts.`, pseudoLine: [7, 8], cppLine: 18, result: [...out] });
        return steps;
      }
    }
  ],
  slips: [
    'Looking at the last digit of an empty text.',
    'Making all texts first and sorting out the bad ones afterwards.',
    'Using one shared text and forgetting to take the last digit away again.'
  ],
  quiz: [
    {
      q: 'How many good texts have $4$ digits?',
      choices: [
        { text: '$8$', why: 'Good texts of $4$ digits end with $0$ (as many as with $3$ digits, $5$) or with $01$ (as many as with $2$ digits, $3$).', right: true },
        { text: '$16$', why: 'That counts all texts.' },
        { text: '$5$', why: 'That is the number for $3$ digits.' }
      ]
    },
    {
      q: 'In which order are the texts written down?',
      choices: [
        { text: 'By size, read as binary numbers', why: 'The $0$ branch always comes first.', right: true },
        { text: 'Those with few $1$ first', why: '`001` comes before `010` and `100`, but `101` comes after `100`: only the size decides.' },
        { text: 'By chance', why: 'The order of the calls is fixed.' }
      ]
    },
    {
      q: 'Does any call lead to a dead end, where nothing can be written down?',
      choices: [
        { text: 'None does', why: 'A $0$ can always follow, so every start can be completed.', right: true },
        { text: 'Each text that ends with $1$', why: 'A $0$ can follow it.' },
        { text: 'About half of them', why: 'Bad texts are never begun.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot F)$',
    timeExplain: '$F$ is the number of good texts. Each is built from at most $n$ calls. $F$ grows by a factor of about $1.6$ per digit.',
    space: '$O(n)$',
    spaceExplain: 'The waiting calls, besides the list of results.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/generate-binary-strings-without-consecutive-1s',
    blog: null
  }
};
