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
  slug: 'minimum-insertions-or-deletions-to-convert-string-a-to-b',
  topic: 'dp',
  title: 'Minimum Insertions or Deletions to Convert String A to B',
  summary: 'You want to turn text $a$ into text $b$. In one step you may delete one letter or insert one letter at any place. What is the smallest number of steps?',
  defaultInput: { a: 'heap', b: 'pea' },
  extraInputs: [{ a: 'a', b: 'a' }, { a: 'ab', b: 'cd' }, { a: 'abcd', b: 'anc' }],
  makeInput() {
    const word = (n) => Array.from({ length: n }, () => 'abcd'[Math.floor(Math.random() * 4)]).join('');
    return { a: word(4 + Math.floor(Math.random() * 2)), b: word(4) };
  },
  expected({ a, b }) {
    const go = (i, j) => (i === a.length ? b.length - j : j === b.length ? a.length - i : a[i] === b[j] ? go(i + 1, j + 1) : 1 + Math.min(go(i + 1, j), go(i, j + 1)));
    return go(0, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  for (int t = 0; t < 500; ++t) {',
    '    string a, b;',
    '    for (int i = 0, n = rand() % 9; i < n; ++i) a += char(\'a\' + rand() % 3);',
    '    for (int i = 0, n = rand() % 9; i < n; ++i) b += char(\'a\' + rand() % 3);',
    '    function<int(int, int)> go = [&](int i, int j) -> int {',
    '      if (i == (int)a.size()) return b.size() - j;',
    '      if (j == (int)b.size()) return a.size() - i;',
    '      if (a[i] == b[j]) return go(i + 1, j + 1);',
    '      return 1 + min(go(i + 1, j), go(i, j + 1));',
    '    };',
    '    if (fewestSteps(a, b) != go(0, 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not ask what must change. Ask what may stay.',
    uses: [
      { title: 'Showing changes in files', detail: 'Tools that compare two versions show removed and added lines. They try to keep as many lines as possible.' },
      { title: 'Saving data', detail: 'Send only the changes between two texts, not the whole new text.' }
    ]
  },
  story: {
    title: 'What stays is what both have',
    text: 'The letters that you never touch stand in both texts, in the same order. So they form a common subsequence. Keep as many as possible: take the longest one, with length $L$. Everything else in $a$ must be deleted, $n - L$ letters. Everything else in $b$ must be inserted, $m - L$ letters. That is the whole answer.'
  },
  guessFirst: {
    question: '$a$ has $7$ letters, $b$ has $5$, and their longest common subsequence has $4$. How many steps are needed?',
    choices: ['$3$', '$4$', '$12$'],
    correctIndex: 1,
    explanation: 'Delete $7 - 4 = 3$ and insert $5 - 4 = 1$.'
  },
  onlyOneNote: 'The table for the longest common subsequence has a lesson of its own. New is only the thought that turns this task into it.',
  approaches: [
    {
      id: 'keep-the-most',
      name: 'Keep the longest common part',
      wasteful: null,
      idea: 'Find the length $L$ of the longest common subsequence. Then delete $n - L$ letters and insert $m - L$.',
      hasCallStack: false,
      pseudo: [
        'procedure fewestSteps(a, b):',
        '  n = length of a',
        '  m = length of b',
        '  t = table with n + 1 rows and m + 1 columns filled with 0',
        '  for i from 1 to n:',
        '    for j from 1 to m:',
        '      if a[i - 1] == b[j - 1]:',
        '        t[i][j] = t[i - 1][j - 1] + 1',
        '      else:',
        '        t[i][j] = max(t[i - 1][j], t[i][j - 1])',
        '  keep = t[n][m]',
        '  return (n - keep) + (m - keep)'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int fewestSteps(const string& a, const string& b) {',
        '    int n = a.size();',
        '    int m = b.size();',
        '    vector<vector<int>> t(n + 1, vector<int>(m + 1, 0));',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int j = 1; j <= m; j++) {',
        '            if (a[i - 1] == b[j - 1]) {',
        '                t[i][j] = t[i - 1][j - 1] + 1;',
        '            } else {',
        '                t[i][j] = max(t[i - 1][j], t[i][j - 1]);',
        '            }',
        '        }',
        '    }',
        '    int keep = t[n][m];',
        '    return (n - keep) + (m - keep);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which letters of $a$ do not cost anything?',
          answer: 'Those that also stand in $b$, in the same order.',
          choices: [
            { text: 'A common subsequence of both texts', why: 'These letters can stay where they are.', right: true },
            { text: 'All letters that occur in $b$', why: 'Their order must fit as well.' },
            { text: 'Letters at the same place in both texts', why: 'Places may shift when letters are deleted or inserted.' }
          ],
          code: ['keep a common subsequence, delete the rest of a, insert the rest of b'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you have to compute?',
          answer: 'The length of the longest common subsequence.',
          choices: [
            { text: 'Its length, and from it the number of steps', why: 'The more you keep, the fewer steps are needed.', right: true },
            { text: 'The longest common piece without gaps', why: 'Gaps do no harm here.' },
            { text: 'The number of different letters', why: 'It ignores the order.' }
          ],
          code: ['keep = length of the longest common subsequence', 'steps = (n - keep) + (m - keep)'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How is one entry of the table found?',
          answer: 'Equal letters: diagonal plus one. Different letters: the larger of the entries above and to the left.',
          choices: [
            { text: 'Pair equal letters, else leave out one of the two', why: 'This is the table from Longest Common Subsequence.', right: true },
            { text: 'Different letters give $0$', why: 'That is the rule for pieces without gaps.' },
            { text: 'Always the entry above plus one', why: 'Only equal letters add something.' }
          ],
          code: ['for each pair of letters:', '  equal: diagonal entry + 1', '  different: the larger of the entry above and the entry to the left', 'steps = (n - keep) + (m - keep)'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does the last entry of the table tell you?',
          answer: 'How many letters can stay.',
          choices: [
            { text: '`t[n][m]` is the longest common subsequence of the whole texts', why: 'Call it `keep`.', right: true },
            { text: 'The number of steps', why: 'That still has to be computed from it.' },
            { text: 'The last common letter', why: 'It holds a length.' }
          ],
          code: ['procedure fewestSteps(a, b):', '  n = length of a', '  m = length of b', '  t = table with n + 1 rows and m + 1 columns filled with 0', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        t[i][j] = t[i - 1][j - 1] + 1', '      else:', '        t[i][j] = max(t[i - 1][j], t[i][j - 1])', 'from the last entry, work out deletions and insertions'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'How many letters are deleted, and how many inserted?',
          answer: '$n - keep$ deleted and $m - keep$ inserted.',
          choices: [
            { text: '$n - keep$ and $m - keep$', why: 'The rest of $a$ goes, the rest of $b$ comes.', right: true },
            { text: '$m - keep$ deleted and $n - keep$ inserted', why: 'The sum is the same, but the roles are swapped.' },
            { text: '$n - m$ deleted and none inserted', why: 'That is right only if $b$ is hidden inside $a$.' }
          ],
          code: ['procedure fewestSteps(a, b):', '  n = length of a', '  m = length of b', '  t = table with n + 1 rows and m + 1 columns filled with 0', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        t[i][j] = t[i - 1][j - 1] + 1', '      else:', '        t[i][j] = max(t[i - 1][j], t[i][j - 1])', '  keep = t[n][m]', '  return (n - keep) + (m - keep)'],
          added: [10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Both texts are equal. What comes out?',
          answer: '$0$, because every letter stays.',
          choices: [
            { text: '$0$', why: '`keep` is $n$, and $n = m$.', right: true },
            { text: '$n$', why: 'Nothing has to be deleted.' },
            { text: '$1$', why: 'There is nothing to change.' }
          ],
          code: ['procedure fewestSteps(a, b):', '  n = length of a', '  m = length of b', '  t = table with n + 1 rows and m + 1 columns filled with 0', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        t[i][j] = t[i - 1][j - 1] + 1', '      else:', '        t[i][j] = max(t[i - 1][j], t[i][j - 1])', '  keep = t[n][m]', '  return (n - keep) + (m - keep)'],
          added: [10, 11]
        }
      ],
      generateSteps({ a, b }) {
        const n = a.length;
        const m = b.length;
        const t = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: letterGrid(a, b, t, hot, from), ...o });
        push({ say: `Which letters of "${a}" can stay on the way to "${b}"? Fill in the table for the longest common subsequence.`, pseudoLine: [1, 2, 3], cppLine: [6, 7, 8] });
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
          const same = a[i - 1] === b[j - 1];
          const [d, u, l] = [t[i - 1][j - 1], t[i - 1][j], t[i][j - 1]];
          const v = same ? d + 1 : Math.max(u, l);
          if (asks < 3 && ((same && asks < 2) || (!same && u !== l && asks > 0))) {
            asks++;
            push({ say: `Compare ${a[i - 1]} and ${b[j - 1]}.`, pseudoLine: [4, 5], cppLine: [9, 10], ask: ask(`The letters are ${a[i - 1]} and ${b[j - 1]}. Diagonal: ${d}, above: ${u}, left: ${l}. What is the entry?`, [v, same ? 'Equal letters: diagonal plus one.' : 'Different letters: the larger of above and left.', true], [same ? d : Math.min(u, l), same ? 'The equal pair adds one.' : 'Take the larger of the two.'], [same ? Math.max(u, l) + 1 : d + 1, same ? 'Start from the diagonal entry.' : 'Only equal letters add one.'], [v + 1, 'One pair adds at most one.'], [v + 2, 'One pair adds at most one.']) }, [[i, j]], [[i - 1, j - 1], [i - 1, j], [i, j - 1]]);
          }
          t[i][j] = v;
          push({ say: same ? `${a[i - 1]} is equal to ${b[j - 1]}: ${d} + 1 = ${v}.` : `${a[i - 1]} and ${b[j - 1]} differ: the larger of ${u} and ${l} is ${v}.`, ...(same ? { pseudoLine: [6, 7], cppLine: [11, 12] } : { pseudoLine: [8, 9], cppLine: [13, 14] }) }, [[i, j]], same ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]]);
        }
        const keep = t[n][m];
        push({ say: `${keep} ${keep === 1 ? 'letter' : 'letters'} can stay. Delete ${n - keep} and insert ${m - keep}: ${n + m - 2 * keep} ${n + m - 2 * keep === 1 ? 'step' : 'steps'}.`, pseudoLine: [10, 11], cppLine: [18, 19], result: n + m - 2 * keep }, [[n, m]]);
        return steps;
      }
    }
  ],
  slips: [
    'Counting letters that occur in both texts without looking at their order.',
    'Mixing this up with Edit Distance, where replacing a letter is also one step.',
    'Using the table for pieces without gaps.'
  ],
  quiz: [
    {
      q: 'In Edit Distance you may also replace a letter. Can that task need more steps?',
      choices: [
        { text: 'It cannot', why: 'Every way with deleting and inserting is still allowed there.', right: true },
        { text: 'It can', why: 'More kinds of steps never make the best way longer.' },
        { text: 'Only for texts of different length', why: 'The length does not matter.' }
      ]
    },
    {
      q: 'The texts have no letter in common. How many steps are needed?',
      choices: [
        { text: '$n + m$', why: 'Delete all of $a$, insert all of $b$.', right: true },
        { text: '$n$', why: 'The letters of $b$ still have to be inserted.' },
        { text: 'The larger of $n$ and $m$', why: 'That would be right if replacing were allowed.' }
      ]
    },
    {
      q: 'May the difference between $n + m$ and the number of steps be odd?',
      choices: [
        { text: 'It may not', why: 'The difference is $2 \\cdot keep$.', right: true },
        { text: 'It may', why: 'Each kept letter saves two steps.' },
        { text: 'Only if $n$ is odd', why: 'The difference is always twice a whole number.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'Each pair of letters is looked at once.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'One entry for each pair. Two rows would be enough.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-insertions-or-deletions-to-convert-string-a-to-b',
    blog: null
  }
};
