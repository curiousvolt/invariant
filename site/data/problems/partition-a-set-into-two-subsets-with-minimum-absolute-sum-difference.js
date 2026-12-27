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
  slug: 'partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference',
  topic: 'dp',
  title: 'Partition a Set into Two Subsets with Minimum Absolute Sum Difference',
  summary: 'Split a list of numbers ($0$ or larger) into two groups so that every number is in exactly one of them. How small can the difference between the two sums be?',
  defaultInput: { nums: [1, 7, 3, 4] },
  extraInputs: [{ nums: [5] }, { nums: [8, 6, 5] }, { nums: [2, 2] }],
  makeInput() {
    return { nums: Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 5)) };
  },
  expected({ nums }) {
    const total = nums.reduce((s, x) => s + x, 0);
    return Math.min(...Array.from({ length: 1 << nums.length }, (_, m) => Math.abs(total - 2 * nums.reduce((s, x, i) => s + ((m >> i) & 1 ? x : 0), 0))));
  },
  cppTest: [
    '#include <climits>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 10, total = 0, want = INT_MAX;',
    '    vector<int> a(n);',
    '    for (int& x : a) { x = rand() % 40; total += x; }',
    '    for (int m = 0; m < (1 << n); ++m) {',
    '      int s = 0;',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) s += a[i];',
    '      want = min(want, abs(total - 2 * s));',
    '    }',
    '    if (smallestGap(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two children share a box of toys, each toy with its own value. How fair can it get?',
    uses: [
      { title: 'Sharing work', detail: 'Two machines should finish at nearly the same time.' },
      { title: 'Fair teams', detail: 'Split the players so that both sides are about equally strong.' }
    ]
  },
  story: {
    title: 'One group decides the other',
    text: 'If the first group has the sum $s$, the second has all the rest: $total - s$. So you do not have to think about two groups. You only ask which sums a single group can have. This is the question from Subset Sum. Then look for the possible sum that is nearest to half of the total.'
  },
  guessFirst: {
    question: 'The total is $15$ and one group has the sum $7$. What is the difference between the groups?',
    choices: ['$1$', '$7$', '$8$'],
    correctIndex: 0,
    explanation: 'The other group has $15 - 7 = 8$, and $8 - 7 = 1$.'
  },
  onlyOneNote: 'The hard part, finding all possible sums, was compared in Subset Sum. Here one way to do it is enough.',
  approaches: [
    {
      id: 'possible-sums',
      name: 'Mark all possible sums',
      wasteful: null,
      idea: 'Mark every sum that some group can have. Then go through the marked sums up to half of the total and keep the smallest difference.',
      hasCallStack: false,
      pseudo: [
        'procedure smallestGap(nums):',
        '  total = sum of nums',
        '  can = array of size total + 1 filled with false',
        '  can[0] = true',
        '  for each x in nums:',
        '    for s from total down to x:',
        '      if can[s - x]:',
        '        can[s] = true',
        '  best = total',
        '  for s from 0 to total // 2:',
        '    if can[s]:',
        '      best = min(best, total - 2 * s)',
        '  return best'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <cstdlib>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int smallestGap(const vector<int>& nums) {',
        '    int total = 0;',
        '    for (int x : nums) {',
        '        total += x;',
        '    }',
        '    vector<bool> can(total + 1, false);',
        '    can[0] = true;',
        '    for (int x : nums) {',
        '        for (int s = total; s >= x; s--) {',
        '            if (can[s - x]) {',
        '                can[s] = true;',
        '            }',
        '        }',
        '    }',
        '    int best = total;',
        '    for (int s = 0; s <= total / 2; s++) {',
        '        if (can[s]) {',
        '            best = min(best, total - 2 * s);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'One group has the sum $s$. What is the difference between the groups?',
          answer: '$total - 2 \\cdot s$, if $s$ is at most half.',
          choices: [
            { text: 'The other group has $total - s$, so the difference is $total - 2s$', why: 'One sum tells you everything.', right: true },
            { text: '$total - s$', why: 'That is the sum of the other group.' },
            { text: 'You cannot know without the other group', why: 'The other group is all the rest.' }
          ],
          code: ['difference = total - 2 * s, where s is the sum of one group'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two parts does the work have?',
          answer: 'Find all sums a group can have, then take the one nearest to half.',
          choices: [
            { text: 'First mark the possible sums, then search among them', why: 'Small lists of numbers can still have many sums.', right: true },
            { text: 'Put the largest numbers into different groups by turns', why: 'That is often good, but not always the best.' },
            { text: 'Sort the numbers and cut in the middle', why: 'The groups need not be neighbours in sorted order.' }
          ],
          code: ['find all sums that a group can have', 'among those up to half of the total, take the largest'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A new number $x$ comes. Which sums become possible?',
          answer: 'Every old sum, and every old sum plus $x$.',
          choices: [
            { text: '$s$ is possible if $s - x$ was possible before', why: 'The group takes $x$ or leaves it.', right: true },
            { text: 'Only $x$ itself', why: 'It can also join any earlier group.' },
            { text: 'All sums up to $x$', why: 'Only sums that can really be built.' }
          ],
          code: ['the sum 0 is possible', 'for each number x:', '  every sum s with s - x possible becomes possible too', 'take the possible sum nearest to half'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you store the possible sums?',
          answer: 'One yes or no for each sum from $0$ to the total.',
          choices: [
            { text: 'An array `can`', why: 'One look tells you whether a sum is possible.', right: true },
            { text: 'A list of all groups', why: 'There are $2^n$ of them.' },
            { text: 'Only the largest sum up to half', why: 'The next number may need a smaller one.' }
          ],
          code: ['procedure smallestGap(nums):', '  total = sum of nums', '  can = array of size total + 1 filled with false', '  can[0] = true', '  for each x in nums:', '    for s from total down to x:', '      if can[s - x]:', '        can[s] = true', 'among the sums up to half, keep the smallest difference'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does `s` run downwards?',
          answer: 'So that each number is used at most once.',
          choices: [
            { text: '`can[s - x]` must still be the value from before $x$', why: 'Going upwards, a sum could use $x$ twice.', right: true },
            { text: 'Because large sums matter more', why: 'The order is about using numbers once.' },
            { text: 'It makes no difference', why: 'Going upwards would give wrong sums.' }
          ],
          code: ['procedure smallestGap(nums):', '  total = sum of nums', '  can = array of size total + 1 filled with false', '  can[0] = true', '  for each x in nums:', '    for s from total down to x:', '      if can[s - x]:', '        can[s] = true', '  best = total', '  for s from 0 to total // 2:', '    if can[s]:', '      best = min(best, total - 2 * s)', '  return best'],
          added: [8, 9, 10, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why do you look only at sums up to half?',
          answer: 'The other group has the other half. Every split appears there.',
          choices: [
            { text: 'One of the two groups always has at most half', why: 'So no split is missed.', right: true },
            { text: 'Larger sums are not possible', why: 'They are, but they show the same splits again.' },
            { text: 'To find an equal split only', why: 'The answer can be larger than $0$.' }
          ],
          code: ['procedure smallestGap(nums):', '  total = sum of nums', '  can = array of size total + 1 filled with false', '  can[0] = true', '  for each x in nums:', '    for s from total down to x:', '      if can[s - x]:', '        can[s] = true', '  best = total', '  for s from 0 to total // 2:', '    if can[s]:', '      best = min(best, total - 2 * s)', '  return best'],
          added: [9]
        }
      ],
      generateSteps({ nums }) {
        const total = nums.reduce((s, x) => s + x, 0);
        const can = Array(total + 1).fill(false);
        can[0] = true;
        const steps = [];
        let asks = 0;
        let best = total;
        const push = (o, hot = [], from = [], i = []) => steps.push({ items: [], grid: cells([can.map((_, s) => s), can.map((v) => (v ? 'yes' : '·'))], hot.map((s) => [1, s]), from.map((s) => [1, s])), trays: [tray('numbers', nums, i)], vars: { total }, ...o });
        push({ say: `The total is ${total}. Without any number, only the sum 0 is possible.`, pseudoLine: [1, 2, 3], cppLine: [6, 7, 8, 10, 11] }, [0]);
        nums.forEach((x, i) => {
          const old = can.map((v, s) => (v ? s : -1)).filter((s) => s >= 0);
          const o = { say: `The next number is ${x}. The sums possible so far are marked.`, pseudoLine: 4, cppLine: 12 };
          if (asks < 2 && i) {
            asks++;
            const test = i % 2 ? old.at(-1) + x : old.map((s) => s + x).find((s) => !can[s]) ?? old[0] + x;
            const not = Array.from({ length: total + 1 }, (_, s) => s).filter((s) => !can[s] && !can[s - x]);
            if (not.length > 1) o.ask = ask(`Possible so far: ${old.join(', ')}. The number ${x} comes. Which of these sums is possible now?`, [test, `${test - x} + ${x} = ${test}.`, true], [not[0], `Neither ${not[0]}${not[0] >= x ? ` nor ${not[0] - x}` : ''} was possible before.`], [not.at(-1), `Neither ${not.at(-1)}${not.at(-1) >= x ? ` nor ${not.at(-1) - x}` : ''} was possible before.`]);
          }
          push(o, [], old, [i]);
          const fresh = [];
          for (let s = total; s >= x; s--) if (can[s - x] && !can[s]) {
            can[s] = true;
            fresh.unshift(s);
          }
          push({ say: fresh.length ? `Add ${x} to every old sum. New: ${fresh.join(', ')}.` : `Adding ${x} gives no new sum.`, pseudoLine: [5, 6, 7], cppLine: [13, 14, 15] }, fresh, old, [i]);
        });
        const half = Math.floor(total / 2);
        const s = can.lastIndexOf(true, half);
        best = total - 2 * s;
        push({ say: `Now look at the sums up to half of the total, that is up to ${half}.`, pseudoLine: [8, 9], cppLine: [19, 20], ask: ask(`The possible sums up to ${half} are ${can.map((v, k) => (v && k <= half ? k : -1)).filter((k) => k >= 0).join(', ')}. The total is ${total}. What is the smallest difference?`, [best, `${total} - 2 · ${s} = ${best}.`, true], [total - s, 'That is the sum of the other group.'], [best + 2, `Use the largest possible sum up to half, ${s}.`], [best + 4, `Use the largest possible sum up to half, ${s}.`]) }, [], can.map((v, k) => (v && k <= half ? k : -1)).filter((k) => k >= 0));
        push({ say: `The sum nearest to half is ${s}. The groups have ${s} and ${total - s}, so the difference is ${best}.`, pseudoLine: 12, cppLine: 25, result: best }, [s]);
        return steps;
      }
    }
  ],
  slips: [
    'Giving each next number to the group that is behind. That is quick but not always the best.',
    'Letting `s` run upwards, so that a number is used twice.',
    'Forgetting that one group may be empty, for example with a single number.'
  ],
  quiz: [
    {
      q: 'The total is odd. Can the difference be $0$?',
      choices: [
        { text: 'It cannot', why: 'Two equal whole numbers add up to an even total.', right: true },
        { text: 'It can', why: 'The two sums would have to be equal.' },
        { text: 'Only with an odd number of numbers', why: 'Only the total counts.' }
      ]
    },
    {
      q: 'You sort the numbers and always help the weaker group. What do you get for $[3, 3, 2, 2, 2]$?',
      choices: [
        { text: 'Groups with $7$ and $5$, although $6$ and $6$ is possible', why: 'First 3 and 3, then 5 and 3, 5 and 5, 7 and 5.', right: true },
        { text: 'The best split', why: 'The best is $3 + 3$ against $2 + 2 + 2$.' },
        { text: 'An empty group', why: 'Both groups get numbers.' }
      ]
    },
    {
      q: 'When does this method become slow?',
      choices: [
        { text: 'When the total is very large, even with few numbers', why: 'The array has one entry for each sum.', right: true },
        { text: 'When many numbers are equal', why: 'That changes nothing.' },
        { text: 'When the numbers are not sorted', why: 'The order does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot total)$',
    timeExplain: 'For each of the $n$ numbers, up to $total$ sums are checked.',
    space: '$O(total)$',
    spaceExplain: 'One yes or no for each sum.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/partition-a-set-into-two-subsets-with-minimum-absolute-sum-difference',
    blog: null
  }
};
