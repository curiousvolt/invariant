// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// The numbers in rows of ten; crossed out ones become a dot.
const board = (n, gone, { active = [], done = [] } = {}) => {
  const cells = Array.from({ length: Math.ceil(n / 10) * 10 }, (_, i) => (i === 0 || i + 1 > n ? ' ' : gone.has(i + 1) ? '·' : i + 1));
  const spot = (x) => [Math.floor((x - 1) / 10), (x - 1) % 10];
  return { rows: Array.from({ length: cells.length / 10 }, (_, r) => cells.slice(r * 10, r * 10 + 10)), active: active.map(spot), done: done.map(spot) };
};

// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'print-all-primes-till-n',
  topic: 'maths',
  title: 'Print all primes till N',
  summary: 'A prime is a number from $2$ on that can be divided only by $1$ and by itself. Give all primes up to $n$, with $n$ included, in growing order.',
  defaultInput: { n: 30 },
  extraInputs: [{ n: 2 }, { n: 3 }, { n: 9 }, { n: 25 }],
  makeInput() {
    return { n: 10 + Math.floor(Math.random() * 25) };
  },
  expected({ n }) {
    // count the divisors of every number
    const out = [];
    for (let x = 2; x <= n; x++) {
      let divisors = 0;
      for (let d = 1; d <= x; d++) if (x % d === 0) divisors++;
      if (divisors === 2) out.push(x);
    }
    return out;
  },
  cppTest: [
    'int main() {',
    '  if (primesUpTo(7) != vector<int>{2, 3, 5, 7} || primesUpTo(2) != vector<int>{2} || !primesUpTo(1).empty()) return 1;',
    '  vector<int> want;',
    '  for (int n = 2; n <= 400; ++n) {',
    '    int divisors = 0;',
    '    for (int d = 1; d <= n; ++d) divisors += n % d == 0;',
    '    if (divisors == 2) want.push_back(n);',
    '    if (primesUpTo(n) != want) return 1;',
    '  }',
    '  if (primesUpTo(100000).size() != 9592) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'This way of finding primes is over $2000$ years old, and it is still one of the fastest for a whole range.',
    uses: [
      { title: 'Preparing many questions', detail: 'If a program is asked about thousands of numbers, one table made at the start answers each question in one step.' },
      { title: 'Codes', detail: 'Secure connections are built on large primes. Small ones are used to rule out bad candidates quickly.' }
    ]
  },
  story: {
    title: 'Crossing out on a sheet of paper',
    text: 'Write down all numbers from $2$ to $n$. The first one, $2$, is a prime. Cross out all larger multiples of $2$, since they can be divided by $2$. The next number that is left is $3$. It is a prime too, because nothing smaller has crossed it out. Cross out its multiples, and go on. At the end only the primes are left. It is called the sieve of Eratosthenes.'
  },
  guessFirst: {
    question: 'You want all primes up to $100$. The multiples of which primes do you have to cross out?',
    choices: ['Only those of $2, 3, 5$ and $7$', 'Those of all primes up to $50$', 'Those of all primes up to $100$'],
    correctIndex: 0,
    explanation: 'A number up to $100$ that is not a prime has a divisor of at most $10$, because $11 \\cdot 11$ is already larger than $100$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'test-each',
      name: 'Test each number',
      wasteful: null,
      idea: 'For each number $x$ try the divisors $2, 3, 4, \\dots$ If one of them divides $x$, it is no prime. You may stop when `d * d` is larger than $x$: divisors come in pairs, and the smaller one of a pair would have turned up by then.',
      hasCallStack: false,
      pseudo: [
        'primes = empty list',
        'for x from 2 to n:',
        '  prime = true',
        '  d = 2',
        '  while d * d <= x:',
        '    if x % d == 0:',
        '      prime = false',
        '      break',
        '    d = d + 1',
        '  if prime:',
        '    append x to primes',
        'return primes'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> primesUpTo(int n) {',
        '    vector<int> primes;',
        '    for (int x = 2; x <= n; ++x) {',
        '        bool prime = true;',
        '        int d = 2;',
        '        while (d * d <= x) {',
        '            if (x % d == 0) {',
        '                prime = false;',
        '                break;',
        '            }',
        '            d = d + 1;',
        '        }',
        '        if (prime) {',
        '            primes.push_back(x);',
        '        }',
        '    }',
        '    return primes;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you show that $91$ is not a prime?',
          answer: 'Find a divisor between $1$ and $91$. Here it is $7$.',
          choices: [
            { text: 'Find one divisor other than $1$ and $91$', why: '$7 \\cdot 13 = 91$.', right: true },
            { text: 'Find all its divisors', why: 'One is enough.' },
            { text: 'Look at whether it is odd', why: 'Primes are odd, but so are $9$, $15$ and $91$.' }
          ],
          code: ['for each number: look for a divisor'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which divisors do you try for a number $x$?',
          answer: 'From $2$ on, one after the other, as long as `d * d` is at most $x$.',
          choices: [
            { text: 'From $2$ on, up to the square root of $x$', why: 'Larger divisors have a smaller partner that was tried before.', right: true },
            { text: 'All from $1$ to $x$', why: '$1$ and $x$ always divide $x$ and tell you nothing.' },
            { text: 'Only $2$, $3$ and $5$', why: '$49$ can only be divided by $7$.' }
          ],
          code: ['for x from 2 to n:', '  d = 2', '  while d * d <= x:', '    does d divide x?', '    d = d + 1'],
          added: [0, 1, 2, 3, 4]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A divisor has been found. What do you do?',
          answer: 'Note that $x$ is no prime, and stop looking.',
          choices: [
            { text: 'Note it and stop looking', why: 'More divisors change nothing.', right: true },
            { text: 'Look for the next divisor', why: 'It is not needed.' },
            { text: 'End the whole program', why: 'The numbers after $x$ still have to be tested.' }
          ],
          code: ['for x from 2 to n:', '  d = 2', '  while d * d <= x:', '    if d divides x: x is no prime, stop looking', '    d = d + 1'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you assume about $x$ before you look for divisors?',
          answer: 'That it is a prime, until a divisor proves otherwise.',
          choices: [
            { text: 'That it is a prime', why: 'If no divisor turns up, that stays true.', right: true },
            { text: 'That it is no prime', why: 'Then you would have to show that there is no divisor, and that is known only at the end.' },
            { text: 'Whatever the number before was', why: 'Each number begins anew.' }
          ],
          code: ['primes = empty list', 'for x from 2 to n:', '  prime = true', '  d = 2', '  while d * d <= x:', '    if d divides x: prime = false, stop looking', '    d = d + 1', '  if prime:', '    append x to primes', 'return primes'],
          added: [0, 2, 5, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you test whether $d$ divides $x$?',
          answer: 'The remainder of the division is $0$: `x % d == 0`.',
          choices: [
            { text: '`x % d == 0`', why: 'Nothing is left over.', right: true },
            { text: '`x / d == 0`', why: 'That is so only if $d$ is larger than $x$.' },
            { text: '`d % x == 0`', why: 'That asks whether $x$ divides $d$.' }
          ],
          code: ['primes = empty list', 'for x from 2 to n:', '  prime = true', '  d = 2', '  while d * d <= x:', '    if x % d == 0:', '      prime = false', '      break', '    d = d + 1', '  if prime:', '    append x to primes', 'return primes'],
          added: [5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why `d * d <= x` and not `d * d < x`?',
          answer: 'For squares such as $25$ the only divisor in between is the root itself.',
          choices: [
            { text: 'Because of squares such as $25$', why: 'With `<` the divisor $5$ would never be tried.', right: true },
            { text: 'It makes no difference', why: '$4, 9, 25$ and $49$ would count as primes.' },
            { text: 'Because of the number $2$', why: 'For $2$ the loop does not run in either case.' }
          ],
          code: ['primes = empty list', 'for x from 2 to n:', '  prime = true', '  d = 2', '  while d * d <= x:', '    if x % d == 0:', '      prime = false', '      break', '    d = d + 1', '  if prime:', '    append x to primes', 'return primes'],
          added: [4]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const primes = [];
        const gone = new Set();
        let asks = 0;
        const push = (o, opt) => steps.push({ items: [], grid: asTiles(board(n, gone, opt)), ...o });
        push({ say: `Test the numbers from 2 to ${n}, one by one.`, vars: { found: 0 }, pseudoLine: 0, cppLine: 4 });
        for (let x = 2; x <= n; x++) {
          let d = 2;
          while (d * d <= x && x % d) d++;
          const prime = d * d > x;
          if (asks < 3 && [9, 15, 23, 25].includes(x)) {
            asks++;
            const last = Math.floor(Math.sqrt(x));
            push({
              say: `Now ${x}.`,
              ask: { q: `How do you find out about ${x}?`, choices: [
                { text: prime ? `${Array.from({ length: last - 1 }, (_, i) => i + 2).join(', ')} do not divide it: a prime` : `${d} divides it: no prime`, why: prime ? `${last + 1} · ${last + 1} is larger than ${x}, so you may stop.` : `${d} · ${x / d} = ${x}.`, right: true },
                { text: prime ? 'It can be divided by 3: no prime' : 'It is odd: a prime', why: prime ? `3 leaves the remainder ${x % 3}.` : 'Being odd is not enough.' },
                { text: `You have to try all numbers up to ${x - 1}`, why: 'You can stop at the square root.' }
              ] },
              vars: { x, found: primes.length }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7]
            }, { active: [x], done: primes });
          }
          if (prime) primes.push(x); else gone.add(x);
          push({ say: prime ? (x < 4 ? `${x}: there is nothing to try. It is a prime.` : `${x}: nothing up to its square root divides it. It is a prime.`) : `${x}: ${d} divides it. It is no prime.`, vars: { x, d, found: primes.length }, pseudoLine: prime ? [4, 9, 10] : [4, 5, 6, 7], cppLine: prime ? [8, 15, 16] : [8, 9, 10, 11] }, { active: prime ? [x] : [], done: primes.filter((p) => p !== x) });
        }
        push({ say: `${primes.length === 1 ? 'There is 1 prime' : `There are ${primes.length} primes`} up to ${n}.`, vars: { found: primes.length }, pseudoLine: 11, cppLine: 19, result: [...primes] }, { done: primes });
        return steps;
      }
    },
    {
      id: 'sieve',
      name: 'Cross out the multiples',
      wasteful: 'The first way begins anew for each number and does many divisions that lead nowhere. Up to $5000000$ that takes seconds.',
      idea: 'Turn it round: do not ask each number for its divisors, but let each prime cross out its multiples. Begin at `p * p`, since smaller multiples have been crossed out by smaller primes.',
      hasCallStack: false,
      pseudo: [
        'crossed = array of size n + 1 filled with false',
        'p = 2',
        'while p * p <= n:',
        '  if not crossed[p]:',
        '    m = p * p',
        '    while m <= n:',
        '      crossed[m] = true',
        '      m = m + p',
        '  p = p + 1',
        'primes = empty list',
        'for x from 2 to n:',
        '  if not crossed[x]:',
        '    append x to primes',
        'return primes'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> primesUpTo(int n) {',
        '    vector<bool> crossed(n + 1, false);',
        '    int p = 2;',
        '    while (p * p <= n) {',
        '        if (!crossed[p]) {',
        '            int m = p * p;',
        '            while (m <= n) {',
        '                crossed[m] = true;',
        '                m = m + p;',
        '            }',
        '        }',
        '        p = p + 1;',
        '    }',
        '    vector<int> primes;',
        '    for (int x = 2; x <= n; ++x) {',
        '        if (!crossed[x]) {',
        '            primes.push_back(x);',
        '        }',
        '    }',
        '    return primes;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You know that $5$ is a prime. What does this tell you about other numbers?',
          answer: '$10, 15, 20, 25, \\dots$ are no primes. Cross them out.',
          choices: [
            { text: 'Its larger multiples are no primes', why: 'They can all be divided by $5$.', right: true },
            { text: 'Its neighbours are no primes', why: '$2$ and $3$ are neighbours, and both are primes.' },
            { text: 'Nothing', why: 'It rules out a fifth of all numbers.' }
          ],
          code: ['each prime crosses out its multiples; what is left is prime'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'For which numbers $p$ do you cross out multiples?',
          answer: 'For $p = 2, 3, 4, \\dots$ as long as `p * p` is at most $n$.',
          choices: [
            { text: 'Up to the square root of $n$', why: 'Each number up to $n$ that is no prime has a divisor in this range.', right: true },
            { text: 'Up to $n$', why: 'It would be right, but beyond the root nothing new is crossed out.' },
            { text: 'Only for $2$', why: '$9$ and $15$ would be left.' }
          ],
          code: ['p = 2', 'while p * p <= n:', '  cross out the multiples of p', '  p = p + 1'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you go from one multiple to the next?',
          answer: 'Add $p$. No division is needed.',
          choices: [
            { text: 'Add $p$', why: 'So you visit only the multiples and nothing in between.', right: true },
            { text: 'Test every number for the remainder $0$', why: 'That would bring back the slow divisions.' },
            { text: 'Double the number', why: 'From $3$ you would reach $6, 12, 24$ and miss $9$.' }
          ],
          code: ['p = 2', 'while p * p <= n:', '  m = p * p', '  while m <= n:', '    crossed[m] = true', '    m = m + p', '  p = p + 1'],
          added: [2, 3, 4, 5]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How large must the list `crossed` be?',
          answer: '$n + 1$ places, so that place $n$ exists.',
          choices: [
            { text: '$n + 1$', why: 'Place $0$ and $1$ are simply not used.', right: true },
            { text: '$n$', why: 'Then the last place would be $n - 1$.' },
            { text: 'The square root of $n$', why: 'Every number up to $n$ needs a mark.' }
          ],
          code: ['crossed = array of size n + 1 filled with false', 'p = 2', 'while p * p <= n:', '  m = p * p', '  while m <= n:', '    crossed[m] = true', '    m = m + p', '  p = p + 1'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: '$p$ is $4$, and it has been crossed out. Do you cross out its multiples?',
          answer: 'You need not. All multiples of $4$ went with the $2$.',
          choices: [
            { text: 'That is not needed', why: 'A crossed number has a prime divisor that did this work before.', right: true },
            { text: 'You must, or some would be left', why: 'Every multiple of $4$ is a multiple of $2$.' },
            { text: 'Only the odd ones', why: 'A multiple of $4$ is never odd.' }
          ],
          code: ['crossed = array of size n + 1 filled with false', 'p = 2', 'while p * p <= n:', '  if not crossed[p]:', '    m = p * p', '    while m <= n:', '      crossed[m] = true', '      m = m + p', '  p = p + 1'],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why may you begin at `p * p` and not at `2 * p`?',
          answer: 'Smaller multiples such as $2p$ and $3p$ have a smaller prime divisor, which has crossed them out.',
          choices: [
            { text: 'Smaller multiples are gone already', why: 'For $p = 5$: $10, 15$ and $20$ went with $2$ and $3$.', right: true },
            { text: 'Smaller multiples are primes', why: 'A multiple of $p$ that is larger than $p$ is never a prime.' },
            { text: 'It only looks nicer', why: 'It saves work, and `2 * p` would be right too.' }
          ],
          code: ['crossed = array of size n + 1 filled with false', 'p = 2', 'while p * p <= n:', '  if not crossed[p]:', '    m = p * p', '    while m <= n:', '      crossed[m] = true', '      m = m + p', '  p = p + 1', 'primes = empty list', 'for x from 2 to n:', '  if not crossed[x]:', '    append x to primes', 'return primes'],
          added: [4, 9, 10, 11, 12, 13]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const gone = new Set();
        let asks = 0;
        const push = (o, opt) => steps.push({ items: [], grid: asTiles(board(n, gone, opt)), ...o });
        push({ say: `All numbers from 2 to ${n}. Nothing is crossed out yet.`, vars: { n }, pseudoLine: [0, 1], cppLine: [4, 5] });
        let p = 2;
        for (; p * p <= n; p++) {
          if (gone.has(p)) {
            push({ say: `${p} is crossed out. Its multiples are gone already.`, vars: { n, p }, pseudoLine: [2, 3, 8], cppLine: [6, 7, 14] });
            continue;
          }
          const all = [];
          for (let m = p * p; m <= n; m += p) all.push(m);
          if (asks < 3) {
            asks++;
            push({
              say: `${p} is not crossed out, so it is a prime.`,
              ask: { q: `Which number does the prime ${p} cross out first?`, choices: [
                { text: `${p * p}`, why: `It begins at ${p} · ${p}.`, right: true },
                ...others(p * p, [[p, 'The prime itself stays.'], [2 * p, `${2 * p} was crossed out by the 2.`], [p * p + p, `${p} · ${p} comes before that.`]])
              ] },
              vars: { n, p }, pseudoLine: [2, 3], cppLine: [6, 7]
            }, { active: [p] });
          }
          const fresh = all.filter((m) => !gone.has(m));
          all.forEach((m) => gone.add(m));
          push({ say: `Prime ${p}: begin at ${p * p} and go on in steps of ${p}. New: ${fresh.join(', ')}.`, vars: { n, p }, pseudoLine: [4, 5, 6, 7], cppLine: [8, 9, 10, 11] }, { active: [p], done: all });
        }
        push({ say: `${p} · ${p} is larger than ${n}. All other numbers are primes.`, vars: { n, p }, pseudoLine: 2, cppLine: 6 });
        const primes = Array.from({ length: n + 1 }, (_, x) => x).filter((x) => x > 1 && !gone.has(x));
        push({ say: `Collect what is left: ${primes.length} prime${primes.length === 1 ? '' : 's'}.`, vars: { n, found: primes.length }, pseudoLine: [9, 10, 11, 12, 13], cppLine: [16, 17, 18, 19, 22], result: primes }, { done: primes });
        return steps;
      }
    }
  ],
  slips: [
    'Making the list one place too short, so that place $n$ is missing.',
    'Counting $1$ as a prime. It has only one divisor.',
    'Letting `p * p` get larger than an `int` can hold. Up to $n = 2 \\cdot 10^9$ it still just fits, beyond that use `long long`.'
  ],
  quiz: [
    {
      q: 'Which of these is a prime?',
      choices: [
        { text: '$53$', why: '$2, 3, 5$ and $7$ do not divide it, and $8 \\cdot 8$ is larger.', right: true },
        { text: '$51$', why: '$3 \\cdot 17 = 51$.' },
        { text: '$57$', why: '$3 \\cdot 19 = 57$.' }
      ]
    },
    {
      q: 'You are asked $100000$ times whether a number below $1000000$ is a prime. What is best?',
      choices: [
        { text: 'One sieve at the start, then look each number up', why: 'Each question takes one step.', right: true },
        { text: 'A new sieve for each question', why: 'That does the same work $100000$ times.' },
        { text: 'Store the numbers from the questions and sort them', why: 'Sorting says nothing about divisors.' }
      ]
    },
    {
      q: 'The sieve runs up to $30$. When is $30$ crossed out for the first time?',
      choices: [
        { text: 'With $p = 2$', why: 'It is even.', right: true },
        { text: 'With $p = 3$', why: 'It is crossed out then once more, but it was gone already.' },
        { text: 'With $p = 5$', why: '$2$ and $3$ come before that.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log \\log n)$',
    timeExplain: 'The primes together cross out only a little more than $n$ numbers. Testing each number takes up to $O(n \\sqrt{n})$.',
    space: '$O(n)$',
    spaceExplain: 'One mark for each number up to $n$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/print-all-primes-till-n',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/print-all-primes-till-n-sieve-of-eratosthenes'
  }
};
