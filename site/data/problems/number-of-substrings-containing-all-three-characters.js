const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'number-of-substrings-containing-all-three-characters',
  topic: 'sliding-window',
  title: 'Number of Substrings Containing All Three Characters',
  summary: 'A text is made only of the letters `a`, `b` and `c`. Count the pieces, letters side by side, that contain each of the three at least once.',
  defaultInput: { s: ['a', 'b', 'b', 'c', 'a', 'c', 'b'] },
  extraInputs: [{ s: ['a', 'b', 'c'] }, { s: ['a', 'a'] }, { s: ['c', 'a', 'a', 'b'] }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 4);
    return { s: Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * 3)]) };
  },
  expected({ s }) {
    let total = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (new Set(s.slice(i, j + 1)).size === 3) total++;
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<char>& s) {',
    '    int t = 0, n = s.size();',
    '    for (int i = 0; i < n; ++i) { bool h[3] = {}; for (int j = i; j < n; ++j) { h[s[j] - \'a\'] = true; if (h[0] && h[1] && h[2]) ++t; } }',
    '    return t;',
    '  };',
    '  auto run = [](const string& t) { return vector<char>(t.begin(), t.end()); };',
    '  if (countPieces(run("abcabc")) != 10 || countPieces(run("aaacb")) != 3 || countPieces(run("abc")) != 1 || countPieces(run("")) != 0 || countPieces(run("ab")) != 0) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<char> s(rand() % 30);',
    '    for (char& c : s) c = \'a\' + rand() % 3;',
    '    if (countPieces(s) != ref(s)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not count the pieces one by one. Stand at each letter and ask how many good pieces end here. One subtraction answers it.',
    uses: [
      { title: 'Complete sets', detail: 'Pictures come in three kinds, one a day. In how many stretches of days have you got a complete set?' },
      { title: 'All sensors heard from', detail: 'In a log of three sensors, count the periods in which each of them has reported at least once.' }
    ]
  },
  story: {
    title: 'A longer piece stays good',
    text: 'Once a piece has all three letters, adding more letters on its left never spoils it. So for each end there is one turning point: every start up to there is good, every later start is not. You only have to find that turning point, and it never moves back when the end moves on.'
  },
  guessFirst: {
    question: 'The text is `aaabc`. How many pieces contain all three letters?',
    choices: ['$1$', '$3$', '$5$'],
    correctIndex: 1,
    explanation: 'The piece must reach the final `c` and include the `b`, and it needs at least one `a`. It can start at any of the three `a`: `aaabc`, `aabc`, `abc`.'
  },
  onlyOneNote: 'Looking at every piece takes about $n^2$ steps. The turning point makes that unnecessary, and there is no useful step in between.',
  approaches: [
    {
      id: 'turning-point',
      name: 'Count the good starts',
      wasteful: null,
      idea: 'Move the right end along. As long as the window holds all three letters, drop its first letter. Afterwards `left` is the number of starts that gave a good piece ending here, so add it to the total.',
      hasCallStack: false,
      pseudo: [
        'count = empty map',
        'kinds = 0',
        'left = 0',
        'total = 0',
        'for right from 0 to length of s - 1:',
        '  c = s[right]',
        '  count[c] = count[c] + 1',
        '  if count[c] == 1:',
        '    kinds = kinds + 1',
        '  while kinds == 3:',
        '    old = s[left]',
        '    count[old] = count[old] - 1',
        '    if count[old] == 0:',
        '      kinds = kinds - 1',
        '    left = left + 1',
        '  total = total + left',
        'return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <string>',
        '#include <unordered_map>',
        'using namespace std;',
        '',
        'long long countPieces(const vector<char>& s) {',
        '    unordered_map<char, int> count;',
        '    int kinds = 0;',
        '    int left = 0;',
        '    long long total = 0;',
        '    for (int right = 0; right < (int)s.size(); right++) {',
        '        char c = s[right];',
        '        count[c]++;',
        '        if (count[c] == 1) {',
        '            kinds++;',
        '        }',
        '        while (kinds == 3) {',
        '            char old = s[left];',
        '            count[old]--;',
        '            if (count[old] == 0) {',
        '                kinds--;',
        '            }',
        '            left++;',
        '        }',
        '        total += left;',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The piece from position $2$ to position $6$ has all three letters. What about the pieces that start at $1$ or $0$ and end at $6$?',
          answer: 'They are good too. They contain the first piece.',
          choices: [
            { text: 'They have all three letters as well', why: 'More letters on the left take nothing away.', right: true },
            { text: 'They may have lost a letter', why: 'Every letter of the shorter piece is still inside.' },
            { text: 'You have to check them one by one', why: 'One check settles all of them.' }
          ],
          code: ['for each end, find the latest start that still gives all three letters'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each end: find how many starts are good, and add that number.',
          choices: [
            { text: 'Adding the number of good starts for each end', why: 'Every piece has exactly one end, so none is missed or counted twice.', right: true },
            { text: 'Adding one for each letter', why: 'One end can belong to many pieces.' },
            { text: 'Checking every pair of start and end', why: 'That is the slow way.' }
          ],
          code: ['for right from left to right:', '  take in s[right]', '  add the number of good starts'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The window has all three letters. What do you do with its first letter?',
          answer: 'Drop it and look again. That way you find the last start that is still good.',
          choices: [
            { text: 'Drop it', why: 'The start is counted by moving `left` past it.', right: true },
            { text: 'Keep it and go on', why: 'Then you would not know whether a later start is good too.' },
            { text: 'Stop', why: 'Later ends give more pieces.' }
          ],
          code: ['for right from left to right:', '  take in s[right]', '  while all three letters are inside: drop s[left]', '  add the number of good starts'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'After dropping, the window is no longer good. What does `left` tell you now?',
          answer: 'The starts $0$ to `left - 1` were good. That is `left` of them.',
          choices: [
            { text: 'How many starts give a good piece ending here', why: 'Each start that was dropped was a good one, and so are all before it.', right: true },
            { text: 'How long the window is', why: 'The length is `right - left + 1`.' },
            { text: 'The position of the last `a`', why: 'It can be any of the letters.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'total = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  while all three letters are inside: drop s[left]', '  total = total + left'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 10]
        },
        {
          label: '5. The decision (condition)',
          question: 'How do you know that all three letters are inside?',
          answer: 'Count each letter in the window, and count how many letters are there at least once.',
          choices: [
            { text: '`kinds` is $3$', why: 'It goes up when a count becomes $1$ and down when a count becomes $0$.', right: true },
            { text: 'The window has at least $3$ letters', why: '`aab` has three letters but only two kinds.' },
            { text: 'The last letter is a `c`', why: 'The letters may come in any order.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'total = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  while kinds == 3:', '    old = s[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', '  total = total + left', 'return total'],
          added: [9, 10, 11, 12, 13, 14, 16]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text has no `b` at all. What happens?',
          answer: '`kinds` never reaches $3$, `left` stays $0$, and each end adds $0$.',
          choices: [
            { text: 'The total stays $0$', why: 'Nothing is ever dropped, so nothing is ever added.', right: true },
            { text: 'The inner loop never ends', why: 'It does not even begin.' },
            { text: 'Each end adds one', why: '`left` is $0$, so nothing is added.' }
          ],
          code: ['count = empty map', 'kinds = 0', 'left = 0', 'total = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  if count[c] == 1:', '    kinds = kinds + 1', '  while kinds == 3:', '    old = s[left]', '    count[old] = count[old] - 1', '    if count[old] == 0:', '      kinds = kinds - 1', '    left = left + 1', '  total = total + left', 'return total'],
          added: [9, 15, 16]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const count = new Map();
        const kinds = () => [...count.values()].filter((v) => v > 0).length;
        let left = 0;
        let total = 0;
        let asks = 0;
        const push = (right, o) => steps.push({
          items: tiles(s), ...(right >= left && right < s.length ? { range: [left, right] } : {}), sorted: right < 0 ? [] : s.map((_, i) => i).filter((i) => i < left),
          trays: [tray('in the window', ['a', 'b', 'c'].map((x) => `${x}: ${count.get(x) || 0}`))], vars: { left, total }, ...o
        });
        push(-1, { say: 'Count the pieces that have a, b and c. Go through all possible ends.', pseudoLine: [0, 1, 2, 3], cppLine: [6, 7, 8, 9] });
        s.forEach((c, right) => {
          count.set(c, (count.get(c) || 0) + 1);
          push(right, { say: `Take in ${c} at position ${right}.${kinds() === 3 ? ' Now all three letters are inside.' : ''}`, active: [right], pseudoLine: [5, 6, 7, 8], cppLine: [11, 12, 13, 14] });
          while (kinds() === 3) {
            count.set(s[left], count.get(s[left]) - 1);
            left++;
            push(right, { say: `Start ${left - 1} is good. Drop its letter ${s[left - 1]}: ${kinds() === 3 ? 'still all three are inside' : 'now a letter is missing'}.`, active: [left - 1], pseudoLine: [9, 10, 11, 12, 13, 14], cppLine: [16, 17, 18, 19, 20, 22] });
          }
          if (asks < 3 && (left > 0 || right === s.length - 1)) {
            asks++;
            push(right, {
              say: `The end is position ${right}, and left is ${left}.`, pseudoLine: 15, cppLine: 24,
              ask: ask(`The window can no longer have all three letters, and left is ${left}. How many good pieces end at position ${right}?`,
                [`${left}`, left ? `They start at ${left === 1 ? '0' : `0 to ${left - 1}`}.` : 'Even the longest piece misses a letter.', true],
                [`${left + 1}`, `The piece that starts at ${left} already misses a letter.`],
                [`${right - left + 1}`, 'That is the length of the window. Those starts are the bad ones.'],
                [`${left + 2}`, 'Count only the starts before left.'])
            });
          }
          total += left;
          push(right, { say: `Add ${left}. The total is ${total}.`, pseudoLine: 15, cppLine: 24 });
        });
        push(s.length, { say: `There ${total === 1 ? 'is 1 good piece' : `are ${total} good pieces`}.`, pseudoLine: 16, cppLine: 26, result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Adding $1$ for each end that has a good piece. All earlier starts count too.',
    'Adding the length of the window. Those are the starts that do not work.',
    'Resetting `left` for each new end. It never has to go back.'
  ],
  quiz: [
    {
      q: 'The text is `abcc`. How many good pieces are there?',
      choices: [
        { text: '$2$', why: 'abc and abcc.', right: true },
        { text: '$1$', why: 'The second c makes a second piece.' },
        { text: '$4$', why: 'Pieces that start at b or c have no a.' }
      ]
    },
    {
      q: 'For the end at position $5$, the starts $0$, $1$ and $2$ are good. How many pieces does this end add?',
      choices: [
        { text: '$3$', why: 'One for each good start.', right: true },
        { text: '$1$', why: 'Only the shortest one would be counted.' },
        { text: '$6$', why: 'The starts 3, 4 and 5 are not good.' }
      ]
    },
    {
      q: 'Why can `left` never move back?',
      choices: [
        { text: 'A start that was good for one end is good for all later ends', why: 'The later piece contains the earlier one.', right: true },
        { text: 'Because the letters are sorted', why: 'They come in any order.' },
        { text: 'Because each letter appears only once', why: 'They may appear many times.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ letters enters once and is dropped at most once.',
    space: '$O(1)$',
    spaceExplain: 'Three counts.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-substrings-containing-all-three-characters',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/count-substrings-containing-all-three-characters-a-b-and-c'
  }
};
