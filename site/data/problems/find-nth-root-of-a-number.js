// A question on a step: [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure compare(x, n, m):',
  '  power = 1',
  '  repeat n times:',
  '    power = power * x',
  '    if power > m:',
  '      return 1',
  '  if power == m:',
  '    return 0',
  '  return -1',
  'procedure nthRoot(n, m):',
  '  low = 1',
  '  high = m',
  '  while low <= high:',
  '    mid = (low + high) // 2',
  '    c = compare(mid, n, m)',
  '    if c == 0:',
  '      return mid',
  '    if c < 0:',
  '      low = mid + 1',
  '    else:',
  '      high = mid - 1',
  '  return -1'
];

export default {
  slug: 'find-nth-root-of-a-number',
  topic: 'binary-search',
  title: 'Find the Nth Root of a Number',
  summary: 'Given $n$ and $m$, find the whole number $x$ with $x^n = m$. If no whole number fits, the answer is $-1$.',
  defaultInput: { n: 3, m: 27 },
  extraInputs: [{ n: 4, m: 69 }, { n: 1, m: 5 }, { n: 2, m: 1 }, { n: 5, m: 32 }],
  makeInput() {
    const n = 2 + Math.floor(Math.random() * 3);
    const x = 2 + Math.floor(Math.random() * 4);
    return { n, m: x ** n + (Math.random() < 0.3 ? 1 : 0) };
  },
  expected({ n, m }) {
    for (let x = 1; x <= m; x++) if (x ** n === m) return x;
    return -1;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    int n = 1 + rand() % 6, m = 1 + rand() % 5000;',
    '    if (rand() % 2) {',
    '      int x = 1 + rand() % 6;',
    '      m = 1;',
    '      for (int i = 0; i < n; ++i) m *= x;',
    '    }',
    '    int want = -1;',
    '    for (int x = 1; x <= m && want == -1; ++x) {',
    '      long long p = 1;',
    '      for (int i = 0; i < n && p <= m; ++i) p *= x;',
    '      if (p == m) want = x;',
    '      if (p > m) break;',
    '    }',
    '    if (nthRoot(n, m) != want) return 1;',
    '  }',
    '  return nthRoot(9, 1953125) == 5 && nthRoot(30, 1000000000) == -1 ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: 'Which number, multiplied by itself three times, gives $1728$? You need no formula, only a good way of guessing.',
    uses: [
      { title: 'Growth per year', detail: 'Something has become $32$ times as large in $5$ years. The fifth root says: it doubled every year.' },
      { title: 'Side of a cube', detail: 'From the volume of a box with equal sides you get the side with the third root.' }
    ]
  },
  story: {
    title: 'Guess, test, halve',
    text: 'You cannot see the root, but you can test any guess: multiply it by itself $n$ times and compare with $m$. If the power is too large, every larger guess is too large as well. If it is too small, every smaller guess is out. So each test removes half of the guesses, although there is no list anywhere.'
  },
  guessFirst: {
    question: 'You look for the third root of $100$. $4^3 = 64$ and $5^3 = 125$. What is the answer here?',
    choices: ['$4$', '$5$', '$-1$'],
    correctIndex: 2,
    explanation: 'No whole number has the third power $100$, and the task asks for whole numbers only.'
  },
  onlyOneNote: 'Trying $1, 2, 3, \\ldots$ also ends quickly, because powers grow fast. Halving is shown because the same idea helps in tasks where they do not.',
  approaches: [
    {
      id: 'halve-the-guesses',
      name: 'Halve the guesses',
      wasteful: null,
      idea: 'The root lies between $1$ and $m$. Test the middle: compare its $n$-th power with $m$ and keep the half that is still possible.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        'int compare(int x, int n, int m) {',
        '    long long power = 1;',
        '    for (int i = 0; i < n; i++) {',
        '        power = power * x;',
        '        if (power > m) {',
        '            return 1;',
        '        }',
        '    }',
        '    if (power == m) {',
        '        return 0;',
        '    }',
        '    return -1;',
        '}',
        '',
        'int nthRoot(int n, int m) {',
        '    int low = 1;',
        '    int high = m;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        int c = compare(mid, n, m);',
        '        if (c == 0) {',
        '            return mid;',
        '        }',
        '        if (c < 0) {',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid - 1;',
        '        }',
        '    }',
        '    return -1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you test whether $x$ is the root?',
          answer: 'Multiply it by itself $n$ times and compare with $m$.',
          choices: [
            { text: 'Work out $x^n$ and compare it with $m$', why: 'Testing a guess is easy, even if finding it is not.', right: true },
            { text: 'Divide $m$ by $n$', why: 'A root undoes a power, not a product.' },
            { text: 'Look whether $x$ divides $m$', why: '$3$ divides $30$, but no power of $3$ is $30$.' }
          ],
          code: ['test a guess x: compare x to the power n with m'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Test the middle guess and drop the half that is impossible.',
          choices: [
            { text: 'Test the middle of the guesses that are left', why: 'Larger guesses give larger powers, so one half can go.', right: true },
            { text: 'Test each number up to $m$', why: 'Powers soon become larger than $m$, so most of these tests are useless.' },
            { text: 'Halve $m$ again and again', why: 'You halve the range of guesses, not the number itself.' }
          ],
          code: ['guesses from 1 to m', 'while guesses are left:', '  test the middle one and drop half'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The power of the middle guess is smaller than $m$. What do you do?',
          answer: 'Go on with the larger guesses.',
          choices: [
            { text: 'Drop the middle and everything smaller', why: 'Their powers are even smaller.', right: true },
            { text: 'Drop the middle and everything larger', why: 'A larger guess is just what you need.' },
            { text: 'Add $1$ to the guess', why: 'That works too, but it does not halve anything.' }
          ],
          code: ['guesses from 1 to m', 'while guesses are left:', '  power of the middle is m: done', '  too small: keep the larger guesses', '  too large: keep the smaller guesses'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does the test return only $-1$, $0$ or $1$ and not the power?',
          answer: 'The power can become huge. You only need to know: too small, right, or too large.',
          choices: [
            { text: 'Because the power can overflow, and the comparison is enough', why: 'As soon as it is above $m$, you may stop multiplying.', right: true },
            { text: 'Because the power is always near $m$', why: 'For a large guess it can be billions of times larger.' },
            { text: 'Because it is shorter to print', why: 'Nothing is printed.' }
          ],
          code: [...plan.slice(0, 9), 'halve the guesses from 1 to m with this test'],
          added: [1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you stop multiplying early?',
          answer: 'As soon as the power is larger than $m$.',
          choices: [
            { text: 'When `power > m`', why: 'With factors of $1$ or more, it never gets smaller again.', right: true },
            { text: 'When `power == m`', why: 'Further factors may still follow: $3^2 = 9$, but the third power is $27$.' },
            { text: 'After half of the factors', why: 'All $n$ factors belong to the power.' }
          ],
          code: plan,
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Suppose no guess gives exactly $m$. How does the search end?',
          answer: 'No guesses are left, and the answer is $-1$.',
          choices: [
            { text: '`low` passes `high`, and $-1$ is returned', why: 'Each guess has been ruled out.', right: true },
            { text: 'The nearest guess is returned', why: 'The task wants an exact root or $-1$.' },
            { text: 'It goes on with fractions', why: 'Only whole numbers are asked for.' }
          ],
          code: plan,
          added: [12, 21]
        }
      ],
      generateSteps({ n, m }) {
        const steps = [];
        let low = 1;
        let high = m;
        let asks = 0;
        const seen = [];
        const push = (o) => steps.push({
          items: [],
          trays: [{ label: 'guess and its power', items: seen.map(([x, p]) => ({ id: `g${x}`, val: `${x}: ${p > 1e9 ? 'huge' : p}` })), active: seen.length ? [seen.length - 1] : [] }],
          vars: { n, m, low, high },
          ...o
        });
        push({ say: `Which whole number, multiplied by itself ${n === 1 ? 'once' : `${n} times`}, gives ${m}? It lies between 1 and ${m}.`, pseudoLine: [10, 11], cppLine: [15, 16] });
        while (low <= high) {
          const mid = Math.floor((low + high) / 2);
          const p = mid ** n;
          seen.push([mid, p]);
          const size = p > 1e9 ? 'more than a billion' : p;
          const o = { say: `Test the middle guess ${mid}. To the power ${n} it is ${size}.`, pseudoLine: [13, 14], cppLine: [18, 19] };
          if (asks < 3 && high > low) {
            asks++;
            o.ask = ask(`${mid} to the power ${n} is ${size}, and m is ${m}. What now?`,
              ['Return it', p === m ? 'This is the root.' : `${size} is not ${m}.`, p === m],
              ['Try larger guesses', p === m ? 'It fits exactly.' : p < m ? 'The power is too small, and smaller guesses give even less.' : 'The power is too large already.', p < m],
              ['Try smaller guesses', p === m ? 'It fits exactly.' : p > m ? 'The power is too large, and larger guesses give even more.' : 'The power is too small already.', p > m]);
          }
          push(o);
          if (p === m) {
            push({ say: `${mid} to the power ${n} is exactly ${m}.`, pseudoLine: [15, 16], cppLine: [20, 21], result: mid });
            return steps;
          }
          if (p < m) low = mid + 1;
          else high = mid - 1;
          push({ say: p < m ? `Too small. Go on with ${low} and more.` : `Too large. Go on with ${high} and less.`, pseudoLine: p < m ? [17, 18] : [19, 20], cppLine: p < m ? [23, 24] : [25, 26] });
        }
        push({ say: `No guess is left. No whole number has the power ${m}.`, pseudoLine: 21, cppLine: 29, result: -1 });
        return steps;
      }
    }
  ],
  slips: [
    'Letting the power overflow. Stop as soon as it is larger than $m$.',
    'Returning the nearest number although nothing fits exactly.',
    'Using a function for powers with decimals and comparing with `==`. Small rounding errors give wrong answers.'
  ],
  quiz: [
    {
      q: 'What is the fourth root of $81$?',
      choices: [
        { text: '$3$', why: '$3 \\cdot 3 \\cdot 3 \\cdot 3 = 81$.', right: true },
        { text: '$9$', why: 'That is the square root: $9 \\cdot 9 = 81$.' },
        { text: '$-1$', why: 'A whole number does fit.' }
      ]
    },
    {
      q: '$m$ is $1\\,000\\,000$. About how many guesses are tested at most?',
      choices: [
        { text: 'About $20$', why: 'Halving a million values about $20$ times leaves one.', right: true },
        { text: 'About $1000$', why: 'That is the square root of a million, not the number of halvings.' },
        { text: 'A million', why: 'That would be testing each one.' }
      ]
    },
    {
      q: 'Which upper end would also be safe, if $n \\ge 2$ and $m \\ge 4$?',
      choices: [
        { text: 'Half of $m$', why: '$(m / 2)^2$ is at least $m$ then, so no larger guess is needed.', right: true },
        { text: '$n$', why: 'For $n = 2$ and $m = 100$ the root is $10$, which is larger than $n$.' },
        { text: '$10$', why: 'Roots can be much larger than $10$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log m)$',
    timeExplain: 'About $\\log_2 m$ guesses, and each test multiplies at most $n$ times.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-nth-root-of-a-number',
    blog: null
  }
};
