// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure deepest(s):',
  '  depth = 0',
  '  best = 0',
  '  for each c in s:',
  '    if c == "(":',
  '      depth = depth + 1',
  '      best = max(best, depth)',
  '    else if c == ")":',
  '      depth = depth - 1',
  '  return best'
];

export default {
  slug: 'maximum-nesting-depth-of-the-parentheses',
  topic: 'strings',
  title: 'Maximum Nesting Depth of the Parentheses',
  summary: 'A formula contains brackets, and each has its partner. How many brackets are open at the same time at the deepest place?',
  defaultInput: { s: '(1+(2*3))+((8)/4)+1' },
  extraInputs: [{ s: '1+2' }, { s: '()()' }, { s: '((()))' }],
  makeInput() {
    let s = '';
    let depth = 0;
    const digit = () => 1 + Math.floor(Math.random() * 9);
    for (let i = 0; i < 4; i++) {
      while (depth < 3 && Math.random() < 0.45) { s += '('; depth++; }
      s += digit();
      while (depth > 0 && Math.random() < 0.5) { s += ')'; depth--; }
      if (i < 3) s += '+-*'[Math.floor(Math.random() * 3)];
    }
    return { s: s + ')'.repeat(depth) };
  },
  expected({ s }) {
    // each place: opening brackets before it minus closing ones, looked up again from the start
    const open = (text) => text.split('(').length - text.split(')').length;
    return Math.max(0, ...[...s].map((_, i) => open(s.slice(0, i + 1))));
  },
  cppTest: [
    '#include <cstdlib>',
    'pair<string, int> make(int n) {',
    '  if (n == 0) return {"7", 0};',
    '  int k = rand() % n;',
    '  auto a = make(k), b = make(n - 1 - k);',
    '  return {"(" + a.first + ")+" + b.first, max(a.second + 1, b.second)};',
    '}',
    'int main() {',
    '  if (deepest("") != 0) return 1;',
    '  for (int t = 0; t < 1000; ++t) {',
    '    auto p = make(rand() % 12);',
    '    if (deepest(p.first) != p.second) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You read a formula from left to right just once. That is enough to know how deep it goes.',
    uses: [
      { title: 'Checking program text', detail: 'Tools warn when code is nested too deeply to be read easily.' },
      { title: 'How much memory is needed?', detail: 'A program that works out a formula must keep as many half-done parts as the formula is deep.' }
    ]
  },
  story: {
    title: 'The deepest floor',
    text: 'An opening bracket takes you one floor down, a closing one brings you one floor up. Everything else happens on the floor where you are. Remember the floor and the deepest floor you have been on. The deepest point can only be reached when you go down, so only then do you need to compare.'
  },
  guessFirst: {
    question: 'How deep is `(1)+((2)+(3))`?',
    choices: ['$2$', '$3$', '$4$'],
    correctIndex: 0,
    explanation: 'There are four pairs, but never more than two are open at the same time.'
  },
  onlyOneNote: 'A stack of open brackets would work too. Its height is all you would look at, and one number can hold that.',
  approaches: [
    {
      id: 'count-the-open-ones',
      name: 'Count the open brackets',
      wasteful: null,
      idea: 'Add one for each opening bracket, take one off for each closing one, and remember the largest value.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        'using namespace std;',
        '',
        'int deepest(const string& s) {',
        '    int depth = 0;',
        '    int best = 0;',
        '    for (char c : s) {',
        "        if (c == '(') {",
        '            depth++;',
        '            best = max(best, depth);',
        "        } else if (c == ')') {",
        '            depth--;',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the depth at one place of the formula?',
          answer: 'The number of brackets that are open there.',
          choices: [
            { text: 'How many brackets are opened but not yet closed', why: 'Each of them surrounds this place.', right: true },
            { text: 'How many brackets came before', why: 'Those that are closed again do not surround the place.' },
            { text: 'How many pairs the formula has', why: 'Pairs side by side do not add up to depth.' }
          ],
          code: ['the largest number of brackets open at the same time'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Read one character and update the depth.',
          choices: [
            { text: 'One step per character', why: 'The depth changes by at most one.', right: true },
            { text: 'Search the innermost pair and remove it', why: 'That works, but it reads the text many times.' },
            { text: 'Count for each place all brackets before it', why: 'The count of the place before can be used again.' }
          ],
          code: ['for each character:', '  update the depth and the best depth'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does a digit do to the depth?',
          answer: 'Nothing. Only brackets change it.',
          choices: [
            { text: 'Nothing', why: 'You stay on the same floor.', right: true },
            { text: 'It raises it by one', why: 'Only an opening bracket does that.' },
            { text: 'It sets it to $0$', why: 'The open brackets stay open.' }
          ],
          code: ['for each character:', '  opening: depth + 1, compare with the best', '  closing: depth - 1', '  anything else: nothing'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The present depth and the largest one so far.',
          choices: [
            { text: '`depth` and `best`', why: 'The depth goes down again, so the best must be kept apart.', right: true },
            { text: 'Only `depth`', why: 'At the end it is always $0$.' },
            { text: 'The places of all brackets', why: 'Their number is enough.' }
          ],
          code: [...plan.slice(0, 4), '    a bracket changes depth; best keeps the largest', '  return best'],
          added: [1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you compare with `best`?',
          answer: 'After an opening bracket was counted.',
          choices: [
            { text: 'After an opening bracket', why: 'Only then can the depth be larger than ever before.', right: true },
            { text: 'After a closing bracket', why: 'The depth has just become smaller.' },
            { text: 'Only at the end', why: 'By then the depth is $0$ again.' }
          ],
          code: plan,
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The formula has no brackets. What is the answer?',
          answer: '$0$, the start value of `best`.',
          choices: [
            { text: '$0$', why: 'Nothing is ever open.', right: true },
            { text: '$1$', why: 'The formula itself is not a pair of brackets.' },
            { text: '$-1$', why: 'Depth $0$ is a proper answer.' }
          ],
          code: plan,
          added: [1, 2, 9]
        }
      ],
      generateSteps({ s }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const steps = [];
        let [depth, best, asks] = [0, 0, 0];
        const push = (o) => steps.push({ items, vars: { depth, best }, ...o });
        push({ say: 'Nothing is open yet.', pseudoLine: [1, 2], cppLine: [5, 6] });
        [...s].forEach((c, i) => {
          const at = { active: [i], pointers: { c: i } };
          if (c === '(') {
            const more = depth + 1 > best;
            if (asks < 4) {
              asks++;
              push({ say: `"(" comes. The depth is ${depth} and the best so far is ${best}.`, ...at, pseudoLine: [3, 4], cppLine: [7, 8],
                ask: ask(`The depth is ${depth} and the best is ${best}. What happens to them at "("?`,
                  ['Only the depth grows', more ? `${depth + 1} is a new best.` : `${depth + 1} is not more than ${best}.`, !more],
                  ['Both grow', more ? 'You are deeper than ever before.' : 'You have been this deep before.', more],
                  ['Neither changes', 'One more bracket is open now.']) });
            }
            depth++;
            best = Math.max(best, depth);
            push({ say: `One floor down. The depth is ${depth}, the best is ${best}.`, ...at, pseudoLine: [4, 5, 6], cppLine: [8, 9, 10] });
          } else if (c === ')') {
            depth--;
            push({ say: `One floor up. The depth is ${depth}.`, ...at, pseudoLine: [7, 8], cppLine: [11, 12] });
          } else push({ say: `"${c}" is not a bracket. Nothing changes.`, ...at, pseudoLine: 3, cppLine: 7 });
        });
        if (!asks) push({ say: 'There was no bracket at all.', pseudoLine: 3, cppLine: 7, ask: ask('How deep is this formula?', ['0', 'Nothing was ever open.', true], ['1', 'There is no pair of brackets.'], ['It has no depth', 'Without brackets the depth is simply 0.']) });
        push({ say: `At the deepest place, ${best} ${best === 1 ? 'bracket is' : 'brackets are'} open.`, pseudoLine: 9, cppLine: 15, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Counting all pairs. Pairs side by side do not make the formula deeper.',
    'Returning the depth instead of the largest depth. At the end it is $0$.',
    'Letting digits and signs change the depth.'
  ],
  quiz: [
    {
      q: 'How deep is `()(())((()()))`?',
      choices: [
        { text: '$3$', why: 'In the last group, three brackets are open at once.', right: true },
        { text: '$7$', why: 'That is the number of pairs.' },
        { text: '$2$', why: 'The last group goes one deeper.' }
      ]
    },
    {
      q: 'What is the depth after the last character?',
      choices: [
        { text: '$0$', why: 'Each bracket has its partner, so all are closed.', right: true },
        { text: 'The largest depth', why: 'That is kept in `best`.' },
        { text: '$1$', why: 'Then one bracket would have no partner.' }
      ]
    },
    {
      q: 'What would a depth below $0$ tell you?',
      choices: [
        { text: 'A closing bracket came without a partner', why: 'It closes something that was never opened.', right: true },
        { text: 'The formula is very deep', why: 'Depth grows upwards from $0$.' },
        { text: 'An opening bracket was never closed', why: 'That would leave a depth above $0$ at the end.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each character is read once.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-nesting-depth-of-the-parentheses',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/maximum-nesting-depth-of-parentheses-stack-and-counter'
  }
};
