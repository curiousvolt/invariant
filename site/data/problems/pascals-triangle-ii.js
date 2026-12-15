import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'pascals-triangle-ii',
  topic: 'arrays',
  title: "Pascal's Triangle II",
  summary: "Return only the $r$-th row ($0$-indexed) of Pascal's triangle as a single array, without storing the entire triangle.",
  defaultInput: 4,
  makeInput() {
    return Math.floor(Math.random() * 7);
  },
  expected(rowIndex) {
    const row = [1];
    let val = 1;
    for (let c = 1; c <= rowIndex; c++) {
      val = Math.round((val * (rowIndex - c + 1)) / c);
      row.push(val);
    }
    return row;
  },
  art: {
    // Shows: a faded triangle outline above with only the bottom target row highlighted in sage
    why:
      box(98, 12, 24, 16, '') +
      box(82, 32, 24, 16, '') +
      box(114, 32, 24, 16, '') +
      box(66, 52, 24, 16, '') +
      box(98, 52, 24, 16, '') +
      box(130, 52, 24, 16, '') +
      box(50, 76, 24, 22, 'sage') +
      box(82, 76, 24, 22, 'sage') +
      box(114, 76, 24, 22, 'sage') +
      box(146, 76, 24, 22, 'sage') +
      label(62, 91, '1') +
      label(94, 91, '3') +
      label(126, 91, '3') +
      label(158, 91, '1') +
      label(110, 118, 'only row r needed'),
    // Shows: a single row being updated right-to-left with backward arrows so earlier entries are not overwritten too soon
    story:
      box(26, 48, 34, 26, 'sage') +
      box(66, 48, 34, 26, 'blue') +
      box(106, 48, 34, 26, 'clay') +
      box(146, 48, 34, 26, 'sage') +
      label(43, 65, '1') +
      label(83, 65, '2') +
      label(123, 65, '3') +
      label(163, 65, '1') +
      L('M163 40Q123 18 83 40') +
      L('M89 39L83 40L86 34') +
      travel('M163 40Q123 18 83 40', 'clay', '2.8s') +
      label(110, 108, 'update right to left in place'),
    // Shows: a row of 4 boxes with a forward arrow left-to-right asking what goes wrong if you update in that direction
    guess:
      box(24, 46, 36, 28, 'sand') +
      box(68, 46, 36, 28, 'sand') +
      box(112, 46, 36, 28, 'sand') +
      box(156, 46, 36, 28, 'sand') +
      label(42, 64, '1') +
      label(86, 64, '3') +
      label(130, 64, '?') +
      label(174, 64, '1') +
      L('M42 36H168') +
      L('M162 32L168 36L162 40') +
      dot(86, 36, 'clay') +
      label(110, 102, 'left-to-right overwrites') +
      label(110, 116, 'the left neighbor')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](int r) {',
    '    vector<int> row(r + 1, 1);',
    '    for (int i = 2; i <= r; ++i) {',
    '      for (int c = i - 1; c >= 1; --c) row[c] += row[c - 1];',
    '    }',
    '    return row;',
    '  };',
    '  for (int r = 0; r <= 25; ++r) {',
    '    if (getRow(r) != ref(r)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'When you only need one row of a table, you can either reuse a single array in place or jump straight to the row with a multiplier.',
    uses: [
      {
        title: 'Binomial probability distributions',
        detail: 'Computing the probability of $0, 1, \\dots, r$ heads in $r$ coin flips only needs row $r$, not all earlier rows.'
      },
      {
        title: 'Space-saving dynamic programming',
        detail: 'Updating a 1D array from right to left so each cell still sees the previous row\'s value is a core trick for shrinking 2D DP tables to 1D.'
      }
    ]
  },
  story: {
    title: 'Where this idea lives',
    text: 'Updating a single array right to left lets one row act as both the "previous row" (to the left of the cursor) and the "current row" (to the right of the cursor). Even better, the multiplicative ratio between neighbors in row $r$ — $\\binom{r}{c} = \\binom{r}{c-1} \\cdot \\frac{r - c + 1}{c}$ — skips all earlier rows completely and builds row $r$ in a single left-to-right sweep.'
  },
  guessFirst: {
    question: 'Suppose `row = [1, 2, 1, 0]` holds row $2$ (with room for row $3$) and you try to update `row[c] += row[c - 1]` from **left to right** (`c = 1`, then `c = 2`). What does `row` become?',
    choices: [
      '`[1, 3, 4, 1]` — `row[2]` accidentally uses the new `3` instead of the old `2`',
      '`[1, 3, 3, 1]` — the correct row $3$',
      '`[1, 2, 3, 1]` — `row[1]` never changes'
    ],
    correctIndex: 0,
    explanation: 'At `c = 1`, `row[1]` changes from `2` to `2 + 1 = 3`. Then at `c = 2`, `row[2] += row[1]` reads the already-overwritten `3` instead of the old `2`, producing `1 + 3 = 4` instead of `3`. Walking right to left avoids this because `row[c - 1]` has not been touched yet.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'in-place-backward',
      name: 'One row, right-to-left',
      wasteful: null,
      idea: 'Keep a single array of size `rowIndex + 1` filled with `1`s. For each row `i` from `2` to `rowIndex`, update `row[c] = row[c] + row[c - 1]` from right to left (`c` from `i - 1` down to `1`).',
      hasCallStack: false,
      pseudo: [
        'row = array of (rowIndex + 1) ones',
        'for i from 2 to rowIndex:',
        '  for c from i - 1 down to 1:',
        '    row[c] = row[c] + row[c - 1]',
        'return row'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> getRow(int rowIndex) {',
        '    vector<int> row(rowIndex + 1, 1);',
        '    for (int i = 2; i <= rowIndex; ++i) {',
        '        for (int c = i - 1; c >= 1; --c) {',
        '            row[c] += row[c - 1];',
        '        }',
        '    }',
        '    return row;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can one single array evolve from row $0$ up to row `rowIndex`?',
          answer: 'Start with `1`s, and for each new row add every entry\'s left neighbor into it while walking backward.',
          code: [
            'keep one row of 1s and update each interior slot from right to left'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (row loop)',
          question: 'Which rows actually have interior entries that need updating?',
          answer: 'Rows `i` from `2` up to `rowIndex` — rows `0` (`[1]`) and `1` (`[1, 1]`) are already all `1`s.',
          code: [
            'for i from 2 to rowIndex:',
            '  update interior entries of row i'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Why must the inner loop walk `c` from `i - 1` down to `1` instead of `1` up to `i - 1`?',
          answer: 'Walking right to left guarantees `row[c - 1]` still holds its value from row `i - 1` when we add it into `row[c]`.',
          code: [
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    add left neighbor into row[c]'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What size and initial value should `row` have before the loops start?',
          answer: 'An array of `rowIndex + 1` ones, so every row\'s leading `1` and trailing `1` are already in place.',
          code: [
            'row = array of (rowIndex + 1) ones',
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    add left neighbor into row[c]'
          ],
          added: [0]
        },
        {
          label: '5. The decision (in-place recurrence)',
          question: 'What exact assignment updates `row[c]`?',
          answer: '`row[c] = row[c] + row[c - 1]`, which adds the old up-right value (`row[c]`) and old up-left value (`row[c - 1]`).',
          code: [
            'row = array of (rowIndex + 1) ones',
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    row[c] = row[c] + row[c - 1]'
          ],
          added: [3]
        },
        {
          label: '6. The edges (rowIndex 0 and 1)',
          question: 'What happens when `rowIndex` is `0` or `1`?',
          answer: 'The outer loop `for i from 2 to rowIndex` runs zero times, so `row` is returned immediately as `[1]` or `[1, 1]`.',
          code: [
            'row = array of (rowIndex + 1) ones',
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    row[c] = row[c] + row[c - 1]',
            'return row'
          ],
          added: [4]
        }
      ],
      generateSteps(rowIndex) {
        const arr = Array.from({ length: rowIndex + 1 }, (_, idx) => ({ id: idx, val: 1 }));
        const steps = [];
        const snap = () => arr.map((it) => ({ ...it }));

        steps.push({
          items: snap(),
          say: `Start with ${rowIndex + 1} ones in a single array. We will evolve it up to row ${rowIndex}.`,
          vars: { rowIndex },
          pseudoLine: 0,
          cppLine: 4,
          active: [],
          compare: [],
          swapping: [],
          sorted: [],
          special: {}
        });

        for (let i = 2; i <= rowIndex; i++) {
          for (let c = i - 1; c >= 1; c--) {
            const leftVal = arr[c - 1].val;
            const curVal = arr[c].val;
            arr[c] = { id: arr[c].id, val: curVal + leftVal };
            steps.push({
              items: snap(),
              say: `Building row ${i}: update index ${c} to $${curVal} + ${leftVal} = ${arr[c].val}$ (walking right to left).`,
              vars: { rowIndex, i, c },
              pseudoLine: [2, 3],
              cppLine: [6, 7],
              active: [c],
              compare: [c - 1, c],
              swapping: [],
              sorted: [],
              pointers: { c },
              note: `row[${c}] = ${curVal} + ${leftVal} = ${arr[c].val}`,
              special: { [c - 1]: 'left' }
            });
          }
        }

        const result = arr.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Row ${rowIndex} complete: [${result.join(', ')}].`,
          vars: { rowIndex },
          pseudoLine: 4,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: arr.map((_, idx) => idx),
          special: {},
          result
        });

        return steps;
      }
    },
    {
      id: 'binomial-direct',
      name: 'Direct binomial multiplier',
      wasteful: 'Updating one row in place still builds every earlier row from $2$ to $r$, taking $O(r^2)$ additions instead of computing row $r$ directly.',
      idea: 'Start with `val = 1` at column $0$. Step left to right from `c = 1` to `rowIndex`, multiplying by `(rowIndex - c + 1) / c` at each step to get row $r$ directly in $O(r)$ time.',
      hasCallStack: false,
      pseudo: [
        'row = [1]',
        'val = 1',
        'for c from 1 to rowIndex:',
        '  val = val * (rowIndex - c + 1) / c',
        '  append val to row',
        'return row'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> getRow(int rowIndex) {',
        '    vector<int> row = {1};',
        '    long long val = 1;',
        '    for (int c = 1; c <= rowIndex; ++c) {',
        '        val = val * (rowIndex - c + 1) / c;',
        '        row.push_back(static_cast<int>(val));',
        '    }',
        '    return row;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How can we jump straight to row `rowIndex` without computing any earlier row?',
          answer: 'Start at `1` and multiply by the next ratio `(rowIndex - c + 1) / c` as we move across the row.',
          code: [
            'start with 1, then step across rowIndex using the binomial ratio'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (column loop)',
          question: 'Which column indices do we need to generate after placing column `0`?',
          answer: 'Columns `c` from `1` to `rowIndex` inclusive.',
          code: [
            'for c from 1 to rowIndex:',
            '  compute next entry and append to row'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does entry `c` relate to entry `c - 1` in row `rowIndex`?',
          answer: 'Since $\\binom{r}{c} = \\binom{r}{c-1} \\cdot \\frac{r - c + 1}{c}$, multiply `val` by `rowIndex - c + 1`, divide by `c`, and append `val`.',
          code: [
            'for c from 1 to rowIndex:',
            '  val = val * (rowIndex - c + 1) / c',
            '  append val to row'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What two variables do we initialize before the loop?',
          answer: '`row = [1]` (already containing column `0`) and `val = 1` (the most recent entry).',
          code: [
            'row = [1]',
            'val = 1',
            'for c from 1 to rowIndex:',
            '  val = val * (rowIndex - c + 1) / c',
            '  append val to row'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (multiply before divide)',
          question: 'Why must we multiply `val * (rowIndex - c + 1)` before dividing by `c`?',
          answer: 'Because `(rowIndex - c + 1) / c` can be a fraction (which integer division would truncate), while `val * (rowIndex - c + 1)` is always an exact multiple of `c`.',
          code: [
            'row = [1]',
            'val = 1',
            'for c from 1 to rowIndex:',
            '  val = val * (rowIndex - c + 1) / c',
            '  append val to row'
          ],
          added: [3]
        },
        {
          label: '6. The edges (rowIndex = 0 & 64-bit intermediate)',
          question: 'What happens when `rowIndex = 0`, and why should `val` be `long long` in C++?',
          answer: 'When `rowIndex = 0`, the loop skips and returns `[1]`. Using `long long` prevents `val * (rowIndex - c + 1)` from overflowing 32-bit `int` before dividing by `c`.',
          code: [
            'row = [1]',
            'val = 1',
            'for c from 1 to rowIndex:',
            '  val = val * (rowIndex - c + 1) / c',
            '  append val to row',
            'return row'
          ],
          added: [5]
        }
      ],
      generateSteps(rowIndex) {
        const items = [{ id: 0, val: 1 }];
        const steps = [];
        const snap = () => items.map((it) => ({ ...it }));
        let val = 1;

        steps.push({
          items: snap(),
          say: `Start row ${rowIndex} directly with col 0 = 1.`,
          vars: { rowIndex, c: 0, val: 1 },
          pseudoLine: [0, 1],
          cppLine: [4, 5],
          active: [0],
          compare: [],
          swapping: [],
          sorted: [0],
          special: {}
        });

        for (let c = 1; c <= rowIndex; c++) {
          const prev = val;
          val = Math.round((val * (rowIndex - c + 1)) / c);
          items.push({ id: c, val });
          steps.push({
            items: snap(),
            say: `Col ${c}: $${prev} \\times \\frac{${rowIndex - c + 1}}{${c}} = ${val}$.`,
            vars: { rowIndex, c, val },
            pseudoLine: [3, 4],
            cppLine: [7, 8],
            active: [c],
            compare: [],
            swapping: [],
            sorted: Array.from({ length: c + 1 }, (_, k) => k),
            pointers: { c },
            note: `${prev} * (${rowIndex} - ${c} + 1) / ${c} = ${val}`,
            special: {}
          });
        }

        const result = items.map((it) => it.val);
        steps.push({
          items: snap(),
          say: `Done in $O(r)$ time! Row ${rowIndex} is [${result.join(', ')}].`,
          vars: { rowIndex },
          pseudoLine: 5,
          cppLine: 10,
          active: [],
          compare: [],
          swapping: [],
          sorted: items.map((_, idx) => idx),
          special: {},
          result
        });

        return steps;
      }
    }
  ],
  slips: [
    'Updating `row[c] += row[c - 1]` from left to right in the in-place approach, which corrupts `row[c - 1]` before the next cell reads it.',
    'Writing `val *= (rowIndex - c + 1) / c` in C++, where integer division truncates the fraction before multiplying.',
    'Using 32-bit `int` for `val` in the direct multiplier, which overflows during `val * (rowIndex - c + 1)` around row $30$.'
  ],
  cost: {
    time: '$O(r)$',
    timeExplain: 'The direct binomial multiplier computes each of the $r + 1$ entries in row $r$ in $O(1)$ time.',
    space: '$O(1)$ extra',
    spaceExplain: 'Only `val` and the loop index `c` are kept besides the returned row of size $r + 1$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pascals-triangle-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascal-triangle-ii'
  }
};
