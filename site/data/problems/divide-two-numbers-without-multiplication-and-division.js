// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const slow = [
  'procedure divide(a, b):',
  '  count = 0',
  '  while a >= b:',
  '    a = a - b',
  '    count = count + 1',
  '  return count'
];

const fast = [
  'procedure divide(a, b):',
  '  answer = 0',
  '  while a >= b:',
  '    piece = b, times = 1',
  '    while piece + piece <= a:',
  '      piece = piece + piece',
  '      times = times + times',
  '    a = a - piece',
  '    answer = answer + times',
  '  return answer'
];

export default {
  slug: 'divide-two-numbers-without-multiplication-and-division',
  topic: 'bit-manipulation',
  title: 'Divide Two Numbers without Multiplication and Division',
  summary: 'How often does $b$ fit into $a$? Compute the whole part of $a / b$ without multiplying, dividing or taking a remainder. Here $a$ is at least $0$ and $b$ at least $1$. With other signs, divide the sizes first and set the sign at the end.',
  defaultInput: { a: 47, b: 3 },
  extraInputs: [{ a: 2, b: 5 }, { a: 7, b: 7 }, { a: 0, b: 4 }, { a: 20, b: 6 }],
  makeInput() {
    const b = 2 + Math.floor(Math.random() * 6);
    return { a: b + Math.floor(Math.random() * 40), b };
  },
  expected({ a, b }) {
    return Math.floor(a / b);
  },
  cppTest: [
    'int main() {',
    '  for (int a = 0; a < 300; ++a) for (int b = 1; b < 40; ++b) if (divide(a, b) != a / b) return 1;',
    '  return divide(2000000, 3) == 666666 ? 0 : 1;',
    '}'
  ],
  whyCare: {
    hook: 'Taking away one $b$ after the other works, but with a billion it takes for ever. Take away big pieces first.',
    uses: [
      { title: 'How machines divide', detail: 'Simple processors have no command for dividing. They shift and subtract.' },
      { title: 'Doubling', detail: 'Doubling reaches a large number in few steps. The same idea makes powers fast.' }
    ]
  },
  story: {
    title: 'Paying with big notes',
    text: 'You owe $47$ and pay with bags of $3$ coins. Instead of handing over bag after bag, you tie bags together: $1$ bag, $2$, $4$, $8$. These are $3$, $6$, $12$ and $24$ coins. Hand over the largest bundle that fits, $24$. Now $23$ are left. The largest bundle is $12$, then $6$, then $3$. In all you gave $8 + 4 + 2 + 1 = 15$ bags, and $2$ coins are left. So $47 / 3$ is $15$.'
  },
  guessFirst: {
    question: 'What is the largest of $5, 10, 20, 40, 80$ that fits into $70$?',
    choices: ['$20$', '$40$', '$80$'],
    correctIndex: 1,
    explanation: '$40$ fits, $80$ is too large. So eight times $5$ can go at once.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'one-by-one',
      name: 'Take away one $b$ at a time',
      wasteful: null,
      idea: 'Subtract $b$ as long as it fits, and count.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        'int divide(int a, int b) {',
        '    int count = 0;',
        '    while (a >= b) {',
        '        a = a - b;',
        '        count++;',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does dividing mean here?',
          answer: 'Counting how often $b$ can be taken away.',
          choices: [
            { text: 'How often $b$ fits into $a$', why: 'So subtract and count.', right: true },
            { text: 'How far $a$ is from $b$', why: 'That is the difference.' },
            { text: 'How many digits $a$ has', why: 'That has little to do with $b$.' }
          ],
          code: ['take b away again and again and count'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One subtraction and one count.',
          choices: [
            { text: 'Subtract once, count once', why: 'Each round stands for one $b$.', right: true },
            { text: 'Halve $a$', why: 'Dividing is not allowed.' },
            { text: 'Add $b$ to $a$', why: '$a$ would grow for ever.' }
          ],
          code: ['while b fits into a:', '  take b away, count one'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What are the two lines?',
          answer: '`a = a - b` and `count = count + 1`.',
          choices: [
            { text: '$a$ gets smaller, `count` larger', why: 'Then compare again.', right: true },
            { text: '$b$ gets smaller', why: '$b$ stays the same all the time.' },
            { text: 'Both get smaller', why: '`count` starts at $0$ and grows.' }
          ],
          code: ['while b fits into a:', '  a = a - b', '  count = count + 1'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'What is left of $a$, and the count.',
          choices: [
            { text: '`a` and `count`', why: 'What is left in `a` at the end is the remainder.', right: true },
            { text: 'All values of $a$', why: 'Only the current one is needed.' },
            { text: 'Only the count', why: 'Then you could not tell when to stop.' }
          ],
          code: ['procedure divide(a, b):', '  count = 0', '  while b fits into a:', '    a = a - b', '    count = count + 1', '  return count'],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does $b$ still fit?',
          answer: 'As long as $a \\ge b$.',
          choices: [
            { text: '`a >= b`', why: 'With $a = b$ it fits exactly once more.', right: true },
            { text: '`a > b`', why: 'Then $6 / 3$ would give $1$.' },
            { text: '`a > 0`', why: 'Then $a$ could become negative.' }
          ],
          code: slow,
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$a$ is smaller than $b$. What comes out?',
          answer: '$0$. The loop does not run.',
          choices: [
            { text: '$0$', why: '$b$ does not fit even once.', right: true },
            { text: '$1$', why: 'It is rounded down.' },
            { text: '$a$', why: 'That is the remainder.' }
          ],
          code: slow,
          added: [5]
        }
      ],
      generateSteps({ a, b }) {
        const steps = [];
        let [left, count, asks] = [a, 0, 0];
        const push = (o) => steps.push({ items: [], trays: [{ label: `taken away, ${b} each`, items: Array.from({ length: count }, (_, i) => ({ id: i, val: b })), active: count ? [count - 1] : [] }], vars: { a: left, b, count }, ...o });
        push({ say: `How often does ${b} fit into ${a}? The count is 0.`, pseudoLine: 1, cppLine: 1 });
        for (;;) {
          const fits = left >= b;
          if (asks < 1 || (!fits && asks < 3)) {
            asks++;
            push({ say: `Does ${b} fit into ${left}?`, pseudoLine: 2, cppLine: 2, ask: ask(`a is ${left}, b is ${b}. What now?`, ['Take b away and count one', fits ? 'It fits.' : 'It does not fit any more.', fits], ['Stop', fits ? 'It still fits.' : `${left} is what remains.`, !fits], ['Take b away without counting', 'Each b that is taken away counts.']) });
          }
          if (!fits) break;
          left -= b;
          count++;
          push({ say: `${left} is left. The count is ${count}.`, pseudoLine: [3, 4], cppLine: [3, 4] });
        }
        push({ say: `${b} fits ${count} ${count === 1 ? 'time' : 'times'}.`, pseudoLine: 5, cppLine: 6, result: count });
        return steps;
      }
    },
    {
      id: 'doubling',
      name: 'Take away doubled pieces',
      wasteful: 'For a large $a$ and a small $b$ there are far too many rounds.',
      idea: 'Double $b$ as long as the result fits. Take this large piece away and note how many $b$s it holds. Repeat with what is left.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        'int divide(int a, int b) {',
        '    int answer = 0;',
        '    while (a >= b) {',
        '        long long piece = b;',
        '        int times = 1;',
        '        while (piece + piece <= a) {',
        '            piece = piece + piece;',
        '            times = times + times;',
        '        }',
        '        a = a - piece;',
        '        answer = answer + times;',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you take away many $b$s at once without multiplying?',
          answer: 'By doubling: $b$, $2b$, $4b$, $8b$.',
          choices: [
            { text: 'Double $b$ by adding it to itself', why: 'A few steps give a large piece.', right: true },
            { text: 'Guess a large number', why: 'You would have to multiply to check it.' },
            { text: 'Subtract in any order', why: 'It is still one $b$ at a time.' }
          ],
          code: ['take away the largest doubled piece that fits, again and again'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two loops are there?',
          answer: 'Outside: one piece after the other. Inside: doubling.',
          choices: [
            { text: 'A loop over pieces, and in it one that doubles', why: 'Each piece starts again from $b$.', right: true },
            { text: 'Only one that doubles', why: 'Usually more than one piece is needed.' },
            { text: 'Only one that subtracts', why: 'That is the slow way.' }
          ],
          code: ['while b fits into a:', '  double a piece until it would be too large', '  take it away and count its bs'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What must be doubled together with the piece?',
          answer: 'The number of $b$s in it.',
          choices: [
            { text: '`times`', why: 'A piece twice as large holds twice as many.', right: true },
            { text: '`a`', why: '$a$ only gets smaller.' },
            { text: '`answer`', why: 'It grows by `times` when the piece is taken.' }
          ],
          code: ['while b fits into a:', '  piece = b, times = 1', '  while the double still fits: double both', '  a = a - piece', '  answer = answer + times'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'What is left, the piece with its count, and the answer.',
          choices: [
            { text: '`a`, `piece`, `times`, `answer`', why: 'Four numbers in all.', right: true },
            { text: 'All pieces in a list', why: 'You can, but they are easily made again.' },
            { text: 'Only `a` and `b`', why: 'Then the count would be missing.' }
          ],
          code: ['procedure divide(a, b):', '  answer = 0', '  while b fits into a:', '    piece = b, times = 1', '    while the double still fits:', '      piece = piece + piece', '      times = times + times', ...fast.slice(7)],
          added: [0, 1, 5, 6, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you stop doubling?',
          answer: 'When the next double would be larger than $a$.',
          choices: [
            { text: 'When `piece + piece > a`', why: 'So the piece itself still fits.', right: true },
            { text: 'When `piece > a`', why: 'Then the piece is too large already.' },
            { text: 'After $b$ rounds', why: 'It depends on $a$.' }
          ],
          code: fast,
          added: [2, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What about negative numbers?',
          answer: 'Divide the sizes. The result is negative if exactly one of the two is.',
          choices: [
            { text: 'Work with the sizes, then set the sign', why: 'For the smallest `int` you need a larger type for its size.', right: true },
            { text: 'Subtract until it is positive', why: '$a$ would only get further away.' },
            { text: 'They cannot be divided', why: 'They can.' }
          ],
          code: fast,
          added: [9]
        }
      ],
      generateSteps({ a, b }) {
        const steps = [];
        const taken = [];
        let [left, answer, asks, piece, times] = [a, 0, 0, null, null];
        const push = (o) => steps.push({ items: [], trays: [{ label: 'pieces taken away', items: taken.map(([p, t], i) => ({ id: i, val: `${p} = ${t} · ${b}` })), active: [] }], vars: { a: left, b, ...(piece === null ? {} : { piece, times }), answer }, ...o });
        push({ say: `How often does ${b} fit into ${a}? The answer starts at 0.`, pseudoLine: 1, cppLine: 1 });
        while (left >= b) {
          [piece, times] = [b, 1];
          push({ say: `${left} is left. The piece starts at ${b}, that is one b.`, pseudoLine: [2, 3], cppLine: [2, 3, 4] });
          for (;;) {
            const fits = piece + piece <= left;
            if (asks < 3 && (fits ? asks < 1 : true)) {
              asks++;
              push({ say: `Would the double, ${piece * 2}, still fit into ${left}?`, pseudoLine: 4, cppLine: 5, ask: ask(`The piece is ${piece}, and ${left} is left. What now?`, ['Double the piece', fits ? `${piece * 2} still fits.` : `${piece * 2} is too large.`, fits], [`Take ${piece} away`, fits ? 'A larger piece still fits.' : `${piece * 2} would be too large.`, !fits], [`Take ${piece * 2} away`, fits ? 'First double, for an even larger piece may fit.' : 'That is more than is left.']) });
            }
            if (!fits) break;
            piece += piece;
            times += times;
            push({ say: `Double: ${piece} is ${times} times ${b}.`, pseudoLine: [5, 6], cppLine: [6, 7] });
          }
          left -= piece;
          answer += times;
          taken.push([piece, times]);
          push({ say: `Take ${piece} away. ${left} is left, and the answer is ${answer}.`, pseudoLine: [7, 8], cppLine: [9, 10] });
        }
        if (!asks) push({ say: `${b} does not fit into ${left}.`, pseudoLine: 2, cppLine: 2, ask: ask(`${left} is smaller than ${b}. What is the answer?`, ['0', 'b does not fit even once.', true], ['1', 'The answer is rounded down.'], [`${left + 2}`, 'b does not fit even once.']) });
        push({ say: `${left} is smaller than ${b}. The answer is ${answer}.`, pseudoLine: [2, 9], cppLine: [2, 12], result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Doubling once too often, so that the piece does not fit.',
    'Letting `piece + piece` overflow. For large numbers use a larger type.',
    'Forgetting the smallest `int` divided by $-1$. The result does not fit into an `int`.'
  ],
  quiz: [
    {
      q: 'What is left in `a` at the end?',
      choices: [
        { text: 'The remainder', why: 'It is what $b$ did not fit into.', right: true },
        { text: '$0$ in any case', why: 'Only if it divides evenly.' },
        { text: 'The answer', why: 'That is collected in `answer`.' }
      ]
    },
    {
      q: '$13 / 1$ with pieces: which ones are taken?',
      choices: [
        { text: '$8, 4, 1$', why: 'These are the bits of $13$.', right: true },
        { text: '$13$ at once', why: '$13$ is not made by doubling $1$.' },
        { text: '$6, 6, 1$', why: '$6$ is not a doubled $1$ either.' }
      ]
    },
    {
      q: 'The answer has $k$ bits. How many pieces are taken at most?',
      choices: [
        { text: '$k$', why: 'Each piece stands for one bit of the answer.', right: true },
        { text: '$2^k$', why: 'That would be the slow way.' },
        { text: '$1$', why: 'Only if the answer is a power of two.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log^2 a)$',
    timeExplain: 'At most about $\\log a$ pieces, and each is found with at most about $\\log a$ doublings.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/divide-two-numbers-without-multiplication-and-division',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/bit-manipulation/divide-two-integers-without-multiplication-division-modulo'
  }
};
