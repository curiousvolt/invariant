// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'pow(x,n)',
  topic: 'recursion',
  title: 'Pow(x,n)',
  summary: 'Work out $x^n$ for a number $x$ and a whole number $n$. If $n$ is negative, the result is $1 / x^{-n}$. The number $n$ can be as large as two billion.',
  defaultInput: { x: 2, n: 10 },
  extraInputs: [{ x: 3, n: 5 }, { x: 0.5, n: -2 }, { x: 7, n: 0 }, { x: -2, n: 7 }],
  makeInput() {
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    return Math.random() < 0.25 ? { x: 0.5, n: -2 - Math.floor(Math.random() * 6) } : { x: pick([2, 3, -2, 4]), n: 5 + Math.floor(Math.random() * 6) };
  },
  expected({ x, n }) {
    return x ** n;
  },
  cppTest: [
    '#include <cmath>',
    '#include <cstdlib>',
    'int main() {',
    '  auto near = [](double a, double b) { return fabs(a - b) <= 1e-9 * fmax(1.0, fabs(b)); };',
    '  if (!near(power(2, 10), 1024) || !near(power(2, -2), 0.25) || !near(power(2.5, 2), 6.25) || !near(power(2.1, 3), 9.261)) return 1;',
    '  if (!near(power(5, 0), 1) || !near(power(0, 5), 0) || !near(power(-1, 1000001), -1) || !near(power(1, -1000000), 1) || !near(power(-3, 3), -27)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    double x = (rand() % 400 - 200) / 100.0;',
    '    int n = rand() % 25 - 8;',
    '    if (x == 0 && n <= 0) continue;',
    '    double want = 1;',
    '    for (int i = 0; i < abs(n); ++i) want = n > 0 ? want * x : want / x;',
    '    if (fabs(power(x, n) - want) > 1e-9 * fmax(1.0, fabs(want))) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'With this trick a power with the exponent two billion takes about $31$ rounds and not two billion.',
    uses: [
      { title: 'Secure connections', detail: 'Codes for the internet work with powers whose exponents have hundreds of digits. Without halving they could not be computed at all.' },
      { title: 'Growth over many years', detail: 'Interest and populations grow by the same factor each year. The result after $n$ years is a power.' }
    ]
  },
  story: {
    title: 'Folding a sheet of paper',
    text: 'Fold a sheet of paper once and it is $2$ layers thick. Fold it again: $4$, then $8$. Each fold doubles what is there already, and nobody adds the layers one by one. It is the same with powers. Once you know $x^5$, one multiplication gives you $x^{10}$, since $x^{10} = x^5 \\cdot x^5$. So only half of the exponent has to be worked out.'
  },
  guessFirst: {
    question: 'You know $3^{8} = 6561$. How many more multiplications do you need for $3^{16}$?',
    choices: ['$8$', '$2$', '$1$'],
    correctIndex: 2,
    explanation: '$3^{16} = 3^8 \\cdot 3^8$. That is a single multiplication.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'one-by-one',
      name: 'Multiply again and again',
      wasteful: null,
      idea: 'Start with $1$ and multiply by $x$, $n$ times. If $n$ is negative, work out the power with $-n$ and divide $1$ by it.',
      hasCallStack: false,
      pseudo: [
        'procedure power(x, n):',
        '  if n < 0:',
        '    return 1 / power(x, -n)',
        '  result = 1',
        '  while n > 0:',
        '    result = result * x',
        '    n = n - 1',
        '  return result'
      ],
      cpp: [
        'double power(double x, long long n) {',
        '    if (n < 0) {',
        '        return 1 / power(x, -n);',
        '    }',
        '    double result = 1;',
        '    while (n > 0) {',
        '        result = result * x;',
        '        n = n - 1;',
        '    }',
        '    return result;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does $x^n$ mean for a positive $n$?',
          answer: 'The number $x$ multiplied by itself, with $n$ factors.',
          choices: [
            { text: 'A product with $n$ factors $x$', why: '$2^4 = 2 \\cdot 2 \\cdot 2 \\cdot 2$.', right: true },
            { text: 'The product of $x$ and $n$', why: '$2^4$ is $16$ and not $8$.' },
            { text: 'A product with $x$ factors $n$', why: 'That would be $n^x$.' }
          ],
          code: ['multiply n factors x'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How often do you multiply, if you start with $1$?',
          answer: '$n$ times.',
          choices: [
            { text: '$n$ times', why: 'Each round brings in one factor.', right: true },
            { text: '$n - 1$ times', why: 'That is so if you start with $x$.' },
            { text: '$x$ times', why: '$x$ is the factor, not the count.' }
          ],
          code: ['repeat n times:', '  multiply the result by x'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What changes in one round?',
          answer: 'The result grows by one factor, and one round less is left.',
          choices: [
            { text: 'One factor more, one round less', why: 'When no round is left, the result is ready.', right: true },
            { text: '`x` becomes larger', why: 'The factor stays the same.' },
            { text: 'Only the result', why: 'Then the loop would never end.' }
          ],
          code: ['while n > 0:', '  result = result * x', '  n = n - 1'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With what does the result begin?',
          answer: 'With $1$. Multiplying by $1$ changes nothing, and $x^0$ is $1$.',
          choices: [
            { text: 'With $1$', why: 'So $n = 0$ is right without a special case.', right: true },
            { text: 'With $0$', why: 'Then every product would be $0$.' },
            { text: 'With $n$', why: '$n$ is no factor.' }
          ],
          code: ['result = 1', 'while n > 0:', '  result = result * x', '  n = n - 1', 'return result'],
          added: [0, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is $2^{-3}$?',
          answer: '$1 / 2^3$, so $0.125$.',
          choices: [
            { text: '$1 / 2^3$', why: 'A negative exponent means: divide and do not multiply.', right: true },
            { text: '$-2^3$', why: 'The result is small, not negative.' },
            { text: '$0$', why: 'It is close to $0$, but not equal.' }
          ],
          code: ['procedure power(x, n):', '  if n < 0:', '    return 1 / power(x, -n)', '  result = 1', '  while n > 0:', '    result = result * x', '    n = n - 1', '  return result'],
          added: [0, 1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The smallest `int` is $-2147483648$. What happens if you write `-n` with an `int`?',
          answer: '$2147483648$ does not fit into an `int`. That is why `n` is a `long long` here.',
          choices: [
            { text: 'The result does not fit', why: 'The largest `int` is $2147483647$.', right: true },
            { text: 'Nothing, it works', why: 'There is one negative `int` more than positive ones.' },
            { text: 'It becomes $0$', why: 'It is not that harmless: the result is not defined.' }
          ],
          code: ['procedure power(x, n):', '  if n < 0:', '    return 1 / power(x, -n)', '  result = 1', '  while n > 0:', '    result = result * x', '    n = n - 1', '  return result'],
          added: [2]
        }
      ],
      generateSteps({ x, n }) {
        const m = Math.abs(n);
        const steps = [];
        let result = 1;
        let asks = 0;
        const items = Array.from({ length: Math.max(m, 1) }, (_, i) => ({ id: `f${i}`, val: m ? x : 1 }));
        const push = (o, k) => steps.push({ items, sorted: Array.from({ length: k }, (_, i) => i), active: [], ...o });
        push({ say: n < 0 ? `The exponent is negative. Work out ${x}^${m} first, and divide 1 by it at the end.` : m ? `Each tile is one factor ${x}. Begin with 1.` : 'There is no factor at all. The result stays 1.', vars: { result, n: m }, pseudoLine: n < 0 ? [1, 2, 3] : 3, cppLine: n < 0 ? [1, 2, 4] : 4 }, 0);
        for (let i = 0; i < m; i++) {
          if (i > 0 && asks < 2) {
            asks++;
            push({
              say: `The result is ${result}, and ${m - i} factor${m - i === 1 ? ' is' : 's are'} left.`,
              ask: { q: `The result is ${result}, and it is multiplied by ${x}. What comes out?`, choices: [
                { text: `${result * x}`, why: `${result} times ${x}.`, right: true },
                ...others(result * x, [[result + x, 'Multiply, do not add.'], [result * m, `The factor is ${x}, not the exponent.`], [result, 'The result has to change.'], [result * x + 1, 'Nothing is added.']])
              ] },
              vars: { result, n: m - i }, pseudoLine: 4, cppLine: 5
            }, i);
          }
          result *= x;
          push({ say: `Multiply by ${x}: ${result}. ${m - i - 1 === 1 ? '1 factor is' : `${m - i - 1} factors are`} left.`, vars: { result, n: m - i - 1 }, pseudoLine: [4, 5, 6], cppLine: [5, 6, 7], active: [i] }, i);
        }
        const answer = n < 0 ? 1 / result : result;
        push({ say: n < 0 ? `Now divide: 1 / ${result} = ${answer}.` : `${x}^${n} is ${answer}.`, vars: { result: answer, n }, pseudoLine: n < 0 ? 2 : 7, cppLine: n < 0 ? 2 : 9, result: answer }, m);
        return steps;
      }
    },
    {
      id: 'halve',
      name: 'Halve the exponent',
      wasteful: 'The first way needs one multiplication for each factor. With an exponent of two billion that takes seconds, although nearly all of the work is repeated.',
      idea: 'Work out the power with half the exponent once, and multiply it by itself. If $n$ is odd, one factor $x$ is still missing. The exponent $10$ needs only the calls for $5$, $2$, $1$ and $0$.',
      hasCallStack: true,
      pseudo: [
        'procedure power(x, n):',
        '  if n < 0:',
        '    return 1 / power(x, -n)',
        '  if n == 0:',
        '    return 1',
        '  half = power(x, floor(n / 2))',
        '  if n % 2 == 0:',
        '    return half * half',
        '  return half * half * x'
      ],
      cpp: [
        'double power(double x, long long n) {',
        '    if (n < 0) {',
        '        return 1 / power(x, -n);',
        '    }',
        '    if (n == 0) {',
        '        return 1;',
        '    }',
        '    double half = power(x, n / 2);',
        '    if (n % 2 == 0) {',
        '        return half * half;',
        '    }',
        '    return half * half * x;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have $x^6$. How do you get $x^{12}$ in one step?',
          answer: 'Multiply $x^6$ by itself.',
          choices: [
            { text: 'Multiply it by itself', why: '$6 + 6 = 12$ factors.', right: true },
            { text: 'Multiply it by $2$', why: 'That doubles the value, not the exponent.' },
            { text: 'Multiply it by $x$', why: 'That gives $x^7$.' }
          ],
          code: ['work out half of the factors once, and multiply that by itself'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'How do you get the power with half the exponent?',
          answer: 'In the same way: halve again. So the procedure calls itself.',
          choices: [
            { text: 'The procedure calls itself', why: 'It is the same task with a smaller exponent.', right: true },
            { text: 'With a loop over all factors', why: 'It would be right, but save only half of the work.' },
            { text: 'By taking the square root', why: 'You do not have $x^n$ yet.' }
          ],
          code: ['power(x, n):', '  half = power(x, floor(n / 2))', '  multiply half by itself'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why is the result kept in `half`, and `power` not called twice?',
          answer: 'Two calls would do the same work twice, at every level. Nothing would be saved.',
          choices: [
            { text: 'Otherwise the work is done twice at each level', why: 'There would be about $n$ calls again.', right: true },
            { text: 'Two calls would give different results', why: 'Both give the same.' },
            { text: 'It is only shorter to write', why: 'It is the heart of the matter: one call and not two.' }
          ],
          code: ['power(x, n):', '  half = power(x, floor(n / 2))', '  return half * half'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does each call keep for itself while it waits?',
          answer: 'Its own `n`, to know afterwards whether it was odd.',
          choices: [
            { text: 'Its own `n`', why: '`half` arrives when the inner call comes back.', right: true },
            { text: 'All results so far', why: 'One number, `half`, is enough.' },
            { text: 'Nothing', why: 'Without `n` the last step could not be decided.' }
          ],
          code: ['procedure power(x, n):', '  half = power(x, floor(n / 2))', '  return half * half'],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is missing in `half * half` for $n = 7$?',
          answer: 'One factor. Half of $7$ is cut to $3$, and $3 + 3$ is only $6$.',
          choices: [
            { text: 'One factor $x$', why: 'So multiply by $x$ once more if $n$ is odd.', right: true },
            { text: 'Nothing', why: '$3 + 3$ is $6$, not $7$.' },
            { text: 'Three factors $x$', why: 'Both halves together have $6$ factors already.' }
          ],
          code: ['procedure power(x, n):', '  half = power(x, floor(n / 2))', '  if n % 2 == 0:', '    return half * half', '  return half * half * x'],
          added: [2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Where does the halving stop?',
          answer: 'At $n = 0$, with the result $1$. A negative $n$ is turned round at the very start.',
          choices: [
            { text: 'At $n = 0$, with $1$', why: 'Half of $1$ is cut to $0$, so every way ends there.', right: true },
            { text: 'At $n = 0$, with $0$', why: 'Then all results would be $0$.' },
            { text: 'It stops by itself', why: 'Half of $0$ is $0$ again. Without a stop it would go on forever.' }
          ],
          code: ['procedure power(x, n):', '  if n < 0:', '    return 1 / power(x, -n)', '  if n == 0:', '    return 1', '  half = power(x, floor(n / 2))', '  if n % 2 == 0:', '    return half * half', '  return half * half * x'],
          added: [1, 2, 3, 4]
        }
      ],
      generateSteps({ x, n }) {
        const steps = [];
        const chain = [];
        if (n < 0) chain.push(n);
        for (let k = Math.abs(n); ; k = Math.floor(k / 2)) { chain.push(k); if (!k) break; }
        const got = chain.map(() => '·');
        const cut = n < 0 ? 1 : 0;
        const push = (o, at, depth) => steps.push({ items: [], grid: asTiles({ rows: [['n', ...chain], ['x^n', ...got]], active: [[0, at + 1], [1, at + 1]], done: got.map((v, i) => [v, i]).filter(([v, i]) => v !== '·' && i !== at).map(([, i]) => [1, i + 1]) }), callStack: chain.slice(0, depth + 1).map((k) => `power(${x}, ${k})`), ...o });
        chain.forEach((k, i) => {
          if (k < 0) push({ say: `${k} is negative. Ask for ${x}^${-k} and divide 1 by it later.`, vars: { x, n: k }, pseudoLine: [1, 2], cppLine: [1, 2] }, i, i);
          else if (k > 0) push({ say: `${x}^${k}: first ask for ${x}^${chain[i + 1]}, since half of ${k} is ${k / 2}${k % 2 ? `, cut to ${chain[i + 1]}` : ''}.`, vars: { x, n: k }, pseudoLine: [3, 5], cppLine: [4, 7] }, i, i);
        });
        const last = chain.length - 1;
        got[last] = 1;
        push({ say: `${x}^0 is 1. Now go back up.`, vars: { x, n: 0 }, pseudoLine: [3, 4], cppLine: [4, 5] }, last, last);
        let asks = 0;
        for (let i = last - 1; i >= cut; i--) {
          const k = chain[i];
          const half = got[i + 1];
          const value = k % 2 ? half * half * x : half * half;
          if (asks < 3 && i < last - 1) {
            asks++;
            push({
              say: `Back at ${x}^${k}. half is ${half}.`,
              ask: { q: `n is ${k}, x is ${x} and half is ${half}. What does this call return?`, choices: [
                { text: `${value}`, why: k % 2 ? `${k} is odd: ${half} · ${half} · ${x}.` : `${k} is even: ${half} · ${half}.`, right: true },
                ...others(value, [[k % 2 ? half * half : half * half * x, k % 2 ? `One factor ${x} is still missing, because ${k} is odd.` : `${k} is even, so no factor is missing.`], [half + half, 'Multiply half by itself, do not add it.'], [half * x, 'half has to be taken twice.'], [value + 1, 'Nothing is added.']])
              ] },
              vars: { x, n: k, half }, pseudoLine: 5, cppLine: 7
            }, i, i);
          }
          got[i] = value;
          push({ say: k % 2 ? `${k} is odd: ${half} · ${half} · ${x} = ${value}.` : `${k} is even: ${half} · ${half} = ${value}.`, vars: { x, n: k, half }, pseudoLine: k % 2 ? [6, 8] : [6, 7], cppLine: k % 2 ? [8, 11] : [8, 9] }, i, i);
        }
        let answer = got[cut];
        if (n < 0) { answer = 1 / got[1]; got[0] = answer; }
        push({ say: n < 0 ? `Divide: 1 / ${got[1]} = ${answer}.` : `${x}^${n} is ${answer}. It took ${last} halving${last === 1 ? '' : 's'}.`, vars: { x, n }, pseudoLine: n < 0 ? 2 : n === 0 ? 4 : n % 2 ? 8 : 7, cppLine: n < 0 ? 2 : n === 0 ? 5 : n % 2 ? 11 : 9, result: answer }, 0, 0);
        return steps;
      }
    }
  ],
  slips: [
    'Calling `power(x, n / 2)` twice and not keeping the result. Then nothing is saved.',
    'Forgetting the extra factor for an odd $n$.',
    'Writing `-n` with an `int`. For the smallest `int` the result does not fit.'
  ],
  quiz: [
    {
      q: 'Which exponents are asked for on the way to $x^{13}$?',
      choices: [
        { text: '$13, 6, 3, 1, 0$', why: 'Each time half, cut to a whole number.', right: true },
        { text: '$13, 12, 11, \\dots, 0$', why: 'That is the way without halving.' },
        { text: '$13, 7, 4, 2, 1$', why: 'The half is cut down, not rounded up.' }
      ]
    },
    {
      q: 'About how many calls does the exponent $1000000$ need?',
      choices: [
        { text: '$21$', why: '$2^{20}$ is a little more than a million.', right: true },
        { text: '$1000$', why: 'That is the square root. Halving is much faster.' },
        { text: '$500000$', why: 'Halving goes on until $0$ is reached.' }
      ]
    },
    {
      q: 'A task asks for the last $9$ digits of $3^{1000000}$. What do you do?',
      choices: [
        { text: 'Take the remainder after every multiplication', why: 'So the numbers stay small, and the last digits stay right.', right: true },
        { text: 'Work out the power as a `double` and cut it', why: 'It is far too large, and a `double` keeps only about $16$ digits.' },
        { text: 'It cannot be done', why: 'Remainders and multiplying go together well.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each call halves the exponent. Multiplying again and again takes $O(n)$.',
    space: '$O(\\log n)$',
    spaceExplain: 'The halved calls wait for each other. The loop needs $O(1)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pow(x,n)',
    blog: null
  }
};
