// The calls made for k: one for k - 1 and one for k - 2.
const calls = (k, id = 'c') => ({ k, id, kids: k <= 1 ? [] : [calls(k - 1, `${id}L`), calls(k - 2, `${id}R`)] });
const flat = (t) => [t, ...t.kids.flatMap(flat)];
const drawCalls = (nodes, tags, extra) => ({
  layout: 'tree',
  directed: false,
  nodes: nodes.map((t) => ({ id: t.id, val: t.k, ...(tags[t.id] === undefined ? {} : { tag: String(tags[t.id]) }) })),
  edges: nodes.filter((t) => t.id !== 'c').map((t) => ({ from: t.id.slice(0, -1), to: t.id, side: t.id.at(-1) })),
  ...extra
});
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'climbing-stairs',
  topic: 'dp',
  title: 'Climbing stairs',
  summary: 'A staircase has $n$ steps. You climb $1$ or $2$ steps at a time. In how many different ways can you get to the top?',
  defaultInput: { n: 5 },
  extraInputs: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }],
  makeInput() {
    return { n: 3 + Math.floor(Math.random() * 3) };
  },
  expected({ n }) {
    // write out every sequence of ones and twos
    let done = 0;
    let open = [0];
    while (open.length) {
      open = open.flatMap((at) => [at + 1, at + 2]);
      done += open.filter((at) => at === n).length;
      open = open.filter((at) => at < n);
    }
    return done;
  },
  cppTest: [
    '#include <vector>',
    'int main() {',
    '  // with k double steps there are n - k moves, and any k of them can be the double ones',
    '  std::vector<std::vector<long long>> choose(26, std::vector<long long>(26, 0));',
    '  for (int a = 0; a < 26; ++a) for (int b = 0; b <= a; ++b) choose[a][b] = b == 0 || b == a ? 1 : choose[a - 1][b - 1] + choose[a - 1][b];',
    '  if (countWays(1) != 1 || countWays(2) != 2 || countWays(3) != 3 || countWays(4) != 5) return 1;',
    '  for (int n = 1; n <= 24; ++n) {',
    '    long long want = 0;',
    '    for (int k = 0; 2 * k <= n; ++k) want += choose[n - k][k];',
    '    if (countWays(n) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To count all ways, look only at the last move. It splits them into groups that never overlap.',
    uses: [
      { title: 'Laying tiles', detail: 'In how many ways can you fill a strip with tiles of length $1$ and $2$? It is the same question.' },
      { title: 'Ways through a machine', detail: 'Counting in how many ways a process can reach a state helps to judge how likely it is.' }
    ]
  },
  story: {
    title: 'Look at the last move',
    text: 'You stand at the top. How did you get here? Either with a single step from stair $n - 1$, or with a double step from stair $n - 2$. No way belongs to both groups, and none is missing. So the number of ways to $n$ is the number of ways to $n - 1$ plus the number of ways to $n - 2$. This idea, "what was the last decision?", opens nearly every DP task.'
  },
  guessFirst: {
    question: 'There are $5$ ways to climb $4$ steps and $8$ ways to climb $5$ steps. How many are there for $6$ steps?',
    choices: ['$10$', '$13$', '$16$'],
    correctIndex: 1,
    explanation: 'The last move is a single step from stair $5$ ($8$ ways) or a double step from stair $4$ ($5$ ways): $8 + 5 = 13$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'last-move',
      name: 'Ask about the last move',
      wasteful: null,
      idea: 'The ways to stair $n$ are the ways to stair $n - 1$ plus the ways to stair $n - 2$. For $n = 0$ and $n = 1$ there is exactly one way.',
      hasCallStack: true,
      pseudo: [
        'procedure countWays(n):',
        '  if n <= 1:',
        '    return 1',
        '  return countWays(n - 1) + countWays(n - 2)'
      ],
      cpp: [
        'long long countWays(int n) {',
        '    if (n <= 1) {',
        '        return 1;',
        '    }',
        '    return countWays(n - 1) + countWays(n - 2);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You are on stair $n$. Where can you have been just before?',
          answer: 'On stair $n - 1$ or on stair $n - 2$, nowhere else.',
          choices: [
            { text: 'On stair $n - 1$ or $n - 2$', why: 'Only moves of $1$ and $2$ are allowed.', right: true },
            { text: 'On any lower stair', why: 'You cannot jump three stairs at once.' },
            { text: 'Only on stair $n - 1$', why: 'A double step comes from $n - 2$.' }
          ],
          code: ['split all ways by their last move'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'Which two smaller questions do you ask?',
          answer: 'In how many ways can I get to $n - 1$, and in how many to $n - 2$?',
          choices: [
            { text: 'The number of ways to $n - 1$ and to $n - 2$', why: 'The same question, for shorter staircases.', right: true },
            { text: 'The number of ways to $n + 1$ and to $n + 2$', why: 'Those questions are larger, so the calls would never end.' },
            { text: 'How many single and how many double steps there are', why: 'There are many ways to mix them.' }
          ],
          code: ['procedure countWays(n):', '  ask for n - 1 and for n - 2'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'There are $3$ ways to stair $3$ and $2$ ways to stair $2$. How many are there to stair $4$?',
          answer: '$3 + 2 = 5$.',
          choices: [
            { text: '$5$', why: 'Each way to $3$ gets a single step added, each way to $2$ a double step.', right: true },
            { text: '$6$', why: 'You do not combine a way to $3$ with a way to $2$. You take one or the other.' },
            { text: '$7$', why: 'The last move adds no new ways of its own. It is fixed in each group.' }
          ],
          code: ['procedure countWays(n):', '  return countWays(n - 1) + countWays(n - 2)'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Is any way counted twice when you add the two numbers?',
          answer: 'None. A way ends either with a single or with a double step.',
          choices: [
            { text: 'None, the last moves differ', why: 'So the two groups have nothing in common.', right: true },
            { text: 'Those that use both kinds of steps', why: 'They too have exactly one last move.' },
            { text: 'Every way is counted twice', why: 'Each belongs to exactly one group.' }
          ],
          code: ['procedure countWays(n):', '  stop if the staircase is short enough', '  return countWays(n - 1) + countWays(n - 2)'],
          added: [1]
        },
        {
          label: '5. The decision (base case)',
          question: 'In how many ways can you climb $0$ steps?',
          answer: 'In one: do nothing. This makes the sum right for $n = 2$: $1 + 1$.',
          choices: [
            { text: 'In $1$ way', why: 'For $n = 2$ it stands for the single double step.', right: true },
            { text: 'In $0$ ways', why: 'Then the double step to stair $2$ would not be counted.' },
            { text: 'In $2$ ways', why: 'For $n = 2$ this would give $3$, but there are two ways.' }
          ],
          code: ['procedure countWays(n):', '  if n <= 1:', '    return 1', '  return countWays(n - 1) + countWays(n - 2)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The code is right. What is its weak point?',
          answer: 'The same stairs are asked about again and again, so it gets very slow for large $n$.',
          choices: [
            { text: 'It asks about the same stairs again and again', why: 'The number of calls grows like the answer itself.', right: true },
            { text: 'It misses some ways', why: 'The two groups cover all of them.' },
            { text: 'It works only for even $n$', why: 'It works for every $n$.' }
          ],
          code: ['procedure countWays(n):', '  if n <= 1:', '    return 1', '  return countWays(n - 1) + countWays(n - 2)'],
          added: [0]
        }
      ],
      generateSteps({ n }) {
        const root = calls(n);
        const all = flat(root);
        const tags = {};
        const steps = [];
        const open = [];
        let made = 0;
        let asks = 0;
        const push = (o, t) => steps.push({ items: [], graph: drawCalls(all, tags, { active: [t.id], done: Object.keys(tags).filter((id) => id !== t.id) }), callStack: open.map((k) => `countWays(${k})`), vars: { calls: made }, ...o });
        const visit = (t) => {
          open.push(t.k);
          made++;
          let value = 1;
          if (t.k > 1) {
            push({ say: `To stair ${t.k} you come from ${t.k - 1} or from ${t.k - 2}. Ask about both.`, pseudoLine: [1, 3], cppLine: [1, 4] }, t);
            const a = visit(t.kids[0]);
            const b = visit(t.kids[1]);
            value = a + b;
            if (t !== root && t.k > 2 && asks < 2) {
              asks++;
              push({
                say: `There ${a === 1 ? 'is 1 way' : `are ${a} ways`} to stair ${t.k - 1} and ${b === 1 ? '1 way' : `${b} ways`} to stair ${t.k - 2}.`,
                ask: { q: `${a} way${a === 1 ? '' : 's'} to stair ${t.k - 1}, ${b} to stair ${t.k - 2}. How many to stair ${t.k}?`, choices: [
                  { text: `${value}`, why: `${a} + ${b}.`, right: true },
                  ...others(value, [[a * b, 'You come from one or from the other, so add and do not multiply.'], [value + 1, 'The last move is fixed in each group. It adds no extra way.'], [a, 'The ways with a double step at the end are missing.']])
                ] },
                pseudoLine: 3, cppLine: 4
              }, t);
            }
          }
          tags[t.id] = value;
          if (t !== root) push({ say: t.k <= 1 ? `For ${t.k} there is exactly 1 way.` : `There are ${value} ways to stair ${t.k}.`, pseudoLine: t.k <= 1 ? [1, 2] : 3, cppLine: t.k <= 1 ? [1, 2] : 4 }, t);
          open.pop();
          return value;
        };
        const answer = visit(root);
        push({ say: answer === 1 ? 'There is 1 way.' : `There are ${answer} ways to stair ${n}. That took ${made} calls.`, pseudoLine: n <= 1 ? [1, 2] : 3, cppLine: n <= 1 ? [1, 2] : 4, result: answer }, root);
        return steps;
      }
    },
    {
      id: 'two-numbers',
      name: 'Go up and keep the last two numbers',
      wasteful: 'The calls ask about the lower stairs over and over. Yet each stair needs just two numbers: those of the two stairs below it.',
      idea: 'Start at the bottom and count the ways for each stair in turn. Keep only the last two numbers. A whole table is not needed.',
      hasCallStack: false,
      pseudo: [
        'procedure countWays(n):',
        '  before = 1',
        '  now = 1',
        '  for i from 2 to n:',
        '    next = before + now',
        '    before = now',
        '    now = next',
        '  return now'
      ],
      cpp: [
        'long long countWays(int n) {',
        '    long long before = 1;',
        '    long long now = 1;',
        '    for (int i = 2; i <= n; ++i) {',
        '        long long next = before + now;',
        '        before = now;',
        '        now = next;',
        '    }',
        '    return now;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk up and note on each stair in how many ways it can be reached. What do you need for the next stair?',
          answer: 'The notes on the last two stairs.',
          choices: [
            { text: 'The notes on the last two stairs', why: 'The next number is their sum.', right: true },
            { text: 'All notes from the bottom on', why: 'Older notes are already contained in the newer ones.' },
            { text: 'Only the note on the last stair', why: 'A double step comes from the stair before that.' }
          ],
          code: ['go up stair by stair, with the last two numbers in hand'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens on each new stair?',
          answer: 'Add the two numbers. Then move both hands one stair up.',
          choices: [
            { text: 'Add the two numbers, then move on by one stair', why: 'The newer number becomes the older one.', right: true },
            { text: 'Add the two numbers, and keep both', why: 'Then you would get the same sum on every stair.' },
            { text: 'Double the last number', why: 'That is right only if the two numbers are equal.' }
          ],
          code: ['for each stair after the first:', '  add the last two numbers', '  move on by one stair'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`before` is $3$ and `now` is $5$. What are they after this turn?',
          answer: '`before` is $5$ and `now` is $8$.',
          choices: [
            { text: '$5$ and $8$', why: 'The sum is $8$. The old `now` moves to `before`.', right: true },
            { text: '$3$ and $8$', why: '`before` must move on too.' },
            { text: '$8$ and $5$', why: 'The newest number belongs into `now`.' }
          ],
          code: ['for each stair after the first:', '  next = before + now', '  before = now', '  now = next'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is a third variable `next` handy?',
          answer: 'The sum needs both old values. If you overwrite one of them first, the sum or the move goes wrong.',
          choices: [
            { text: 'It keeps the sum while the old values move', why: 'Then nothing is overwritten too early.', right: true },
            { text: 'It holds the answer for the stair after next', why: 'It is the number for this very stair.' },
            { text: 'It counts the stairs', why: '`i` does that.' }
          ],
          code: ['before = 1', 'now = 1', 'for each stair after the first:', '  next = before + now', '  before = now', '  now = next', 'return now'],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'At the start `before` belongs to stair $0$ and `now` to stair $1$. For which stair is the first turn?',
          answer: 'For stair $2$. So the loop goes from $2$ to $n$.',
          choices: [
            { text: 'For stair $2$', why: 'Stairs $0$ and $1$ are settled.', right: true },
            { text: 'For stair $1$', why: 'Its number is already in `now`.' },
            { text: 'For stair $0$', why: 'Then there would be two turns too many.' }
          ],
          code: ['before = 1', 'now = 1', 'for i from 2 to n:', '  next = before + now', '  before = now', '  now = next', 'return now'],
          added: [2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does the code return for $n = 1$?',
          answer: '$1$. The loop does not run, and `now` already belongs to stair $1$.',
          choices: [
            { text: '$1$', why: 'From $2$ to $1$ there is nothing to do.', right: true },
            { text: '$2$', why: 'The loop does not run even once.' },
            { text: 'It needs a test of its own', why: 'The starting values cover it.' }
          ],
          code: ['procedure countWays(n):', '  before = 1', '  now = 1', '  for i from 2 to n:', '    next = before + now', '    before = now', '    now = next', '  return now'],
          added: [0]
        }
      ],
      generateSteps({ n }) {
        const ways = [1, 1];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: Array.from({ length: Math.max(n, 1) + 1 }, (_, i) => ({ id: `s${i}`, val: ways[i] ?? '·' })), ...o });
        push({ say: 'Each tile is a stair, from 0 on. For stairs 0 and 1 there is one way each.', vars: { before: 1, now: 1 }, pseudoLine: [1, 2], cppLine: [1, 2], pointers: { before: 0, now: 1 } });
        for (let i = 2; i <= n; i++) {
          const before = ways[i - 2];
          const now = ways[i - 1];
          const next = before + now;
          if (i >= 3 && asks < 2) {
            asks++;
            push({
              say: `Now stair ${i}.`,
              ask: { q: `before is ${before} and now is ${now}. What are they after this turn?`, choices: [
                { text: `before ${now}, now ${next}`, why: `The sum is ${next}, and both move one stair up.`, right: true },
                { text: `before ${before}, now ${next}`, why: 'before must move one stair up as well.' },
                { text: `before ${next}, now ${now}`, why: 'The newest number belongs into now.' }
              ] },
              vars: { i, before, now }, pseudoLine: 3, cppLine: 3, pointers: { before: i - 2, now: i - 1 }
            });
          }
          ways.push(next);
          push({ say: `${before} + ${now} = ${next} ways to stair ${i}.`, vars: { i, before: now, now: next }, pseudoLine: [4, 5, 6], cppLine: [4, 5, 6], found: [i], pointers: { before: i - 1, now: i } });
        }
        push({ say: `There ${ways[n] === 1 ? 'is 1 way' : `are ${ways[n]} ways`} to stair ${n}.`, vars: { before: ways[Math.max(n, 1) - 1], now: ways[n] }, pseudoLine: 7, cppLine: 8, found: [n], result: ways[n] });
        return steps;
      }
    }
  ],
  slips: [
    'Taking $0$ ways for $0$ steps. Doing nothing is one way.',
    'Overwriting `before` or `now` before the sum has been taken.',
    'Multiplying the two numbers. You come from one stair or from the other.'
  ],
  quiz: [
    {
      q: 'You may now climb $1$, $2$ or $3$ steps at a time. What is the rule?',
      choices: [
        { text: 'Add the numbers of the last three stairs', why: 'The last move can come from any of the three.', right: true },
        { text: 'Add the last two and then $1$', why: 'The third stair back can have many ways, not just one.' },
        { text: 'Multiply the last two', why: 'The groups are added, whatever the moves are.' }
      ]
    },
    {
      q: 'Stair $3$ is broken and may not be used. What do you change?',
      choices: [
        { text: 'Set its number of ways to $0$', why: 'Then it adds nothing to the stairs above it.', right: true },
        { text: 'Leave it out and count one stair less', why: 'A double step can jump over it, but its place still counts.' },
        { text: 'Set its number of ways to $1$', why: 'Then ways over the broken stair would be counted.' }
      ]
    },
    {
      q: 'How much memory does the second approach need for $n = 90$?',
      choices: [
        { text: 'The same few variables as for $n = 5$', why: 'It does not grow with $n$.', right: true },
        { text: 'A table with $91$ places', why: 'Older numbers are not kept.' },
        { text: '$90$ open calls', why: 'It makes no calls at all.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One addition for each of the $n$ stairs. With plain calls it is about $1.6^n$.',
    space: '$O(1)$',
    spaceExplain: 'Only a few variables.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/climbing-stairs',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/climbing-stairs'
  }
};
