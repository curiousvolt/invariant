// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'rod-cutting-problem',
  topic: 'dp',
  title: 'Rod cutting problem',
  summary: 'A rod has the length $n$. A price list says what a piece of length $1$, $2$, up to $n$ sells for. Cut the rod so that all pieces together bring as much money as possible. (You may also sell it in one piece.)',
  defaultInput: { price: [2, 5, 7, 8, 10] },
  extraInputs: [{ price: [4] }, { price: [1, 5, 8, 9, 10, 17, 17, 20] }, { price: [3, 1, 1] }],
  makeInput() {
    let p = 0;
    return { price: Array.from({ length: 6 }, () => (p += Math.floor(Math.random() * 5))) };
  },
  expected({ price }) {
    const go = (left, most) => {
      let best = 0;
      for (let p = Math.min(left, most); p >= 1; p--) best = Math.max(best, price[p - 1] + go(left - p, p));
      return best;
    };
    return go(price.length, price.length);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  if (bestPrice({1, 5, 8, 9, 10, 17, 17, 20}) != 22) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 12, want = 0;',
    '    vector<int> p(n);',
    '    for (int& x : p) x = rand() % 40;',
    '    for (int m = 0; m < (1 << (n - 1)); ++m) {',
    '      int s = 0, len = 1;',
    '      for (int i = 0; i < n - 1; ++i) {',
    '        if ((m >> i) & 1) { s += p[len - 1]; len = 1; }',
    '        else ++len;',
    '      }',
    '      want = max(want, s + p[len - 1]);',
    '    }',
    '    if (bestPrice(p) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sell the rod whole or in pieces? With $n - 1$ places to cut there are $2^{n - 1}$ ways. You need only a short table.',
    uses: [
      { title: 'Cutting paper, glass or steel', detail: 'Factories cut long rolls into pieces of different prices every day.' },
      { title: 'Selling time', detail: 'One long appointment or several short ones: which mix earns the most?' }
    ]
  },
  story: {
    title: 'Decide about the first piece only',
    text: 'Whatever you do, there is a first piece, of length $1$, $2$, and so on. Sell it, and a shorter rod is left. If you already know the best price for every shorter rod, you only try all first pieces. So find the best prices for length $1$, then $2$, then $3$, until you reach the whole rod.'
  },
  guessFirst: {
    question: 'A piece of length $2$ sells for $5$, and the best price for a rod of length $3$ is $7$. What can you get for a rod of length $5$ this way?',
    choices: ['$7$', '$12$', '$35$'],
    correctIndex: 1,
    explanation: 'Sell the first piece for $5$ and the rest in the best way for $7$.'
  },
  onlyOneNote: 'This is the bag of Unbounded Knapsack: the pieces are the things, their length is the weight. So one way is shown.',
  approaches: [
    {
      id: 'first-piece',
      name: 'Try every first piece',
      wasteful: null,
      idea: 'For each length from $1$ to $n$, try every first piece: its price plus the best price of the rest. Keep the best.',
      hasCallStack: false,
      pseudo: [
        'procedure bestPrice(price):',
        '  n = length of price',
        '  best = array of size n + 1 filled with 0',
        '  for len from 1 to n:',
        '    for cut from 1 to len:',
        '      money = price[cut - 1] + best[len - cut]',
        '      if money > best[len]:',
        '        best[len] = money',
        '  return best[n]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int bestPrice(const vector<int>& price) {',
        '    int n = price.size();',
        '    vector<int> best(n + 1, 0);',
        '    for (int len = 1; len <= n; len++) {',
        '        for (int cut = 1; cut <= len; cut++) {',
        '            int money = price[cut - 1] + best[len - cut];',
        '            if (money > best[len]) {',
        '                best[len] = money;',
        '            }',
        '        }',
        '    }',
        '    return best[n];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You cut off a first piece. What is left to decide?',
          answer: 'How to sell the rest in the best way.',
          choices: [
            { text: 'The same question for a shorter rod', why: 'Its best price can be known already.', right: true },
            { text: 'Nothing, the rest is sold whole', why: 'The rest may be cut as well.' },
            { text: 'Which piece comes last', why: 'That is part of selling the rest.' }
          ],
          code: ['money = price of the first piece + best price of the rest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'For which rods do you find the best price?',
          answer: 'For all lengths from $1$ to $n$, short ones first.',
          choices: [
            { text: 'Length $1$, then $2$, up to $n$', why: 'The rest is always shorter than the rod.', right: true },
            { text: 'Only for length $n$', why: 'You need the shorter ones for it.' },
            { text: 'For the lengths with the highest prices', why: 'Any length can be left as a rest.' }
          ],
          code: ['for each length from 1 to n:', '  find its best price from the shorter ones'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you try for one length?',
          answer: 'Every possible first piece, from $1$ up to the whole length.',
          choices: [
            { text: '`price[cut - 1] + best[len - cut]` for each `cut`', why: 'With `cut = len` the rod is sold whole.', right: true },
            { text: '`best[cut] + best[len - cut]` only', why: 'Then a piece would never be sold for its own price.' },
            { text: 'Only cutting in the middle', why: 'The best cut can be anywhere.' }
          ],
          code: ['for each length len from 1 to n:', '  for each first piece cut from 1 to len:', '    best[len] = max(best[len], price of cut + best[len - cut])'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The best price for each length.',
          choices: [
            { text: '`best[len]`, with `best[0] = 0`', why: 'Nothing left brings nothing.', right: true },
            { text: 'The cuts that were made', why: 'Only the money is asked.' },
            { text: 'The best price per length unit', why: 'It can mislead when the rest does not fit.' }
          ],
          code: ['procedure bestPrice(price):', '  n = length of price', '  best = array of size n + 1 filled with 0', 'for each length: try every first piece and keep the best sum'],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a first piece win?',
          answer: 'If it brings more than the best one so far.',
          choices: [
            { text: 'When `money > best[len]`', why: 'Equal sums change nothing.', right: true },
            { text: 'When its own price is the highest', why: 'The rest counts too.' },
            { text: 'When the rest is empty', why: 'Selling whole is only one choice.' }
          ],
          code: ['procedure bestPrice(price):', '  n = length of price', '  best = array of size n + 1 filled with 0', '  for len from 1 to n:', '    for cut from 1 to len:', '      money = price[cut - 1] + best[len - cut]', '      if money > best[len]:', '        best[len] = money', '  return best[n]'],
          added: [3, 4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is the index `cut - 1`?',
          answer: 'The list starts at $0$, but the shortest piece has length $1$.',
          choices: [
            { text: '`price[0]` belongs to length $1$', why: 'So length `cut` stands at place `cut - 1`.', right: true },
            { text: 'One unit is lost with each cut', why: 'Cutting costs nothing here.' },
            { text: 'To leave out the whole rod', why: 'Selling it whole is allowed.' }
          ],
          code: ['procedure bestPrice(price):', '  n = length of price', '  best = array of size n + 1 filled with 0', '  for len from 1 to n:', '    for cut from 1 to len:', '      money = price[cut - 1] + best[len - cut]', '      if money > best[len]:', '        best[len] = money', '  return best[n]'],
          added: [5]
        }
      ],
      generateSteps({ price }) {
        const n = price.length;
        const best = [0, ...Array(n).fill('·')];
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = [], p = []) => steps.push({ items: [], grid: cells([['length', ...best.map((_, i) => i)], ['price', '', ...price], ['best', ...best]], hot.map((i) => [2, i + 1]), [...from.map((i) => [2, i + 1]), ...p.map((i) => [1, i + 1])]), ...o });
        push({ say: 'A rod of length 0 brings nothing.', pseudoLine: [1, 2], cppLine: [4, 5] }, [0]);
        for (let len = 1; len <= n; len++) {
          const list = Array.from({ length: len }, (_, i) => [i + 1, price[i] + best[len - i - 1]]);
          const top = Math.max(...list.map((x) => x[1]));
          const o = { say: `Length ${len}: try every first piece.`, pseudoLine: [4, 5], cppLine: [7, 8] };
          if (asks < 4 && len > 1 && (len <= 4 || len === n)) {
            asks++;
            o.ask = ask(`Price of the first piece plus best of the rest: ${list.map(([c]) => `${price[c - 1]} + ${best[len - c]}`).join(', ')}. What is the best price for length ${len}?`, [top, 'That is the largest sum.', true], ...list.map((x) => [x[1], 'Another first piece brings more.']), [top + 1, 'Compare the sums.'], [top + 2, 'Compare the sums.']);
          }
          push(o, [len], best.map((_, i) => i).filter((i) => i < len), best.map((_, i) => i).filter((i) => i && i <= len));
          best[len] = top;
          const cut = list.find((x) => x[1] === top)[0];
          push({ say: cut === len ? `Selling it whole for ${top} is best.` : `First piece ${cut} for ${price[cut - 1]}, the rest for ${best[len - cut]}: ${top}.`, pseudoLine: [6, 7], cppLine: [9, 10] }, [len], [len - cut], [cut]);
        }
        push({ say: `The whole rod brings ${best[n]}.`, pseudoLine: 8, cppLine: 14, result: best[n] }, [n]);
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting that the rod can be sold without any cut.',
    'Using `price[cut]` instead of `price[cut - 1]`.',
    'Cutting off the piece with the best price per length again and again. The rest may then fit badly.'
  ],
  quiz: [
    {
      q: 'The prices are $[2, 5, 7]$. What is the best for length $3$?',
      choices: [
        { text: '$7$', why: 'Whole: $7$. As $1 + 2$: $2 + 5 = 7$. As three pieces: $6$.', right: true },
        { text: '$6$', why: 'Three pieces of length $1$ are not the best way.' },
        { text: '$9$', why: 'A piece of length $2$ and one of length $1$ bring $7$.' }
      ]
    },
    {
      q: 'How does this fit the bag with unlimited things?',
      choices: [
        { text: 'Pieces are the things, their length is the weight, and $n$ is the room', why: 'Even the code is nearly the same.', right: true },
        { text: 'The prices are the weights', why: 'Prices are the values.' },
        { text: 'It does not fit, since a rod is no bag', why: 'Only the numbers matter.' }
      ]
    },
    {
      q: 'Each cut now costs $1$. What do you change?',
      choices: [
        { text: 'Subtract $1$ whenever `cut` is smaller than `len`', why: 'Selling the rod whole needs no cut.', right: true },
        { text: 'Subtract $1$ from every price', why: 'The last piece needs no cut of its own.' },
        { text: 'Nothing', why: 'More cuts would now make less money.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'For each length up to $n$, all first pieces are tried.',
    space: '$O(n)$',
    spaceExplain: 'One best price for each length.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rod-cutting-problem',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/rod-cutting-problem'
  }
};
