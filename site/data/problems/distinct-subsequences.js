// A table: plain values in, tiles with fixed ids out.
const cells = (rows, active = [], done = []) => ({ rows: rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))), active, done });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// A table for two texts: b on top, a on the left, with a free row and column for "no letters".
const letterGrid = (a, b, t, hot = [], from = []) => cells([['', '', ...b], ...t.map((row, i) => [i ? a[i - 1] : '', ...row])], hot.map(([i, j]) => [i + 1, j + 1]), from.map(([i, j]) => [i + 1, j + 1]));

export default {
  slug: 'distinct-subsequences',
  topic: 'dp',
  title: 'Distinct subsequences',
  summary: 'In how many ways can you strike out letters from a text $s$ so that exactly the text $t$ is left? (Different places count as different ways.)',
  defaultInput: { s: 'babgbag', t: 'bag' },
  extraInputs: [{ s: 'a', t: 'b' }, { s: 'aaa', t: 'a' }, { s: 'rabbbit', t: 'rabbit' }, { s: 'ab', t: 'abc' }],
  makeInput() {
    const word = (n) => Array.from({ length: n }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    return { s: word(6), t: word(2 + Math.floor(Math.random() * 2)) };
  },
  expected({ s, t }) {
    return Array.from({ length: 1 << s.length }, (_, m) => [...s].filter((_, i) => (m >> i) & 1).join('')).filter((x) => x === t).length;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  if (countWays("rabbbit", "rabbit") != 3 || countWays("babgbag", "bag") != 5) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    string s, p;',
    '    for (int i = 0, n = 1 + rand() % 11; i < n; ++i) s += char(\'a\' + rand() % 3);',
    '    for (int i = 0, n = 1 + rand() % 4; i < n; ++i) p += char(\'a\' + rand() % 3);',
    '    int want = 0;',
    '    for (int m = 0; m < (1 << s.size()); ++m) {',
    '      string x;',
    '      for (size_t i = 0; i < s.size(); ++i) if ((m >> i) & 1) x += s[i];',
    '      want += x == p;',
    '    }',
    '    if (countWays(s, p) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The word `bag` hides in `babgbag`. Not once, but five times.',
    uses: [
      { title: 'Searching with gaps', detail: 'How often does a pattern occur in a long record, if other things may stand in between?' },
      { title: 'Counting choices', detail: 'Each time you may use a thing or leave it, and both kinds of choices are added.' }
    ]
  },
  story: {
    title: 'Use the last letter or leave it',
    text: 'Look at the last letter of $s$. You can always strike it out: then the shorter $s$ has to give all of $t$. If it is equal to the last letter of $t$, you can also use it: then the shorter $s$ has to give the shorter $t$. These are two separate kinds of ways, so you add them. If the letters differ, only striking out is possible.'
  },
  guessFirst: {
    question: 'Both texts end with `g`. Without this `g`, $s$ gives `bag` in $2$ ways and `ba` in $3$ ways. How many ways give `bag` with it?',
    choices: ['$3$', '$6$', '$5$'],
    correctIndex: 2,
    explanation: '$2$ ways strike the `g` out, and $3$ ways use it.'
  },
  onlyOneNote: 'Plain recursion asks the same questions again and again. How a table repairs that was shown in Longest Common Subsequence, so only the table is given.',
  approaches: [
    {
      id: 'use-or-leave',
      name: 'Use the letter or leave it',
      wasteful: null,
      idea: 'For each beginning of $s$ and each beginning of $t$, store the number of ways. Equal letters: add the ways with and without the letter. Different letters: only without.',
      hasCallStack: false,
      pseudo: [
        'procedure countWays(s, t):',
        '  n = length of s',
        '  m = length of t',
        '  ways = table with n + 1 rows and m + 1 columns filled with 0',
        '  for i from 0 to n:',
        '    ways[i][0] = 1',
        '  for i from 1 to n:',
        '    for j from 1 to m:',
        '      ways[i][j] = ways[i - 1][j]',
        '      if s[i - 1] == t[j - 1]:',
        '        ways[i][j] = ways[i][j] + ways[i - 1][j - 1]',
        '  return ways[n][m]'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int countWays(const string& s, const string& t) {',
        '    int n = s.size();',
        '    int m = t.size();',
        '    vector<vector<int>> ways(n + 1, vector<int>(m + 1, 0));',
        '    for (int i = 0; i <= n; i++) {',
        '        ways[i][0] = 1;',
        '    }',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int j = 1; j <= m; j++) {',
        '            ways[i][j] = ways[i - 1][j];',
        '            if (s[i - 1] == t[j - 1]) {',
        '                ways[i][j] += ways[i - 1][j - 1];',
        '            }',
        '        }',
        '    }',
        '    return ways[n][m];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What should one entry of the table say?',
          answer: 'In how many ways the first $i$ letters of $s$ give the first $j$ letters of $t$.',
          choices: [
            { text: 'The number of ways for two beginnings', why: 'Longer beginnings can be built from shorter ones.', right: true },
            { text: 'Whether $t$ is hidden in $s$', why: 'That is only yes or no.' },
            { text: 'The number of letters to strike out', why: 'That is always $i - j$.' }
          ],
          code: ['ways[i][j] = number of ways to get the first j letters of t from the first i letters of s'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go through all pairs of beginnings, short ones first.',
          choices: [
            { text: 'Row by row, each row needs only the one above', why: 'One more letter of $s$ each time.', right: true },
            { text: 'Go through all ways to strike out', why: 'There are $2^n$.' },
            { text: 'Look only at equal letters', why: 'Different letters also carry ways along.' }
          ],
          code: ['for each beginning of s:', '  for each beginning of t: find the number of ways'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What can you do with the last letter of $s$?',
          answer: 'Strike it out, and if it fits, also use it.',
          choices: [
            { text: 'Ways without it, plus ways with it if both letters are equal', why: 'Each way is of exactly one kind.', right: true },
            { text: 'Use it whenever it fits, and only then', why: 'Ways that strike it out would be lost.' },
            { text: 'Use it always', why: 'It must be equal to the letter of $t$.' }
          ],
          code: ['for each beginning of s, for each beginning of t:', '  ways = ways without the last letter of s', '  if the last letters are equal: add the ways that use it'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does column $0$ hold?',
          answer: '$1$ everywhere: nothing is left in exactly one way.',
          choices: [
            { text: '$1$', why: 'To get the empty text, strike out all letters.', right: true },
            { text: '$0$', why: 'Then no way could ever begin.' },
            { text: '$i$', why: 'There is only one way to strike out everything.' }
          ],
          code: ['procedure countWays(s, t):', '  n = length of s', '  m = length of t', '  ways = table with n + 1 rows and m + 1 columns filled with 0', '  for i from 0 to n:', '    ways[i][0] = 1', '  for i from 1 to n:', '    for j from 1 to m:', '    strike the letter out: take the entry above', '    equal letters: add the entry diagonally before'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The letters differ. What is the entry?',
          answer: 'The entry above.',
          choices: [
            { text: '`ways[i - 1][j]`', why: 'The letter of $s$ is of no use here and is struck out.', right: true },
            { text: '$0$', why: 'Earlier letters may already give the text.' },
            { text: 'The entry to the left', why: 'That is for a shorter $t$.' }
          ],
          code: ['procedure countWays(s, t):', '  n = length of s', '  m = length of t', '  ways = table with n + 1 rows and m + 1 columns filled with 0', '  for i from 0 to n:', '    ways[i][0] = 1', '  for i from 1 to n:', '    for j from 1 to m:', '      ways[i][j] = ways[i - 1][j]', '      if s[i - 1] == t[j - 1]:', '        ways[i][j] = ways[i][j] + ways[i - 1][j - 1]', '  return ways[n][m]'],
          added: [8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$t$ is longer than $s$. What comes out?',
          answer: '$0$.',
          choices: [
            { text: '$0$', why: 'Striking out never makes a text longer. The table gives this by itself.', right: true },
            { text: '$1$', why: 'That is only for the empty text.' },
            { text: 'It must be tested at the start', why: 'It may be, but it is not needed.' }
          ],
          code: ['procedure countWays(s, t):', '  n = length of s', '  m = length of t', '  ways = table with n + 1 rows and m + 1 columns filled with 0', '  for i from 0 to n:', '    ways[i][0] = 1', '  for i from 1 to n:', '    for j from 1 to m:', '      ways[i][j] = ways[i - 1][j]', '      if s[i - 1] == t[j - 1]:', '        ways[i][j] = ways[i][j] + ways[i - 1][j - 1]', '  return ways[n][m]'],
          added: [5]
        }
      ],
      generateSteps({ s, t }) {
        const n = s.length;
        const m = t.length;
        const ways = Array.from({ length: n + 1 }, () => [1, ...Array(m).fill(0)]);
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: letterGrid(s, t, ways, hot, from), ...o });
        push({ say: 'The first column is 1: the empty text is left in exactly one way, by striking out everything.', pseudoLine: [4, 5], cppLine: [8, 9] }, ways.map((_, i) => [i, 0]));
        for (let i = 1; i <= n; i++) {
          const hits = [];
          for (let j = 1; j <= m; j++) {
            const same = s[i - 1] === t[j - 1];
            const [u, d] = [ways[i - 1][j], ways[i - 1][j - 1]];
            if (same && u && asks < 3) {
              asks++;
              push({ say: `The next letter of s is ${s[i - 1]}, and so is letter ${j} of t.`, pseudoLine: [6, 7], cppLine: [11, 12], ask: ask(`Without this ${s[i - 1]} there ${u === 1 ? 'is 1 way' : `are ${u} ways`} to "${t.slice(0, j)}" and ${d} to "${t.slice(0, j - 1)}". How many ways are there with it?`, [u + d, `${u} without it and ${d} that use it.`, true], [u, 'The ways that use the letter count too.'], [d, 'The ways that strike it out count too.'], [u + d + 1, 'Add just the two numbers.'], [u + d + 2, 'Add just the two numbers.']) }, [[i, j]], [[i - 1, j], [i - 1, j - 1]]);
            }
            ways[i][j] = u + (same ? d : 0);
            if (same && d) {
              hits.push(j);
              push({ say: `${s[i - 1]} fits: ${u} + ${d} = ${u + d}.`, pseudoLine: [9, 10], cppLine: [14, 15] }, [[i, j]], [[i - 1, j], [i - 1, j - 1]]);
            }
          }
          if (!hits.length) push({ say: `The letter ${s[i - 1]} helps nowhere here. The row is copied from above.`, pseudoLine: 8, cppLine: 13 }, ways[i].map((_, j) => [i, j]).slice(1), ways[i].map((_, j) => [i - 1, j]).slice(1));
        }
        push({ say: `"${t}" is left in ${ways[n][m]} ${ways[n][m] === 1 ? 'way' : 'ways'}.`, pseudoLine: 11, cppLine: 19, result: ways[n][m] }, [[n, m]]);
        return steps;
      }
    }
  ],
  slips: [
    'Setting the first column to $0$.',
    'Using a fitting letter always and forgetting the ways that strike it out.',
    'Putting $0$ where letters differ. The ways from above must be copied.'
  ],
  quiz: [
    {
      q: 'How many ways give `ab` from `aabb`?',
      choices: [
        { text: '$4$', why: 'Two choices for `a` times two for `b`.', right: true },
        { text: '$2$', why: 'Each `a` can go with each `b`.' },
        { text: '$1$', why: 'Different places count as different ways.' }
      ]
    },
    {
      q: 'How could you do with a single row?',
      choices: [
        { text: 'Fill it from right to left', why: 'Then `ways[j - 1]` still holds the value of the row above.', right: true },
        { text: 'Fill it from left to right', why: 'Then `ways[j - 1]` would already be the new value.' },
        { text: 'It is not possible', why: 'Each row needs only the one above.' }
      ]
    },
    {
      q: 'Why are the two kinds of ways added and not multiplied?',
      choices: [
        { text: 'A way either uses the letter or strikes it out', why: 'Two separate cases are added.', right: true },
        { text: 'The numbers would become too large', why: 'The size is no reason.' },
        { text: 'They could also be multiplied', why: 'Multiplying is for choices that are made one after the other.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'Each pair of beginnings is looked at once.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'One entry for each pair. One row would be enough.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/distinct-subsequences',
    blog: null
  }
};
