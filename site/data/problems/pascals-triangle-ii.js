import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'pascals-triangle-ii',
  topic: 'arrays',
  title: "Pascal's Triangle II",
  summary: 'Return just one row of Pascal\'s triangle, row number `rowIndex` (counting from $0$), without storing the whole triangle.',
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
    hook: 'When you need one row of a table, you may not need to keep the rows above it.',
    uses: [
      { title: 'Coin flips', detail: 'The chances of getting $0, 1, \\dots, r$ heads in $r$ flips come from row $r$ alone.' },
      { title: 'Saving memory in table methods', detail: 'Reusing one row, filled from right to left, is a common way to shrink a two-row table into one.' }
    ]
  },
  story: {
    title: 'One row playing two parts',
    text: 'Fill a single row from right to left. Everything to the left of where you are still holds the old row. Everything to the right already holds the new one. No second row is needed.'
  },
  guessFirst: {
    question: 'You have `row = [1, 2, 1, 1]`, ready to become row $3$. A friend adds each left neighbour in, going **left to right** (place $1$, then place $2$). What does the friend get?',
    choices: [
      '[1, 3, 3, 1]',
      '[1, 3, 4, 1]',
      '[1, 2, 3, 1]'
    ],
    correctIndex: 1,
    explanation: 'Place $1$ becomes $2 + 1 = 3$. Then place $2$ adds this new $3$ instead of the old $2$, giving $4$. Going right to left uses the old value in time.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'in-place-backward',
      name: 'One row, right-to-left',
      wasteful: null,
      idea: 'Keep one list of `rowIndex + 1` ones. For each row `i` from `2` up, add to every inside place its left neighbour, going from right to left.',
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
          question: 'You have only one line of paper boxes to work in. How can it turn from one row into the next?',
          answer: 'Add each box\'s left neighbour into it, starting from the right.',
          choices: [
            { text: 'Add left neighbours, starting from the right', why: 'Each sum uses values that have not changed yet.', right: true },
            { text: 'Add left neighbours, starting from the left', why: 'A changed value would be used by the next box.' },
            { text: 'Double every box', why: 'Doubling does not give the next row.' }
          ],
          code: [
            'keep one row of 1s and update each interior slot from right to left'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'For which rows does the list need any adding?',
          answer: 'Rows `2` to `rowIndex`. Rows `0` and `1` are all ones already.',
          choices: [
            { text: 'Rows $0$ to `rowIndex` $- 1$', why: 'That stops one row short.' },
            { text: 'Only the row `rowIndex`', why: 'It depends on the rows before it.' },
            { text: 'Rows $2$ to `rowIndex`', why: 'Only from row 2 is there an inside place.', right: true }
          ],
          code: [
            'for i from 2 to rowIndex:',
            '  update interior entries of row i'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are turning `[1, 2, 1, 1]` into row `3`. Which inside place do you update first?',
          answer: 'Place `2`, then place `1`: walk `c` from `i - 1` down to `1`.',
          choices: [
            { text: 'Place $1$, the leftmost inside one', why: 'Place 2 would then add the new value.' },
            { text: 'Place $2$, the rightmost inside one', why: 'Place 1 then still holds its old value when needed.', right: true },
            { text: 'Place $3$, the last one', why: 'The last place is always 1.' }
          ],
          code: [
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    add left neighbor into row[c]'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How long is the list, and what is in it at the start?',
          answer: '`rowIndex + 1` places, all holding `1`.',
          choices: [
            { text: '`rowIndex` ones', why: 'Row number r has r + 1 numbers.' },
            { text: '`rowIndex + 1` zeros', why: 'Adding zeros never produces anything.' },
            { text: '`rowIndex + 1` ones', why: 'Both ends are then already correct.', right: true }
          ],
          code: [
            'row = array of (rowIndex + 1) ones',
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    add left neighbor into row[c]'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which line updates place `c`?',
          answer: '`row[c] = row[c] + row[c - 1]`: the old value here plus the old value on the left.',
          choices: [
            { text: 'Add `row[c - 1]` to `row[c]`', why: 'These are the two numbers that sat above.', right: true },
            { text: 'Add `row[c + 1]` to `row[c]`', why: 'The right neighbour has already been updated.' },
            { text: 'Set `row[c]` to `row[c - 1]`', why: 'That copies and loses the old value.' }
          ],
          code: [
            'row = array of (rowIndex + 1) ones',
            'for i from 2 to rowIndex:',
            '  for c from i - 1 down to 1:',
            '    row[c] = row[c] + row[c - 1]'
          ],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What comes out for `rowIndex = 1`?',
          answer: '`[1, 1]`. The outer loop from `2` does not run.',
          choices: [
            { text: '$[1, 2, 1]$', why: 'That is row 2.' },
            { text: 'An error, as the loop never runs', why: 'A loop that does not run is fine.' },
            { text: '$[1, 1]$, untouched', why: 'The starting list is already the answer.', right: true }
          ],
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
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push({ say: `Start with ${rowIndex + 1} ones. They will grow into row ${rowIndex}.`, vars: { rowIndex }, pseudoLine: 0, cppLine: 4 });

        for (let i = 2; i <= rowIndex; i++) {
          if (i === 3) {
            push({
              say: 'The list now shows row 2, with ones after it. Row 3 is next.',
              ask: {
                q: 'To build row 3 in this same list, where do you start?',
                choices: [
                  { text: 'At place 1, walking right', why: 'Place 2 would add a value that had already changed.' },
                  { text: 'At place 2, walking left', why: 'The values on the left are still old when you need them.', right: true },
                  { text: 'Either way gives the same row', why: 'Going right uses changed values and gives wrong sums.' }
                ]
              },
              vars: { rowIndex, i }, pseudoLine: 2, cppLine: 6
            });
          }
          for (let c = i - 1; c >= 1; c--) {
            const leftVal = arr[c - 1].val;
            const curVal = arr[c].val;
            if (asks < 2) {
              asks++;
              const k = asks % 3;
              const list = [
                { text: `Add them: ${curVal} + ${leftVal}`, why: 'The old value plus the old left neighbour.', right: true },
                { text: `Copy the left neighbour: ${leftVal}`, why: 'That throws away the value already here.' },
                { text: `Leave it as ${curVal}`, why: 'Inside places must change from row to row.' }
              ];
              push({ say: `Building row ${i}. Place ${c} holds ${curVal}, and its left neighbour holds ${leftVal}.`, ask: { q: `What should go into place ${c}?`, choices: list.slice(k).concat(list.slice(0, k)) }, vars: { rowIndex, i, c }, pseudoLine: 3, cppLine: 7, active: [c], pointers: { c } });
            }
            arr[c] = { id: arr[c].id, val: curVal + leftVal };
            push({ say: `Row ${i}, place ${c}: $${curVal} + ${leftVal} = ${arr[c].val}$.`, vars: { rowIndex, i, c }, pseudoLine: [2, 3], cppLine: [6, 7], active: [c], compare: [c - 1, c], pointers: { c }, note: `row[${c}] = ${curVal} + ${leftVal} = ${arr[c].val}`, special: { [c - 1]: 'left' } });
          }
        }

        const result = arr.map((it) => it.val);
        push({ say: `Row ${rowIndex} is ready: [${result.join(', ')}].`, vars: { rowIndex }, pseudoLine: 4, cppLine: 10, sorted: arr.map((_, idx) => idx), result });
        return steps;
      }
    },
    {
      id: 'binomial-direct',
      name: 'Direct binomial multiplier',
      wasteful: 'Adding in place still builds every row on the way, which is about r × r / 2 additions, when row r can be written directly.',
      idea: 'Start with `1`. Go left to right from `c = 1` to `rowIndex`, each time multiplying by `(rowIndex - c + 1)` and dividing by `c`.',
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
          question: 'You are asked for row $30$ and nothing else. Do you have to build rows $0$ to $29$?',
          answer: 'You do not: each number in the row can be made from the one on its left.',
          choices: [
            { text: 'Make each number from the one before it', why: 'Neighbours in a row are linked by a fraction.', right: true },
            { text: 'Build every row first, then keep the last', why: 'That works, but does far more than asked.' },
            { text: 'Write ones and double the middle', why: 'That does not give the row.' }
          ],
          code: [
            'start with 1, then step across rowIndex using the binomial ratio'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After the first `1`, which places are still to be made?',
          answer: 'Places `1` to `rowIndex`.',
          choices: [
            { text: '$1$ to `rowIndex` $- 1$', why: 'The final 1 would be missing.' },
            { text: '$1$ to `rowIndex`', why: 'The row has rowIndex + 1 numbers in all.', right: true },
            { text: '$0$ to `rowIndex`', why: 'Place 0 is done, and dividing by 0 fails.' }
          ],
          code: [
            'for c from 1 to rowIndex:',
            '  compute next entry and append to row'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In row `4` you have `1, 4`. What gives place `2`?',
          answer: 'Multiply `4` by `3` and divide by `2`, which is `6`.',
          choices: [
            { text: '$4 \\times 3 / 2$', why: 'The top is rowIndex − c + 1 = 3 and the bottom is c = 2.', right: true },
            { text: '$4 \\times 2 / 3$', why: 'The fraction is upside down.' },
            { text: '$4 + 4$', why: 'Adding the number to itself is not the rule.' }
          ],
          code: [
            'for c from 1 to rowIndex:',
            '  val = val * (rowIndex - c + 1) / c',
            '  append val to row'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What two things do you keep during the loop?',
          answer: 'The row built so far (`row = [1]` at first) and the latest value `val = 1`.',
          choices: [
            { text: 'The previous row and the new one', why: 'The previous row is never needed.' },
            { text: 'The row and its latest number', why: 'The next number comes from the latest one.', right: true },
            { text: 'Only the place number `c`', why: 'The last value is needed too.' }
          ],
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
          label: '5. The decision (condition)',
          question: 'Why multiply before dividing?',
          answer: 'The fraction alone may not be whole, but the product always divides exactly by `c`.',
          choices: [
            { text: 'To keep the numbers as small as possible', why: 'Multiplying first makes the middle value bigger.' },
            { text: 'It makes no difference in C++', why: 'Integer division drops remainders.' },
            { text: 'The division is then always exact', why: 'The result is the next whole number in the row.', right: true }
          ],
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
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens for `rowIndex = 0`?',
          answer: 'The loop does not run and `[1]` is returned.',
          choices: [
            { text: 'It returns an empty list', why: 'The list starts with a 1.' },
            { text: 'It returns $[1]$', why: 'The list already holds the only number.', right: true },
            { text: 'It divides by zero', why: 'c would start at 1, and the loop never starts.' }
          ],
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
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: items.map((_, idx) => idx), special: {}, ...o });
        let asks = 0;
        let val = 1;

        push({ say: `Row ${rowIndex} starts with 1.`, vars: { rowIndex, c: 0, val: 1 }, pseudoLine: [0, 1], cppLine: [4, 5], active: [0] });

        for (let c = 1; c <= rowIndex; c++) {
          const prev = val;
          const top = rowIndex - c + 1;
          if (asks < 3 && rowIndex >= 2) {
            asks++;
            const k = asks % 3;
            const list = [
              { text: `Multiply by rowIndex − c + 1 (${top}), divide by c (${c})`, why: 'This is the step that links neighbours in a row.', right: true },
              { text: `Multiply by c (${c}), divide by rowIndex − c + 1 (${top})`, why: 'The fraction is upside down.' },
              { text: 'Add the previous number to itself', why: 'Doubling does not follow the row.' }
            ];
            push({ say: `The latest number is ${prev}. Next is place ${c}.`, ask: { q: `Which rule takes you from ${prev} to the next number?`, choices: list.slice(k).concat(list.slice(0, k)) }, vars: { rowIndex, c, val: prev }, pseudoLine: 2, cppLine: 6 });
          }
          val = Math.round((val * top) / c);
          items.push({ id: c, val });
          push({ say: `Place ${c}: $${prev} \\times \\frac{${top}}{${c}} = ${val}$.`, vars: { rowIndex, c, val }, pseudoLine: [3, 4], cppLine: [7, 8], active: [c], pointers: { c }, note: `${prev} * ${top} / ${c} = ${val}` });
        }

        const result = items.map((it) => it.val);
        push({ say: `Row ${rowIndex} is [${result.join(', ')}].`, vars: { rowIndex }, pseudoLine: 5, cppLine: 10, result });
        return steps;
      }
    }
  ],
  slips: [
    'Adding from left to right in the one-row method, which changes a value before the next place has used it.',
    'Writing `val *= (rowIndex - c + 1) / c` in C++. The division happens first and drops the remainder.',
    'Using `int` for `val` in the multiplier method. `val * (rowIndex - c + 1)` overflows at about row $30$.'
  ],
  quiz: [
    {
      q: 'What does `getRow(3)` return? Rows are counted from $0$.',
      choices: [
        { text: '$[1, 3, 3, 1]$', why: 'Row 3 has four numbers.', right: true },
        { text: '$[1, 2, 1]$', why: 'That is row 2.' },
        { text: '$[1, 4, 6, 4, 1]$', why: 'That is row 4.' }
      ]
    },
    {
      q: 'What does `getRow(0)` return?',
      choices: [
        { text: 'An empty list', why: 'Row 0 is not empty. It holds one 1.' },
        { text: '$[1]$', why: 'The row has one place, and no loop changes it.', right: true },
        { text: '$[1, 1]$', why: 'That is row 1.' }
      ]
    },
    {
      q: 'You have row $4$, [1, 4, 6, 4, 1]. What is row $5$?',
      choices: [
        { text: '$[1, 5, 10, 10, 5, 1]$', why: 'Each inside number is the sum of a neighbouring pair.', right: true },
        { text: '$[1, 5, 10, 5, 1]$', why: 'Row 5 has six numbers.' },
        { text: '$[1, 8, 12, 8, 1]$', why: 'That doubles row 4 instead of adding neighbours.' }
      ]
    }
  ],
  cost: {
    time: '$O(r)$',
    timeExplain: 'The multiplier method makes each of the $r + 1$ numbers in row $r$ with one step. The one-row adding method takes $O(r^2)$.',
    space: '$O(1)$ extra',
    spaceExplain: 'Besides the row you return, only a number or two is kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pascals-triangle-ii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascal-triangle-ii'
  }
};
