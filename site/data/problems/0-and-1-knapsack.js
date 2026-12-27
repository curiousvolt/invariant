// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: '0-and-1-knapsack',
  topic: 'dp',
  title: '0 and 1 Knapsack',
  summary: 'There are $n$ things. Thing $i$ has the weight `weights[i]` and the value `values[i]`. A bag holds at most `room` in weight. Each thing is taken whole or not at all, and only once. What is the largest total value that fits?',
  defaultInput: { weights: [3, 4, 5, 2], values: [5, 6, 9, 2], room: 8 },
  extraInputs: [{ weights: [4], values: [7], room: 3 }, { weights: [4], values: [7], room: 4 }, { weights: [1, 2, 3], values: [6, 10, 12], room: 5 }, { weights: [5, 4], values: [10, 40], room: 4 }],
  makeInput() {
    const n = 4;
    return { weights: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 5)), values: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 12)), room: 6 + Math.floor(Math.random() * 4) };
  },
  expected({ weights, values, room }) {
    // every selection
    const n = weights.length;
    if (values.length !== n) throw new Error('each thing needs a weight and a value');
    let best = 0;
    for (let pick = 0; pick < 2 ** n; pick++) {
      let w = 0;
      let v = 0;
      for (let i = 0; i < n; i++) if ((pick >> i) & 1) { w += weights[i]; v += values[i]; }
      if (w <= room) best = Math.max(best, v);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& w, const vector<int>& v, int room) {',
    '    int best = 0;',
    '    for (int pick = 0; pick < (1 << w.size()); ++pick) {',
    '      int a = 0, b = 0;',
    '      for (size_t i = 0; i < w.size(); ++i) if (pick >> i & 1) { a += w[i]; b += v[i]; }',
    '      if (a <= room && b > best) best = b;',
    '    }',
    '    return best;',
    '  };',
    '  if (bestValue({1, 2, 3}, {60, 100, 120}, 5) != 220 || bestValue({5, 4, 6, 3}, {10, 40, 30, 50}, 10) != 90) return 1;',
    '  if (bestValue({}, {}, 5) != 0 || bestValue({2}, {9}, 0) != 0 || bestValue({2}, {9}, 100) != 9) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = rand() % 10, room = rand() % 30;',
    '    vector<int> w(n), v(n);',
    '    for (int i = 0; i < n; ++i) { w[i] = 1 + rand() % 12; v[i] = rand() % 50; }',
    '    if (bestValue(w, v, room) != ref(w, v, room)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Taking the best value for its weight first works only if you may cut things in pieces. Here you may not.',
    uses: [
      { title: 'Choosing projects', detail: 'There is a fixed budget. Each project costs something and brings something, and half a project is worth nothing.' },
      { title: 'Loading', detail: 'Which parcels go on the last lorry of the day, if it can carry only so much?' }
    ]
  },
  story: {
    title: 'Why greedy fails here',
    text: 'In "Fractional knapsack" you fill the rest of the bag with a piece of the next thing. Without pieces, a gap can remain, and a different choice may fill the bag better. So you must compare choices. For each thing there are two: leave it, and nothing changes. Or take it, and the bag has less room for all the others. To look up the second case, you need the best value for every smaller room. That is the table.'
  },
  guessFirst: {
    question: 'The bag holds $10$. The things are: weight $6$ value $13$, weight $5$ value $10$, weight $5$ value $10$. What is best?',
    choices: ['$13$, take the most valuable one', '$20$, take the two of weight $5$', '$23$, take the first two'],
    correctIndex: 1,
    explanation: 'The first one is the best for its weight, but it leaves a gap of $4$ that nothing fits into. The first two together weigh $11$, which is too much.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'table',
      name: 'A table: things and room',
      wasteful: null,
      idea: '`best[i][r]` is the largest value with the first $i$ things and room $r$. Either thing $i$ stays out, which gives `best[i - 1][r]`, or it goes in, which gives its value plus `best[i - 1][r - weight]`.',
      hasCallStack: false,
      pseudo: [
        'procedure bestValue(weights, values, room):',
        '  n = length of weights',
        '  best = array of size n + 1 filled with array of size room + 1 filled with 0',
        '  for i from 1 to n:',
        '    w = weights[i - 1]',
        '    v = values[i - 1]',
        '    for r from 0 to room:',
        '      best[i][r] = best[i - 1][r]',
        '      if w <= r:',
        '        best[i][r] = max(best[i][r], v + best[i - 1][r - w])',
        '  return best[n][room]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int bestValue(vector<int> weights, vector<int> values, int room) {',
        '    int n = static_cast<int>(weights.size());',
        '    vector<vector<int>> best(n + 1, vector<int>(room + 1, 0));',
        '    for (int i = 1; i <= n; ++i) {',
        '        int w = weights[i - 1];',
        '        int v = values[i - 1];',
        '        for (int r = 0; r <= room; ++r) {',
        '            best[i][r] = best[i - 1][r];',
        '            if (w <= r) {',
        '                best[i][r] = max(best[i][r], v + best[i - 1][r - w]);',
        '            }',
        '        }',
        '    }',
        '    return best[n][room];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You hold one thing over the bag. Which two results do you compare?',
          answer: 'The best without it, with all the room. And its value plus the best of the others in the room that is left.',
          choices: [
            { text: 'Best without it, and its value plus the best for the smaller room', why: 'One of the two is the best there is.', right: true },
            { text: 'Its value and the value of the next thing', why: 'It matters how well the whole bag is filled.' },
            { text: 'Its weight and the room', why: 'That only says whether it fits.' }
          ],
          code: ['for each thing: leave it, or take it and have less room for the others'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'If you take a thing of weight $3$ into a bag of $8$, you must know the best for room $5$. For which rooms do you need results?',
          answer: 'For all from $0$ to `room`, since you do not know beforehand which ones will be asked for.',
          choices: [
            { text: 'For every room from $0$ to `room`', why: 'So there are two loops: over the things, and over the rooms.', right: true },
            { text: 'Only for the full room', why: 'Then you cannot look up what fits beside a thing.' },
            { text: 'Only for rooms equal to some weight', why: 'What is left can be any number.' }
          ],
          code: ['for each thing i:', '  for each room r from 0 to room:', '    find the best with the first i things and room r'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Thing $i$ weighs $3$ and is worth $5$. With the things before it, the best is $7$ for room $8$ and $6$ for room $5$. What is the best for room $8$ now?',
          answer: '$11$: leaving it gives $7$, taking it gives $5 + 6 = 11$.',
          choices: [
            { text: '$11$', why: '$\\max(7, 5 + 6)$.', right: true },
            { text: '$12$', why: '$5 + 7$ forgets that the thing takes up room.' },
            { text: '$7$', why: 'Taking it is better by $4$.' }
          ],
          code: ['for each thing i, with weight w and value v:', '  for each room r from 0 to room:', '    leave = best[i - 1][r]', '    take = v + best[i - 1][r - w]', '    best[i][r] = the larger one'],
          added: [0, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What stands in row $0$ of the table?',
          answer: 'Only zeros. Without any things the bag is worth nothing.',
          choices: [
            { text: 'Only zeros', why: 'It is the start: no thing has been looked at.', right: true },
            { text: 'The values of the first thing', why: 'The first thing gets row $1$.' },
            { text: 'The rooms from $0$ to `room`', why: 'The rooms are the columns. The table holds values.' }
          ],
          code: ['n = length of weights', 'best = array of size n + 1 filled with array of size room + 1 filled with 0', 'for i from 1 to n:', '  w = weights[i - 1]', '  v = values[i - 1]', '  for r from 0 to room:', '    best[i][r] = best[i - 1][r]', '    best[i][r] = max(best[i][r], v + best[i - 1][r - w])', 'return best[n][room]'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The thing weighs $5$ and the room is $4$. What is the best then?',
          answer: 'The same as without the thing. It does not fit.',
          choices: [
            { text: 'The same as without it', why: '`r - w` would be negative, so taking it must not even be looked up.', right: true },
            { text: '$0$', why: 'Other things may still fit.' },
            { text: 'Its value', why: 'It cannot go in.' }
          ],
          code: ['n = length of weights', 'best = array of size n + 1 filled with array of size room + 1 filled with 0', 'for i from 1 to n:', '  w = weights[i - 1]', '  v = values[i - 1]', '  for r from 0 to room:', '    best[i][r] = best[i - 1][r]', '    if w <= r:', '      best[i][r] = max(best[i][r], v + best[i - 1][r - w])', 'return best[n][room]'],
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why `weights[i - 1]` and not `weights[i]`?',
          answer: 'Row $1$ is for the first thing, and that one stands at place $0$ of the list.',
          choices: [
            { text: 'Row $1$ belongs to the thing at place $0$', why: 'Row $0$ is taken by "no things at all".', right: true },
            { text: 'The last thing should be left out', why: 'With $i = n$, place $n - 1$ is read. Nothing is left out.' },
            { text: 'To compare with the thing before', why: 'Things are not compared with each other.' }
          ],
          code: ['procedure bestValue(weights, values, room):', '  n = length of weights', '  best = array of size n + 1 filled with array of size room + 1 filled with 0', '  for i from 1 to n:', '    w = weights[i - 1]', '    v = values[i - 1]', '    for r from 0 to room:', '      best[i][r] = best[i - 1][r]', '      if w <= r:', '        best[i][r] = max(best[i][r], v + best[i - 1][r - w])', '  return best[n][room]'],
          added: [0]
        }
      ],
      generateSteps({ weights, values, room }) {
        const n = weights.length;
        const best = [Array(room + 1).fill(0)];
        const steps = [];
        let asks = 0;
        const push = (o, active = []) => steps.push({
          items: weights.map((w, id) => ({ id, val: `${w}:${values[id]}` })),
          grid: asTiles({ rows: [Array.from({ length: room + 1 }, (_, r) => r), ...best.map((row) => [...row])], active: active.map(([i, r]) => [i + 1, r]), done: Array.from({ length: room + 1 }, (_, r) => [0, r]) }),
          ...o
        });
        push({ say: 'The tiles show weight:value. The top line of the table shows the rooms. Without things, every value is 0.', vars: { n, room }, pseudoLine: [1, 2], cppLine: [5, 6] });
        for (let i = 1; i <= n; i++) {
          const w = weights[i - 1];
          const v = values[i - 1];
          const old = best[i - 1];
          const row = old.map((x, r) => (w <= r ? Math.max(x, v + old[r - w]) : x));
          if (asks < 3 && i > 1 && w <= room) {
            asks++;
            push({
              say: `Thing ${i} weighs ${w} and is worth ${v}. Look at the room ${room}.`,
              ask: { q: `Without this thing, the best is ${old[room]} for room ${room} and ${old[room - w]} for room ${room - w}. The thing weighs ${w} and is worth ${v}. What is the best for room ${room} now?`, choices: [
                { text: `${row[room]}`, why: `Leave it: ${old[room]}. Take it: ${v} + ${old[room - w]} = ${v + old[room - w]}.`, right: true },
                ...others(row[room], [[v + old[room], 'If you take it, there is less room for the others.'], [Math.min(old[room], v + old[room - w]), 'That is the worse one of the two choices.'], [row[room] + 1, 'Compare leaving it with taking it, nothing else.'], [row[room] + 2, 'Compare leaving it with taking it, nothing else.']])
              ] },
              vars: { i, w, v }, pseudoLine: [3, 4, 5], cppLine: [7, 8, 9], active: [i - 1]
            }, w === 0 ? [[i - 1, room]] : [[i - 1, room], [i - 1, room - w]]);
          }
          best.push(row);
          const better = row.map((x, r) => r).filter((r) => row[r] > old[r]);
          push({ say: better.length ? `Thing ${i} (weight ${w}, value ${v}) improves the lit places.` : w > room ? `Thing ${i} weighs ${w} and never fits.` : `Thing ${i} (weight ${w}, value ${v}) improves nothing.`, vars: { i, w, v }, pseudoLine: w > room ? [6, 7, 8] : [6, 7, 8, 9], cppLine: w > room ? [10, 11, 12] : [10, 11, 12, 13], active: [i - 1] }, better.map((r) => [i, r]));
        }
        push({ say: `The answer stands in the last row at room ${room}: ${best[n][room]}.`, vars: { n, room }, pseudoLine: 10, cppLine: 17, result: best[n][room] }, [[n, room]]);
        return steps;
      }
    },
    {
      id: 'one-row',
      name: 'One row is enough',
      wasteful: 'Each row reads only the row just above it. All older rows are kept for nothing.',
      idea: 'Keep a single row and write over it. Go from large rooms to small ones: then the places to the left still hold the values without the current thing.',
      hasCallStack: false,
      pseudo: [
        'procedure bestValue(weights, values, room):',
        '  best = array of size room + 1 filled with 0',
        '  for i from 0 to length of weights - 1:',
        '    w = weights[i]',
        '    v = values[i]',
        '    for r from room down to w:',
        '      best[r] = max(best[r], v + best[r - w])',
        '  return best[room]'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int bestValue(vector<int> weights, vector<int> values, int room) {',
        '    vector<int> best(room + 1, 0);',
        '    for (int i = 0; i < static_cast<int>(weights.size()); ++i) {',
        '        int w = weights[i];',
        '        int v = values[i];',
        '        for (int r = room; r >= w; --r) {',
        '            best[r] = max(best[r], v + best[r - w]);',
        '        }',
        '    }',
        '    return best[room];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Each row of the table is worked out from the one above. What can you save?',
          answer: 'All rows but one. Change the row in place.',
          choices: [
            { text: 'All rows but one', why: 'The old values are needed only until they are replaced.', right: true },
            { text: 'Every second column', why: 'All rooms can be asked for.' },
            { text: 'Nothing, all rows are needed at the end', why: 'Only one place of the last row is the answer.' }
          ],
          code: ['keep one row with the best value for each room, and improve it with each thing'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do for each thing?',
          answer: 'Go through the rooms in which it fits, and improve the value there if you can.',
          choices: [
            { text: 'Improve the value of each room in which it fits', why: 'All other rooms keep their value.', right: true },
            { text: 'Improve only the value of the full room', why: 'Later things need the smaller rooms.' },
            { text: 'Set all values to $0$ again', why: 'That would throw away the results so far.' }
          ],
          code: ['for each thing:', '  for each room r in which it fits:', '    improve best[r]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What does "leave it" look like when there is only one row?',
          answer: 'Nothing has to be done: `best[r]` still holds the value without the thing.',
          choices: [
            { text: '`best[r]` stays as it is', why: 'So `max(best[r], ...)` contains both choices.', right: true },
            { text: '`best[r]` becomes `best[r - w]`', why: 'That is the value for a smaller room.' },
            { text: '`best[r]` becomes $0$', why: 'The things before would be lost.' }
          ],
          code: ['for each thing with weight w and value v:', '  for each room r in which it fits:', '    best[r] = max(best[r], v + best[r - w])'],
          added: [0, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How long is the row?',
          answer: '`room + 1` places, for the rooms from $0$ to `room`.',
          choices: [
            { text: '`room + 1`', why: 'Room $0$ counts too: it is needed when a thing fits exactly.', right: true },
            { text: '`room`', why: 'Then `best[room]` would not exist.' },
            { text: 'As long as the list of things', why: 'The places stand for rooms, not for things.' }
          ],
          code: ['best = array of size room + 1 filled with 0', 'for i from 0 to length of weights - 1:', '  w = weights[i]', '  v = values[i]', '  for each room r in which it fits:', '    best[r] = max(best[r], v + best[r - w])', 'return best[room]'],
          added: [0, 1, 2, 3, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'A thing has weight $2$ and value $3$, and the row holds only zeros. You go from small rooms to large ones by mistake. What do you get for room $4$?',
          answer: '$6$: room $2$ gets $3$, and room $4$ builds on it with the same thing once more.',
          choices: [
            { text: '$6$, the thing is used twice', why: 'Going down, room $4$ is done before room $2$ changes.', right: true },
            { text: '$3$, as it should be', why: '`best[2]` has already been changed when room $4$ gets its turn.' },
            { text: '$0$', why: 'The thing fits, so there is something in the bag.' }
          ],
          code: ['best = array of size room + 1 filled with 0', 'for i from 0 to length of weights - 1:', '  w = weights[i]', '  v = values[i]', '  for r from room down to w:', '    best[r] = max(best[r], v + best[r - w])', 'return best[room]'],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Where did the test `w <= r` go?',
          answer: 'Into the loop: it stops at $w$, so smaller rooms are never touched.',
          choices: [
            { text: 'Into the end of the loop', why: 'From `room` down to `w`, the thing always fits.', right: true },
            { text: 'It is missing, and that is a mistake', why: '`r - w` is never negative here.' },
            { text: 'It is not needed, everything fits', why: 'A heavy thing does not. Then the loop does not run at all.' }
          ],
          code: ['procedure bestValue(weights, values, room):', '  best = array of size room + 1 filled with 0', '  for i from 0 to length of weights - 1:', '    w = weights[i]', '    v = values[i]', '    for r from room down to w:', '      best[r] = max(best[r], v + best[r - w])', '  return best[room]'],
          added: [0]
        }
      ],
      generateSteps({ weights, values, room }) {
        const best = Array(room + 1).fill(0);
        const steps = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: weights.map((w, id) => ({ id, val: `${w}:${values[id]}` })), grid: asTiles(table(best, hot)), ...o });
        push({ say: 'The tiles show weight:value. The row holds the best value for each room, 0 at the start.', vars: { room }, pseudoLine: 1, cppLine: 5 });
        weights.forEach((w, i) => {
          const v = values[i];
          const next = best.map((x, r) => (w <= r ? Math.max(x, v + best[r - w]) : x));
          const better = next.map((x, r) => r).filter((r) => next[r] > best[r]);
          if (asks < 2 && i > 0 && w <= room) {
            asks++;
            push({
              say: `Now the thing with weight ${w} and value ${v}.`,
              ask: { q: `The thing weighs ${w} and is worth ${v}. Which room gets its turn first?`, choices: [
                { text: `Room ${room}, then down to ${w}`, why: 'So each place still reads old values, without this thing.', right: true },
                { text: `Room ${w}, then up to ${room}`, why: 'Then the same thing could go in several times.' },
                { text: `Room 0, then up to ${w}`, why: 'In smaller rooms the thing does not fit at all.' }
              ].filter((c, k) => w < room || k !== 1).concat(w < room ? [] : [{ text: 'All rooms get a turn, in any order', why: 'In smaller rooms the thing does not fit.' }]) },
              vars: { i, w, v }, pseudoLine: [3, 4], cppLine: [7, 8], active: [i]
            });
          }
          next.forEach((x, r) => { best[r] = x; });
          push({ say: better.length ? `Weight ${w}, value ${v}: ${better.length === 1 ? `room ${better[0]} gets` : `the rooms ${better.join(', ')} get`} a better value.` : w > room ? `Weight ${w} never fits.` : `Weight ${w}, value ${v}: nothing gets better.`, vars: { i, w, v }, pseudoLine: w > room ? 5 : [5, 6], cppLine: w > room ? 9 : [9, 10], active: [i] }, better);
        });
        push({ say: `The best value for room ${room} is ${best[room]}.`, vars: { room }, pseudoLine: 7, cppLine: 13, result: best[room] }, [room]);
        return steps;
      }
    }
  ],
  slips: [
    'Taking the things with the best value for their weight first. That is right only if you may cut them.',
    'Walking the single row upwards, so that a thing is packed several times.',
    'Looking up `best[r]` and not `best[r - w]` when the thing is taken.'
  ],
  quiz: [
    {
      q: 'The things are 2:3, 3:4 and 4:6 (weight:value), and the room is $5$. What is the best value?',
      choices: [
        { text: '$7$', why: '2 + 3 = 5 in weight, 3 + 4 = 7 in value.', right: true },
        { text: '$6$', why: 'The last thing alone is good, but the first two are better.' },
        { text: '$9$', why: '2:3 and 4:6 weigh 6 together.' }
      ]
    },
    {
      q: 'Every thing may now be taken as often as you like. What do you change in the version with one row?',
      choices: [
        { text: 'Go from small rooms to large ones', why: 'What was a mistake before is just what you want now.', right: true },
        { text: 'Run the whole code twice', why: 'That allows each thing at most twice.' },
        { text: 'Nothing', why: 'Going down, each thing goes in at most once.' }
      ]
    },
    {
      q: 'What does "Subset sum equals to target" have to do with this task?',
      choices: [
        { text: 'It is the same walk, with yes and no in place of values', why: 'Take or leave, and look up the smaller sum.', right: true },
        { text: 'Nothing, there are no values there', why: 'The table is built in the same way.' },
        { text: 'It is this task with all weights equal', why: 'The numbers there play the part of the weights.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot c)$',
    timeExplain: 'For each of the $n$ things, every room up to $c$ (the size of the bag) is looked at once.',
    space: '$O(c)$',
    spaceExplain: 'One row with a place for each room. The full table needs $O(n \\cdot c)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/0-and-1-knapsack',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/01-knapsack'
  }
};
