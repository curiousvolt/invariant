// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure fewestFlips(s):',
  '  if the length of s is odd: return -1',
  '  open = 0, close = 0        // brackets without a partner so far',
  '  for each bracket c in s:',
  '    if c is (:',
  '      open = open + 1',
  '    else if open > 0:',
  '      open = open - 1        // c closes one of them',
  '    else:',
  '      close = close + 1      // nothing to close',
  '  return (open + 1) / 2 + (close + 1) / 2, both rounded down'
];

export default {
  slug: 'minimum-number-of-bracket-reversals-to-make-an-expression-balanced',
  topic: 'advanced-strings',
  title: 'Minimum number of bracket reversals to make an expression balanced',
  summary: 'A text has only the brackets `(` and `)`. In one step you may turn one bracket around. How few steps are needed until every bracket has its partner? Answer $-1$ if it cannot be done.',
  defaultInput: { s: ')(())(((' },
  extraInputs: [{ s: '(((' }, { s: '()' }, { s: '))((' }, { s: '))' }, { s: ')(' }],
  makeInput() {
    const n = Math.random() < 0.15 ? 5 : 2 * (2 + Math.floor(Math.random() * 3));
    return { s: Array.from({ length: n }, () => '()'[Math.floor(Math.random() * 2)]).join('') };
  },
  expected({ s }) {
    // Try every set of brackets to turn around.
    let best = -1;
    for (let mask = 0; mask < 1 << s.length; mask++) {
      let depth = 0;
      let flips = 0;
      let fine = true;
      [...s].forEach((c, i) => {
        const flip = (mask >> i) & 1;
        flips += flip;
        depth += (c === '(') !== !!flip ? 1 : -1;
        if (depth < 0) fine = false;
      });
      if (fine && depth === 0 && (best < 0 || flips < best)) best = flips;
    }
    return best;
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 10;',
    '    for (int i = 0; i < n; ++i) s += "()"[rand() % 2];',
    '    int best = -1;',
    '    for (int mask = 0; mask < (1 << n); ++mask) {',
    '      int depth = 0, flips = 0;',
    '      bool fine = true;',
    '      for (int i = 0; i < n; ++i) {',
    '        bool flip = (mask >> i) & 1;',
    '        flips += flip;',
    '        depth += ((s[i] == \'(\') != flip) ? 1 : -1;',
    '        if (depth < 0) fine = false;',
    '      }',
    '      if (fine && depth == 0 && (best < 0 || flips < best)) best = flips;',
    '    }',
    '    if (fewestFlips(s) != best) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Most brackets in a broken text are fine. If you take all good pairs away, only a very simple rest remains.',
    uses: [
      { title: 'Repairing text', detail: 'Editors that fix missing or wrong brackets first look for those without a partner.' },
      { title: 'Shrink the problem', detail: 'Remove what is in order already, and look at the shape of the rest. This often shows the answer.' }
    ]
  },
  story: {
    title: 'Pairs leave the dance floor',
    text: 'Each `(` waits for a `)` to dance with. As soon as a pair is found, both leave the floor. Who stays? First some `)` that came too early, when nobody was waiting. After them some `(` whose partner never came. So the rest always looks like `))...((`. Two `)` side by side become a pair if you turn the first one. Two `(` become a pair if you turn the second one. And if one of each is left over, `)(`, both must be turned.'
  },
  guessFirst: {
    question: 'How many brackets must be turned in `)(`?',
    choices: ['$2$', '$1$', '$0$'],
    correctIndex: 0,
    explanation: 'With one turn you get `((` or `))`. Only turning both gives `()`.'
  },
  onlyOneNote: 'You can also keep the open brackets on a stack. As all of them look alike, a number is enough.',
  approaches: [
    {
      id: 'count-the-rest',
      name: 'Count the brackets without a partner',
      wasteful: null,
      idea: 'Take away all pairs that fit. What is left are some closing brackets, then some opening ones. Each two of a kind need one turn.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        'using namespace std;',
        '',
        'int fewestFlips(string s) {',
        '    if (s.size() % 2 == 1) {',
        '        return -1;',
        '    }',
        '    int open = 0, close = 0;',
        '    for (char c : s) {',
        '        if (c == \'(\') {',
        '            open++;',
        '        } else if (open > 0) {',
        '            open--;',
        '        } else {',
        '            close++;',
        '        }',
        '    }',
        '    return (open + 1) / 2 + (close + 1) / 2;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which brackets do you never have to touch?',
          answer: 'Those that have a partner already.',
          choices: [
            { text: 'The pairs that fit', why: 'Take them away, and the rest gets simple.', right: true },
            { text: 'The first and the last one', why: 'They may be just the wrong ones.' },
            { text: 'All opening ones', why: 'If there are too many of them, some must be turned.' }
          ],
          code: ['take away all pairs, then count the turns for the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go through the brackets once, from left to right.',
          choices: [
            { text: 'One walk from left to right', why: 'At each bracket you know whether an open one is waiting.', right: true },
            { text: 'Search for a pair, remove it, start again', why: 'This works, but takes many walks.' },
            { text: 'Try all sets of turns', why: 'Their number doubles with each bracket.' }
          ],
          code: ['for each bracket c in s:', '  does it find a partner?', 'count the turns for the rest'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A `)` comes, and three `(` are waiting. What happens?',
          answer: 'It takes one of them, and two are still waiting.',
          choices: [
            { text: '`open` goes down by one', why: 'A pair is formed and disappears.', right: true },
            { text: '`close` goes up by one', why: 'That happens only if nobody is waiting.' },
            { text: '`open` becomes $0$', why: 'One `)` closes only one `(`.' }
          ],
          code: ['for each bracket c in s:', '  if c is (: open = open + 1', '  else if open > 0: open = open - 1', '  else: close = close + 1', 'count the turns for the rest'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the rest look like at the end?',
          answer: 'First `close` times `)`, then `open` times `(`.',
          choices: [
            { text: 'Some `)`, then some `(`', why: 'If a `(` stood before a `)`, they would be a pair.', right: true },
            { text: 'Some `(`, then some `)`', why: 'These would have found each other.' },
            { text: 'A wild mix', why: 'Each `)` after a waiting `(` finds a partner.' }
          ],
          code: [plan[0], ...plan.slice(2, 10), '  return the turns for open and close'],
          added: [0, 1, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'How many turns do $5$ equal brackets need, if the other kind also has an odd number?',
          answer: '$3$: two pairs, and one turn for the last one.',
          choices: [
            { text: '$3$', why: '$(5 + 1) / 2 = 3$. The last one meets the last one of the other kind.', right: true },
            { text: '$2$', why: 'One bracket would be left.' },
            { text: '$5$', why: 'Of two equal ones you turn only one.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'When is it impossible?',
          answer: 'If the number of brackets is odd.',
          choices: [
            { text: 'With an odd length', why: 'One bracket would always be without a partner.', right: true },
            { text: 'If the text starts with `)`', why: 'You can turn it.' },
            { text: 'If all brackets are equal', why: 'Turn half of them, in the right places.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const items = [...s].map((val, id) => ({ id, val }));
        const n = s.length;
        const waiting = []; // places of ( without a partner
        const lost = []; // places of ) without a partner
        const pairs = [];
        const vars = () => ({ open: waiting.length, close: lost.length });
        const push = (o) => steps.push({ items, sorted: [...pairs], ...o });
        const odd = n % 2 === 1;
        push({ say: `There are ${n} brackets.`, pseudoLine: 1, cppLine: 4, ask: ask('Can all of them get a partner?', [odd ? 'It is impossible, the number is odd' : 'It is possible, the number is even', odd ? 'Partners come in twos.' : 'In the worst case you turn many of them.', true], [odd ? 'It is possible, with enough turns' : 'It is impossible, some do not fit', odd ? 'One bracket is always left over.' : 'Those that do not fit can be turned.'], ['It depends on the first bracket', 'You may turn the first one, too.']) });
        if (odd) {
          push({ say: 'An odd number never works. The answer is -1.', pseudoLine: 1, cppLine: 5, result: -1 });
          return steps;
        }
        push({ vars: vars(), say: 'Count the brackets without a partner. So far there are none.', pseudoLine: 2, cppLine: 7 });
        [...s].forEach((c, i) => {
          if (c === '(') {
            waiting.push(i);
            push({ active: [i], compare: waiting.slice(0, -1), vars: vars(), say: `( has to wait. open is ${waiting.length}.`, pseudoLine: [3, 4, 5], cppLine: [8, 9, 10] });
          } else if (waiting.length) {
            const j = waiting.pop();
            pairs.push(j, i);
            push({ active: [i, j], vars: vars(), say: `) closes the last open bracket. This pair is fine. open is ${waiting.length}.`, pseudoLine: [3, 6, 7], cppLine: [8, 11, 12] });
          } else {
            lost.push(i);
            push({ active: [i], vars: vars(), say: `) finds nobody waiting. close is ${lost.length}.`, pseudoLine: [3, 8, 9], cppLine: [8, 13, 14] });
          }
        });
        const [o, c] = [waiting.length, lost.length];
        const result = Math.floor((o + 1) / 2) + Math.floor((c + 1) / 2);
        push({ compare: [...lost, ...waiting], vars: vars(), say: o + c ? `The rest is ${')'.repeat(c)}${'('.repeat(o)}.` : 'All brackets have a partner.', pseudoLine: 10, cppLine: 17, ask: ask('How many turns does the rest need?', [result, o % 2 ? 'Two of a kind need one turn, and the last )( needs two.' : 'Two of a kind need one turn.', true], ...(o % 2 ? [[(o + c) / 2, 'The last )( needs two turns.']] : [[o + c, 'Of two equal brackets you turn only one.']]), [result + 1, 'Make pairs of equal brackets.'], [result + 2, 'Make pairs of equal brackets.']) });
        push({ vars: vars(), say: `${Math.floor((o + 1) / 2)} for the opening ones and ${Math.floor((c + 1) / 2)} for the closing ones: ${result} ${result === 1 ? 'turn' : 'turns'}.`, pseudoLine: 10, cppLine: 17, result });
        return steps;
      }
    }
  ],
  slips: [
    'Only comparing how many `(` and `)` there are. `)(` has one of each and still needs two turns.',
    'Dividing the whole rest by two. For `)(` that gives $1$, but $2$ are needed.',
    'Letting `open` go below $0$ instead of counting `close`.'
  ],
  quiz: [
    {
      q: 'The rest is `)))(((`. How many turns?',
      choices: [
        { text: '$4$', why: '`))` one, `((` one, and the `)(` that is left two.', right: true },
        { text: '$3$', why: 'After two turns `)(` is left, and it needs two.' },
        { text: '$6$', why: 'You need not turn all of them.' }
      ]
    },
    {
      q: 'The length is even. Can `open` be odd and `close` even in the end?',
      choices: [
        { text: 'It cannot', why: 'The pairs are an even number of brackets, so `open + close` is even as well.', right: true },
        { text: 'It can', why: 'Then the whole length would be odd.' },
        { text: 'Only for long texts', why: 'The length plays no role, as long as it is even.' }
      ]
    },
    {
      q: 'What does `(open + 1) / 2` do in C++?',
      choices: [
        { text: 'It halves and rounds up', why: 'For $3$ it gives $2$, for $4$ it gives $2$.', right: true },
        { text: 'It halves and rounds down', why: 'That is `open / 2`.' },
        { text: 'It always gives half a bracket too much', why: 'Whole numbers drop what is behind the point.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk over the brackets.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-number-of-bracket-reversals-to-make-an-expression-balanced',
    blog: null
  }
};
