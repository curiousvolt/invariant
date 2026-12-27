// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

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
  slug: 'shortest-common-supersequence',
  topic: 'dp',
  title: 'Shortest Common Supersequence',
  summary: 'Find the shortest text that contains both $a$ and $b$ if you strike out letters. (There can be several. This lesson returns the one its method finds.)',
  defaultInput: { a: 'brute', b: 'groot' },
  extraInputs: [{ a: 'a', b: 'a' }, { a: 'ab', b: 'cd' }, { a: 'bleed', b: 'blue' }],
  makeInput() {
    const word = (n) => Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
    return { a: word(4 + Math.floor(Math.random() * 2)), b: word(4) };
  },
  expected({ a, b }) {
    const common = (x, y) => (!x || !y ? 0 : x.at(-1) === y.at(-1) ? 1 + common(x.slice(0, -1), y.slice(0, -1)) : Math.max(common(x.slice(0, -1), y), common(x, y.slice(0, -1))));
    let [i, j, out] = [a.length, b.length, ''];
    while (i && j) {
      if (a[i - 1] === b[j - 1]) [out, i, j] = [a[i - 1] + out, i - 1, j - 1];
      else if (common(a.slice(0, i - 1), b.slice(0, j)) >= common(a.slice(0, i), b.slice(0, j - 1))) [out, i] = [a[i - 1] + out, i - 1];
      else [out, j] = [b[j - 1] + out, j - 1];
    }
    return a.slice(0, i) + b.slice(0, j) + out;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <functional>',
    'int main() {',
    '  auto inside = [](const string& x, const string& big) {',
    '    size_t p = 0;',
    '    for (char c : big) if (p < x.size() && x[p] == c) ++p;',
    '    return p == x.size();',
    '  };',
    '  for (int t = 0; t < 400; ++t) {',
    '    string a, b;',
    '    for (int i = 0, n = rand() % 9; i < n; ++i) a += char(\'a\' + rand() % 3);',
    '    for (int i = 0, n = rand() % 9; i < n; ++i) b += char(\'a\' + rand() % 3);',
    '    function<int(int, int)> len = [&](int i, int j) -> int {',
    '      if (i == (int)a.size()) return b.size() - j;',
    '      if (j == (int)b.size()) return a.size() - i;',
    '      if (a[i] == b[j]) return 1 + len(i + 1, j + 1);',
    '      return 1 + min(len(i + 1, j), len(i, j + 1));',
    '    };',
    '    string r = shortestBoth(a, b);',
    '    if ((int)r.size() != len(0, 0) || !inside(a, r) || !inside(b, r)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Write both words into one, as short as possible. Every letter that they can share saves you one.',
    uses: [
      { title: 'Merging two lists of steps', detail: 'Two recipes share some steps. One plan should contain both, each in its order.' },
      { title: 'Joining versions', detail: 'Two people changed the same text. The joined version keeps the shared lines only once.' }
    ]
  },
  story: {
    title: 'Share what is common, keep the rest',
    text: 'Putting $a$ and $b$ one behind the other surely contains both. But common letters stand there twice. Write the letters of the longest common subsequence only once, and the text becomes as short as possible: $n + m - L$. To find it, walk through the table from the last corner back to the first. Equal letters are written once, any other letter is written on the way.'
  },
  guessFirst: {
    question: '$a$ has $5$ letters, $b$ has $5$, and the longest common subsequence has $2$. How long is the shortest text that contains both?',
    choices: ['$10$', '$8$', '$2$'],
    correctIndex: 1,
    explanation: 'The $2$ shared letters are written once: $5 + 5 - 2 = 8$.'
  },
  onlyOneNote: 'Everything rests on the table of the longest common subsequence. The walk back is the new part, and there is one natural way to do it.',
  approaches: [
    {
      id: 'walk-back',
      name: 'Fill the table, then walk back',
      wasteful: null,
      idea: 'Fill in the table of the longest common subsequence. Walk back from its last corner and write down every letter you pass, equal pairs only once.',
      hasCallStack: false,
      pseudo: [
        'procedure shortestBoth(a, b):',
        '  t = table of the longest common subsequence of a and b',
        '  i = length of a',
        '  j = length of b',
        '  answer = empty list',
        '  while i > 0 and j > 0:',
        '    if a[i - 1] == b[j - 1]:',
        '      append a[i - 1] to answer',
        '      i = i - 1',
        '      j = j - 1',
        '    else if t[i - 1][j] >= t[i][j - 1]:',
        '      append a[i - 1] to answer',
        '      i = i - 1',
        '    else:',
        '      append b[j - 1] to answer',
        '      j = j - 1',
        '  append the rest of a, then the rest of b, from back to front',
        '  reverse answer',
        '  return answer'
      ],
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'string shortestBoth(const string& a, const string& b) {',
        '    int i = a.size();',
        '    int j = b.size();',
        '    vector<vector<int>> t(i + 1, vector<int>(j + 1, 0));',
        '    for (int x = 1; x <= i; x++) {',
        '        for (int y = 1; y <= j; y++) {',
        '            if (a[x - 1] == b[y - 1]) {',
        '                t[x][y] = t[x - 1][y - 1] + 1;',
        '            } else {',
        '                t[x][y] = max(t[x - 1][y], t[x][y - 1]);',
        '            }',
        '        }',
        '    }',
        '    string answer;',
        '    while (i > 0 && j > 0) {',
        '        if (a[i - 1] == b[j - 1]) {',
        '            answer += a[i - 1];',
        '            i--;',
        '            j--;',
        '        } else if (t[i - 1][j] >= t[i][j - 1]) {',
        '            answer += a[i - 1];',
        '            i--;',
        '        } else {',
        '            answer += b[j - 1];',
        '            j--;',
        '        }',
        '    }',
        '    while (i > 0) {',
        '        answer += a[i - 1];',
        '        i--;',
        '    }',
        '    while (j > 0) {',
        '        answer += b[j - 1];',
        '        j--;',
        '    }',
        '    reverse(answer.begin(), answer.end());',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which letters can be written once for both texts?',
          answer: 'Those of a common subsequence. Take the longest one.',
          choices: [
            { text: 'The longest common subsequence', why: 'Each shared letter saves one letter.', right: true },
            { text: 'All letters that occur in both texts', why: 'Their order may not fit.' },
            { text: 'The letters at the same place', why: 'Places do not matter, only the order.' }
          ],
          code: ['length = n + m - length of the longest common subsequence'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two parts does the work have?',
          answer: 'Fill in the table, then walk back through it and write letters down.',
          choices: [
            { text: 'First the table, then the way back', why: 'The table knows which pairs to share.', right: true },
            { text: 'First join the texts, then strike out double letters', why: 'You could destroy one of the texts.' },
            { text: 'Only fill in the table', why: 'It gives the length, not the text.' }
          ],
          code: ['fill in the table of the longest common subsequence', 'walk from the last corner back and write down the letters'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You stand at two different letters. Which one do you write?',
          answer: 'The one whose step leads to the larger entry.',
          choices: [
            { text: 'Compare the entry above with the one to the left', why: 'Go where more shared letters are left, and write the letter you leave behind. If both are equal, either way is fine.', right: true },
            { text: 'Always the letter of $a$', why: 'You could miss shared letters.' },
            { text: 'None of them', why: 'Each letter must appear in the answer.' }
          ],
          code: ['fill in the table of the longest common subsequence', 'while letters of both texts are left:', '  equal: write the letter once, go one back in both', '  different: go to the larger neighbour entry and write the letter you leave'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you remember on the way back?',
          answer: 'The two places $i$ and $j$, and the text so far.',
          choices: [
            { text: '`i`, `j` and `answer`', why: 'They say how much of each text is still to be written.', right: true },
            { text: 'The whole way through the table', why: 'You never go back again.' },
            { text: 'Only the shared letters', why: 'The other letters belong to the answer too.' }
          ],
          code: ['procedure shortestBoth(a, b):', '  t = table of the longest common subsequence of a and b', '  i = length of a', '  j = length of b', '  answer = empty list', '  while i > 0 and j > 0:', '  write the shared letter once, or the letter you leave behind', '  append the rest of a, then the rest of b, from back to front', '  reverse answer', '  return answer'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Both letters are equal. How many letters do you write?',
          answer: 'One, and you step back in both texts.',
          choices: [
            { text: 'One letter for both', why: 'That is where a letter is saved.', right: true },
            { text: 'Two', why: 'Then nothing would be saved.' },
            { text: 'None', why: 'The letter must appear once.' }
          ],
          code: ['procedure shortestBoth(a, b):', '  t = table of the longest common subsequence of a and b', '  i = length of a', '  j = length of b', '  answer = empty list', '  while i > 0 and j > 0:', '    if a[i - 1] == b[j - 1]:', '      append a[i - 1] to answer', '      i = i - 1', '      j = j - 1', '    else if t[i - 1][j] >= t[i][j - 1]:', '      append a[i - 1] to answer', '      i = i - 1', '    else:', '      append b[j - 1] to answer', '      j = j - 1', '  append the rest of a, then the rest of b, from back to front', '  reverse answer', '  return answer'],
          added: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One text is used up. What about the rest of the other?',
          answer: 'Write all its letters.',
          choices: [
            { text: 'Every letter that is left', why: 'The answer must contain both texts completely.', right: true },
            { text: 'Leave it out', why: 'Then the beginning of one text would be missing.' },
            { text: 'Compare it with the table', why: 'There is nothing left to share.' }
          ],
          code: ['procedure shortestBoth(a, b):', '  t = table of the longest common subsequence of a and b', '  i = length of a', '  j = length of b', '  answer = empty list', '  while i > 0 and j > 0:', '    if a[i - 1] == b[j - 1]:', '      append a[i - 1] to answer', '      i = i - 1', '      j = j - 1', '    else if t[i - 1][j] >= t[i][j - 1]:', '      append a[i - 1] to answer', '      i = i - 1', '    else:', '      append b[j - 1] to answer', '      j = j - 1', '  append the rest of a, then the rest of b, from back to front', '  reverse answer', '  return answer'],
          added: [16]
        }
      ],
      generateSteps({ a, b }) {
        const n = a.length;
        const m = b.length;
        const t = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
        const steps = [];
        const answer = [];
        const way = [];
        let asks = 0;
        let [i, j] = [n, m];
        const push = (o, hot = [[i, j]]) => steps.push({ items: [], grid: letterGrid(a, b, t, hot, way), trays: [tray('answer', answer)], ...o });
        push({ say: `This is the table of the longest common subsequence. It has length ${t[n][m]}, so the answer will have ${n} + ${m} - ${t[n][m]} = ${n + m - t[n][m]} letters.`, pseudoLine: 1, cppLine: [8, 9, 10, 11, 12, 13, 14] });
        push({ say: 'Start in the last corner. The answer grows from back to front.', pseudoLine: [2, 3, 4], cppLine: [6, 7, 18] });
        while (i && j) {
          const [x, y] = [a[i - 1], b[j - 1]];
          const same = x === y;
          const up = t[i - 1][j] >= t[i][j - 1];
          if (asks < 4 && (same || t[i - 1][j] !== t[i][j - 1])) {
            asks++;
            push({ say: `Here the letters are ${x} and ${y}.`, pseudoLine: 5, cppLine: 19, ask: ask(`The letters are ${x} (from a) and ${y} (from b). The entry above is ${t[i - 1][j]}, the one to the left is ${t[i][j - 1]}. What do you write?`, [same ? `${x} once` : up ? x : y, same ? 'Equal letters are shared.' : up ? 'Go up, for the entry above is at least as large, and write the letter of a.' : 'Go left, for that entry is larger, and write the letter of b.', true], [same ? `${x} twice` : up ? y : x, same ? 'Sharing it saves a letter.' : 'The other neighbour entry is better.'], ['nothing', 'Each letter must appear in the answer.']) });
          }
          way.push([i, j]);
          if (same) {
            answer.unshift(x);
            i--;
            j--;
            push({ say: `Equal: write ${x} once and go back in both texts.`, pseudoLine: [6, 7, 8, 9], cppLine: [20, 21, 22, 23] });
          } else if (up) {
            answer.unshift(x);
            i--;
            push({ say: `Go up and write ${x}.`, pseudoLine: [10, 11, 12], cppLine: [24, 25, 26] });
          } else {
            answer.unshift(y);
            j--;
            push({ say: `Go left and write ${y}.`, pseudoLine: [13, 14, 15], cppLine: [27, 28, 29] });
          }
        }
        const rest = a.slice(0, i) + b.slice(0, j);
        answer.unshift(...rest);
        push({ say: rest ? `One text is used up. Put the rest "${rest}" in front.` : 'Both texts are used up.', pseudoLine: 16, cppLine: [32, 33, 34, 36, 37, 38] });
        push({ say: `The answer is "${answer.join('')}" with ${answer.length} letters.`, pseudoLine: [17, 18], cppLine: [40, 41], result: answer.join('') });
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting the rest of the longer text.',
    'Writing equal letters twice.',
    'Forgetting to reverse the answer.'
  ],
  quiz: [
    {
      q: '$a$ is hidden completely in $b$. What is the shortest text?',
      choices: [
        { text: '$b$ itself', why: 'It contains both already.', right: true },
        { text: '$a$', why: 'It does not contain $b$.' },
        { text: '$a$ and $b$ behind each other', why: 'That is much longer than needed.' }
      ]
    },
    {
      q: 'The texts have no letter in common. How long is the answer?',
      choices: [
        { text: '$n + m$', why: 'Nothing can be shared.', right: true },
        { text: 'The larger of $n$ and $m$', why: 'All letters of both texts are needed.' },
        { text: '$0$', why: 'The answer must contain both texts.' }
      ]
    },
    {
      q: 'Why can no shorter text exist?',
      choices: [
        { text: 'Shared letters form a common subsequence, and none is longer than $L$', why: 'So at most $L$ letters can be saved.', right: true },
        { text: 'The table has no larger entry', why: 'That is true, but the reason is what the entries mean.' },
        { text: 'Because the walk visits all cells', why: 'It visits only one path.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'Filling in the table. The walk back takes only $n + m$ steps.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'The whole table is needed for the walk back.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/shortest-common-supersequence',
    blog: null
  }
};
