// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'minimum-coins',
  topic: 'dp',
  title: 'Minimum coins',
  summary: 'You have coins of certain values, as many of each as you like. Pay exactly `amount` with as few coins as possible, and return their number. If it cannot be done, return $-1$.',
  defaultInput: { coins: [1, 3, 4], amount: 6 },
  extraInputs: [{ coins: [2, 5], amount: 3 }, { coins: [1, 2, 5], amount: 11 }, { coins: [10], amount: 5 }, { coins: [2], amount: 8 }],
  makeInput() {
    const coins = [1, 2, 3, 4, 5, 6, 7].filter(() => Math.random() < 0.45);
    return { coins: coins.length ? coins : [3], amount: 5 + Math.floor(Math.random() * 4) };
  },
  expected({ coins, amount }) {
    // all sums with 1 coin, then all with 2, and so on
    let sums = new Set([0]);
    for (let used = 0; used <= amount; used++) {
      if (sums.has(amount)) return used;
      sums = new Set([...sums].flatMap((s) => coins.map((c) => s + c)));
    }
    return -1;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const vector<int>& coins, int amount) {',
    '    set<int> sums = {0};',
    '    for (int used = 0; used <= amount; ++used) {',
    '      if (sums.count(amount)) return used;',
    '      set<int> next;',
    '      for (int s : sums) for (int c : coins) if (s + c <= amount) next.insert(s + c);',
    '      sums = next;',
    '    }',
    '    return -1;',
    '  };',
    '  if (leastCoins({1, 2, 5}, 11) != 3 || leastCoins({2, 5}, 3) != -1 || leastCoins({10}, 5) != -1) return 1;',
    '  if (leastCoins({1, 3, 4}, 6) != 2 || leastCoins({7}, 0) != 0 || leastCoins({1}, 1000) != 1000) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> coins;',
    '    for (int c = 1; c <= 15; ++c) if (rand() % 4 == 0) coins.push_back(c);',
    '    if (coins.empty()) coins.push_back(3);',
    '    int amount = rand() % 50;',
    '    if (leastCoins(coins, amount) != ref(coins, amount)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'With everyday coins, "the largest first" works. With other coins it fails, and you would not notice until someone checks.',
    uses: [
      { title: 'Cutting to length', detail: 'Pipes come in fixed lengths. With how few pieces do you get exactly the length you need?' },
      { title: 'Fewest steps', detail: 'A counter can go up by $1$, $10$ or $25$. How many presses does it take to reach a number?' }
    ]
  },
  story: {
    title: 'Which coin was the last?',
    text: 'You have paid the amount $s$ with the fewest coins. Look at the last coin you put down. It has some value $c$. Without it you had paid $s - c$, and that too with the fewest coins possible, or you could have done better. So the answer for $s$ is one more than the best answer among all $s - c$. Try every coin as the last one, and begin with small amounts.'
  },
  guessFirst: {
    question: 'The coins are $1, 3$ and $4$. You want to pay $6$. Always taking the largest coin that fits gives $4 + 1 + 1$. What is best?',
    choices: ['$3$ coins, that is the best', '$2$ coins', '$6$ coins'],
    correctIndex: 1,
    explanation: '$3 + 3$ needs only two coins. Taking the $4$ first looks good, but leaves a rest that is awkward to pay.'
  },
  onlyOneNote: 'Trying all combinations with recursion gives the same answer, but it asks for the same amounts again and again. "Introduction to DP" shows how the table grows out of that. "The largest coin first" is quick, but wrong for many sets of coins.',
  approaches: [
    {
      id: 'amounts',
      name: 'Best answer for every amount',
      wasteful: null,
      idea: '`best[s]` is the smallest number of coins for the amount $s$. Go through the amounts from small to large, and try each coin as the last one: `best[s - c] + 1`.',
      hasCallStack: false,
      pseudo: [
        'procedure leastCoins(coins, amount):',
        '  best = array of size amount + 1 filled with amount + 1',
        '  best[0] = 0',
        '  for s from 1 to amount:',
        '    for each c in coins:',
        '      if c <= s:',
        '        best[s] = min(best[s], best[s - c] + 1)',
        '  if best[amount] > amount:',
        '    return -1',
        '  return best[amount]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int leastCoins(vector<int> coins, int amount) {',
        '    vector<int> best(amount + 1, amount + 1);',
        '    best[0] = 0;',
        '    for (int s = 1; s <= amount; ++s) {',
        '        for (int c : coins) {',
        '            if (c <= s) {',
        '                best[s] = min(best[s], best[s - c] + 1);',
        '            }',
        '        }',
        '    }',
        '    if (best[amount] > amount) {',
        '        return -1;',
        '    }',
        '    return best[amount];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to pay $6$ and put down a $4$ as the last coin. How many coins do you need in total?',
          answer: 'One, plus the fewest coins for the other $2$.',
          choices: [
            { text: 'One plus the fewest for $2$', why: 'The rest should be paid as well as possible too.', right: true },
            { text: 'One plus the fewest for $6$', why: 'The $4$ is paid already.' },
            { text: 'Two', why: 'It depends on the coins whether $2$ can be paid with one coin.' }
          ],
          code: ['try each coin as the last one, and pay the rest as well as possible'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'To know the best for $6$ you need those for smaller amounts. In which order do you work?',
          answer: 'From $1$ up to the amount. For each one, try all coins.',
          choices: [
            { text: 'From small to large amounts, with all coins for each', why: 'Then every rest has its answer already.', right: true },
            { text: 'From large to small amounts', why: 'The rest is always smaller, so it would still be missing.' },
            { text: 'Only for the full amount', why: 'The rests need answers too.' }
          ],
          code: ['for each amount s from small to large:', '  for each coin c:', '    try c as the last coin'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The coins are $1, 3, 4$. The best for $5, 3$ and $2$ is $2, 1$ and $2$ coins. What is the best for $6$?',
          answer: '$2$: with a $3$ as the last coin, $1 + 1$.',
          choices: [
            { text: '$2$', why: 'The candidates are $2 + 1$, $1 + 1$ and $2 + 1$.', right: true },
            { text: '$3$', why: 'That is so with $1$ or $4$ as the last coin. With $3$ it is better.' },
            { text: '$1$', why: 'There is no coin of value $6$.' }
          ],
          code: ['for each amount s from small to large:', '  for each coin c:', '    best[s] = min(best[s], best[s - c] + 1)'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which starting value do you give to amounts for which no way is known yet?',
          answer: 'Something larger than any real answer. `amount + 1` will do, since nobody needs more than `amount` coins.',
          choices: [
            { text: '`amount + 1`', why: 'Even with coins of value $1$ you never need more than `amount` coins.', right: true },
            { text: '$0$', why: 'Then `min` would always keep the $0$.' },
            { text: '$-1$', why: '`min` would keep $-1$ as well.' }
          ],
          code: ['best = array of size amount + 1 filled with amount + 1', 'best[0] = 0', 'for s from 1 to amount:', '  for each c in coins:', '    best[s] = min(best[s], best[s - c] + 1)', 'return best[amount]'],
          added: [0, 1, 2, 3, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'At the end `best[amount]` still has a value larger than `amount`. What does that mean?',
          answer: 'No way was found. Return $-1$.',
          choices: [
            { text: 'It cannot be paid, return $-1$', why: 'A real answer is at most `amount`.', right: true },
            { text: 'Very many coins are needed', why: 'It can never be more than `amount`.' },
            { text: 'The table was too short', why: 'It has a place for each amount from $0$ on.' }
          ],
          code: ['best = array of size amount + 1 filled with amount + 1', 'best[0] = 0', 'for s from 1 to amount:', '  for each c in coins:', '    if c <= s:', '      best[s] = min(best[s], best[s - c] + 1)', 'if best[amount] > amount:', '  return -1', 'return best[amount]'],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is `best[0]` equal to $0$ and not to $1$?',
          answer: 'To pay nothing you need no coin. A single coin of value $s$ then costs $0 + 1 = 1$.',
          choices: [
            { text: 'Nothing is paid with no coins', why: 'So an amount equal to a coin gets the answer $1$.', right: true },
            { text: 'It is just a starting value and does not matter', why: 'All other values are built on it.' },
            { text: '$0$ stands for "not possible"', why: 'For that, `amount + 1` is used.' }
          ],
          code: ['procedure leastCoins(coins, amount):', '  best = array of size amount + 1 filled with amount + 1', '  best[0] = 0', '  for s from 1 to amount:', '    for each c in coins:', '      if c <= s:', '        best[s] = min(best[s], best[s - c] + 1)', '  if best[amount] > amount:', '    return -1', '  return best[amount]'],
          added: [0]
        }
      ],
      generateSteps({ coins, amount }) {
        const none = amount + 1;
        const best = Array(amount + 1).fill(none);
        best[0] = 0;
        const steps = [];
        let asks = 0;
        const show = () => best.map((b) => (b >= none ? '·' : b));
        const push = (o, hot = [], from = []) => steps.push({ items: coins.map((val, id) => ({ id, val })), grid: asTiles(table(show(), hot, from)), ...o });
        push({ say: 'The tiles are the coins. The upper row shows the amounts, the lower one the fewest coins. A dot means: no way known yet.', vars: { amount }, pseudoLine: [1, 2], cppLine: [5, 6] }, [0]);
        for (let s = 1; s <= amount; s++) {
          const fits = coins.filter((c) => c <= s);
          const good = fits.filter((c) => best[s - c] < none);
          const value = good.length ? Math.min(...good.map((c) => best[s - c] + 1)) : none;
          if (good.length > 1 && asks < 3 && s >= 3) {
            asks++;
            push({
              say: `Now the amount ${s}. These coins fit: ${fits.join(', ')}.`,
              ask: { q: `The rests after one coin are ${good.map((c) => `${s - c} (coin ${c}, best ${best[s - c]})`).join(', ')}. How few coins are enough for ${s}?`, choices: [
                { text: `${value}`, why: `The best rest needs ${value - 1}, and one coin comes on top.`, right: true },
                ...others(value, [[value - 1, 'The last coin has to be counted too.'], [Math.max(...good.map((c) => best[s - c] + 1)), 'That is the worst of the possible last coins.'], [value + 1, 'Take the rest that needs the fewest coins, and add one.']])
              ] },
              vars: { s }, pseudoLine: [3, 4], cppLine: [7, 8]
            }, [s], good.map((c) => s - c));
          }
          best[s] = value;
          const last = good.find((c) => best[s - c] + 1 === value);
          push({ say: last ? `With ${last} as the last coin, ${s - last === 0 ? 'nothing remains' : `the rest is ${s - last}`}: ${value} coin${value === 1 ? '' : 's'} for ${s}.` : fits.length ? `No coin leaves a rest that can be paid. ${s} is not possible.` : `Every coin is larger than ${s}.`, vars: { s }, pseudoLine: fits.length ? [4, 5, 6] : [4, 5], cppLine: fits.length ? [8, 9, 10] : [8, 9] }, [s], last ? [s - last] : []);
        }
        const ok = best[amount] < none;
        push({ say: ok ? `${amount} can be paid with ${best[amount]} coin${best[amount] === 1 ? '' : 's'}.` : `${amount} cannot be paid with these coins.`, vars: { amount }, pseudoLine: ok ? [7, 9] : [7, 8], cppLine: ok ? [14, 17] : [14, 15], result: ok ? best[amount] : -1 }, [amount]);
        return steps;
      }
    }
  ],
  slips: [
    'Always taking the largest coin that fits.',
    'Using $-1$ for "not possible" inside the table. Then `min` picks it.',
    'In C++, starting with the largest `int` and adding $1$ to it. The number then becomes negative.'
  ],
  quiz: [
    {
      q: 'The coins are $5$ and $7$. Which amount cannot be paid?',
      choices: [
        { text: '$13$', why: '13 - 5 = 8 and 13 - 7 = 6, and neither rest can be paid.', right: true },
        { text: '$12$', why: '5 + 7.' },
        { text: '$14$', why: '7 + 7.' }
      ]
    },
    {
      q: 'You also want to know which coins are used. What do you add?',
      choices: [
        { text: 'For each amount, note the last coin that was best', why: 'Then walk back from the amount: subtract the noted coin again and again.', right: true },
        { text: 'A list of all combinations', why: 'There can be a huge number of them.' },
        { text: 'Nothing, the table shows the coins', why: 'It shows how many, not which.' }
      ]
    },
    {
      q: 'Each coin exists only once. Does this code still work?',
      choices: [
        { text: 'It does not, it may use a coin several times', why: 'Then you need the loop of the knapsack: coins outside, amounts going down inside.', right: true },
        { text: 'It does, the best way never uses a coin twice', why: 'For 6 with 1, 3, 4 it uses the 3 twice.' },
        { text: 'It does if the coins are sorted', why: 'The order of the coins makes no difference here.' }
      ]
    }
  ],
  cost: {
    time: '$O(a \\cdot k)$',
    timeExplain: 'For each amount up to $a$, all $k$ coins are tried once.',
    space: '$O(a)$',
    spaceExplain: 'One entry for each amount.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-coins',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/minimum-coins'
  }
};
