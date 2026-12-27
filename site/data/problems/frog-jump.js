// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'frog-jump',
  topic: 'dp',
  title: 'Frog Jump',
  summary: 'A frog sits on the first stone and wants to get to the last one. From each stone it can jump to the next one or the one after that. A jump costs the difference of the two heights. What is the smallest total cost?',
  defaultInput: { heights: [2, 7, 4, 9, 5, 3] },
  extraInputs: [{ heights: [4] }, { heights: [1, 6] }, { heights: [3, 3, 3] }, { heights: [1, 9, 1, 9] }],
  makeInput() {
    return { heights: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ heights }) {
    // try every way of jumping
    const n = heights.length;
    if (n === 0) throw new Error('there is no stone');
    const go = (i, cost) => (i === n - 1 ? cost : Math.min(...[1, 2].filter((k) => i + k < n).map((k) => go(i + k, cost + Math.abs(heights[i + k] - heights[i])))));
    return go(0, 0);
  },
  cppTest: [
    '#include <functional>',
    'int main() {',
    '  auto ref = [](const vector<int>& h) {',
    '    int n = h.size();',
    '    function<int(int)> go = [&](int i) {',
    '      if (i == n - 1) return 0;',
    '      int best = abs(h[i + 1] - h[i]) + go(i + 1);',
    '      if (i + 2 < n) best = min(best, abs(h[i + 2] - h[i]) + go(i + 2));',
    '      return best;',
    '    };',
    '    return go(0);',
    '  };',
    '  if (leastCost({2, 1, 3, 5, 4}) != 2 || leastCost({7, 5, 1, 2, 6}) != 9) return 1;',
    '  vector<vector<int>> fixed = {{5}, {1, 6}, {6, 1}, {3, 3, 3}, {30, 10, 60, 10, 60, 50}};',
    '  for (auto& h : fixed) if (leastCost(h) != ref(h)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> h(1 + rand() % 14);',
    '    for (int& x : h) x = rand() % 50;',
    '    if (leastCost(h) != ref(h)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The cheapest next jump is not always part of the cheapest way. Compare whole ways, not single jumps.',
    uses: [
      { title: 'Stops on a journey', detail: 'Which stations should a train stop at so that the total effort is smallest? The best plan for each station builds on earlier ones.' },
      { title: 'Breaking lines', detail: 'Programs that set text choose where lines end so that the whole paragraph looks even, not just the next line.' }
    ]
  },
  story: {
    title: 'The best way to every stone',
    text: 'Suppose you know the cheapest way to stone $i - 1$ and the cheapest way to stone $i - 2$. The last jump to stone $i$ comes from one of them. So there are only two candidates: the cost up to there plus the last jump. Take the smaller one, and you know the cheapest way to stone $i$ too. Counting ways used a sum. Finding the best way uses a minimum. The rest is the same as in "Climbing stairs".'
  },
  guessFirst: {
    question: 'The heights are $1, 3, 6, 4$. The frog always takes the jump that is cheapest right now. What does it pay, and is that the best?',
    choices: ['$5$, and that is the best', '$7$, but $3$ is possible', '$5$, but $3$ is possible'],
    correctIndex: 2,
    explanation: 'From $1$ the jump to $3$ costs $2$ and the one to $6$ costs $5$. From $3$ it can jump to $6$ for $3$ or straight to $4$ for $1$. It takes the cheaper one: $2 + 1 = 3$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'table',
      name: 'A table with the best cost for each stone',
      wasteful: null,
      idea: 'Let `best[i]` be the smallest cost to get to stone $i$. It is the smaller one of two values: `best[i - 1]` plus the jump from there, or `best[i - 2]` plus the jump from there.',
      hasCallStack: false,
      pseudo: [
        'procedure leastCost(heights):',
        '  n = length of heights',
        '  best = array of size n filled with 0',
        '  for i from 1 to n - 1:',
        '    best[i] = best[i - 1] + abs(heights[i] - heights[i - 1])',
        '    if i >= 2:',
        '      far = best[i - 2] + abs(heights[i] - heights[i - 2])',
        '      best[i] = min(best[i], far)',
        '  return best[n - 1]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        '#include <cstdlib>',
        'using namespace std;',
        '',
        'int leastCost(vector<int> heights) {',
        '    int n = static_cast<int>(heights.size());',
        '    vector<int> best(n, 0);',
        '    for (int i = 1; i < n; ++i) {',
        '        best[i] = best[i - 1] + abs(heights[i] - heights[i - 1]);',
        '        if (i >= 2) {',
        '            int far = best[i - 2] + abs(heights[i] - heights[i - 2]);',
        '            best[i] = min(best[i], far);',
        '        }',
        '    }',
        '    return best[n - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you want to know about every stone on the way?',
          answer: 'The smallest cost with which it can be reached from the start.',
          choices: [
            { text: 'The smallest cost to get there', why: 'From these numbers you can build the one for the last stone.', right: true },
            { text: 'The cheapest jump that leaves it', why: 'A cheap jump can lead to a place from which everything is dear.' },
            { text: 'How many ways lead there', why: 'That was the question for the stairs. Here the cost counts.' }
          ],
          code: ['for each stone: the smallest cost to get there'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order do you work through the stones?',
          answer: 'From the first to the last. Each needs only the two before it.',
          choices: [
            { text: 'From the first to the last', why: 'Then the two before are always known.', right: true },
            { text: 'From the lowest to the highest', why: 'The place in the row decides who can be reached, not the height.' },
            { text: 'From the last to the first', why: 'With "cost from the start", the last one depends on all the others.' }
          ],
          code: ['for each stone i from left to right:', '  find its smallest cost from the two stones before'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'It costs $4$ to get to stone $2$, and the jump from there to stone $3$ costs $5$. It costs $7$ to get to stone $1$, and the jump from there to stone $3$ costs $1$. What does stone $3$ cost?',
          answer: '$8$: $7 + 1$ is less than $4 + 5$.',
          choices: [
            { text: '$8$', why: 'Compare whole ways: $9$ against $8$.', right: true },
            { text: '$9$', why: 'The other way is cheaper by one, though its beginning costs more.' },
            { text: '$5$', why: '$4 + 1$ mixes the beginning of one way with the end of the other.' }
          ],
          code: ['for each stone i from left to right:', '  near = cost of the stone before, plus the jump from there', '  far = cost of the one before that, plus the jump from there', '  the smaller one is the cost of stone i'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a jump from height $7$ to height $4$ cost?',
          answer: '$3$. Going down costs as much as going up, so take the absolute value.',
          choices: [
            { text: '$3$', why: '`abs(4 - 7)` is $3$.', right: true },
            { text: '$-3$', why: 'A cost cannot be negative. Otherwise going down would pay.' },
            { text: '$0$', why: 'Going down is not free in this task.' }
          ],
          code: ['n = length of heights', 'best = array of size n filled with 0', 'for each stone i from left to right:', '  best[i] = best[i - 1] + abs(heights[i] - heights[i - 1])', '  far = best[i - 2] + abs(heights[i] - heights[i - 2])', '  best[i] = min(best[i], far)', 'return best[n - 1]'],
          added: [0, 1, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'For which stone is there only one possible last jump?',
          answer: 'For stone $1$. Two places before it there is nothing.',
          choices: [
            { text: 'For stone $1$', why: 'So the far jump is looked at only if $i \\ge 2$.', right: true },
            { text: 'For the last stone', why: 'It can be reached from the two before it like any other.' },
            { text: 'For stone $2$', why: 'It can be reached from stone $1$ and from stone $0$.' }
          ],
          code: ['n = length of heights', 'best = array of size n filled with 0', 'for i from 1 to n - 1:', '  best[i] = best[i - 1] + abs(heights[i] - heights[i - 1])', '  if i >= 2:', '    far = best[i - 2] + abs(heights[i] - heights[i - 2])', '    best[i] = min(best[i], far)', 'return best[n - 1]'],
          added: [2, 4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There is only one stone. What comes out?',
          answer: '$0$. The frog is there already, and the loop does not run.',
          choices: [
            { text: '$0$', why: '`best[0]` is $0$ from the start.', right: true },
            { text: 'The height of the stone', why: 'Only jumps cost something.' },
            { text: 'An error', why: 'Place $0$ exists, and that is what is returned.' }
          ],
          code: ['procedure leastCost(heights):', '  n = length of heights', '  best = array of size n filled with 0', '  for i from 1 to n - 1:', '    best[i] = best[i - 1] + abs(heights[i] - heights[i - 1])', '    if i >= 2:', '      far = best[i - 2] + abs(heights[i] - heights[i - 2])', '      best[i] = min(best[i], far)', '  return best[n - 1]'],
          added: [0]
        }
      ],
      generateSteps({ heights }) {
        const n = heights.length;
        const best = [0];
        const steps = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: heights.map((val, id) => ({ id, val })), trays: [{ label: 'best cost', items: heights.map((_, i) => ({ id: `b${i}`, val: best[i] ?? '·' })), active: hot }], ...o });
        push({ say: 'The tiles are the heights. Getting to stone 0 costs nothing.', vars: { n }, pseudoLine: [1, 2], cppLine: [6, 7], active: [0] }, [0]);
        for (let i = 1; i < n; i++) {
          const d1 = Math.abs(heights[i] - heights[i - 1]);
          const near = best[i - 1] + d1;
          if (i === 1) {
            best.push(near);
            push({ say: `Stone 1 can only be reached from stone 0. The jump costs ${d1}.`, vars: { i }, pseudoLine: [3, 4, 5], cppLine: [8, 9, 10], active: [0, 1] }, [1]);
            continue;
          }
          const d2 = Math.abs(heights[i] - heights[i - 2]);
          const far = best[i - 2] + d2;
          const right = Math.min(near, far);
          if (asks < 3) {
            asks++;
            push({
              say: `Stone ${i}: the jump from stone ${i - 1} costs ${d1}, the one from stone ${i - 2} costs ${d2}.`,
              ask: { q: `Stone ${i - 1} costs ${best[i - 1]} and the jump from there ${d1}. Stone ${i - 2} costs ${best[i - 2]} and the jump from there ${d2}. What does stone ${i} cost?`, choices: [
                { text: `${right}`, why: `${best[i - 1]} + ${d1} = ${near} and ${best[i - 2]} + ${d2} = ${far}. Take the smaller one.`, right: true },
                ...others(right, [[Math.max(near, far), 'That is the dearer one of the two ways.'], [Math.min(best[i - 1], best[i - 2]) + Math.min(d1, d2), 'This mixes the beginning of one way with the jump of the other.'], [Math.min(d1, d2), 'The cost of getting to the stone before is missing.'], [right + 1, 'Add up both ways and take the smaller sum.'], [right + 2, 'Add up both ways and take the smaller sum.']])
              ] },
              vars: { i }, pseudoLine: [3, 4], cppLine: [8, 9], active: [i - 2, i - 1, i]
            }, [i - 2, i - 1]);
          }
          best.push(right);
          push({ say: `${near} from stone ${i - 1} or ${far} from stone ${i - 2}. The smaller one is ${right}.`, vars: { i, far }, pseudoLine: [4, 5, 6, 7], cppLine: [9, 10, 11, 12], active: [i, far < near ? i - 2 : i - 1] }, [i]);
        }
        push({ say: `The cheapest way to the last stone costs ${best[n - 1]}.`, vars: { n }, pseudoLine: 8, cppLine: 15, found: [n - 1], result: best[n - 1] }, [n - 1]);
        return steps;
      }
    },
    {
      id: 'two-numbers',
      name: 'Keep only the last two costs',
      wasteful: 'The table keeps the cost of every stone, though only the last two are ever read.',
      idea: 'Do the same with two variables: `now` for the stone before, `before` for the one before that. After each stone, both move on by one.',
      hasCallStack: false,
      pseudo: [
        'procedure leastCost(heights):',
        '  before = 0',
        '  now = 0',
        '  for i from 1 to length of heights - 1:',
        '    next = now + abs(heights[i] - heights[i - 1])',
        '    if i >= 2:',
        '      next = min(next, before + abs(heights[i] - heights[i - 2]))',
        '    before = now',
        '    now = next',
        '  return now'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        '#include <cstdlib>',
        'using namespace std;',
        '',
        'int leastCost(vector<int> heights) {',
        '    int before = 0;',
        '    int now = 0;',
        '    for (int i = 1; i < static_cast<int>(heights.size()); ++i) {',
        '        int next = now + abs(heights[i] - heights[i - 1]);',
        '        if (i >= 2) {',
        '            next = min(next, before + abs(heights[i] - heights[i - 2]));',
        '        }',
        '        before = now;',
        '        now = next;',
        '    }',
        '    return now;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which entries of the table does stone $i$ read?',
          answer: 'Those of the stones $i - 1$ and $i - 2$. All older ones could be thrown away.',
          choices: [
            { text: 'Only the last two', why: 'So two variables can do the work of the table.', right: true },
            { text: 'All earlier ones', why: 'The frog cannot jump three stones.' },
            { text: 'Only the last one', why: 'The far jump needs the one before that.' }
          ],
          code: ['like before, but keep only the last two costs'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What comes after the cost of a stone has been found?',
          answer: 'Move on: the last cost becomes the one before, the new one becomes the last.',
          choices: [
            { text: 'Both variables move on by one stone', why: 'The next stone sees its own two neighbours.', right: true },
            { text: 'Both variables go back to $0$', why: 'Then all costs so far would be lost.' },
            { text: 'Nothing, the loop goes on', why: 'The variables would still belong to old stones.' }
          ],
          code: ['for each stone i from left to right:', '  find its cost from the last two', '  move on by one stone'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is `now` at the moment when stone $i$ gets its turn?',
          answer: 'The smallest cost of stone $i - 1$.',
          choices: [
            { text: 'The cost of stone $i - 1$', why: 'So the near jump adds to `now`, the far jump to `before`.', right: true },
            { text: 'The cost of stone $i$', why: 'That is `next`, and it is just being worked out.' },
            { text: 'The height of stone $i - 1$', why: 'Heights are read from the list.' }
          ],
          code: ['for each stone i from left to right:', '  next = now plus the near jump, or before plus the far jump', '  before = now', '  now = next'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'In which order do you move the two variables?',
          answer: 'First `before = now`, then `now = next`.',
          choices: [
            { text: '`before = now`, then `now = next`', why: 'The old `now` is saved before it is overwritten.', right: true },
            { text: '`now = next`, then `before = now`', why: 'Then both would hold the new cost.' },
            { text: 'The order makes no difference', why: 'One order loses the old value of `now`.' }
          ],
          code: ['before = 0', 'now = 0', 'for each stone i from left to right:', '  next = now + abs(heights[i] - heights[i - 1])', '  next = min(next, before + the far jump)', '  before = now', '  now = next', 'return now'],
          added: [0, 1, 3, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is the test `i >= 2` still needed?',
          answer: 'For $i = 1$ the far jump would read `heights[-1]`, which does not exist.',
          choices: [
            { text: 'For $i = 1$ there is no stone two places back', why: '`heights[-1]` is outside the list.', right: true },
            { text: '`before` has no value yet', why: 'It has: $0$. The missing thing is the stone.' },
            { text: 'It is needed only for the table', why: 'The jump itself has not changed.' }
          ],
          code: ['before = 0', 'now = 0', 'for i from 1 to length of heights - 1:', '  next = now + abs(heights[i] - heights[i - 1])', '  if i >= 2:', '    next = min(next, before + abs(heights[i] - heights[i - 2]))', '  before = now', '  now = next', 'return now'],
          added: [2, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'You also want to know which stones the frog used. Is this version enough?',
          answer: 'It is not. The old costs are gone. For the way itself, keep the table or a note at each stone.',
          choices: [
            { text: 'It is not, keep the table for that', why: 'Go backwards through the table and see from where each cost came.', right: true },
            { text: 'It is, the way can be read from `now`', why: '`now` is a single number.' },
            { text: 'It is, always take the smaller of the two at the end', why: 'That gives only the last jump.' }
          ],
          code: ['procedure leastCost(heights):', '  before = 0', '  now = 0', '  for i from 1 to length of heights - 1:', '    next = now + abs(heights[i] - heights[i - 1])', '    if i >= 2:', '      next = min(next, before + abs(heights[i] - heights[i - 2]))', '    before = now', '    now = next', '  return now'],
          added: [0]
        }
      ],
      generateSteps({ heights }) {
        const n = heights.length;
        let before = 0;
        let now = 0;
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: heights.map((val, id) => ({ id, val })), ...o });
        push({ say: 'Getting to stone 0 costs nothing.', vars: { before, now }, pseudoLine: [1, 2], cppLine: [6, 7], active: [0] });
        for (let i = 1; i < n; i++) {
          const near = now + Math.abs(heights[i] - heights[i - 1]);
          const far = i >= 2 ? before + Math.abs(heights[i] - heights[i - 2]) : Infinity;
          const next = Math.min(near, far);
          if (i >= 2 && asks < 2) {
            asks++;
            push({
              say: `Stone ${i} has height ${heights[i]}. The two before it have ${heights[i - 1]} and ${heights[i - 2]}.`,
              ask: { q: `now is ${now} and belongs to height ${heights[i - 1]}. before is ${before} and belongs to height ${heights[i - 2]}. What is the cost of this stone, with height ${heights[i]}?`, choices: [
                { text: `${next}`, why: `${near} over the near stone, ${far} over the far one.`, right: true },
                ...others(next, [[Math.max(near, far), 'That is the dearer one of the two ways.'], [Math.min(now, before), 'The jump to this stone is missing.'], [next + 1, 'Add the height difference to each of the two costs, then compare.'], [next + 2, 'Add the height difference to each of the two costs, then compare.']])
              ] },
              vars: { i, before, now }, pseudoLine: [3, 4], cppLine: [8, 9], active: [i - 2, i - 1, i]
            });
          }
          before = now;
          now = next;
          push({ say: i === 1 ? `Stone 1 costs ${next}. Move on.` : `${near} or ${far}: stone ${i} costs ${next}. Move on.`, vars: { i, before, now }, pseudoLine: i >= 2 ? [4, 5, 6, 7, 8] : [4, 5, 7, 8], cppLine: i >= 2 ? [9, 10, 11, 13, 14] : [9, 10, 13, 14], active: [i, far < near ? i - 2 : i - 1] });
        }
        push({ say: `The cheapest way costs ${now}.`, vars: { before, now }, pseudoLine: 9, cppLine: 16, found: [n - 1], result: now });
        return steps;
      }
    }
  ],
  slips: [
    'Always taking the jump that is cheapest right now.',
    'Forgetting the absolute value, so that jumping down seems to earn something.',
    'Reading the stone two places back when $i$ is $1$.'
  ],
  quiz: [
    {
      q: 'The heights are $5, 1, 5$. What is the smallest cost?',
      choices: [
        { text: '$0$', why: 'Jump straight from the first to the third stone.', right: true },
        { text: '$8$', why: 'That uses the middle stone, which is not necessary.' },
        { text: '$4$', why: 'Going down to 1 costs 4, and coming up costs 4 again.' }
      ]
    },
    {
      q: 'The frog can now jump up to $k$ stones. What changes?',
      choices: [
        { text: 'Compare $k$ candidates for each stone', why: 'An inner loop over the last k stones takes the smallest sum.', right: true },
        { text: 'Take only the longest jump', why: 'Short jumps can be cheaper.' },
        { text: 'Nothing, two candidates are enough', why: 'The last jump can now come from any of k stones.' }
      ]
    },
    {
      q: 'You search for the dearest way and not the cheapest. What do you change?',
      choices: [
        { text: '`min` becomes `max`', why: 'The last jump still comes from one of two stones.', right: true },
        { text: 'The absolute value goes away', why: 'The cost of a jump stays the same.' },
        { text: 'It cannot be solved with DP', why: 'It can, with the same table.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two candidates for each of the $n$ stones.',
    space: '$O(1)$',
    spaceExplain: 'Two costs are enough. The version with the table needs $O(n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/frog-jump',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/frog-jump-minimum-energy'
  }
};
