export default {
  slug: 'balanced-paranthesis',
  topic: 'stacks-queues',
  title: 'Balanced Paranthesis',
  summary: 'A text contains only the brackets `( ) [ ] { }`. Is every bracket closed by one of its own kind, in the right order?',
  defaultInput: { s: '{[()]}(]' },
  extraInputs: [{ s: '' }, { s: '(' }, { s: ')' }, { s: '()[]{}' }, { s: '([)]' }],
  makeInput() {
    let s = '';
    while (s.length < 6 + 2 * Math.floor(Math.random() * 2)) {
      const at = Math.floor(Math.random() * (s.length + 1));
      s = s.slice(0, at) + ['()', '[]', '{}'][Math.floor(Math.random() * 3)] + s.slice(at);
    }
    if (Math.random() < 0.5) {
      const at = Math.floor(Math.random() * s.length);
      s = s.slice(0, at) + '()[]{}'[Math.floor(Math.random() * 6)] + s.slice(at + 1);
    }
    return { s };
  },
  expected({ s }) {
    // take out neighbouring pairs until nothing changes
    for (let before = null; before !== s; ) {
      before = s;
      s = s.replace('()', '').replace('[]', '').replace('{}', '');
    }
    return s === '';
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](string s) {',
    '    for (bool more = true; more; ) {',
    '      more = false;',
    '      for (string pair : {"()", "[]", "{}"}) { size_t at = s.find(pair); if (at != string::npos) { s.erase(at, 2); more = true; } }',
    '    }',
    '    return s.empty();',
    '  };',
    '  if (!isBalanced("()[{}()]") || isBalanced("[()")) return 1;',
    '  for (string s : {"", "(", ")", "([)]", "(((", ")))", "{[()]}", "()]"}) if (isBalanced(s) != ref(s)) return 1;',
    '  for (int t = 0; t < 600; ++t) {',
    '    string s;',
    '    for (int k = rand() % 8; k > 0; --k) { int at = rand() % (s.size() + 1); s.insert(at, rand() % 3 == 0 ? "()" : rand() % 2 ? "[]" : "{}"); }',
    '    if (!s.empty() && rand() % 2) s[rand() % s.size()] = "()[]{}"[rand() % 6];',
    '    if (!s.empty() && rand() % 5 == 0) s.pop_back();',
    '    if (isBalanced(s) != ref(s)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The bracket opened last must be closed first. Whenever you hear "last in, first out", think of a stack.',
    uses: [
      { title: 'Code editors', detail: 'The editor marks a missing bracket while you type, and a compiler checks the same thing before anything else.' },
      { title: 'Web pages', detail: 'The parts of a page are opened and closed inside each other. The browser keeps the open ones on a stack.' }
    ]
  },
  story: {
    title: 'Boxes inside boxes',
    text: 'Opening a bracket is like opening a box inside another box. Before you can close the outer one, all inner ones must be closed. So at any moment there is exactly one bracket that may close: the partner of the one opened last. Write down what you owe, always on top of the pile. When a closing bracket comes, it has to be what lies on top.'
  },
  guessFirst: {
    question: 'The text begins with `{ [ (` and all three are still open. Which closing bracket may come next?',
    choices: ['Only `)`', 'Any of the three', 'Only `}`'],
    correctIndex: 0,
    explanation: 'The round one was opened last, so it lies inside the others. The square one can be closed after it, and the curly one at the very end.'
  },
  onlyOneNote: 'You could also take out `()`, `[]` and `{}` again and again until nothing is left. That gives the right answer, but it can walk over the text many times. The stack does it in one walk.',
  approaches: [
    {
      id: 'owed-stack',
      name: 'A stack of brackets still owed',
      wasteful: null,
      idea: 'For every opening bracket, put its closing partner on a stack. Every closing bracket must be equal to the top, which is then taken off. In the end nothing may be left.',
      hasCallStack: false,
      pseudo: [
        'procedure isBalanced(s):',
        '  stack = empty list',
        '  for each c in s:',
        "    if c == '(':",
        "      append ')' to stack",
        "    else if c == '[':",
        "      append ']' to stack",
        "    else if c == '{':",
        "      append '}' to stack",
        '    else:',
        '      if stack is empty or stack[length of stack - 1] != c:',
        '        return false',
        '      stack.pop_back()',
        '  return stack is empty'
      ],
      cpp: [
        '#include <string>',
        '#include <stack>',
        'using namespace std;',
        '',
        'bool isBalanced(string s) {',
        '    stack<char> owed;',
        '    for (char c : s) {',
        "        if (c == '(') {",
        "            owed.push(')');",
        "        } else if (c == '[') {",
        "            owed.push(']');",
        "        } else if (c == '{') {",
        "            owed.push('}');",
        '        } else {',
        '            if (owed.empty() || owed.top() != c) {',
        '                return false;',
        '            }',
        '            owed.pop();',
        '        }',
        '    }',
        '    return owed.empty();',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You read the brackets from left to right. What do you have to know when a closing one comes?',
          answer: 'Which bracket was opened last and is still open. Only that one may be closed.',
          choices: [
            { text: 'Which one was opened last and is still open', why: 'It lies innermost, so it must be closed first.', right: true },
            { text: 'How many brackets are open', why: 'In `(]` the numbers fit, but the kinds do not.' },
            { text: 'Which one was opened first', why: 'That one is closed last of all.' }
          ],
          code: ['each closing bracket must fit the one opened last'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do with each bracket?',
          answer: 'An opening one is noted. A closing one is checked against the last note.',
          choices: [
            { text: 'Note opening ones, check closing ones', why: 'One walk from left to right is enough.', right: true },
            { text: 'Search for its partner further right', why: 'You would have to skip everything in between, for every bracket.' },
            { text: 'Count each kind', why: 'Then `([)]` would pass, although it is wrong.' }
          ],
          code: ['for each c in s:', '  if c opens: note it', '  if c closes: check it against the last note'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'For an opening `[`, what is handy to put on the stack?',
          answer: 'Its partner `]`. Then the check later is a plain comparison.',
          choices: [
            { text: 'The partner `]`', why: 'The closing bracket must simply be equal to the top.', right: true },
            { text: 'The position of `[`', why: 'You could look the bracket up, but nobody asks for the position.' },
            { text: 'Nothing, only a count', why: 'Then the kind is forgotten.' }
          ],
          code: ['for each c in s:', '  if c opens: put its closing partner on the stack', '  otherwise: c must be equal to the top, take it off'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which variables do you need?',
          answer: 'Only the stack of what is still owed.',
          choices: [
            { text: 'Only the stack', why: 'It holds the kinds and the order of all open brackets.', right: true },
            { text: 'The stack and a counter for each kind', why: 'The counters add nothing.' },
            { text: 'Three stacks, one for each kind', why: 'Then the order between the kinds would be lost, and `([)]` would pass.' }
          ],
          code: ['stack = empty list', 'for each c in s:', '  if c opens: append its closing partner to stack', '  otherwise: c must be equal to the top; stack.pop_back()', 'return whether nothing is owed any more'],
          added: [0, 2, 3, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'A closing bracket comes. When is the text wrong for sure?',
          answer: 'If nothing is owed at all, or if the top is a different bracket.',
          choices: [
            { text: 'If the stack is empty or the top is different', why: 'Then this bracket closes nothing, or the wrong one.', right: true },
            { text: 'Only if the top is different', why: 'With an empty stack there is no top. For `)` you must see that first.' },
            { text: 'If the stack is not empty afterwards', why: 'Outer brackets may still be open. That is fine for now.' }
          ],
          code: ['stack = empty list', 'for each c in s:', '  if c opens: append its closing partner to stack', '  else:', '    if stack is empty or stack[length of stack - 1] != c:', '      return false', '    stack.pop_back()', 'return whether nothing is owed any more'],
          added: [3, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The whole text has been read without a mistake. Is it surely balanced?',
          answer: 'Only if the stack is empty. For `((` nothing goes wrong on the way, but two brackets stay open.',
          choices: [
            { text: 'Only if the stack is empty', why: 'Whatever is left on it was never closed.', right: true },
            { text: 'It is, or it would have stopped', why: 'Missing brackets at the end cause no stop.' },
            { text: 'Only if the length is even', why: 'That is true of balanced texts, but `((` has an even length too.' }
          ],
          code: ['procedure isBalanced(s):', '  stack = empty list', '  for each c in s:', "    if c == '(':", "      append ')' to stack", "    else if c == '[':", "      append ']' to stack", "    else if c == '{':", "      append '}' to stack", '    else:', '      if stack is empty or stack[length of stack - 1] != c:', '        return false', '      stack.pop_back()', '  return stack is empty'],
          added: [0, 3, 4, 5, 6, 7, 8, 13]
        }
      ],
      generateSteps({ s }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const partner = { '(': ')', '[': ']', '{': '}' };
        const line = { '(': [[3, 4], [7, 8]], '[': [[5, 6], [9, 10]], '{': [[7, 8], [11, 12]] };
        const stack = [];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: items.map((x) => ({ ...x })), trays: [{ label: 'still owed, newest last', items: stack.map((x) => ({ id: `o${x.id}`, val: x.val })), active: stack.length ? [stack.length - 1] : [] }], vars: { owed: stack.length }, ...o });
        push({ say: s ? 'Nothing is owed yet.' : 'The text is empty.', pseudoLine: 1, cppLine: 5 });
        for (let i = 0; i < s.length; i++) {
          const c = s[i];
          if (partner[c]) {
            stack.push({ id: i, val: partner[c] });
            push({ say: `${c} opens. From now on ${partner[c]} is owed.`, pseudoLine: line[c][0], cppLine: line[c][1], active: [i] });
            continue;
          }
          const top = stack.length ? stack[stack.length - 1].val : null;
          const ok = top === c;
          if (asks < 3) {
            asks++;
            push({
              say: `${c} closes. ${stack.length ? `Still owed, newest last: ${stack.map((x) => x.val).join(' ')}` : 'Nothing is owed'}.`,
              ask: { q: `${c} comes, and ${stack.length ? `owed are ${stack.map((x) => x.val).join(' ')}, the newest last` : 'nothing is owed'}. What now?`, choices: [
                { text: 'It fits. Take the top off and go on', why: ok ? 'The top is exactly this bracket.' : top ? `The top is ${top}, not ${c}.` : 'There is no top.', right: ok },
                { text: 'The text is wrong. Stop', why: ok ? 'It is what is owed next.' : top ? `The bracket opened last needs ${top}.` : 'This bracket closes nothing.', right: !ok },
                { text: `Skip ${c} and go on`, why: 'Every bracket must have a partner.' }
              ] },
              pseudoLine: 10, cppLine: 14, active: [i]
            });
          }
          if (!ok) {
            push({ say: top ? `${top} is owed first, but ${c} came. The text is wrong.` : `${c} closes nothing. The text is wrong.`, pseudoLine: [10, 11], cppLine: [14, 15], active: [i], result: false });
            return steps;
          }
          stack.pop();
          push({ say: `${c} is what was owed. Take it off.`, pseudoLine: [10, 12], cppLine: [14, 17], active: [i] });
        }
        push({ say: stack.length ? `The text is over, but ${stack.map((x) => x.val).reverse().join(' ')} ${stack.length === 1 ? 'is' : 'are'} still owed. It is not balanced.` : 'Nothing is owed any more. The text is balanced.', pseudoLine: 13, cppLine: 20, result: stack.length === 0 });
        return steps;
      }
    }
  ],
  slips: [
    'Looking at the top of an empty stack when the text begins with a closing bracket.',
    'Returning true at the end without checking that the stack is empty.',
    'Only counting brackets. `([)]` has the right numbers and is still wrong.'
  ],
  quiz: [
    {
      q: 'Which of these texts is balanced?',
      choices: [
        { text: '`{[]()}`', why: 'Two pairs side by side inside a third one.', right: true },
        { text: '`{[(])}`', why: 'The square bracket is closed while the round one inside it is still open.' },
        { text: '`{[]()`', why: 'The curly bracket is never closed.' }
      ]
    },
    {
      q: 'What is the largest size the stack can reach for a balanced text with $10$ brackets?',
      choices: [
        { text: '$5$', why: 'Half of them open, and at best all of those come first.', right: true },
        { text: '$10$', why: 'Closing brackets are never put on the stack.' },
        { text: '$1$', why: 'That is so only if every bracket is closed at once.' }
      ]
    },
    {
      q: 'Only round brackets are allowed. What could replace the stack?',
      choices: [
        { text: 'A counter of open brackets', why: 'With one kind, only the number matters. It must never go below zero and must end at zero.', right: true },
        { text: 'A check that both kinds are equally many', why: '`)(` has one of each and is wrong.' },
        { text: 'Nothing, the stack is needed', why: 'All entries would be the same, so their number is enough.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ brackets is looked at once.',
    space: '$O(n)$',
    spaceExplain: 'If all brackets open, all of them have a partner on the stack.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/balanced-paranthesis',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/check-balanced-parentheses-using-a-stack'
  }
};
