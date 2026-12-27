const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'stock-span-problem',
  topic: 'stacks-queues',
  title: 'Stock span problem',
  summary: 'You get the price of a share for each day. The span of a day is the number of days in a row, ending on that day, on which the price was not higher than on that day. Find it for every day.',
  defaultInput: { prices: [7, 3, 4, 3, 5, 8, 2] },
  extraInputs: [{ prices: [5] }, { prices: [1, 2, 3] }, { prices: [4, 4, 4] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return { prices: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ prices }) {
    return prices.map((p, i) => {
      let s = 0;
      while (i - s >= 0 && prices[i - s] <= p) s++;
      return s;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> r;',
    '    for (int i = 0; i < (int)a.size(); ++i) { int j = i; while (j >= 0 && a[j] <= a[i]) --j; r.push_back(i - j); }',
    '    return r;',
    '  };',
    '  vector<vector<int>> fixed = {{100, 80, 60, 70, 60, 75, 85}, {5}, {1, 2, 3}, {3, 2, 1}, {4, 4, 4}, {}};',
    '  for (auto& f : fixed) if (spans(f) != ref(f)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 25);',
    '    for (int& x : a) x = 1 + rand() % 15;',
    '    if (spans(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"The highest price in five days" is a span. To find it, you only need the last day that was higher.',
    uses: [
      { title: 'Records', detail: '"The warmest day for three weeks" is the same measure for the weather.' },
      { title: 'How far can you see?', detail: 'Houses stand in a row. From the roof of one you see back over all houses that are not higher, up to the first taller one.' }
    ]
  },
  story: {
    title: 'The last higher day is a wall',
    text: 'Look back from today. Days that are not higher let you pass. The first higher day stops you like a wall. So the span is the distance to that wall. And the low days in front of a high one will never be a wall for anyone again, because the high one hides them. They can be forgotten.'
  },
  guessFirst: {
    question: 'The prices are $2, 5, 3, 4$. What is the span of the last day?',
    choices: ['$1$', '$2$', '$3$'],
    correctIndex: 1,
    explanation: '$4$ and $3$ are not higher than $4$, but $5$ is. So two days count: the last and the one before.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'look-back',
      name: 'Look back day by day',
      wasteful: null,
      idea: 'For each day, go back as long as the price is not higher, and count the days.',
      hasCallStack: false,
      pseudo: [
        'answer = empty list',
        'for i from 0 to length of prices - 1:',
        '  span = 1',
        '  while i - span >= 0 and prices[i - span] <= prices[i]:',
        '    span = span + 1',
        '  append span to answer',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> spans(const vector<int>& prices) {',
        '    vector<int> answer;',
        '    for (int i = 0; i < (int)prices.size(); i++) {',
        '        int span = 1;',
        '        while (i - span >= 0 && prices[i - span] <= prices[i]) {',
        '            span++;',
        '        }',
        '        answer.push_back(span);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How would you find the span of one day by hand?',
          answer: 'Go back day by day and count until a higher price comes.',
          choices: [
            { text: 'Walk back until a higher price stops you', why: 'The days must follow each other without a gap.', right: true },
            { text: 'Count all earlier days with a lower price', why: 'Days before a higher one do not count.' },
            { text: 'Look only at the day before', why: 'The span can reach much further.' }
          ],
          code: ['for each day, walk back until a higher price comes, and count'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What are the two loops?',
          answer: 'One over the days, and one that walks back from each day.',
          choices: [
            { text: 'One over the days, one walking back', why: 'Each day starts its own walk.', right: true },
            { text: 'One over the days, one over the prices sorted', why: 'The order of the days must stay.' },
            { text: 'Only one over the days', why: 'The span of the day before does not give this one directly.' }
          ],
          code: ['for each day i:', '  walk back while the price is not higher', '  note the number of days'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The day before had the same price. Does it count?',
          answer: 'It counts. The rule is "not higher", and equal is not higher.',
          choices: [
            { text: 'It counts', why: 'The test is `<=`.', right: true },
            { text: 'It stops the walk', why: 'Only a higher price does that.' },
            { text: 'It counts half', why: 'Days are counted whole.' }
          ],
          code: ['for each day i:', '  while the day before the span is not higher: span = span + 1', '  note the span'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With which number does the count begin?',
          answer: 'With $1$, because the day itself belongs to its span.',
          choices: [
            { text: '$1$', why: 'Even after a fall in price, the day itself counts.', right: true },
            { text: '$0$', why: 'Then every span would be one too small.' },
            { text: 'The span of the day before', why: 'That day has its own walk.' }
          ],
          code: ['answer = empty list', 'for i from 0 to length of prices - 1:', '  span = 1', '  while the day before the span is not higher: span = span + 1', '  append span to answer', 'return answer'],
          added: [0, 1, 2, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the walk back end?',
          answer: 'At a higher price, or before the first day.',
          choices: [
            { text: 'At a higher price or at the start of the list', why: 'Both must be tested, the start first.', right: true },
            { text: 'Only at a higher price', why: 'On a record day there is none, and you would leave the list.' },
            { text: 'After the shortest span so far', why: 'Spans of different days have nothing to do with that.' }
          ],
          code: ['answer = empty list', 'for i from 0 to length of prices - 1:', '  span = 1', '  while i - span >= 0 and prices[i - span] <= prices[i]:', '    span = span + 1', '  append span to answer', 'return answer'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The prices rise every day. How many looks back are needed for $n$ days?',
          answer: '$0 + 1 + 2 + \\dots$, about $n^2 / 2$. Every day walks back to the start.',
          choices: [
            { text: 'About $n^2 / 2$', why: 'Each day passes over all days before it.', right: true },
            { text: 'About $n$', why: 'Then each day would need only one look.' },
            { text: 'None', why: 'Earlier prices are lower, so the walk goes on.' }
          ],
          code: ['answer = empty list', 'for i from 0 to length of prices - 1:', '  span = 1', '  while i - span >= 0 and prices[i - span] <= prices[i]:', '    span = span + 1', '  append span to answer', 'return answer'],
          added: [3, 4]
        }
      ],
      generateSteps({ prices }) {
        const steps = [];
        const answer = [];
        let asks = 0;
        const push = (o) => steps.push({ items: tiles(prices), trays: [tray('spans', answer)], ...o });
        push({ say: 'Find for each day how many days in a row, ending on it, had no higher price.', pseudoLine: 0, cppLine: 4 });
        prices.forEach((p, i) => {
          let span = 1;
          while (i - span >= 0 && prices[i - span] <= p) span++;
          const wall = i - span;
          if (asks < 3 && i > 1 && (span > 1 || asks < 1)) {
            asks++;
            push({
              say: `Day ${i} has the price ${p}. Look back from there.`, active: [i], pseudoLine: [1, 2], cppLine: [5, 6],
              ask: ask(`The prices up to this day are ${prices.slice(0, i + 1).join(', ')}. What is the span of the last one?`,
                [`${span}`, wall >= 0 ? `Going back, ${prices[wall]} is the first price higher than ${p}.` : `No earlier price is higher than ${p}, so all days count.`.replace('No earlier price is', 'None of the earlier prices is'), true],
                [`${span - 1 || i + 1}`, span > 1 ? 'The day itself counts too.' : `The price just before, ${prices[i - 1]}, is higher and stops you.`], [`${span + 1}`, wall >= 0 ? `The ${prices[wall]} is higher, so it does not count.` : 'There are not so many days.'], [`${span + 2}`, 'Stop at the first higher price.'])
            });
          }
          if (span > 1) push({ say: `Walk back over ${prices.slice(wall + 1, i).reverse().join(', ')}: not higher than ${p}.`, active: [i], range: [wall + 1, i], pseudoLine: [3, 4], cppLine: [7, 8] });
          answer.push(span);
          push({ say: wall >= 0 ? `${prices[wall]} on day ${wall} is higher. The span is ${span}.` : `The start of the list is reached. The span is ${span}.`, active: [i], range: [wall + 1, i], special: wall >= 0 ? { [wall]: 'higher' } : {}, pseudoLine: 5, cppLine: 10 });
        });
        if (!asks) push({ say: 'Every day has its span.', pseudoLine: 5, cppLine: 10, ask: ask('What is the smallest span a day can have?', ['1', 'The day itself always counts.', true], ['0', 'The day is not higher than itself.'], ['2', 'After a fall in price only the day itself counts.']) });
        push({ say: `The spans are ${answer.join(', ')}.`, pseudoLine: 6, cppLine: 12, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'walls',
      name: 'Keep only the walls',
      wasteful: 'Low days are walked over again and again, although a higher day in front of them hides them for good.',
      idea: 'Keep only days that can still stop somebody. Before a day looks back, throw out all kept days that are not higher. The last one left is the wall.',
      hasCallStack: false,
      pseudo: [
        'answer = empty list',
        'walls = empty list',
        'for i from 0 to length of prices - 1:',
        '  while walls is not empty and prices[walls[length of walls - 1]] <= prices[i]:',
        '    walls.pop_back()',
        '  wall = -1',
        '  if walls is not empty:',
        '    wall = walls[length of walls - 1]',
        '  append i - wall to answer',
        '  append i to walls',
        'return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> spans(const vector<int>& prices) {',
        '    vector<int> answer;',
        '    vector<int> walls;',
        '    for (int i = 0; i < (int)prices.size(); i++) {',
        '        while (!walls.empty() && prices[walls.back()] <= prices[i]) {',
        '            walls.pop_back();',
        '        }',
        '        int wall = -1;',
        '        if (!walls.empty()) {',
        '            wall = walls.back();',
        '        }',
        '        answer.push_back(i - wall);',
        '        walls.push_back(i);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Today\'s price is $8$ and yesterday\'s was $5$. Can yesterday stop anyone in the future?',
          answer: 'It cannot. Whoever passes today\'s $8$ also passes the $5$. Whoever does not, stops at the $8$.',
          choices: [
            { text: 'Today hides it for good', why: 'Coming from the future, you meet the $8$ first.', right: true },
            { text: 'It can stop a day with the price $4$', why: 'That day is stopped by the $8$ already.' },
            { text: 'Only if the price falls again', why: 'The $8$ still comes first on the way back.' }
          ],
          code: ['keep only the days that can still stop somebody; the last of them is the wall'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does each day do?',
          answer: 'Throw out the days it hides, read off the wall, and become a wall itself.',
          choices: [
            { text: 'Drop hidden days, read the wall, join the list', why: 'In that order, so that it does not find itself.', right: true },
            { text: 'Walk back through all days', why: 'That was the slow method.' },
            { text: 'Throw out all earlier walls', why: 'Higher ones stay, they are still needed.' }
          ],
          code: ['for each day i:', '  drop the kept days that are not higher', '  the last kept day is the wall', '  keep day i'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The kept prices are $9, 6, 4$, and a $6$ comes. Which are dropped?',
          answer: '$4$ and the old $6$. The new $6$ is not lower than either.',
          choices: [
            { text: '$4$ and $6$', why: 'An equal day in front does the same job, so the old one is hidden.', right: true },
            { text: 'Only $4$', why: 'The old $6$ is not higher than the new one, so it is no wall for it.' },
            { text: 'All three', why: '$9$ is higher and stays.' }
          ],
          code: ['for each day i:', '  while the last kept day is not higher: drop it', '  the last kept day is the wall', '  keep day i'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The wall is day $2$ and today is day $6$. What is the span?',
          answer: '$6 - 2 = 4$: the days $3, 4, 5, 6$.',
          choices: [
            { text: '$4$', why: 'The distance to the wall counts today but not the wall.', right: true },
            { text: '$5$', why: 'The wall itself is higher and does not belong to the span.' },
            { text: '$3$', why: 'Today counts too.' }
          ],
          code: ['answer = empty list', 'walls = empty list', 'for i from 0 to length of prices - 1:', '  while walls is not empty and prices[walls[length of walls - 1]] <= prices[i]:', '    walls.pop_back()', '  the last kept day is the wall', '  note i - wall and keep day i'],
          added: [0, 1, 2, 3, 4, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Nothing is left on the list after dropping. What is the wall?',
          answer: 'There is none. Use $-1$, the place before the first day, so the span is $i + 1$.',
          choices: [
            { text: 'Use $-1$', why: 'Then `i - wall` counts all days from $0$ to $i$.', right: true },
            { text: 'Use $0$', why: 'Then the span would be one too small.' },
            { text: 'Use $i$', why: 'Then the span would be $0$.' }
          ],
          code: ['answer = empty list', 'walls = empty list', 'for i from 0 to length of prices - 1:', '  while walls is not empty and prices[walls[length of walls - 1]] <= prices[i]:', '    walls.pop_back()', '  wall = -1', '  if walls is not empty:', '    wall = walls[length of walls - 1]', '  append i - wall to answer', '  append i to walls', 'return answer'],
          added: [5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'There are two nested loops. Why does it still take only about $2n$ steps?',
          answer: 'Each day is put on the list once and dropped at most once.',
          choices: [
            { text: 'A dropped day never comes back', why: 'So all rounds of the inner loop together are at most $n$.', right: true },
            { text: 'The inner loop runs at most twice', why: 'It can run many times on one day.' },
            { text: 'The list always has one entry', why: 'With falling prices it holds all days.' }
          ],
          code: ['answer = empty list', 'walls = empty list', 'for i from 0 to length of prices - 1:', '  while walls is not empty and prices[walls[length of walls - 1]] <= prices[i]:', '    walls.pop_back()', '  wall = -1', '  if walls is not empty:', '    wall = walls[length of walls - 1]', '  append i - wall to answer', '  append i to walls', 'return answer'],
          added: [3, 4, 9]
        }
      ],
      generateSteps({ prices }) {
        const steps = [];
        const answer = [];
        const walls = [];
        let asks = 0;
        const push = (o) => steps.push({ items: tiles(prices), trays: [{ label: 'kept days (their prices)', items: walls.map((j) => ({ id: `w${j}`, val: prices[j] })), active: walls.length ? [walls.length - 1] : [] }, tray('spans', answer)], ...o });
        push({ say: 'Keep only days that can still stop somebody. The list is empty.', pseudoLine: [0, 1], cppLine: [4, 5] });
        prices.forEach((p, i) => {
          const gone = walls.filter((j) => prices[j] <= p);
          if (asks < 3 && walls.length && i > 1 && (gone.length || asks < 1)) {
            asks++;
            const list = walls.map((j) => prices[j]).join(', ');
            push({
              say: `Day ${i} has the price ${p}. Kept are the prices ${list}.`, active: [i], pseudoLine: [3, 4], cppLine: [7, 8],
              ask: ask(`Kept are the prices ${list}. Now comes ${p}. Which are dropped?`,
                [gone.length ? gone.map((j) => prices[j]).join(', ') : 'None', gone.length ? `They are not higher than ${p}.` : `The last one is higher than ${p}.`, true],
                ['None', `${prices[walls[walls.length - 1]]} is not higher than ${p}, so ${p} hides it.`], [list, 'A higher price is still needed.'], [`Only ${prices[walls[0]]}`, 'Dropping starts at the newest day.'], ['The new one', 'The new day is always kept.'])
            });
          }
          while (walls.length && prices[walls[walls.length - 1]] <= p) {
            const j = walls.pop();
            push({ say: `${prices[j]} is not higher than ${p}. Drop it.`, active: [i], special: { [j]: 'dropped' }, pseudoLine: [3, 4], cppLine: [7, 8] });
          }
          const wall = walls.length ? walls[walls.length - 1] : -1;
          answer.push(i - wall);
          push({ say: wall >= 0 ? `The wall is ${prices[wall]} on day ${wall}. The span is ${i} - ${wall} = ${i - wall}.` : `No kept day is higher. The span reaches back to the start: ${i + 1}.`, active: [i], range: [wall + 1, i], special: wall >= 0 ? { [wall]: 'wall' } : {}, pseudoLine: [5, 6, 7, 8], cppLine: [10, 11, 12, 14] });
          walls.push(i);
          push({ say: `Keep day ${i} with the price ${p}.`, active: [i], pseudoLine: 9, cppLine: 15 });
        });
        if (!asks) push({ say: 'Every day has its span.', pseudoLine: 9, cppLine: 15, ask: ask('Which day is always on the list at the end?', ['The last day', 'Nothing has come after it to hide it.', true], ['The first day', 'A later high price may have dropped it.'], ['The cheapest day', 'Low days are dropped first.']) });
        push({ say: `The spans are ${answer.join(', ')}.`, pseudoLine: 10, cppLine: 17, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Stopping at an equal price. "Not higher" lets equal prices pass.',
    'Counting the wall itself as part of the span.',
    'Dropping only one day instead of all that are hidden.'
  ],
  quiz: [
    {
      q: 'The prices are $9, 8, 7$. What are the spans?',
      choices: [
        { text: '$1, 1, 1$', why: 'The day before is always higher.', right: true },
        { text: '$1, 2, 3$', why: 'That would be rising prices.' },
        { text: '$0, 0, 0$', why: 'The day itself counts.' }
      ]
    },
    {
      q: 'The prices are $3, 3, 3$. What are the spans?',
      choices: [
        { text: '$1, 2, 3$', why: 'Equal prices do not stop the walk back.', right: true },
        { text: '$1, 1, 1$', why: 'Only a higher price would do that.' },
        { text: '$3, 3, 3$', why: 'The first day has no days before it.' }
      ]
    },
    {
      q: 'What is true about the prices of the kept days, from old to new?',
      choices: [
        { text: 'They fall', why: 'A new day drops every kept day that is not higher.', right: true },
        { text: 'They rise', why: 'A lower day would hide nothing, but a higher one drops those before it.' },
        { text: 'They have no order', why: 'The dropping rule gives them one.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'With the walls each of the $n$ days is kept once and dropped at most once. Looking back day by day takes up to $n^2$ steps.',
    space: '$O(n)$',
    spaceExplain: 'With falling prices, all days are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/stock-span-problem',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/stock-span-problem'
  }
};
