// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure isValid(s):',
  '  low = 0, high = 0',
  '  for each c in s:',
  '    if c is an opening bracket: low = low + 1, high = high + 1',
  '    if c is a closing bracket: low = low - 1, high = high - 1',
  '    if c is a star: low = low - 1, high = high + 1',
  '    if high < 0: return false',
  '    low = max(low, 0)',
  '  return low == 0'
];

export default {
  slug: 'valid-paranthesis-checker',
  topic: 'greedy',
  title: 'Valid Parenthesis Checker',
  summary: 'A text $s$ consists of `(`, `)` and `*`. Each star may stand for `(`, for `)` or for nothing. Can the stars be chosen so that all brackets match?',
  defaultInput: { s: '(*))*()' },
  extraInputs: [{ s: ')(' }, { s: '*' }, { s: '(((*)' }, { s: '(*)' }],
  makeInput() {
    return { s: Array.from({ length: 3 + Math.floor(Math.random() * 5) }, () => '(()*)*)'[Math.floor(Math.random() * 7)]).join('') };
  },
  expected({ s }) {
    // follow every possible number of open brackets
    let open = new Set([0]);
    for (const c of s) {
      const next = new Set();
      for (const k of open) {
        if (c !== ')') next.add(k + 1);
        if (c !== '(' && k > 0) next.add(k - 1);
        if (c === '*') next.add(k);
      }
      open = next;
    }
    return open.has(0);
  },
  cppTest: [
    '#include <cstdlib>',
    'bool all(string& s, int i, int open) {',
    '  if (open < 0) return false;',
    '  if (i == (int)s.size()) return open == 0;',
    '  if (s[i] == \'(\') return all(s, i + 1, open + 1);',
    '  if (s[i] == \')\') return all(s, i + 1, open - 1);',
    '  return all(s, i + 1, open + 1) || all(s, i + 1, open - 1) || all(s, i + 1, open);',
    '}',
    'int main() {',
    '  for (int t = 0; t < 6000; ++t) {',
    '    string s;',
    '    for (int i = rand() % 10; i > 0; --i) s += "()*"[rand() % 3];',
    '    if (isValid(s) != all(s, 0, 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Each star has three meanings, so ten stars have $59049$ of them. You need not try even one.',
    uses: [
      { title: 'A range instead of a guess', detail: 'If you do not know a number, keep its smallest and its largest possible value.' },
      { title: 'Checking texts with gaps', detail: 'The same idea helps when some signs of an input are unreadable.' }
    ]
  },
  story: {
    title: 'Not one number but a range',
    text: 'Without stars you would count the open brackets: plus one for `(`, minus one for `)`. A star makes the count uncertain. It may go up, go down or stay. So keep two counts: the smallest and the largest that are possible. All values between them are possible too. If even the largest one falls below $0$, there are too many closing brackets. If $0$ is possible at the end, the stars can be chosen well.'
  },
  guessFirst: {
    question: 'Can `(*)` and `(*))` both be made to match?',
    choices: ['Both can', 'Only the first', 'Neither'],
    correctIndex: 0,
    explanation: 'In the first, the star is nothing. In the second it is an opening bracket.'
  },
  onlyOneNote: 'You could also try all three meanings of each star by recursion. Without storing results that takes $3^k$ tries for $k$ stars.',
  approaches: [
    {
      id: 'range-of-open',
      name: 'Keep the range of open brackets',
      wasteful: null,
      idea: 'Walk through the text and keep the smallest and the largest possible number of open brackets.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        'using namespace std;',
        '',
        'bool isValid(string s) {',
        '    int low = 0;',
        '    int high = 0;',
        '    for (char c : s) {',
        '        if (c == \'(\') {',
        '            low++;',
        '            high++;',
        '        } else if (c == \')\') {',
        '            low--;',
        '            high--;',
        '        } else {',
        '            low--;',
        '            high++;',
        '        }',
        '        if (high < 0) {',
        '            return false;',
        '        }',
        '        low = max(low, 0);',
        '    }',
        '    return low == 0;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you check brackets without stars?',
          answer: 'Count the open ones. It must never fall below $0$ and must end at $0$.',
          choices: [
            { text: 'Never below $0$, and $0$ at the end', why: 'With stars, several counts are possible, so keep their range.', right: true },
            { text: 'As many `(` as `)` is enough', why: '`)(` has equally many and does not match.' },
            { text: 'The first sign must be `(`', why: 'That alone is not enough.' }
          ],
          code: ['keep the smallest and the largest possible number of open brackets'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One sign after the other changes the range.',
          choices: [
            { text: 'One round per sign', why: 'From left to right.', right: true },
            { text: 'One round per star', why: 'The brackets change the count too.' },
            { text: 'One round per meaning of the stars', why: 'The range covers them all at once.' }
          ],
          code: ['for each c in s: change the range'],
          added: [0]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does a star do with the range?',
          answer: 'It grows on both sides.',
          choices: [
            { text: 'The smallest goes down, the largest up', why: 'As `)` it closes one, as `(` it opens one.', right: true },
            { text: 'Nothing', why: 'That is only one of its three meanings.' },
            { text: 'Both go up', why: 'That is what `(` does.' }
          ],
          code: ['for each c in s:', '  opening: both go up', '  closing: both go down', '  star: low goes down, high goes up'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Two numbers.',
          choices: [
            { text: '`low` and `high`', why: 'Every count between them is possible.', right: true },
            { text: 'The places of all stars', why: 'You never have to choose for real.' },
            { text: 'A stack of brackets', why: 'With one kind of bracket, counting is enough.' }
          ],
          code: [...plan.slice(0, 6), plan[8]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: '`high` falls below $0$. What does it mean?',
          answer: 'Even with all stars as `(` there are too many closing brackets.',
          choices: [
            { text: 'The answer is `false`', why: 'What comes later cannot repair it.', right: true },
            { text: 'Set it to $0$', why: 'Then a mistake would be forgotten.' },
            { text: 'Go on, a star may come', why: 'An opening bracket must stand before the closing one.' }
          ],
          code: [...plan.slice(0, 7), plan[8]],
          added: [6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '`low` falls below $0$. What now?',
          answer: 'Set it to $0$. A star need not be a closing bracket.',
          choices: [
            { text: 'Set it to $0$', why: 'Counts below $0$ are not allowed, but larger ones are still possible.', right: true },
            { text: 'Return `false`', why: '`high` may still be fine.' },
            { text: 'Leave it', why: 'Then the range would hold counts that are not possible.' }
          ],
          code: plan,
          added: [7]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        let [low, high, asks] = [0, 0, 0];
        const push = (i, o) => steps.push({ items: [...s].map((val, k) => ({ id: k, val })), active: i === null ? [] : [i], sorted: [...s].map((_, k) => k).filter((k) => i !== null && k < i), vars: { low, high }, ...o });
        push(null, { say: 'At the start, 0 brackets are open.', pseudoLine: 1, cppLine: [5, 6] });
        for (let i = 0; i < s.length; i++) {
          const c = s[i];
          const [l, h] = c === '(' ? [low + 1, high + 1] : c === ')' ? [low - 1, high - 1] : [low - 1, high + 1];
          const show = (x, y) => (x === y ? `exactly ${x}` : `${x} to ${y}`);
          const o = { say: `Now ${low === high ? `${low} ${low === 1 ? 'bracket is' : 'brackets are'} open` : `${low} to ${high} brackets may be open`}. Next comes ${c === '*' ? 'a star' : c}.`, pseudoLine: 2, cppLine: 7 };
          if (asks < 3 && (c === '*' || i === s.length - 1 || h < 0)) {
            asks++;
            const right = h < 0 ? 'It cannot match any more' : show(Math.max(l, 0), h);
            const pool = [['It cannot match any more', 'The largest count is not below 0.'], [show(low + 1, high + 1), 'That is what an opening bracket does.'], [show(Math.max(low - 1, 0), Math.max(high - 1, 0)), h < 0 ? 'Even the largest count falls below 0.' : 'That is what a closing bracket does.'], [show(low, high), 'The new sign changes the range.']].filter(([t], k, list) => t !== right && list.findIndex(([u]) => u === t) === k);
            const first = pool.filter(([t]) => t !== 'It cannot match any more').slice(0, 2);
            o.ask = ask('How many brackets can be open after this sign?', [right, h < 0 ? 'Even with the best choice, a closing bracket has no partner.' : c === '*' ? 'The star may close one, open one or do nothing. Below 0 is not allowed.' : c === '(' ? 'One more in any case.' : 'One less in any case, but not below 0.', true], ...(first.length === 2 ? first : [...first, ['It cannot match any more', 'The largest count is not below 0.']]));
          }
          push(i, o);
          [low, high] = [l, h];
          const line = c === '(' ? [3, [8, 9, 10]] : c === ')' ? [4, [11, 12, 13]] : [5, [14, 15, 16]];
          push(i, { say: c === '(' ? 'Both counts go up.' : c === ')' ? 'Both counts go down.' : 'The smallest count goes down, the largest goes up.', pseudoLine: line[0], cppLine: line[1] });
          if (high < 0) {
            push(i, { say: 'Even the largest count is below 0. This closing bracket has no partner.', pseudoLine: 6, cppLine: [18, 19], result: false });
            return steps;
          }
          if (low < 0) {
            low = 0;
            push(i, { say: 'The smallest count cannot be below 0. Set it to 0.', pseudoLine: 7, cppLine: 21 });
          }
        }
        push(null, { say: low === 0 ? '0 open brackets are possible. The stars can be chosen so that all match.' : `At least ${low} ${low === 1 ? 'bracket stays' : 'brackets stay'} open. It cannot match.`, pseudoLine: 8, cppLine: 23, result: low === 0 });
        return steps;
      }
    }
  ],
  slips: [
    'Returning `false` when `low` falls below $0$.',
    'Testing `high == 0` at the end. What counts is whether $0$ is possible, and that is `low == 0`.',
    'Comparing only the numbers of brackets. The order matters.'
  ],
  quiz: [
    {
      q: 'The range is $1$ to $3$, and the text is over. What is the answer?',
      choices: [
        { text: '`false`', why: 'At least one bracket stays open.', right: true },
        { text: '`true`', why: 'For that, $0$ must be in the range.' },
        { text: 'It depends on the stars', why: 'The range has taken all their meanings into account.' }
      ]
    },
    {
      q: 'What does the range look like after `***`?',
      choices: [
        { text: '$0$ to $3$', why: 'From all closing or nothing to all opening.', right: true },
        { text: '$-3$ to $3$', why: 'Below $0$ is not allowed.' },
        { text: '$0$ to $1$', why: 'Each star can open one more.' }
      ]
    },
    {
      q: 'There are no stars in the text. What is true for the two counts?',
      choices: [
        { text: 'They are always equal', why: 'Then this is the usual way of counting, until a mistake shows.', right: true },
        { text: '`low` is always $0$', why: 'Opening brackets raise it too.' },
        { text: '`high` grows without end', why: 'Closing brackets lower it.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk through the text.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/valid-paranthesis-checker',
    blog: null
  }
};
