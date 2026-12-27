// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'floyd-warshall-algorithm',
  topic: 'graphs',
  title: 'Floyd-Warshall Algorithm',
  summary: 'A table holds the lengths of the direct roads between $n$ places, with $-1$ where there is no road. Find the shortest way between every two places. (Lengths are not negative.)',
  defaultInput: { road: [[0, 3, -1, 7], [8, 0, 2, -1], [5, -1, 0, 1], [2, -1, -1, 0]] },
  extraInputs: [{ road: [[0]] }, { road: [[0, -1], [4, 0]] }, { road: [[0, 1, 9], [-1, 0, 1], [-1, -1, 0]] }],
  makeInput() {
    return { road: Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (__, j) => (i === j ? 0 : Math.random() < 0.35 ? -1 : 1 + Math.floor(Math.random() * 9)))) };
  },
  expected({ road }) {
    const n = road.length;
    return road.map((_, s) => {
      const d = Array(n).fill(Infinity);
      d[s] = 0;
      for (let k = 0; k < n; k++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (road[a][b] >= 0) d[b] = Math.min(d[b], d[a] + road[a][b]);
      return d.map((x) => (x === Infinity ? -1 : x));
    });
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 7;',
    '    vector<vector<int>> g(n, vector<int>(n));',
    '    for (int i = 0; i < n; ++i) for (int j = 0; j < n; ++j) g[i][j] = i == j ? 0 : rand() % 2 ? -1 : 1 + rand() % 20;',
    '    vector<vector<int>> want(n, vector<int>(n));',
    '    for (int s = 0; s < n; ++s) {',
    '      vector<int> d(n, 1000000);',
    '      d[s] = 0;',
    '      for (int k = 0; k < n; ++k) for (int a = 0; a < n; ++a) for (int b = 0; b < n; ++b) if (g[a][b] >= 0) d[b] = min(d[b], d[a] + g[a][b]);',
    '      for (int j = 0; j < n; ++j) want[s][j] = d[j] >= 1000000 ? -1 : d[j];',
    '    }',
    '    if (allDistances(g) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Three loops inside each other, one line of work, and you know every distance on the map. The only trick is which loop stands outside.',
    uses: [
      { title: 'Tables of distances', detail: 'The table in the back of a road map, with the distance between every two towns.' },
      { title: 'Who can reach whom', detail: 'The same three loops answer it if you store yes and no instead of lengths.' }
    ]
  },
  story: {
    title: 'Allow one more stop at a time',
    text: 'At first only direct roads are allowed. Then you may also change at place $0$. For each pair you ask: is it shorter to go from $i$ to $0$ and from there to $j$? Then place $1$ may be used as well, then place $2$. When every place has been allowed, the table holds the true shortest ways.'
  },
  guessFirst: {
    question: 'So far the way from $i$ to $j$ has length $9$. Now stops at $k$ are allowed, with $4$ from $i$ to $k$ and $3$ from $k$ to $j$. What is the new value?',
    choices: ['$7$', '$9$', '$16$'],
    correctIndex: 0,
    explanation: 'The way over $k$ has length $4 + 3 = 7$, and that is shorter than $9$.'
  },
  onlyOneNote: 'You could also search from each place on its own. With $n$ places in one table, the three loops are shorter to write and just as good.',
  approaches: [
    {
      id: 'one-more-stop',
      name: 'Allow one more stop at a time',
      wasteful: null,
      idea: 'For each place $k$, check for every pair whether the way over $k$ is shorter, and keep the shorter one.',
      hasCallStack: false,
      pseudo: [
        'procedure allDistances(road):',
        '  dist = copy of road',
        '  n = length of dist',
        '  for k from 0 to n - 1:',
        '    for i from 0 to n - 1:',
        '      for j from 0 to n - 1:',
        '        if dist[i][k] != -1 and dist[k][j] != -1:',
        '          sum = dist[i][k] + dist[k][j]',
        '          if dist[i][j] == -1 or sum < dist[i][j]:',
        '            dist[i][j] = sum',
        '  return dist'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<vector<int>> allDistances(const vector<vector<int>>& road) {',
        '    vector<vector<int>> dist = road;',
        '    int n = dist.size();',
        '    for (int k = 0; k < n; k++) {',
        '        for (int i = 0; i < n; i++) {',
        '            for (int j = 0; j < n; j++) {',
        '                if (dist[i][k] != -1 && dist[k][j] != -1) {',
        '                    int sum = dist[i][k] + dist[k][j];',
        '                    if (dist[i][j] == -1 || sum < dist[i][j]) {',
        '                        dist[i][j] = sum;',
        '                    }',
        '                }',
        '            }',
        '        }',
        '    }',
        '    return dist;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A shortest way from $i$ to $j$ passes through $k$. How can you split it?',
          answer: 'Into the shortest way from $i$ to $k$ and the shortest way from $k$ to $j$.',
          choices: [
            { text: '`dist[i][k] + dist[k][j]`', why: 'If one half could be shorter, the whole could be shorter.', right: true },
            { text: 'Into single roads', why: 'You do not know yet which roads they are.' },
            { text: 'It cannot be split', why: 'Every stop splits a way in two.' }
          ],
          code: ['the way over k has length dist[i][k] + dist[k][j]'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Allow one more place as a stop, and check all pairs again.',
          choices: [
            { text: 'One round for each place $k$', why: 'After round $k$, the stops $0$ to $k$ are allowed.', right: true },
            { text: 'One round for each road', why: 'Roads are in the table from the beginning.' },
            { text: 'One round for each length', why: 'Lengths can be any numbers.' }
          ],
          code: ['for each place k:', '  for each pair i, j: is the way over k shorter?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens for one pair?',
          answer: 'Compare the present value with the way over $k$ and keep the smaller.',
          choices: [
            { text: 'Keep the smaller of `dist[i][j]` and `dist[i][k] + dist[k][j]`', why: 'So the table always holds the best way with the allowed stops.', right: true },
            { text: 'Write down the way over $k$', why: 'It may be longer.' },
            { text: 'Add the way over $k$ to the value', why: 'You choose one way, not both.' }
          ],
          code: ['for each place k:', '  for each pair i, j:', '    dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How many tables do you need?',
          answer: 'One. It may be changed in place.',
          choices: [
            { text: 'One table', why: 'In round $k$, the row and the column of $k$ do not change, so nothing is spoiled.', right: true },
            { text: 'One for each round', why: 'Older rounds are never needed.' },
            { text: 'Two that take turns', why: 'That works too, but it is not needed.' }
          ],
          code: ['procedure allDistances(road):', '  dist = copy of road', '  n = length of dist', 'for each place k, for each pair i, j: keep the shorter of the old way and the way over k'],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does the way over $k$ exist at all?',
          answer: 'When both halves exist.',
          choices: [
            { text: 'Neither `dist[i][k]` nor `dist[k][j]` is $-1$', why: '$-1$ stands for "no way" and must not be added.', right: true },
            { text: 'When `dist[i][j]` exists', why: 'The pair may get its first way now.' },
            { text: 'Always', why: 'One half may be missing.' }
          ],
          code: ['procedure allDistances(road):', '  dist = copy of road', '  n = length of dist', '  for k from 0 to n - 1:', '    for i from 0 to n - 1:', '      for j from 0 to n - 1:', '        if dist[i][k] != -1 and dist[k][j] != -1:', '          sum = dist[i][k] + dist[k][j]', '          if dist[i][j] == -1 or sum < dist[i][j]:', '            dist[i][j] = sum', '  return dist'],
          added: [3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why must $k$ be the outer loop?',
          answer: 'All pairs must know the best ways with the stops before $k$, before $k$ is allowed.',
          choices: [
            { text: 'Because the halves must be ready for all pairs', why: 'With $k$ inside, a pair would be finished before its halves are known.', right: true },
            { text: 'It is only a habit', why: 'With another order the answer can be wrong.' },
            { text: 'Because it is faster', why: 'The number of steps is the same.' }
          ],
          code: ['procedure allDistances(road):', '  dist = copy of road', '  n = length of dist', '  for k from 0 to n - 1:', '    for i from 0 to n - 1:', '      for j from 0 to n - 1:', '        if dist[i][k] != -1 and dist[k][j] != -1:', '          sum = dist[i][k] + dist[k][j]', '          if dist[i][j] == -1 or sum < dist[i][j]:', '            dist[i][j] = sum', '  return dist'],
          added: [3]
        }
      ],
      generateSteps({ road }) {
        const dist = road.map((row) => [...row]);
        const n = dist.length;
        const steps = [];
        let asks = 0;
        let stop = 'none';
        const show = (x) => (x < 0 ? '·' : x);
        const push = (o, hot = [], from = []) => {
          const g = cells([['', ...dist.map((_, j) => `to ${j}`)], ...dist.map((row, i) => [`from ${i}`, ...row.map(show)])], hot.map(([i, j]) => [i + 1, j + 1]), from.map(([i, j]) => [i + 1, j + 1]));
          steps.push({ items: [], grid: g, vars: { 'new stop': stop }, ...o });
        };
        push({ say: 'At first only direct roads count. A dot means that no way is known.', pseudoLine: [1, 2], cppLine: [4, 5] });
        for (let k = 0; k < n; k++) {
          stop = k;
          const line = [];
          for (let x = 0; x < n; x++) if (x !== k) line.push([k, x], [x, k]);
          push({ say: `Now place ${k} may be used as a stop. All ways over it use its row and its column.`, pseudoLine: 3, cppLine: 6 }, [], line);
          let changed = 0;
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            if (dist[i][k] < 0 || dist[k][j] < 0) continue;
            const sum = dist[i][k] + dist[k][j];
            const old = dist[i][j];
            if (old >= 0 && sum >= old) continue;
            changed++;
            if (asks < 4) {
              asks++;
              push({ say: `Look at the way from ${i} to ${j}.`, pseudoLine: [6, 7], cppLine: [9, 10], ask: ask(`From ${i} to ${k}: ${dist[i][k]}. From ${k} to ${j}: ${dist[k][j]}. The way from ${i} to ${j} is ${old < 0 ? 'unknown' : `${old} so far`}. What is it now?`, [sum, `${dist[i][k]} + ${dist[k][j]} = ${sum}.`, true], [old < 0 ? 'still unknown' : old, `The way over ${k} is ${old < 0 ? 'the first one' : 'shorter'}.`], [Math.max(dist[i][k], dist[k][j]), 'Both halves have to be walked.'], [sum + 1, 'Add the two halves.']) }, [[i, j]], [[i, k], [k, j]]);
            }
            dist[i][j] = sum;
            push({ say: `From ${i} to ${j} over ${k}: ${dist[i][k]} + ${dist[k][j]} = ${sum}${old < 0 ? '' : `, shorter than ${old}`}.`, pseudoLine: [8, 9], cppLine: [11, 12] }, [[i, j]], [[i, k], [k, j]]);
          }
          if (!changed) push({ say: `Place ${k} makes no way shorter.`, pseudoLine: [4, 5], cppLine: [7, 8] }, [], line);
        }
        push({ say: 'Every place has been allowed as a stop. The table is complete.', pseudoLine: 10, cppLine: 18, result: dist });
        return steps;
      }
    }
  ],
  slips: [
    'Putting the loop over $k$ inside.',
    'Adding $-1$ as if it were a length.',
    'Forgetting that the way from a place to itself has length $0$.'
  ],
  quiz: [
    {
      q: 'After the round for $k = 1$, what does `dist[i][j]` hold?',
      choices: [
        { text: 'The shortest way that uses only the places $0$ and $1$ as stops', why: 'Other stops are not allowed yet.', right: true },
        { text: 'The shortest way of all', why: 'A later stop may still shorten it.' },
        { text: 'The shortest way with exactly two stops', why: 'It may use fewer.' }
      ]
    },
    {
      q: 'There are $100$ places. How often is the innermost line reached?',
      choices: [
        { text: '$1\\,000\\,000$ times', why: '$100 \\cdot 100 \\cdot 100$.', right: true },
        { text: '$10\\,000$ times', why: 'That is the number of pairs, for one stop.' },
        { text: '$300$ times', why: 'The loops are inside each other, so the numbers are multiplied.' }
      ]
    },
    {
      q: 'Lengths may be negative. How could you see a negative circle at the end?',
      choices: [
        { text: 'A value on the diagonal is below $0$', why: 'Then a place can reach itself with a negative sum.', right: true },
        { text: 'A value is $-1$ in the first row', why: 'Any single value can be negative then.' },
        { text: 'It cannot be seen', why: 'The diagonal shows it.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^3)$',
    timeExplain: 'For each of the $n$ stops, all $n^2$ pairs are checked.',
    space: '$O(n^2)$',
    spaceExplain: 'One table with a value for each pair.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/floyd-warshall-algorithm',
    blog: null
  }
};
