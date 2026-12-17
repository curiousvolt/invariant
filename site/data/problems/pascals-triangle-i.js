import { L, box, dot, travel, label } from '../../js/art.js';

export default {
  slug: 'pascals-triangle-i',
  topic: 'arrays',
  title: "Pascal's Triangle I",
  summary: 'Build the first $n$ rows of Pascal\'s triangle. Each row starts and ends with $1$, and every number inside is the sum of the two just above it.',
  defaultInput: 5,
  makeInput() {
    return 3 + Math.floor(Math.random() * 4);
  },
  expected(numRows) {
    const tri = [];
    for (let r = 0; r < numRows; r++) {
      const row = new Array(r + 1).fill(1);
      for (let c = 1; c < r; c++) {
        row[c] = tri[r - 1][c - 1] + tri[r - 1][c];
      }
      tri.push(row);
    }
    return tri;
  },
  art: {
    // Shows: a 4-row centered pyramid where two blue parent cells add down into one sage child cell
    why:
      box(98, 12, 24, 20, 'sage') +
      label(110, 26, '1') +
      box(82, 36, 24, 20, 'sage') +
      box(114, 36, 24, 20, 'sage') +
      label(94, 50, '1') +
      label(126, 50, '1') +
      box(66, 60, 24, 20, 'blue') +
      box(98, 60, 24, 20, 'blue') +
      box(130, 60, 24, 20, 'sage') +
      label(78, 74, '1') +
      label(110, 74, '2') +
      label(142, 74, '1') +
      box(50, 86, 24, 20, 'sage') +
      box(82, 86, 24, 20, 'clay') +
      box(114, 86, 24, 20, 'sage') +
      box(146, 86, 24, 20, 'sage') +
      label(62, 100, '1') +
      label(94, 100, '3') +
      label(126, 100, '3') +
      label(158, 100, '1') +
      L('M78 80L94 86M110 80L94 86') +
      label(110, 122, '1 + 2 = 3 below'),
    // Shows: branching left/right paths down a pegboard where counts at each peg match Pascal's triangle
    story:
      dot(110, 18, 'blue', 4) +
      dot(90, 42, 'sage', 4) +
      dot(130, 42, 'sage', 4) +
      dot(70, 66, 'sage', 4) +
      dot(110, 66, 'clay', 4) +
      dot(150, 66, 'sage', 4) +
      dot(50, 90, 'sage', 4) +
      dot(90, 90, 'sage', 4) +
      dot(130, 90, 'sage', 4) +
      dot(170, 90, 'sage', 4) +
      L('M110 18L90 42L70 66L50 90M110 18L130 42L150 66L170 90M90 42L110 66L90 90M130 42L110 66L130 90', 'stroke-dasharray="2 2"') +
      label(110, 114, 'paths to each peg'),
    // Shows: rows 0..3 with their row sums (1, 2, 4, 8) leading to a ? for row 10
    guess:
      box(24, 18, 44, 20, 'sage') +
      label(46, 32, 'sum 1') +
      box(24, 44, 62, 20, 'sage') +
      label(55, 58, 'sum 2') +
      box(24, 70, 82, 20, 'sage') +
      label(65, 84, 'sum 4') +
      L('M114 54H138') +
      box(138, 38, 66, 32, 'sand') +
      label(171, 58, 'row 10: ?') +
      dot(114, 54, 'blue') +
      label(110, 114, 'look at the pattern')
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](int n) {',
    '    vector<vector<int>> tri;',
    '    for (int r = 0; r < n; ++r) {',
    '      vector<int> row(r + 1, 1);',
    '      for (int c = 1; c < r; ++c) row[c] = tri[r - 1][c - 1] + tri[r - 1][c];',
    '      tri.push_back(row);',
    '    }',
    '    return tri;',
    '  };',
    '  for (int n = 0; n <= 20; ++n) {',
    '    if (generate(n) != ref(n)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Simple addition builds a table that answers "how many ways can I choose?".',
    uses: [
      { title: 'Counting choices and routes', detail: 'Row $r$, place $c$ (both counted from $0$) is the number of ways to choose $c$ things out of $r$. It is written $\\binom{r}{c}$.' },
      { title: 'Expanding brackets', detail: 'Row $4$ is $1, 4, 6, 4, 1$. These are the numbers you get when you multiply out $(a + b)^4$.' }
    ]
  },
  story: {
    title: 'Why the adding works',
    text: 'To choose $c$ things from $r$, look at the last thing. Either you take it, and choose $c - 1$ from the others, or you leave it, and choose all $c$ from the others. Adding those two counts is exactly adding the two numbers above.'
  },
  guessFirst: {
    question: 'In Pascal\'s triangle, rows $0$, $1$ and $2$ are [1], [1, 1] and [1, 2, 1]. Their totals are $1$, $2$ and $4$. A friend bets you the total of row $10$. What should you say?',
    choices: [
      '$100$',
      '$1{,}024$',
      '$55$'
    ],
    correctIndex: 1,
    explanation: 'Every number is used twice in the row below: once on the left and once on the right. So each total is double the one before, and row $10$ totals $2^{10} = 1{,}024$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'row-addition',
      name: 'Add previous row',
      wasteful: null,
      idea: 'Build the rows from the top. Start each row as all ones, then set every inside place `c` to the sum of the two numbers above it in the previous row.',
      hasCallStack: false,
      pseudo: [
        'tri = []',
        'for r from 0 to numRows - 1:',
        '  row = array of (r + 1) ones',
        '  for c from 1 to r - 1:',
        '    row[c] = tri[r - 1][c - 1] + tri[r - 1][c]',
        '  append row to tri',
        'return tri'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> generate(int numRows) {',
        '    vector<vector<int>> tri;',
        '    for (int r = 0; r < numRows; ++r) {',
        '        vector<int> row(r + 1, 1);',
        '        for (int c = 1; c < r; ++c) {',
        '            row[c] = tri[r - 1][c - 1] + tri[r - 1][c];',
        '        }',
        '        tri.push_back(row);',
        '    }',
        '    return tri;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have written a row of the triangle on paper. How do you get the next one without any formula?',
          answer: 'Put a `1` at each end, and add each pair of neighbours from the row above.',
          choices: [
            { text: 'Add neighbouring pairs, with $1$ at the ends', why: 'Each new number comes from the two above it.', right: true },
            { text: 'Double every number of the row above', why: 'The row would not get any longer.' },
            { text: 'Add $1$ to each number above', why: 'That does not give the triangle.' }
          ],
          code: [
            'build each row with 1s on the edges and sums of upper pairs inside'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many rows do you make if `numRows` is `5`?',
          answer: 'Five rows, `r` from `0` to `4`.',
          choices: [
            { text: 'Rows $0$ to $4$', why: 'That is five rows, counting from 0.', right: true },
            { text: 'Rows $1$ to $4$', why: 'The top row would be missing.' },
            { text: 'Rows $0$ to $5$', why: 'That makes six rows.' }
          ],
          code: [
            'for r from 0 to numRows - 1:',
            '  build row r with r + 1 entries',
            '  append row to tri'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Row `r` has places `0` to `r`. Which of them need adding up?',
          answer: 'Only the inside ones: `c` from `1` to `r - 1`. The ends stay `1`.',
          choices: [
            { text: 'Places $1$ to $r - 1$', why: 'The two ends already hold 1.', right: true },
            { text: 'Places $0$ to $r$', why: 'The end places have only one number above them.' },
            { text: 'Places $1$ to $r$', why: 'Place r has nothing directly above it on the right.' }
          ],
          code: [
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    fill row[c] from row r - 1',
            '  append row to tri'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'To build row `r`, what must you still have?',
          answer: 'The rows made so far, in `tri`, so that row `r - 1` can be read.',
          choices: [
            { text: 'The finished rows, starting with `tri = []`', why: 'The row above is needed for every new number.', right: true },
            { text: 'Only the number just written', why: 'Two numbers from the row above are needed.' },
            { text: 'Only the value of `r`', why: 'That tells the length, not the numbers above.' }
          ],
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    fill row[c] from row r - 1',
            '  append row to tri'
          ],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'You want `row[c]`. Which two numbers of the row above make it?',
          answer: 'Those at `c - 1` and `c`: `row[c] = tri[r - 1][c - 1] + tri[r - 1][c]`.',
          choices: [
            { text: 'Places $c - 1$ and $c$', why: 'These are the two just above, on the left and right.', right: true },
            { text: 'Places $c - 1$ and $c + 1$', why: 'Those two skip the number in between.' },
            { text: 'Places $c$ and $c + 1$', why: 'That pair sits one step too far right.' }
          ],
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    row[c] = tri[r - 1][c - 1] + tri[r - 1][c]',
            '  append row to tri'
          ],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Rows `0` and `1` have no inside places. How does the code cope?',
          answer: 'The inner loop from `1` to `r - 1` runs zero times, so nothing above is read.',
          choices: [
            { text: 'The inner loop simply does not run', why: 'Its start is already past its end.', right: true },
            { text: 'They need a special `if` of their own', why: 'The loop bounds already handle them.' },
            { text: 'They read from the last row instead', why: 'The loop body never runs for them.' }
          ],
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = array of (r + 1) ones',
            '  for c from 1 to r - 1:',
            '    row[c] = tri[r - 1][c - 1] + tri[r - 1][c]',
            '  append row to tri',
            'return tri'
          ],
          added: [6]
        }
      ],
      generateSteps(numRows) {
        const tri = [];
        const gridRows = [];
        const done = [];
        const steps = [];
        const push = (rows, active, o) => steps.push({ items: [], grid: { rows: rows.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push([], [], { say: `Build the first ${numRows} rows, starting from row 0.`, vars: { numRows }, pseudoLine: 0, cppLine: 4 });

        for (let r = 0; r < numRows; r++) {
          const row = new Array(r + 1).fill(1);
          const gRow = row.map((val, c) => ({ id: `p-${r}-${c}`, val }));
          gridRows.push(gRow);
          push(gridRows, r === 0 ? [[0, 0]] : [[r, 0], [r, r]], { say: r === 0 ? 'Row 0 is a single 1.' : `Row ${r} starts as ${r + 1} ones. The two ends are final.`, vars: { numRows, r }, pseudoLine: [1, 2], cppLine: [5, 6] });
          done.push([r, 0]);
          if (r > 0) done.push([r, r]);

          for (let c = 1; c < r; c++) {
            const a = tri[r - 1][c - 1];
            const b = tri[r - 1][c];
            if (asks < 3) {
              asks++;
              const k = asks % 3;
              const list = [
                { text: `Add the two numbers just above: ${a} and ${b}`, why: 'Every inside number is the sum of its two upper neighbours.', right: true },
                { text: `Copy the number up and to the right: ${b}`, why: 'One parent is not enough. Both are added.' },
                { text: `Add the place number ${c} to the row number ${r}`, why: 'The triangle is built from numbers above, not from positions.' }
              ];
              push(gridRows, [[r, c]], { say: `Row ${r}, place ${c} still shows its starting 1.`, ask: { q: `How do you get the real number for row ${r}, place ${c}?`, choices: list.slice(k).concat(list.slice(0, k)) }, vars: { numRows, r, c }, pseudoLine: 3, cppLine: 7 });
            }
            row[c] = a + b;
            gRow[c] = { id: `p-${r}-${c}`, val: row[c] };
            push(gridRows, [[r - 1, c - 1], [r - 1, c], [r, c]], { say: `Row ${r}, place ${c}: $${a} + ${b} = ${row[c]}$.`, vars: { numRows, r, c, val: row[c] }, pseudoLine: [3, 4], cppLine: [7, 8], note: `tri[${r}][${c}] = ${a} + ${b} = ${row[c]}` });
            done.push([r, c]);
          }
          tri.push(row);
        }

        push(gridRows, [], { say: `All ${numRows} rows are ready.`, vars: { numRows }, pseudoLine: 6, cppLine: 12, result: tri });
        return steps;
      }
    },
    {
      id: 'binomial-formula',
      name: 'Row-by-row multiplier',
      wasteful: 'The adding way cannot start row r until row r - 1 is finished, while each row can be worked out from its row number alone.',
      idea: 'Make each row on its own. Start with `val = 1`, and for each place `c` from `1` to `r`, multiply `val` by `(r - c + 1)` and then divide by `c`.',
      hasCallStack: false,
      pseudo: [
        'tri = []',
        'for r from 0 to numRows - 1:',
        '  row = [1]',
        '  val = 1',
        '  for c from 1 to r:',
        '    val = val * (r - c + 1) / c',
        '    append val to row',
        '  append row to tri',
        'return tri'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> generate(int numRows) {',
        '    vector<vector<int>> tri;',
        '    for (int r = 0; r < numRows; ++r) {',
        '        vector<int> row = {1};',
        '        long long val = 1;',
        '        for (int c = 1; c <= r; ++c) {',
        '            val = val * (r - c + 1) / c;',
        '            row.push_back(static_cast<int>(val));',
        '        }',
        '        tri.push_back(row);',
        '    }',
        '    return tri;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Someone asks for row $20$ only. Can you write it from left to right without the rows above?',
          answer: 'You can: each number is the one before it, times a fraction that changes along the row.',
          choices: [
            { text: 'Get each number from the one on its left', why: 'A simple multiply and divide links neighbours in a row.', right: true },
            { text: 'Copy it from the middle outwards', why: 'You still need the values themselves.' },
            { text: 'Guess it from the length of the row', why: 'The length alone does not give the numbers.' }
          ],
          code: [
            'for each row r, start at 1 and step across using val = val * (r - c + 1) / c'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Using this method, which rows do you have to make for the triangle?',
          answer: 'All of `r = 0` to `numRows - 1`, each one by itself.',
          choices: [
            { text: 'Every row, each on its own', why: 'The answer needs all rows, but none depends on another.', right: true },
            { text: 'Only the last row', why: 'The task asks for the whole triangle.' },
            { text: 'Every second row', why: 'Each row is part of the answer.' }
          ],
          code: [
            'for r from 0 to numRows - 1:',
            '  generate row r independently',
            '  append row to tri'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Row `r` starts with `1`. For which places `c` do you compute a new value?',
          answer: 'From `1` to `r`, including the last place.',
          choices: [
            { text: 'Places $1$ to $r$', why: 'The formula also produces the closing 1.', right: true },
            { text: 'Places $0$ to $r$', why: 'Place 0 is already set, and dividing by 0 fails.' },
            { text: 'Places $1$ to $r - 1$', why: 'The closing 1 would be missing.' }
          ],
          code: [
            'for r from 0 to numRows - 1:',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What gets reset at the start of each row?',
          answer: '`row = [1]` and `val = 1`. The list `tri` is created once.',
          choices: [
            { text: '`row` and `val`', why: 'Each row begins again at 1.', right: true },
            { text: '`tri`, `row` and `val`', why: 'Resetting tri would throw away finished rows.' },
            { text: '`val` only', why: 'Each row needs its own new list.' }
          ],
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = [1]',
            '  val = 1',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri'
          ],
          added: [0, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is it `val * (r - c + 1) / c` and not `val * ((r - c + 1) / c)`?',
          answer: 'Dividing first can leave a fraction that integer division cuts off. Multiplying first always divides exactly.',
          choices: [
            { text: 'Multiplying first divides exactly', why: 'The result is the next number in the row, which is whole.', right: true },
            { text: 'Both give the same in C++', why: 'Integer division drops the remainder, so they differ.' },
            { text: 'It only matters for speed', why: 'The values themselves would be wrong.' }
          ],
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = [1]',
            '  val = 1',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri'
          ],
          added: [5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What can go wrong in the middle of the calculation for large rows?',
          answer: '`val * (r - c + 1)` can pass the `int` limit before the division, so `val` is `long long`.',
          choices: [
            { text: 'The product can overflow an `int`', why: 'It is bigger than the final number until you divide.', right: true },
            { text: 'The loop divides by zero', why: 'c starts at 1.' },
            { text: 'Row $0$ reads outside the list', why: 'The loop does not run for row 0.' }
          ],
          code: [
            'tri = []',
            'for r from 0 to numRows - 1:',
            '  row = [1]',
            '  val = 1',
            '  for c from 1 to r:',
            '    val = val * (r - c + 1) / c',
            '    append val to row',
            '  append row to tri',
            'return tri'
          ],
          added: [8]
        }
      ],
      generateSteps(numRows) {
        const tri = [];
        const gridRows = [];
        const done = [];
        const steps = [];
        const push = (rows, active, o) => steps.push({ items: [], grid: { rows: rows.map((row) => row.map((cell) => ({ ...cell }))), active, done: done.map((p) => [...p]) }, active: [], compare: [], swapping: [], sorted: [], special: {}, ...o });
        let asks = 0;

        push([], [], { say: `Make ${numRows} rows. In each row, every number comes from the one on its left.`, vars: { numRows }, pseudoLine: 0, cppLine: 4 });

        for (let r = 0; r < numRows; r++) {
          const row = [1];
          let val = 1;
          const gRow = [{ id: `b-${r}-0`, val: 1 }];
          gridRows.push(gRow);
          push(gridRows, [[r, 0]], { say: `Row ${r} starts with 1.`, vars: { numRows, r, c: 0, val: 1 }, pseudoLine: [2, 3], cppLine: [6, 7] });
          done.push([r, 0]);

          for (let c = 1; c <= r; c++) {
            const prev = val;
            const top = r - c + 1;
            if (asks < 3 && r >= 2) {
              asks++;
              const k = asks % 3;
              const list = [
                { text: `Multiply by r − c + 1 (${top}), then divide by c (${c})`, why: 'This is the step that links neighbours in a row.', right: true },
                { text: `Multiply by c (${c}), then divide by r − c + 1 (${top})`, why: 'The fraction is upside down.' },
                { text: 'Add the number on the left to itself', why: 'Doubling does not follow the row.' }
              ];
              push(gridRows, [[r, c - 1]], { say: `Row ${r} so far ends in ${prev}. Next is place ${c}.`, ask: { q: `Which rule takes you from ${prev} to the next number in row ${r}?`, choices: list.slice(k).concat(list.slice(0, k)) }, vars: { numRows, r, c, val: prev }, pseudoLine: 4, cppLine: 8 });
            }
            val = Math.round((val * top) / c);
            row.push(val);
            gRow.push({ id: `b-${r}-${c}`, val });
            push(gridRows, [[r, c]], { say: `Row ${r}, place ${c}: $${prev} \\times \\frac{${top}}{${c}} = ${val}$.`, vars: { numRows, r, c, val }, pseudoLine: [5, 6], cppLine: [9, 10], note: `${prev} * ${top} / ${c} = ${val}` });
            done.push([r, c]);
          }
          tri.push(row);
        }

        push(gridRows, [], { say: `All ${numRows} rows are ready.`, vars: { numRows }, pseudoLine: 8, cppLine: 14, result: tri });
        return steps;
      }
    }
  ],
  slips: [
    'In the multiplier way, writing `val *= (r - c + 1) / c` in C++. The division happens first and drops the remainder. Multiply first.',
    'Starting the inner loop at `c = 0` instead of `c = 1`, which reads outside the row above.',
    'Using `c <= r` instead of `c < r` in the adding way, which reads past the end of the row above.'
  ],
  quiz: [
    {
      q: 'Row $3$ is [1, 3, 3, 1]. What is row $4$?',
      choices: [
        { text: '$[1, 4, 6, 4, 1]$', why: 'Add each neighbouring pair and put a 1 at both ends.', right: true },
        { text: '$[1, 6, 6, 6, 1]$', why: 'Each inside number uses its own pair above.' },
        { text: '$[1, 4, 4, 1]$', why: 'There must be five numbers, with 3 + 3 in the middle.' }
      ]
    },
    {
      q: 'You ask for `numRows = 0`. What comes back?',
      choices: [
        { text: 'An empty list of rows', why: 'The outer loop runs zero times.', right: true },
        { text: 'A list holding the row [1]', why: 'That is the answer for numRows = 1.' },
        { text: 'A crash from reading row $-1$', why: 'The loop never starts, so nothing is read.' }
      ]
    },
    {
      q: 'How many numbers are there in the first $6$ rows altogether?',
      choices: [
        { text: '$21$', why: 'The rows hold 1, 2, 3, 4, 5 and 6 numbers.', right: true },
        { text: '$32$', why: 'That is the total of the values in row 5, not how many numbers there are.' },
        { text: '$36$', why: 'That counts every row as 6 numbers long.' }
      ]
    }
  ],
  history: 'This triangle was known long before Blaise Pascal, in India, Persia and China. In China it is often named after Yang Hui, a mathematician of the 13th century. Pascal wrote a whole treatise about it, printed in 1665.',
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'There are about $\\frac{n^2}{2}$ numbers in $n$ rows, and each takes one small calculation.',
    space: '$O(1)$ extra',
    spaceExplain: 'Apart from the triangle you return, only a few loop variables are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/pascals-triangle-i',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/multi-dimensional-arrays/pascals-triangle-first-n-rows'
  }
};
