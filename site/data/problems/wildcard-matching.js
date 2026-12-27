// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure matches(p, s):',
  '  ok[0][0] = true, everything else false',
  '  for i from 1 to length of p:',
  '    ok[i][0] = (p[i - 1] is * and ok[i - 1][0])',
  '    for j from 1 to length of s:',
  '      if p[i - 1] is ? or p[i - 1] = s[j - 1]:',
  '        ok[i][j] = ok[i - 1][j - 1]                 // both lose a letter',
  '      else if p[i - 1] is *:',
  '        ok[i][j] = ok[i - 1][j] or ok[i][j - 1]     // * stands for nothing, or takes one more letter',
  '  return ok[length of p][length of s]'
];

export default {
  slug: 'wildcard-matching',
  topic: 'dp',
  title: 'Wildcard matching',
  summary: 'A pattern `p` contains letters, `?` and `*`. A `?` stands for exactly one letter, a `*` for any number of letters, also for none. Does the pattern fit the whole text `s`? Answer $1$ for yes and $0$ for no.',
  defaultInput: { p: 'a*c?', s: 'abbcd' },
  extraInputs: [{ p: '*', s: '' }, { p: 'a', s: '' }, { p: 'a?', s: 'a' }, { p: '**b', s: 'ab' }, { p: 'ab', s: 'ab' }],
  makeInput() {
    const pick = (letters) => letters[Math.floor(Math.random() * letters.length)];
    const s = Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => pick('ab')).join('');
    const p = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => pick('ab?**')).join('');
    return { p, s };
  },
  expected({ p, s }) {
    const go = (i, j) => {
      if (i === p.length) return j === s.length;
      if (p[i] === '*') return go(i + 1, j) || (j < s.length && go(i, j + 1));
      return j < s.length && (p[i] === '?' || p[i] === s[j]) && go(i + 1, j + 1);
    };
    return go(0, 0) ? 1 : 0;
  },
  cppTest: [
    '#include <cstdlib>',
    'bool slow(const string& p, const string& s, size_t i, size_t j) {',
    '  if (i == p.size()) return j == s.size();',
    '  if (p[i] == \'*\') return slow(p, s, i + 1, j) || (j < s.size() && slow(p, s, i, j + 1));',
    '  return j < s.size() && (p[i] == \'?\' || p[i] == s[j]) && slow(p, s, i + 1, j + 1);',
    '}',
    'int main() {',
    '  string letters = "ab?*";',
    '  for (int t = 0; t < 3000; ++t) {',
    '    string p, s;',
    '    int n = rand() % 7, m = rand() % 8;',
    '    for (int i = 0; i < n; ++i) p += letters[rand() % 4];',
    '    for (int i = 0; i < m; ++i) s += letters[rand() % 2];',
    '    if (matches(p, s) != (slow(p, s, 0, 0) ? 1 : 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '`*.txt` finds all text files. How does the computer know how many letters the star should take?',
    uses: [
      { title: 'Finding files', detail: 'Names such as `photo-??.jpg` or `*.txt` are patterns of this kind.' },
      { title: 'Rules with gaps', detail: 'Lists of allowed web addresses often use a star for "anything here".' }
    ]
  },
  story: {
    title: 'The rubber card',
    text: 'You lay cards over a word, from left to right. A letter card covers only its own letter. The card with the question mark covers any one letter. The card with the star is made of rubber: you can fold it up to nothing or stretch it over many letters. How far must you stretch it? You need not know in advance. For each letter you ask only: "Do I fold the card up and go on without it, or do I stretch it over this one letter more?" If one of the two works, it works.'
  },
  guessFirst: {
    question: 'Does the pattern `a*b` fit the text `ab`?',
    choices: ['Yes, the star stands for nothing', 'No, the star needs a letter', 'No, the star is not in the text'],
    correctIndex: 0,
    explanation: 'A star may stand for any number of letters, and none is a number, too.'
  },
  onlyOneNote: 'You can also walk with two pointers and remember the last star, so that you can go back to it. The table is easier to check.',
  approaches: [
    {
      id: 'table-of-beginnings',
      name: 'A table of beginnings',
      wasteful: null,
      idea: 'For each beginning of the pattern and each beginning of the text, note whether they fit. The last sign of the pattern tells where to look.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int matches(string p, string s) {',
        '    int n = p.size(), m = s.size();',
        '    vector<vector<int>> ok(n + 1, vector<int>(m + 1, 0));',
        '    ok[0][0] = 1;',
        '    for (int i = 1; i <= n; i++) {',
        '        ok[i][0] = p[i - 1] == \'*\' && ok[i - 1][0];',
        '        for (int j = 1; j <= m; j++) {',
        '            if (p[i - 1] == \'?\' || p[i - 1] == s[j - 1]) {',
        '                ok[i][j] = ok[i - 1][j - 1];',
        '            } else if (p[i - 1] == \'*\') {',
        '                ok[i][j] = ok[i - 1][j] || ok[i][j - 1];',
        '            }',
        '        }',
        '    }',
        '    return ok[n][m];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What smaller question helps you?',
          answer: 'Does a beginning of the pattern fit a beginning of the text?',
          choices: [
            { text: 'Do the first $i$ signs fit the first $j$ letters?', why: 'From small beginnings you get to the whole.', right: true },
            { text: 'How many letters are equal?', why: 'The number does not tell whether the pattern fits.' },
            { text: 'Does the text contain the pattern?', why: 'The pattern must cover the whole text.' }
          ],
          code: ['for each beginning of p and each beginning of s: do they fit?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Fill the table row by row, one row for each sign of the pattern.',
          choices: [
            { text: 'One row per sign, one column per letter', why: 'Each field needs only fields above or to the left.', right: true },
            { text: 'One round per star', why: 'The other signs must be checked as well.' },
            { text: 'One round per length of the star', why: 'With several stars this gets far too much.' }
          ],
          code: ['for each i from 1 to length of p:', '  for each j from 1 to length of s:', '    ok[i][j] = do the first i signs fit the first j letters?', 'return the last field'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The last sign is a letter, and it equals the last letter of the text. What do you look at?',
          answer: 'Whether both fit without their last sign.',
          choices: [
            { text: '`ok[i - 1][j - 1]`', why: 'The two cover each other, so take both away.', right: true },
            { text: '`ok[i - 1][j]`', why: 'The letter of the text must also go.' },
            { text: 'The field is true at once', why: 'What comes before must fit, too.' }
          ],
          code: ['for each i from 1 to length of p:', '  for each j from 1 to length of s:', '    if sign i covers letter j:', '      ok[i][j] = ok[i - 1][j - 1]', 'return the last field'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How large is the table?',
          answer: 'One more row and column than there are signs and letters, for the empty beginnings.',
          choices: [
            { text: '$(n + 1) \\cdot (m + 1)$', why: 'Row $0$ and column $0$ stand for "nothing yet".', right: true },
            { text: '$n \\cdot m$', why: 'Then the empty beginnings are missing.' },
            { text: '$n + m$', why: 'You need each pair.' }
          ],
          code: [plan[0], '  table ok, ok[0][0] = true', plan[2], plan[4], plan[5], plan[6], plan[9]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The last sign is a star. Which two cases are there?',
          answer: 'It stands for nothing, or it covers the last letter and stays.',
          choices: [
            { text: '`ok[i - 1][j]` or `ok[i][j - 1]`', why: 'Take away the star, or take away one letter and keep the star.', right: true },
            { text: '`ok[i - 1][j - 1]` only', why: 'Then the star would stand for exactly one letter.' },
            { text: 'Always true', why: 'What comes before the star must still fit.' }
          ],
          code: [plan[0], '  table ok, ok[0][0] = true', plan[2], ...plan.slice(4)],
          added: [6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which patterns fit the empty text?',
          answer: 'Only those that consist of nothing but stars.',
          choices: [
            { text: 'Those with only stars', why: 'All other signs need a letter.', right: true },
            { text: 'None', why: 'A star may stand for nothing.' },
            { text: 'Those that start with a star', why: 'After it there may be a letter that needs something.' }
          ],
          code: plan,
          added: [1, 3]
        }
      ],
      generateSteps({ p, s }) {
        const steps = [];
        const [n, m] = [p.length, s.length];
        const ok = Array.from({ length: n + 1 }, () => Array(m + 1).fill(null));
        const word = (v) => (v ? 'yes' : 'no');
        const push = (on, done, o) => steps.push({ items: [], grid: { rows: [[{ id: 'h', val: '' }, { id: 'h0', val: '–' }, ...[...s].map((c, j) => ({ id: `h${j + 1}`, val: c }))], ...ok.map((line, i) => [{ id: `p${i}`, val: i ? p[i - 1] : '–' }, ...line.map((v, j) => ({ id: `${i}-${j}`, val: v === null ? '·' : v ? 1 : 0 }))])], active: on.map(([i, j]) => [i + 1, j + 1]), done: [] }, vars: { p, s: s || '(empty)' }, ...o });
        let asks = 0;
        const yesNo = (right, why) => ask('What comes into this field?', [right ? '1, it fits' : '0, it does not fit', why, true], [right ? '0, it does not fit' : '1, it fits', why], ['It cannot be known yet', 'All fields it needs are filled in.']);
        ok[0][0] = true;
        for (let j = 1; j <= m; j++) ok[0][j] = false;
        push([[0, 0]], [], { say: 'Row 0 is the empty pattern. It fits only the empty text.', pseudoLine: 1, cppLine: [6, 7] });
        const fields = [];
        for (let i = 1; i <= n; i++) {
          const first = p[i - 1] === '*' && ok[i - 1][0];
          const o = { say: `Sign ${i} is ${p[i - 1]}. Does the pattern up to here fit the empty text?`, pseudoLine: [2, 3], cppLine: [8, 9] };
          if (m === 0 && asks < 3) { asks++; o.ask = yesNo(first, p[i - 1] === '*' ? 'A star may stand for nothing. So look one row up.' : 'This sign needs a letter.'); }
          push([[i, 0], ...(p[i - 1] === '*' ? [[i - 1, 0]] : [])], [], o);
          ok[i][0] = first;
          push([[i, 0]], [], { say: first ? 'It does: only stars so far, and each stands for nothing.' : 'It does not.', pseudoLine: 3, cppLine: 9 });
          for (let j = 1; j <= m; j++) {
            const [a, b] = [p[i - 1], s[j - 1]];
            fields.push(1);
            const total = n * m;
            const wantAsk = asks < 3 && (total <= 3 || fields.length === total || (a === '*' && asks < 1) || (a === b && asks < 2 && fields.length > total / 2));
            let val;
            let why;
            if (a === '?' || a === b) {
              val = ok[i - 1][j - 1];
              why = `Without the last sign and the last letter it is ${word(val)}.`;
              const o1 = { say: a === '?' ? `? covers ${b}. Look at the field diagonally above.` : `${a} equals ${b}. Look at the field diagonally above.`, pseudoLine: 5, cppLine: 11 };
              if (wantAsk) { asks++; o1.ask = yesNo(val, why); }
              push([[i, j], [i - 1, j - 1]], [], o1);
              ok[i][j] = val;
              push([[i, j]], [], { say: why, pseudoLine: 6, cppLine: 12 });
            } else if (a === '*') {
              val = ok[i - 1][j] || ok[i][j - 1];
              why = `Star for nothing: ${word(ok[i - 1][j])}. Star covers ${b}: ${word(ok[i][j - 1])}.`;
              const o1 = { say: `The star stands for nothing (field above), or it covers ${b} (field to the left).`, pseudoLine: 7, cppLine: 13 };
              if (wantAsk) { asks++; o1.ask = yesNo(val, why); }
              push([[i, j], [i - 1, j], [i, j - 1]], [], o1);
              ok[i][j] = val;
              push([[i, j]], [], { say: why, pseudoLine: 8, cppLine: 14 });
            } else {
              const o1 = { say: `${a} meets ${b}. The letters differ.`, pseudoLine: [5, 7], cppLine: [11, 13] };
              if (wantAsk) { asks++; o1.ask = yesNo(false, 'Two different letters never fit.'); }
              push([[i, j]], [], o1);
              ok[i][j] = false;
              push([[i, j]], [], { say: 'So the field stays 0.', pseudoLine: 1, cppLine: 6 });
            }
          }
        }
        const result = ok[n][m] ? 1 : 0;
        push([[n, m]], [], { say: result ? 'The last field is 1. The pattern fits the whole text.' : 'The last field is 0. The pattern does not fit.', pseudoLine: 9, cppLine: 18, result });
        return steps;
      }
    }
  ],
  slips: [
    'Letting a star stand for at least one letter.',
    'Letting the star take as many letters as it can. Then nothing may be left for the rest.',
    'Forgetting column $0$: a pattern of stars fits the empty text.'
  ],
  quiz: [
    {
      q: 'Why does the star look at `ok[i][j - 1]` and not at `ok[i - 1][j - 1]`?',
      choices: [
        { text: 'So that it can cover more letters', why: 'The star stays in the pattern, and only the letter goes.', right: true },
        { text: 'Because the field is nearer', why: 'The meaning counts, not the place.' },
        { text: 'Both are always the same', why: 'With `ok[i - 1][j - 1]` alone, one star would cover one letter.' }
      ]
    },
    {
      q: 'What does `**` mean?',
      choices: [
        { text: 'The same as `*`', why: 'Any number and again any number is any number.', right: true },
        { text: 'At least two letters', why: 'Each star may stand for nothing.' },
        { text: 'An even number of letters', why: 'Each star may take as many as it likes.' }
      ]
    },
    {
      q: 'Which pattern fits all words with at least two letters?',
      choices: [
        { text: '`??*`', why: 'Two letters are needed, and the star takes the rest.', right: true },
        { text: '`**`', why: 'This fits the empty word, too.' },
        { text: '`*?`', why: 'This fits words with a single letter as well.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot m)$',
    timeExplain: 'One small step for each field.',
    space: '$O(n \\cdot m)$',
    spaceExplain: 'The table. Two rows would be enough, for only the row above is needed.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/wildcard-matching',
    blog: null
  }
};
