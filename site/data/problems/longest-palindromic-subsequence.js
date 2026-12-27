// A table for two texts: b on top, a on the left, with a free row and column for "no letters".
const letters = (a, b, t, hot = [], from = []) => ({ rows: [[' ', ' ', ...b], ...t.map((row, i) => [i ? a[i - 1] : ' ', ...row])], active: hot.map(([i, j]) => [i + 1, j + 1]), done: from.map(([i, j]) => [i + 1, j + 1]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'longest-palindromic-subsequence',
  topic: 'dp',
  title: 'Longest palindromic subsequence',
  summary: 'A palindrome reads the same forwards and backwards. Cross out letters of a text, without changing the order of the rest, so that a palindrome remains. How long can it be at most?',
  defaultInput: { s: ['b', 'c', 'a', 'b', 'c'] },
  extraInputs: [{ s: ['x'] }, { s: ['a', 'b'] }, { s: ['a', 'n', 'n', 'b'] }, { s: ['e', 'e', 'e', 'm', 'e'] }],
  makeInput() {
    return { s: Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => 'abc'[Math.floor(Math.random() * 3)]) };
  },
  expected({ s }) {
    // try every selection of letters
    let best = 0;
    for (let pick = 0; pick < 2 ** s.length; pick++) {
      const word = s.filter((_, i) => (pick >> i) & 1);
      if (word.join() === [...word].reverse().join()) best = Math.max(best, word.length);
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const string& s) {',
    '    int best = 0;',
    '    for (int pick = 0; pick < (1 << s.size()); ++pick) {',
    '      string word;',
    '      for (size_t i = 0; i < s.size(); ++i) if (pick >> i & 1) word += s[i];',
    '      if (word == string(word.rbegin(), word.rend()) && (int)word.size() > best) best = word.size();',
    '    }',
    '    return best;',
    '  };',
    '  if (palindromeLength("eeeme") != 4 || palindromeLength("annb") != 2 || palindromeLength("s") != 1) return 1;',
    '  if (palindromeLength("") != 0 || palindromeLength("ab") != 1 || palindromeLength("racecar") != 7) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    string s;',
    '    for (int k = 1 + rand() % 10; k > 0; --k) s += (char)(\'a\' + rand() % 4);',
    '    if (palindromeLength(s) != ref(s)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Reading backwards is the whole idea. So write the text backwards, and use a solution that you already have.',
    uses: [
      { title: 'Folding molecules', detail: 'Strands of RNA fold where one part mirrors another. Finding mirrored parts is close to this task.' },
      { title: 'Reusing solutions', detail: 'Turning a new question into an old one saves work and mistakes, in programs as well as in mathematics.' }
    ]
  },
  story: {
    title: 'Compare the text with its mirror',
    text: 'A palindrome in the text appears in the reversed text as well, because it reads the same both ways. So it is a common subsequence of the text and its mirror. The other way round, the longest common subsequence of the two has just the length of the longest palindrome. So reverse the text, and run "Longest common subsequence" on both.'
  },
  guessFirst: {
    question: 'What is the longest palindrome you can get from "character" by crossing out letters?',
    choices: ['"carac", with $5$ letters', '"ara", with $3$ letters', '"cc", with $2$ letters'],
    correctIndex: 0,
    explanation: 'c, a, r, a and c stand in this order in "character". Letters in between are crossed out.'
  },
  onlyOneNote: 'There is also a table over pieces of the text, from a left end to a right end. "Minimum insertions to make string palindrome" works that way. Both take the same time.',
  approaches: [
    {
      id: 'mirror',
      name: 'Common subsequence with the reversed text',
      wasteful: null,
      idea: 'Write the text backwards as `t`. Fill the table for the longest common subsequence of `s` and `t`. The last cell is the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure palindromeLength(s):',
        '  n = length of s',
        '  t = empty list',
        '  for i from n - 1 down to 0:',
        '    append s[i] to t',
        '  best = array of size n + 1 filled with array of size n + 1 filled with 0',
        '  for i from 1 to n:',
        '    for j from 1 to n:',
        '      if s[i - 1] == t[j - 1]:',
        '        best[i][j] = best[i - 1][j - 1] + 1',
        '      else:',
        '        best[i][j] = max(best[i - 1][j], best[i][j - 1])',
        '  return best[n][n]'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int palindromeLength(string s) {',
        '    int n = static_cast<int>(s.size());',
        '    vector<char> t;',
        '    for (int i = n - 1; i >= 0; --i) {',
        '        t.push_back(s[i]);',
        '    }',
        '    vector<vector<int>> best(n + 1, vector<int>(n + 1, 0));',
        '    for (int i = 1; i <= n; ++i) {',
        '        for (int j = 1; j <= n; ++j) {',
        '            if (s[i - 1] == t[j - 1]) {',
        '                best[i][j] = best[i - 1][j - 1] + 1;',
        '            } else {',
        '                best[i][j] = max(best[i - 1][j], best[i][j - 1]);',
        '            }',
        '        }',
        '    }',
        '    return best[n][n];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You hold a text in front of a mirror. Which parts of it can you find in the mirror in the same order?',
          answer: 'All palindromes. They look the same from both sides.',
          choices: [
            { text: 'All palindromes', why: 'So a palindrome is common to the text and its mirror image.', right: true },
            { text: 'Every part', why: '"ab" becomes "ba" in the mirror.' },
            { text: 'Only single letters', why: 'Longer palindromes such as "aba" stay the same too.' }
          ],
          code: ['compare the text with itself written backwards'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you have to do that is new, compared with "Longest common subsequence"?',
          answer: 'Only to make the second text: the first one from back to front.',
          choices: [
            { text: 'Only make the reversed text', why: 'The table stays exactly as it was.', right: true },
            { text: 'Fill the table from the last cell', why: 'The order of the cells is the same as before.' },
            { text: 'Fill two tables', why: 'One comparison of the two texts is enough.' }
          ],
          code: ['t = s written backwards', 'for each beginning of s and each beginning of t:', '  find their longest common subsequence'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What is the rule for two different last letters?',
          answer: 'Drop one of them and take the better result: the larger one of above and left.',
          choices: [
            { text: 'The larger one of above and left', why: 'At least one of the two letters is of no use.', right: true },
            { text: 'The value diagonally above plus one', why: 'That is for equal letters.' },
            { text: '$0$', why: 'Gaps are allowed, so nothing begins anew.' }
          ],
          code: ['t = s written backwards', 'for each beginning of s and each beginning of t:', '  equal last letters: diagonal value + 1', '  different ones: the larger one of above and left'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How large is the table for a text with $n$ letters?',
          answer: '$n + 1$ rows and $n + 1$ columns, since both texts are equally long.',
          choices: [
            { text: '$(n + 1) \\cdot (n + 1)$', why: 'With a row and a column for "no letters".', right: true },
            { text: '$n$ places', why: 'Every beginning of one text is combined with every beginning of the other.' },
            { text: '$2n$ places', why: 'The two lengths are multiplied, not added.' }
          ],
          code: ['n = length of s', 't = empty list', 'for i from n - 1 down to 0:', '  append s[i] to t', 'best = array of size n + 1 filled with array of size n + 1 filled with 0', 'for i from 1 to n:', '  for j from 1 to n:', '    equal last letters: diagonal value + 1', '    different ones: the larger one of above and left', 'return best[n][n]'],
          added: [0, 1, 2, 3, 4, 5, 6, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which two letters are compared in cell $(i, j)$?',
          answer: 'Letter $i$ of the text and letter $j$ of the mirror, counted from $1$: `s[i - 1]` and `t[j - 1]`.',
          choices: [
            { text: '`s[i - 1]` and `t[j - 1]`', why: 'The last letters of the two beginnings.', right: true },
            { text: '`s[i - 1]` and `s[j - 1]`', why: 'Then the text would be compared with itself, and everything would fit.' },
            { text: '`t[i - 1]` and `t[j - 1]`', why: 'That also compares a text with itself.' }
          ],
          code: ['n = length of s', 't = empty list', 'for i from n - 1 down to 0:', '  append s[i] to t', 'best = array of size n + 1 filled with array of size n + 1 filled with 0', 'for i from 1 to n:', '  for j from 1 to n:', '    if s[i - 1] == t[j - 1]:', '      best[i][j] = best[i - 1][j - 1] + 1', '    else:', '      best[i][j] = max(best[i - 1][j], best[i][j - 1])', 'return best[n][n]'],
          added: [7, 8, 9, 10]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All letters of the text are different. What is the answer?',
          answer: '$1$. A single letter is a palindrome.',
          choices: [
            { text: '$1$', why: 'Every letter stands in the mirror too, but no two of them in the same order.', right: true },
            { text: '$0$', why: 'One letter alone reads the same both ways.' },
            { text: '$n$', why: 'The whole text is not a palindrome.' }
          ],
          code: ['procedure palindromeLength(s):', '  n = length of s', '  t = empty list', '  for i from n - 1 down to 0:', '    append s[i] to t', '  best = array of size n + 1 filled with array of size n + 1 filled with 0', '  for i from 1 to n:', '    for j from 1 to n:', '      if s[i - 1] == t[j - 1]:', '        best[i][j] = best[i - 1][j - 1] + 1', '      else:', '        best[i][j] = max(best[i - 1][j], best[i][j - 1])', '  return best[n][n]'],
          added: [0]
        }
      ],
      generateSteps({ s }) {
        const n = s.length;
        const t = [...s].reverse();
        const best = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
        const shown = best.map((row, i) => row.map((_, j) => (i && j ? '·' : 0)));
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = []) => steps.push({ items: [], grid: asTiles(letters(s, t, shown.map((row) => [...row]), hot, from)), ...o });
        push({ say: `The text ${s.join('')} stands on the left, and ${t.join('')}, the same backwards, on top.`, vars: { n }, pseudoLine: [1, 2, 3, 4, 5], cppLine: [6, 7, 8, 9, 11] });
        for (let i = 1; i <= n; i++) {
          if (asks < 3 && i > 1) {
            const j = t.findIndex((x, k) => k > 0 && x === s[i - 1]) + 1;
            if (j) {
              asks++;
              // fill the row up to this cell first
              for (let k = 1; k < j; k++) { best[i][k] = s[i - 1] === t[k - 1] ? best[i - 1][k - 1] + 1 : Math.max(best[i - 1][k], best[i][k - 1]); shown[i][k] = best[i][k]; }
              const diag = best[i - 1][j - 1];
              push({
                say: `Row ${i} is for the letter ${s[i - 1]}. Look at the cell in the column of the same letter.`,
                ask: { q: `Both letters are ${s[i - 1]}. Diagonally above stands ${diag}, above ${best[i - 1][j]}, on the left ${best[i][j - 1]}. What goes into the cell?`, choices: [
                  { text: `${diag + 1}`, why: `Equal letters: ${diag} + 1.`, right: true },
                  ...others(diag + 1, [[Math.max(best[i - 1][j], best[i][j - 1]), 'That is the rule for different letters.'], [best[i - 1][j] + best[i][j - 1], 'The values are not added.'], [diag, 'The equal pair of letters makes it one longer.'], [diag + 2, 'One pair adds exactly one.']])
                ] },
                vars: { n, i, j }, pseudoLine: [6, 7], cppLine: [12, 13]
              }, [[i, j]], [[i - 1, j - 1]]);
            }
          }
          const hits = [];
          for (let j = 1; j <= n; j++) {
            const same = s[i - 1] === t[j - 1];
            if (same) hits.push(j);
            best[i][j] = same ? best[i - 1][j - 1] + 1 : Math.max(best[i - 1][j], best[i][j - 1]);
            shown[i][j] = best[i][j];
          }
          push({ say: `Row ${i}, letter ${s[i - 1]}: equal letters at the lit cells take the diagonal value plus one. All others take the larger neighbour.`, vars: { n, i }, pseudoLine: [7, 8, 9, 10, 11], cppLine: [13, 14, 15, 16, 17] }, hits.map((j) => [i, j]));
        }
        push({ say: `The last cell holds the answer: ${best[n][n]}.`, vars: { n }, pseudoLine: 12, cppLine: 21, result: best[n][n] }, [[n, n]]);
        return steps;
      }
    }
  ],
  slips: [
    'Comparing the text with itself and not with its mirror.',
    'Looking for a palindrome without gaps. That is the longest palindromic substring, a different task.',
    'Forgetting that a single letter is a palindrome.'
  ],
  quiz: [
    {
      q: 'What is the length for "abca"?',
      choices: [
        { text: '$3$', why: '"aba" or "aca".', right: true },
        { text: '$2$', why: 'Between the two a there is room for one more letter.' },
        { text: '$4$', why: '"abca" itself is not a palindrome.' }
      ]
    },
    {
      q: 'How many letters must at least be crossed out to turn a text of length $n$ into a palindrome?',
      choices: [
        { text: '$n$ minus the length found here', why: 'Everything outside the longest palindrome has to go.', right: true },
        { text: 'Half of $n$', why: 'A palindrome needs no crossing out at all.' },
        { text: 'The length found here', why: 'Those are the letters that stay.' }
      ]
    },
    {
      q: 'Someone reverses only the second half of the text for the comparison. What is wrong?',
      choices: [
        { text: 'The middle of the palindrome need not be the middle of the text', why: 'In "xyzabcba" the best one is "abcba", and its middle is the c, far to the right.', right: true },
        { text: 'Nothing, a palindrome consists of two halves', why: 'It does, but nobody knows where its middle lies in the text.' },
        { text: 'It only takes longer', why: 'It can give a wrong result.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'The table has about $n^2$ cells, and each is filled in a few steps.',
    space: '$O(n^2)$',
    spaceExplain: 'The table has a cell for each pair of beginnings.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-palindromic-subsequence',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/longest-palindromic-subsequence'
  }
};
