// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'coin-change-ii',
  topic: 'dp',
  title: 'Coin change II',
  summary: 'You have coins of different values, as many of each as you like. In how many ways can you pay exactly `amount`? The order of the coins does not matter: $1 + 2$ and $2 + 1$ are the same way. Return the number modulo $10^9 + 7$, which means the rest after dividing by that number.',
  defaultInput: { coins: [1, 2, 5], amount: 6 },
  extraInputs: [{ coins: [2, 4, 10], amount: 10 }, { coins: [5], amount: 5 }, { coins: [2], amount: 3 }, { coins: [1, 2, 3, 5], amount: 5 }],
  makeInput() {
    const coins = [1, 2, 3, 4, 5, 6].filter(() => Math.random() < 0.5);
    return { coins: coins.length ? coins : [2], amount: 6 + Math.floor(Math.random() * 4) };
  },
  expected({ coins, amount }) {
    // choose how often each coin is used
    const go = (k, rest) => {
      if (k === coins.length) return rest === 0 ? 1 : 0;
      let ways = 0;
      for (let left = rest; left >= 0; left -= coins[k]) ways += go(k + 1, left);
      return ways;
    };
    return go(0, amount) % 1000000007;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  auto ref = [](const vector<int>& coins, int amount) {',
    '    function<long long(size_t, int)> go = [&](size_t k, int rest) -> long long {',
    '      if (k == coins.size()) return rest == 0;',
    '      long long ways = 0;',
    '      for (int left = rest; left >= 0; left -= coins[k]) ways += go(k + 1, left);',
    '      return ways;',
    '    };',
    '    return static_cast<int>(go(0, amount) % 1000000007);',
    '  };',
    '  if (countWays({2, 4, 10}, 10) != 4 || countWays({5}, 5) != 1 || countWays({1, 2, 3, 5}, 5) != 6) return 1;',
    '  if (countWays({1, 2, 5, 10, 20, 50, 100, 200}, 200) != 73682 || countWays({3}, 0) != 1) return 1;',
    '  vector<int> many;',
    '  for (int c = 1; c <= 1000; ++c) many.push_back(c);',
    '  if (countWays(many, 1000) != 709496666) return 1;',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> coins;',
    '    for (int c = 1; c <= 9; ++c) if (rand() % 3 == 0) coins.push_back(c);',
    '    int amount = 1 + rand() % 25;',
    '    if (countWays(coins, amount) != ref(coins, amount)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Swap two loops, and the code counts something else. Few lines teach more about DP than these.',
    uses: [
      { title: 'Counting mixtures', detail: 'In how many ways can an order of $100$ pieces be packed into boxes of $6$, $10$ and $15$?' },
      { title: 'Checking a price list', detail: 'If there are many ways to pay a sum, a machine always finds change. If there are few, it can get stuck.' }
    ]
  },
  story: {
    title: 'One kind of coin at a time',
    text: 'Suppose you know in how many ways each amount can be paid with the first few kinds of coins. Now you get a new kind $c$. The ways for $s$ that use at least one $c$ are the ways for $s - c$, with one more $c$ put on top. All others you had before. So go through the coins one kind after the other. Then every way is counted in a fixed order of coins, and $1 + 2$ and $2 + 1$ cannot both appear.'
  },
  guessFirst: {
    question: 'The coins are $1$ and $2$. In how many ways can you pay $4$, if the order does not matter?',
    choices: ['$5$', '$3$', '$2$'],
    correctIndex: 1,
    explanation: '$1+1+1+1$, $1+1+2$ and $2+2$. If the order mattered, there would be $5$, as in "Climbing stairs".'
  },
  onlyOneNote: 'A table with a row for each kind of coin works too. It holds the same numbers, and only the last row is ever read. So one row that is written over is enough.',
  approaches: [
    {
      id: 'coin-by-coin',
      name: 'Add one kind of coin at a time',
      wasteful: null,
      idea: '`ways[s]` counts the ways to pay $s$ with the kinds of coins seen so far. For a new coin $c$, add `ways[s - c]` to `ways[s]`, from small amounts to large ones, so that $c$ can be used again.',
      hasCallStack: false,
      pseudo: [
        'procedure countWays(coins, amount):',
        '  ways = array of size amount + 1 filled with 0',
        '  ways[0] = 1',
        '  for each c in coins:',
        '    for s from c to amount:',
        '      ways[s] = (ways[s] + ways[s - c]) % 1000000007',
        '  return ways[amount]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countWays(vector<int> coins, int amount) {',
        '    vector<int> ways(amount + 1, 0);',
        '    ways[0] = 1;',
        '    for (int c : coins) {',
        '        for (int s = c; s <= amount; ++s) {',
        '            ways[s] = (ways[s] + ways[s - c]) % 1000000007;',
        '        }',
        '    }',
        '    return ways[amount];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You get a new kind of coin, a $5$. Into which two groups do the ways to pay $12$ fall?',
          answer: 'Those without any $5$, and those with at least one $5$.',
          choices: [
            { text: 'Without any $5$, and with at least one', why: 'Every way belongs to exactly one of the groups.', right: true },
            { text: 'With one $5$, and with two', why: 'Those without any $5$ would be missing.' },
            { text: 'Beginning with a $5$, and ending with a $5$', why: 'The order does not matter here.' }
          ],
          code: ['take the kinds of coins one after the other, and add the new ways'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which loop is outside, the one over the coins or the one over the amounts?',
          answer: 'The one over the coins. So all ways use the kinds in the same order.',
          choices: [
            { text: 'The coins are outside', why: 'After $2$ has had its turn, no more $1$ is added. So $2 + 1$ is never counted beside $1 + 2$.', right: true },
            { text: 'The amounts are outside', why: 'Then every order of the coins would be counted by itself.' },
            { text: 'It makes no difference', why: 'It decides what is counted.' }
          ],
          code: ['for each kind of coin c:', '  for each amount s:', '    add the ways that use c'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'So far there are $4$ ways to pay $7$, and $3$ ways to pay $2$. Now comes the coin $5$. How many ways are there to pay $7$?',
          answer: '$7$: the $4$ old ones, and the $3$ for the rest $2$ with a $5$ on top.',
          choices: [
            { text: '$7$', why: '$4 + 3$.', right: true },
            { text: '$12$', why: 'The two groups are added, not multiplied.' },
            { text: '$5$', why: 'There are $3$ new ways, not one.' }
          ],
          code: ['for each kind of coin c:', '  for each amount s:', '    ways[s] = ways[s] + ways[s - c]'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'In how many ways can you pay $0$?',
          answer: 'In one: with no coin. All other ways grow from this one.',
          choices: [
            { text: 'In $1$ way', why: 'So a single coin $c$ gives exactly one way for the amount $c$.', right: true },
            { text: 'In $0$ ways', why: 'Then the whole table would stay $0$.' },
            { text: 'In as many ways as there are coins', why: 'Laying down nothing can be done in only one way.' }
          ],
          code: ['ways = array of size amount + 1 filled with 0', 'ways[0] = 1', 'for each kind of coin c:', '  for each amount s:', '    ways[s] = (ways[s] + ways[s - c]) % 1000000007', 'return ways[amount]'],
          added: [0, 1, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'In the knapsack the inner loop went down. Why does it go up here?',
          answer: 'Each coin may be used many times. Going up, `ways[s - c]` may already contain the coin $c$.',
          choices: [
            { text: 'So that a coin can be used more than once', why: 'Going down would allow each coin only once.', right: true },
            { text: 'So that small amounts are ready sooner', why: 'What matters is whether `ways[s - c]` contains $c$ already.' },
            { text: 'It is a matter of taste', why: 'With only the coin $2$, going down gives no way to pay $4$.' }
          ],
          code: ['ways = array of size amount + 1 filled with 0', 'ways[0] = 1', 'for each c in coins:', '  for s from c to amount:', '    ways[s] = (ways[s] + ways[s - c]) % 1000000007', 'return ways[amount]'],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The only coin is $2$ and the amount is $3$. What is returned?',
          answer: '$0$. The table gets a $1$ at $0$ and $2$, but never at $3$.',
          choices: [
            { text: '$0$', why: 'Nothing is ever added at place $3$: `ways[1]` is $0$.', right: true },
            { text: '$-1$', why: 'Here the number of ways is asked for, and it is $0$.' },
            { text: '$1$', why: 'There is no way to pay $3$ with twos.' }
          ],
          code: ['procedure countWays(coins, amount):', '  ways = array of size amount + 1 filled with 0', '  ways[0] = 1', '  for each c in coins:', '    for s from c to amount:', '      ways[s] = (ways[s] + ways[s - c]) % 1000000007', '  return ways[amount]'],
          added: [0]
        }
      ],
      generateSteps({ coins, amount }) {
        const ways = Array(amount + 1).fill(0);
        ways[0] = 1;
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: coins.map((val, id) => ({ id, val })), grid: asTiles(table(ways, hot, from)), ...o });
        push({ say: 'The tiles are the coins. The upper row shows the amounts, the lower one the number of ways. Without coins you can only pay 0.', vars: { amount }, pseudoLine: [1, 2], cppLine: [4, 5] }, [0]);
        coins.forEach((c, k) => {
          const before = [...ways];
          for (let s = c; s <= amount; s++) {
            const add = ways[s - c];
            if (asks < 3 && k > 0 && s === amount) {
              asks++;
              const right = ways[s] + add;
              push({
                say: `Coin ${c}, amount ${s}.`,
                ask: { q: `So far ways[${s}] is ${ways[s]}, and ways[${s - c}] is ${add}. How many ways are there to pay ${s} once coin ${c} may be used?`, choices: [
                  { text: `${right}`, why: `${ways[s]} without coin ${c}, and ${add} with it.`, right: true },
                  ...others(right, [[add, `The ways without coin ${c} still count.`], [ways[s] + 1, `There can be more or fewer than one new way. Look at place ${s - c}.`], [right + 1, 'Add the two numbers, nothing else.'], [right + 2, 'Add the two numbers, nothing else.']])
                ] },
                vars: { c, s }, pseudoLine: 4, cppLine: 7, active: [k]
              }, [s], [s - c]);
            }
            ways[s] += add;
          }
          const better = ways.map((_, s) => s).filter((s) => ways[s] !== before[s]);
          push({ say: better.length ? `Coin ${c} adds ways at ${better.join(', ')}.` : c > amount ? `Coin ${c} is larger than ${amount}. It adds nothing.` : `Coin ${c} adds nothing.`, vars: { c }, pseudoLine: c > amount ? 4 : [4, 5], cppLine: c > amount ? 7 : [7, 8], active: [k] }, better);
        });
        push({ say: `There ${ways[amount] === 1 ? 'is 1 way' : `are ${ways[amount]} ways`} to pay ${amount}.`, vars: { amount }, pseudoLine: 6, cppLine: 11, result: ways[amount] % 1000000007 }, [amount]);
        return steps;
      }
    }
  ],
  slips: [
    'Putting the loop over the amounts outside. Then $1 + 2$ and $2 + 1$ are counted as two ways.',
    'Walking the inner loop down, so that each coin is used at most once.',
    'Starting with `ways[0] = 0`.'
  ],
  quiz: [
    {
      q: 'You swap the two loops: amounts outside, coins inside. What is counted now?',
      choices: [
        { text: 'All orders, so $1 + 2$ and $2 + 1$ are different', why: 'For each amount, any coin can be the last one. That is "Climbing stairs" with these step sizes.', right: true },
        { text: 'The same as before', why: 'Only the numbers for very simple cases agree.' },
        { text: 'Ways in which each coin is used once', why: 'Coins can still be used again.' }
      ]
    },
    {
      q: 'The coins are $3$ and $5$. In how many ways can you pay $15$?',
      choices: [
        { text: '$2$', why: 'Five threes or three fives.', right: true },
        { text: '$1$', why: 'There are two: only threes, or only fives.' },
        { text: '$3$', why: 'A mixture does not work: 15 - 5 = 10 and 15 - 10 = 5 are no sums of threes.' }
      ]
    },
    {
      q: 'Does the order in which the coins stand in the list change the answer?',
      choices: [
        { text: 'It does not', why: 'Any fixed order counts each way exactly once.', right: true },
        { text: 'It does, they must be sorted', why: 'The table in between looks different, but the end is the same.' },
        { text: 'It does, the largest must come first', why: 'Any coin can come first.' }
      ]
    }
  ],
  cost: {
    time: '$O(k \\cdot a)$',
    timeExplain: 'For each of the $k$ coins, the amounts up to $a$ are visited once.',
    space: '$O(a)$',
    spaceExplain: 'One entry for each amount.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/coin-change-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/coin-change-ii-combinations'
  }
};
