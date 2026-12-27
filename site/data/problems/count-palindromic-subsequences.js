// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure countPalindromes(s):',
  '  count[i][i] = 1 for all i; count[i][j] = 0 if i > j',
  '  for each length from 2 to n:',
  '    for each piece from i to j with this length:',
  '      count[i][j] = count[i][j - 1] + count[i + 1][j]',
  '      if s[i] = s[j]:',
  '        count[i][j] = count[i][j] + 1',
  '      else:',
  '        count[i][j] = count[i][j] - count[i + 1][j - 1]',
  '  return count[0][n - 1], modulo 1000000007'
];
const BIG = 1000000007;

export default {
  slug: 'count-palindromic-subsequences',
  topic: 'dp',
  title: 'Count Palindromic Subsequences',
  summary: 'Take some letters of the text `s`, at least one, and keep their order. In how many ways do you get a palindrome, a word that reads the same backwards? Two ways count as different if they use different places, even if the words are equal. Give the number modulo $10^9 + 7$.',
  defaultInput: { s: 'abcb' },
  extraInputs: [{ s: 'aaa' }, { s: 'ab' }, { s: 'x' }, { s: 'aa' }],
  makeInput() {
    return { s: Array.from({ length: 3 + Math.floor(Math.random() * 3) }, () => 'abc'[Math.floor(Math.random() * 3)]).join('') };
  },
  expected({ s }) {
    let count = 0;
    for (let mask = 1; mask < 1 << s.length; mask++) {
      const list = [...s].filter((_, i) => (mask >> i) & 1);
      if (list.join('') === [...list].reverse().join('')) count++;
    }
    return count % BIG;
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 800; ++t) {',
    '    int n = 1 + rand() % 10;',
    '    string s;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 3);',
    '    long long all = 0;',
    '    for (int mask = 1; mask < (1 << n); ++mask) {',
    '      string b;',
    '      for (int i = 0; i < n; ++i) if ((mask >> i) & 1) b += s[i];',
    '      if (b == string(b.rbegin(), b.rend())) ++all;',
    '    }',
    '    if (countPalindromes(s) != all) return 1;',
    '  }',
    '  long long power = 1;',
    '  for (int i = 0; i < 300; ++i) power = power * 2 % 1000000007;',
    '  if (countPalindromes(string(300, \'a\')) != (power + 1000000006) % 1000000007) return 2;',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two groups overlap. If you add them, some things count twice. How do you get the right number?',
    uses: [
      { title: 'Counting with overlap', detail: '$12$ people speak French, $9$ speak Spanish, $4$ speak both. So $12 + 9 - 4$ speak at least one of the two.' },
      { title: 'From a yes to a number', detail: 'The table for the longest palindrome becomes a table of counts, with nearly the same shape.' }
    ]
  },
  story: {
    title: 'Without the first, without the last',
    text: 'You want to count all palindromes in a piece of text. Ask a friend for all that do without the last letter, and another one for all that do without the first letter. Add both numbers. But the palindromes that do without both letters were counted by both friends! So you take them off once. And the ones that use both end letters are still missing. They exist only if the two letters are equal. Then you can put the two around each palindrome of the middle, and around nothing at all.'
  },
  guessFirst: {
    question: 'In how many ways can you take a palindrome out of `aa`?',
    choices: ['$3$', '$2$', '$1$'],
    correctIndex: 0,
    explanation: 'The first `a`, the second `a`, and both together. Places count, not words.'
  },
  onlyOneNote: 'You can also write it as a recursion that remembers its results. The rule for a piece from $i$ to $j$ is the same.',
  approaches: [
    {
      id: 'pieces-by-length',
      name: 'From short pieces to long ones',
      wasteful: null,
      idea: 'Count the palindromes in each piece of the text. A piece gets its number from three shorter pieces.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int countPalindromes(string s) {',
        '    const long long mod = 1000000007;',
        '    int n = s.size();',
        '    vector<vector<long long>> count(n + 1, vector<long long>(n + 1, 0));',
        '    for (int i = 0; i < n; i++) count[i][i] = 1;',
        '    for (int len = 2; len <= n; len++) {',
        '        for (int i = 0; i <= n - len; i++) {',
        '            int j = i + len - 1;',
        '            long long both = count[i][j - 1] + count[i + 1][j];',
        '            if (s[i] == s[j]) {',
        '                count[i][j] = (both + 1) % mod;',
        '            } else {',
        '                count[i][j] = (both - count[i + 1][j - 1] + mod) % mod;',
        '            }',
        '        }',
        '    }',
        '    return count[0][n - 1];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which two groups cover all palindromes that do not use both end letters?',
          answer: 'Those without the last letter, and those without the first one.',
          choices: [
            { text: 'Without the last letter, and without the first letter', why: 'A palindrome that misses both is in both groups.', right: true },
            { text: 'Short ones and long ones', why: 'That does not lead to smaller pieces.' },
            { text: 'Even and odd ones', why: 'You would still have to count each group.' }
          ],
          code: ['for each piece of the text: count its palindromes from those of shorter pieces'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order are the pieces worked through?',
          answer: 'By their length, the short ones first.',
          choices: [
            { text: 'From short to long', why: 'Each piece needs only shorter ones.', right: true },
            { text: 'From long to short', why: 'Then the numbers you need are missing.' },
            { text: 'The order does not matter', why: 'What you need must be ready.' }
          ],
          code: ['for each length from 2 to n:', '  for each piece from i to j with this length:', '    find count[i][j]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You add `count[i][j - 1]` and `count[i + 1][j]`. What is counted twice?',
          answer: 'The palindromes in the middle part, from $i + 1$ to $j - 1$.',
          choices: [
            { text: 'Those that use neither end letter', why: 'They are in both groups. There are `count[i + 1][j - 1]` of them.', right: true },
            { text: 'Those that use both end letters', why: 'They are in neither of the two groups.' },
            { text: 'Nothing', why: 'Look at a letter in the middle: it is in both pieces.' }
          ],
          code: ['for each length from 2 to n:', '  for each piece from i to j with this length:', '    count[i][j] = count[i][j - 1] + count[i + 1][j] - count[i + 1][j - 1]'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you remember?',
          answer: 'One number for each piece of the text.',
          choices: [
            { text: 'A table with `count[i][j]`', why: 'Each number is needed by up to three longer pieces.', right: true },
            { text: 'One number per length', why: 'Pieces of the same length can hold different letters.' },
            { text: 'The palindromes themselves', why: 'There can be a huge number of them.' }
          ],
          code: [plan[0], '  count: one number for each piece', plan[2], plan[3], '      count[i][j] = count[i][j - 1] + count[i + 1][j] - count[i + 1][j - 1]', plan[9]],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The end letters are equal. How many palindromes use both?',
          answer: 'One for each palindrome of the middle, and one with just the two letters.',
          choices: [
            { text: '`count[i + 1][j - 1] + 1`', why: 'So the middle is taken off once and added once. What is left is $+ 1$.', right: true },
            { text: '$1$', why: 'You can also put the letters around each palindrome of the middle.' },
            { text: '`count[i + 1][j - 1]`', why: 'The two letters alone are missing.' }
          ],
          code: [plan[0], '  count: one number for each piece', ...plan.slice(2)],
          added: [4, 5, 6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the number for two different neighbours, such as `ab`?',
          answer: '$1 + 1 - 0 = 2$. The middle is empty and counts $0$.',
          choices: [
            { text: '$2$', why: 'Each letter alone is a palindrome.', right: true },
            { text: '$3$', why: '`ab` itself is none.' },
            { text: '$1$', why: 'Both letters count.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        const count = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i > j ? 0 : null)));
        const items = [...s].map((val, id) => ({ id, val }));
        const push = (on, o) => steps.push({ items, grid: { rows: [[{ id: 'h', val: '' }, ...[...s].map((c, j) => ({ id: `h${j}`, val: `${c}${j}` }))], ...[...s].map((c, i) => [{ id: `r${i}`, val: `${c}${i}` }, ...[...s].map((_, j) => ({ id: `${i}-${j}`, val: i > j ? '' : count[i][j] ?? '·' }))])], active: on.map(([i, j]) => [i + 1, j + 1]), done: [] }, ...o });
        for (let i = 0; i < n; i++) count[i][i] = 1;
        const first = { say: 'Each single letter is one palindrome. The field in row i and column j stands for the piece from i to j.', pseudoLine: 1, cppLine: [7, 8] };
        if (n === 1) first.ask = ask('The text has one letter. How many palindromes are there?', [1, 'The letter itself.', true], [0, 'A single letter reads the same backwards.'], [2, 'You must take at least one letter, and there is only one.']);
        push(items.map((x) => [x.id, x.id]), first);
        let asks = 0;
        for (let len = 2; len <= n; len++) {
          for (let i = 0; i + len <= n; i++) {
            const j = i + len - 1;
            const [left, right] = [count[i][j - 1], count[i + 1][j]];
            const middle = len === 2 ? 0 : count[i + 1][j - 1];
            const same = s[i] === s[j];
            const val = same ? left + right + 1 : left + right - middle;
            const piece = s.slice(i, j + 1);
            push([[i, j], [i, j - 1], [i + 1, j]], { range: [i, j], active: [i, j], say: `Piece "${piece}". Without the last letter: ${left}. Without the first letter: ${right}. Together ${left + right}.`, pseudoLine: [2, 3, 4], cppLine: [9, 10, 11, 12] });
            const o = { range: [i, j], active: [i, j], say: same ? `The end letters are both ${s[i]}.` : `The end letters ${s[i]} and ${s[j]} differ. The middle has ${middle}.`, pseudoLine: same ? 5 : [5, 7], cppLine: same ? 13 : [13, 15] };
            if (asks < 3 && (len === n || (same && asks < 1) || (!same && len > 2 && asks < 2))) {
              asks++;
              o.ask = ask(`How many palindromes are in "${piece}"?`, [val, same ? `${left} + ${right} + 1. The middle was counted twice, and it is needed twice.` : `${left} + ${right} - ${middle}. The middle was counted twice.`, true], ...(same ? [[left + right - middle, 'That would be right if the end letters differed.']] : [[left + right, 'The middle is counted twice then.'], [left + right + 1, 'That would be right if the end letters were equal.']]), [val + 1, 'Add once more.'], [val - 1, 'Add once more.'], [val + 2, 'Add once more.']);
            }
            push([[i, j], ...(len > 2 && !same ? [[i + 1, j - 1]] : [])], o);
            count[i][j] = val;
            push([[i, j]], { range: [i, j], say: same ? `${left} + ${right} + 1 = ${val}.` : `${left} + ${right} - ${middle} = ${val}.`, pseudoLine: same ? 6 : 8, cppLine: same ? 14 : 16 });
          }
        }
        const result = count[0][n - 1] % BIG;
        push([[0, n - 1]], { range: [0, n - 1], say: `The field for the whole text says ${result}.`, pseudoLine: 9, cppLine: 20, result });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the middle twice when the end letters differ.',
    'Counting different words instead of different places. In `aa` the letter `a` counts twice.',
    'Getting a negative number after `%`. Add the modulus before you take the rest.'
  ],
  quiz: [
    {
      q: 'How many are there in `aaa`?',
      choices: [
        { text: '$7$', why: 'Each choice of at least one letter works: $2^3 - 1$.', right: true },
        { text: '$3$', why: 'These are only the different words.' },
        { text: '$6$', why: 'These are the pieces without gaps. You may leave out the middle as well.' }
      ]
    },
    {
      q: 'Why is `+ mod` in the line with the minus sign?',
      choices: [
        { text: 'The numbers are rests, so the difference can be negative', why: 'Adding the modulus once makes it positive and does not change the rest.', right: true },
        { text: 'The count itself can be negative', why: 'Only the rests can lead to a negative number.' },
        { text: 'It makes the program faster', why: 'It costs a tiny bit of time.' }
      ]
    },
    {
      q: 'A text of $n$ different letters. What is the answer?',
      choices: [
        { text: '$n$', why: 'Only the single letters are palindromes.', right: true },
        { text: '$2^n - 1$', why: 'That is right if all letters are equal.' },
        { text: '$0$', why: 'A single letter counts.' }
      ]
    }
  ],
  cost: {
    time: '$O(n^2)$',
    timeExplain: 'One small sum for each piece of the text.',
    space: '$O(n^2)$',
    spaceExplain: 'The table with one number for each piece.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-palindromic-subsequences',
    blog: null
  }
};
