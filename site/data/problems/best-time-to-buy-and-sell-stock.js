// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bestProfit(prices):',
  '  low = prices[0], best = 0',
  '  for i from 1 to n - 1:',
  '    best = max(best, prices[i] - low)',
  '    low = min(low, prices[i])',
  '  return best'
];

export default {
  slug: 'best-time-to-buy-and-sell-stock',
  topic: 'dp',
  title: 'Best time to buy and sell stock',
  summary: '`prices[i]` is the price of a share on day $i$. You may buy once and sell once on a later day. What is the largest possible profit? If every sale would lose money, do nothing: the profit is $0$.',
  defaultInput: { prices: [7, 1, 5, 3, 6, 4] },
  extraInputs: [{ prices: [7, 6, 4, 3, 1] }, { prices: [5] }, { prices: [2, 9] }],
  makeInput() {
    return { prices: Array.from({ length: 2 + Math.floor(Math.random() * 6) }, () => 1 + Math.floor(Math.random() * 15)) };
  },
  expected({ prices }) {
    return Math.max(0, ...prices.flatMap((x, i) => prices.slice(i + 1).map((y) => y - x)));
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 5000; ++t) {',
    '    vector<int> p(1 + rand() % 12);',
    '    for (int& x : p) x = rand() % 30;',
    '    int want = 0;',
    '    for (size_t i = 0; i < p.size(); ++i) for (size_t j = i + 1; j < p.size(); ++j) want = max(want, p[j] - p[i]);',
    '    if (bestProfit(p) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The lowest price may come after the highest one. Then it is of no use. How do you keep the order in mind?',
    uses: [
      { title: 'The best rise in a row of numbers', detail: 'Temperatures, visitors, prices: often you want the largest rise from an earlier to a later value.' },
      { title: 'One number says it all', detail: 'From the whole past you need only the lowest price. Keeping just what matters is the heart of dynamic programming.' }
    ]
  },
  story: {
    title: 'If I sold today',
    text: 'Walk through the days and ask each day: "If I sold today, when should I have bought?" The answer is simple: on the cheapest day before. So you need to remember only the lowest price so far. The profit of today is today\'s price minus this lowest price. The best of all these profits is the answer. You never need to look back at the other days.'
  },
  guessFirst: {
    question: 'Prices are $9, 2, 4, 1$. What is the best profit?',
    choices: ['$2$', '$8$', '$3$'],
    correctIndex: 0,
    explanation: 'Buy at $2$ and sell at $4$. The $1$ comes too late.'
  },
  onlyOneNote: 'Comparing each day with each later day also works, but takes $O(n^2)$.',
  approaches: [
    {
      id: 'lowest-so-far',
      name: 'Remember the lowest price so far',
      wasteful: null,
      idea: 'Go through the days once. For each day, take its price minus the lowest price before it. Keep the best.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestProfit(vector<int> prices) {',
        '    int low = prices[0];',
        '    int best = 0;',
        '    for (int i = 1; i < (int)prices.size(); i++) {',
        '        best = max(best, prices[i] - low);',
        '        low = min(low, prices[i]);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You sell on a certain day. When was the best day to buy?',
          answer: 'The cheapest day before it.',
          choices: [
            { text: 'The cheapest day before it', why: 'The lower the price, the larger the profit.', right: true },
            { text: 'The cheapest day of all', why: 'It may come later.' },
            { text: 'The day right before', why: 'An earlier one may be cheaper.' }
          ],
          code: ['for each day: price of today - lowest price before'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One look at each day.',
          choices: [
            { text: 'Each day once, as the day of the sale', why: 'So all sales are covered.', right: true },
            { text: 'Each pair of days', why: 'That is more than you need.' },
            { text: 'Each day twice', why: 'Once is enough.' }
          ],
          code: ['for each day but the first:', '  what if you sell today?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you compute for a day?',
          answer: 'Its price minus the lowest price so far.',
          choices: [
            { text: '`prices[i] - low`', why: 'That is the best profit of a sale on this day.', right: true },
            { text: '`low - prices[i]`', why: 'That is the wrong way round.' },
            { text: '`prices[i] - prices[i - 1]`', why: 'The day before need not be the cheapest.' }
          ],
          code: ['for each day but the first:', '  best = max(best, prices[i] - lowest price before)', 'return best'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: '`low` and `best`.',
          choices: [
            { text: 'The lowest price and the best profit', why: 'Two numbers for the whole past.', right: true },
            { text: 'All prices so far', why: 'Only the lowest one matters.' },
            { text: 'The highest price', why: 'You sell today, so today\'s price counts.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[5]],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does `low` change?',
          answer: 'When today is cheaper than all days before.',
          choices: [
            { text: 'If today is cheaper', why: 'From tomorrow on, today is the better day to buy.', right: true },
            { text: 'If the profit gets better', why: 'The two have nothing to do with each other.' },
            { text: 'Every day', why: 'A higher price is of no use.' }
          ],
          code: plan,
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if prices only fall?',
          answer: 'Every profit is negative, and `best` stays $0$.',
          choices: [
            { text: 'The answer is $0$', why: 'You need not buy at all.', right: true },
            { text: 'The answer is the smallest loss', why: 'Doing nothing is better.' },
            { text: 'The answer is the first price', why: 'That would be a sale without buying.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ prices }) {
        const steps = [];
        let [low, best, at, asks] = [prices[0], 0, 0, 0];
        const push = (o) => steps.push({ items: prices.map((val, id) => ({ id, val })), pointers: { low: at }, vars: { low, best }, ...o });
        const first = { say: `Day 0: the price is ${low}. There is nothing to sell yet.`, active: [0], pseudoLine: 1, cppLine: [5, 6] };
        if (prices.length === 1) first.ask = ask('There is only one day. What is the best profit?', [0, 'A sale needs a later day.', true], [prices[0], 'You must buy before you can sell.'], [-prices[0], 'You need not buy.']);
        push(first);
        for (let i = 1; i < prices.length; i++) {
          const p = prices[i] - low;
          const o = { say: `Day ${i}: the price is ${prices[i]}. The lowest price before is ${low}.`, active: [i], pseudoLine: [2, 3], cppLine: [7, 8] };
          if (asks < 3 && (i > 1 || prices.length < 4)) {
            asks++;
            o.ask = ask('What would a sale today bring?', [p, `${prices[i]} - ${low}.`, true], [prices[i] - prices[i - 1], 'The day before was not the cheapest.'], [prices[i], 'You have paid for it before.'], [-p, 'That is the wrong way round.'], [p + 1, `${prices[i]} - ${low}.`], [p - 1, `${prices[i]} - ${low}.`]);
          }
          push(o);
          const better = p > best;
          best = Math.max(best, p);
          push({ say: better ? `A sale brings ${p}. That is the best so far.` : `A sale brings ${p}. The best stays ${best}.`, active: [i], pseudoLine: 3, cppLine: 8 });
          if (prices[i] < low) {
            [low, at] = [prices[i], i];
            push({ say: `${low} is the new lowest price.`, active: [i], pseudoLine: 4, cppLine: 9 });
          }
        }
        push({ say: best ? `The best profit is ${best}.` : 'No sale makes a profit. The answer is 0.', pseudoLine: 5, cppLine: 11, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the lowest and the highest price of all days. The highest may come first.',
    'Changing `low` before computing the profit of the day. It does no harm here, but means buying and selling on the same day.',
    'Returning a loss if prices only fall.'
  ],
  quiz: [
    {
      q: 'A new lowest price comes. Is the old best profit lost?',
      choices: [
        { text: 'It is kept', why: 'It belongs to an earlier pair of days and stays valid.', right: true },
        { text: 'It is set to $0$', why: 'An earlier sale may be the best one in the end.' },
        { text: 'It is computed again', why: 'Nothing about the past has changed.' }
      ]
    },
    {
      q: 'You want the days as well, not just the profit. What do you store?',
      choices: [
        { text: 'The day of `low`, and both days whenever `best` grows', why: 'Then the pair is known in the end.', right: true },
        { text: 'All pairs of days', why: 'One pair is enough.' },
        { text: 'Only the day of `low` at the end', why: 'It may have come after the best sale.' }
      ]
    },
    {
      q: 'What does this have to do with the largest sum of neighbours (Kadane)?',
      choices: [
        { text: 'It is the same task for the changes from day to day', why: 'The profit is the sum of all changes between buying and selling.', right: true },
        { text: 'Nothing', why: 'Write down the differences of neighbouring days and look again.' },
        { text: 'It is its opposite', why: 'Both look for a largest sum.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One look at each day.',
    space: '$O(1)$',
    spaceExplain: 'Two numbers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/greedy/best-time-to-buy-and-sell-stock'
  }
};
