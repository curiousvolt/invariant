// Bars as columns of cells. from..to and high mark a rectangle.
const picture = (heights, rect) => {
  const top = Math.max(1, ...heights);
  const rows = Array.from({ length: top }, (_, r) => heights.map((h) => (h >= top - r ? '■' : ' ')));
  const active = [];
  if (rect) for (let c = rect.from; c <= rect.to; c++) for (let h = 1; h <= rect.high; h++) active.push([top - h, c]);
  return { rows, active };
};

// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'largest-rectangle-in-a-histogram',
  topic: 'stacks-queues',
  title: 'Largest rectangle in a histogram',
  summary: 'Bars of width $1$ stand side by side, and the list gives their heights. Find the area of the largest rectangle that fits inside the bars.',
  defaultInput: { heights: [2, 1, 5, 6, 2, 3] },
  extraInputs: [{ heights: [4] }, { heights: [3, 3, 3] }, { heights: [1, 2, 3] }, { heights: [3, 0, 2] }],
  makeInput() {
    return { heights: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 6)) };
  },
  expected({ heights }) {
    // for every height, the longest run of bars that are at least as high
    let best = 0;
    for (const h of heights) {
      let run = 0;
      for (const x of heights) {
        run = x >= h ? run + 1 : 0;
        best = Math.max(best, run * h);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int best = 0;',
    '    for (int h : a) { int run = 0; for (int x : a) { run = x >= h ? run + 1 : 0; if (run * h > best) best = run * h; } }',
    '    return best;',
    '  };',
    '  if (largestRectangle({2, 1, 5, 6, 2, 3}) != 10 || largestRectangle({3, 5, 1, 7, 5, 9}) != 15) return 1;',
    '  vector<vector<int>> fixed = {{}, {0}, {7}, {2, 2, 2}, {1, 2, 3, 4, 5}, {5, 4, 3, 2, 1}, {3, 0, 3}, vector<int>(1500, 10000)};',
    '  for (auto& a : fixed) if (largestRectangle(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 30);',
    '    for (int& x : a) x = rand() % 12;',
    '    if (largestRectangle(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The best rectangle is always as high as one of its bars. So only $n$ rectangles have to be measured.',
    uses: [
      { title: 'A poster on a skyline', detail: 'What is the largest rectangular banner that fits on a row of houses of different heights?' },
      { title: 'Free areas in a plan', detail: 'The largest empty rectangle in a floor plan or on a circuit board is found row by row with this task.' }
    ]
  },
  story: {
    title: 'Each bar asks: how wide can I get?',
    text: 'Take a bar and make a rectangle of its full height. Stretch it to the left and right as long as the bars there are at least as high. It stops at the first lower bar on each side. So once again you need the nearest smaller number on both sides, as in "Next Smaller Element". The stack keeps the bars that can still grow to the right. When a lower bar comes, the higher ones are measured and taken off.'
  },
  guessFirst: {
    question: 'The heights are $[4, 1, 4]$. What is the area of the largest rectangle?',
    choices: ['$8$', '$3$', '$4$'],
    correctIndex: 2,
    explanation: 'The bar in the middle is only $1$ high, so the two tall bars cannot be joined. One tall bar alone gives $4$, and the low row of width $3$ gives only $3$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'every-stretch',
      name: 'Try every stretch of bars',
      wasteful: null,
      idea: 'Fix the left end and move the right end. The height of the rectangle is that of the lowest bar in the stretch.',
      hasCallStack: false,
      pseudo: [
        'procedure largestRectangle(heights):',
        '  n = length of heights',
        '  best = 0',
        '  for i from 0 to n - 1:',
        '    low = heights[i]',
        '    for j from i to n - 1:',
        '      low = min(low, heights[j])',
        '      best = max(best, low * (j - i + 1))',
        '  return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int largestRectangle(vector<int> heights) {',
        '    int n = static_cast<int>(heights.size());',
        '    int best = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        int low = heights[i];',
        '        for (int j = i; j < n; ++j) {',
        '            low = min(low, heights[j]);',
        '            best = max(best, low * (j - i + 1));',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A rectangle covers the bars with heights $5$, $3$ and $4$. How high can it be?',
          answer: '$3$, as high as the lowest of them.',
          choices: [
            { text: '$3$', why: 'Any higher, and it would stick out above the lowest bar.', right: true },
            { text: '$4$, the mean', why: 'Over the bar of height $3$ it would hang in the air.' },
            { text: '$5$', why: 'Two of the bars are lower.' }
          ],
          code: ['for each stretch of bars: width times the lowest bar'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you go through all stretches?',
          answer: 'Every left end with every right end from there on.',
          choices: [
            { text: 'Every left end with every right end', why: 'Two loops, one inside the other.', right: true },
            { text: 'Every bar once', why: 'That would only try single bars.' },
            { text: 'Every width once', why: 'The same width can stand in many places.' }
          ],
          code: ['for each left end i:', '  for each right end j from i on:', '    measure the rectangle from i to j'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The stretch goes from $i$ to $j$, both included. How wide is it?',
          answer: '`j - i + 1`.',
          choices: [
            { text: '`j - i + 1`', why: 'For $i = j$ this gives $1$, a single bar.', right: true },
            { text: '`j - i`', why: 'For a single bar this would be $0$.' },
            { text: '`j`', why: 'That is right only by chance.' }
          ],
          code: ['for each left end i:', '  for each right end j from i on:', '    update the lowest bar', '    area = low * (j - i + 1)'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep besides the two ends?',
          answer: 'The lowest bar of the stretch and the best area so far.',
          choices: [
            { text: 'The lowest bar and the best area', why: 'Both are updated with one comparison.', right: true },
            { text: 'The list of all areas', why: 'Only the largest one is asked for.' },
            { text: 'The highest bar', why: 'It does not limit the rectangle.' }
          ],
          code: ['n = length of heights', 'best = 0', 'for i from 0 to n - 1:', '  low = heights[i]', '  for j from i to n - 1:', '    update low', '    keep the larger one of best and low * (j - i + 1)', 'return best'],
          added: [0, 1, 2, 3, 4, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'A new bar makes the stretch wider but the rectangle lower. Is the area larger now?',
          answer: 'It can be either way, so compare it with the best each time.',
          choices: [
            { text: 'Either is possible, so compare', why: '`max` keeps the larger one.', right: true },
            { text: 'It is always larger', why: 'A very low bar can make it much smaller.' },
            { text: 'It is always smaller, so stop', why: 'A long low rectangle can be the best one.' }
          ],
          code: ['n = length of heights', 'best = 0', 'for i from 0 to n - 1:', '  low = heights[i]', '  for j from i to n - 1:', '    low = min(low, heights[j])', '    best = max(best, low * (j - i + 1))', 'return best'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One bar has height $0$. What happens to stretches that contain it?',
          answer: 'Their area is $0$. They never win, and nothing special is needed.',
          choices: [
            { text: 'Their area is $0$', why: 'The lowest bar is $0$, so the product is $0$.', right: true },
            { text: 'The bar has to be skipped', why: 'Then the bars beside it would be joined, although there is a gap.' },
            { text: 'The walk has to stop there', why: 'It could, but the result is the same without that.' }
          ],
          code: ['procedure largestRectangle(heights):', '  n = length of heights', '  best = 0', '  for i from 0 to n - 1:', '    low = heights[i]', '    for j from i to n - 1:', '      low = min(low, heights[j])', '      best = max(best, low * (j - i + 1))', '  return best'],
          added: [0]
        }
      ],
      generateSteps({ heights }) {
        const n = heights.length;
        const steps = [];
        let best = 0;
        let asks = 0;
        const push = (o, rect = null) => steps.push({ items: heights.map((val, id) => ({ id, val })), grid: asTiles(picture(heights, rect)), ...o });
        push({ say: 'The tiles show the heights, and the picture shows the bars.', vars: { n, best }, pseudoLine: [1, 2], cppLine: [5, 6] });
        for (let i = 0; i < n; i++) {
          let low = heights[i];
          let top = { area: -1 };
          for (let j = i; j < n; j++) {
            low = Math.min(low, heights[j]);
            const area = low * (j - i + 1);
            if (area > top.area) top = { area, from: i, to: j, high: low };
          }
          if (asks < 2 && n - i >= 3) {
            asks++;
            const j = i + 2;
            const three = heights.slice(i, j + 1);
            const right = 3 * Math.min(...three);
            const wrong = [3 * Math.max(...three), three.reduce((a, b) => a + b, 0), right + 1, right + 2].filter((v, k, all) => v !== right && all.indexOf(v) === k).slice(0, 2);
            push({
              say: `The left end is at position ${i}. Look first at the three bars from there on.`,
              ask: { q: `The bars at positions ${i} to ${j} have the heights ${three.join(', ')}. What is the area of the largest rectangle that covers all three?`, choices: [
                { text: `${right}`, why: `Width 3 times the lowest bar, ${Math.min(...three)}.`, right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: v === 3 * Math.max(...three) ? 'That uses the highest bar. The rectangle would stick out above the others.' : v === three.reduce((a, b) => a + b, 0) ? 'That is the area of the bars themselves, not of a rectangle.' : 'Multiply the width 3 by the lowest bar.' }))
              ] },
              vars: { n, i, best }, pseudoLine: [3, 4], cppLine: [7, 8], active: [i], range: [i, j]
            });
          }
          const more = top.area > best;
          best = Math.max(best, top.area);
          push({ say: `Of all stretches that begin at position ${i}, the one up to position ${top.to} is best: ${top.high} · ${top.to - i + 1} = ${top.area}. ${more ? 'That is a new record.' : `The record stays ${best}.`}`, vars: { n, i, best }, pseudoLine: [5, 6, 7], cppLine: [9, 10, 11], active: [i], range: [i, top.to] }, top);
        }
        push({ say: `The largest rectangle has the area ${best}.`, vars: { n, best }, pseudoLine: 8, cppLine: 14, result: best });
        return steps;
      }
    },
    {
      id: 'growing-bars',
      name: 'A stack of bars that can still grow',
      wasteful: 'Most stretches are far from the best. A rectangle is worth measuring only when it cannot be made wider without getting lower.',
      idea: 'Keep positions on a stack, with heights that rise towards the top. When a bar comes that is not higher, the top cannot grow any further to the right: measure it from the bar below it on the stack to the new one, and take it off.',
      hasCallStack: false,
      pseudo: [
        'procedure largestRectangle(heights):',
        '  n = length of heights',
        '  best = 0',
        '  stack = empty list',
        '  for i from 0 to n:',
        '    while stack is not empty and (i == n or heights[stack[length of stack - 1]] >= heights[i]):',
        '      high = heights[stack[length of stack - 1]]',
        '      stack.pop_back()',
        '      left = -1',
        '      if stack is not empty:',
        '        left = stack[length of stack - 1]',
        '      best = max(best, high * (i - left - 1))',
        '    append i to stack',
        '  return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <stack>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int largestRectangle(vector<int> heights) {',
        '    int n = static_cast<int>(heights.size());',
        '    int best = 0;',
        '    stack<int> open;',
        '    for (int i = 0; i <= n; ++i) {',
        '        while (!open.empty() && (i == n || heights[open.top()] >= heights[i])) {',
        '            int high = heights[open.top()];',
        '            open.pop();',
        '            int left = -1;',
        '            if (!open.empty()) {',
        '                left = open.top();',
        '            }',
        '            best = max(best, high * (i - left - 1));',
        '        }',
        '        open.push(i);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Why is the best rectangle exactly as high as one of the bars it covers?',
          answer: 'If it were lower than all of them, you could raise it and gain area.',
          choices: [
            { text: 'Otherwise it could be raised', why: 'It is stopped by its lowest bar. So trying each bar as the lowest one is enough.', right: true },
            { text: 'Because the heights are whole numbers', why: 'It is true for any heights.' },
            { text: 'Because the highest bar is always in it', why: 'The highest bar is often left out.' }
          ],
          code: ['for each bar: the widest rectangle of its full height'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You walk from left to right. When can you measure the rectangle of a bar?',
          answer: 'When the first bar comes that is not higher. Before that, the rectangle can still grow.',
          choices: [
            { text: 'When a bar comes that is not higher', why: 'Then the right border is known.', right: true },
            { text: 'As soon as you see the bar', why: 'Higher bars may follow and make it wider.' },
            { text: 'When a higher bar comes', why: 'A higher bar does not stop it.' }
          ],
          code: ['for each position i:', '  measure all open bars that are not lower than bar i', '  i is open from now on'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A bar is taken off. The first lower bar to its left is at `left`, and the new bar is at `i`. How wide is its rectangle?',
          answer: '`i - left - 1`: everything strictly between the two.',
          choices: [
            { text: '`i - left - 1`', why: 'Both borders are outside.', right: true },
            { text: '`i - left`', why: 'That counts one of the borders.' },
            { text: '`i - left + 1`', why: 'That counts both borders.' }
          ],
          code: ['for each position i:', '  while the newest open bar is not lower than bar i:', '    take it off; left = the open bar below it', '    measure its height times (i - left - 1)', '  i is open from now on'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Bars between `left` and the measured one are not on the stack any more. Does the rectangle still cover them?',
          answer: 'It does. They were taken off because they were at least as high.',
          choices: [
            { text: 'It covers them, they were at least as high', why: 'Only bars that are not lower are ever taken off by it.', right: true },
            { text: 'It leaves them out', why: 'They are high enough, so they make it wider.' },
            { text: 'There are no such bars', why: 'In $[2, 5, 3, 1]$ the $5$ is gone when the $3$ is measured.' }
          ],
          code: ['n = length of heights', 'best = 0', 'stack = empty list', 'for each position i:', '  while the top of the stack is not lower than bar i:', '    high = heights[stack[length of stack - 1]]', '    stack.pop_back()', '    left = -1', '    if stack is not empty:', '      left = stack[length of stack - 1]', '    best = max(best, high * (i - left - 1))', '  append i to stack', 'return best'],
          added: [0, 1, 2, 5, 6, 7, 8, 9, 10, 11, 12]
        },
        {
          label: '5. The decision (condition)',
          question: 'Two bars of equal height stand side by side. With `>=`, the first is measured too early, with a width that is too small. Is the answer still right?',
          answer: 'It is. The second one reaches back over the first and gets the full width.',
          choices: [
            { text: 'It is, the last of the equal bars gets the full width', why: 'Its left border lies before all of them.', right: true },
            { text: 'It is wrong, use `>`', why: '`>` works too, but `>=` is not wrong.' },
            { text: 'It is right only if the bars are at the end', why: 'It holds everywhere.' }
          ],
          code: ['n = length of heights', 'best = 0', 'stack = empty list', 'for i from 0 to n:', '  while stack is not empty and (i == n or heights[stack[length of stack - 1]] >= heights[i]):', '    high = heights[stack[length of stack - 1]]', '    stack.pop_back()', '    left = -1', '    if stack is not empty:', '      left = stack[length of stack - 1]', '    best = max(best, high * (i - left - 1))', '  append i to stack', 'return best'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The stack is empty after a bar has been taken off. Why is `left` then $-1$?',
          answer: 'No bar to the left is lower. The rectangle begins at position $0$, just after $-1$.',
          choices: [
            { text: 'So that the width counts from position $0$', why: '`i - (-1) - 1` is `i`, all bars before `i`.', right: true },
            { text: 'So that the width becomes $0$', why: 'It becomes `i`, which is as wide as possible.' },
            { text: 'To mark a mistake', why: 'It is an ordinary case: the lowest bar so far.' }
          ],
          code: ['procedure largestRectangle(heights):', '  n = length of heights', '  best = 0', '  stack = empty list', '  for i from 0 to n:', '    while stack is not empty and (i == n or heights[stack[length of stack - 1]] >= heights[i]):', '      high = heights[stack[length of stack - 1]]', '      stack.pop_back()', '      left = -1', '      if stack is not empty:', '        left = stack[length of stack - 1]', '      best = max(best, high * (i - left - 1))', '    append i to stack', '  return best'],
          added: [0]
        }
      ],
      generateSteps({ heights }) {
        const n = heights.length;
        const stack = [];
        const steps = [];
        let best = 0;
        let asks = 0;
        const push = (o, rect = null) => steps.push({
          items: heights.map((val, id) => ({ id, val })),
          grid: asTiles(picture(heights, rect)),
          trays: [{ label: 'open bars, newest last', items: stack.map((i) => ({ id: `o${i}`, val: heights[i] })), active: stack.length ? [stack.length - 1] : [] }],
          ...o
        });
        push({ say: 'No bar is open yet.', vars: { n, best }, pseudoLine: [1, 2, 3], cppLine: [6, 7, 8] });
        for (let i = 0; i <= n; i++) {
          while (stack.length && (i === n || heights[stack[stack.length - 1]] >= heights[i])) {
            const j = stack.pop();
            const high = heights[j];
            const left = stack.length ? stack[stack.length - 1] : -1;
            const width = i - left - 1;
            const here = i < n ? [i] : [];
            if (asks < 3 && (width > 1 || left >= 0)) {
              asks++;
              const wrong = [width + 1, i - j, width + 2, i + 3].filter((v, k, all) => v !== width && all.indexOf(v) === k).slice(0, 2);
              push({
                say: i < n ? `Bar ${i} has height ${heights[i]}, not higher than ${high}. So the bar at position ${j} cannot grow any further.` : `The bars are over, so the bar at position ${j} cannot grow any further.`,
                ask: { q: `The bar at position ${j} has height ${high}. ${left < 0 ? 'No bar to its left is lower' : `The nearest lower bar to its left is at position ${left}`} (left = ${left}), and its right border is i = ${i}. How wide is its rectangle?`, choices: [
                  { text: `${width}`, why: `It covers position${width === 1 ? ` ${left + 1}` : `s ${left + 1} to ${i - 1}`}.`, right: true },
                  ...wrong.map((v) => ({ text: `${v}`, why: v === i - j ? 'It also reaches to the left, over bars that were high enough.' : `Count only the positions strictly between ${left} and ${i}.` }))
                ] },
                vars: { i, high, left, best }, pseudoLine: [5, 6, 7, 8, 9, 10], cppLine: [10, 11, 12, 13, 14, 15], active: [...here, j]
              });
            }
            const more = high * width > best;
            best = Math.max(best, high * width);
            push({ say: `The bar at position ${j} gets a rectangle of ${high} · ${width} = ${high * width}. ${more ? 'That is a new record.' : `The record stays ${best}.`}`, vars: { i, high, left, best }, pseudoLine: left < 0 ? [5, 6, 7, 8, 9, 11] : [5, 6, 7, 8, 9, 10, 11], cppLine: left < 0 ? [10, 11, 12, 13, 14, 17] : [10, 11, 12, 13, 14, 15, 17], active: here, found: [j] }, { from: left + 1, to: i - 1, high });
          }
          if (i < n) {
            stack.push(i);
            push({ say: `Bar ${i} with height ${heights[i]} is open from now on.`, vars: { i, best }, pseudoLine: 12, cppLine: 19, active: [i] });
          }
        }
        push({ say: `The largest rectangle has the area ${best}.`, vars: { n, best }, pseudoLine: 13, cppLine: 21, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Measuring the width from the bar itself. It can also reach to the left.',
    'Forgetting the bars that are still open at the end.',
    'Counting a border as part of the width.'
  ],
  quiz: [
    {
      q: 'The heights are $[2, 2, 2, 2]$. What is the answer?',
      choices: [
        { text: '$8$', why: 'All four bars, two high.', right: true },
        { text: '$2$', why: 'That is one bar alone.' },
        { text: '$4$', why: 'The rectangle can cover all four bars, not just two.' }
      ]
    },
    {
      q: 'The heights are $[1, 2, 3, 4]$. When is the first bar measured?',
      choices: [
        { text: 'Only at $i = 4$, past the end', why: 'Each new bar is higher, so nothing is taken off before.', right: true },
        { text: 'At $i = 1$', why: 'Bar 1 is higher and does not stop bar 0.' },
        { text: 'At $i = 3$', why: 'Bar 3 is the highest of all and stops nobody.' }
      ]
    },
    {
      q: 'In what order do the heights on the stack stand, from bottom to top?',
      choices: [
        { text: 'Rising', why: 'A bar is put on top only after all that are not lower have been taken off.', right: true },
        { text: 'Falling', why: 'A lower bar takes the higher ones off first.' },
        { text: 'In any order', why: 'Then the bar below would not be the left border.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ bars is put on the stack once and measured once. Trying every stretch takes $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'If the bars rise, all of them are open at the same time.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/largest-rectangle-in-a-histogram',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/largest-rectangle-in-histogram'
  }
};
