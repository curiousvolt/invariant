// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'most-stones-removed-with-same-row-or-column',
  topic: 'graphs',
  title: 'Most stones removed with same row or column',
  summary: 'Stones lie on some points of a board, at most one on each point. You may take a stone away if another stone that is still there lies in the same row or the same column. What is the largest number of stones you can take away?',
  defaultInput: { stones: [[0, 0], [0, 2], [1, 3], [3, 1], [3, 2], [4, 3]] },
  extraInputs: [{ stones: [[0, 0]] }, { stones: [[0, 0], [1, 1], [2, 2]] }, { stones: [[0, 0], [0, 1], [1, 0], [1, 1]] }],
  makeInput() {
    const all = Array.from({ length: 25 }, (_, i) => [Math.floor(i / 5), i % 5]).sort(() => Math.random() - 0.5);
    return { stones: all.slice(0, 5 + Math.floor(Math.random() * 3)) };
  },
  expected({ stones }) {
    const mark = stones.map((_, i) => i);
    for (const _ of stones) stones.forEach((a, i) => stones.forEach((b, j) => (a[0] === b[0] || a[1] === b[1]) && (mark[i] = mark[j] = Math.min(mark[i], mark[j]))));
    return stones.length - new Set(mark).size;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 300; ++t) {',
    '    set<vector<int>> pts;',
    '    for (int i = 0, k = 1 + rand() % 9; i < k; ++i) pts.insert({rand() % 6, rand() % 6});',
    '    vector<vector<int>> s(pts.begin(), pts.end());',
    '    int n = s.size();',
    '    vector<int> best(1 << n, -1);',
    '    best[(1 << n) - 1] = 0;',
    '    int want = 0;',
    '    for (int m = (1 << n) - 1; m > 0; --m) if (best[m] >= 0) {',
    '      want = max(want, best[m]);',
    '      for (int i = 0; i < n; ++i) if ((m >> i) & 1) for (int j = 0; j < n; ++j) if (j != i && ((m >> j) & 1) && (s[i][0] == s[j][0] || s[i][1] == s[j][1])) best[m ^ (1 << i)] = best[m] + 1;',
    '    }',
    '    if (removeStones(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You may take a stone only while a friend of it is still on the board. In which order do you clear the most?',
    uses: [
      { title: 'Keeping one of each group', detail: 'Of every group of linked copies, one must stay as the original.' },
      { title: 'Rows and columns that hang together', detail: 'Tables with shared rows and columns fall into independent blocks.' }
    ]
  },
  story: {
    title: 'The order takes care of itself',
    text: 'Link two stones if they share a row or a column. Then the stones fall into groups. In a group you can always take the stones away from the outside, like leaves of a tree, until one is left. That last one has no friend any more and must stay. Different groups never help each other. So from each group exactly one stone remains.'
  },
  guessFirst: {
    question: '$8$ stones form $3$ groups. How many can be taken away?',
    choices: ['$3$', '$5$', '$7$'],
    correctIndex: 1,
    explanation: 'One stone stays in each group: $8 - 3 = 5$.'
  },
  onlyOneNote: 'The difficulty is to see that the order does not matter. After that it is counting groups, and one way to do this is enough.',
  approaches: [
    {
      id: 'one-stays-per-group',
      name: 'Count groups of rows and columns',
      wasteful: null,
      idea: 'Treat every row and every column as a node. A stone joins its row with its column. The number of groups is the number of stones that must stay.',
      hasCallStack: false,
      pseudo: [
        'procedure top(boss, x):',
        '  while boss[x] != x:',
        '    boss[x] = boss[boss[x]]',
        '    x = boss[x]',
        '  return x',
        'procedure removeStones(stones):',
        '  rows = largest row + 1',
        '  boss = each row and each column is its own boss',
        '  for each (r, c) in stones:',
        '    a = top(boss, r)',
        '    b = top(boss, rows + c)',
        '    boss[b] = a',
        '  groups = 0',
        '  for each row or column x that holds a stone:',
        '    if boss[x] == x:',
        '      groups = groups + 1',
        '  return number of stones - groups'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int top(vector<int>& boss, int x) {',
        '    while (boss[x] != x) {',
        '        boss[x] = boss[boss[x]];',
        '        x = boss[x];',
        '    }',
        '    return x;',
        '}',
        '',
        'int removeStones(const vector<vector<int>>& stones) {',
        '    int rows = 0;',
        '    int cols = 0;',
        '    for (const vector<int>& s : stones) {',
        '        rows = max(rows, s[0] + 1);',
        '        cols = max(cols, s[1] + 1);',
        '    }',
        '    vector<int> boss(rows + cols);',
        '    for (int x = 0; x < rows + cols; x++) {',
        '        boss[x] = x;',
        '    }',
        '    vector<bool> used(rows + cols, false);',
        '    for (const vector<int>& s : stones) {',
        '        int a = top(boss, s[0]);',
        '        int b = top(boss, rows + s[1]);',
        '        boss[b] = a;',
        '        used[s[0]] = true;',
        '        used[rows + s[1]] = true;',
        '    }',
        '    int groups = 0;',
        '    for (int x = 0; x < rows + cols; x++) {',
        '        if (used[x] && boss[x] == x) {',
        '            groups++;',
        '        }',
        '    }',
        '    return (int)stones.size() - groups;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How many stones of one group must stay?',
          answer: 'One. All others can go, from the outside inwards.',
          choices: [
            { text: 'Exactly one', why: 'The last stone has no friend left.', right: true },
            { text: 'None', why: 'The last stone may not be taken.' },
            { text: 'One in each row', why: 'A stone can also go because of its column.' }
          ],
          code: ['answer = number of stones - number of groups'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you find the groups?',
          answer: 'Go through the stones and join what each of them links.',
          choices: [
            { text: 'Let each stone join its row and its column', why: 'All stones of a row then belong together by themselves.', right: true },
            { text: 'Compare each stone with every other', why: 'It works, but needs $n^2$ comparisons.' },
            { text: 'Sort the stones by row', why: 'Links through columns would be lost.' }
          ],
          code: ['for each stone (r, c): join row r with column c', 'count the groups'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens for one stone $(r, c)$?',
          answer: 'Row $r$ and column $c$ now belong to the same group.',
          choices: [
            { text: 'Find the top of both and put one under the other', why: 'If they were one group already, nothing changes.', right: true },
            { text: 'Row $r$ joins all other rows', why: 'Only things linked by a stone belong together.' },
            { text: 'The stone gets a group of its own', why: 'It may link two older groups.' }
          ],
          code: ['for each stone (r, c):', '  put the top of column c under the top of row r', 'groups = number of tops among rows and columns with a stone'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Row $2$ and column $2$ must not be mixed up. How do you number the columns?',
          answer: 'Behind all rows: column $c$ gets the number `rows + c`.',
          choices: [
            { text: '`rows + c`', why: 'So every row and every column has a number of its own.', right: true },
            { text: '`c`, like the rows', why: 'Then row $2$ and column $2$ would be the same node.' },
            { text: '`r * c`', why: 'That mixes many of them up.' }
          ],
          code: ['procedure top(boss, x):', '  while boss[x] != x:', '    boss[x] = boss[boss[x]]', '    x = boss[x]', '  return x', 'procedure removeStones(stones):', '  rows = largest row + 1', '  boss = each row and each column is its own boss', 'for each stone: join its row with its column', 'answer = stones - groups'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which nodes count as a group?',
          answer: 'Those that are their own boss and hold a stone.',
          choices: [
            { text: 'Tops with a stone in their row or column', why: 'Each group has exactly one top.', right: true },
            { text: 'All rows and columns', why: 'Many of them belong to the same group.' },
            { text: 'All tops, also of empty rows', why: 'Empty rows hold no stone and must not be counted.' }
          ],
          code: ['procedure top(boss, x):', '  while boss[x] != x:', '    boss[x] = boss[boss[x]]', '    x = boss[x]', '  return x', 'procedure removeStones(stones):', '  rows = largest row + 1', '  boss = each row and each column is its own boss', '  for each (r, c) in stones:', '    a = top(boss, r)', '    b = top(boss, rows + c)', '    boss[b] = a', '  groups = 0', '  for each row or column x that holds a stone:', '    if boss[x] == x:', '      groups = groups + 1', '  return number of stones - groups'],
          added: [8, 9, 10, 11, 12, 13, 14, 15, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'No two stones share a row or a column. What is the answer?',
          answer: '$0$. There are as many groups as stones.',
          choices: [
            { text: '$0$', why: 'Not one stone has a friend, so none may go.', right: true },
            { text: 'All but one', why: 'That is so only if they form a single group.' },
            { text: 'All', why: 'The rule forbids it.' }
          ],
          code: ['procedure top(boss, x):', '  while boss[x] != x:', '    boss[x] = boss[boss[x]]', '    x = boss[x]', '  return x', 'procedure removeStones(stones):', '  rows = largest row + 1', '  boss = each row and each column is its own boss', '  for each (r, c) in stones:', '    a = top(boss, r)', '    b = top(boss, rows + c)', '    boss[b] = a', '  groups = 0', '  for each row or column x that holds a stone:', '    if boss[x] == x:', '      groups = groups + 1', '  return number of stones - groups'],
          added: [16]
        }
      ],
      generateSteps({ stones }) {
        const R = Math.max(...stones.map((s) => s[0])) + 1;
        const C = Math.max(...stones.map((s) => s[1])) + 1;
        const boss = Array.from({ length: R + C }, (_, x) => x);
        const top = (x) => (boss[x] === x ? x : top(boss[x]));
        const steps = [];
        const placed = [];
        let asks = 0;
        const groupsNow = () => new Set(placed.map(([r]) => top(r))).size;
        const names = () => [...new Set(placed.map(([r]) => top(r)))];
        const push = (o, hot = []) => steps.push({ items: [], grid: cells(Array.from({ length: R }, (_, r) => Array.from({ length: C }, (__, c) => (placed.some((p) => p[0] === r && p[1] === c) ? 'ABCDEFGHIJKLMN'[top(r)] : stones.some((p) => p[0] === r && p[1] === c) ? '●' : '·'))), hot, placed), vars: { stones: placed.length, groups: groupsNow() }, ...o });
        push({ say: 'Go through the stones. Each will show the letter of its group.', pseudoLine: [6, 7], cppLine: [13, 14, 15, 16, 17, 19, 20, 21, 23] });
        stones.forEach(([r, c], i) => {
          const inRow = placed.some((p) => p[0] === r);
          const inCol = placed.some((p) => p[1] === c);
          const before = groupsNow();
          const same = inRow && inCol && top(r) === top(R + c);
          const after = before + (inRow || inCol ? (inRow && inCol && !same ? -1 : 0) : 1);
          const o = { say: `The stone in row ${r}, column ${c}.`, pseudoLine: [8, 9, 10, 11], cppLine: [24, 25, 26, 27, 28, 29] };
          if (asks < 3 && i) {
            asks++;
            o.ask = ask(`So far there ${before === 1 ? 'is 1 group' : `are ${before} groups`}. The new stone finds ${inRow ? 'stones' : 'none'} in its row and ${inCol ? 'stones' : 'none'} in its column${inRow && inCol ? (same ? ', all of the same group' : ', of two different groups') : ''}. How many groups are there now?`, [after, after > before ? 'It starts a group of its own.' : after < before ? 'It links two groups into one.' : 'It joins a group that exists.', true], [before + 1, 'It has a friend already.'], [before, after > before ? 'It has no friend yet.' : 'It links two different groups.'], [Math.max(0, before - 1), 'It does not link two different groups.'], [before + 2, 'One stone starts at most one group.']);
          }
          push(o, [[r, c]]);
          boss[top(R + c)] = top(r);
          placed.push([r, c]);
          push({ say: after > before ? 'No friend yet: a new group.' : after < before ? 'It links two groups into one.' : 'It joins a group that is there already.', pseudoLine: [8, 9, 10, 11], cppLine: [24, 25, 26, 27, 28, 29] }, [[r, c]]);
        });
        const g = groupsNow();
        push({ say: `Count the groups: ${names().map((x) => 'ABCDEFGHIJKLMN'[x]).join(', ')}. That makes ${g}.`, pseudoLine: [12, 13, 14, 15], cppLine: [31, 32, 33, 34] });
        push({ say: `One stone stays in each group. ${stones.length} - ${g} = ${stones.length - g} can go.`, pseudoLine: 16, cppLine: 37, result: stones.length - g });
        return steps;
      }
    }
  ],
  slips: [
    'Looking for a clever order of taking stones. Any group can be cleared down to one.',
    'Giving rows and columns the same numbers.',
    'Counting rows and columns without stones as groups.'
  ],
  quiz: [
    {
      q: 'Why can a group always be cleared down to one stone?',
      choices: [
        { text: 'There is always a stone whose removal leaves the rest linked', why: 'Take the one that a walk through the group reaches last.', right: true },
        { text: 'All stones of a group lie in one row', why: 'They can be spread over many rows.' },
        { text: 'Groups can help each other', why: 'They share no row and no column.' }
      ]
    },
    {
      q: 'Four stones lie at the corners of a rectangle. How many can go?',
      choices: [
        { text: '$3$', why: 'All four are linked through rows and columns.', right: true },
        { text: '$2$', why: 'They form one group, not two.' },
        { text: '$4$', why: 'One always stays.' }
      ]
    },
    {
      q: 'What does joining rows and columns save compared with comparing all pairs of stones?',
      choices: [
        { text: 'Each stone is handled once instead of being compared with all others', why: 'For $10\\,000$ stones that is $10\\,000$ steps instead of about $50$ million.', right: true },
        { text: 'It needs no memory', why: 'It needs one entry per row and column.' },
        { text: 'It finds more groups', why: 'The groups are the same.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + R + C)$',
    timeExplain: 'One joining for each stone and one look at each of the $R$ rows and $C$ columns. Finding a top takes only a few steps in practice.',
    space: '$O(R + C)$',
    spaceExplain: 'One entry for each row and each column.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/most-stones-removed-with-same-row-or-column',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/graphs/most-stones-removed-same-row-column'
  }
};
