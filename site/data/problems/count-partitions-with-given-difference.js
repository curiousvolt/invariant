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
  slug: 'count-partitions-with-given-difference',
  topic: 'dp',
  title: 'Count partitions with given difference',
  summary: 'A list holds numbers, $0$ or larger. In how many ways can you split all of them into two groups so that the first sum is larger than the second by exactly $d$? (The groups may be empty.)',
  defaultInput: { nums: [5, 2, 6, 4], d: 3 },
  extraInputs: [{ nums: [1, 1, 1, 1], d: 0 }, { nums: [4], d: 4 }, { nums: [1, 2], d: 2 }],
  makeInput() {
    const nums = Array.from({ length: 5 }, () => Math.floor(Math.random() * 5));
    return { nums, d: Math.floor(Math.random() * 5) };
  },
  expected({ nums, d }) {
    return Array.from({ length: 1 << nums.length }, (_, m) => nums.reduce((s, x, i) => s + ((m >> i) & 1 ? x : -x), 0)).filter((s) => s === d).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 10, d = rand() % 15, want = 0;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = rand() % 9;',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      int s = 0;',
    '      for (int i = 0; i < n; ++i) s += ((m >> i) & 1) ? a[i] : -a[i];',
    '      want += s == d;',
    '    }',
    '    if (countSplits(a, d) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two unknown groups, two conditions. A little school maths turns them into one number you already know how to look for.',
    uses: [
      { title: 'Weights on a scale', detail: 'One side should be heavier by exactly this much.' },
      { title: 'Plus and minus', detail: 'Putting signs before numbers to reach a target is the same task in other clothes.' }
    ]
  },
  story: {
    title: 'Two sums, two equations',
    text: 'Call the sums $a$ and $b$. All numbers are used, so $a + b = total$. And $a - b = d$ is what you want. Add the two lines: $2a = total + d$. So $a$ is no longer a mystery: it must be $(total + d) / 2$. Now you only count the ways to choose numbers with this sum.'
  },
  guessFirst: {
    question: 'The total is $17$ and the difference must be $3$. What is the sum of the larger group?',
    choices: ['$7$', '$10$', '$14$'],
    correctIndex: 1,
    explanation: '$(17 + 3) / 2 = 10$, and the other group has $7$.'
  },
  onlyOneNote: 'Counting the choices with a given sum was the last lesson, Count Subsets with Sum K. The new part is the short calculation before it.',
  approaches: [
    {
      id: 'one-sum',
      name: 'Turn the difference into a sum',
      wasteful: null,
      idea: 'Compute the sum that the smaller group must have, $(total - d) / 2$. Then count in how many ways it can be chosen.',
      hasCallStack: false,
      pseudo: [
        'procedure countSplits(nums, d):',
        '  total = sum of nums',
        '  if d > total or (total - d) mod 2 == 1:',
        '    return 0',
        '  k = (total - d) // 2',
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
        'int countSplits(const vector<int>& nums, int d) {',
        '    int total = 0;',
        '    for (int x : nums) {',
        '        total += x;',
        '    }',
        '    if (d > total || (total - d) % 2 == 1) {',
        '        return 0;',
        '    }',
        '    int k = (total - d) / 2;',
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
          question: 'The groups have the sums $a$ and $b$. What do you know about them?',
          answer: '$a + b$ is the total, and $a - b$ is $d$.',
          choices: [
            { text: '$a + b = total$ and $a - b = d$', why: 'Two equations are enough to find both.', right: true },
            { text: 'Only $a - b = d$', why: 'Every number is used, so the total is known as well.' },
            { text: '$a$ and $b$ are about equal', why: 'That is so only if $d$ is small.' }
          ],
          code: ['a + b = total, a - b = d, so b = (total - d) / 2'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is left to do once $b$ is known?',
          answer: 'Count the ways to choose numbers with the sum $b$.',
          choices: [
            { text: 'Count the choices with this sum', why: 'The rest forms the other group by itself.', right: true },
            { text: 'Count the choices for $a$ and for $b$ and multiply', why: 'One group already decides the other.' },
            { text: 'Find one such choice', why: 'The task asks for the number of ways.' }
          ],
          code: ['k = (total - d) / 2', 'count the choices with sum k'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A number $x$ comes. What happens to the count for a sum $s$?',
          answer: 'The ways of $s - x$ are added.',
          choices: [
            { text: '`ways[s] + ways[s - x]`', why: 'Leave $x$ out, or put it into the group.', right: true },
            { text: '`ways[s] + 1`', why: 'There can be several ways to $s - x$.' },
            { text: '`ways[s] + ways[s + x]`', why: 'Taking $x$ makes a sum larger, so look at the smaller one.' }
          ],
          code: ['k = (total - d) / 2; ways to 0 = 1', 'for each number x:', '  for each sum s from k down to x: add the ways of s - x'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why count for the smaller group and not for the larger?',
          answer: 'Its table is shorter, and the answer is the same.',
          choices: [
            { text: 'Fewer sums to handle', why: 'Each choice for one group is exactly one choice for the other.', right: true },
            { text: 'The larger group cannot be counted', why: 'It works too, with a longer table.' },
            { text: 'The smaller group has fewer numbers', why: 'It has the smaller sum, which may consist of many numbers.' }
          ],
          code: ['procedure countSplits(nums, d):', '  total = sum of nums', '  k = (total - d) // 2', '  ways = array of size k + 1 filled with 0', '  ways[0] = 1', 'count the choices with sum k as before'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: '$total - d$ is odd. What does that mean?',
          answer: 'There is no split. The answer is $0$.',
          choices: [
            { text: 'Half of an odd number is no whole number', why: 'And sums of whole numbers are whole.', right: true },
            { text: 'Round down and go on', why: 'You would count splits with another difference.' },
            { text: 'Swap the groups', why: 'That gives $total + d$, which is odd as well.' }
          ],
          code: ['procedure countSplits(nums, d):', '  total = sum of nums', '  if d > total or (total - d) mod 2 == 1:', '    return 0', '  k = (total - d) // 2', '  ways = array of size k + 1 filled with 0', '  ways[0] = 1', '  for each x in nums:', '    for s from k down to x:', '      ways[s] = ways[s] + ways[s - x]', '  return ways[k]'],
          added: [2, 3, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$d$ is larger than the total. What now?',
          answer: 'The answer is $0$, before the table is made.',
          choices: [
            { text: 'Even with all numbers in one group the difference is only the total', why: 'And the table would get a negative size.', right: true },
            { text: 'The first group must be empty', why: 'Then the difference would be negative.' },
            { text: 'Use the difference the other way round', why: 'The first group must be larger by $d$.' }
          ],
          code: ['procedure countSplits(nums, d):', '  total = sum of nums', '  if d > total or (total - d) mod 2 == 1:', '    return 0', '  k = (total - d) // 2', '  ways = array of size k + 1 filled with 0', '  ways[0] = 1', '  for each x in nums:', '    for s from k down to x:', '      ways[s] = ways[s] + ways[s - x]', '  return ways[k]'],
          added: [2, 3]
        }
      ],
      generateSteps({ nums, d }) {
        const total = nums.reduce((s, x) => s + x, 0);
        const steps = [];
        let ways = [];
        let asks = 0;
        const push = (o, hot = [], from = [], i = []) => steps.push({ items: [], grid: ways.length ? cells([['sum', ...ways.map((_, s) => s)], ['ways', ...ways]], hot.map((s) => [1, s + 1]), from.map((s) => [1, s + 1])) : cells([['numbers', ...nums]]), trays: ways.length ? [tray('numbers', nums, i)] : [], vars: { total, d }, ...o });
        push({ say: `All numbers together make ${total}.`, pseudoLine: 1, cppLine: [4, 5, 6] });
        if (d > total || (total - d) % 2) {
          push({ say: d > total ? `The difference ${d} is larger than the total. That is impossible.` : `${total} - ${d} = ${total - d} is odd, so it cannot be halved. There is no such split.`, pseudoLine: [2, 3], cppLine: [8, 9], result: 0 });
          return steps;
        }
        const k = (total - d) / 2;
        push({ say: 'Work out which sum the smaller group must have.', pseudoLine: 4, cppLine: 11, ask: ask(`The total is ${total} and the difference must be ${d}. What is the sum of the smaller group?`, [k, `(${total} - ${d}) / 2 = ${k}.`, true], [k + d, d ? 'That is the larger group.' : 'Halve what is left.'], [total - d, 'This must still be halved.'], [k + 1, `(${total} - ${d}) / 2 = ${k}.`], [k + 2, `(${total} - ${d}) / 2 = ${k}.`]) });
        ways = Array(k + 1).fill(0);
        ways[0] = 1;
        push({ say: `Count the choices with the sum ${k}. Taking nothing is one way to 0.`, pseudoLine: [5, 6], cppLine: [12, 13] }, [0]);
        nums.forEach((x, i) => {
          const old = [...ways];
          const hot = [];
          for (let s = k; s >= x; s--) if (old[s - x]) {
            ways[s] += old[s - x];
            hot.unshift(s);
          }
          const after = [...ways];
          if (asks < 2 && i && hot.length) {
            asks++;
            const s = hot.find((h) => old[h]) ?? hot[0];
            ways = old;
            push({ say: `The next number is ${x}.`, pseudoLine: 7, cppLine: 14, ask: ask(`There ${old[s] === 1 ? 'is 1 way' : `are ${old[s]} ways`} to ${s} and ${old[s - x]} to ${s - x}. How many ways to ${s} are there once ${x} may be used?`, [after[s], `${old[s]} + ${old[s - x]} = ${after[s]}.`, true], [Math.max(old[s], old[s - x]), 'Both kinds of choices count.'], [after[s] + 1, 'Add just the two numbers.'], [after[s] + 2, 'Add just the two numbers.'], [0, 'Old ways are never lost.']) }, [s], [s - x], [i]);
            ways = after;
          }
          push({ say: hot.length ? `With ${x}, more ways lead to ${hot.join(', ')}.` : `${x} is too large to help here.`, pseudoLine: [8, 9], cppLine: [15, 16] }, hot, [], [i]);
        });
        push({ say: `There ${ways[k] === 1 ? 'is 1 way' : `are ${ways[k]} ways`} to split the numbers with difference ${d}.`, pseudoLine: 10, cppLine: 19, result: ways[k] }, [k]);
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to test whether $total - d$ is odd or negative.',
    'Counting both groups separately. One choice fixes both.',
    'Losing the zeros. A zero can go into either group, so it doubles the count.'
  ],
  quiz: [
    {
      q: 'For $[1, 1, 2, 3]$ and $d = 1$, which sum do you count?',
      choices: [
        { text: '$3$', why: '$(7 - 1) / 2 = 3$.', right: true },
        { text: '$4$', why: 'That is the larger group. It gives the same count, but it is not the sum used here.' },
        { text: '$1$', why: 'That is the difference.' }
      ]
    },
    {
      q: 'You put a plus or a minus before each number and want to reach $d$. How many ways are there?',
      choices: [
        { text: 'As many as splits with difference $d$', why: 'The numbers with a plus form the first group, the others the second.', right: true },
        { text: 'Twice as many', why: 'Each choice of signs is exactly one split.' },
        { text: 'That cannot be counted this way', why: 'It is the same task.' }
      ]
    },
    {
      q: '$d = 0$, and all numbers are larger than $0$. Can the answer be odd?',
      choices: [
        { text: 'It cannot', why: 'Swapping the groups gives a second split for each one.', right: true },
        { text: 'It can', why: 'Every split has a partner.' },
        { text: 'Only for one number', why: 'Then there is no split at all, and the answer is $0$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot k)$',
    timeExplain: 'The table has $k + 1$ sums with $k = (total - d) / 2$, and it is updated for each number.',
    space: '$O(k)$',
    spaceExplain: 'One count for each sum.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-partitions-with-given-difference',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/count-partitions-with-a-given-difference'
  }
};
