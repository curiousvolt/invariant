// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure bestProfit(prices):',
  '  buy1 = -infinity, sell1 = 0, buy2 = -infinity, sell2 = 0',
  '  for each p in prices:',
  '    sell2 = max(sell2, buy2 + p)',
  '    buy2 = max(buy2, sell1 - p)',
  '    sell1 = max(sell1, buy1 + p)',
  '    buy1 = max(buy1, -p)',
  '  return sell2'
];
const show = (v) => (v === -Infinity ? '-∞' : v);

export default {
  slug: 'best-time-to-buy-and-sell-stock-iii',
  topic: 'dp',
  title: 'Best time to buy and sell stock III',
  summary: '`prices[i]` is the price of a share on day $i$. You may trade at most twice, that is, buy and sell, and then buy and sell once more. You can hold only one share at a time. What is the largest possible profit?',
  defaultInput: { prices: [3, 5, 1, 4, 2, 6] },
  extraInputs: [{ prices: [1, 2, 3, 4] }, { prices: [5, 4, 2] }, { prices: [6] }, { prices: [1, 5, 2, 8, 3, 9] }],
  makeInput() {
    return { prices: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ prices }) {
    // One best trade before a border, one after it.
    const one = (list) => Math.max(0, ...list.flatMap((x, i) => list.slice(i + 1).map((y) => y - x)));
    return Math.max(...prices.map((_, i) => one(prices.slice(0, i + 1)) + one(prices.slice(i))));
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
    '    if (bestProfit(p) != slow(p, 0, false, 2)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The best two trades need not contain the best single trade. So you cannot simply look for one after the other.',
    uses: [
      { title: 'A limit on the number of steps', detail: 'If something is allowed only a few times, make a state of its own for each count.' },
      { title: 'Stages', detail: 'Buy, sell, buy, sell: a fixed row of stages, and on each day you may go on by one. Many processes look like this.' }
    ]
  },
  story: {
    title: 'Four people on a staircase',
    text: 'Picture four steps of a staircase: first purchase, first sale, second purchase, second sale. On each step stands someone who knows the most money you can have at this stage. Each day the new price is called out. Everyone asks the one on the step below: "If I take over your best result and act at today\'s price, is that better than what I have?" The top one, after the second sale, gives the answer in the end.'
  },
  guessFirst: {
    question: 'Prices are $1, 5, 2, 8$. What is the best profit with two trades?',
    choices: ['$10$', '$7$', '$6$'],
    correctIndex: 0,
    explanation: '$5 - 1 = 4$ and $8 - 2 = 6$.'
  },
  onlyOneNote: 'Another way: for each day, find the best trade up to it and the best trade from it on, and add the two. It needs two walks and two lists.',
  approaches: [
    {
      id: 'four-stages',
      name: 'Four stages',
      wasteful: null,
      idea: 'Keep the best amount of money after the first purchase, the first sale, the second purchase and the second sale. Each day each of them can get better through the one before it.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestProfit(vector<int> prices) {',
        '    int buy1 = -1000000000;',
        '    int sell1 = 0;',
        '    int buy2 = -1000000000;',
        '    int sell2 = 0;',
        '    for (int p : prices) {',
        '        sell2 = max(sell2, buy2 + p);',
        '        buy2 = max(buy2, sell1 - p);',
        '        sell1 = max(sell1, buy1 + p);',
        '        buy1 = max(buy1, -p);',
        '    }',
        '    return sell2;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which stages can you be in?',
          answer: 'After the first purchase, the first sale, the second purchase, the second sale.',
          choices: [
            { text: 'Four, one after each action', why: 'They follow one another in a fixed order.', right: true },
            { text: 'Two, with and without a share', why: 'Then you would not know how many trades you have made.' },
            { text: 'One for each day', why: 'The days are gone through one by one.' }
          ],
          code: ['keep the most money after each of the four actions'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Each day, try to make each of the four numbers better.',
          choices: [
            { text: 'Four small updates per day', why: 'Rest, or act at today\'s price.', right: true },
            { text: 'One trade per round', why: 'You do not know the best days in advance.' },
            { text: 'Two walks, one for each trade', why: 'One walk is enough.' }
          ],
          code: ['for each price:', '  update the four numbers'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you have after a second purchase today?',
          answer: 'The best money after the first sale, minus today\'s price.',
          choices: [
            { text: '`sell1 - p`', why: 'The gain of the first trade helps to pay for the second share.', right: true },
            { text: '`-p`', why: 'Then the first trade would be forgotten.' },
            { text: '`buy1 - p`', why: 'Then you would hold two shares.' }
          ],
          code: ['for each price p:', '  after the second sale: buy2 + p', '  after the second purchase: sell1 - p', '  after the first sale: buy1 + p', '  after the first purchase: -p'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is stored from one day to the next?',
          answer: 'The best of each stage so far.',
          choices: [
            { text: 'Four numbers', why: 'Each keeps its old value if today is not better.', right: true },
            { text: 'Only today\'s numbers', why: 'An earlier day may have been better.' },
            { text: 'The days of all trades', why: 'Only the money is asked for.' }
          ],
          code: [plan[0], '  four numbers, one for each stage', ...plan.slice(2)],
          added: [1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why are the stages updated from the last one to the first?',
          answer: 'So that each one uses yesterday\'s value of the one before it.',
          choices: [
            { text: 'Then each stage builds on yesterday', why: 'At most one action happens per day.', right: true },
            { text: 'Because the last one matters most', why: 'It is about which values are still old.' },
            { text: 'Otherwise the answer would be wrong', why: 'Here it would still be right, for buying and selling on the same day brings $0$. But it is cleaner like this.' }
          ],
          code: [plan[0], '  four numbers, one for each stage', ...plan.slice(2)],
          added: [3, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What are the numbers before the first day?',
          answer: 'After a purchase: minus infinity, for there was none. After a sale: $0$.',
          choices: [
            { text: '`-infinity` for the purchases, `0` for the sales', why: 'Making no trade is allowed and brings $0$.', right: true },
            { text: '`0` for all of them', why: 'Then you would hold a share without paying.' },
            { text: '`-infinity` for all of them', why: 'Then doing nothing would not be possible.' }
          ],
          code: plan,
          added: [1, 7]
        }
      ],
      generateSteps({ prices }) {
        const steps = [];
        const names = ['buy1', 'sell1', 'buy2', 'sell2'];
        let now = [-Infinity, 0, -Infinity, 0];
        const table = names.map(() => []);
        let asks = 0;
        const push = (on, o) => steps.push({ items: [], grid: { rows: [[{ id: 'p', val: 'price' }, ...prices.map((p, i) => ({ id: `d${i}`, val: p }))], ...names.map((name, r) => [{ id: name, val: name }, ...prices.map((_, i) => ({ id: `${name}${i}`, val: table[r][i] ?? '·' }))])], active: on, done: [] }, vars: Object.fromEntries(names.map((name, r) => [name, show(now[r])])), ...o });
        const first = { say: 'Before the first day: after a purchase -∞, for there was none. After a sale 0.', pseudoLine: 1, cppLine: [5, 6, 7, 8] };
        push([], first);
        prices.forEach((p, i) => {
          const [b1, s1, b2, s2] = now;
          const next = [Math.max(b1, -p), Math.max(s1, b1 + p), Math.max(b2, s1 - p), Math.max(s2, b2 + p)];
          const o = { say: `Day ${i}, price ${p}. The day before: ${names.map((name, r) => `${name} ${show(now[r])}`).join(', ')}.`, pseudoLine: 2, cppLine: 9 };
          if (asks < 3 && (i > 1 || (i && prices.length < 5) || prices.length === 1)) {
            const r = asks === 0 ? 1 : asks === 1 ? 2 : 3;
            asks++;
            const base = [null, b1, s1, b2][r];
            const act = r === 2 ? base - p : base + p;
            const text = r === 2 ? `${show(base)} - ${p}` : `${show(base)} + ${p}`;
            o.ask = ask(`What is ${names[r]} after this day?`, [show(next[r]), `The larger one of ${show(now[r])} (rest) and ${show(act)} (act, ${text}).`, true], [show(Math.min(now[r], act)), 'Take the larger one of the two.'], [p, 'That is only the price.'], [show(next[r] === -Infinity ? 0 : next[r] + 1), `Compare ${show(now[r])} with ${show(act)}.`], [show(next[r] === -Infinity ? 1 : next[r] - 1), `Compare ${show(now[r])} with ${show(act)}.`]);
          }
          push([[0, i + 1]], o);
          next.forEach((v, r) => { table[r][i] = show(v); });
          const changed = names.map((_, r) => r).filter((r) => next[r] !== now[r]);
          now = next;
          push(changed.map((r) => [r + 1, i + 1]), { say: changed.length ? `${changed.map((r) => `${names[r]} becomes ${show(now[r])}`).join(', ')}.` : 'Nothing gets better today. All four stay.', pseudoLine: [3, 4, 5, 6], cppLine: [10, 11, 12, 13] });
        });
        push([[4, prices.length]], { say: `The best profit with at most two trades is ${now[3]}.`, pseudoLine: 7, cppLine: 15, result: now[3] });
        return steps;
      }
    }
  ],
  slips: [
    'Taking the best single trade and then the best one of the rest. The best pair may look quite different.',
    'Starting the purchases with $0$. Then shares are free.',
    'Forgetting that fewer than two trades are allowed.'
  ],
  quiz: [
    {
      q: 'Prices are $1, 2, 3, 4$. Is a second trade of any use?',
      choices: [
        { text: 'It is of no use', why: 'One trade brings $3$, and two within the same rise bring no more.', right: true },
        { text: 'It brings $1$ more', why: 'All rises together are only $3$.' },
        { text: 'It must be made', why: 'At most two are allowed, not exactly two.' }
      ]
    },
    {
      q: 'What would you add for a third trade?',
      choices: [
        { text: '`buy3` and `sell3`', why: 'Two more stages at the end of the row.', right: true },
        { text: 'A second loop over the days', why: 'One walk is still enough.' },
        { text: 'Nothing', why: 'The four stages can count only two trades.' }
      ]
    },
    {
      q: 'Why does `sell2` also hold the best result with only one trade?',
      choices: [
        { text: 'The first trade may be left out, for `sell1` starts with $0$', why: 'Then `buy2` and `sell2` make the only trade.', right: true },
        { text: 'It does not', why: 'In the end `sell2` is never less than `sell1`.' },
        { text: 'It starts with $0$', why: 'That covers only the case without any trade.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Four comparisons per day.',
    space: '$O(1)$',
    spaceExplain: 'Four numbers. The table in the picture is for you.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/best-time-to-buy-and-sell-stock-iii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/best-time-to-buy-and-sell-stock-iii'
  }
};
