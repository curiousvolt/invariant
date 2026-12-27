// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bestProfit(prices, fee):',
  '  free = 0, hold = -prices[0]',
  '  for i from 1 to n - 1:',
  '    newFree = max(free, hold + prices[i] - fee)     // rest, or sell and pay the fee',
  '    newHold = max(hold, free - prices[i])           // rest, or buy',
  '    free = newFree, hold = newHold',
  '  return free'
];

export default {
  slug: 'best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees',
  topic: 'dp',
  title: 'Best time to buy and sell stock with transaction fees',
  summary: '`prices[i]` is the price of a share on day $i$. You may trade as often as you like, but you can hold only one share at a time, and each trade (buying and later selling) costs the `fee` once. What is the largest possible profit?',
  defaultInput: { prices: [1, 3, 2, 8, 4, 9], fee: 2 },
  extraInputs: [{ prices: [1, 2, 3, 4], fee: 5 }, { prices: [5, 4, 2], fee: 1 }, { prices: [6], fee: 1 }, { prices: [1, 5, 2, 8], fee: 0 }],
  makeInput() {
    return { prices: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 12)), fee: Math.floor(Math.random() * 4) };
  },
  expected({ prices, fee }) {
    // Try everything: on each day rest, or buy, or sell.
    const go = (i, have) => {
      if (i === prices.length) return have ? -Infinity : 0;
      return Math.max(go(i + 1, have), have ? prices[i] - fee + go(i + 1, false) : -prices[i] + go(i + 1, true));
    };
    return go(0, false);
  },
  cppTest: [
    '#include <cstdlib>',
    'int slow(const vector<int>& p, int fee, size_t i, bool have) {',
    '  if (i == p.size()) return have ? -1000000 : 0;',
    '  int rest = slow(p, fee, i + 1, have);',
    '  return max(rest, have ? p[i] - fee + slow(p, fee, i + 1, false) : -p[i] + slow(p, fee, i + 1, true));',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> p(1 + rand() % 10);',
    '    for (int& x : p) x = rand() % 30;',
    '    int fee = rand() % 8;',
    '    if (bestProfit(p, fee) != slow(p, fee, 0, false)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Without a fee you take every small rise. With a fee, many small trades cost more than they bring.',
    uses: [
      { title: 'Costs of switching', detail: 'Changing a machine to another product, or moving from one flat to another, costs something each time. Is the change worth it?' },
      { title: 'A small change to a known program', detail: 'If your states are well chosen, a new rule often costs only a few characters.' }
    ]
  },
  story: {
    title: 'The bank keeps a coin',
    text: 'You trade as before, but whenever you sell, the bank keeps a coin. So think twice: is the price so much higher that the coin is worth it, or do you keep the share a bit longer? You need not answer this by feeling. Again there are two versions of you, one with a share and one without. The one without a share compares: "Rest as I am, or take over the share from yesterday, sell it, and pay the coin." The larger amount wins.'
  },
  guessFirst: {
    question: 'Prices are $1, 3, 2, 8$, and the fee is $2$. What is better: one trade from $1$ to $8$, or two trades?',
    choices: ['One trade, it brings $5$', 'Two trades, they bring $8$', 'Both are equal'],
    correctIndex: 0,
    explanation: 'Two trades bring $2 + 6 = 8$, but cost $4$ in fees, so only $4$ is left.'
  },
  onlyOneNote: 'You can also pay the fee when you buy. Then the line for `hold` changes instead, and the answer is the same.',
  approaches: [
    {
      id: 'two-states-and-a-fee',
      name: 'Two states, with the fee at the sale',
      wasteful: null,
      idea: 'Keep the most money without a share and with one. The fee is taken off whenever you sell.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestProfit(vector<int> prices, int fee) {',
        '    int free = 0;',
        '    int hold = -prices[0];',
        '    for (int i = 1; i < (int)prices.size(); i++) {',
        '        int newFree = max(free, hold + prices[i] - fee);',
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
          question: 'What does the fee change?',
          answer: 'A trade pays off only if the price rises by more than the fee.',
          choices: [
            { text: 'Small rises may not be worth it', why: 'The fee eats up the gain.', right: true },
            { text: 'You may trade less often', why: 'It is allowed, it only costs something.' },
            { text: 'You must sell at the highest price', why: 'Several trades can still be best.' }
          ],
          code: ['the same two states, but each sale costs the fee'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compute both numbers for each day from those of the day before.',
          choices: [
            { text: 'Two numbers per day', why: 'Yesterday tells all you need.', right: true },
            { text: 'One trade per round', why: 'You do not know the best days in advance.' },
            { text: 'All choices of days', why: 'Their number doubles with each day.' }
          ],
          code: ['for each day:', '  free = best without a share', '  hold = best with a share'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you have after a sale today?',
          answer: 'The money with a share, plus the price, minus the fee.',
          choices: [
            { text: '`hold + prices[i] - fee`', why: 'The fee is paid once for the whole trade.', right: true },
            { text: '`hold + prices[i]`', why: 'The fee is missing.' },
            { text: '`hold - fee`', why: 'The price you get is missing.' }
          ],
          code: ['for each day:', '  free = max(free, hold + price - fee)', '  hold = max(hold, free of yesterday - price)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why must both new values be computed before the old ones are replaced?',
          answer: 'Both build on yesterday.',
          choices: [
            { text: 'Both need yesterday\'s values', why: 'So they change at the same time.', right: true },
            { text: 'To pay the fee only once', why: 'The fee is part of one line only.' },
            { text: 'To save time', why: 'It takes the same time.' }
          ],
          code: ['procedure bestProfit(prices, fee):', plan[2], plan[3], plan[4], plan[5], plan[6]],
          added: [2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'You have $4$ without a share. Selling would give $-1 + 6 - 2 = 3$. What do you do?',
          answer: 'Do not sell, stay with $4$.',
          choices: [
            { text: 'Rest', why: '$4$ is more than $3$.', right: true },
            { text: 'Sell', why: 'After the fee only $3$ is left.' },
            { text: 'Buy', why: 'That is the question for the other state.' }
          ],
          code: ['procedure bestProfit(prices, fee):', '  free = 0', plan[2], plan[3], plan[4], plan[5], plan[6]],
          added: [1, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the fee is larger than every rise?',
          answer: 'Then no sale ever pays off, and the answer is $0$.',
          choices: [
            { text: 'The answer is $0$', why: '`free` keeps its start value.', right: true },
            { text: 'The answer is negative', why: 'You need not trade.' },
            { text: 'The answer is the fee', why: 'The fee is a cost, not a gain.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ prices, fee }) {
        const steps = [];
        let [free, hold, asks] = [0, -prices[0], 0];
        const table = { free: [0], hold: [-prices[0]] };
        const push = (on, o) => steps.push({ items: [], grid: { rows: [[{ id: 'p', val: 'price' }, ...prices.map((p, i) => ({ id: `d${i}`, val: p }))], [{ id: 'f', val: 'free' }, ...prices.map((_, i) => ({ id: `f${i}`, val: table.free[i] ?? '·' }))], [{ id: 'h', val: 'hold' }, ...prices.map((_, i) => ({ id: `h${i}`, val: table.hold[i] ?? '·' }))]], active: on, done: [] }, vars: { fee, free, hold }, ...o });
        const first = { say: `Day 0: without a share you have 0. With one you have paid ${prices[0]}.`, pseudoLine: 1, cppLine: [5, 6] };
        if (prices.length === 1) first.ask = ask('There is only one day. What is the best profit?', [0, 'A sale needs a later day.', true], [prices[0], 'You must buy before you can sell.'], [-prices[0], 'You need not buy.']);
        push([[1, 1], [2, 1]], first);
        for (let i = 1; i < prices.length; i++) {
          const p = prices[i];
          const [sell, buy] = [hold + p - fee, free - p];
          const [nf, nh] = [Math.max(free, sell), Math.max(hold, buy)];
          const o = { say: `Day ${i}, price ${p}. Without a share: rest with ${free}, or sell and have ${hold} + ${p} - ${fee}.`, pseudoLine: [2, 3], cppLine: [7, 8] };
          if (asks < 3) {
            asks++;
            o.ask = ask('What is the new value of free?', [nf, sell > free ? `A sale gives ${sell}, that is more than ${free}.` : `A sale gives only ${sell}. Rest with ${free}.`, true], [sell > free ? free : sell, 'Take the larger one of the two.'], [hold + p, 'The fee is missing.'], [nf + 1, `Compare ${free} with ${sell}.`], [nf + 2, `Compare ${free} with ${sell}.`]);
          }
          push([[1, i], [2, i]], o);
          table.free[i] = nf;
          push([[1, i + 1]], { say: `A sale gives ${sell}. free becomes ${nf}. With a share: rest with ${hold}, or buy and have ${free} - ${p} = ${buy}.`, pseudoLine: [3, 4], cppLine: [8, 9] });
          table.hold[i] = nh;
          [free, hold] = [nf, nh];
          push([[2, i + 1]], { say: `hold becomes ${nh}.`, pseudoLine: [4, 5], cppLine: [9, 10, 11] });
        }
        push([[1, prices.length]], { say: `The best profit after all fees is ${free}.`, pseudoLine: 6, cppLine: 13, result: free });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the fee twice, at the purchase and at the sale.',
    'Adding up all rises and taking off a fee for each. That is not the best way.',
    'Selling at every small rise.'
  ],
  quiz: [
    {
      q: 'The fee is $0$. Which task is that?',
      choices: [
        { text: 'Trading as often as you like, without a fee', why: 'Then the line is the same as there.', right: true },
        { text: 'Trading only once', why: 'The number of trades is not limited.' },
        { text: 'Trading with a day of rest', why: 'There is no rest here.' }
      ]
    },
    {
      q: 'Can the fee make a longer trade better than two short ones?',
      choices: [
        { text: 'It can', why: 'One trade pays one fee, two trades pay two.', right: true },
        { text: 'It cannot', why: 'Look at the prices $1, 3, 2, 8$ with the fee $2$.' },
        { text: 'Only if prices always rise', why: 'A small fall in between can also be worth sitting out.' }
      ]
    },
    {
      q: 'How does the best profit change if the fee grows?',
      choices: [
        { text: 'It gets smaller or stays', why: 'Every plan costs at least as much as before.', right: true },
        { text: 'It grows', why: 'A fee never brings money.' },
        { text: 'It falls by exactly the change of the fee', why: 'It depends on the number of trades.' }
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
    practice: 'https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-with-cooldown-and-transaction-fees',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-with-transaction-fee'
  }
};
