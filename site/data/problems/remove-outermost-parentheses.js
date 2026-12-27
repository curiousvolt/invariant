// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure peel(s):',
  '  answer = ""',
  '  depth = 0',
  '  for each c in s:',
  '    if c == ")":',
  '      depth = depth - 1',
  '    if depth > 0:',
  '      answer = answer + c',
  '    if c == "(":',
  '      depth = depth + 1',
  '  return answer'
];

export default {
  slug: 'remove-outermost-parentheses',
  topic: 'strings',
  title: 'Remove Outermost Parentheses',
  summary: 'A text of brackets, all with their partners, is made of several closed groups in a row. Remove the outer pair of each group. `(()())(())` becomes `()()()`.',
  defaultInput: { s: '(()())(())' },
  extraInputs: [{ s: '()' }, { s: '()()' }, { s: '((()))' }],
  makeInput() {
    let s = '';
    let depth = 0;
    const n = 4 + Math.floor(Math.random() * 2);
    for (let opened = 0; s.length < 2 * n;) {
      if (opened < n && (depth === 0 || Math.random() < 0.55)) { s += '('; opened++; depth++; }
      else { s += ')'; depth--; }
    }
    return { s };
  },
  expected({ s }) {
    // cut the text into closed groups and drop the first and last bracket of each
    let out = '';
    for (let from = 0; from < s.length;) {
      let to = from + 1;
      while (s.slice(from, to).split('(').length !== s.slice(from, to).split(')').length) to++;
      out += s.slice(from + 1, to - 1);
      from = to;
    }
    return out;
  },
  cppTest: [
    '#include <cstdlib>',
    'string make(int n) {',
    '  if (n == 0) return "";',
    '  int k = rand() % n;',
    '  return "(" + make(k) + ")" + make(n - 1 - k);',
    '}',
    'int main() {',
    '  if (peel("(()())(())") != "()()()" || peel("") != "") return 1;',
    '  for (int t = 0; t < 1000; ++t) {',
    '    string s, want;',
    '    for (int g = rand() % 4; g > 0; --g) { string in = make(rand() % 6); s += "(" + in + ")"; want += in; }',
    '    if (peel(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Which brackets are outer ones? A single number tells you, at every place.',
    uses: [
      { title: 'Formulas', detail: 'A program that tidies formulas removes brackets that do nothing.' },
      { title: 'Nested lists', detail: 'Files with lists inside lists are read the same way: count how deep you are.' }
    ]
  },
  story: {
    title: 'Steps down and up',
    text: 'Think of each opening bracket as a step down into a cellar and each closing one as a step up. The street has depth $0$. The first step down from the street belongs to an outer bracket, and so does the last step up to the street. All other steps happen while you are already below. So keep one number, the depth, and copy only the brackets that you meet inside a group.'
  },
  guessFirst: {
    question: 'In `(())()`, which brackets are outer ones?',
    choices: ['The first and the last of the text', 'Positions $0$, $3$, $4$ and $5$', 'Positions $1$ and $2$'],
    correctIndex: 1,
    explanation: 'There are two groups, `(())` and `()`. Each has its own outer pair.'
  },
  onlyOneNote: 'You could put open brackets on a stack. But only their number matters, so one number does the same job.',
  approaches: [
    {
      id: 'count-the-depth',
      name: 'Count the depth',
      wasteful: null,
      idea: 'Walk through the text and keep the number of open brackets. Copy a bracket only if it stands inside another pair.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'string peel(const string& s) {',
        '    string answer;',
        '    int depth = 0;',
        '    for (char c : s) {',
        "        if (c == ')') {",
        '            depth--;',
        '        }',
        '        if (depth > 0) {',
        '            answer += c;',
        '        }',
        "        if (c == '(') {",
        '            depth++;',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When is an opening bracket an outer one?',
          answer: 'When no other bracket is open at that moment.',
          choices: [
            { text: 'When nothing is open before it', why: 'Then it begins a new group.', right: true },
            { text: 'When it is the first of the whole text', why: 'Later groups have outer brackets too.' },
            { text: 'When a closing one follows', why: 'That says nothing about what is around it.' }
          ],
          code: ['copy every bracket that stands inside another pair'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Read one bracket, decide, update the depth.',
          choices: [
            { text: 'One look at each bracket', why: 'The depth carries all you need from earlier.', right: true },
            { text: 'Search the partner of each bracket', why: 'You need not know the partner, only how deep you are.' },
            { text: 'Remove one pair and start again', why: 'One walk is enough for all groups.' }
          ],
          code: ['for each bracket:', '  copy it if it stands inside a pair'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'An opening bracket comes. What do you do first?',
          answer: 'Decide whether to copy it. Only then count it.',
          choices: [
            { text: 'Decide, then raise the depth', why: 'What counts is how many were open before it.', right: true },
            { text: 'Raise the depth, then decide', why: 'Then every opening bracket would seem to be inside a pair.' },
            { text: 'Copy it in any case', why: 'Outer ones must go.' }
          ],
          code: ['for each bracket:', '  closing: count it off first', '  copy it if something is still open', '  opening: count it now'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The depth and the new text.',
          choices: [
            { text: '`depth` and `answer`', why: 'The depth is the number of brackets still open.', right: true },
            { text: 'The start of every group', why: 'Depth $0$ already shows where groups begin.' },
            { text: 'All open brackets', why: 'They are all alike, so their number is enough.' }
          ],
          code: [...plan.slice(0, 4), '    closing: count off; copy c if depth > 0; opening: count', '  return answer'],
          added: [1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'A closing bracket brings the depth from $1$ to $0$. Copy it?',
          answer: 'It is left out, since it closes the group.',
          choices: [
            { text: 'Leave it out', why: 'At depth $0$ nothing is around it any more.', right: true },
            { text: 'Copy it', why: 'It is the partner of an outer bracket.' },
            { text: 'Copy it only at the end of the text', why: 'Its place in the text does not matter.' }
          ],
          code: plan,
          added: [4, 5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does `()()` become?',
          answer: 'An empty text, because all its brackets are outer ones.',
          choices: [
            { text: 'An empty text', why: 'Each group is just an outer pair.', right: true },
            { text: '`()`', why: 'Both pairs are outer ones.' },
            { text: '`)(`', why: 'That would treat the text as one group.' }
          ],
          code: plan,
          added: [1, 2, 10]
        }
      ],
      generateSteps({ s }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const steps = [];
        const kept = [];
        let depth = 0;
        let asks = 0;
        const push = (o) => steps.push({ items, sorted: [...kept], trays: [{ label: 'answer', items: kept.map((i) => ({ id: i, val: s[i] })), active: [] }], vars: { depth }, ...o });
        push({ say: 'Nothing is open. The depth is 0.', pseudoLine: [1, 2], cppLine: [4, 5] });
        [...s].forEach((c, i) => {
          const at = { active: [i], pointers: { c: i } };
          const inside = c === ')' ? depth - 1 > 0 : depth > 0;
          if (asks < 4 && (i < 2 || !inside)) {
            asks++;
            push({ say: `Position ${i} is "${c}". Before it, ${depth} ${depth === 1 ? 'bracket is' : 'brackets are'} open.`, ...at, pseudoLine: 3, cppLine: 6,
              ask: ask(`${depth} ${depth === 1 ? 'bracket is' : 'brackets are'} open, and "${c}" comes. What do you do?`,
                ['Copy it', inside ? 'Another pair is still around it.' : 'Nothing is around it.', inside],
                ['Leave it out', inside ? 'It stands inside another pair, so it must stay.' : c === '(' ? 'It begins a new group.' : 'It closes the group.', !inside],
                ['Take the last copied one away', 'Every earlier bracket has been decided already.']) });
          }
          if (c === ')') {
            depth--;
            push({ say: `A closing bracket. The depth is now ${depth}.`, ...at, pseudoLine: [4, 5], cppLine: [7, 8] });
          }
          if (depth > 0) kept.push(i);
          push({ say: depth > 0 ? `Depth ${depth}: it stands inside a pair. Copy it.` : 'Depth 0: it is an outer bracket. Leave it out.', ...at, pseudoLine: depth > 0 ? [6, 7] : 6, cppLine: depth > 0 ? [10, 11] : 10 });
          if (c === '(') {
            depth++;
            push({ say: `An opening bracket. The depth is now ${depth}.`, ...at, pseudoLine: [8, 9], cppLine: [13, 14] });
          }
        });
        const answer = kept.map((i) => s[i]).join('');
        push({ say: answer ? `The new text is ${answer}.` : 'Every bracket was an outer one. The new text is empty.', pseudoLine: 10, cppLine: 17, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Raising the depth before the decision for an opening bracket. Then the outer one is copied.',
    'Removing only the first and the last bracket of the whole text.',
    'Lowering the depth after the decision for a closing bracket.'
  ],
  quiz: [
    {
      q: 'What does `(()())` become?',
      choices: [
        { text: '`()()`', why: 'One group loses its outer pair.', right: true },
        { text: '`(())`', why: 'The two inner pairs stand side by side, not inside each other.' },
        { text: 'An empty text', why: 'Only outer brackets go.' }
      ]
    },
    {
      q: 'The text has $k$ groups. How many brackets are removed?',
      choices: [
        { text: '$2k$', why: 'One outer pair for each group.', right: true },
        { text: '$2$', why: 'That holds only for one group.' },
        { text: '$k$', why: 'Each pair has two brackets.' }
      ]
    },
    {
      q: 'When does a new group begin?',
      choices: [
        { text: 'Whenever the depth is $0$ and an opening bracket comes', why: 'Then all brackets before it are closed.', right: true },
        { text: 'Whenever an opening bracket comes', why: 'Many of them stand inside a group.' },
        { text: 'Whenever two closing ones follow each other', why: 'The group may still go on.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each bracket is read once.',
    space: '$O(1)$',
    spaceExplain: 'One number besides the new text.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/remove-outermost-parentheses',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/remove-outermost-parentheses'
  }
};
