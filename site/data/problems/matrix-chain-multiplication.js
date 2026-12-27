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
  slug: 'matrix-chain-multiplication',
  topic: 'dp',
  title: 'Matrix chain multiplication',
  summary: 'Several matrices are to be multiplied. The list `nums` holds their sizes: matrix number $i$ has `nums[i-1]` rows and `nums[i]` columns. You may choose where to put the brackets, but not change the order of the matrices. Multiplying an $a \\times b$ matrix with a $b \\times c$ matrix costs $a \\cdot b \\cdot c$. Find the smallest total cost.',
  defaultInput: { nums: [5, 2, 6, 3, 4] },
  extraInputs: [{ nums: [3, 7] }, { nums: [4, 2, 3] }, { nums: [10, 15, 20, 25] }],
  makeInput() {
    return { nums: Array.from({ length: 5 }, () => 2 + Math.floor(Math.random() * 7)) };
  },
  expected({ nums }) {
    if (nums.length < 2) throw new Error('at least one matrix');
    // multiply any two neighbours first, then solve the shorter list
    const go = (list) => {
      if (list.length === 2) return 0;
      let best = Infinity;
      for (let i = 1; i < list.length - 1; i++) best = Math.min(best, list[i - 1] * list[i] * list[i + 1] + go(list.filter((_, k) => k !== i)));
      return best;
    };
    return go(nums);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  if (matrixCost({10, 15, 20, 25}) != 8000 || matrixCost({4, 2, 3}) != 24 || matrixCost({1, 2, 3, 4, 5}) != 38 || matrixCost({3, 7}) != 0) return 1;',
    '  function<int(vector<int>)> go = [&](vector<int> list) {',
    '    if (list.size() == 2) return 0;',
    '    int best = 2000000000;',
    '    for (int i = 1; i + 1 < (int)list.size(); ++i) {',
    '      vector<int> rest = list;',
    '      rest.erase(rest.begin() + i);',
    '      best = min(best, list[i - 1] * list[i] * list[i + 1] + go(rest));',
    '    }',
    '    return best;',
    '  };',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(2 + rand() % 6);',
    '    for (int& x : a) x = 1 + rand() % 30;',
    '    if (matrixCost(a) != go(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The result is the same with any brackets, but the work is not. Here you learn to solve a task for every piece of a list, from short pieces to long ones.',
    uses: [
      { title: 'Graphics and learning machines', detail: 'They multiply long chains of matrices all day. A good order saves most of the time.' },
      { title: 'Cutting and joining', detail: 'Cutting a stick or bursting balloons follows the same pattern: ask which step comes last, or first, inside a piece.' }
    ]
  },
  story: {
    title: 'Ask for the last multiplication',
    text: 'Do not ask where to begin. Ask which multiplication comes last. It joins a left part and a right part, and each part has already become a single matrix. So the chain is cut at one place, and both parts are smaller tasks of the same kind. Try each place for this cut and keep the cheapest one.'
  },
  guessFirst: {
    question: '$A$ is $2 \\times 30$, $B$ is $30 \\times 4$ and $C$ is $4 \\times 10$. Which order is cheaper?',
    choices: ['Both cost the same', '$A(BC)$', '$(AB)C$'],
    correctIndex: 2,
    explanation: '$(AB)C$ costs $2 \\cdot 30 \\cdot 4 + 2 \\cdot 4 \\cdot 10 = 320$. $A(BC)$ costs $30 \\cdot 4 \\cdot 10 + 2 \\cdot 30 \\cdot 10 = 1800$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'recursion',
      name: 'Try every last cut',
      wasteful: null,
      idea: '`cost(l, r)` is the smallest cost for the matrices between the places $l$ and $r$ of the list. With a single matrix it is $0$. Otherwise try each place $m$ between them for the last cut.',
      hasCallStack: true,
      pseudo: [
        'procedure cost(nums, l, r):',
        '  if r == l + 1:',
        '    return 0',
        '  best = 1000000000',
        '  for m from l + 1 to r - 1:',
        '    parts = cost(nums, l, m) + cost(nums, m, r)',
        '    best = min(best, parts + nums[l] * nums[m] * nums[r])',
        '  return best',
        'procedure matrixCost(nums):',
        '  return cost(nums, 0, length of nums - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int cost(vector<int>& nums, int l, int r) {',
        '    if (r == l + 1) {',
        '        return 0;',
        '    }',
        '    int best = 1000000000;',
        '    for (int m = l + 1; m < r; ++m) {',
        '        int parts = cost(nums, l, m) + cost(nums, m, r);',
        '        best = min(best, parts + nums[l] * nums[m] * nums[r]);',
        '    }',
        '    return best;',
        '}',
        '',
        'int matrixCost(vector<int> nums) {',
        '    return cost(nums, 0, static_cast<int>(nums.size()) - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does the last multiplication always join?',
          answer: 'The finished left part and the finished right part.',
          choices: [
            { text: 'The finished left part and the finished right part', why: 'Before the last step exactly two matrices are left.', right: true },
            { text: 'The first two matrices', why: 'That can be the first step, but it need not be the last.' },
            { text: 'The two smallest matrices', why: 'Only neighbours can be multiplied, and small ones need not be neighbours.' }
          ],
          code: ['try every place for the last multiplication, and keep the cheapest'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'The chain is cut at $m$. Which two smaller tasks are left?',
          answer: 'The piece from $l$ to $m$, and the piece from $m$ to $r$.',
          choices: [
            { text: 'From $l$ to $m$, and from $m$ to $r$', why: 'Both share the size at $m$.', right: true },
            { text: 'From $l$ to $m$, and from $m + 1$ to $r$', why: 'Then the matrix between $m$ and $m + 1$ would be lost.' },
            { text: 'Only the longer one', why: 'Both parts must be multiplied out.' }
          ],
          code: ['cost(l, r):', '  for each place m between l and r:', '    parts = cost(l, m) + cost(m, r)'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left part has become an `nums[l]` $\\times$ `nums[m]` matrix, the right one `nums[m]` $\\times$ `nums[r]`. What does joining them cost?',
          answer: '`nums[l] * nums[m] * nums[r]`.',
          choices: [
            { text: '`nums[l] * nums[m] * nums[r]`', why: 'Rows of the first, the shared size, columns of the second.', right: true },
            { text: '`nums[l] * nums[r]`', why: 'That is only the size of the result.' },
            { text: '`nums[l] + nums[m] + nums[r]`', why: 'The sizes are multiplied.' }
          ],
          code: ['cost(l, r):', '  for each place m between l and r:', '    parts = cost(l, m) + cost(m, r)', '    total = parts + nums[l] * nums[m] * nums[r]'],
          added: [3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep while you try the places?',
          answer: 'The smallest total so far.',
          choices: [
            { text: 'The smallest total so far', why: 'It starts with a huge number.', right: true },
            { text: 'The sum of all totals', why: 'Only one place is chosen in the end.' },
            { text: 'All matrices that were multiplied', why: 'Only the sizes and the cost matter.' }
          ],
          code: ['cost(l, r):', '  best = 1000000000', '  for each place m between l and r:', '    parts = cost(l, m) + cost(m, r)', '    best = min(best, parts + nums[l] * nums[m] * nums[r])', '  return best'],
          added: [1, 4, 5]
        },
        {
          label: '5. The decision (base case)',
          question: 'When is a piece so small that it costs nothing?',
          answer: 'When it is a single matrix: $r = l + 1$.',
          choices: [
            { text: '`r == l + 1`', why: 'Two sizes next to each other describe one matrix.', right: true },
            { text: '`r == l`', why: 'That is a single number and no matrix at all. The calls never get there.' },
            { text: '`nums[l] == nums[r]`', why: 'The sizes say nothing about the number of matrices.' }
          ],
          code: ['cost(l, r):', '  if r == l + 1:', '    return 0', '  best = 1000000000', '  for each place m between l and r:', '    parts = cost(l, m) + cost(m, r)', '    best = min(best, parts + nums[l] * nums[m] * nums[r])', '  return best'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has $5$ numbers. How many matrices are there, and what is the first call?',
          answer: '$4$ matrices, and `cost(nums, 0, 4)`.',
          choices: [
            { text: '$4$ matrices, `cost(nums, 0, 4)`', why: 'Each matrix uses two numbers next to each other.', right: true },
            { text: '$5$ matrices, `cost(nums, 0, 5)`', why: 'There is no place $5$ in the list.' },
            { text: '$4$ matrices, `cost(nums, 1, 4)`', why: 'Then the first matrix would be missing.' }
          ],
          code: ['procedure cost(nums, l, r):', '  if r == l + 1:', '    return 0', '  best = 1000000000', '  for m from l + 1 to r - 1:', '    parts = cost(nums, l, m) + cost(nums, m, r)', '    best = min(best, parts + nums[l] * nums[m] * nums[r])', '  return best', 'procedure matrixCost(nums):', '  return cost(nums, 0, length of nums - 1)'],
          added: [8, 9]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const open = [];
        let asks = 0;
        const push = (o, l, r, m) => steps.push({ items: nums.map((val, id) => ({ id, val })), range: [l, r], callStack: open.map(([a, b]) => `cost(${a}, ${b})`), ...(m === undefined ? {} : { active: [m] }), ...o });
        const end = nums.length - 1;
        const visit = (l, r) => {
          if (r === l + 1) return 0;
          open.push([l, r]);
          const inner = r - l === 2;
          push({ say: inner ? `The piece from ${l} to ${r} is two matrices: ${nums[l]} × ${nums[l + 1]} and ${nums[l + 1]} × ${nums[r]}.` : `The piece from ${l} to ${r} holds ${r - l} matrices. Try the places ${Array.from({ length: r - l - 1 }, (_, i) => l + 1 + i).join(', ')} for the last cut.`, vars: { l, r }, pseudoLine: [0, 1, 3], cppLine: [4, 5, 8] }, l, r);
          let best = Infinity;
          for (let m = l + 1; m < r; m++) {
            const a = visit(l, m);
            const b = visit(m, r);
            const join = nums[l] * nums[m] * nums[r];
            const total = a + b + join;
            if (asks < 2 && (inner || r - l === end)) {
              if (inner || a + b > 0) {
                asks++;
                push({
                  say: `The cut is at place ${m}. Both parts are known.`,
                  ask: { q: `The left part costs ${a}, the right part ${b}. The sizes are ${nums[l]}, ${nums[m]} and ${nums[r]}. What is the total for this cut?`, choices: [
                    { text: `${total}`, why: `${a} + ${b} + ${nums[l]} · ${nums[m]} · ${nums[r]}.`, right: true },
                    ...others(total, [[a + b ? join : join + nums[l], a + b ? 'The parts have to be paid too.' : 'Nothing is added to the product.'], [a + b + nums[l] * nums[r], 'The shared size in the middle is missing.'], [total + nums[m], 'Nothing more is added.'], [total + 1, 'Nothing more is added.']])
                  ] },
                  vars: { l, r, m }, pseudoLine: [4, 5], cppLine: [9, 10]
                }, l, r, m);
              }
            }
            const better = total < best;
            if (better) best = total;
            push({ say: `Cut at ${m}: ${a} + ${b} + ${join} = ${total}.${r - l > 2 ? (better ? ' The best so far.' : ` ${best} stays the best.`) : ''}`, vars: { l, r, m, best }, pseudoLine: [4, 5, 6], cppLine: [9, 10, 11] }, l, r, m);
          }
          if (!inner) push({ say: `The piece from ${l} to ${r} costs ${best}.`, vars: { l, r, best }, pseudoLine: 7, cppLine: 13 }, l, r);
          open.pop();
          return best;
        };
        if (end === 1) {
          push({ say: 'There is only one matrix.', vars: {}, pseudoLine: [8, 9], cppLine: [16, 17] }, 0, end);
          push({ say: 'Nothing has to be multiplied: 0.', vars: { l: 0, r: 1 }, pseudoLine: [1, 2], cppLine: [5, 6], result: 0 }, 0, end);
          return steps;
        }
        const total = visit(0, end);
        push({ say: `The whole chain costs ${total}.`, vars: {}, pseudoLine: 9, cppLine: 17, result: total }, 0, end);
        return steps;
      }
    },
    {
      id: 'table',
      name: 'A table for all pieces, short ones first',
      wasteful: 'The recursion computes the same piece again and again. With $n$ matrices there are only about $n^2 / 2$ different pieces, but $3^{n-1}$ calls.',
      idea: 'Compute each piece once and write it into a table. A piece needs only shorter pieces, so go by length: first all pieces of two matrices, then of three, up to the whole chain.',
      hasCallStack: false,
      pseudo: [
        'procedure matrixCost(nums):',
        '  n = length of nums',
        '  cost = array of size n filled with array of size n filled with 0',
        '  for len from 2 to n - 1:',
        '    for l from 0 to n - len - 1:',
        '      r = l + len',
        '      cost[l][r] = 1000000000',
        '      for m from l + 1 to r - 1:',
        '        parts = cost[l][m] + cost[m][r]',
        '        cost[l][r] = min(cost[l][r], parts + nums[l] * nums[m] * nums[r])',
        '  return cost[0][n - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int matrixCost(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<vector<int>> cost(n, vector<int>(n, 0));',
        '    for (int len = 2; len < n; ++len) {',
        '        for (int l = 0; l < n - len; ++l) {',
        '            int r = l + len;',
        '            cost[l][r] = 1000000000;',
        '            for (int m = l + 1; m < r; ++m) {',
        '                int parts = cost[l][m] + cost[m][r];',
        '                cost[l][r] = min(cost[l][r], parts + nums[l] * nums[m] * nums[r]);',
        '            }',
        '        }',
        '    }',
        '    return cost[0][n - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which pieces must be known before you can compute a piece?',
          answer: 'All shorter pieces inside it that begin or end where it does.',
          choices: [
            { text: 'Shorter pieces inside it', why: 'The last cut always leaves two shorter ones.', right: true },
            { text: 'All pieces to its left', why: 'Pieces outside of it play no part.' },
            { text: 'It needs no other piece', why: 'That is so only for single matrices.' }
          ],
          code: ['compute the cost of all pieces, short ones first'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'By what does the outer loop go?',
          answer: 'By the length of the pieces.',
          choices: [
            { text: 'By the length of the pieces', why: 'So all shorter pieces are ready when they are needed.', right: true },
            { text: 'By the left end, from $0$ on', why: 'Then the piece from $m$ to $r$ would not be ready, since it begins further right.' },
            { text: 'By the sizes of the matrices', why: 'The sizes have nothing to do with the order.' }
          ],
          code: ['for len from 2 to n - 1:', '  for each piece of this length:', '    compute its cost'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you do for one piece from $l$ to $r$?',
          answer: 'Try each place $m$ between them for the last cut, and keep the cheapest.',
          choices: [
            { text: 'Try each place $m$ between them', why: 'It is the same rule as in the recursion.', right: true },
            { text: 'Cut in the middle', why: 'The best cut can be anywhere.' },
            { text: 'Cut at the smallest size', why: 'This is often good, but not always the best.' }
          ],
          code: ['for len from 2 to n - 1:', '  for each piece from l to r = l + len:', '    for m from l + 1 to r - 1:', '      parts = cost[l][m] + cost[m][r]', '      try parts + nums[l] * nums[m] * nums[r]'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What stands in the table at first?',
          answer: '$0$ everywhere. For single matrices this is already right.',
          choices: [
            { text: '$0$ everywhere', why: 'A single matrix costs nothing.', right: true },
            { text: 'A huge number everywhere', why: 'Then single matrices would cost a huge amount.' },
            { text: 'The sizes of the matrices', why: 'They stay in `nums`.' }
          ],
          code: ['cost = a table filled with 0', 'for len from 2 to n - 1:', '  for each piece from l to r = l + len:', '    cost[l][r] = 1000000000', '    for m from l + 1 to r - 1:', '      parts = cost[l][m] + cost[m][r]', '      cost[l][r] = min(cost[l][r], parts + nums[l] * nums[m] * nums[r])'],
          added: [0, 3, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Where does the loop over $l$ end?',
          answer: 'At $n - len - 1$, so that $r = l + len$ is still a place in the list.',
          choices: [
            { text: 'At $n - len - 1$', why: 'Then $r$ is $n - 1$, the last place.', right: true },
            { text: 'At $n - 1$', why: 'Then $r$ would run over the end.' },
            { text: 'At $len$', why: 'It must reach further when the pieces are short.' }
          ],
          code: ['cost = a table filled with 0', 'for len from 2 to n - 1:', '  for l from 0 to n - len - 1:', '    r = l + len', '    cost[l][r] = 1000000000', '    for m from l + 1 to r - 1:', '      parts = cost[l][m] + cost[m][r]', '      cost[l][r] = min(cost[l][r], parts + nums[l] * nums[m] * nums[r])'],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'In which cell is the answer?',
          answer: 'In `cost[0][n - 1]`, the piece from the first place to the last.',
          choices: [
            { text: '`cost[0][n - 1]`', why: 'This is the whole chain. With one matrix it is still $0$.', right: true },
            { text: '`cost[n - 1][n - 1]`', why: 'A piece without any matrix is never filled.' },
            { text: 'The smallest value of the table', why: 'That is always $0$.' }
          ],
          code: ['procedure matrixCost(nums):', '  n = length of nums', '  cost = array of size n filled with array of size n filled with 0', '  for len from 2 to n - 1:', '    for l from 0 to n - len - 1:', '      r = l + len', '      cost[l][r] = 1000000000', '      for m from l + 1 to r - 1:', '        parts = cost[l][m] + cost[m][r]', '        cost[l][r] = min(cost[l][r], parts + nums[l] * nums[m] * nums[r])', '  return cost[0][n - 1]'],
          added: [1, 2, 10]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const cost = Array.from({ length: n }, () => Array(n).fill(0));
        const shown = blank(n);
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = [], marks = {}) => steps.push({ items: nums.map((val, id) => ({ id, val })), grid: asTiles(pieces(nums.map((_, i) => i), shown.map((row) => [...row]), hot, from)), ...marks, ...o });
        push({ say: 'Row l and column r stand for the piece from place l to place r. A single matrix costs 0.', vars: { n }, pseudoLine: [1, 2], cppLine: [5, 6] });
        for (let len = 2; len < n; len++) for (let l = 0; l < n - len; l++) {
          const r = l + len;
          const list = Array.from({ length: len - 1 }, (_, i) => l + 1 + i).map((m) => ({ m, total: cost[l][m] + cost[m][r] + nums[l] * nums[m] * nums[r] }));
          const best = Math.min(...list.map((x) => x.total));
          const m = list.find((x) => x.total === best).m;
          const from = list.flatMap((x) => [[l, x.m], [x.m, r]]);
          if (asks < 3 && len > 2) {
            asks++;
            const first = list[0];
            push({
              say: `The piece from ${l} to ${r} has ${len} matrices, so ${len - 1} places for the last cut.`,
              ask: { q: `Cut at ${first.m}: the parts cost ${cost[l][first.m]} and ${cost[first.m][r]}, and the sizes are ${nums[l]}, ${nums[first.m]}, ${nums[r]}. What is the total for this cut?`, choices: [
                { text: `${first.total}`, why: `${cost[l][first.m]} + ${cost[first.m][r]} + ${nums[l]} · ${nums[first.m]} · ${nums[r]}.`, right: true },
                ...others(first.total, [[nums[l] * nums[first.m] * nums[r], 'The parts have to be paid too.'], [cost[l][first.m] + cost[first.m][r] + nums[l] * nums[r], 'The shared size in the middle is missing.'], [first.total + nums[l], 'Nothing more is added.']])
              ] },
              vars: { len, l, r }, pseudoLine: [3, 4, 5, 6], cppLine: [7, 8, 9, 10]
            }, [[l, r]], from, { range: [l, r], active: [first.m] });
          }
          cost[l][r] = best;
          shown[l][r] = best;
          push({ say: len === 2 ? `From ${l} to ${r} there is one cut: ${nums[l]} · ${nums[m]} · ${nums[r]} = ${best}.` : `From ${l} to ${r}: ${list.map((x) => `cut at ${x.m} gives ${x.total}`).join(', ')}. Keep ${best}.`, vars: { len, l, r, m }, pseudoLine: [7, 8, 9], cppLine: [11, 12, 13] }, [[l, r]], from, { range: [l, r], active: [m] });
        }
        push({ say: n === 2 ? 'There is only one matrix. Nothing has to be multiplied: 0.' : `The whole chain costs ${cost[0][n - 1]}.`, vars: { n }, pseudoLine: 10, cppLine: 17, result: cost[0][n - 1] }, [[0, n - 1]]);
        return steps;
      }
    }
  ],
  slips: [
    'Cutting into $l \\dots m$ and $m + 1 \\dots r$. With this list of sizes both parts share the place $m$.',
    'Letting the outer loop go over the left end from $0$ on. The shorter pieces are not ready then.',
    'Taking the length of `nums` for the number of matrices. There is one matrix less.'
  ],
  quiz: [
    {
      q: 'What does the list $[2, 3, 5]$ cost?',
      choices: [
        { text: '$30$', why: 'Two matrices, so one multiplication: $2 \\cdot 3 \\cdot 5$.', right: true },
        { text: '$10$', why: 'The number in the middle counts too.' },
        { text: '$0$', why: 'There are two matrices, and they must be multiplied.' }
      ]
    },
    {
      q: 'How many different pieces with at least one matrix are there for $4$ matrices?',
      choices: [
        { text: '$10$', why: '$4 + 3 + 2 + 1$. That is why a table is enough.', right: true },
        { text: '$27$', why: 'That is the number of calls in the plain recursion.' },
        { text: '$4$', why: 'Those are only the single ones.' }
      ]
    },
    {
      q: 'You also want to know where the brackets go. What do you add?',
      choices: [
        { text: 'A second table with the best $m$ for each piece', why: 'From the whole chain you can then follow the cuts downwards.', right: true },
        { text: 'Nothing, the cost shows it', why: 'The same cost can come from different cuts.' },
        { text: 'Sort the matrices', why: 'Their order must not change.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: 'There are about $n^2 / 2$ pieces, and each tries up to $n$ cuts.',
    space: '$O(n^2)$',
    spaceExplain: 'The table of pieces.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/matrix-chain-multiplication',
    blog: null
  }
};
