export default {
  slug: 'merge-intervals',
  topic: 'greedy',
  title: 'Merge Intervals',
  summary: 'You get intervals, each with a start and an end. Join all that overlap or touch, and return the intervals that remain, from left to right.',
  defaultInput: { intervals: [[8, 10], [1, 3], [2, 6], [15, 18], [17, 20]] },
  extraInputs: [{ intervals: [[1, 4]] }, { intervals: [[1, 4], [4, 5]] }, { intervals: [[1, 9], [2, 3], [4, 5]] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    return {
      intervals: Array.from({ length: n }, () => {
        const s = 1 + Math.floor(Math.random() * 18);
        return [s, s + 1 + Math.floor(Math.random() * 5)];
      })
    };
  },
  expected({ intervals }) {
    // grow groups until nothing touches any more
    let list = intervals.map((x) => [...x]);
    for (let again = true; again; ) {
      again = false;
      for (let i = 0; i < list.length && !again; i++) {
        for (let j = i + 1; j < list.length && !again; j++) {
          if (list[i][0] <= list[j][1] && list[j][0] <= list[i][1]) {
            list[i] = [Math.min(list[i][0], list[j][0]), Math.max(list[i][1], list[j][1])];
            list.splice(j, 1);
            again = true;
          }
        }
      }
    }
    return list.sort((a, b) => a[0] - b[0]);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<vector<int>>& a) {',
    '    vector<int> cover(200, 0);',
    '    for (auto& x : a) for (int t = 2 * x[0]; t <= 2 * x[1]; ++t) cover[t] = 1;',
    '    vector<vector<int>> out;',
    '    for (int t = 0; t < 200; ++t) if (cover[t] && (t == 0 || !cover[t - 1])) { int u = t; while (cover[u + 1]) ++u; out.push_back({t / 2, u / 2}); }',
    '    return out;',
    '  };',
    '  vector<vector<vector<int>>> fixed = {{}, {{1, 3}}, {{1, 3}, {2, 6}, {8, 10}, {15, 18}}, {{1, 4}, {4, 5}}, {{4, 7}, {1, 4}}, {{1, 10}, {2, 3}, {4, 5}}, {{5, 6}, {1, 2}, {3, 4}}, {{2, 2}, {2, 2}}};',
    '  for (auto& a : fixed) if (mergeAll(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<vector<int>> a(rand() % 12);',
    '    for (auto& x : a) { int s = rand() % 60; x = {s, s + rand() % 12}; }',
    '    if (mergeAll(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Sorted by start, every interval has only one possible partner: the last one you have built.',
    uses: [
      { title: 'Busy times', detail: 'Several calendars show when people are busy. Join the overlapping times to see when nobody is free.' },
      { title: 'Marked text', detail: 'If you highlight characters $5$ to $20$ and then $15$ to $30$, one highlight from $5$ to $30$ is enough.' }
    ]
  },
  story: {
    title: 'Why sorting makes it a one-way walk',
    text: 'Without sorting, a new interval could join any two old ones, and you would have to look back again and again. After sorting by start, the next interval begins no earlier than all the others so far. If it does not reach the last block, it cannot reach an earlier one either, because those ended even sooner. So finished blocks stay finished.'
  },
  guessFirst: {
    question: 'The block so far is $1$ to $9$, and the next interval is $2$ to $5$. What is the block afterwards?',
    choices: ['$1$ to $9$', '$1$ to $5$', '$2$ to $9$'],
    correctIndex: 0,
    explanation: 'The new interval lies completely inside. Taking its end without comparing would shrink the block to $5$, which is a very common mistake.'
  },
  onlyOneNote: 'You could compare every interval with every other and repeat until nothing changes. That takes about $n^2$ comparisons or more, and is harder to write. Sorting first is the method to learn.',
  approaches: [
    {
      id: 'sort-and-walk',
      name: 'Sort by start, then extend',
      wasteful: null,
      idea: 'Sort the intervals by start. Keep a list of finished blocks. If the next interval begins after the last block ends, it opens a new block. Otherwise it extends the last block.',
      hasCallStack: false,
      pseudo: [
        'sort intervals',
        'merged = empty list',
        'for each x in intervals:',
        '  last = length of merged - 1',
        '  if merged is empty or x[0] > merged[last][1]:',
        '    append x to merged',
        '  else:',
        '    merged[last][1] = max(merged[last][1], x[1])',
        'return merged'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<vector<int>> mergeAll(vector<vector<int>> intervals) {',
        '    sort(intervals.begin(), intervals.end());',
        '    vector<vector<int>> merged;',
        '    for (auto& x : intervals) {',
        '        int last = static_cast<int>(merged.size()) - 1;',
        '        if (merged.empty() || x[0] > merged[last][1]) {',
        '            merged.push_back(x);',
        '        } else {',
        '            merged[last][1] = max(merged[last][1], x[1]);',
        '        }',
        '    }',
        '    return merged;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have strips of paper of different lengths to lay along a ruler. Which order makes it easy to see what overlaps?',
          answer: 'From left to right, by where each strip begins.',
          choices: [
            { text: 'By where they begin', why: 'Then a strip can only overlap what was laid just before.', right: true },
            { text: 'By their length', why: 'A short strip may lie anywhere.' },
            { text: 'Any order is fine', why: 'Then a late strip can join two pieces from much earlier.' }
          ],
          code: ['sort by start; then each interval either extends the last block or opens a new one'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After sorting, what do you compare each interval with?',
          answer: 'Only with the last block in the result.',
          choices: [
            { text: 'With the last block', why: 'All earlier blocks ended before it began.', right: true },
            { text: 'With all blocks', why: 'If it does not reach the last one, it cannot reach the others.' },
            { text: 'With the interval that comes after it', why: 'What counts is the block, which may already reach far beyond its last interval.' }
          ],
          code: ['sort intervals', 'for each x in intervals:', '  compare x with the last block'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The last block is $1$ to $6$, and the next interval is $4$ to $8$. What is the block afterwards?',
          answer: '$1$ to $8$. The start stays, and the end moves to the larger of $6$ and $8$.',
          choices: [
            { text: '$1$ to $8$', why: 'The block has to cover both.', right: true },
            { text: '$4$ to $6$', why: 'That is only the part they share.' },
            { text: '$1$ to $6$', why: 'Then $6$ to $8$ would be lost.' }
          ],
          code: ['sort intervals', 'for each x in intervals:', '  if x reaches the last block:', '    move the end of the block to the larger end', '  otherwise: open a new block'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep while walking?',
          answer: 'The list of blocks. Its last entry is the one that can still grow.',
          choices: [
            { text: 'The list of blocks built so far', why: 'It is the answer in the end, and its last entry is all you compare with.', right: true },
            { text: 'Only the largest end so far', why: 'You would also need the starts for the answer.' },
            { text: 'A mark for each point on the line', why: 'The numbers may be huge.' }
          ],
          code: ['sort intervals', 'merged = empty list', 'for each x in intervals:', '  last = length of merged - 1', '  if x reaches merged[last]:', '    merged[last][1] = max(merged[last][1], x[1])', '  otherwise: append x to merged'],
          added: [1, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The last block ends at $4$ and the next interval begins at $4$. In this task touching intervals are joined. Which test opens a new block?',
          answer: '`x[0] > end`. With $4 > 4$ false, the interval joins the block.',
          choices: [
            { text: 'Start of the new one `>` end of the block', why: 'Equal numbers touch, so they are joined.', right: true },
            { text: 'Start of the new one `>=` end of the block', why: 'Then touching intervals would stay apart.' },
            { text: 'End of the new one `>` end of the block', why: 'The end says how far to extend, not whether they meet.' }
          ],
          code: ['sort intervals', 'merged = empty list', 'for each x in intervals:', '  last = length of merged - 1', '  if x[0] > merged[last][1]:', '    append x to merged', '  else:', '    merged[last][1] = max(merged[last][1], x[1])'],
          added: [4, 5, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens with the very first interval, when `merged` is still empty?',
          answer: 'There is no last block to look at. So check for an empty list first, and open a block.',
          choices: [
            { text: 'Check for an empty list first', why: 'The second half of the `or` is then not evaluated, so `merged[-1]` is never read.', right: true },
            { text: 'It compares with $0$', why: 'There is no block, and reading one is an error.' },
            { text: 'It is skipped', why: 'Then it would be missing from the answer.' }
          ],
          code: ['sort intervals', 'merged = empty list', 'for each x in intervals:', '  last = length of merged - 1', '  if merged is empty or x[0] > merged[last][1]:', '    append x to merged', '  else:', '    merged[last][1] = max(merged[last][1], x[1])', 'return merged'],
          added: [4, 8]
        }
      ],
      generateSteps({ intervals }) {
        const arr = intervals.map(([s, e], id) => ({ id, s, e, val: `${s}-${e}` }));
        const merged = [];
        const steps = [];
        const push = ({ hot = [], ...o }) => steps.push({
          items: arr.map(({ id, val }) => ({ id, val })),
          trays: [{ label: 'merged', items: merged.map((b) => ({ id: `b${b[2]}`, val: `${b[0]}-${b[1]}` })), active: hot }],
          ...o
        });
        push({ say: 'Each tile is an interval, written as start-end.', vars: { n: arr.length }, pseudoLine: -1, cppLine: 4 });
        arr.sort((a, b) => a.s - b.s || a.e - b.e);
        push({ say: 'Sort them by start.', vars: { n: arr.length }, pseudoLine: [0, 1], cppLine: [5, 6] });
        let asks = 0;
        const done = [];
        arr.forEach((x, i) => {
          if (!merged.length) {
            merged.push([x.s, x.e, x.id]);
            push({ hot: [0], say: `There is no block yet. ${x.val} opens the first one.`, vars: { blocks: 1 }, pseudoLine: [4, 5], cppLine: [9, 10], active: [i], pointers: { x: i } });
          } else {
            const b = merged[merged.length - 1];
            const at = merged.length - 1;
            const apart = x.s > b[1];
            const old = b[1];
            const end = Math.max(b[1], x.e);
            if (asks < 3) {
              asks++;
              const alt = Math.min(b[1], x.e);
              push({
                hot: [at],
                say: `The last block is ${b[0]}-${b[1]}. The next interval is ${x.val}.`,
                ask: {
                  q: `The last block is ${b[0]} to ${b[1]}, and the next interval is ${x.s} to ${x.e}. What happens?`,
                  choices: [
                    { text: 'It opens a new block', why: apart ? `It begins at ${x.s}, after the block has ended at ${b[1]}.` : `It begins at ${x.s}, and the block reaches to ${b[1]}, so they meet.`, right: apart },
                    { text: `It joins, and the block ends at ${end}`, why: apart ? `There is a gap between ${b[1]} and ${x.s}.` : `The larger of ${b[1]} and ${x.e} is ${end}.`, right: !apart },
                    { text: alt === end ? 'It joins an earlier block' : `It joins, and the block ends at ${alt}`, why: alt === end ? 'Earlier blocks ended even sooner than the last one.' : `Then the part up to ${end} would be lost.` }
                  ]
                },
                vars: { blocks: merged.length }, pseudoLine: 4, cppLine: 9, active: [i], sorted: [...done], pointers: { x: i }
              });
            }
            if (apart) {
              merged.push([x.s, x.e, x.id]);
              push({ hot: [at + 1], say: `${x.s} is after ${old}. Open a new block ${x.val}.`, vars: { blocks: merged.length }, pseudoLine: [4, 5], cppLine: [9, 10], active: [i], compare: [i], sorted: [...done], pointers: { x: i } });
            } else {
              b[1] = end;
              push({ hot: [at], say: end === old ? `${x.val} lies inside the block. It stays ${b[0]}-${b[1]}.` : `${x.s} is not after ${old}. Extend the block to ${b[0]}-${b[1]}.`, vars: { blocks: merged.length }, pseudoLine: [6, 7], cppLine: [11, 12], active: [i], compare: [i], sorted: [...done], pointers: { x: i } });
            }
          }
          done.push(i);
        });
        push({ say: `${merged.length} block${merged.length === 1 ? ' remains' : 's remain'}.`, vars: { blocks: merged.length }, pseudoLine: 8, cppLine: 15, sorted: [...done], result: merged.map((b) => [b[0], b[1]]) });
        return steps;
      }
    }
  ],
  slips: [
    'Setting the end to the new end without `max`. An interval inside the block would then shrink it.',
    'Sorting by end. Then a long interval that starts early can come last and join many finished blocks.',
    'Comparing with the interval before and not with the block, which may reach further.'
  ],
  quiz: [
    {
      q: 'What is the result for [1, 8], [2, 3], [5, 9]?',
      choices: [
        { text: '[1, 9]', why: 'The second lies inside, and the third extends the block to 9.', right: true },
        { text: '[1, 3], [5, 9]', why: 'That happens if the end is set to 3 without comparing.' },
        { text: '[1, 8], [5, 9]', why: 'They overlap between 5 and 8.' }
      ]
    },
    {
      q: 'What is the result for [6, 7], [1, 2], [3, 4]?',
      choices: [
        { text: '[1, 2], [3, 4], [6, 7]', why: 'Nothing overlaps or touches, so only the order changes.', right: true },
        { text: '[1, 7]', why: 'There are gaps between them.' },
        { text: '[1, 4], [6, 7]', why: '2 and 3 are different numbers, so the first two do not touch.' }
      ]
    },
    {
      q: 'Ten intervals become one block. What do you know?',
      choices: [
        { text: 'There is no gap anywhere from the smallest start to the largest end', why: 'A gap would have opened a second block.', right: true },
        { text: 'Every two of the intervals overlap', why: 'They may form a chain: 1 to 3, 3 to 5, 5 to 7.' },
        { text: 'One interval contains all the others', why: 'A chain of overlaps is enough.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\log n)$',
    timeExplain: 'Sorting takes the most time. The walk compares each interval once.',
    space: '$O(n)$',
    spaceExplain: 'If nothing overlaps, the result holds all $n$ intervals.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/merge-intervals',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/merge-overlapping-intervals'
  }
};
