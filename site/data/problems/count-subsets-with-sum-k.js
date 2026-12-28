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
  slug: 'count-subsets-with-sum-k',
  topic: 'dp',
  title: 'Count subsets with sum K',
  summary: 'A list holds numbers, $0$ or larger. In how many ways can you choose some of them so that they add up to $k$? Equal numbers at different places count as different choices.',
  defaultInput: { nums: [1, 2, 2, 3], k: 3 },
  extraInputs: [{ nums: [0, 0, 1], k: 1 }, { nums: [5], k: 3 }, { nums: [1, 1, 1, 1], k: 2 }],
  makeInput() {
    const nums = Array.from({ length: 5 }, () => Math.floor(Math.random() * 5));
    return { nums, k: 3 + Math.floor(Math.random() * 5) };
  },
  expected({ nums, k }) {
    return Array.from({ length: 1 << nums.length }, (_, m) => nums.reduce((s, x, i) => s + ((m >> i) & 1 ? x : 0), 0)).filter((s) => s === k).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 10, k = rand() % 30, want = 0;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 9;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      int s = 0;',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) s += a[i];',
    '      want += s == k;',
    '    }',
    '    if (countSubsets(a, k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"Can it be done?" is a yes or a no. "In how many ways?" needs only one small change.',
    uses: [
      { title: 'Paying exactly', detail: 'In how many ways can you pay an amount with the notes in your purse?' },
      { title: 'Chances', detail: 'If you know in how many ways a sum arises, you know how likely it is.' }
    ]
  },
  story: {
    title: 'From yes and no to numbers',
    text: 'In Subset Sum each entry said whether a sum is possible. Now let it say in how many ways. A new number $x$ can be left out: all old ways to $s$ stay. Or it is taken: then every old way to $s - x$ becomes a way to $s$. These two kinds never overlap, so you add them.'
  },
  guessFirst: {
    question: 'So far there are $2$ ways to get $5$ and $3$ ways to get $1$. Now the number $4$ comes. How many ways are there to get $5$?',
    choices: ['$6$', '$5$', '$3$'],
    correctIndex: 1,
    explanation: 'The $2$ old ways stay, and each of the $3$ ways to get $1$ turns into $5$ with the new number.'
  },
  onlyOneNote: 'The step from recursion to a table was shown in Subset Sum. The only change here is adding instead of "or", so one way is enough.',
  approaches: [
    {
      id: 'count-ways',
      name: 'Count the ways to each sum',
      wasteful: null,
      idea: 'Keep the number of ways for each sum from $0$ to $k$. For each number $x$, add the ways of $s - x$ to the ways of $s$, from large sums to small ones.',
      hasCallStack: false,
      pseudo: [
        'procedure countSubsets(nums, k):',
        '  ways = array of size k + 1 filled with 0',
        '  ways[0] = 1',
        '  for each x in nums:',
        '    for s from k down to x:',
        '      ways[s] = ways[s] + ways[s - x]',
        '  return ways[k]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countSubsets(const vector<int>& nums, int k) {',
        '    vector<int> ways(k + 1, 0);',
        '    ways[0] = 1;',
        '    for (int x : nums) {',
        '        for (int s = k; s >= x; s--) {',
        '            ways[s] += ways[s - x];',
        '        }',
        '    }',
        '    return ways[k];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What should each entry of the table say?',
          answer: 'In how many ways the numbers so far can make this sum.',
          choices: [
            { text: 'The number of ways to this sum', why: 'At the end you read the entry for $k$.', right: true },
            { text: 'Whether the sum is possible', why: 'That is the older, simpler question.' },
            { text: 'The list of all choices', why: 'There can be very many, and only their number is asked.' }
          ],
          code: ['ways[s] = number of choices among the numbers so far with sum s'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Take the next number and update all sums.',
          choices: [
            { text: 'One round for each number', why: 'Afterwards the table is right for one number more.', right: true },
            { text: 'One round for each choice', why: 'There are $2^n$ choices.' },
            { text: 'One round for each sum, over all numbers', why: 'Then the same choice would be counted in several orders.' }
          ],
          code: ['only the empty choice at first: one way to 0', 'for each number x: update the ways of all sums'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How many ways to $s$ are there after $x$ has come?',
          answer: 'The old ways to $s$ plus the old ways to $s - x$.',
          choices: [
            { text: 'Leave $x$ out, or take it: add both numbers', why: 'A choice is never of both kinds.', right: true },
            { text: 'The larger of the two numbers', why: 'Both kinds count.' },
            { text: 'The product of the two', why: 'They are different cases, so they are added.' }
          ],
          code: ['ways to 0 = 1', 'for each number x:', '  for each sum s: ways to s = ways to s + ways to s - x'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is `ways[0]` equal to $1$ at first?',
          answer: 'Taking nothing is one way to get the sum $0$.',
          choices: [
            { text: 'The empty choice counts', why: 'Without it, every entry would stay $0$.', right: true },
            { text: 'Because the smallest number is $1$', why: 'Numbers may be $0$ or larger.' },
            { text: 'It is only a trick', why: 'It is a real choice: take nothing.' }
          ],
          code: ['procedure countSubsets(nums, k):', '  ways = array of size k + 1 filled with 0', '  ways[0] = 1', '  for each x in nums:', '    for each sum s from k down to x: add the ways of s - x', '  return ways[k]'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'In which direction does `s` run?',
          answer: 'Downwards, from $k$ to $x$.',
          choices: [
            { text: 'Downwards', why: 'So `ways[s - x]` is still the value without $x$.', right: true },
            { text: 'Upwards', why: 'Then $x$ could be used several times. That is the task with unlimited coins.' },
            { text: 'Any direction', why: 'Only downwards keeps the old values as long as they are needed.' }
          ],
          code: ['procedure countSubsets(nums, k):', '  ways = array of size k + 1 filled with 0', '  ways[0] = 1', '  for each x in nums:', '    for s from k down to x:', '      ways[s] = ways[s] + ways[s - x]', '  return ways[k]'],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list contains a $0$. What happens?',
          answer: 'Every entry doubles.',
          choices: [
            { text: '`ways[s] + ways[s - 0]` is twice `ways[s]`', why: 'You can take the zero or leave it, and the sum stays the same.', right: true },
            { text: 'Nothing changes', why: 'Taking the zero is a different choice.' },
            { text: 'The loop runs for ever', why: 'It runs once over all sums.' }
          ],
          code: ['procedure countSubsets(nums, k):', '  ways = array of size k + 1 filled with 0', '  ways[0] = 1', '  for each x in nums:', '    for s from k down to x:', '      ways[s] = ways[s] + ways[s - x]', '  return ways[k]'],
          added: [5]
        }
      ],
      generateSteps({ nums, k }) {
        const ways = Array(k + 1).fill(0);
        ways[0] = 1;
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = [], i = []) => steps.push({ items: [], grid: cells([ways.map((_, s) => s), ways], hot.map((s) => [1, s]), from.map((s) => [1, s])), trays: [tray('numbers', nums, i)], vars: { k }, ...o });
        push({ say: 'On top are the sums, below them the number of ways. Taking nothing gives the sum 0 in one way.', pseudoLine: [1, 2], cppLine: [4, 5] }, [0]);
        nums.forEach((x, i) => {
          push({ say: `The next number is ${x}.`, pseudoLine: 3, cppLine: 6 }, [], [], [i]);
          const old = [...ways];
          for (let s = k; s >= x; s--) {
            if (!old[s - x]) continue;
            if (asks < 3 && i && old[s]) {
              asks++;
              push({ say: `Now the sum ${s}.`, pseudoLine: [4, 5], cppLine: [7, 8], ask: ask(`There ${old[s] === 1 ? 'is 1 way' : `are ${old[s]} ways`} to ${s} without the new ${x}, and ${old[s - x]} ${old[s - x] === 1 ? 'way' : 'ways'} to ${s - x}. How many ways to ${s} are there with it?`, [old[s] + old[s - x], `${old[s]} + ${old[s - x]}.`, true], [Math.max(old[s], old[s - x]), 'Both kinds of choices count, so add them.'], [old[s] * old[s - x], 'The two kinds are added, not multiplied.'], [old[s] + old[s - x] + 1, 'Add just the two numbers.'], [old[s] + old[s - x] + 2, 'Add just the two numbers.']) }, [s], [s - x], [i]);
            }
            ways[s] += ways[s - x];
            push({ say: `Sum ${s}: ${old[s]} old ${old[s] === 1 ? 'way' : 'ways'} plus ${old[s - x]} with the ${x}, that makes ${ways[s]}.`, pseudoLine: [4, 5], cppLine: [7, 8] }, [s], [s - x], [i]);
          }
        });
        push({ say: `There ${ways[k] === 1 ? 'is 1 way' : `are ${ways[k]} ways`} to get ${k}.`, pseudoLine: 6, cppLine: 11, result: ways[k] }, [k]);
        return steps;
      }
    }
  ],
  slips: [
    'Starting with `ways[0] = 0`. Then everything stays $0$.',
    'Letting `s` run upwards. Numbers are then used more than once.',
    'Treating zeros as if they did nothing. Each zero doubles the count.'
  ],
  quiz: [
    {
      q: 'How many choices from $[0, 0, 3]$ have the sum $3$?',
      choices: [
        { text: '$4$', why: 'The $3$ must be taken, and each zero can be taken or left.', right: true },
        { text: '$1$', why: 'The zeros give further choices.' },
        { text: '$3$', why: 'Two zeros give $2 \\cdot 2 = 4$ choices.' }
      ]
    },
    {
      q: 'What would you get if `s` ran upwards?',
      choices: [
        { text: 'The number of ways when each number may be used again and again', why: '`ways[s - x]` would already contain $x$.', right: true },
        { text: 'The same result', why: 'Only if no number fits twice into $k$.' },
        { text: 'Always $0$', why: 'The counts would be too large, not too small.' }
      ]
    },
    {
      q: 'The numbers may also be negative. Does the table still work like this?',
      choices: [
        { text: 'It does not', why: 'Sums could go below $0$ or above $k$ and come back, but the table ends there.', right: true },
        { text: 'It does', why: 'It needs that sums never fall again.' },
        { text: 'Only if $k$ is negative', why: 'The table has no place for negative sums at all.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot k)$',
    timeExplain: 'For each of the $n$ numbers, up to $k$ sums are updated.',
    space: '$O(k)$',
    spaceExplain: 'One count for each sum.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-subsets-with-sum-k',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/recursion-and-backtracking/count-subsets-with-sum-k'
  }
};
