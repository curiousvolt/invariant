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
  slug: 'minimum-cost-to-cut-the-stick',
  topic: 'dp',
  title: 'Minimum cost to cut the stick',
  summary: 'A stick has the length $n$, with marks from $0$ to $n$. It must be cut at every place in the list `cuts`, in an order of your choice. One cut costs as much as the piece you cut is long at that moment. Find the smallest total cost.',
  defaultInput: { n: 9, cuts: [5, 6, 1, 4] },
  extraInputs: [{ n: 5, cuts: [2] }, { n: 7, cuts: [1, 3, 6] }, { n: 6, cuts: [5, 1] }],
  makeInput() {
    const n = 8 + Math.floor(Math.random() * 5);
    const cuts = [];
    while (cuts.length < 3) {
      const c = 1 + Math.floor(Math.random() * (n - 1));
      if (!cuts.includes(c)) cuts.push(c);
    }
    return { n, cuts };
  },
  expected({ n, cuts }) {
    if (cuts.some((c) => c < 1 || c >= n)) throw new Error('a cut must lie inside the stick');
    // try every cut as the first one
    const go = (from, to) => {
      const inside = cuts.filter((c) => c > from && c < to);
      return inside.length ? to - from + Math.min(...inside.map((c) => go(from, c) + go(c, to))) : 0;
    };
    return go(0, n);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  if (cutStick(7, {1, 3, 4, 5}) != 16 || cutStick(7, {1, 3, 6}) != 14 || cutStick(6, {1, 2, 5}) != 12 || cutStick(2, {1}) != 2) return 1;',
    '  for (int t = 0; t < 250; ++t) {',
    '    int n = 8 + rand() % 40, c = 1 + rand() % 6;',
    '    vector<int> all;',
    '    for (int i = 1; i < n; ++i) all.push_back(i);',
    '    for (int i = (int)all.size() - 1; i > 0; --i) swap(all[i], all[rand() % (i + 1)]);',
    '    vector<int> cuts(all.begin(), all.begin() + c), order = cuts;',
    '    sort(order.begin(), order.end());',
    '    int best = 1000000;',
    '    do {',
    '      vector<int> ends = {0, n};',
    '      int paid = 0;',
    '      for (int x : order) {',
    '        auto it = lower_bound(ends.begin(), ends.end(), x);',
    '        paid += *it - *(it - 1);',
    '        ends.insert(it, x);',
    '      }',
    '      best = min(best, paid);',
    '    } while (next_permutation(order.begin(), order.end()));',
    '    if (cutStick(n, cuts) != best) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You pay for the whole piece each time, so an early cut near the end is wasteful. But always cutting in the middle is not best either.',
    uses: [
      { title: 'Cutting wood, cloth or text', detail: 'If handling a long piece takes longer, the order of the cuts decides the total time.' },
      { title: 'The same pattern again', detail: 'It is "Matrix chain multiplication" with another price for each step.' }
    ]
  },
  story: {
    title: 'Ask for the first cut',
    text: 'Look at a piece from one mark to another. Whichever cut you make first, you pay the length of the piece. After that two shorter pieces are left, and they have nothing to do with each other. So try each cut as the first one, add the best costs of both parts, and keep the cheapest. The cuts must be sorted, so that the ones inside a piece stand next to each other.'
  },
  guessFirst: {
    question: 'A stick of length $10$ is to be cut at $1$ and $5$. Which cut should come first?',
    choices: ['The one at $5$', 'The one at $1$', 'Both ways cost the same'],
    correctIndex: 0,
    explanation: 'First $5$: $10 + 5 = 15$. First $1$: $10 + 9 = 19$, since the remaining piece is still $9$ long.'
  },
  onlyOneNote: 'A recursion with a memory does the same: solve(l, r) tries each cut as the first one and writes the result down. The table only turns the order around and begins with the short pieces.',
  approaches: [
    {
      id: 'table',
      name: 'A table for all pieces, short ones first',
      wasteful: null,
      idea: 'Put $0$ and $n$ together with the cuts and sort them. These are all possible ends of pieces. `cost[l][r]` is the smallest cost to make all cuts between end $l$ and end $r$. Go from short pieces to long ones.',
      hasCallStack: false,
      pseudo: [
        'procedure cutStick(n, cuts):',
        '  ends = list(cuts)',
        '  append 0 to ends',
        '  append n to ends',
        '  sort ends',
        '  size = length of ends',
        '  cost = array of size size filled with array of size size filled with 0',
        '  for len from 2 to size - 1:',
        '    for l from 0 to size - len - 1:',
        '      r = l + len',
        '      best = 1000000000',
        '      for m from l + 1 to r - 1:',
        '        best = min(best, cost[l][m] + cost[m][r])',
        '      cost[l][r] = best + ends[r] - ends[l]',
        '  return cost[0][size - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int cutStick(int n, vector<int> cuts) {',
        '    vector<int> ends = cuts;',
        '    ends.push_back(0);',
        '    ends.push_back(n);',
        '    sort(ends.begin(), ends.end());',
        '    int size = static_cast<int>(ends.size());',
        '    vector<vector<int>> cost(size, vector<int>(size, 0));',
        '    for (int len = 2; len < size; ++len) {',
        '        for (int l = 0; l < size - len; ++l) {',
        '            int r = l + len;',
        '            int best = 1000000000;',
        '            for (int m = l + 1; m < r; ++m) {',
        '                best = min(best, cost[l][m] + cost[m][r]);',
        '            }',
        '            cost[l][r] = best + ends[r] - ends[l];',
        '        }',
        '    }',
        '    return cost[0][size - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You make the first cut in a piece. What is left?',
          answer: 'Two shorter pieces, each with its own cuts.',
          choices: [
            { text: 'Two shorter pieces that do not affect each other', why: 'So each one is a smaller task of the same kind.', right: true },
            { text: 'One piece that is shorter by $1$', why: 'A cut makes two pieces.' },
            { text: 'The same piece with one cut less', why: 'The later cuts are cheaper, since the pieces are shorter.' }
          ],
          code: ['for each piece try every cut as the first one, and keep the cheapest'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'In which order do you go through the pieces?',
          answer: 'From those with few cuts inside to those with many.',
          choices: [
            { text: 'From short pieces to long ones', why: 'The two parts of a piece must be ready before it.', right: true },
            { text: 'From left to right', why: 'Then the right part of a piece would not be ready.' },
            { text: 'From long pieces to short ones', why: 'The long ones need the short ones.' }
          ],
          code: ['for len from 2 to size - 1:', '  for each piece from end l to end r = l + len:', '    compute its cost'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does the piece from end $l$ to end $r$ cost, if the first cut is at end $m$?',
          answer: 'Its own length, and the costs of both parts.',
          choices: [
            { text: 'Its length, and the costs of both parts', why: '`ends[r] - ends[l]` is paid once, whichever cut comes first.', right: true },
            { text: 'Only the costs of both parts', why: 'The first cut is not free.' },
            { text: 'The length of the longer part', why: 'You pay for the piece before the cut.' }
          ],
          code: ['for len from 2 to size - 1:', '  for each piece from end l to end r = l + len:', '    for m from l + 1 to r - 1:', '      try cost[l][m] + cost[m][r]', '    cost[l][r] = the best one + the length of the piece'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What stands in the list `ends`?',
          answer: 'All cuts, and also $0$ and $n$, in sorted order.',
          choices: [
            { text: 'All cuts, $0$ and $n$, sorted', why: 'Every piece that can ever arise goes from one of them to another.', right: true },
            { text: 'Only the cuts', why: 'Then the pieces at both ends of the stick would be missing.' },
            { text: 'All places from $0$ to $n$', why: 'A stick can be very long. Only the cuts matter.' }
          ],
          code: ['ends = the cuts, 0 and n, sorted', 'cost = a table filled with 0', 'for len from 2 to size - 1:', '  for each piece from end l to end r = l + len:', '    best = 1000000000', '    for m from l + 1 to r - 1:', '      best = min(best, cost[l][m] + cost[m][r])', '    cost[l][r] = best + ends[r] - ends[l]'],
          added: [0, 1, 4, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does `len` start at $2$?',
          answer: 'Between two ends next to each other there is no cut, so the cost stays $0$.',
          choices: [
            { text: 'Ends next to each other have no cut between them', why: 'Those cells keep their $0$.', right: true },
            { text: 'Because a stick has two ends', why: '`len` counts the steps in the list `ends`.' },
            { text: 'Because there are at least two cuts', why: 'There may be just one.' }
          ],
          code: ['ends = the cuts, 0 and n, sorted', 'cost = a table filled with 0', 'for len from 2 to size - 1:', '  for l from 0 to size - len - 1:', '    r = l + len', '    best = 1000000000', '    for m from l + 1 to r - 1:', '      best = min(best, cost[l][m] + cost[m][r])', '    cost[l][r] = best + ends[r] - ends[l]'],
          added: [2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the difference between $r - l$ and `ends[r] - ends[l]`?',
          answer: '$r - l$ counts the steps in the list, `ends[r] - ends[l]` is the real length.',
          choices: [
            { text: 'The first counts steps in the list, the second is the length', why: 'Only the length is paid.', right: true },
            { text: 'There is no difference', why: 'That is so only if every mark is cut.' },
            { text: 'The second one can be negative', why: 'The list is sorted, so it is always positive.' }
          ],
          code: ['procedure cutStick(n, cuts):', '  ends = list(cuts)', '  append 0 to ends', '  append n to ends', '  sort ends', '  size = length of ends', '  cost = array of size size filled with array of size size filled with 0', '  for len from 2 to size - 1:', '    for l from 0 to size - len - 1:', '      r = l + len', '      best = 1000000000', '      for m from l + 1 to r - 1:', '        best = min(best, cost[l][m] + cost[m][r])', '      cost[l][r] = best + ends[r] - ends[l]', '  return cost[0][size - 1]'],
          added: [1, 2, 3, 4, 5, 14]
        }
      ],
      generateSteps({ n, cuts }) {
        const ends = [0, ...cuts, n].sort((a, b) => a - b);
        const size = ends.length;
        const cost = Array.from({ length: size }, () => Array(size).fill(0));
        const shown = blank(size);
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = [], marks = {}) => steps.push({ items: ends.map((val, id) => ({ id, val })), grid: asTiles(pieces([...ends], shown.map((row) => [...row]), hot, from)), ...marks, ...o });
        push({ say: `The ends of all possible pieces, sorted: ${ends.join(', ')}. Without a cut inside, a piece costs 0.`, vars: { n, size }, pseudoLine: [1, 2, 3, 4, 5, 6], cppLine: [5, 6, 7, 8, 9, 10] });
        for (let len = 2; len < size; len++) for (let l = 0; l < size - len; l++) {
          const r = l + len;
          const long = ends[r] - ends[l];
          const list = Array.from({ length: len - 1 }, (_, i) => l + 1 + i).map((m) => ({ m, parts: cost[l][m] + cost[m][r] }));
          const best = Math.min(...list.map((x) => x.parts));
          const { m } = list.find((x) => x.parts === best);
          const from = list.flatMap((x) => [[l, x.m], [x.m, r]]);
          if (asks < 3 && len > 2) {
            asks++;
            const value = best + long;
            push({
              say: `The piece from ${ends[l]} to ${ends[r]} is ${long} long.`,
              ask: { q: `The two parts cost ${list.map((x) => `${x.parts} in all if the first cut is at ${ends[x.m]}`).join(', ')}. The piece is ${long} long. What does it cost at best?`, choices: [
                { text: `${value}`, why: `The smallest one is ${best}, and ${best} + ${long} = ${value}.`, right: true },
                ...others(value, [[best, 'The first cut costs the length of the piece.'], [Math.max(...list.map((x) => x.parts)) + long, 'Another first cut is cheaper.'], [long, 'The two parts still have to be cut.'], [value + long, 'The length is paid only once.']])
              ] },
              vars: { len, l, r }, pseudoLine: [7, 8, 9, 10], cppLine: [11, 12, 13, 14]
            }, [[l, r]], from, { range: [l, r] });
          }
          cost[l][r] = best + long;
          shown[l][r] = best + long;
          push({ say: len === 2 ? `From ${ends[l]} to ${ends[r]} there is one cut, at ${ends[m]}. It costs the length ${long}.` : `From ${ends[l]} to ${ends[r]}: cut at ${ends[m]} first. ${best} + ${long} = ${best + long}.`, vars: { len, l, r, best }, pseudoLine: [11, 12, 13], cppLine: [15, 16, 18] }, [[l, r]], from, { range: [l, r], active: [m] });
        }
        push({ say: size === 2 ? 'There is nothing to cut: 0.' : `The whole stick costs ${cost[0][size - 1]}.`, vars: { n, size }, pseudoLine: 14, cppLine: 21, result: cost[0][size - 1] }, [[0, size - 1]]);
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting to sort the cuts.',
    'Leaving out $0$ and $n$ as ends.',
    'Paying $r - l$ instead of `ends[r] - ends[l]`.'
  ],
  quiz: [
    {
      q: 'A stick of length $8$ is cut at $4$ only. What does it cost?',
      choices: [
        { text: '$8$', why: 'You pay for the whole piece before the cut.', right: true },
        { text: '$4$', why: 'The place of the cut is not its price.' },
        { text: '$0$', why: 'Every cut costs something.' }
      ]
    },
    {
      q: 'The stick is $1\\,000\\,000$ long, and there are $5$ cuts. How large is the table?',
      choices: [
        { text: '$7 \\times 7$', why: 'Five cuts and the two ends of the stick.', right: true },
        { text: '$1\\,000\\,001 \\times 1\\,000\\,001$', why: 'Only places where a piece can end are needed.' },
        { text: '$5 \\times 5$', why: 'The two ends of the stick are missing.' }
      ]
    },
    {
      q: 'What changes compared with "Matrix chain multiplication"?',
      choices: [
        { text: 'Only the price of a step', why: 'There it was a product of three sizes, here it is the length of the piece.', right: true },
        { text: 'The order of the loops', why: 'It is the same: short pieces first.' },
        { text: 'The number of pieces a cut makes', why: 'In both tasks two parts are left.' }
      ]
    }
  ],
  cost: {
    time: '$O(c^3)$',
    timeExplain: 'With $c$ cuts there are about $c^2 / 2$ pieces, and each tries up to $c$ first cuts. The length $n$ does not matter.',
    space: '$O(c^2)$',
    spaceExplain: 'The table of pieces.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-cost-to-cut-the-stick',
    blog: null
  }
};
