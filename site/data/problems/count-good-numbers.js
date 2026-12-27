// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const M = 1000000007n;

const plan = [
  'procedure power(x, e):',
  '  if e == 0:',
  '    return 1',
  '  half = power(x, e // 2)',
  '  full = half * half mod M',
  '  if e mod 2 == 1:',
  '    full = full * x mod M',
  '  return full',
  'procedure goodNumbers(n):',
  '  even = (n + 1) // 2',
  '  odd = n // 2',
  '  return power(5, even) * power(4, odd) mod M'
];

export default {
  slug: 'count-good-numbers',
  topic: 'recursion',
  title: 'Count Good Numbers',
  summary: 'A text of $n$ digits is good if an even digit stands at each even place ($0, 2, 4, \\dots$) and a prime digit ($2, 3, 5, 7$) at each odd place. A leading $0$ is allowed. How many good texts are there? Give the count modulo $1\\,000\\,000\\,007$.',
  defaultInput: { n: 11 },
  extraInputs: [{ n: 1 }, { n: 4 }, { n: 50 }],
  makeInput() {
    return { n: 1 + Math.floor(Math.random() * 40) };
  },
  expected({ n }) {
    let ways = 1n;
    for (let place = 0; place < n; place++) ways = (ways * (place % 2 ? 4n : 5n)) % M;
    return Number(ways);
  },
  cppTest: [
    'int main() {',
    '  long long want = 1;',
    '  for (int n = 1; n <= 3000; ++n) {',
    '    want = want * (n % 2 ? 5 : 4) % 1000000007LL;',
    '    if (goodNumbers(n) != want) return 1;',
    '  }',
    '  return goodNumbers(1) == 5 && goodNumbers(4) == 400 && goodNumbers(50) == 564908303 ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: 'The text may have a million billion digits. The answer still takes only about a hundred steps.',
    uses: [
      { title: 'Counting passwords', detail: 'Choices for each place multiply. With many places, you need a fast power.' },
      { title: 'Secret codes', detail: 'Many ways to encrypt rest on large powers with a modulus.' }
    ]
  },
  story: {
    title: 'Five times four times five times four',
    text: 'At an even place you may choose from $0, 2, 4, 6, 8$, so $5$ digits. At an odd place from $2, 3, 5, 7$, so $4$ digits. Every choice goes with every other, so you multiply. That gives a power of $5$ times a power of $4$. And a power is quick to work out: $5^6$ is $5^3$ times $5^3$. So work out half of the exponent, multiply the result by itself, and for an odd exponent multiply by the base once more.'
  },
  guessFirst: {
    question: 'How many good texts have $3$ digits?',
    choices: ['$5 + 4 + 5 = 14$', '$5 \\cdot 4 \\cdot 5 = 100$', '$10 \\cdot 10 \\cdot 10 = 1000$'],
    correctIndex: 1,
    explanation: 'Places $0$ and $2$ have $5$ choices, place $1$ has $4$, and the choices multiply.'
  },
  onlyOneNote: 'Multiplying place by place gives the same number. With $10^{15}$ places it would take years, so the power has to be worked out by halving.',
  approaches: [
    {
      id: 'power-by-halving',
      name: 'Power by halving',
      wasteful: null,
      idea: 'Count the even and the odd places. The answer is $5$ to the first count times $4$ to the second. Work out each power by halving the exponent.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        'using namespace std;',
        '',
        'const long long M = 1000000007;',
        '',
        'long long power(long long x, long long e) {',
        '    if (e == 0) {',
        '        return 1;',
        '    }',
        '    long long half = power(x, e / 2);',
        '    long long full = half * half % M;',
        '    if (e % 2 == 1) {',
        '        full = full * x % M;',
        '    }',
        '    return full;',
        '}',
        '',
        'long long goodNumbers(long long n) {',
        '    long long even = (n + 1) / 2;',
        '    long long odd = n / 2;',
        '    return power(5, even) * power(4, odd) % M;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the number of good texts?',
          answer: '$5$ for each even place and $4$ for each odd place, all multiplied.',
          choices: [
            { text: 'The choices of all places, multiplied', why: 'Every choice at one place goes with every choice at the others.', right: true },
            { text: 'The choices of all places, added', why: 'Adding fits only when you choose one place or another.' },
            { text: '$10^n$', why: 'That counts all texts of digits.' }
          ],
          code: ['answer = 5^(even places) * 4^(odd places)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats when you work out a power?',
          answer: 'The same question with half the exponent.',
          choices: [
            { text: 'A power with half the exponent', why: '$x^{10}$ is $x^5$ times $x^5$.', right: true },
            { text: 'A power with an exponent smaller by one', why: 'That works but takes as many steps as the exponent is large.' },
            { text: 'A power with half the base', why: 'The base stays the same.' }
          ],
          code: ['power(x, e): get power(x, e // 2) and multiply it by itself', 'answer = power(5, even) * power(4, odd)'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have $x^3$ and want $x^7$. How?',
          answer: '$x^3 \\cdot x^3 \\cdot x$.',
          choices: [
            { text: 'Square it and multiply by $x$ once more', why: 'An odd exponent leaves one factor over.', right: true },
            { text: 'Square it', why: 'That gives $x^6$.' },
            { text: 'Square it and multiply by $x^3$', why: 'That gives $x^9$.' }
          ],
          code: ['power(x, e):', '  half = power(x, e // 2)', '  full = half * half', '  one factor x more if e is odd', 'answer = power(5, even) * power(4, odd)'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `half` stored?',
          answer: 'It is used twice, but should be worked out only once.',
          choices: [
            { text: 'So that the call is made only once', why: 'Two calls per level would undo all the gain.', right: true },
            { text: 'So that it can be shown at the end', why: 'Only the last result is needed.' },
            { text: 'Because the modulus needs it', why: 'The modulus works on any number.' }
          ],
          code: [...plan.slice(0, 5), '  one factor x more if e is odd', '  return full', ...plan.slice(8, 9), '  even = (n + 1) // 2, odd = n // 2', plan[11]],
          added: [3, 4, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The text has $n = 7$ digits. How many even places are there?',
          answer: '$4$: the places $0, 2, 4, 6$.',
          choices: [
            { text: '$4$', why: 'Counting starts at $0$, so an odd $n$ has one even place more.', right: true },
            { text: '$3$', why: 'These are the odd places $1, 3, 5$.' },
            { text: '$7$', why: 'Every second place is odd.' }
          ],
          code: plan,
          added: [5, 6, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is `power(4, 0)`? It is needed for $n = 1$.',
          answer: '$1$. With no factors, a product stays as it is.',
          choices: [
            { text: '$1$', why: 'Then $5 \\cdot 1 = 5$ texts with one digit.', right: true },
            { text: '$0$', why: 'Then there would be no texts with one digit.' },
            { text: '$4$', why: 'That is $4^1$.' }
          ],
          code: plan,
          added: [1, 2, 11]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const open = [];
        const known = [];
        let asks = 0;
        const even = Math.floor((n + 1) / 2);
        const odd = Math.floor(n / 2);
        const push = (o) => steps.push({ items: [], callStack: [...open], trays: [{ label: 'known powers', items: known.map(([id, val]) => ({ id, val })), active: [] }], vars: { n, even, odd }, ...o });
        push({ say: `${n} ${n === 1 ? 'digit' : 'digits'}: ${even} at even places and ${odd} at odd places. The answer is 5^${even} · 4^${odd}.`, pseudoLine: [9, 10], cppLine: [17, 18] });
        const power = (x, e) => {
          open.push(`power(${x}, ${e})`);
          if (e === 0) {
            push({ say: 'The exponent is 0. The result is 1.', pseudoLine: [1, 2], cppLine: [5, 6] });
            open.pop();
            return 1n;
          }
          const h = Math.floor(e / 2);
          push({ say: `For ${x}^${e}, first work out ${x}^${h}.`, pseudoLine: 3, cppLine: 8 });
          const half = power(x, h);
          const o = { say: `${x}^${h} is ${half}. Now get ${x}^${e}.`, pseudoLine: 4, cppLine: 9 };
          if (asks < 4 && e > 1) {
            asks++;
            o.ask = ask(`${x}^${h} = ${half}. How do you get ${x}^${e}?`,
              ['Multiply it by itself', e % 2 ? `That gives only ${x}^${e - 1}.` : `${h} + ${h} = ${e}.`, e % 2 === 0],
              [`Multiply it by itself, then by ${x}`, e % 2 ? `${h} + ${h} + 1 = ${e}.` : `That gives ${x}^${e + 1}.`, e % 2 === 1],
              [`Multiply it by ${x}`, `That gives ${x}^${h + 1}.`]);
          }
          push(o);
          let full = (half * half) % M;
          if (e % 2) full = (full * BigInt(x)) % M;
          const wraps = half * half * (e % 2 ? BigInt(x) : 1n) >= M;
          known.push([`${x}^${e}`, `${x}^${e} = ${full}`]);
          push({ say: `${x}^${e} is ${full}${wraps ? ' after dividing by M and keeping the rest' : ''}.`, pseudoLine: e % 2 ? [5, 6, 7] : [5, 7], cppLine: e % 2 ? [10, 11, 13] : [10, 13] });
          open.pop();
          return full;
        };
        const a = power(5, even);
        const b = power(4, odd);
        const answer = Number((a * b) % M);
        push({ say: `${a} · ${b}${a * b >= M ? ', modulo M,' : ''} is ${answer}.`, pseudoLine: 11, cppLine: 19, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Calling the half power twice instead of storing it. Then nothing is gained.',
    'Forgetting the modulus after one of the products. The numbers then grow out of range.',
    'Mixing up even and odd places when $n$ is odd.'
  ],
  quiz: [
    {
      q: 'How many calls does `power(5, 1000)` make, about?',
      choices: [
        { text: 'About $11$', why: 'The exponent is halved until it is $0$.', right: true },
        { text: 'About $1000$', why: 'That is lowering the exponent by one each time.' },
        { text: 'About $500$', why: 'The halving goes on, it does not happen only once.' }
      ]
    },
    {
      q: 'Why may you take the modulus after every product?',
      choices: [
        { text: 'The rest of a product depends only on the rests of its factors', why: 'So the final rest comes out the same.', right: true },
        { text: 'Because the numbers never get that large', why: 'They do, very soon.' },
        { text: 'Because M is even', why: 'M is odd, and it does not matter here.' }
      ]
    },
    {
      q: 'Which text is good?',
      choices: [
        { text: '`2582`', why: 'Even digits $2, 8$ at places $0, 2$ and primes $5, 2$ at places $1, 3$.', right: true },
        { text: '`3245`', why: 'At place $0$ stands a $3$, which is odd.' },
        { text: '`2141`', why: '$1$ is not a prime.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each call halves the exponent.',
    space: '$O(\\log n)$',
    spaceExplain: 'The calls that wait for their half.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-good-numbers',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/count-good-numbers'
  }
};
