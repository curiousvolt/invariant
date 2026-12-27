// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// The table of all pieces: the row is the left end, the column is the right end.
const pieces = (ends, shown, hot = [], from = []) => ({
  rows: [[' ', ...ends], ...shown.map((row, l) => [ends[l], ...row])],
  active: hot.map(([l, r]) => [l + 1, r + 1]),
  done: from.map(([l, r]) => [l + 1, r + 1])
});
const blank = (n) => Array.from({ length: n }, (_, l) => Array.from({ length: n }, (__, r) => (r <= l ? ' ' : r === l + 1 ? 0 : '·')));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'burst-balloons',
  topic: 'dp',
  title: 'Burst balloons',
  summary: 'Balloons stand in a row, each with a number on it. If you burst one, you get its number times the numbers of its two neighbours at that moment. Then the neighbours move together. Where there is no neighbour, use $1$. Burst all balloons in the best order. How many coins can you get?',
  defaultInput: { nums: [2, 4, 1, 5] },
  extraInputs: [{ nums: [7] }, { nums: [1, 5] }, { nums: [3, 1, 5, 8] }],
  makeInput() {
    return { nums: Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 8)) };
  },
  expected({ nums }) {
    // try every balloon as the next one to burst
    const go = (list) => Math.max(0, ...list.map((x, i) => (list[i - 1] ?? 1) * x * (list[i + 1] ?? 1) + go(list.filter((_, k) => k !== i))));
    return go(nums);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  if (mostCoins({3, 1, 5, 8}) != 167 || mostCoins({1, 2, 3, 4}) != 40 || mostCoins({1, 5}) != 10 || mostCoins({7}) != 7 || mostCoins({0, 0}) != 0) return 1;',
    '  function<int(vector<int>)> go = [&](vector<int> list) {',
    '    int best = 0;',
    '    for (int i = 0; i < (int)list.size(); ++i) {',
    '      vector<int> rest = list;',
    '      rest.erase(rest.begin() + i);',
    '      int left = i > 0 ? list[i - 1] : 1, right = i + 1 < (int)list.size() ? list[i + 1] : 1;',
    '      best = max(best, left * list[i] * right + go(rest));',
    '    }',
    '    return best;',
    '  };',
    '  for (int t = 0; t < 150; ++t) {',
    '    vector<int> a(1 + rand() % 6);',
    '    for (int& x : a) x = rand() % 12;',
    '    if (mostCoins(a) != go(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Asking which balloon goes first leads nowhere. Asking which one goes last solves the task in a few lines.',
    uses: [
      { title: 'Turning the question around', detail: 'When a first step mixes everything up, look at the last step. That idea helps far beyond this task.' },
      { title: 'Pieces of a row', detail: 'The table is the same as for a chain of matrices or a stick to be cut.' }
    ]
  },
  story: {
    title: 'The last one stands alone',
    text: 'If you burst a balloon first, its two sides move together, and from then on they affect each other. So the task does not fall into two parts. Now think of the balloon that is burst last within a piece. All others in the piece are gone by then, so its neighbours are exactly the two just outside the piece. And as long as it stands, it keeps its left side and its right side apart. So both sides are tasks of their own.'
  },
  guessFirst: {
    question: 'The row is $3, 4, 2$. The $4$ is burst last. How many coins does this last burst give?',
    choices: ['$24$', '$4$', '$12$'],
    correctIndex: 1,
    explanation: 'Its neighbours are gone by then, so it counts $1 \\cdot 4 \\cdot 1$.'
  },
  onlyOneNote: 'You could try every order, but $10$ balloons already have $3\\,628\\,800$ orders. A recursion with a memory over the same pieces works as well as the table.',
  approaches: [
    {
      id: 'table',
      name: 'A table for all pieces, by the last balloon',
      wasteful: null,
      idea: 'Put a $1$ at both ends of the row. `coins[l][r]` is the most you can get by bursting everything between $l$ and $r$, while $l$ and $r$ themselves stay. Try each balloon $m$ between them as the last one.',
      hasCallStack: false,
      pseudo: [
        'procedure mostCoins(nums):',
        '  row = [1]',
        '  for each x in nums:',
        '    append x to row',
        '  append 1 to row',
        '  size = length of row',
        '  coins = array of size size filled with array of size size filled with 0',
        '  for len from 2 to size - 1:',
        '    for l from 0 to size - len - 1:',
        '      r = l + len',
        '      for m from l + 1 to r - 1:',
        '        last = row[l] * row[m] * row[r]',
        '        coins[l][r] = max(coins[l][r], coins[l][m] + last + coins[m][r])',
        '  return coins[0][size - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int mostCoins(vector<int> nums) {',
        '    vector<int> row = {1};',
        '    for (int x : nums) {',
        '        row.push_back(x);',
        '    }',
        '    row.push_back(1);',
        '    int size = static_cast<int>(row.size());',
        '    vector<vector<int>> coins(size, vector<int>(size, 0));',
        '    for (int len = 2; len < size; ++len) {',
        '        for (int l = 0; l < size - len; ++l) {',
        '            int r = l + len;',
        '            for (int m = l + 1; m < r; ++m) {',
        '                int last = row[l] * row[m] * row[r];',
        '                coins[l][r] = max(coins[l][r], coins[l][m] + last + coins[m][r]);',
        '            }',
        '        }',
        '    }',
        '    return coins[0][size - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why do you ask for the last balloon and not for the first?',
          answer: 'Until the last one is burst, it keeps its two sides apart.',
          choices: [
            { text: 'It keeps its two sides apart', why: 'So each side can be solved alone.', right: true },
            { text: 'The last one gives the most coins', why: 'In the whole row it even counts only its own number.' },
            { text: 'It makes no difference', why: 'After a first burst both sides become neighbours and mix.' }
          ],
          code: ['for each piece try every balloon as the last one, and keep the best'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'In which order do you go through the pieces?',
          answer: 'Short ones first.',
          choices: [
            { text: 'Short ones first', why: 'A piece needs the two shorter pieces beside its last balloon.', right: true },
            { text: 'Those with large numbers first', why: 'The numbers do not decide what is needed.' },
            { text: 'Any order will do', why: 'The parts must be ready.' }
          ],
          code: ['for len from 2 to size - 1:', '  for each piece between l and r = l + len:', '    find its best result'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Balloon $m$ is the last one between $l$ and $r$. What does its burst give?',
          answer: '`row[l] * row[m] * row[r]`.',
          choices: [
            { text: '`row[l] * row[m] * row[r]`', why: 'All others between $l$ and $r$ are gone, so $l$ and $r$ are its neighbours.', right: true },
            { text: '`row[m - 1] * row[m] * row[m + 1]`', why: 'Those would be its neighbours if it were the first one.' },
            { text: '`row[m]`', why: 'That holds only if there is a $1$ on both sides.' }
          ],
          code: ['for len from 2 to size - 1:', '  for each piece between l and r = l + len:', '    for m from l + 1 to r - 1:', '      last = row[l] * row[m] * row[r]', '      try coins[l][m] + last + coins[m][r]'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What exactly does `coins[l][r]` count?',
          answer: 'The best result for all balloons between $l$ and $r$, without $l$ and $r$.',
          choices: [
            { text: 'The balloons between $l$ and $r$, without these two', why: 'Both are still needed as neighbours.', right: true },
            { text: 'The balloons from $l$ to $r$, with both', why: 'Then you would not know the neighbours outside.' },
            { text: 'Only the balloons $l$ and $r$', why: 'They are just the ones that stay.' }
          ],
          code: ['coins = a table filled with 0', 'for len from 2 to size - 1:', '  for each piece between l and r = l + len:', '    for m from l + 1 to r - 1:', '      last = row[l] * row[m] * row[r]', '      coins[l][r] = max(coins[l][r], coins[l][m] + last + coins[m][r])'],
          added: [0, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which values may $m$ take?',
          answer: 'From $l + 1$ to $r - 1$.',
          choices: [
            { text: 'From $l + 1$ to $r - 1$', why: 'Balloons $l$ and $r$ are not burst in this piece.', right: true },
            { text: 'From $l$ to $r$', why: 'Then a balloon would be its own neighbour.' },
            { text: 'Only the largest number', why: 'It is not always best to keep it until the end.' }
          ],
          code: ['coins = a table filled with 0', 'for len from 2 to size - 1:', '  for l from 0 to size - len - 1:', '    r = l + len', '    for m from l + 1 to r - 1:', '      last = row[l] * row[m] * row[r]', '      coins[l][r] = max(coins[l][r], coins[l][m] + last + coins[m][r])', 'return coins[0][size - 1]'],
          added: [2, 3, 4, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How do you treat the missing neighbours at both ends?',
          answer: 'Put a $1$ at each end of the row. These two are never burst.',
          choices: [
            { text: 'Put a $1$ at each end', why: 'Multiplying by $1$ changes nothing, and no extra check is needed.', right: true },
            { text: 'Put a $0$ at each end', why: 'Then every burst at an end would give nothing.' },
            { text: 'Never burst the balloons at the ends', why: 'All balloons are to be burst.' }
          ],
          code: ['procedure mostCoins(nums):', '  row = [1]', '  for each x in nums:', '    append x to row', '  append 1 to row', '  size = length of row', '  coins = array of size size filled with array of size size filled with 0', '  for len from 2 to size - 1:', '    for l from 0 to size - len - 1:', '      r = l + len', '      for m from l + 1 to r - 1:', '        last = row[l] * row[m] * row[r]', '        coins[l][r] = max(coins[l][r], coins[l][m] + last + coins[m][r])', '  return coins[0][size - 1]'],
          added: [1, 2, 3, 4, 5]
        }
      ],
      generateSteps({ nums }) {
        const row = [1, ...nums, 1];
        const size = row.length;
        const coins = Array.from({ length: size }, () => Array(size).fill(0));
        const shown = blank(size);
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = [], marks = {}) => steps.push({ items: row.map((val, id) => ({ id, val })), grid: asTiles(pieces(row.map((_, i) => i), shown.map((line) => [...line]), hot, from)), ...marks, ...o });
        push({ say: 'Put a 1 at both ends. Row l and column r of the table stand for the balloons between place l and place r.', vars: { size }, pseudoLine: [1, 2, 3, 4, 5, 6], cppLine: [5, 6, 7, 9, 10, 11] });
        for (let len = 2; len < size; len++) for (let l = 0; l < size - len; l++) {
          const r = l + len;
          const list = Array.from({ length: len - 1 }, (_, i) => l + 1 + i).map((m) => ({ m, total: coins[l][m] + row[l] * row[m] * row[r] + coins[m][r] }));
          const best = Math.max(...list.map((x) => x.total));
          const { m } = list.find((x) => x.total === best);
          const from = list.flatMap((x) => [[l, x.m], [x.m, r]]);
          if (asks < 3 && len > 2) {
            asks++;
            const first = list[asks % list.length];
            const near = row[first.m - 1] * row[first.m] * row[first.m + 1];
            push({
              say: `Between place ${l} and place ${r} stand ${row.slice(l + 1, r).join(', ')}. Each of them can be the last one.`,
              ask: { q: `The ${row[first.m]} at place ${first.m} is burst last. The left part gives ${coins[l][first.m]}, the right part ${coins[first.m][r]}. Outside stand ${row[l]} and ${row[r]}. What is the total?`, choices: [
                { text: `${first.total}`, why: `${coins[l][first.m]} + ${row[l]} · ${row[first.m]} · ${row[r]} + ${coins[first.m][r]}.`, right: true },
                ...others(first.total, [[coins[l][first.m] + coins[first.m][r] + near, 'Its old neighbours are gone by then.'], [row[l] * row[first.m] * row[r], 'The coins of both parts belong to it.'], [first.total + row[first.m], 'Nothing more is added.'], [first.total + row[first.m] + 1, 'Nothing more is added.']])
              ] },
              vars: { len, l, r }, pseudoLine: [7, 8, 9], cppLine: [12, 13, 14]
            }, [[l, r]], from, { range: [l, r], active: [first.m] });
          }
          coins[l][r] = best;
          shown[l][r] = best;
          push({ say: len === 2 ? `Between ${l} and ${r} stands only the ${row[m]}: ${row[l]} · ${row[m]} · ${row[r]} = ${best}.` : `Between ${l} and ${r}: ${list.map((x) => `${row[x.m]} last gives ${x.total}`).join(', ')}. Keep ${best}.`, vars: { len, l, r, m }, pseudoLine: [10, 11, 12], cppLine: [15, 16, 17] }, [[l, r]], from, { range: [l, r], active: [m] });
        }
        push({ say: nums.length ? `The whole row gives ${coins[0][size - 1]} coins.` : 'There is no balloon: 0 coins.', vars: { size }, pseudoLine: 13, cppLine: 21, result: coins[0][size - 1] }, [[0, size - 1]]);
        return steps;
      }
    }
  ],
  slips: [
    'Asking for the first balloon. Then the two sides are not independent.',
    'Using the neighbours $m - 1$ and $m + 1$ instead of $l$ and $r$.',
    'Forgetting the $1$ at both ends.'
  ],
  quiz: [
    {
      q: 'The row is $[1, 5]$. What is the best result?',
      choices: [
        { text: '$10$', why: 'Burst the $1$ first: $1 \\cdot 1 \\cdot 5 = 5$. Then the $5$ gives $5$ more.', right: true },
        { text: '$6$', why: 'That happens if the $5$ goes first: $5$, and then $1$.' },
        { text: '$5$', why: 'The second balloon gives coins too.' }
      ]
    },
    {
      q: 'Why is the cell `coins[l][l + 1]` always $0$?',
      choices: [
        { text: 'There is no balloon between $l$ and $l + 1$', why: 'So there is nothing to burst.', right: true },
        { text: 'Their product is $0$', why: 'The product is not computed there at all.' },
        { text: 'It is not used', why: 'It is used for the sides of a last balloon next to an end.' }
      ]
    },
    {
      q: 'How does the time grow if there are twice as many balloons?',
      choices: [
        { text: 'About $8$ times', why: 'The time grows with $n^3$.', right: true },
        { text: 'About $4$ times', why: 'That is how the table grows, but each cell takes longer too.' },
        { text: 'About $2$ times', why: 'There are three loops inside each other.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: 'There are about $n^2 / 2$ pieces, and each tries up to $n$ last balloons.',
    space: '$O(n^2)$',
    spaceExplain: 'The table of pieces.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/burst-balloons',
    blog: null
  }
};
