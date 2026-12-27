// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'minimum-insertions-to-make-string-palindrome',
  topic: 'dp',
  title: 'Minimum insertions to make string palindrome',
  summary: 'A palindrome reads the same forwards and backwards. You may insert any letters at any places of a text. How many insertions are needed at least to make it a palindrome?',
  defaultInput: { s: ['a', 'b', 'c', 'a', 'a'] },
  extraInputs: [{ s: ['x'] }, { s: ['b', 'a'] }, { s: ['m', 'a', 'd', 'a', 'm'] }, { s: ['a', 'b', 'c', 'd'] }],
  makeInput() {
    return { s: Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => 'abc'[Math.floor(Math.random() * 3)]) };
  },
  expected({ s }) {
    // every letter outside a palindrome that is kept needs a partner: try all selections
    let kept = 0;
    for (let pick = 0; pick < 2 ** s.length; pick++) {
      const word = s.filter((_, i) => (pick >> i) & 1);
      if (word.join() === [...word].reverse().join()) kept = Math.max(kept, word.length);
    }
    return s.length - kept;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  // insert letters in all ways, one round after the other, until a palindrome turns up',
    '  auto ref = [](const string& s) {',
    '    set<string> layer = {s};',
    '    for (int rounds = 0; ; ++rounds) {',
    '      set<string> next;',
    '      for (const string& w : layer) {',
    '        if (w == string(w.rbegin(), w.rend())) return rounds;',
    '        for (size_t i = 0; i <= w.size(); ++i) for (char x : {\'a\', \'b\', \'c\'}) next.insert(w.substr(0, i) + x + w.substr(i));',
    '      }',
    '      layer = next;',
    '    }',
    '  };',
    '  if (insertionsNeeded("abcaa") != 2 || insertionsNeeded("ba") != 1 || insertionsNeeded("madam") != 0) return 1;',
    '  if (insertionsNeeded("a") != 0 || insertionsNeeded("abcd") != 3 || insertionsNeeded("leetcode") != 5) return 1;',
    '  for (int t = 0; t < 80; ++t) {',
    '    string s;',
    '    for (int k = 1 + rand() % 5; k > 0; --k) s += (char)(\'a\' + rand() % 3);',
    '    if (insertionsNeeded(s) != ref(s)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Compare the two ends of a text and move inwards. Many questions about pieces of a text are solved in this way.',
    uses: [
      { title: 'Repairing pairs', detail: 'If two halves of something should mirror each other, this number says how many parts are missing.' },
      { title: 'Tables over pieces', detail: 'The same table, with a left end and a right end, solves tasks about cutting sticks, bursting balloons and multiplying matrices.' }
    ]
  },
  story: {
    title: 'Two people check from both ends',
    text: 'One person stands at the left end of the text and one at the right end. If their letters are equal, both take a step inwards. If not, one letter needs a partner. Either you insert a copy of the left letter at the right end, and the left person moves on. Or you insert a copy of the right letter at the left end, and the right person moves on. Each costs one insertion. Take the cheaper way.'
  },
  guessFirst: {
    question: 'How many letters must be inserted into "abc" to get a palindrome?',
    choices: ['$3$', '$1$', '$2$'],
    correctIndex: 2,
    explanation: '"abcba" needs two more letters. One letter, for the middle, needs no partner.'
  },
  onlyOneNote: 'There is a second way to the same number: the length of the text minus the length of its longest palindromic subsequence. All letters outside of that palindrome need one partner each.',
  approaches: [
    {
      id: 'pieces',
      name: 'A table for all pieces, short ones first',
      wasteful: null,
      idea: '`need[l][r]` is the number of insertions for the piece from place $l$ to place $r$. Equal ends cost nothing: take the piece between them. Otherwise it is one more than the cheaper one of the pieces without the left end or without the right end.',
      hasCallStack: false,
      pseudo: [
        'procedure insertionsNeeded(s):',
        '  n = length of s',
        '  need = array of size n filled with array of size n filled with 0',
        '  for len from 2 to n:',
        '    for l from 0 to n - len:',
        '      r = l + len - 1',
        '      if s[l] == s[r]:',
        '        if len > 2:',
        '          need[l][r] = need[l + 1][r - 1]',
        '      else:',
        '        need[l][r] = min(need[l + 1][r], need[l][r - 1]) + 1',
        '  return need[0][n - 1]'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int insertionsNeeded(string s) {',
        '    int n = static_cast<int>(s.size());',
        '    vector<vector<int>> need(n, vector<int>(n, 0));',
        '    for (int len = 2; len <= n; ++len) {',
        '        for (int l = 0; l <= n - len; ++l) {',
        '            int r = l + len - 1;',
        '            if (s[l] == s[r]) {',
        '                if (len > 2) {',
        '                    need[l][r] = need[l + 1][r - 1];',
        '                }',
        '            } else {',
        '                need[l][r] = min(need[l + 1][r], need[l][r - 1]) + 1;',
        '            }',
        '        }',
        '    }',
        '    return need[0][n - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The first and the last letter of the text are equal. What remains to be done?',
          answer: 'Only the part between them. These two already mirror each other.',
          choices: [
            { text: 'Make the part between them a palindrome', why: 'The two equal letters then stand around it.', right: true },
            { text: 'Insert both letters once more', why: 'They are partners already.' },
            { text: 'Nothing, the text is a palindrome', why: '"abca" has equal ends and is none.' }
          ],
          code: ['compare the two ends: move inwards if they are equal, otherwise pay for one partner'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'A piece needs the answers of shorter pieces inside it. In which order do you go?',
          answer: 'By length: all pieces of length $2$, then of length $3$, up to the whole text.',
          choices: [
            { text: 'Short pieces first', why: 'All that a piece needs is then in the table.', right: true },
            { text: 'By the left end, from $0$ on', why: 'The piece from $0$ needs pieces that begin at $1$, and they are not known yet.' },
            { text: 'The whole text first', why: 'It needs all the others.' }
          ],
          code: ['for each length, from 2 to n:', '  for each piece of this length:', '    find need[l][r]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The ends differ. The piece without its left end needs $2$ insertions, the one without its right end needs $1$. What does the whole piece need?',
          answer: '$2$: one for the cheaper piece, and one partner.',
          choices: [
            { text: '$2$', why: '$\\min(2, 1) + 1$.', right: true },
            { text: '$3$', why: 'That would build on the more expensive piece.' },
            { text: '$1$', why: 'The letter that was left out still needs a partner.' }
          ],
          code: ['for each length, from 2 to n:', '  for each piece of this length:', '    equal ends: need[l][r] = need[l + 1][r - 1]', '    different ends: need[l][r] = min(need[l + 1][r], need[l][r - 1]) + 1'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'A piece begins at place $l$ and has `len` letters. Where is its last letter?',
          answer: 'At place `l + len - 1`.',
          choices: [
            { text: '`l + len - 1`', why: 'With one letter the end is $l$ itself.', right: true },
            { text: '`l + len`', why: 'That is one place too far.' },
            { text: '`len - 1`', why: 'That is right only for pieces that begin at $0$.' }
          ],
          code: ['n = length of s', 'need = array of size n filled with array of size n filled with 0', 'for len from 2 to n:', '  for l from 0 to n - len:', '    r = l + len - 1', '    equal ends: need[l][r] = need[l + 1][r - 1]', '    different ends: need[l][r] = min(need[l + 1][r], need[l][r - 1]) + 1', 'return need[0][n - 1]'],
          added: [0, 1, 2, 3, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is compared to tell the two cases apart?',
          answer: 'The letters at the two ends, `s[l]` and `s[r]`.',
          choices: [
            { text: '`s[l] == s[r]`', why: 'Only the two ends decide.', right: true },
            { text: '`l == r`', why: 'Those are the places, not the letters.' },
            { text: '`s[l] == s[l + 1]`', why: 'In a palindrome the ends are partners, not two neighbours.' }
          ],
          code: ['n = length of s', 'need = array of size n filled with array of size n filled with 0', 'for len from 2 to n:', '  for l from 0 to n - len:', '    r = l + len - 1', '    if s[l] == s[r]:', '      need[l][r] = need[l + 1][r - 1]', '    else:', '      need[l][r] = min(need[l + 1][r], need[l][r - 1]) + 1', 'return need[0][n - 1]'],
          added: [5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A piece has two equal letters. What lies between them?',
          answer: 'Nothing. It needs $0$ insertions, and that stands in the table from the start.',
          choices: [
            { text: 'Nothing, so $0$ is right already', why: 'The check `len > 2` skips looking up a piece that does not exist.', right: true },
            { text: 'One letter', why: 'That is so for pieces of length $3$.' },
            { text: 'The two letters themselves', why: 'They are the ends, not the part between them.' }
          ],
          code: ['procedure insertionsNeeded(s):', '  n = length of s', '  need = array of size n filled with array of size n filled with 0', '  for len from 2 to n:', '    for l from 0 to n - len:', '      r = l + len - 1', '      if s[l] == s[r]:', '        if len > 2:', '          need[l][r] = need[l + 1][r - 1]', '      else:', '        need[l][r] = min(need[l + 1][r], need[l][r - 1]) + 1', '  return need[0][n - 1]'],
          added: [7, 8]
        }
      ],
      generateSteps({ s }) {
        const n = s.length;
        const need = Array.from({ length: n }, () => Array(n).fill(0));
        const shown = need.map((row, l) => row.map((_, r) => (l > r ? ' ' : l === r ? 0 : '·')));
        const steps = [];
        let asks = 0;
        const push = (o, hot = [], from = [], ends = []) => steps.push({
          items: s.map((val, id) => ({ id, val })),
          pointers: ends.length ? { l: ends[0], r: ends[1] } : {},
          active: ends,
          grid: asTiles({ rows: [[' ', ...s], ...shown.map((row, l) => [s[l], ...row])], active: hot.map(([l, r]) => [l + 1, r + 1]), done: from.map(([l, r]) => [l + 1, r + 1]) }),
          ...o
        });
        push({ say: 'The rows stand for the left end of a piece, the columns for its right end. One letter alone needs nothing.', vars: { n }, pseudoLine: [1, 2], cppLine: [6, 7] });
        for (let len = 2; len <= n; len++) for (let l = 0; l + len <= n; l++) {
          const r = l + len - 1;
          const same = s[l] === s[r];
          const piece = s.slice(l, r + 1).join('');
          const a = need[l + 1][r];
          const b = need[l][r - 1];
          const mid = len > 2 ? need[l + 1][r - 1] : 0;
          const value = same ? mid : Math.min(a, b) + 1;
          if (asks < 3 && len > 2 && (same || a !== b || len === n)) {
            asks++;
            push({
              say: `Now the piece ${piece}. Its ends are ${s[l]} and ${s[r]}.`,
              ask: { q: `Piece ${piece}: without its left end it needs ${a}, without its right end ${b}, without both ${mid}. What does the whole piece need?`, choices: [
                { text: `${value}`, why: same ? `The ends are equal: only the part between them counts, ${mid}.` : `The ends differ: the cheaper one of ${a} and ${b}, and one partner.`, right: true },
                ...others(value, [[same ? mid + 1 : Math.min(a, b), same ? 'Equal ends are partners already.' : 'One end still needs a partner.'], [Math.max(a, b) + 1, 'That is more than needed.'], [value + 1, 'That is more than needed.'], [value + 2, 'That is more than needed.']])
              ] },
              vars: { n, len, l, r }, pseudoLine: [3, 4, 5], cppLine: [8, 9, 10]
            }, [[l, r]], [[l + 1, r], [l, r - 1], [l + 1, r - 1]], [l, r]);
          }
          need[l][r] = value;
          shown[l][r] = value;
          const say = !same ? `Piece ${piece}: the ends differ. ${Math.min(a, b)} + 1 = ${value}.` : len > 2 ? `Piece ${piece}: equal ends. Take over the ${mid} of the part between them.` : `Piece ${piece}: two equal letters. It needs 0.`;
          push({ say, vars: { n, len, l, r }, pseudoLine: !same ? [6, 9, 10] : len > 2 ? [6, 7, 8] : [6, 7], cppLine: !same ? [11, 15, 16] : len > 2 ? [11, 12, 13] : [11, 12] }, [[l, r]], !same ? [[l + 1, r], [l, r - 1]] : len > 2 ? [[l + 1, r - 1]] : [], [l, r]);
        }
        push({ say: `The whole text needs ${need[0][n - 1]}.`, vars: { n }, pseudoLine: 11, cppLine: 20, result: need[0][n - 1] }, [[0, n - 1]]);
        return steps;
      }
    }
  ],
  slips: [
    'Filling the table row by row from the top. The row below is needed first.',
    'Paying two insertions for different ends. One letter gets a partner, and the other one stays for later.',
    'Looking up the piece between two neighbours, which does not exist.'
  ],
  quiz: [
    {
      q: 'How many insertions does "abcd" need?',
      choices: [
        { text: '$3$', why: 'All letters are different. One can stand in the middle, the other three need partners.', right: true },
        { text: '$4$', why: 'The letter in the middle needs no partner.' },
        { text: '$2$', why: 'Then two letters would be without a partner, and there is only one middle.' }
      ]
    },
    {
      q: 'You may delete letters and not insert any. How does the smallest number change?',
      choices: [
        { text: 'It stays the same', why: 'Every letter that would get a partner can be deleted, and the other way round.', right: true },
        { text: 'It gets smaller', why: 'Each letter without a partner costs one step in both cases.' },
        { text: 'It doubles', why: 'One deletion takes the place of one insertion.' }
      ]
    },
    {
      q: 'What is the largest possible answer for a text with $n$ letters?',
      choices: [
        { text: '$n - 1$', why: 'One letter can always be the middle.', right: true },
        { text: '$n$', why: 'At least one letter can stay without a partner.' },
        { text: 'Half of $n$', why: '"abcd" already needs $3$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'A text with $n$ letters has about $n^2 / 2$ pieces, and each takes a few steps.',
    space: '$O(n^2)$',
    spaceExplain: 'The table has a cell for each left and right end.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/minimum-insertions-to-make-string-palindrome',
    blog: null
  }
};
