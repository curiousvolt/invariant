// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bestProfit(prices):',
  '  hold = -prices[0], sold = -infinity, rest = 0',
  '  for i from 1 to n - 1:',
  '    newHold = max(hold, rest - prices[i])     // keep, or buy after a rest',
  '    newSold = hold + prices[i]                // sell today',
  '    newRest = max(rest, sold)                 // do nothing without a share',
  '    hold = newHold, sold = newSold, rest = newRest',
  '  return max(rest, sold)'
];
const show = (v) => (v === -Infinity ? '-∞' : v);

export default {
  slug: 'best-time-to-buy-and-sell-stock-with-cooldown',
  topic: 'dp',
  title: 'Best Time to Buy and Sell Stock with Cooldown',
  summary: '`prices[i]` is the price of a share on day $i$. You may trade as often as you like, but you can hold only one share at a time, and on the day after a sale you may not buy. What is the largest possible profit?',
  defaultInput: { prices: [1, 2, 3, 0, 2] },
  extraInputs: [{ prices: [1, 4, 2, 7] }, { prices: [5, 4, 2] }, { prices: [6] }, { prices: [1, 2] }],
  makeInput() {
    return { prices: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ prices }) {
    // Try everything: on each day rest, or buy, or sell and skip a day.
    const go = (i, have) => {
      if (i >= prices.length) return have ? -Infinity : 0;
      return Math.max(go(i + 1, have), have ? prices[i] + go(i + 2, false) : -prices[i] + go(i + 1, true));
    };
    return go(0, false);
  },
  cppTest: [
    '#include <cstdlib>',
    'int slow(const vector<int>& p, size_t i, bool have) {',
    '  if (i >= p.size()) return have ? -1000000 : 0;',
    '  int rest = slow(p, i + 1, have);',
    '  return max(rest, have ? p[i] + slow(p, i + 2, false) : -p[i] + slow(p, i + 1, true));',
    '}',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<int> p(1 + rand() % 10);',
    '    for (int& x : p) x = rand() % 30;',
    '    if (bestProfit(p) != slow(p, 0, false)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'After a sale you must wait a day. Is it better to sell early and miss a cheap day, or to keep the share?',
    uses: [
      { title: 'Rest after work', detail: 'A machine must cool down, a runner needs a day off. Plans with breaks can be computed in the same way.' },
      { title: 'Split a state if it knows too little', detail: '"No share" is not enough here. You must know whether you sold it just today.' }
    ]
  },
  story: {
    title: 'Three rooms',
    text: 'There are three rooms. In the first one you hold a share. In the second one you have sold just today. In the third one you have no share and are well rested. Each day you may stay in a room or go through a door. From "holding" a door leads to "just sold". From there the only door leads to "rested", and that takes a day. Only from "rested" does a door lead back to "holding". So the building itself takes care of the break. You never have to think about it again.'
  },
  guessFirst: {
    question: 'Prices are $1, 4, 2, 7$. What is the best profit?',
    choices: ['$6$', '$8$', '$5$'],
    correctIndex: 0,
    explanation: 'Buy at $1$ and sell at $7$. For $3 + 5 = 8$ you would have to buy on the day after a sale.'
  },
  onlyOneNote: 'You can also keep two states and look back two days when you buy. That is the same idea with a longer memory.',
  approaches: [
    {
      id: 'three-states',
      name: 'Three states',
      wasteful: null,
      idea: 'Split "without a share" into "sold today" and "rested". You may buy only if you are rested.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestProfit(vector<int> prices) {',
        '    int hold = -prices[0];',
        '    int sold = -1000000000;',
        '    int rest = 0;',
        '    for (int i = 1; i < (int)prices.size(); i++) {',
        '        int newHold = max(hold, rest - prices[i]);',
        '        int newSold = hold + prices[i];',
        '        int newRest = max(rest, sold);',
        '        hold = newHold;',
        '        sold = newSold;',
        '        rest = newRest;',
        '    }',
        '    return max(rest, sold);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why are two states not enough here?',
          answer: 'Without a share, it matters whether you sold it only today.',
          choices: [
            { text: 'After a sale tomorrow is different', why: 'You may not buy then. So this case gets a state of its own.', right: true },
            { text: 'You may hold two shares', why: 'You may hold only one.' },
            { text: 'Prices can fall', why: 'That was so before.' }
          ],
          code: ['three states: holding, sold today, rested'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Compute all three numbers for each day from those of the day before.',
          choices: [
            { text: 'Three numbers per day', why: 'One for each state.', right: true },
            { text: 'One number per trade', why: 'You do not know the trades in advance.' },
            { text: 'Every second day', why: 'The break is needed only after a sale.' }
          ],
          code: ['for each day:', '  hold = best while holding a share', '  sold = best if you sell today', '  rest = best while rested without a share'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'From which state may you buy?',
          answer: 'Only from "rested".',
          choices: [
            { text: 'From `rest`', why: 'After a sale you must first go through it.', right: true },
            { text: 'From `sold`', why: 'That would be the day after the sale.' },
            { text: 'From `hold`', why: 'You have a share already.' }
          ],
          code: ['for each day:', '  hold = max(hold, rest - price)', '  sold = hold of yesterday + price', '  rest = max(rest, sold of yesterday)'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why are the new values stored under other names first?',
          answer: 'All three must be computed from yesterday\'s values.',
          choices: [
            { text: 'So that all three change at the same time', why: 'Otherwise you could sell and be rested on the same day.', right: true },
            { text: 'To keep the whole table', why: 'Only the last day is kept.' },
            { text: 'To find the days of the trades', why: 'Only the profit is asked for.' }
          ],
          code: ['procedure bestProfit(prices):', plan[2], plan[3], plan[4], plan[5], plan[6]],
          added: [2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is there no `max` in the line for `sold`?',
          answer: 'There is only one way into this state: sell today.',
          choices: [
            { text: '"Sold today" has just one door', why: 'You cannot rest in this state.', right: true },
            { text: 'It was forgotten', why: 'With `max` an old sale would count as one of today.' },
            { text: 'Because selling is always best', why: 'Whether it is best shows later.' }
          ],
          code: ['procedure bestProfit(prices):', plan[2], plan[3], plan[4], plan[5], plan[6], plan[7]],
          added: [3, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is `sold` on day $0$?',
          answer: 'Minus infinity, for you cannot have sold anything.',
          choices: [
            { text: 'Minus infinity', why: 'So nobody ever builds on it.', right: true },
            { text: 'The first price', why: 'You had no share to sell.' },
            { text: '$-1$', why: 'That would look like a real, though bad, result.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ prices }) {
        const steps = [];
        const names = ['hold', 'sold', 'rest'];
        let now = [-prices[0], -Infinity, 0];
        const table = now.map((v) => [show(v)]);
        let asks = 0;
        const push = (on, o) => steps.push({ items: [], grid: { rows: [[{ id: 'p', val: 'price' }, ...prices.map((p, i) => ({ id: `d${i}`, val: p }))], ...names.map((name, r) => [{ id: name, val: name }, ...prices.map((_, i) => ({ id: `${name}${i}`, val: table[r][i] ?? '·' }))])], active: on, done: [] }, vars: Object.fromEntries(names.map((name, r) => [name, show(now[r])])), ...o });
        const first = { say: `Day 0: with a share you have ${-prices[0]}. Nothing can have been sold. Rested you have 0.`, pseudoLine: 1, cppLine: [5, 6, 7] };
        if (prices.length === 1) first.ask = ask('There is only one day. What is the best profit?', [0, 'A sale needs a later day.', true], [prices[0], 'You must buy before you can sell.'], [-prices[0], 'You need not buy.']);
        push([[1, 1], [2, 1], [3, 1]], first);
        for (let i = 1; i < prices.length; i++) {
          const p = prices[i];
          const [hold, sold, rest] = now;
          const next = [Math.max(hold, rest - p), hold + p, Math.max(rest, sold)];
          const o = { say: `Day ${i}, price ${p}. Keep the share with ${hold}, or buy after a rest: ${rest} - ${p}.`, pseudoLine: [2, 3], cppLine: [8, 9] };
          if (asks < 3 && (i !== 2 || prices.length < 4)) {
            asks++;
            o.ask = ask('What is the new value of hold?', [next[0], `The larger one of ${hold} and ${rest - p}.`, true], [Math.min(hold, rest - p), 'Take the larger one.'], ...(sold > -Infinity ? [[sold - p, 'You may not buy on the day after a sale.']] : []), [p, 'That is only the price.'], [next[0] + 1, `Compare ${hold} with ${rest - p}.`], [next[0] - 1, `Compare ${hold} with ${rest - p}.`]);
          }
          push([[1, i], [3, i]], o);
          table[0][i] = next[0];
          push([[1, i + 1], [1, i]], { say: `hold becomes ${next[0]}. A sale today gives ${hold} + ${p} = ${next[1]}.`, pseudoLine: [3, 4], cppLine: [9, 10] });
          table[1][i] = next[1];
          push([[2, i + 1], [2, i], [3, i]], { say: `sold becomes ${next[1]}. Rested: stay with ${rest}, or have sold yesterday with ${show(sold)}.`, pseudoLine: [4, 5], cppLine: [10, 11] });
          table[2][i] = next[2];
          now = next;
          push([[3, i + 1]], { say: `rest becomes ${next[2]}.`, pseudoLine: [5, 6], cppLine: [11, 12, 13, 14] });
        }
        const result = Math.max(now[1], now[2]);
        push([[2, prices.length], [3, prices.length]], { say: `The larger one of sold and rest is ${result}. That is the best profit.`, pseudoLine: 7, cppLine: 16, result });
        return steps;
      }
    }
  ],
  slips: [
    'Buying from `sold`. That is the day after the sale.',
    'Forgetting `sold` in the last line. The best sale may be on the last day.',
    'Using a value of today where one of yesterday is needed.'
  ],
  quiz: [
    {
      q: 'What would you change for a break of two days?',
      choices: [
        { text: 'Add one more state between `sold` and `rest`', why: 'Then the way back takes a day longer.', right: true },
        { text: 'Use two shares', why: 'You still hold only one.' },
        { text: 'Go through the days twice', why: 'One walk is enough.' }
      ]
    },
    {
      q: 'Can the best plan have a day of rest without a sale before it?',
      choices: [
        { text: 'It can', why: 'You may always wait for a better price.', right: true },
        { text: 'It cannot', why: '`rest` may stay as it is for any number of days.' },
        { text: 'Only on day $0$', why: 'It is allowed on each day.' }
      ]
    },
    {
      q: 'Is the profit with a break ever larger than without this rule?',
      choices: [
        { text: 'It never is', why: 'Every plan with breaks is allowed without the rule, too.', right: true },
        { text: 'It is if prices fall', why: 'Then both are $0$.' },
        { text: 'It always is', why: 'A rule more cannot bring more plans.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Three numbers per day.',
    space: '$O(1)$',
    spaceExplain: 'Only yesterday\'s three numbers. The table in the picture is for you.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-with-cooldown',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-with-cooldown'
  }
};
