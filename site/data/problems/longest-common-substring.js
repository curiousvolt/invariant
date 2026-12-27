// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'longest-common-substring',
  topic: 'dp',
  title: 'Longest common substring',
  summary: 'Two texts are given. How long is the longest piece that appears in both? A piece consists of letters that stand directly next to each other.',
  defaultInput: { a: 'abcjklp', b: 'acjkp' },
  extraInputs: [{ a: 'a', b: 'b' }, { a: 'aaa', b: 'aa' }, { a: 'wasdijkl', b: 'wsdjkl' }],
  makeInput() {
    const word = (n) => Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
    return { a: word(5 + Math.floor(Math.random() * 2)), b: word(5) };
  },
  expected({ a, b }) {
    let best = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j <= a.length; j++) if (b.includes(a.slice(i, j))) best = Math.max(best, j - i);
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    string a, b;',
    '    for (int i = 0, n = rand() % 14; i < n; ++i) a += char(\'a\' + rand() % 3);',
    '    for (int i = 0, n = rand() % 14; i < n; ++i) b += char(\'a\' + rand() % 3);',
    '    int want = 0;',
    '    for (size_t i = 0; i < a.size(); ++i) for (size_t l = 1; i + l <= a.size(); ++l) if (b.find(a.substr(i, l)) != string::npos) want = max(want, (int)l);',
    '    if (longestPiece(a, b) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One wrong letter and the piece is over. That makes this task stricter than its famous relative, and also simpler.',
    uses: [
      { title: 'Finding copied text', detail: 'Long pieces that appear in two essays are hardly an accident.' },
      { title: 'Comparing genes', detail: 'Stretches that are the same in two living things point to a common origin.' }
    ]
  },
  story: {
    title: 'Count backwards from the end',
    text: 'Take one letter from each text and ask: how long is the common piece that ends exactly here? If the two letters differ, it is $0$: nothing can end here. If they are equal, the piece that ended one letter earlier in both texts grows by one. So each entry looks only at its neighbour diagonally above. The largest entry of all is the answer.'
  },
  guessFirst: {
    question: 'The common piece ending one letter earlier has length $3$. Now the two letters differ. What is the entry?',
    choices: ['$3$', '$0$', '$4$'],
    correctIndex: 1,
    explanation: 'A piece must be unbroken. A pair of different letters ends it, and nothing can end here.'
  },
  onlyOneNote: 'Comparing all pieces of one text with the other is much slower. The table is the standard way.',
  approaches: [
    {
      id: 'diagonal-table',
      name: 'Let equal letters grow the diagonal',
      wasteful: null,
      idea: 'For each pair of places, store the length of the common piece that ends there. Equal letters add $1$ to the entry diagonally before, different letters give $0$.',
      hasCallStack: false,
      pseudo: [
        'procedure longestPiece(a, b):',
        '  n = length of a',
        '  m = length of b',
        '  t = table with n + 1 rows and m + 1 columns filled with 0',
        '  best = 0',
        '  for i from 1 to n:',
        '    for j from 1 to m:',
        '      if a[i - 1] == b[j - 1]:',
        '        t[i][j] = t[i - 1][j - 1] + 1',
        '        best = max(best, t[i][j])',
        '  return best'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int longestPiece(const string& a, const string& b) {',
        '    int n = a.size();',
        '    int m = b.size();',
        '    vector<vector<int>> t(n + 1, vector<int>(m + 1, 0));',
        '    int best = 0;',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int j = 1; j <= m; j++) {',
        '            if (a[i - 1] == b[j - 1]) {',
        '                t[i][j] = t[i - 1][j - 1] + 1;',
        '                best = max(best, t[i][j]);',
        '            }',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What should one entry of the table say?',
          answer: 'How long the common piece is that ends exactly at these two letters.',
          choices: [
            { text: 'The length of the piece ending here', why: 'So the next pair of letters can make it longer.', right: true },
            { text: 'The longest piece found so far', why: 'You could not see whether it can be continued.' },
            { text: 'Whether the two letters are equal', why: 'That alone does not give a length.' }
          ],
          code: ['t[i][j] = length of the common piece that ends at letter i of a and letter j of b'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at each pair of letters, one from each text.',
          choices: [
            { text: 'All pairs, row by row', why: 'The longest piece may end at any of them.', right: true },
            { text: 'All pairs of pieces', why: 'There are far more pieces than letters.' },
            { text: 'Only letters at the same place', why: 'The piece may stand at different places in the two texts.' }
          ],
          code: ['for each letter of a:', '  for each letter of b: find the piece that ends at this pair'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The two letters are equal. What is the entry?',
          answer: 'One more than the entry diagonally before.',
          choices: [
            { text: '`t[i - 1][j - 1] + 1`', why: 'Both texts go one letter further.', right: true },
            { text: '`t[i - 1][j] + 1`', why: 'Then only one text would go further.' },
            { text: '$1$', why: 'The piece may have begun earlier.' }
          ],
          code: ['for each letter of a:', '  for each letter of b:', '    if they are equal: t[i][j] = t[i - 1][j - 1] + 1', '    otherwise 0'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you need `best`?',
          answer: 'The largest entry can stand anywhere in the table.',
          choices: [
            { text: 'Because the piece can end anywhere', why: 'The last entry may well be $0$.', right: true },
            { text: 'To know when to stop', why: 'All pairs are looked at.' },
            { text: 'To save the letters', why: 'Only a length is stored.' }
          ],
          code: ['procedure longestPiece(a, b):', '  n = length of a', '  m = length of b', '  t = table with n + 1 rows and m + 1 columns filled with 0', '  best = 0', '  for i from 1 to n:', '    for j from 1 to m:', '      equal letters: one more than the entry diagonally before, and compare with best'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The letters differ. Why is the entry $0$ and not the larger neighbour?',
          answer: 'A piece must be unbroken, so nothing ends here.',
          choices: [
            { text: 'Different letters end the piece', why: 'Taking the larger neighbour belongs to the task where gaps are allowed.', right: true },
            { text: 'Because the texts have ended', why: 'They can go on.' },
            { text: 'It should be the larger neighbour', why: 'Then broken pieces would count.' }
          ],
          code: ['procedure longestPiece(a, b):', '  n = length of a', '  m = length of b', '  t = table with n + 1 rows and m + 1 columns filled with 0', '  best = 0', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        t[i][j] = t[i - 1][j - 1] + 1', '        best = max(best, t[i][j])', '  return best'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What are row $0$ and column $0$ for?',
          answer: 'They stand for "no letters yet" and hold $0$.',
          choices: [
            { text: 'So the first letters also have an entry before them', why: 'This avoids a special case.', right: true },
            { text: 'For the best length', why: 'That is kept in `best`.' },
            { text: 'They hold the letters', why: 'The letters stay in the texts.' }
          ],
          code: ['procedure longestPiece(a, b):', '  n = length of a', '  m = length of b', '  t = table with n + 1 rows and m + 1 columns filled with 0', '  best = 0', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        t[i][j] = t[i - 1][j - 1] + 1', '        best = max(best, t[i][j])', '  return best'],
          added: [3]
        }
      ],
      generateSteps({ a, b }) {
        const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
        const steps = [];
        let best = 0;
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: cells([['', '', ...b], ...t.map((row, i) => [i ? a[i - 1] : '', ...row])], hot.map(([i, j]) => [i + 1, j + 1]), from.map(([i, j]) => [i + 1, j + 1])), vars: { best }, ...o });
        push({ say: 'The first row and the first column stand for "no letters yet" and hold 0.', pseudoLine: [1, 2, 3, 4], cppLine: [6, 7, 8, 9] });
        for (let i = 1; i <= a.length; i++) {
          const hits = [];
          for (let j = 1; j <= b.length; j++) if (a[i - 1] === b[j - 1]) hits.push(j);
          if (!hits.length) {
            push({ say: `The letter ${a[i - 1]} does not occur in ${b}. The row stays 0.`, pseudoLine: [5, 6], cppLine: [10, 11] }, [[i, 0]]);
            continue;
          }
          for (const j of hits) {
            const old = t[i - 1][j - 1];
            if (asks < 3 && (old || asks < 1)) {
              asks++;
              push({ say: `Both letters are ${a[i - 1]}.`, pseudoLine: [5, 6], cppLine: [10, 11], ask: ask(`Both letters are ${a[i - 1]}. The entry diagonally before is ${old}. What is the new entry?`, [old + 1, 'The piece grows by one letter.', true], [old, 'The equal pair adds one letter.'], [0, 'That is for different letters.'], [old + 2, 'One pair adds one letter.']) }, [[i, j]], [[i - 1, j - 1]]);
            }
            t[i][j] = old + 1;
            best = Math.max(best, old + 1);
            push({ say: old ? `The piece "${a.slice(i - old - 1, i)}" ends here. Length ${old + 1}.` : `A piece begins here with ${a[i - 1]}. Length 1.`, pseudoLine: [7, 8, 9], cppLine: [12, 13, 14] }, [[i, j]], [[i - 1, j - 1]]);
          }
        }
        const at = t.flatMap((row, i) => row.map((_, j) => [i, j]).filter(([, j]) => best && row[j] === best));
        push({ say: best ? `The largest entry is ${best}. The piece is "${a.slice(at[0][0] - best, at[0][0])}".` : 'The texts have no letter in common.', pseudoLine: 10, cppLine: 18, result: best }, at);
        return steps;
      }
    }
  ],
  slips: [
    'Taking the larger neighbour when letters differ. That counts pieces with gaps.',
    'Looking for the answer in the last entry.',
    'Mixing up letter `a[i - 1]` and row `i`.'
  ],
  quiz: [
    {
      q: 'What is the longest common piece of `abcd` and `abxcd`?',
      choices: [
        { text: '$2$', why: '`ab` and also `cd`. The `x` breaks the piece.', right: true },
        { text: '$4$', why: 'That is right only when gaps are allowed.' },
        { text: '$3$', why: '`bcd` does not occur in the second text.' }
      ]
    },
    {
      q: 'How could you save memory?',
      choices: [
        { text: 'Keep only the last row', why: 'Each entry needs only the row above.', right: true },
        { text: 'Keep only the diagonal', why: 'Pieces can lie on any diagonal.' },
        { text: 'It cannot be saved', why: 'Older rows are never read again.' }
      ]
    },
    {
      q: '`best` is $5$ and its place is known. How do you get the piece itself?',
      choices: [
        { text: 'Take the $5$ letters that end there', why: 'The entry says how far the piece goes back.', right: true },
        { text: 'Walk through the table and choose the larger neighbour', why: 'That is needed only when gaps are allowed.' },
        { text: 'Fill the table a second time', why: 'Place and length are enough.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'Each pair of letters is looked at once.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'One entry for each pair. One row would be enough.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-common-substring',
    blog: null
  }
};
