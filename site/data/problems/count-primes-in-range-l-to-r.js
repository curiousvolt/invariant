// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'count-primes-in-range-l-to-r',
  topic: 'maths',
  title: 'Count Primes in Range L to R',
  summary: 'You get many questions, each with two numbers $L$ and $R$. For each, say how many prime numbers lie between $L$ and $R$, both included.',
  defaultInput: { queries: [[3, 10], [8, 10], [1, 7]] },
  extraInputs: [{ queries: [[1, 1]] }, { queries: [[2, 2], [4, 4]] }, { queries: [[5, 9]] }],
  makeInput() {
    return { queries: Array.from({ length: 3 }, () => [1 + Math.floor(Math.random() * 10), 1 + Math.floor(Math.random() * 10)].sort((a, b) => a - b)) };
  },
  expected({ queries }) {
    const prime = (x) => x > 1 && Array.from({ length: x }, (_, d) => d).slice(2).every((d) => x % d);
    return queries.map(([l, r]) => Array.from({ length: r - l + 1 }, (_, i) => l + i).filter(prime).length);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<vector<int>> q(1 + rand() % 6);',
    '    for (auto& x : q) { int a = 1 + rand() % 300, b = 1 + rand() % 300; x = {min(a, b), max(a, b)}; }',
    '    vector<int> want;',
    '    for (auto& x : q) {',
    '      int c = 0;',
    '      for (int v = x[0]; v <= x[1]; ++v) {',
    '        bool p = v > 1;',
    '        for (int d = 2; d * d <= v; ++d) p = p && v % d;',
    '        c += p;',
    '      }',
    '      want.push_back(c);',
    '    }',
    '    if (countPrimes(q) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A thousand questions, each over a million numbers. Do the work once, and every answer is a single subtraction.',
    uses: [
      { title: 'Reports for any period', detail: 'Sales from March to June are the total up to June minus the total up to February.' },
      { title: 'Many questions, one preparation', detail: 'Search engines, maps and databases all prepare first and then answer fast.' }
    ]
  },
  story: {
    title: 'Count along the way',
    text: 'First find all primes up to the largest number that is asked for, with the sieve: cross out the multiples of each prime. Then walk from $1$ upwards and note at each number how many primes have come so far. The primes from $L$ to $R$ are those up to $R$, without those that came before $L$.'
  },
  guessFirst: {
    question: 'Up to $19$ there are $8$ primes, up to $9$ there are $4$. How many primes lie between $10$ and $19$?',
    choices: ['$8$', '$4$', '$12$'],
    correctIndex: 1,
    explanation: '$8 - 4 = 4$. They are $11, 13, 17, 19$.'
  },
  onlyOneNote: 'Testing every number again for every question is far too slow. The sieve itself is explained in Print All Primes till N.',
  approaches: [
    {
      id: 'sieve-and-totals',
      name: 'Sieve once, then subtract',
      wasteful: null,
      idea: 'Mark all primes up to the largest $R$. Store for each number how many primes there are up to it. Each question is one subtraction.',
      hasCallStack: false,
      pseudo: [
        'procedure countPrimes(queries):',
        '  top = largest R in queries',
        '  prime = array of size top + 1 filled with 1',
        '  prime[0] = 0',
        '  prime[1] = 0',
        '  for p from 2 while p * p <= top:',
        '    if prime[p] == 1:',
        '      set prime[p * p], prime[p * p + p], ... to 0',
        '  upto = array of size top + 1 filled with 0',
        '  for x from 1 to top:',
        '    upto[x] = upto[x - 1] + prime[x]',
        '  answer = empty list',
        '  for each (L, R) in queries:',
        '    append upto[R] - upto[L - 1] to answer',
        '  return answer'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> countPrimes(const vector<vector<int>>& queries) {',
        '    int top = 1;',
        '    for (const vector<int>& q : queries) {',
        '        top = max(top, q[1]);',
        '    }',
        '    vector<int> prime(top + 1, 1);',
        '    prime[0] = 0;',
        '    prime[1] = 0;',
        '    int p = 2;',
        '    while (p * p <= top) {',
        '        if (prime[p] == 1) {',
        '            int x = p * p;',
        '            while (x <= top) {',
        '                prime[x] = 0;',
        '                x += p;',
        '            }',
        '        }',
        '        p++;',
        '    }',
        '    vector<int> upto(top + 1, 0);',
        '    for (int x = 1; x <= top; x++) {',
        '        upto[x] = upto[x - 1] + prime[x];',
        '    }',
        '    vector<int> answer;',
        '    for (const vector<int>& q : queries) {',
        '        answer.push_back(upto[q[1]] - upto[q[0] - 1]);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you get the primes between $L$ and $R$ from totals?',
          answer: 'Primes up to $R$ minus primes up to $L - 1$.',
          choices: [
            { text: '$upto(R) - upto(L - 1)$', why: 'What comes before $L$ is taken away again.', right: true },
            { text: '$upto(R) - upto(L)$', why: 'If $L$ is a prime, it would be lost.' },
            { text: '$upto(R - L)$', why: 'That counts the primes at the beginning of the line.' }
          ],
          code: ['primes from L to R = primes up to R - primes up to L - 1'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which work do you do only once?',
          answer: 'Find all primes and the totals.',
          choices: [
            { text: 'The sieve and the running totals', why: 'After that, each question takes one step.', right: true },
            { text: 'Each question by itself', why: 'The same numbers would be tested again and again.' },
            { text: 'Sorting the questions', why: 'Their order does not matter.' }
          ],
          code: ['once: mark all primes up to the largest R, and make running totals', 'for each question: subtract two totals'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does the running total grow?',
          answer: 'By one at each prime, and not at all elsewhere.',
          choices: [
            { text: '`upto[x] = upto[x - 1] + prime[x]`', why: 'With $1$ for a prime and $0$ for the rest.', right: true },
            { text: '`upto[x] = upto[x - 1] + x`', why: 'You count primes, you do not add them.' },
            { text: '`upto[x] = prime[x] + prime[x - 1]`', why: 'That covers only two numbers.' }
          ],
          code: ['mark all primes with 1, everything else with 0', 'for each x: upto[x] = upto[x - 1] + prime[x]', 'for each question: upto[R] - upto[L - 1]'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How large must the arrays be?',
          answer: 'Up to the largest $R$ of all questions.',
          choices: [
            { text: '`top + 1` places', why: 'So every $R$ and every $L - 1$ has an entry.', right: true },
            { text: 'As many places as there are questions', why: 'The entries belong to numbers.' },
            { text: 'Up to the root of the largest $R$', why: 'That is only how far the sieve looks for primes to cross out with.' }
          ],
          code: ['procedure countPrimes(queries):', '  top = largest R in queries', '  prime = array of size top + 1 filled with 1', '  prime[0] = 0', '  prime[1] = 0', '  for p from 2 while p * p <= top:', '    if prime[p] == 1:', '      set prime[p * p], prime[p * p + p], ... to 0', 'running totals, then one subtraction for each question'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why may crossing out begin at $p \\cdot p$?',
          answer: 'Smaller multiples of $p$ have a smaller prime factor and are crossed out already.',
          choices: [
            { text: 'They were crossed out by smaller primes', why: 'For $p = 5$: $10$ and $20$ by $2$, $15$ by $3$.', right: true },
            { text: 'Smaller multiples are primes', why: 'A multiple of $p$ beyond $p$ is never a prime.' },
            { text: 'To save memory', why: 'It saves steps, not memory.' }
          ],
          code: ['procedure countPrimes(queries):', '  top = largest R in queries', '  prime = array of size top + 1 filled with 1', '  prime[0] = 0', '  prime[1] = 0', '  for p from 2 while p * p <= top:', '    if prime[p] == 1:', '      set prime[p * p], prime[p * p + p], ... to 0', '  upto = array of size top + 1 filled with 0', '  for x from 1 to top:', '    upto[x] = upto[x - 1] + prime[x]', '  answer = empty list', '  for each (L, R) in queries:', '    append upto[R] - upto[L - 1] to answer', '  return answer'],
          added: [8, 9, 10, 11, 12, 13, 14]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$L$ is $1$. Which total do you subtract?',
          answer: '`upto[0]`, and that is $0$.',
          choices: [
            { text: '`upto[0] = 0`', why: 'That is why the array starts at $0$.', right: true },
            { text: '`upto[1]`', why: 'It is $0$ too, but the rule says $L - 1$.' },
            { text: 'None, this must be a special case', why: 'The entry at $0$ makes that unnecessary.' }
          ],
          code: ['procedure countPrimes(queries):', '  top = largest R in queries', '  prime = array of size top + 1 filled with 1', '  prime[0] = 0', '  prime[1] = 0', '  for p from 2 while p * p <= top:', '    if prime[p] == 1:', '      set prime[p * p], prime[p * p + p], ... to 0', '  upto = array of size top + 1 filled with 0', '  for x from 1 to top:', '    upto[x] = upto[x - 1] + prime[x]', '  answer = empty list', '  for each (L, R) in queries:', '    append upto[R] - upto[L - 1] to answer', '  return answer'],
          added: [13]
        }
      ],
      generateSteps({ queries }) {
        const top = Math.max(1, ...queries.map((q) => q[1]));
        const prime = Array(top + 1).fill(1);
        prime[0] = 0;
        prime[1] = 0;
        const upto = Array(top + 1).fill('');
        const steps = [];
        const answer = [];
        let asks = 0;
        const nums = Array.from({ length: top }, (_, i) => i + 1);
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells([nums, nums.map((x) => prime[x]), nums.map((x) => upto[x])], hot.map(([r, x]) => [r, x - 1]), from.map(([r, x]) => [r, x - 1])), trays: [tray('answer', answer)], ...o });
        push({ say: `The largest number asked for is ${top}. A 1 below a number means prime. At first every number from 2 on counts as one.`, pseudoLine: [1, 2, 3, 4], cppLine: [5, 6, 7, 9, 10, 11] });
        for (let p = 2; p * p <= top; p++) {
          if (!prime[p]) continue;
          const out = [];
          for (let x = p * p; x <= top; x += p) {
            if (prime[x]) out.push(x);
            prime[x] = 0;
          }
          push({ say: `${p} is a prime. Cross out its multiples from ${p * p} on${out.length ? `. New: ${out.join(', ')}` : ''}.`, pseudoLine: 7, cppLine: [15, 16, 17, 18] }, out.map((x) => [1, x]), [[0, p]]);
        }
        upto[0] = 0;
        for (const x of nums) upto[x] = upto[x - 1] + prime[x];
        push({ say: 'Go from left to right. In the lowest row, note how many primes there are up to each number.', pseudoLine: [8, 9, 10], cppLine: [23, 24, 25] }, nums.map((x) => [2, x]));
        for (const [l, r] of queries) {
          const v = upto[r] - upto[l - 1];
          const from = l > 1 ? [[2, l - 1]] : [];
          if (asks < 3) {
            asks++;
            push({ say: `How many primes lie between ${l} and ${r}?`, pseudoLine: [11, 12, 13], cppLine: [27, 28, 29], ask: ask(`Up to ${r} there are ${upto[r]} primes, up to ${l - 1} there are ${upto[l - 1]}, up to ${l} there are ${upto[l]}. How many lie between ${l} and ${r}?`, [v, `${upto[r]} - ${upto[l - 1]} = ${v}.`, true], [upto[r] - upto[l], `If ${l} is a prime, it must count.`], [upto[r], `Take away those before ${l}.`], [v + 1, `Subtract the primes up to ${l - 1}.`], [v + 2, `Subtract the primes up to ${l - 1}.`]) }, [[2, r]], from);
          }
          answer.push(v);
          push({ say: `${upto[r]} - ${upto[l - 1]} = ${v}.`, pseudoLine: [11, 12, 13], cppLine: [27, 28, 29] }, [[2, r]], from);
        }
        push({ say: `The answers are ${answer.join(', ')}.`, pseudoLine: 14, cppLine: 31, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Subtracting `upto[L]` instead of `upto[L - 1]`.',
    'Counting $1$ as a prime.',
    'Running the sieve again for each question.'
  ],
  quiz: [
    {
      q: 'There are $1000$ questions with numbers up to $1\\,000\\,000$. How much work is one question after the preparation?',
      choices: [
        { text: 'One subtraction', why: 'The totals are stored.', right: true },
        { text: 'Up to a million tests', why: 'That is the slow way without totals.' },
        { text: 'About $1000$ steps', why: 'Only two entries are read.' }
      ]
    },
    {
      q: 'How many primes lie between $14$ and $16$?',
      choices: [
        { text: '$0$', why: '$14 = 2 \\cdot 7$, $15 = 3 \\cdot 5$ and $16 = 2 \\cdot 8$.', right: true },
        { text: '$1$', why: '$15$ is odd but not a prime.' },
        { text: '$3$', why: 'None of the three is a prime.' }
      ]
    },
    {
      q: 'Which other questions can be answered in the same way?',
      choices: [
        { text: '"How many numbers from $L$ to $R$ have some property?"', why: 'Mark them with $1$ and $0$ and make totals.', right: true },
        { text: '"What is the largest prime between $L$ and $R$?"', why: 'A subtraction of totals cannot tell you that.' },
        { text: 'Only questions about primes', why: 'Any property that can be marked will do.' }
      ]
    }
  ],
  cost: {
    time: '$O(N \\log \\log N + q)$',
    timeExplain: '$N$ is the largest $R$. The sieve is nearly as fast as one walk, and each of the $q$ questions takes one step.',
    space: '$O(N)$',
    spaceExplain: 'Two arrays up to the largest $R$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-primes-in-range-l-to-r',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/maths-and-number-theory/count-primes-in-range-l-to-r'
  }
};
