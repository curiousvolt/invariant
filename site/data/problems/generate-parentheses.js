export default {
  slug: 'generate-parentheses',
  topic: 'recursion',
  title: 'Generate Parentheses',
  summary: 'Write down all texts made of $n$ opening and $n$ closing brackets in which every bracket has its partner. `(())` is right, `())(` is not.',
  defaultInput: { n: 3 },
  extraInputs: [{ n: 1 }, { n: 2 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ n }) {
    // write down all rows of brackets and keep the good ones
    const out = [];
    for (let pick = 0; pick < 4 ** n; pick++) {
      const text = Array.from({ length: 2 * n }, (_, i) => ((pick >> (2 * n - 1 - i)) & 1 ? ')' : '('));
      let depth = 0;
      if (text.every((x) => (depth += x === '(' ? 1 : -1) >= 0) && depth === 0) out.push(text.join(''));
    }
    return out;
  },
  cppTest: [
    '#include <set>',
    'int main() {',
    '  const int want[] = {0, 1, 2, 5, 14, 42, 132, 429, 1430};',
    '  for (int n = 1; n <= 8; ++n) {',
    '    vector<string> got = generateBrackets(n);',
    '    if ((int)got.size() != want[n]) return 1;',
    '    set<string> seen;',
    '    for (const string& s : got) {',
    '      if ((int)s.size() != 2 * n || !seen.insert(s).second) return 1;',
    '      int depth = 0;',
    '      for (char x : s) {',
    '        if (x != \'(\' && x != \')\') return 1;',
    '        depth += x == \'(\' ? 1 : -1;',
    '        if (depth < 0) return 1;',
    '      }',
    '      if (depth != 0) return 1;',
    '    }',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You could write down everything and throw most of it away. Or you never write a wrong bracket in the first place.',
    uses: [
      { title: 'Test data', detail: 'Whoever writes a program that reads formulas needs many correct ones to test it.' },
      { title: 'Pruning', detail: 'Stopping a way as soon as it cannot succeed is what makes puzzles solvable for a computer.' }
    ]
  },
  story: {
    title: 'Doors that open and close',
    text: 'You walk through a house. An opening bracket means that you enter a room, a closing one means that you leave it. You may enter a room as long as you have not used up your $n$ entries. You may leave only if you are inside a room. Follow both possibilities at each step, and each complete walk is one correct text.'
  },
  guessFirst: {
    question: 'With $n = 3$, the text so far is `(()`. Which brackets may come next?',
    choices: ['Only `)`', 'Only `(`', 'Both'],
    correctIndex: 2,
    explanation: 'Two of three opening ones are used, so one more fits. And one bracket is still open, so it may be closed.'
  },
  onlyOneNote: 'You could also write down all $4^n$ rows of brackets and test each one. For $n = 8$ these are $65536$ rows, and only $1430$ of them are right.',
  approaches: [
    {
      id: 'only-legal',
      name: 'Add only brackets that are allowed',
      wasteful: null,
      idea: 'A call knows how many brackets were opened and how many were closed. An opening one is allowed while `opened < n`. A closing one is allowed while `closed < opened`. When the text has $2n$ letters, it is ready.',
      hasCallStack: true,
      pseudo: [
        'procedure walk(opened, closed, text, n, out):',
        '  if closed == n:',
        '    append text to out',
        '    return',
        '  if opened < n:',
        '    walk(opened + 1, closed, text + "(", n, out)',
        '  if closed < opened:',
        '    walk(opened, closed + 1, text + ")", n, out)',
        'procedure generateBrackets(n):',
        '  out = empty list',
        '  walk(0, 0, "", n, out)',
        '  return out'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(int opened, int closed, string text, int n, vector<string>& out) {',
        '    if (closed == n) {',
        '        out.push_back(text);',
        '        return;',
        '    }',
        '    if (opened < n) {',
        '        walk(opened + 1, closed, text + "(", n, out);',
        '    }',
        '    if (closed < opened) {',
        '        walk(opened, closed + 1, text + ")", n, out);',
        '    }',
        '}',
        '',
        'vector<string> generateBrackets(int n) {',
        '    vector<string> out;',
        '    walk(0, 0, "", n, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you decide at each step?',
          answer: 'Which bracket comes next. Try each one that is allowed.',
          choices: [
            { text: 'Which bracket comes next', why: 'There are at most two possibilities each time.', right: true },
            { text: 'Where a whole pair is put', why: 'Then the same text could come up in several ways.' },
            { text: 'How long the text gets', why: 'It always has $2n$ letters.' }
          ],
          code: ['add one bracket at a time, and only one that is allowed'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'A bracket has been added. What remains?',
          answer: 'The same task, with a text that is one letter longer.',
          choices: [
            { text: 'The same task with a longer text', why: 'So the procedure calls itself.', right: true },
            { text: 'Checking the whole text', why: 'It never becomes wrong, so that is not needed.' },
            { text: 'The same task for $n - 1$', why: 'What is left depends on both counts, not only on $n$.' }
          ],
          code: ['walk(text):', '  try walk(text + "(")', '  try walk(text + ")")'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'After the first call comes back, do you have to take the added bracket out of the text?',
          answer: 'Here you do not. `text + "("` makes a new text, and the own one stays as it was.',
          choices: [
            { text: 'Not here, the own text was never changed', why: 'Each call gets its own copy.', right: true },
            { text: 'You do, as in "Power Set"', why: 'There all calls share one list. Here each has its own text.' },
            { text: 'You do, but only after a closing one', why: 'Both kinds are treated in the same way.' }
          ],
          code: ['walk(opened, closed, text):', '  walk(opened + 1, closed, text + "(")', '  walk(opened, closed + 1, text + ")")'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which numbers does a call need to know what is allowed?',
          answer: 'How many brackets were opened, how many were closed, and $n$.',
          choices: [
            { text: 'Opened, closed and $n$', why: 'With them you need not look at the text itself.', right: true },
            { text: 'Only the length of the text', why: '`((` and `()` have the same length, but after them different brackets are allowed.' },
            { text: 'The place of the last opening bracket', why: 'Only the counts matter.' }
          ],
          code: ['procedure walk(opened, closed, text, n, out):', '  walk(opened + 1, closed, text + "(", n, out)', '  walk(opened, closed + 1, text + ")", n, out)', 'procedure generateBrackets(n):', '  out = empty list', '  walk(0, 0, "", n, out)', '  return out'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'When may you close a bracket?',
          answer: 'Only if one is still open: `closed < opened`.',
          choices: [
            { text: '`closed < opened`', why: 'Otherwise the bracket would have no partner.', right: true },
            { text: '`closed < n`', why: 'Then `)(` could begin.' },
            { text: '`closed == opened`', why: 'Then nothing is open that could be closed.' }
          ],
          code: ['procedure walk(opened, closed, text, n, out):', '  if opened < n:', '    walk(opened + 1, closed, text + "(", n, out)', '  if closed < opened:', '    walk(opened, closed + 1, text + ")", n, out)', 'procedure generateBrackets(n):', '  out = empty list', '  walk(0, 0, "", n, out)', '  return out'],
          added: [1, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is it enough to test `closed == n` to know that the text is ready?',
          answer: 'You never close more than you opened. So with $n$ closed ones, $n$ are opened too.',
          choices: [
            { text: 'With $n$ closed there are also $n$ opened', why: 'So the text has all $2n$ letters.', right: true },
            { text: 'It is not enough, `opened` must be tested as well', why: 'It would do no harm, but it is always true then.' },
            { text: 'Because the last letter may be either bracket', why: 'The last letter is always a closing one.' }
          ],
          code: ['procedure walk(opened, closed, text, n, out):', '  if closed == n:', '    append text to out', '    return', '  if opened < n:', '    walk(opened + 1, closed, text + "(", n, out)', '  if closed < opened:', '    walk(opened, closed + 1, text + ")", n, out)', 'procedure generateBrackets(n):', '  out = empty list', '  walk(0, 0, "", n, out)', '  return out'],
          added: [1, 2, 3]
        }
      ],
      generateSteps({ n }) {
        const out = [];
        const steps = [];
        const open = [];
        let asks = 0;
        const push = (o, text, fresh) => steps.push({
          items: Array.from({ length: 2 * n }, (_, i) => ({ id: `t${i}`, val: text[i] ?? '·' })),
          active: text.length ? [text.length - 1] : [],
          trays: [{ label: 'out', items: out.map((val, id) => ({ id: `o${id}`, val })), active: fresh ? [out.length - 1] : [] }],
          callStack: open.map((t) => `walk ${t || 'start'}`),
          ...o
        });
        const visit = (opened, closed, text) => {
          open.push(text);
          const vars = { opened, closed, n };
          if (closed === n) {
            out.push(text);
            push({ say: `${text} is complete. Write it down.`, vars, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] }, text, true);
          } else {
            const canOpen = opened < n;
            const canClose = closed < opened;
            const say = canOpen && canClose ? 'Both brackets are allowed. Try the opening one first.' : canOpen ? 'Nothing is open, so only an opening bracket is allowed.' : 'All opening brackets are used. Only a closing one is allowed.';
            if (asks < 3 && text.length > 1 && n > 1) {
              asks++;
              const names = { both: 'Both', open: 'Only (', close: 'Only )' };
              const key = canOpen && canClose ? 'both' : canOpen ? 'open' : 'close';
              const whys = {
                both: canOpen ? 'Nothing is open that could be closed.' : `All ${n} opening brackets are used.`,
                open: canOpen ? 'One is still open, so it may also be closed.' : `All ${n} opening brackets are used.`,
                close: canClose ? `Only ${opened} of ${n} opening brackets are used.` : 'Nothing is open that could be closed.'
              };
              push({
                say: `The text so far is ${text}.`,
                ask: { q: `n is ${n}, and the text is ${text}. Which brackets are allowed next?`, choices: [
                  { text: names[key], why: `Opened ${opened} of ${n}, closed ${closed}.`, right: true },
                  ...['both', 'open', 'close'].filter((x) => x !== key).map((x) => ({ text: names[x], why: whys[x] }))
                ] },
                vars, pseudoLine: 1, cppLine: 5
              }, text);
            }
            push({ say: `${text ? `Text ${text}. ` : ''}${say}`, vars, pseudoLine: canOpen ? [4, 5] : [4, 6, 7], cppLine: canOpen ? [9, 10] : [9, 12, 13] }, text);
            if (canOpen) visit(opened + 1, closed, `${text}(`);
            if (canClose) {
              if (canOpen) push({ say: `Back at ${text}. Now try the closing bracket.`, vars, pseudoLine: [6, 7], cppLine: [12, 13] }, text);
              visit(opened, closed + 1, `${text})`);
            }
          }
          open.pop();
        };
        visit(0, 0, '');
        push({ say: out.length === 1 ? 'There is one correct text.' : `There are ${out.length} correct texts.`, vars: { n, found: out.length }, pseudoLine: 11, cppLine: 20, result: [...out] }, '');
        return steps;
      }
    }
  ],
  slips: [
    'Allowing a closing bracket while `closed < n`. Then `)(` comes out.',
    'Writing all rows of brackets first and testing them afterwards. That is many times more work.',
    'Sharing one text between the calls and forgetting to take the last bracket out again.'
  ],
  quiz: [
    {
      q: 'How many correct texts are there for $n = 2$?',
      choices: [
        { text: '$2$', why: '`(())` and `()()`.', right: true },
        { text: '$4$', why: 'Rows such as `())(` are wrong.' },
        { text: '$6$', why: 'That is the number of rows with two of each kind. Most are wrong.' }
      ]
    },
    {
      q: 'Which bracket can never stand at the start?',
      choices: [
        { text: 'The closing one', why: 'At the start nothing is open.', right: true },
        { text: 'The opening one', why: 'Every correct text starts with it.' },
        { text: 'It depends on $n$', why: 'For every $n$ the first one is an opening bracket.' }
      ]
    },
    {
      q: 'Can a call get stuck, with no bracket allowed and the text not complete?',
      choices: [
        { text: 'Never: if all are opened, the open ones can still be closed', why: 'So each way leads to a correct text, and no work is wasted.', right: true },
        { text: 'Often, and then it goes back', why: 'That is so for queens on a board, but not here.' },
        { text: 'Only for odd $n$', why: '$n$ counts pairs, so odd values are nothing special.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot C_n)$',
    timeExplain: '$C_n$ is the number of correct texts, $1, 2, 5, 14, 42, \\dots$ It stays below $4^n$. Each one takes about $n$ steps to write.',
    space: '$O(n^2)$',
    spaceExplain: 'Up to $2n + 1$ calls wait, and each holds its own text. The answer itself is not counted.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/generate-parentheses',
    blog: null
  }
};
