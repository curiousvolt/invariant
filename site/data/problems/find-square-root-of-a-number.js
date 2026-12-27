// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'find-square-root-of-a-number',
  topic: 'binary-search',
  title: 'Find square root of a number',
  summary: 'Given a whole number $n$, find its square root rounded down: the largest whole number whose square is not above $n$.',
  defaultInput: { n: 28 },
  extraInputs: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 49 }],
  makeInput() {
    return { n: 5 + Math.floor(Math.random() * 60) };
  },
  expected({ n }) {
    return Math.floor(Math.sqrt(n));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int n = 0; n <= 20000; ++n) {',
    '    int want = 0;',
    '    while ((long long)(want + 1) * (want + 1) <= n) ++want;',
    '    if (squareRoot(n) != want) return 1;',
    '  }',
    '  if (squareRoot(2147483647) != 46340) return 1;',
    '  if (squareRoot(2147395600) != 46340) return 1;',
    '  if (squareRoot(2147395599) != 46339) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You can undo multiplying without knowing how: guess the number, multiply, and see whether you guessed too high or too low.',
    uses: [
      { title: 'A square from tiles', detail: 'With $28$ square tiles, the largest full square you can lay is $5$ by $5$. Three tiles are left over.' },
      { title: 'How far to look for factors', detail: 'To see whether $n$ is a prime number it is enough to try divisors up to its square root. So you first need that limit.' }
    ]
  },
  story: {
    title: 'A guess you can check',
    text: 'Finding a root looks hard, because there is no simple key for it like plus or times. But checking a guess is easy: multiply it by itself. Many problems have this shape. The answer is hard to work out and easy to test, and then a good way of guessing is all you need.'
  },
  guessFirst: {
    question: 'You want the square root of $1{,}000{,}000$, rounded down, and guess the middle of what is left each time. About how many guesses do you need?',
    choices: ['About $1{,}000$', 'About $20$', 'About $500{,}000$'],
    correctIndex: 1,
    explanation: 'Each guess halves the range from $1$ to $1{,}000{,}000$. After $20$ halvings only one number is left, because $2^{20}$ is a little more than a million.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'count-up',
      name: 'Try 1, 2, 3, ...',
      wasteful: null,
      idea: 'Start at $0$ and go up by one as long as the next number\'s square still fits into $n$.',
      hasCallStack: false,
      pseudo: [
        'root = 0',
        'while (root + 1) * (root + 1) <= n:',
        '  root = root + 1',
        'return root'
      ],
      cpp: [
        'int squareRoot(int n) {',
        '    int root = 0;',
        '    while ((root + 1LL) * (root + 1) <= n) {',
        '        root++;',
        '    }',
        '    return root;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can you tell whether $5$ is too large to be the root of $28$?',
          answer: 'Multiply it by itself. $25$ is not above $28$, so $5$ is not too large.',
          choices: [
            { text: 'Work out $5 \\times 5$ and compare it with $28$', why: 'Testing a guess takes one multiplication.', right: true },
            { text: 'Divide $28$ by $2$', why: 'Half of a number is not its root.' },
            { text: 'Compare $5$ with $28$', why: 'You have to compare the square, not the number.' }
          ],
          code: ['try 1, 2, 3, ... and keep the last number whose square fits into n'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Test the next number, and move up if its square still fits.',
          choices: [
            { text: 'Testing the next number and moving up', why: 'The squares grow, so the first one that is too large ends it.', right: true },
            { text: 'Doubling the number', why: 'Then you would jump over the right one.' },
            { text: 'Subtracting $1$ from $n$', why: '$n$ stays the same all the time.' }
          ],
          code: ['while the next number still fits:', '  move up by one'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are at $4$, and $n$ is $28$. Which test do you make now?',
          answer: 'Does $5 \\times 5$ fit into $28$?',
          choices: [
            { text: '$5 \\times 5 \\le 28$', why: 'Look one ahead, so that `root` itself always fits.', right: true },
            { text: '$4 \\times 4 \\le 28$', why: 'You know that already, or you would not stand on $4$.' },
            { text: '$4 + 1 \\le 28$', why: 'The square has to fit, not the number.' }
          ],
          code: ['while (root + 1) * (root + 1) <= n:', '  root = root + 1'],
          added: [0, 1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be true about `root` at every moment?',
          answer: 'Its square fits into $n$. That is why it starts at $0$.',
          choices: [
            { text: '`root * root` is never above $n$', why: 'Then you may stop at any time and `root` is allowed.', right: true },
            { text: '`root * root` equals $n$', why: 'That happens only for square numbers.' },
            { text: '`root` is always too large', why: 'It would then be a wrong answer.' }
          ],
          code: ['root = 0', 'while (root + 1) * (root + 1) <= n:', '  root = root + 1'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: '$6 \\times 6 = 36$ is above $28$. What now?',
          answer: 'Stop. All larger numbers have even larger squares. The answer is $5$.',
          choices: [
            { text: 'Stop and return $5$', why: '$5$ is the last number whose square fits.', right: true },
            { text: 'Go on to $7$', why: 'Its square is $49$, which is even further away.' },
            { text: 'Return $6$, it is closer to the real root', why: 'The root must be rounded down here, and $36$ does not fit.' }
          ],
          code: ['root = 0', 'while (root + 1) * (root + 1) <= n:', '  root = root + 1', 'return root'],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What comes out for $n = 0$?',
          answer: '$0$, because $1 \\times 1$ is already above $0$.',
          choices: [
            { text: '$0$', why: 'The loop does not run at all.', right: true },
            { text: '$1$', why: '$1 \\times 1 = 1$ does not fit into $0$.' },
            { text: 'The loop never ends', why: 'The first test fails at once.' }
          ],
          code: ['root = 0', 'while (root + 1) * (root + 1) <= n:', '  root = root + 1', 'return root'],
          added: [0, 3]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        const top = Math.min(n, 9);
        let root = 0;
        const push = (o) => steps.push({
          items: Array.from({ length: top + 1 }, (_, k) => ({ id: k, val: k })), pointers: root <= top ? { root } : {}, sorted: Array.from({ length: top + 1 }, (_, k) => k).filter((k) => k <= root),
          vars: { n, root, 'root squared': root * root }, ...o
        });
        push({ say: `Find the largest whole number whose square is not above ${n}. 0 surely fits.`, pseudoLine: 0, cppLine: 1 });
        let asks = 0;
        for (;;) {
          const next = root + 1;
          const ok = next * next <= n;
          if (asks < 2 && (!ok || (root > 1 && asks < 1))) {
            asks++;
            push({
              say: `Test ${next}: ${next} times ${next} is ${next * next}.`, pseudoLine: 1, cppLine: 2, compare: next <= top ? [next] : [],
              ask: ask(`${next} times ${next} is ${next * next}, and n is ${n}. What now?`,
                [`Move up to ${next}`, ok ? `${next * next} is not above ${n}.` : `${next * next} is above ${n}, so ${next} is too large.`, ok],
                [`Stop and return ${root}`, ok ? `${next} fits too and it is larger.` : `${root} is the last number that fits.`, !ok],
                [`Stop and return ${next * next}`, 'That is a square, and you want its root.'])
            });
          }
          if (!ok) break;
          root = next;
          push({ say: `${root} times ${root} is ${root * root}, which fits into ${n}. Move up to ${root}.`, pseudoLine: 2, cppLine: 3 });
        }
        push({ say: `The next square, ${(root + 1) ** 2}, is too large. The root of ${n}, rounded down, is ${root}.`, pseudoLine: 3, cppLine: 5, found: root <= top ? [root] : [], result: root });
        return steps;
      }
    },
    {
      id: 'halve',
      name: 'Binary search on the root',
      wasteful: 'When a number is far too small, the numbers are still tried one at a time, although whole halves could be ruled out.',
      idea: 'The root lies between $0$ and $n$. Test the middle. If its square fits, note it and go higher, else go lower.',
      hasCallStack: false,
      pseudo: [
        'low = 1',
        'high = n',
        'root = 0',
        'while low <= high:',
        '  mid = low + (high - low) / 2',
        '  if mid <= n / mid:',
        '    root = mid',
        '    low = mid + 1',
        '  else:',
        '    high = mid - 1',
        'return root'
      ],
      cpp: [
        'int squareRoot(int n) {',
        '    int low = 1;',
        '    int high = n;',
        '    int root = 0;',
        '    while (low <= high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (mid <= n / mid) {',
        '            root = mid;',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid - 1;',
        '        }',
        '    }',
        '    return root;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: '$14$ is too large to be the root of $28$. What do you know about $20$?',
          answer: 'It is too large as well. One test rules out everything above $14$.',
          choices: [
            { text: 'It is too large too', why: 'A larger number has a larger square.', right: true },
            { text: 'It may still fit', why: '$20 \\times 20$ is larger than $14 \\times 14$.' },
            { text: 'You have to test it', why: 'The order of the squares tells you without a test.' }
          ],
          code: ['test the middle number; its square tells you which half to keep'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The numbers from $1$ to $n$ answer the question "does your square fit?". What do the answers look like?',
          answer: 'Yes, yes, yes, then no, no, no. The root is the last yes.',
          choices: [
            { text: 'First only yes, then only no', why: 'So you can search for the turning point by halving.', right: true },
            { text: 'Yes and no in turn', why: 'The squares only grow, so the answer changes once.' },
            { text: 'Yes only for square numbers', why: 'Every number up to the root fits.' }
          ],
          code: ['while numbers are left:', '  test the middle one', '  keep the half with the last yes'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How can you test the middle number without working out a very large square?',
          answer: 'Divide instead: `mid <= n / mid` says the same as `mid * mid <= n`.',
          choices: [
            { text: 'Compare `mid` with `n / mid`', why: 'Both numbers stay small, so nothing overflows.', right: true },
            { text: 'Compare `mid` with `n / 2`', why: 'That has nothing to do with the root.' },
            { text: 'Round the square', why: 'You need the exact answer to the test.' }
          ],
          code: ['while numbers are left:', '  mid = low + (high - low) / 2', '  if mid <= n / mid, go higher', '  else go lower'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The middle number fits, but a larger one may fit too. What must you write down?',
          answer: 'The middle number as the best root so far.',
          choices: [
            { text: '`root = mid`, the best so far', why: 'If nothing larger fits, this is the answer.', right: true },
            { text: 'Nothing, you will find it again', why: 'You drop it from the range, so it would be lost.' },
            { text: 'Its square', why: 'The task asks for the root.' }
          ],
          code: ['low = 1', 'high = n', 'root = 0', 'while low <= high:', '  mid = low + (high - low) / 2', '  if mid <= n / mid, root = mid and go higher', '  else go lower'],
          added: [0, 1, 2, 3, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The middle number does not fit. What happens to `root`?',
          answer: 'It stays as it is. Only the upper end moves: `high = mid - 1`.',
          choices: [
            { text: 'It stays, and `high` moves below the middle', why: 'A number that does not fit is never an answer.', right: true },
            { text: 'It becomes `mid`', why: 'Then a wrong number would be noted.' },
            { text: 'It becomes $0$', why: 'You would forget the best number so far.' }
          ],
          code: ['low = 1', 'high = n', 'root = 0', 'while low <= high:', '  mid = low + (high - low) / 2', '  if mid <= n / mid:', '    root = mid', '    low = mid + 1', '  else:', '    high = mid - 1', 'return root'],
          added: [5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$n$ is $0$. What does the search do?',
          answer: '`low = 1` is above `high = 0`, so the loop does not run and `root` stays $0$.',
          choices: [
            { text: 'It returns $0$ without a single test', why: 'The range from $1$ to $0$ is empty.', right: true },
            { text: 'It divides by zero', why: '`mid` starts at $1$ at least, so that cannot happen.' },
            { text: 'It returns $1$', why: '`root` starts at $0$ and nothing changes it.' }
          ],
          code: ['low = 1', 'high = n', 'root = 0', 'while low <= high:', '  mid = low + (high - low) / 2', '  if mid <= n / mid:', '    root = mid', '    low = mid + 1', '  else:', '    high = mid - 1', 'return root'],
          added: [0, 1, 2, 10]
        }
      ],
      generateSteps({ n }) {
        const steps = [];
        let low = 1;
        let high = n;
        let root = 0;
        const tried = [];
        const push = (o) => steps.push({
          items: [], vars: { n, low, high, root },
          trays: [
            { label: high >= low ? `numbers still possible: ${low} to ${high}` : 'numbers still possible: none', items: (high - low > 8 ? [low, low + 1, '...', high - 1, high] : Array.from({ length: Math.max(0, high - low + 1) }, (_, k) => low + k)).map((v) => ({ id: `n${v}`, val: v })), active: [] },
            { label: 'tested', items: tried.map(([v, ok]) => ({ id: `t${v}`, val: `${v}: ${ok ? 'fits' : 'too large'}` })), active: tried.length ? [tried.length - 1] : [] }
          ], ...o
        });
        push({ say: `Find the largest whole number whose square is not above ${n}. It lies between 0 and ${n}.`, pseudoLine: [0, 1, 2], cppLine: [1, 2, 3] });
        let asks = 0;
        while (low <= high) {
          const mid = low + Math.floor((high - low) / 2);
          const ok = mid * mid <= n;
          if (asks < 3) {
            asks++;
            push({
              say: `The middle number is ${mid}. ${mid} times ${mid} is ${mid * mid}.`, vars: { n, low, high, mid, root }, pseudoLine: 4, cppLine: 5,
              ask: ask(`${mid} times ${mid} is ${mid * mid} and n is ${n}. What do you do?`,
                [`Note ${mid} and look higher`, ok ? `It fits, and a larger number may fit too.` : `${mid * mid} is above ${n}, so ${mid} is too large.`, ok],
                [`Drop ${mid} and look lower`, ok ? `${mid} fits, so everything below it is a worse answer.` : 'It does not fit, and larger numbers fit even less.', !ok],
                [`Note ${mid} and look lower`, ok ? 'Smaller numbers fit, but they are not the largest.' : 'A number that does not fit must not be noted.'])
            });
          }
          tried.push([mid, ok]);
          if (ok) {
            root = mid;
            low = mid + 1;
            push({ say: `${mid * mid} fits into ${n}. The best root so far is ${mid}. Look higher.`, pseudoLine: [5, 6, 7], cppLine: [6, 7, 8] });
          } else {
            high = mid - 1;
            push({ say: `${mid * mid} is above ${n}. ${mid} is too large. Look lower.`, pseudoLine: [8, 9], cppLine: [9, 10] });
          }
        }
        push({ say: `No number is left. The root of ${n}, rounded down, is ${root}.`, pseudoLine: 10, cppLine: 13, result: root });
        return steps;
      }
    }
  ],
  slips: [
    'Writing `mid * mid` in an `int`. For large $n$ the square does not fit any more. Divide, or use `long long`.',
    'Returning the number whose square is closest to $n$. Rounded down means that the square must not be above $n$.',
    'Forgetting $0$ and $1$. Both are their own root.'
  ],
  quiz: [
    {
      q: 'What is the square root of $35$, rounded down?',
      choices: [
        { text: '$5$', why: '25 fits into 35 and 36 does not.', right: true },
        { text: '$6$', why: '36 is one too many, even though it is close.' },
        { text: '$17$', why: 'That is about half of 35, not its root.' }
      ]
    },
    {
      q: 'You test $10$ and its square fits into $n$. What do you know?',
      choices: [
        { text: 'The answer is $10$ or more', why: '10 is allowed, and larger numbers may be allowed too.', right: true },
        { text: 'The answer is $10$', why: 'You have not tested 11 yet.' },
        { text: 'The answer is less than $10$', why: 'That would be so if 10 did not fit.' }
      ]
    },
    {
      q: 'Why does halving work here although there is no list?',
      choices: [
        { text: 'If one number fits, every smaller one fits too', why: 'So there is one turning point, and that is all halving needs.', right: true },
        { text: 'Because $n$ is a whole number', why: 'That alone gives no order.' },
        { text: 'Because squares are always even', why: 'Odd numbers have odd squares, and it does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each test halves the numbers from $1$ to $n$. Counting up takes about $\\sqrt{n}$ steps.',
    space: '$O(1)$',
    spaceExplain: 'Three or four numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-square-root-of-a-number',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/square-root-of-a-number'
  }
};
