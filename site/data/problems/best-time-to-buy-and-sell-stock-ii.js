// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bestProfit(prices):',
  '  free = 0, hold = -prices[0]',
  '  for i from 1 to n - 1:',
  '    newFree = max(free, hold + prices[i])     // rest, or sell today',
  '    newHold = max(hold, free - prices[i])     // rest, or buy today',
  '    free = newFree, hold = newHold',
  '  return free'
];

export default {
  slug: 'best-time-to-buy-and-sell-stock-ii',
  topic: 'dp',
  title: 'Best time to buy and sell stock II',
  summary: '`prices[i]` is the price of a share on day $i$. You may buy and sell as often as you like, but you can hold only one share at a time. What is the largest possible profit?',
  defaultInput: { prices: [7, 1, 5, 3, 6, 4] },
  extraInputs: [{ prices: [1, 2, 3, 4] }, { prices: [5, 4, 2] }, { prices: [6] }],
  makeInput() {
    return { prices: Array.from({ length: 3 + Math.floor(Math.random() * 4) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ prices }) {
    return prices.reduce((sum, x, i) => sum + (i ? Math.max(0, x - prices[i - 1]) : 0), 0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int slow(const vector<int>& p, size_t i, bool have) {',
    '  if (i == p.size()) return have ? -1000000 : 0;',
    '  int rest = slow(p, i + 1, have);',
    '  return max(rest, have ? p[i] + slow(p, i + 1, false) : -p[i] + slow(p, i + 1, true));',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> p(1 + rand() % 9);',
    '    for (int& x : p) x = rand() % 30;',
    '    if (bestProfit(p) != slow(p, 0, false)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Now you may trade every day. On each evening only one thing matters: do you hold a share, or not?',
    uses: [
      { title: 'States', detail: 'Describe a situation by a few states and ask how to get from one to the other. Many tasks with choices over time can be solved like this.' },
      { title: 'The base for harder rules', detail: 'With a fee, a day of rest, or a limit on the number of trades, only small parts of this program change.' }
    ]
  },
  story: {
    title: 'Two purses',
    text: 'Imagine two versions of yourself. One holds no share tonight, the other one holds one. Each writes down the most money this version can have. Next morning both look at the new price. The one without a share either did nothing, or was the other one yesterday and sells today. The one with a share either did nothing, or was without one yesterday and buys today. In the end only the one without a share counts, for a share that you still hold is money not yet back.'
  },
  guessFirst: {
    question: 'Prices are $1, 5, 3, 6$. What is the best profit?',
    choices: ['$7$', '$5$', '$4$'],
    correctIndex: 0,
    explanation: 'Buy at $1$, sell at $5$, buy at $3$, sell at $6$: $4 + 3 = 7$.'
  },
  onlyOneNote: 'For this rule alone there is a shortcut: add up all rises from one day to the next. The way with two states also works when the rules get harder.',
  approaches: [
    {
      id: 'two-states',
      name: 'Two states: with a share and without',
      wasteful: null,
      idea: 'For each day keep the most money you can have without a share (`free`) and with one (`hold`). Each comes from yesterday\'s two numbers.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestProfit(vector<int> prices) {',
        '    int free = 0;',
        '    int hold = -prices[0];',
        '    for (int i = 1; i < (int)prices.size(); i++) {',
        '        int newFree = max(free, hold + prices[i]);',
        '        int newHold = max(hold, free - prices[i]);',
        '        free = newFree;',
        '        hold = newHold;',
        '    }',
        '    return free;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must you know at the end of a day?',
          answer: 'The most money you can have, with a share and without one.',
          choices: [
            { text: 'The best result for each of two states', why: 'What you may do tomorrow depends only on the state.', right: true },
            { text: 'All trades so far', why: 'How you got here does not matter.' },
            { text: 'The lowest price', why: 'With many trades that is not enough.' }
          ],
          code: ['each evening: best money without a share, best money with one'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compute both numbers for each day from those of the day before.',
          choices: [
            { text: 'Two numbers per day', why: 'Yesterday tells all you need.', right: true },
            { text: 'All choices of days', why: 'Their number doubles with each day.' },
            { text: 'One number per pair of days', why: 'One pair is only one trade.' }
          ],
          code: ['for each day:', '  free = best without a share', '  hold = best with a share'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have no share tonight. What may have happened today?',
          answer: 'Either nothing, or you sold.',
          choices: [
            { text: 'Rested without a share, or sold one', why: 'Take the better of the two.', right: true },
            { text: 'Rested without a share, or bought one', why: 'After buying you would have one.' },
            { text: 'Only sold', why: 'You may have had none before.' }
          ],
          code: ['for each day:', '  free = max(free, hold + price)', '  hold = max(hold, free of yesterday - price)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why `newFree` and `newHold`?',
          answer: 'Both must be computed from yesterday\'s numbers.',
          choices: [
            { text: 'So that yesterday\'s values are not overwritten too early', why: 'Then both change at the same time.', right: true },
            { text: 'To keep all days', why: 'Only the last day is kept.' },
            { text: 'To count the trades', why: 'They are not counted here.' }
          ],
          code: ['procedure bestProfit(prices):', plan[2], plan[3], plan[4], plan[5], plan[6]],
          added: [2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is it worth buying today?',
          answer: 'If `free - prices[i]` is more than `hold`.',
          choices: [
            { text: 'If you then have more money left than with the old share', why: 'Both cases end with one share, so only the money counts.', right: true },
            { text: 'If the price is lower than yesterday', why: 'The gain made so far matters, too.' },
            { text: 'Always', why: 'The old share may have been cheaper.' }
          ],
          code: ['procedure bestProfit(prices):', '  free = 0', plan[2], plan[3], plan[4], plan[5], plan[6]],
          added: [1, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What are the two numbers after day $0$?',
          answer: '$0$ without a share, minus the price with one.',
          choices: [
            { text: '`free = 0`, `hold = -prices[0]`', why: 'You have paid for the share.', right: true },
            { text: 'Both $0$', why: 'Then the first share would be a gift.' },
            { text: '`free = prices[0]`, `hold = 0`', why: 'You cannot sell what you do not have.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ prices }) {
        const steps = [];
        let [free, hold, asks] = [0, -prices[0], 0];
        const cols = prices.map((p, i) => ({ id: `d${i}`, val: p }));
        const table = { free: [0], hold: [-prices[0]] };
        const push = (on, o) => steps.push({ items: [], grid: { rows: [[{ id: 'p', val: 'price' }, ...cols], [{ id: 'f', val: 'free' }, ...prices.map((_, i) => ({ id: `f${i}`, val: table.free[i] ?? '·' }))], [{ id: 'h', val: 'hold' }, ...prices.map((_, i) => ({ id: `h${i}`, val: table.hold[i] ?? '·' }))]], active: on, done: [] }, vars: { free, hold }, ...o });
        const first = { say: `Day 0: without a share you have 0. With one you have paid ${prices[0]}.`, pseudoLine: 1, cppLine: [5, 6] };
        if (prices.length === 1) first.ask = ask('There is only one day. What is the best profit?', [0, 'A sale needs a later day.', true], [prices[0], 'You must buy before you can sell.'], [-prices[0], 'You need not buy.']);
        push([[1, 1], [2, 1]], first);
        for (let i = 1; i < prices.length; i++) {
          const p = prices[i];
          const [sell, buy] = [hold + p, free - p];
          const [nf, nh] = [Math.max(free, sell), Math.max(hold, buy)];
          const o = { say: `Day ${i}, price ${p}. Without a share: rest with ${free}, or sell and have ${hold} + ${p} = ${sell}.`, pseudoLine: [2, 3], cppLine: [7, 8] };
          if (asks < 1 || (asks < 3 && i > 2)) {
            asks++;
            o.ask = ask('What is the new value of free?', [nf, sell > free ? 'Selling is better.' : sell === free ? 'Both give the same.' : 'Resting is better.', true], [Math.min(free, sell), 'Take the larger one.'], [free + p, 'You have no share to sell in that case.'], [nf + 1, 'Take the larger of the two.'], [nf - 1, 'Take the larger of the two.']);
          }
          push([[1, i], [2, i]], o);
          table.free[i] = nf;
          push([[1, i + 1]], { say: `free becomes ${nf}. With a share: rest with ${hold}, or buy and have ${free} - ${p} = ${buy}.`, pseudoLine: [3, 4], cppLine: [8, 9] });
          table.hold[i] = nh;
          [free, hold] = [nf, nh];
          push([[2, i + 1]], { say: `hold becomes ${nh}.`, pseudoLine: [4, 5], cppLine: [9, 10, 11] });
        }
        push([[1, prices.length]], { say: `In the end you hold no share. The best profit is ${free}.`, pseudoLine: 6, cppLine: 13, result: free });
        return steps;
      }
    }
  ],
  slips: [
    'Returning `hold`. A share in the end is not worth anything here.',
    'Starting `hold` with $0$. Then the first share costs nothing.',
    'Using the new `free` for `hold`. It does no harm here, but it does when a fee or a day of rest is added.'
  ],
  quiz: [
    {
      q: 'Why does adding up all rises give the same answer?',
      choices: [
        { text: 'A long rise is the sum of its daily rises', why: 'So you can act as if you sold and bought again each day.', right: true },
        { text: 'Because prices always rise', why: 'Days on which they fall are left out.' },
        { text: 'It gives only a rough value', why: 'It is exact for this rule.' }
      ]
    },
    {
      q: 'Prices only fall. What do you get?',
      choices: [
        { text: '$0$', why: '`free` never gets better by selling.', right: true },
        { text: 'A loss', why: 'You need not trade.' },
        { text: 'The first price', why: 'You have nothing to sell on day $0$.' }
      ]
    },
    {
      q: 'How many numbers from the past are needed on each day?',
      choices: [
        { text: 'Two', why: 'One for each state.', right: true },
        { text: 'All of them', why: 'Yesterday\'s two hold everything that matters.' },
        { text: 'None', why: 'You must know what you have.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two comparisons per day.',
    space: '$O(1)$',
    spaceExplain: 'Only yesterday\'s two numbers. The table in the picture is for you.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-ii'
  }
};
