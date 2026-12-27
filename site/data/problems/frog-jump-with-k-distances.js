// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'frog-jump-with-k-distances',
  topic: 'dp',
  title: 'Frog Jump with K Distances',
  summary: 'A frog stands on the first of $n$ stones. From stone $i$ it can jump to any of the next $k$ stones. A jump costs the difference of the heights. What is the smallest total cost to reach the last stone?',
  defaultInput: { heights: [10, 5, 20, 0, 15, 12], k: 3 },
  extraInputs: [{ heights: [7], k: 2 }, { heights: [15, 4, 1, 14, 15], k: 3 }, { heights: [3, 9, 3], k: 1 }],
  makeInput() {
    return { heights: Array.from({ length: 6 + Math.floor(Math.random() * 2) }, () => Math.floor(Math.random() * 30)), k: 2 + Math.floor(Math.random() * 2) };
  },
  expected({ heights, k }) {
    const go = (i) => (i === heights.length - 1 ? 0 : Math.min(...Array.from({ length: k }, (_, j) => i + j + 1).filter((t) => t < heights.length).map((t) => Math.abs(heights[t] - heights[i]) + go(t))));
    return go(0);
  },
  cppTest: [
    '#include <climits>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    int n = 1 + rand() % 12, k = 1 + rand() % 5;',
    '    vector<int> h(n);',
    '    for (int& x : h) x = rand() % 100;',
    '    function<int(int)> go = [&](int i) {',
    '      if (i == n - 1) return 0;',
    '      int b = INT_MAX;',
    '      for (int j = i + 1; j <= i + k && j < n; ++j) b = min(b, abs(h[j] - h[i]) + go(j));',
    '      return b;',
    '    };',
    '    if (cheapestJumps(h, k) != go(0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two kinds of jumps were easy to compare. What if there are $k$ of them?',
    uses: [
      { title: 'Breaking lines of text', detail: 'Each line ends at one of the last few words. The cheapest way to end here depends on the cheapest earlier ends.' },
      { title: 'Saving points', detail: 'How often should a long job save its state, if each distance has its own cost?' }
    ]
  },
  story: {
    title: 'Where did the last jump begin?',
    text: 'Think of the frog on stone $i$. It came from one of the $k$ stones before. If you already know the cheapest cost to each of those, you only try the $k$ last jumps and keep the best. So go from the first stone to the last, and every answer you need is ready.'
  },
  guessFirst: {
    question: 'The frog stands on stone $5$ and $k = 3$. From which stones can it have come?',
    choices: ['$2$, $3$ or $4$', '$4$ only', '$6$, $7$ or $8$'],
    correctIndex: 0,
    explanation: 'A jump covers at most $3$ stones, so it began at $5 - 3 = 2$ or later.'
  },
  onlyOneNote: 'Trying all ways from the front and remembering the results also works, as in Frog Jump. New here is only the loop over $k$ jumps, so one way is shown.',
  approaches: [
    {
      id: 'try-k-last-jumps',
      name: 'Try the k last jumps',
      wasteful: null,
      idea: 'Fill in the cheapest cost for each stone from left to right. For each stone, try all jumps that can end there.',
      hasCallStack: false,
      pseudo: [
        'procedure cheapestJumps(heights, k):',
        '  n = length of heights',
        '  cost = array of size n filled with 0',
        '  for i from 1 to n - 1:',
        '    cost[i] = infinity',
        '    for j from 1 to min(k, i):',
        '      try = cost[i - j] + abs(heights[i] - heights[i - j])',
        '      if try < cost[i]:',
        '        cost[i] = try',
        '  return cost[n - 1]'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <cstdlib>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int cheapestJumps(const vector<int>& heights, int k) {',
        '    int n = heights.size();',
        '    vector<int> cost(n, 0);',
        '    for (int i = 1; i < n; i++) {',
        '        cost[i] = 2000000000;',
        '        for (int j = 1; j <= min(k, i); j++) {',
        '            int next = cost[i - j] + abs(heights[i] - heights[i - j]);',
        '            if (next < cost[i]) {',
        '                cost[i] = next;',
        '            }',
        '        }',
        '    }',
        '    return cost[n - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know for each stone?',
          answer: 'The smallest cost to get there from the first stone.',
          choices: [
            { text: 'The cheapest cost to reach it', why: 'The value of the last stone is the answer.', right: true },
            { text: 'The number of jumps to reach it', why: 'Only the cost counts.' },
            { text: 'Its height difference to the first stone', why: 'The way there may go up and down.' }
          ],
          code: ['cost[i] = smallest cost to reach stone i'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you fill in the costs?',
          answer: 'From the first stone to the last.',
          choices: [
            { text: 'From left to right', why: 'Every jump goes forward, so all earlier stones are ready.', right: true },
            { text: 'From low stones to high ones', why: 'Jumps go by position, not by height.' },
            { text: 'In any order', why: 'The earlier stones must be known.' }
          ],
          code: ['cost of the first stone is 0', 'for each further stone i: find its smallest cost'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you compare for stone $i$?',
          answer: 'For each possible last jump, the cost at its start plus the cost of the jump.',
          choices: [
            { text: '`cost[i - j]` plus the difference of heights, for each $j$ from $1$ to $k$', why: 'One of these jumps was the last.', right: true },
            { text: 'Only the jump from the neighbour', why: 'A longer jump may be cheaper.' },
            { text: 'Only the jump with the smallest difference', why: 'Its start may be dear to reach.' }
          ],
          code: ['cost of the first stone is 0', 'for each further stone i:', '  for each jump length j from 1 to k:', '    cost[i] = min(cost[i], cost[i - j] + difference of heights)'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'One number for each stone.',
          choices: [
            { text: 'An array `cost`', why: 'Strictly, only its last $k$ values are used again.', right: true },
            { text: 'The way of the frog', why: 'Only the cost is asked.' },
            { text: 'One number for each stone and each jump', why: 'You only keep the best of them.' }
          ],
          code: ['procedure cheapestJumps(heights, k):', '  n = length of heights', '  cost = array of size n filled with 0', '  for i from 1 to n - 1:', '    cost[i] = infinity', 'try the k last jumps, keep the smallest; the answer is the last cost'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a jump become the new best one?',
          answer: 'If it is cheaper than the best so far.',
          choices: [
            { text: 'When `try < cost[i]`', why: 'That is why `cost[i]` starts at infinity.', right: true },
            { text: 'When it is the shortest jump', why: 'Length does not matter, cost does.' },
            { text: 'Always the last one tried', why: 'An earlier one may be better.' }
          ],
          code: ['procedure cheapestJumps(heights, k):', '  n = length of heights', '  cost = array of size n filled with 0', '  for i from 1 to n - 1:', '    cost[i] = infinity', '    for j from 1 to min(k, i):', '      try = cost[i - j] + abs(heights[i] - heights[i - j])', '      if try < cost[i]:', '        cost[i] = try', '  return cost[n - 1]'],
          added: [5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Stone $i$ has fewer than $k$ stones before it. What then?',
          answer: 'Try only the $i$ jumps that exist.',
          choices: [
            { text: 'Let $j$ go to $\\min(k, i)$', why: 'So you never look in front of the first stone.', right: true },
            { text: 'Count the missing stones as height $0$', why: 'They do not exist.' },
            { text: 'Such a stone cannot be reached', why: 'It can, from any stone before it.' }
          ],
          code: ['procedure cheapestJumps(heights, k):', '  n = length of heights', '  cost = array of size n filled with 0', '  for i from 1 to n - 1:', '    cost[i] = infinity', '    for j from 1 to min(k, i):', '      try = cost[i - j] + abs(heights[i] - heights[i - j])', '      if try < cost[i]:', '        cost[i] = try', '  return cost[n - 1]'],
          added: [5]
        }
      ],
      generateSteps({ heights, k }) {
        const n = heights.length;
        const cost = Array(n).fill('·');
        cost[0] = 0;
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells([['stone', ...heights.map((_, i) => i)], ['height', ...heights], ['cost', ...cost]], hot.map((i) => [2, i + 1]), from.flatMap((i) => [[1, i + 1], [2, i + 1]])), vars: { k }, ...o });
        push({ say: 'The frog begins on stone 0, so its cost is 0.', pseudoLine: [1, 2], cppLine: [6, 7] }, [0]);
        for (let i = 1; i < n; i++) {
          const list = [];
          for (let j = 1; j <= Math.min(k, i); j++) list.push([i - j, cost[i - j] + Math.abs(heights[i] - heights[i - j])]);
          const best = Math.min(...list.map((x) => x[1]));
          const o = { say: `Stone ${i} can be reached from ${list.length === 1 ? 'stone' : 'the stones'} ${list.map((x) => x[0]).join(', ')}.`, pseudoLine: [5, 6], cppLine: [10, 11] };
          if (asks < 4 && list.length > 1 && (asks || i >= 2)) {
            asks++;
            o.ask = ask(`The costs over these stones are ${list.map(([s]) => `${cost[s]} + ${Math.abs(heights[i] - heights[s])}`).join(', ')}. What is the cost of stone ${i}?`, [best, 'Keep the smallest sum.', true], ...list.map((x) => [x[1], 'There is a cheaper last jump.']), [best + 1, 'Add the cost at the start and the jump.'], [best + 2, 'Add the cost at the start and the jump.']);
          }
          push(o, [i], list.map((x) => x[0]));
          cost[i] = best;
          const s = list.find((x) => x[1] === best)[0];
          push({ say: `The best is from stone ${s}: ${cost[s]} + ${Math.abs(heights[i] - heights[s])} = ${best}.`, pseudoLine: [7, 8], cppLine: [12, 13] }, [i], [s]);
        }
        push({ say: `The last stone costs ${cost[n - 1]}.`, pseudoLine: 9, cppLine: 17, result: cost[n - 1] }, [n - 1]);
        return steps;
      }
    }
  ],
  slips: [
    'Taking the cheapest single jump each time. The cheapest start and the cheapest jump must be judged together.',
    'Looking at stones before the first one.',
    'Forgetting that differences are never negative: use the absolute value.'
  ],
  quiz: [
    {
      q: 'The frog may jump any distance at all. What is the cheapest cost then?',
      choices: [
        { text: 'The height difference of the first and the last stone', why: 'Jump there directly. Any other way must overcome at least this difference.', right: true },
        { text: '$0$', why: 'The heights of the two stones may differ.' },
        { text: 'The sum of all differences between neighbours', why: 'That is the cost with $k = 1$.' }
      ]
    },
    {
      q: 'With $k = 1$, what is the answer?',
      choices: [
        { text: 'The sum of all differences between neighbours', why: 'There is only one way.', right: true },
        { text: '$0$', why: 'Each jump has its cost.' },
        { text: 'The largest difference', why: 'All jumps are made, so all are added.' }
      ]
    },
    {
      q: 'Can a larger $k$ make the answer worse?',
      choices: [
        { text: 'It cannot', why: 'All old ways are still allowed.', right: true },
        { text: 'It can', why: 'More choice never hurts a minimum.' },
        { text: 'Only if the heights fall', why: 'The direction does not matter.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot k)$',
    timeExplain: 'For each of the $n$ stones up to $k$ jumps are tried.',
    space: '$O(n)$',
    spaceExplain: 'One cost for each stone.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/frog-jump-with-k-distances',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/frog-jump-with-k-distances'
  }
};
