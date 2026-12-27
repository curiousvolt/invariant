// A table for two texts: b on top, a on the left, with a free row and column for "no letters".
const letters = (a, b, t, hot = [], from = []) => ({ rows: [[' ', ' ', ...b], ...t.map((row, i) => [i ? a[i - 1] : ' ', ...row])], active: hot.map(([i, j]) => [i + 1, j + 1]), done: from.map(([i, j]) => [i + 1, j + 1]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'longest-common-subsequence',
  topic: 'dp',
  title: 'Longest common subsequence',
  summary: 'A subsequence of a text is what remains when you cross out some letters and keep the order. Find the length of the longest one that two texts have in common.',
  defaultInput: { a: ['b', 'd', 'c', 'a'], b: ['a', 'b', 'c', 'a'] },
  extraInputs: [{ a: ['x'], b: ['x'] }, { a: ['x'], b: ['y'] }, { a: ['a', 'b', 'c'], b: ['d', 'a', 'f', 'b'] }, { a: ['a', 'a'], b: ['a'] }],
  makeInput() {
    const text = (n) => Array.from({ length: n }, () => 'abcd'[Math.floor(Math.random() * 4)]);
    return { a: text(3 + Math.floor(Math.random() * 2)), b: text(4) };
  },
  expected({ a, b }) {
    // try every selection of letters of a, and look for it in b
    let best = 0;
    for (let pick = 0; pick < 2 ** a.length; pick++) {
      const word = a.filter((_, i) => (pick >> i) & 1);
      let at = 0;
      for (const x of b) if (x === word[at]) at++;
      if (at === word.length) best = Math.max(best, at);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const string& a, const string& b) {',
    '    int best = 0;',
    '    for (int pick = 0; pick < (1 << a.size()); ++pick) {',
    '      string word;',
    '      for (size_t i = 0; i < a.size(); ++i) if (pick >> i & 1) word += a[i];',
    '      size_t at = 0;',
    '      for (char x : b) if (at < word.size() && word[at] == x) ++at;',
    '      if (at == word.size() && (int)at > best) best = at;',
    '    }',
    '    return best;',
    '  };',
    '  if (commonLength("bdefg", "bfg") != 3 || commonLength("mnop", "mnq") != 2 || commonLength("abc", "dafb") != 2) return 1;',
    '  if (commonLength("", "abc") != 0 || commonLength("a", "b") != 0 || commonLength("aaa", "aa") != 2) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    string a, b;',
    '    for (int k = rand() % 9; k > 0; --k) a += (char)(\'a\' + rand() % 3);',
    '    for (int k = rand() % 9; k > 0; --k) b += (char)(\'a\' + rand() % 3);',
    '    if (commonLength(a, b) != ref(a, b)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'This table is behind every tool that shows what has changed between two versions of a file.',
    uses: [
      { title: 'Showing changes', detail: 'Lines that both versions share stay as they are. All others are marked as added or removed.' },
      { title: 'Comparing genes', detail: 'Biologists measure how close two species are by what their DNA has in common, in the same order.' }
    ]
  },
  story: {
    title: 'Look at the two last letters',
    text: 'Two texts lie in front of you. Compare their last letters. If they are equal, they can always be used as the end of the common part: that gives one letter, and both texts get shorter. If they are different, at least one of them is of no use. You do not know which, so try both: drop the last letter of the first text, or that of the second, and take the better result.'
  },
  guessFirst: {
    question: 'What is the longest common subsequence of "stone" and "longest"?',
    choices: ['Only one letter', '"one", with $3$ letters', '"st", with $2$ letters'],
    correctIndex: 1,
    explanation: 'In "longest" the letters o, n and e stand in this order, with a g between n and e. A subsequence may have gaps.'
  },
  onlyOneNote: 'Plain recursion with the same rule asks for the same pair of beginnings again and again. It takes far too long for texts of $40$ letters. The table answers each pair once. It could even be cut down to two rows, but then you could no longer read off the letters.',
  approaches: [
    {
      id: 'table',
      name: 'A table for all beginnings of both texts',
      wasteful: null,
      idea: '`best[i][j]` is the answer for the first $i$ letters of $a$ and the first $j$ letters of $b$. Equal last letters give the value diagonally above plus one. Otherwise take the larger one of the values above and on the left.',
      hasCallStack: false,
      pseudo: [
        'procedure commonLength(a, b):',
        '  n = length of a',
        '  m = length of b',
        '  best = array of size n + 1 filled with array of size m + 1 filled with 0',
        '  for i from 1 to n:',
        '    for j from 1 to m:',
        '      if a[i - 1] == b[j - 1]:',
        '        best[i][j] = best[i - 1][j - 1] + 1',
        '      else:',
        '        best[i][j] = max(best[i - 1][j], best[i][j - 1])',
        '  return best[n][m]'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int commonLength(string a, string b) {',
        '    int n = static_cast<int>(a.size());',
        '    int m = static_cast<int>(b.size());',
        '    vector<vector<int>> best(n + 1, vector<int>(m + 1, 0));',
        '    for (int i = 1; i <= n; ++i) {',
        '        for (int j = 1; j <= m; ++j) {',
        '            if (a[i - 1] == b[j - 1]) {',
        '                best[i][j] = best[i - 1][j - 1] + 1;',
        '            } else {',
        '                best[i][j] = max(best[i - 1][j], best[i][j - 1]);',
        '            }',
        '        }',
        '    }',
        '    return best[n][m];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Both texts end with the letter "e". May you simply take this "e" as the last common letter?',
          answer: 'You may. Any common part can be made to end with it without getting shorter.',
          choices: [
            { text: 'You may, it never does harm', why: 'Whatever is matched before it stays possible.', right: true },
            { text: 'Only if there is no other "e"', why: 'If an earlier "e" was used, you can use the last one in its place.' },
            { text: 'You have to try with and without it', why: 'It would be right too, but leaving it out can never be better.' }
          ],
          code: ['compare the last letters: use them if they are equal, otherwise drop one of them'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'For which pairs of texts do you need answers?',
          answer: 'For every beginning of $a$ together with every beginning of $b$.',
          choices: [
            { text: 'Every beginning of $a$ with every beginning of $b$', why: 'Letters are dropped only at the end, so only beginnings remain.', right: true },
            { text: 'Every piece of $a$ with every piece of $b$', why: 'Pieces from the middle never come up.' },
            { text: 'Only beginnings of equal length', why: 'Dropping one letter makes the lengths differ.' }
          ],
          code: ['for each beginning of a, with i letters:', '  for each beginning of b, with j letters:', '    find best[i][j]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The last letters are different. The value above is $2$, the one on the left $3$. What goes into the cell?',
          answer: '$3$, the larger one.',
          choices: [
            { text: '$3$', why: 'One of the two last letters is dropped, whichever is better.', right: true },
            { text: '$4$', why: 'Different letters add nothing.' },
            { text: '$5$', why: 'The two values stand for two different choices. They are not added.' }
          ],
          code: ['for each beginning of a, with i letters:', '  for each beginning of b, with j letters:', '    equal last letters: best[i][j] = best[i - 1][j - 1] + 1', '    different ones: best[i][j] = max(best[i - 1][j], best[i][j - 1])'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What stands in row $0$ and column $0$?',
          answer: 'Zeros: with an empty text nothing is in common.',
          choices: [
            { text: 'Zeros', why: 'An empty text has no letters to share.', right: true },
            { text: 'The numbers $0, 1, 2, \\dots$', why: 'That is so in "Edit distance", where letters cost something.' },
            { text: 'The letters of the texts', why: 'The table holds lengths.' }
          ],
          code: ['n = length of a', 'm = length of b', 'best = array of size n + 1 filled with array of size m + 1 filled with 0', 'for i from 1 to n:', '  for j from 1 to m:', '    equal last letters: best[i][j] = best[i - 1][j - 1] + 1', '    different ones: best[i][j] = max(best[i - 1][j], best[i][j - 1])', 'return best[n][m]'],
          added: [0, 1, 2, 3, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: '`best[i][j]` is about the first $i$ letters of $a$. Which letter is the last of them?',
          answer: '`a[i - 1]`, since places are counted from $0$.',
          choices: [
            { text: '`a[i - 1]`', why: 'The first $3$ letters stand at the places $0, 1$ and $2$.', right: true },
            { text: '`a[i]`', why: 'That is the next letter, which is not part of it yet.' },
            { text: '`a[n - 1]`', why: 'That is the last letter of the whole text.' }
          ],
          code: ['n = length of a', 'm = length of b', 'best = array of size n + 1 filled with array of size m + 1 filled with 0', 'for i from 1 to n:', '  for j from 1 to m:', '    if a[i - 1] == b[j - 1]:', '      best[i][j] = best[i - 1][j - 1] + 1', '    else:', '      best[i][j] = max(best[i - 1][j], best[i][j - 1])', 'return best[n][m]'],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The letters are equal. Why is $1$ added to the value diagonally above, and not to the one above?',
          answer: 'Each letter may be used once. Both letters are used up, so both texts get shorter.',
          choices: [
            { text: 'Both letters are used up', why: 'With "aaa" and "a", adding to the value above would give $3$.', right: true },
            { text: 'The value above is not known yet', why: 'It is known. It stands for a case that does not fit.' },
            { text: 'The diagonal value is always larger', why: 'It is never larger than the other two.' }
          ],
          code: ['procedure commonLength(a, b):', '  n = length of a', '  m = length of b', '  best = array of size n + 1 filled with array of size m + 1 filled with 0', '  for i from 1 to n:', '    for j from 1 to m:', '      if a[i - 1] == b[j - 1]:', '        best[i][j] = best[i - 1][j - 1] + 1', '      else:', '        best[i][j] = max(best[i - 1][j], best[i][j - 1])', '  return best[n][m]'],
          added: [0]
        }
      ],
      generateSteps({ a, b }) {
        const n = a.length;
        const m = b.length;
        const best = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
        const shown = best.map((row, i) => row.map((_, j) => (i && j ? '·' : 0)));
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: asTiles(letters(a, b, shown.map((row) => [...row]), hot, from)), ...o });
        push({ say: 'One text stands on the left, the other on top. With no letters, nothing is in common: 0.', vars: { n, m }, pseudoLine: [1, 2, 3], cppLine: [6, 7, 8] });
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
          const same = a[i - 1] === b[j - 1];
          const up = best[i - 1][j];
          const left = best[i][j - 1];
          const diag = best[i - 1][j - 1];
          const value = same ? diag + 1 : Math.max(up, left);
          if (asks < 3 && (same ? i > 1 : up !== left)) {
            asks++;
            push({
              say: `Compare ${a[i - 1]} with ${b[j - 1]}.`,
              ask: { q: `The letters are ${a[i - 1]} and ${b[j - 1]}. Above stands ${up}, on the left ${left}, diagonally above ${diag}. What goes into the cell?`, choices: [
                { text: `${value}`, why: same ? `Equal letters: ${diag} + 1.` : `Different letters: the larger one of ${up} and ${left}.`, right: true },
                ...others(value, [[same ? Math.max(up, left) : diag + 1, same ? 'Equal letters make the common part one longer.' : 'That is the rule for equal letters.'], [up + left, 'The values are not added.'], [value + 1, same ? 'One pair of letters adds exactly one.' : 'Different letters add nothing.'], [value + 2, 'One pair of letters can add at most one.']])
              ] },
              vars: { i, j }, pseudoLine: [4, 5], cppLine: [9, 10]
            }, [[i, j]], [[i - 1, j], [i, j - 1], [i - 1, j - 1]]);
          }
          best[i][j] = value;
          shown[i][j] = value;
          push({ say: same ? `${a[i - 1]} and ${b[j - 1]} are equal: ${diag} + 1 = ${value}.` : `${a[i - 1]} and ${b[j - 1]} differ: the larger one of ${up} and ${left} is ${value}.`, vars: { i, j }, pseudoLine: same ? [6, 7] : [6, 8, 9], cppLine: same ? [11, 12] : [11, 13, 14] }, [[i, j]], same ? [[i - 1, j - 1]] : [[i - 1, j], [i, j - 1]]);
        }
        push({ say: `The last cell holds the answer: ${best[n][m]}.`, vars: { n, m }, pseudoLine: 10, cppLine: 18, result: best[n][m] }, [[n, m]]);
        return steps;
      }
    }
  ],
  slips: [
    'Adding $1$ to the value above or on the left when the letters are equal. A letter would then be used twice.',
    'Comparing `a[i]` with `b[j]`. The last letters of the beginnings are at `i - 1` and `j - 1`.',
    'Looking for a piece without gaps. That is a different task, the longest common substring.'
  ],
  quiz: [
    {
      q: 'What is the length for "abcde" and "ace"?',
      choices: [
        { text: '$3$', why: 'All of "ace" can be found in "abcde", in this order.', right: true },
        { text: '$1$', why: 'Gaps are allowed.' },
        { text: '$5$', why: 'It cannot be longer than the shorter text.' }
      ]
    },
    {
      q: 'You want the letters themselves and not just their number. What do you do?',
      choices: [
        { text: 'Walk back from the last cell and note a letter at each diagonal step', why: 'Diagonal steps are the places where equal letters were used.', right: true },
        { text: 'Take all letters that occur in both texts', why: 'Their order may not fit.' },
        { text: 'Read the last row', why: 'It holds only lengths.' }
      ]
    },
    {
      q: 'Now the common part must have no gaps. What do you change for different letters?',
      choices: [
        { text: 'Write $0$, and keep the largest value of the whole table', why: 'A difference breaks the piece, so it has to begin anew.', right: true },
        { text: 'Take the smaller neighbour', why: 'A piece without gaps cannot jump over a different letter.' },
        { text: 'Nothing', why: 'Taking the larger neighbour is what allows gaps.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'For texts with $n$ and $m$ letters, each cell of the table is filled in a few steps.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'The table has a cell for each pair of beginnings.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-common-subsequence',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/longest-common-subsequence'
  }
};
