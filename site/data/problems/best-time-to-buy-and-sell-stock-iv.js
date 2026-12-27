// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bestProfit(prices, k):',
  '  hold = k + 1 places with -infinity, free = k + 1 places with 0',
  '  for each p in prices:',
  '    for t from k down to 1:',
  '      free[t] = max(free[t], hold[t] + p)',
  '      hold[t] = max(hold[t], free[t - 1] - p)',
  '  return free[k]'
];
const show = (v) => (v === -Infinity ? '-∞' : v);

export default {
  slug: 'best-time-to-buy-and-sell-stock-iv',
  topic: 'dp',
  title: 'Best time to buy and sell stock IV',
  summary: '`prices[i]` is the price of a share on day $i$. You may trade at most $k$ times, where one trade means buying and later selling. You can hold only one share at a time. What is the largest possible profit?',
  defaultInput: { prices: [3, 2, 6, 5, 0, 3], k: 2 },
  extraInputs: [{ prices: [2, 4, 1], k: 2 }, { prices: [5, 4, 2], k: 1 }, { prices: [6], k: 1 }, { prices: [1, 5, 2, 8, 3, 9], k: 3 }],
  makeInput() {
    return { prices: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 12)), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ prices, k }) {
    // Try everything: on each day rest, or buy, or sell.
    const go = (i, have, left) => {
      if (i === prices.length) return have ? -Infinity : 0;
      const rest = go(i + 1, have, left);
      if (have) return Math.max(rest, prices[i] + go(i + 1, false, left));
      return left ? Math.max(rest, -prices[i] + go(i + 1, true, left - 1)) : rest;
    };
    return go(0, false, k);
  },
  cppTest: [
    '#include <cstdlib>',
    'int slow(const vector<int>& p, size_t i, bool have, int left) {',
    '  if (i == p.size()) return have ? -1000000 : 0;',
    '  int rest = slow(p, i + 1, have, left);',
    '  if (have) return max(rest, p[i] + slow(p, i + 1, false, left));',
    '  return left ? max(rest, -p[i] + slow(p, i + 1, true, left - 1)) : rest;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> p(1 + rand() % 10);',
    '    for (int& x : p) x = rand() % 30;',
    '    int k = 1 + rand() % 5;',
    '    if (bestProfit(p, k) != slow(p, 0, false, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'For two trades you could give each number a name. For any $k$ you need a list.',
    uses: [
      { title: 'From a special case to a general one', detail: 'Write the same line with an index instead of names, and one program covers all cases.' },
      { title: 'Limited chances', detail: 'You have $k$ jokers, $k$ stops, $k$ repairs: the number used so far is always a part of the state.' }
    ]
  },
  story: {
    title: 'A house with k floors',
    text: 'On floor $t$ live two people. One knows the most money you can have after $t$ sales, the other one the most money while you hold the share of trade number $t$. Each day the price is called out. The seller on floor $t$ asks the neighbour with the share: "What if we sell today?" The one with the share asks the seller one floor below: "What if I buy today with your money?" After the last day the seller on the top floor has the answer.'
  },
  guessFirst: {
    question: 'There are $10$ days, and $k = 100$. How many trades can you really make?',
    choices: ['At most $5$', '$100$', '$10$'],
    correctIndex: 0,
    explanation: 'Each trade needs two different days. For $k$ of at least $n / 2$ the limit plays no role.'
  },
  onlyOneNote: 'If $k$ is at least half of the number of days, the limit does not matter, and you can simply add up all rises.',
  approaches: [
    {
      id: 'one-pair-per-trade',
      name: 'Two numbers for each trade',
      wasteful: null,
      idea: 'For each $t$ from $1$ to $k$, keep the best money while holding the share of trade $t$, and after selling it. Update them day by day, the last trade first.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestProfit(vector<int> prices, int k) {',
        '    vector<int> hold(k + 1, -1000000000);',
        '    vector<int> free(k + 1, 0);',
        '    for (int p : prices) {',
        '        for (int t = k; t >= 1; t--) {',
        '            free[t] = max(free[t], hold[t] + p);',
        '            hold[t] = max(hold[t], free[t - 1] - p);',
        '        }',
        '    }',
        '    return free[k];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What describes your situation on an evening?',
          answer: 'Which trade you are at, and whether you hold a share.',
          choices: [
            { text: 'The number of the trade, and share or no share', why: 'Everything else about the past does not matter.', right: true },
            { text: 'Only share or no share', why: 'Then you could trade too often.' },
            { text: 'The list of all trades', why: 'Only their number counts.' }
          ],
          code: ['for each number of trades: best money with a share, best money without'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two loops are needed?',
          answer: 'One over the days, and in it one over the trades.',
          choices: [
            { text: 'Days outside, trades inside', why: 'Each day, every stage may get better.', right: true },
            { text: 'Only days', why: 'Then you update only one trade.' },
            { text: 'Days, and in it days again', why: 'You need not look back at old days.' }
          ],
          code: ['for each price p:', '  for each trade t:', '    update both numbers of t'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'With whose money do you buy the share of trade $t$?',
          answer: 'With the best result after $t - 1$ trades.',
          choices: [
            { text: '`free[t - 1]`', why: 'The trade before must be finished.', right: true },
            { text: '`free[t]`', why: 'That would be after the sale of trade $t$ itself.' },
            { text: '`hold[t - 1]`', why: 'Then you would hold two shares.' }
          ],
          code: ['for each price p:', '  for each trade t:', '    free[t] = better of resting and hold[t] + p', '    hold[t] = better of resting and free[t - 1] - p'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `free[0]`?',
          answer: '$0$: the money you have before any trade.',
          choices: [
            { text: '$0$, and it never changes', why: 'It lets trade $1$ use the same line as all others.', right: true },
            { text: 'The first price', why: 'Nothing has been sold.' },
            { text: 'Not needed', why: 'Then trade $1$ would need a line of its own.' }
          ],
          code: [plan[0], '  hold and free: k + 1 places each', plan[2], '    for each trade t:', plan[4], plan[5], plan[6]],
          added: [0, 1, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does `t` go from $k$ down to $1$?',
          answer: 'So that `free[t - 1]` is still the value of yesterday.',
          choices: [
            { text: 'To use yesterday\'s value of the trade before', why: 'Then at most one action happens per day.', right: true },
            { text: 'Because trade $k$ comes first in time', why: 'It comes last.' },
            { text: 'To stop early', why: 'All trades are updated.' }
          ],
          code: [plan[0], '  hold and free: k + 1 places each', ...plan.slice(2)],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What are the start values?',
          answer: '`hold` minus infinity, `free` zero.',
          choices: [
            { text: 'No share yet, and money $0$', why: 'Fewer trades than $k$ are allowed, so $0$ is right for each `free[t]`.', right: true },
            { text: 'Both $0$', why: 'Then you would hold shares without paying.' },
            { text: 'Both minus infinity', why: 'Then doing nothing would not be possible.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ prices, k }) {
        const steps = [];
        const hold = Array(k + 1).fill(-Infinity);
        const free = Array(k + 1).fill(0);
        let asks = 0;
        const push = (i, on, o) => steps.push({ items: prices.map((val, id) => ({ id, val })), active: i < 0 ? [] : [i], grid: { rows: [[{ id: 'c', val: 'trade' }, ...hold.map((_, t) => ({ id: `t${t}`, val: t }))], [{ id: 'h', val: 'hold' }, ...hold.map((v, t) => ({ id: `h${t}`, val: t ? show(v) : '·' }))], [{ id: 'f', val: 'free' }, ...free.map((v, t) => ({ id: `f${t}`, val: v }))]], active: on, done: [] }, vars: { k }, ...o });
        push(-1, [], { say: `Two numbers for each of ${k} ${k === 1 ? 'trade' : 'trades'}: hold starts with -∞, free with 0.`, pseudoLine: 1, cppLine: [5, 6] });
        prices.forEach((p, i) => {
          for (let t = k; t >= 1; t--) {
            const [sell, buy] = [hold[t] + p, free[t - 1] - p];
            const [nf, nh] = [Math.max(free[t], sell), Math.max(hold[t], buy)];
            const o = { say: `Day ${i}, price ${p}, trade ${t}. Sell: ${show(hold[t])} + ${p}. Buy: ${free[t - 1]} - ${p}.`, pseudoLine: [2, 3], cppLine: [7, 8], vars: { k, p, t } };
            if (asks < 3 && (prices.length === 1 || (i === 1 && t === 1) || (i === 2 && t === 1) || (i === 3 && t === k))) {
              asks++;
              o.ask = asks % 2 ? ask(`What is hold[${t}] afterwards?`, [show(nh), `The larger one of ${show(hold[t])} (rest) and ${buy} (buy).`, true], [show(Math.min(hold[t], buy)), 'Take the larger one of the two.'], [p, 'That is only the price.'], [nh + 1, `Compare ${show(hold[t])} with ${buy}.`], [nh - 1, `Compare ${show(hold[t])} with ${buy}.`]) : ask(`What is free[${t}] afterwards?`, [nf, `The larger one of ${free[t]} (rest) and ${show(sell)} (sell).`, true], [show(Math.min(free[t], sell)), 'Take the larger one of the two.'], [p, 'That is only the price.'], [nf + 1, `Compare ${free[t]} with ${show(sell)}.`], [nf + 2, `Compare ${free[t]} with ${show(sell)}.`]);
            }
            push(i, [[1, t + 1], [2, t], [2, t + 1]], o);
            const changed = [nf !== free[t] ? `free[${t}] becomes ${nf}` : '', nh !== hold[t] ? `hold[${t}] becomes ${nh}` : ''].filter(Boolean);
            [free[t], hold[t]] = [nf, nh];
            push(i, [[1, t + 1], [2, t + 1]], { say: changed.length ? `${changed.join(', ')}.` : 'Neither one gets better.', pseudoLine: [4, 5], cppLine: [9, 10], vars: { k, p, t } });
          }
        });
        push(-1, [[2, k + 1]], { say: `The best profit with at most ${k} ${k === 1 ? 'trade' : 'trades'} is ${free[k]}.`, pseudoLine: 6, cppLine: 13, result: free[k] });
        return steps;
      }
    }
  ],
  slips: [
    'Counting a trade twice, once at the purchase and once at the sale.',
    'Buying with `free[t]` instead of `free[t - 1]`.',
    'Making a large table for a huge $k$. More than half of the days never helps.'
  ],
  quiz: [
    {
      q: 'What does the program for "at most two trades" have to do with this one?',
      choices: [
        { text: 'It is the case $k = 2$', why: '`hold[1]`, `free[1]`, `hold[2]`, `free[2]` are its four numbers.', right: true },
        { text: 'It is another idea', why: 'Compare both updates line by line.' },
        { text: 'It is the case $k = 4$', why: 'Four numbers belong to two trades.' }
      ]
    },
    {
      q: 'Can `free[2]` be less than `free[1]` in the end?',
      choices: [
        { text: 'It cannot', why: 'Two trades allow everything that one trade allows.', right: true },
        { text: 'It can, if prices fall', why: 'Then both are $0$.' },
        { text: 'It can, if one trade is best', why: 'The other trade is then simply left out.' }
      ]
    },
    {
      q: 'You double $k$, but there are only $6$ days. What changes for $k = 3$?',
      choices: [
        { text: 'Nothing about the answer', why: 'With $6$ days there can be at most $3$ trades.', right: true },
        { text: 'The profit doubles', why: 'More trades do not fit into the days.' },
        { text: 'The profit gets smaller', why: 'A higher limit never hurts.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot k)$',
    timeExplain: 'Two comparisons for each day and each trade.',
    space: '$O(k)$',
    spaceExplain: 'Two lists with $k + 1$ places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-iv',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-iv'
  }
};
