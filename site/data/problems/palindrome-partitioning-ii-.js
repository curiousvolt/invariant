// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure fewestCuts(s):',
  '  pal[j][i] = is the piece from j to i a palindrome?   // short pieces first',
  '  parts[0] = 0',
  '  for i from 1 to n:',
  '    parts[i] = infinity',
  '    for each start j from 0 to i - 1:',
  '      if pal[j][i - 1]:',
  '        parts[i] = min(parts[i], parts[j] + 1)',
  '  return parts[n] - 1'
];
const mirror = (word) => word === [...word].reverse().join('');

export default {
  slug: 'palindrome-partitioning-ii-',
  topic: 'dp',
  title: 'Palindrome partitioning II',
  summary: 'Cut the text `s` into pieces so that each piece is a palindrome, a word that reads the same backwards. How few cuts are enough?',
  defaultInput: { s: 'babbc' },
  extraInputs: [{ s: 'aba' }, { s: 'abc' }, { s: 'x' }, { s: 'aabb' }],
  makeInput() {
    return { s: Array.from({ length: 4 + Math.floor(Math.random() * 3) }, () => 'abc'[Math.floor(Math.random() * (2 + Math.floor(Math.random() * 2)))]).join('') };
  },
  expected({ s }) {
    // Try every set of cuts.
    let best = Infinity;
    for (let mask = 0; mask < 1 << (s.length - 1); mask++) {
      const list = [''];
      [...s].forEach((c, i) => {
        list[list.length - 1] += c;
        if (i < s.length - 1 && (mask >> i) & 1) list.push('');
      });
      if (list.every(mirror)) best = Math.min(best, list.length - 1);
    }
    return best;
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'bool mirror(const string& w) { return w == string(w.rbegin(), w.rend()); }',
    'int slow(const string& s) {',
    '  if (s.empty()) return -1;',
    '  int best = 1000;',
    '  for (size_t k = 1; k <= s.size(); ++k) if (mirror(s.substr(0, k))) best = min(best, 1 + slow(s.substr(k)));',
    '  return best;',
    '}',
    'int main() {',
    '  for (int t = 0; t < 1000; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 10;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 3);',
    '    if (fewestCuts(s) != slow(s)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Listing all ways to cut takes far too long. If you want only the smallest number of cuts, there is a short way.',
    uses: [
      { title: 'As few parts as possible', detail: 'How few parcels, trips or messages are enough? Often the last part decides, and the rest is a smaller task.' },
      { title: 'A table that helps another one', detail: 'First note which pieces are allowed, and then find the best way to put them together.' }
    ]
  },
  story: {
    title: 'Which piece is the last one?',
    text: 'You cut a strip of letters. You do not think about where to begin, but about the end: which piece could be the last one? It must be a palindrome. Before it lies a shorter strip, and for that one you know the smallest number of pieces already, for you wrote it down. So you try each possible last piece, read the number in front of it, and add one. The smallest result wins. At the end you turn pieces into cuts: three pieces need two cuts.'
  },
  guessFirst: {
    question: 'How many cuts does a text of $n$ letters need at most?',
    choices: ['$n - 1$', '$n$', '$n / 2$'],
    correctIndex: 0,
    explanation: 'Single letters are palindromes. So cutting everywhere always works, and that takes $n - 1$ cuts.'
  },
  onlyOneNote: 'You can also go through all middles and stretch a palindrome from each of them, updating the numbers on the way. Then no table of palindromes is needed.',
  approaches: [
    {
      id: 'last-piece',
      name: 'Try each last piece',
      wasteful: null,
      idea: 'For each beginning of the text, keep the smallest number of palindromes it can be cut into. The last piece tells which shorter beginning to look at.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int fewestCuts(string s) {',
        '    int n = s.size();',
        '    vector<vector<int>> pal(n, vector<int>(n, 0));',
        '    for (int i = 0; i < n; i++) {',
        '        for (int j = 0; j <= i; j++) {',
        '            pal[j][i] = s[j] == s[i] && (i - j < 2 || pal[j + 1][i - 1]);',
        '        }',
        '    }',
        '    vector<int> parts(n + 1, n);',
        '    parts[0] = 0;',
        '    for (int i = 1; i <= n; i++) {',
        '        for (int j = 0; j < i; j++) {',
        '            if (pal[j][i - 1]) parts[i] = min(parts[i], parts[j] + 1);',
        '        }',
        '    }',
        '    return parts[n] - 1;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you decide for a beginning of the text?',
          answer: 'Which palindrome is its last piece.',
          choices: [
            { text: 'Its last piece', why: 'What is left before it is a shorter beginning.', right: true },
            { text: 'Its longest palindrome', why: 'The longest one may tear the rest apart badly.' },
            { text: 'Whether it is a palindrome itself', why: 'That is only one of the cases.' }
          ],
          code: ['for each beginning: try each palindrome as the last piece, and take the best'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two loops do you need?',
          answer: 'One over the lengths $i$, and in it one over the starts $j$ of the last piece.',
          choices: [
            { text: 'Lengths outside, starts inside', why: 'So all shorter beginnings are done already.', right: true },
            { text: 'Only over the lengths', why: 'There are many possible last pieces.' },
            { text: 'Over all sets of cuts', why: 'Their number doubles with each letter.' }
          ],
          code: ['for i from 1 to n:', '  for each start j from 0 to i - 1:', '    could the piece from j to the end be the last one?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The piece from $j$ to $i - 1$ is a palindrome. How many pieces does this way give?',
          answer: '`parts[j] + 1`.',
          choices: [
            { text: 'The best number for the first $j$ letters, plus $1$', why: 'The last piece is one more.', right: true },
            { text: '`parts[i - 1] + 1`', why: 'That fits only if the last piece has one letter.' },
            { text: '$i - j$', why: 'That is the length of the last piece.' }
          ],
          code: ['for i from 1 to n:', '  for each start j from 0 to i - 1:', '    if the piece from j to i - 1 is a palindrome:', '      parts[i] = min(parts[i], parts[j] + 1)'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store besides `parts`?',
          answer: 'For each piece, whether it is a palindrome.',
          choices: [
            { text: 'A table `pal` with yes or no', why: 'So the question in the inner loop costs one look.', right: true },
            { text: 'All palindromes as words', why: 'Start and end are enough.' },
            { text: 'The cuts of each beginning', why: 'Only their number is asked for.' }
          ],
          code: [plan[0], plan[1], '  parts: one number for each beginning', plan[3], plan[5], plan[6], plan[7], '  return the number of cuts'],
          added: [0, 1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is the piece from $j$ to $i$ a palindrome?',
          answer: 'If its end letters are equal and the part between them is a palindrome.',
          choices: [
            { text: 'Equal ends, and the middle is one, too', why: 'With at most one letter in the middle, the ends alone decide.', right: true },
            { text: 'Equal ends', why: '`abca` has equal ends and is none.' },
            { text: 'Even length', why: 'The length says nothing.' }
          ],
          code: [plan[0], plan[1], '  parts: one number for each beginning', ...plan.slice(3)],
          added: [1, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is $1$ taken off at the end?',
          answer: 'Pieces are counted, and there is one cut less than pieces.',
          choices: [
            { text: 'There is one cut less than pieces', why: 'A whole palindrome is one piece and needs no cut.', right: true },
            { text: 'The empty beginning was counted', why: 'It counts $0$ pieces.' },
            { text: 'The last letter does not count', why: 'All letters are used.' }
          ],
          code: plan,
          added: [2, 8]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        const parts = Array(n + 1).fill('·');
        parts[0] = 0;
        const items = [...s].map((val, id) => ({ id, val }));
        const push = (o) => steps.push({ items, trays: [tray('parts', parts, o.on ?? [])], ...o, on: undefined });
        const long = new Set();
        for (let j = 0; j < n; j++) for (let i = j + 1; i < n; i++) if (mirror(s.slice(j, i + 1))) long.add(s.slice(j, i + 1));
        push({ say: long.size ? `First note which pieces are palindromes. Besides single letters: ${[...long].map((w) => `"${w}"`).join(', ')}.` : 'First note which pieces are palindromes. Here only the single letters are.', pseudoLine: 1, cppLine: [7, 8, 9, 10] });
        push({ on: [0], say: 'parts[0] is 0: an empty beginning needs no pieces.', pseudoLine: 2, cppLine: [13, 14] });
        let asks = 0;
        for (let i = 1; i <= n; i++) {
          const starts = [];
          for (let j = 0; j < i; j++) if (mirror(s.slice(j, i))) starts.push(j);
          const val = Math.min(...starts.map((j) => parts[j] + 1));
          const o = { range: [0, i - 1], on: [i, ...starts], say: `The first ${i} ${i === 1 ? 'letter' : 'letters'}, "${s.slice(0, i)}". Last piece ${starts.map((j) => `"${s.slice(j, i)}" (before it ${parts[j]})`).join(' or ')}.`, pseudoLine: [3, 4, 5, 6], cppLine: [15, 16, 17] };
          if (asks < 3 && ((starts.length > 1 && asks < 2) || i === n)) {
            asks++;
            const other = Math.max(...starts.map((j) => parts[j] + 1));
            o.ask = ask(`What is parts[${i}]?`, [val, starts.length > 1 ? 'The smallest number before a last piece, plus one.' : 'The number before the last piece, plus one.', true], [other, 'Another last piece is better.'], [val - 1, 'Do not forget the last piece itself.'], [val + 1, 'The last piece adds only one.'], [val + 2, 'The last piece adds only one.']);
          }
          push(o);
          parts[i] = val;
          const j = starts.find((x) => parts[x] + 1 === val);
          push({ range: [j, i - 1], on: [j, i], say: `The best last piece is "${s.slice(j, i)}": ${parts[j]} + 1 = ${val}.`, pseudoLine: 7, cppLine: 17 });
        }
        push({ on: [n], say: `${parts[n]} ${parts[n] === 1 ? 'piece needs' : 'pieces need'} ${parts[n] - 1} ${parts[n] === 2 ? 'cut' : 'cuts'}.`, pseudoLine: 8, cppLine: 20, result: parts[n] - 1 });
        return steps;
      }
    }
  ],
  slips: [
    'Cutting off the longest palindrome first. In `babbc` that is `bab`, and then `b` and `c` are left: as good as others here, but not always.',
    'Checking each piece letter by letter in the inner loop. That adds one more loop.',
    'Giving back the number of pieces instead of the number of cuts.'
  ],
  quiz: [
    {
      q: 'The text is a palindrome itself. What is the answer?',
      choices: [
        { text: '$0$', why: 'One piece, so no cut.', right: true },
        { text: '$1$', why: 'That is the number of pieces.' },
        { text: '$n - 1$', why: 'You need not cut into single letters.' }
      ]
    },
    {
      q: 'Why must `pal[j + 1][i - 1]` be known before `pal[j][i]`?',
      choices: [
        { text: 'The middle decides, too', why: 'The loop goes through ends $i$ in rising order, and the middle ends at $i - 1$.', right: true },
        { text: 'Because of the order of the letters', why: 'It is about which field is needed.' },
        { text: 'It need not be known', why: 'Then you could not tell `abca` from `abba`.' }
      ]
    },
    {
      q: 'How many tests of last pieces does a text with $n = 10$ letters need?',
      choices: [
        { text: '$55$', why: 'For length $i$ there are $i$ starts, and $1 + 2 + \\dots + 10 = 55$.', right: true },
        { text: '$10$', why: 'That would be one start for each length.' },
        { text: '$1024$', why: 'So many you would need for all sets of cuts.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'Each pair of start and end is looked at twice: once for the table, once for the pieces.',
    space: '$O(n^2)$',
    spaceExplain: 'The table of palindromes.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/palindrome-partitioning-ii-',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/palindrome-partitioning-ii-minimum-cuts'
  }
};
