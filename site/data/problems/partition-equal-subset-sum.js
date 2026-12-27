// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'partition-equal-subset-sum',
  topic: 'dp',
  title: 'Partition equal subset sum',
  summary: 'Can a list of positive numbers be split into two groups with the same sum? Every number has to go into one of the groups.',
  defaultInput: { nums: [2, 5, 4, 3] },
  extraInputs: [{ nums: [1, 2, 4] }, { nums: [3, 3] }, { nums: [7] }, { nums: [1, 1, 6] }],
  makeInput() {
    const nums = Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 6));
    if (nums.reduce((a, b) => a + b, 0) % 2 === 1 && Math.random() < 0.75) nums[0]++;
    return { nums };
  },
  expected({ nums }) {
    // put each number on one of two scales, in every possible way
    let gaps = [0];
    for (const x of nums) gaps = gaps.flatMap((g) => [g + x, g - x]);
    return gaps.includes(0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    for (int pick = 0; pick < (1 << a.size()); ++pick) {',
    '      int gap = 0;',
    '      for (size_t i = 0; i < a.size(); ++i) gap += pick >> i & 1 ? a[i] : -a[i];',
    '      if (gap == 0) return true;',
    '    }',
    '    return false;',
    '  };',
    '  if (!canSplit({1, 10, 21, 10}) || canSplit({1, 2, 3, 5}) || canSplit({7}) || !canSplit({4, 4})) return 1;',
    '  if (canSplit({100, 1, 1})) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 10);',
    '    for (int& x : a) x = 1 + rand() % 12;',
    '    if (canSplit(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two groups sound like two problems. One line of arithmetic turns them into one that you have solved already.',
    uses: [
      { title: 'Fair sharing', detail: 'Two people inherit things of different value. Can they be shared so that both get the same?' },
      { title: 'Balancing work', detail: 'Two machines should finish at the same moment. Can the jobs be divided like that?' }
    ]
  },
  story: {
    title: 'Half of everything',
    text: 'If both groups have the same sum, each has half of the total. So find one group with that sum. The numbers left over then make the other half by themselves. The question becomes: can some of the numbers reach the sum total / 2? That is "Subset sum equals to target". And if the total is odd, there is no half, and you are done at once.'
  },
  guessFirst: {
    question: 'The numbers are $1, 5, 11$ and $5$. Is a split possible?',
    choices: ['It is, $11$ on one side and the rest on the other', 'It is not, $11$ is too large', 'It is, two numbers on each side'],
    correctIndex: 0,
    explanation: 'The total is $22$, so each group needs $11$. The $11$ alone does it, and $1 + 5 + 5$ makes the other half. The groups may have different sizes.'
  },
  onlyOneNote: 'Trying all splits with recursion works for short lists, but every number doubles the work. "Subset sum equals to target" shows both ways side by side.',
  approaches: [
    {
      id: 'half',
      name: 'Can some of them make half?',
      wasteful: null,
      idea: 'Add up all numbers. If the total is odd, the answer is no. Otherwise check with a table of reachable sums whether some of the numbers make exactly half of it.',
      hasCallStack: false,
      pseudo: [
        'procedure canSplit(nums):',
        '  total = 0',
        '  for each x in nums:',
        '    total = total + x',
        '  if total % 2 == 1:',
        '    return false',
        '  half = total / 2',
        '  can = array of size half + 1 filled with false',
        '  can[0] = true',
        '  for each x in nums:',
        '    for s from half down to x:',
        '      if can[s - x]:',
        '        can[s] = true',
        '  return can[half]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool canSplit(vector<int> nums) {',
        '    int total = 0;',
        '    for (int x : nums) {',
        '        total += x;',
        '    }',
        '    if (total % 2 == 1) {',
        '        return false;',
        '    }',
        '    int half = total / 2;',
        '    vector<bool> can(half + 1, false);',
        '    can[0] = true;',
        '    for (int x : nums) {',
        '        for (int s = half; s >= x; --s) {',
        '            if (can[s - x]) {',
        '                can[s] = true;',
        '            }',
        '        }',
        '    }',
        '    return can[half];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Two groups have the same sum, and together they contain everything. What is the sum of one group?',
          answer: 'Half of the total.',
          choices: [
            { text: 'Half of the total', why: 'Two equal parts make the whole.', right: true },
            { text: 'The largest number', why: 'That is so only by chance.' },
            { text: 'It can be anything, as long as both are equal', why: 'Together they must give the total, so there is only one possible value.' }
          ],
          code: ['find some of the numbers that make exactly half of the total'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Do you have to build the second group too?',
          answer: 'It builds itself: it is everything that is left over.',
          choices: [
            { text: 'It is simply what is left over', why: 'Total minus half is half.', right: true },
            { text: 'It needs a second table', why: 'Its sum is known already.' },
            { text: 'It needs a check that it is not empty', why: 'Its sum is half of the total, which is above $0$.' }
          ],
          code: ['half = half of the total', 'for each x in nums:', '  add the sums that x makes possible', 'can half be reached?'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'With the numbers so far you can reach $0, 2, 5$ and $7$. Now comes a $4$. Can you reach $9$?',
          answer: 'You can: $5$ could be reached, and $5 + 4 = 9$.',
          choices: [
            { text: 'It can be reached, over $5$', why: '`can[9 - 4]` is true.', right: true },
            { text: 'It cannot, $7 + 4$ is too much', why: 'Look at the sum that is $4$ smaller, not at the largest one.' },
            { text: 'Only if $9$ could be reached before', why: 'The new number can make new sums.' }
          ],
          code: ['half = half of the total', 'for each x in nums:', '  for each sum s up to half:', '    if can[s - x]: can[s] = true', 'can half be reached?'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How long must the table be?',
          answer: '`half + 1` places. Sums above half are of no interest.',
          choices: [
            { text: '`half + 1`', why: 'For the sums from $0$ to `half`.', right: true },
            { text: '`total + 1`', why: 'It works, but the upper half is never needed.' },
            { text: 'As long as `nums`', why: 'The places stand for sums, not for numbers of the list.' }
          ],
          code: ['total = the sum of all numbers', 'half = total / 2', 'can = array of size half + 1 filled with false', 'can[0] = true', 'for each x in nums:', '  for each sum s up to half:', '    if can[s - x]: can[s] = true', 'return can[half]'],
          added: [0, 1, 2, 3, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The total is $15$. What do you do?',
          answer: 'Answer no at once. $15$ has no half in whole numbers.',
          choices: [
            { text: 'Answer no at once', why: 'Two equal whole numbers always add up to an even one.', right: true },
            { text: 'Look for $7$', why: 'The other group would have $8$.' },
            { text: 'Look for $7$ and for $8$', why: 'If both exist, the groups are still not equal.' }
          ],
          code: ['total = the sum of all numbers', 'if total % 2 == 1:', '  return false', 'half = total / 2', 'can = array of size half + 1 filled with false', 'can[0] = true', 'for each x in nums:', '  for s from half down to x:', '    if can[s - x]:', '      can[s] = true', 'return can[half]'],
          added: [1, 2, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One number is larger than half of the total. What happens?',
          answer: 'Its inner loop does not run. The others together are less than half, so the answer is no.',
          choices: [
            { text: 'It is skipped, and half is never reached', why: 'All others together make less than half.', right: true },
            { text: 'The program reads outside the table', why: 'The loop goes from `half` down to `x`. If `x` is larger, it does not run.' },
            { text: 'It counts as a group by itself', why: 'Its sum is more than half, so the groups would differ.' }
          ],
          code: ['procedure canSplit(nums):', '  total = 0', '  for each x in nums:', '    total = total + x', '  if total % 2 == 1:', '    return false', '  half = total / 2', '  can = array of size half + 1 filled with false', '  can[0] = true', '  for each x in nums:', '    for s from half down to x:', '      if can[s - x]:', '        can[s] = true', '  return can[half]'],
          added: [1, 2, 3]
        }
      ],
      generateSteps({ nums }) {
        const total = nums.reduce((a, b) => a + b, 0);
        const steps = [];
        const items = () => nums.map((val, id) => ({ id, val }));
        steps.push({ items: items(), say: `All numbers together make ${total}.`, vars: { total }, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
        steps.push({
          items: items(),
          say: 'Each group must have half of that.',
          ask: { q: `The total is ${total}. What follows?`, choices: [
            { text: `One group must make ${total / 2}`, why: total % 2 ? 'The numbers are whole, so no group can have such a sum.' : `${total / 2} + ${total / 2} = ${total}.`, right: total % 2 === 0 },
            { text: 'A split is impossible', why: total % 2 ? 'Two equal whole sums always make an even total.' : 'The total is even, so it may still work.', right: total % 2 === 1 },
            { text: 'A split is always possible', why: total % 2 ? 'An odd total can never be halved.' : 'An even total is needed, but it is not enough. The numbers must fit too.' }
          ] },
          vars: { total }, pseudoLine: 4, cppLine: 8
        });
        if (total % 2) {
          steps.push({ items: items(), say: `${total} is odd. There is no split.`, vars: { total }, pseudoLine: [4, 5], cppLine: [8, 9], result: false });
          return steps;
        }
        const half = total / 2;
        const can = Array(half + 1).fill(false);
        can[0] = true;
        const push = (o, hot = []) => steps.push({ items: items(), grid: asTiles(table(can, hot)), ...o });
        push({ say: `Look for some of the numbers that make ${half}. The table shows which sums can be reached.`, vars: { total, half }, pseudoLine: [6, 7, 8], cppLine: [11, 12, 13] }, [0]);
        let asks = 0;
        nums.forEach((x, i) => {
          const fresh = [];
          for (let s = half; s >= x; s--) if (can[s - x] && !can[s]) fresh.push(s);
          if (asks < 2 && i > 0 && x <= half && !can[half]) {
            asks++;
            const ok = can[half - x];
            push({
              say: `The next number is ${x}.`,
              ask: { q: `Does the ${x} complete a group with the sum ${half}?`, choices: [
                { text: `It does, ${half - x} can be reached`, why: ok ? `${half - x} + ${x} = ${half}.` : `The table says that ${half - x} cannot be reached.`, right: ok },
                { text: `It does not, ${half - x} cannot be reached`, why: ok ? `The table says that ${half - x} can be reached.` : `${half} - ${x} = ${half - x}, and that sum is missing.`, right: !ok },
                { text: 'That can be told only at the very end', why: `One look at place ${half - x} is enough.` }
              ] },
              vars: { half, x }, pseudoLine: [9, 10], cppLine: [14, 15], active: [i]
            });
          }
          fresh.forEach((s) => { can[s] = true; });
          push({ say: fresh.length ? `With ${x}, these sums are new: ${[...fresh].reverse().join(', ')}.` : x > half ? `${x} is larger than ${half}, so it cannot be used.` : `${x} adds no new sum.`, vars: { half, x }, pseudoLine: fresh.length ? [10, 11, 12] : x > half ? 10 : [10, 11], cppLine: fresh.length ? [15, 16, 17] : x > half ? 15 : [15, 16], active: [i] }, fresh);
        });
        push({ say: can[half] ? `${half} can be reached, so the split is possible.` : `${half} cannot be reached. There is no split.`, vars: { half }, pseudoLine: 13, cppLine: 21, result: can[half] }, [half]);
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the odd total. Then `total / 2` is cut off, and the groups differ by one.',
    'Expecting both groups to have the same number of members.',
    'Walking the inner loop upwards, so that a number is used twice.'
  ],
  quiz: [
    {
      q: 'The total is even. Is a split always possible?',
      choices: [
        { text: 'Not always, for example $1, 1, 6$', why: 'Half is 4, but no selection makes 4.', right: true },
        { text: 'Always', why: 'With 1, 1, 6 the total is 8, and there is still no split.' },
        { text: 'Only if all numbers are even', why: '1, 3 and 4 can be split: 1 + 3 = 4.' }
      ]
    },
    {
      q: 'Three groups with equal sums are wanted. Is it enough to find one group with a third of the total?',
      choices: [
        { text: 'It is not, the rest must still be split', why: 'With two groups the rest is one group by itself. With three it is not.', right: true },
        { text: 'It is, the other two follow by themselves', why: 'The rest has two thirds of the total, but may not be splittable.' },
        { text: 'It is, if the total can be divided by $3$', why: 'That is needed, but it does not split the rest.' }
      ]
    },
    {
      q: 'If no equal split exists, you want the two sums as close as possible. What helps?',
      choices: [
        { text: 'The largest reachable sum that is not above half', why: 'The other group gets the rest, so the gap is total minus twice that sum.', right: true },
        { text: 'The smallest reachable sum', why: 'That is 0, which gives the largest gap.' },
        { text: 'Sorting and dividing in the middle', why: 'The larger half of the numbers has the larger sum.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot t)$',
    timeExplain: 'For each of the $n$ numbers, the sums up to half of the total $t$ are checked.',
    space: '$O(t)$',
    spaceExplain: 'One entry for each sum up to half of the total.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/partition-equal-subset-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/partition-equal-subset-sum'
  }
};
