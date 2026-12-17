import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'pascals-triangle-iii',
  topic: 'arrays',
  title: "Pascal's Triangle III",
  summary: 'Find one number of Pascal\'s triangle, at row $r$ and place $c$ (both counted from $0$), without building the whole triangle. It is written $\\binom{r}{c}$ and counts the ways to choose $c$ things from $r$.',
  defaultInput: { r: 6, c: 2 },
  makeInput() {
    const r = Math.floor(Math.random() * 8);
    const c = Math.floor(Math.random() * (r + 1));
    return { r, c };
  },
  expected({ r, c }) {
    if (c < 0 || c > r) return 0;
    const k = Math.min(c, r - c);
    let ans = 1;
    for (let i = 0; i < k; i++) {
      ans = Math.round((ans * (r - i)) / (i + 1));
    }
    return ans;
  },
  art: {
    // Shows: a faded pyramid with one specific cell (r, c) glowing in clay
    why:
      box(98, 12, 24, 16, '') +
      box(82, 32, 24, 16, '') +
      box(114, 32, 24, 16, '') +
      box(66, 52, 24, 16, '') +
      box(98, 52, 24, 16, '') +
      box(130, 52, 24, 16, '') +
      box(50, 72, 24, 18, '') +
      box(82, 72, 24, 18, 'clay') +
      box(114, 72, 24, 18, '') +
      box(146, 72, 24, 18, '') +
      label(94, 85, 'r,c') +
      label(110, 114, 'just one cell at (r, c)'),
    // Shows: two symmetric slots in a row linked by an arc showing C(r, c) == C(r, r - c)
    story:
      box(22, 54, 30, 24, 'sage') +
      box(58, 54, 30, 24, 'clay') +
      box(94, 54, 30, 24, 'sand') +
      box(130, 54, 30, 24, 'clay') +
      box(166, 54, 30, 24, 'sage') +
      label(37, 70, '1') +
      label(73, 70, '4') +
      label(109, 70, '6') +
      label(145, 70, '4') +
      label(181, 70, '1') +
      L('M73 48Q109 20 145 48') +
      travel('M73 48Q109 20 145 48', 'clay', '2.8s') +
      label(110, 108, 'mirror symmetry halves the work'),
    // Shows: two expressions C(100, 98) and C(100, 2) on a balance scale with a ? above
    guess:
      box(26, 36, 72, 32, 'blue') +
      box(122, 36, 72, 32, 'sage') +
      label(62, 56, 'C(100, 98)') +
      label(158, 56, 'C(100, 2)') +
      L('M62 74H158M110 74V96M92 96H128') +
      dot(110, 74, 'clay') +
      label(110, 24, 'how many multiply steps?') +
      label(110, 116, 'think before counting')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <vector>',
    'int main() {',
    '  auto ref = [](int r, int c) {',
    '    if (c < 0 || c > r) return 0LL;',
    '    vector<vector<long long>> tri(r + 1);',
    '    for (int i = 0; i <= r; ++i) {',
    '      tri[i].assign(i + 1, 1);',
    '      for (int j = 1; j < i; ++j) tri[i][j] = tri[i - 1][j - 1] + tri[i - 1][j];',
    '    }',
    '    return tri[r][c];',
    '  };',
    '  for (int r = 0; r <= 20; ++r) {',
    '    for (int c = 0; c <= r; ++c) {',
    '      if (pascalValue(r, c) != ref(r, c)) return 1;',
    '    }',
    '  }',
    '  if (pascalValue(5, 6) != 0) return 1;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One entry of the triangle can be worked out with a handful of multiplications and divisions.',
    uses: [
      { title: 'Counting groups', detail: 'The number of ways to pick a team of $c$ from $r$ people is one entry, $\\binom{r}{c}$.' },
      { title: 'Avoiding huge factorials', detail: '$r!$ means $1 \\times 2 \\times \\dots \\times r$. It passes the 64-bit limit at $r = 21$, while taking one factor at a time keeps the numbers close to the answer.' }
    ]
  },
  story: {
    title: 'Most of the formula cancels',
    text: 'The school formula is $\\binom{r}{c} = \\frac{r!}{c!(r-c)!}$. After dividing out $(r - c)!$, only $c$ numbers are left on top ($r, r - 1, \\dots$) and $c$ below ($1, 2, \\dots, c$). Take them one pair at a time. Choosing $c$ is the same as leaving out $r - c$, so you can always use the smaller of the two.'
  },
  guessFirst: {
    question: 'A club of $100$ people picks $98$ of them for a trip. To count the possible groups with the multiply-and-divide loop, how many rounds do you really need?',
    choices: [
      '$98$',
      '$2$',
      '$100$'
    ],
    correctIndex: 1,
    explanation: 'Picking $98$ to go is the same as picking $2$ to stay. So $\\binom{100}{98} = \\binom{100}{2} = \\frac{100 \\times 99}{1 \\times 2} = 4{,}950$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'build-triangle',
      name: 'Build triangle to row r',
      wasteful: null,
      idea: 'Build rows `0` to `r` by adding the two numbers above, then read place `c` of the last row.',
      hasCallStack: false,
      pseudo: [
        'if c < 0 or c > r: return 0',
        'tri = []',
        'for i from 0 to r:',
        '  row = array of (i + 1) ones',
        '  for j from 1 to i - 1:',
        '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
        '  append row to tri',
        'return tri[r][c]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long pascalValue(int r, int c) {',
        '    if (c < 0 || c > r) return 0;',
        '    vector<vector<long long>> tri;',
        '    for (int i = 0; i <= r; ++i) {',
        '        vector<long long> row(i + 1, 1);',
        '        for (int j = 1; j < i; ++j) {',
        '            row[j] = tri[i - 1][j - 1] + tri[i - 1][j];',
        '        }',
        '        tri.push_back(row);',
        '    }',
        '    return tri[r][c];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You only know that each number is the sum of the two above. How can you find the one at row `6`, place `2`?',
          answer: 'Build the rows down to row `6`, then read place `2`.',
          choices: [
            { text: 'Add $6$ and $2$', why: 'Position numbers are not triangle values.' },
            { text: 'Build only place $2$ of each row', why: 'Its sum needs other places too.' },
            { text: 'Build rows until row $6$, then read it', why: 'Every number needed is produced on the way.', right: true }
          ],
          code: [
            'build rows 0 through r of the triangle, then read cell (r, c)'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which rows have to be built to reach row `r`?',
          answer: 'All rows `i` from `0` to `r`.',
          choices: [
            { text: 'Rows $0$ to $r$', why: 'Each row needs the one above it.', right: true },
            { text: 'Rows $0$ to $r - 1$', why: 'The wanted row itself would be missing.' },
            { text: 'Only rows $r - 1$ and $r$', why: 'Row r − 1 cannot be made without earlier ones.' }
          ],
          code: [
            'for i from 0 to r:',
            '  build row i from row i - 1',
            '  append row to tri'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you fill the inside places of row `i`?',
          answer: 'Start `row` with `i + 1` ones, then add the two numbers above for `j` from `1` to `i - 1`.',
          choices: [
            { text: 'Add the two numbers above, places $0$ to $i$', why: 'The ends have only one number above.' },
            { text: 'Add the number to the left in the same row', why: 'The rule uses the row above.' },
            { text: 'Add the two numbers above, places $1$ to $i - 1$', why: 'The ends stay 1.', right: true }
          ],
          code: [
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be kept so that row `i` can read the row above?',
          answer: 'A list of rows, `tri`, which starts empty.',
          choices: [
            { text: 'The list of rows built so far', why: 'Row i − 1 is read from it.', right: true },
            { text: 'Only the latest number', why: 'Two numbers from the row above are needed.' },
            { text: 'A single running total', why: 'The triangle is not one total.' }
          ],
          code: [
            'tri = []',
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'The loop has finished. Where is the answer?',
          answer: 'At `tri[r][c]`.',
          choices: [
            { text: 'Row $c$, place $r$ of `tri`', why: 'Rows come first, then places.' },
            { text: 'Row $r$, place $c$ of `tri`', why: 'The first index picks the row.', right: true },
            { text: 'The last number of `tri`', why: 'That is always a 1.' }
          ],
          code: [
            'tri = []',
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri',
            'return tri[r][c]'
          ],
          added: [6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Someone asks for row `3`, place `5`. What should happen?',
          answer: 'There is no such place, so return `0` before building anything.',
          choices: [
            { text: 'Return $0$ at once', why: 'Outside the triangle there are no ways to choose.', right: true },
            { text: 'Read it anyway', why: 'Row 3 has only places 0 to 3.' },
            { text: 'Return $1$, like the ends', why: 'Place 5 is not an end. It does not exist.' }
          ],
          code: [
            'if c < 0 or c > r: return 0',
            'tri = []',
            'for i from 0 to r:',
            '  row = array of (i + 1) ones',
            '  for j from 1 to i - 1:',
            '    row[j] = tri[i - 1][j - 1] + tri[i - 1][j]',
            '  append row to tri',
            'return tri[r][c]'
          ],
          added: [0]
        }
      ],
      generateSteps({ r, c }) {
        const steps = [];
        const gridRows = [];
        const done = [];
        const push = (rows, active, o) => steps.push({ items: [], grid: { rows: rows.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        if (c < 0 || c > r) {
          push([], [], { say: `Row ${r} has no place ${c}, so return 0.`, vars: { r, c }, pseudoLine: 0, cppLine: 4, result: 0 });
          return steps;
        }

        const tri = [];
        let asks = 0;
        push([], [], { say: `We want row ${r}, place ${c}. Build the rows down to row ${r}.`, vars: { r, c }, pseudoLine: 1, cppLine: 5 });

        for (let i = 0; i <= r; i++) {
          const row = new Array(i + 1).fill(1);
          const gRow = row.map((val, j) => ({ id: `t-${i}-${j}`, val }));
          gridRows.push(gRow);
          for (let j = 1; j < i; j++) {
            row[j] = tri[i - 1][j - 1] + tri[i - 1][j];
            gRow[j] = { id: `t-${i}-${j}`, val: row[j] };
          }
          tri.push(row);

          const whole = row.map((_, j) => [i, j]);
          const lastRow = i === r;
          const asked = lastRow || (asks < 2 && i < r);
          const o = { say: asked ? `Row ${i} is built: [${row.join(', ')}].` : `Built row ${i}: [${row.join(', ')}].`, vars: { r, c, i }, pseudoLine: [3, 5, 6], cppLine: [7, 9, 11] };
          if (asked) {
            if (!lastRow) asks++;
            const list = [
              { text: `Build row ${i + 1} next`, why: lastRow ? `Row ${r} is the last one needed.` : `The target is in row ${r}, further down.`, right: !lastRow },
              { text: `Read place ${c} of this row`, why: lastRow ? `This is row ${r}, the one asked for.` : `This is row ${i}, not row ${r}.`, right: lastRow },
              { text: 'Add up this whole row', why: 'The task asks for one number, not a total.' }
            ];
            const k = i % 3;
            o.ask = { q: `We want row ${r}, place ${c}. You have just built row ${i}. What next?`, choices: list.slice(k).concat(list.slice(0, k)) };
          }
          push(gridRows, whole, o);
          for (let j = 0; j <= i; j++) done.push([i, j]);
        }

        const ans = tri[r][c];
        push(gridRows, [[r, c]], { say: `The number at row ${r}, place ${c} is ${ans}. Most of the other cells were not needed.`, vars: { r, c, ans }, pseudoLine: 7, cppLine: 13, result: ans });
        return steps;
      }
    },
    {
      id: 'direct-ncr',
      name: 'Direct nCr product',
      wasteful: 'Building the triangle works out about r × r / 2 numbers when only one was asked for.',
      idea: 'Let `k` be the smaller of `c` and `r - c`. Start with `ans = 1`, and for `i` from `0` to `k - 1`, multiply by `r - i` and divide by `i + 1`.',
      hasCallStack: false,
      pseudo: [
        'if c < 0 or c > r: return 0',
        'k = min(c, r - c)',
        'ans = 1',
        'for i from 0 to k - 1:',
        '  ans = ans * (r - i) / (i + 1)',
        'return ans'
      ],
      cpp: [
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long pascalValue(int r, int c) {',
        '    if (c < 0 || c > r) return 0;',
        '    int k = min(c, r - c);',
        '    long long ans = 1;',
        '    for (int i = 0; i < k; ++i) {',
        '        ans = ans * (r - i) / (i + 1);',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How many ways are there to pick `2` friends from `5`? Can you get it without any triangle?',
          answer: 'Count `5 × 4` ordered picks, then divide by `1 × 2`.',
          choices: [
            { text: 'Multiply $5$ by $2$', why: 'That gives the right number only by chance here.' },
            { text: 'Multiply downwards from $5$, divide by $1$ and $2$', why: 'This counts ordered picks, then removes the repeats.', right: true },
            { text: 'Add $5$ and $4$', why: 'Picks multiply, they do not add.' }
          ],
          code: [
            'multiply by r, r - 1, ... while dividing by 1, 2, ... for min(c, r - c) steps'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'For `r = 10` and `c = 7`, how many rounds does the loop need?',
          answer: '`k = min(7, 3) = 3` rounds.',
          choices: [
            { text: '$7$', why: 'That works, but the shorter side is 3.' },
            { text: '$10$', why: 'Most of those factors cancel out.' },
            { text: '$3$', why: 'Choosing 7 is the same as leaving out 3.', right: true }
          ],
          code: [
            'for i from 0 to k - 1:',
            '  multiply by next top factor and divide by next bottom factor'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In round `i` (counting from `0`), what do you multiply by and divide by?',
          answer: 'Multiply by `r - i` and divide by `i + 1`.',
          choices: [
            { text: 'Times $r - i$, divided by $i$', why: 'The first round would divide by 0.' },
            { text: 'Times $r - i$, divided by $i + 1$', why: 'The top counts down and the bottom counts up.', right: true },
            { text: 'Times $r + i$, divided by $i + 1$', why: 'The top factors count down from r.' }
          ],
          code: [
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)'
          ],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you set before the loop?',
          answer: '`k = min(c, r - c)` and `ans = 1`.',
          choices: [
            { text: '`k` and `ans = 1`', why: 'Starting from 1 leaves multiplication unchanged.', right: true },
            { text: '`k` and `ans = 0`', why: 'Multiplying 0 always gives 0.' },
            { text: 'A table of all factorials', why: 'Factorials are not needed here.' }
          ],
          code: [
            'k = min(c, r - c)',
            'ans = 1',
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Is `ans * (r - i) / (i + 1)` ever a fraction?',
          answer: 'Never: after each round `ans` is itself a number of the triangle, so it is whole.',
          choices: [
            { text: 'Often, so use decimals', why: 'Decimals would add rounding errors for no gain.' },
            { text: 'Only when $r$ is odd', why: 'It stays whole for every r.' },
            { text: 'Never, each result is a triangle entry', why: 'After round i it equals r choose i + 1.', right: true }
          ],
          code: [
            'k = min(c, r - c)',
            'ans = 1',
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)'
          ],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is returned when `c` is `0`?',
          answer: '`k` is `0`, the loop is skipped and `ans = 1` comes back. A `c` outside the row returns `0`.',
          choices: [
            { text: '$0$', why: '0 is for places outside the row.' },
            { text: '$1$', why: 'There is one way to choose nothing.', right: true },
            { text: '$r$', why: 'That is the value at place 1.' }
          ],
          code: [
            'if c < 0 or c > r: return 0',
            'k = min(c, r - c)',
            'ans = 1',
            'for i from 0 to k - 1:',
            '  ans = ans * (r - i) / (i + 1)',
            'return ans'
          ],
          added: [0, 5]
        }
      ],
      generateSteps({ r, c }) {
        const steps = [];
        if (c < 0 || c > r) {
          steps.push({ items: [{ id: 0, val: 0 }], say: `Row ${r} has no place ${c}, so return 0.`, vars: { r, c }, pseudoLine: 0, cppLine: 4, active: [0], compare: [], swapping: [], sorted: [], special: {}, result: 0 });
          return steps;
        }

        const k = Math.min(c, r - c);
        const items = [{ id: 0, val: 1 }];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), active: [], compare: [], swapping: [], sorted: items.map((_, idx) => idx), special: {}, ...o });
        let ans = 1;
        let asks = 0;

        push({ say: c !== k ? `Choosing ${c} of ${r} is the same as leaving out ${k}: $\\binom{${r}}{${c}} = \\binom{${r}}{${k}}$. Start with ans = 1.` : `We need $k = ${k}$ rounds. Start with ans = 1.`, vars: { r, c, k, ans: 1 }, pseudoLine: [1, 2], cppLine: [5, 6], active: [0], special: { 0: 'C(r,0)' } });

        for (let i = 0; i < k; i++) {
          const prev = ans;
          if (asks < 3) {
            asks++;
            const list = [
              { text: `Multiply by r − i (${r - i}), divide by i + 1 (${i + 1})`, why: 'The top counts down from r and the bottom counts up from 1.', right: true },
              { text: `Multiply by i + 1 (${i + 1}), divide by r − i (${r - i})`, why: 'The fraction is upside down.' },
              { text: 'Add the previous result to itself', why: 'Doubling does not count the choices.' }
            ];
            const t = asks % 3;
            push({ say: `ans is ${prev}. This is round i = ${i}.`, ask: { q: `What happens to ans = ${prev} in this round?`, choices: list.slice(t).concat(list.slice(0, t)) }, vars: { r, k, i, ans: prev }, pseudoLine: 3, cppLine: 7 });
          }
          ans = Math.round((ans * (r - i)) / (i + 1));
          items.push({ id: i + 1, val: ans });
          push({ say: `$${prev} \\times \\frac{${r - i}}{${i + 1}} = ${ans}$, which is $\\binom{${r}}{${i + 1}}$.`, vars: { r, k, i, ans }, pseudoLine: [3, 4], cppLine: [7, 8], active: [i + 1], pointers: { i: i + 1 }, note: `${prev} * ${r - i} / ${i + 1} = ${ans}`, special: { [i + 1]: `C(${r},${i + 1})` } });
        }

        push({ say: `Done in ${k} round${k === 1 ? '' : 's'}: $\\binom{${r}}{${c}} = ${ans}$.`, vars: { r, c, ans }, pseudoLine: 5, cppLine: 10, found: [items.length - 1], special: { [items.length - 1]: `C(${r},${c})` }, result: ans });
        return steps;
      }
    }
  ],
  slips: [
    'Computing `r!`, `c!` and `(r - c)!` separately, which overflows 64-bit numbers from $r = 21$ even when the answer is small.',
    'Writing `ans *= (r - i) / (i + 1)`, where the division happens first and drops the remainder.',
    'Forgetting `k = min(c, r - c)` and doing $r - 1$ rounds when $\\binom{r}{r - 1}$ needs only $1$.'
  ],
  quiz: [
    {
      q: 'What is the answer for $r = 3$, $c = 5$?',
      choices: [
        { text: '$1$', why: '1 is the value at the ends of a row, not outside it.' },
        { text: '$0$', why: 'There is no place 5 in row 3, and the guard returns 0.', right: true },
        { text: '$10$', why: 'That is the value for r = 5, c = 3.' }
      ]
    },
    {
      q: 'What is $\\binom{9}{0}$, and how many loop rounds does it take?',
      choices: [
        { text: '$0$, with no rounds', why: 'There is exactly one way to choose nothing.' },
        { text: '$9$, with one round', why: 'That is the value of the next place in the row.' },
        { text: '$1$, with no rounds', why: 'k is 0, so ans stays at its starting value 1.', right: true }
      ]
    },
    {
      q: 'You know $\\binom{8}{3} = 56$. What is $\\binom{8}{5}$?',
      choices: [
        { text: '$112$', why: 'The row is mirrored, not doubled.' },
        { text: '$56$', why: 'Choosing 5 of 8 is the same as leaving out 3.', right: true },
        { text: '$40$', why: 'Swapping 3 for 5 does not multiply by 5.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\min(c, r - c))$',
    timeExplain: 'The loop runs as many times as the smaller of $c$ and $r - c$. Building the triangle takes $O(r^2)$.',
    space: '$O(1)$',
    spaceExplain: 'The direct way keeps only `k`, `ans` and `i`. Building the triangle needs $O(r^2)$ memory.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pascals-triangle-iii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascals-triangle-first-n-rows'
  }
};
