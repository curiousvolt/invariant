// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure findAll(text, word):',
  '  lps = m zeros, k = 0            // lps[i]: longest beginning of word that also ends at i',
  '  for i from 1 to m - 1:',
  '    while k > 0 and word[i] != word[k]: k = lps[k - 1]',
  '    if word[i] = word[k]: k = k + 1',
  '    lps[i] = k',
  '  k = 0                           // letters of word that agree right now',
  '  for i from 0 to n - 1:',
  '    while k > 0 and text[i] != word[k]: k = lps[k - 1]',
  '    if text[i] = word[k]: k = k + 1',
  '    if k = m:',
  '      add i - m + 1 to the answer, k = lps[k - 1]',
  '  return the answer'
];

export default {
  slug: 'kmp-algorithm-or-lps-array',
  topic: 'advanced-strings',
  title: 'KMP Algorithm or LPS array',
  summary: 'Find all places in `text` where `word` begins, without ever going back in the text. For this, first build the list `lps` from the word: `lps[i]` tells how long the longest beginning of the word is that also ends at place $i$, but is not the whole piece up to $i$. Places are counted from $0$.',
  defaultInput: { text: 'ababac', word: 'abac' },
  extraInputs: [{ text: 'aaa', word: 'aa' }, { text: 'abc', word: 'd' }, { text: 'a', word: 'a' }, { text: 'ab', word: 'aba' }],
  makeInput() {
    const some = (n) => Array.from({ length: n }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    const word = some(2 + Math.floor(Math.random() * 2));
    const text = Math.random() < 0.6 ? some(1 + Math.floor(Math.random() * 2)) + word + some(1 + Math.floor(Math.random() * 2)) : some(5);
    return { text, word };
  },
  expected({ text, word }) {
    const list = [];
    for (let i = 0; i + word.length <= text.length; i++) if (text.slice(i, i + word.length) === word) list.push(i);
    return list;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 5000; ++t) {',
    '    string s, w;',
    '    int n = 1 + rand() % 30, m = 1 + rand() % 6;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 2);',
    '    for (int i = 0; i < m; ++i) w += char(\'a\' + rand() % 2);',
    '    vector<int> want;',
    '    for (int i = 0; i + m <= n; ++i) if (s.substr(i, m) == w) want.push_back(i);',
    '    if (findAll(s, w) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You compare a word with a text, and the last letter is wrong. Must you forget all the letters that agreed?',
    uses: [
      { title: 'Text that streams by', detail: 'As the text is never read twice, you can search in data that arrive bit by bit.' },
      { title: 'More than searching', detail: 'The list `lps` alone solves other tasks: repeating patterns, the shortest palindrome, the longest happy prefix.' }
    ]
  },
  story: {
    title: 'Falling back without losing everything',
    text: 'You compare the word `abac` with a text and have read `aba`. The next letter should be `c`, but there is a `b`. A beginner starts again one place further on. You think: "The last thing I read was `a`, and my word begins with `a`. So one letter fits already!" You do not go back in the text. You only fall back in the word, from three letters to one, and go on with the same `b`. How far you fall is written on a small card, and you made this card from the word before you started.'
  },
  guessFirst: {
    question: 'For the word `abab`: what is the longest beginning that is also an ending, but not the whole word?',
    choices: ['`ab`', '`a`', '`aba`'],
    correctIndex: 0,
    explanation: '`abab` begins and ends with `ab`. So the last number of `lps` is $2$.'
  },
  onlyOneNote: 'The Z function finds the same matches in the same time. Rabin Karp does it with numbers.',
  approaches: [
    {
      id: 'fall-back-card',
      name: 'Fall back with the help of lps',
      wasteful: null,
      idea: 'Build `lps` from the word. While you walk through the text, keep the number of letters that agree. If a letter does not fit, `lps` tells how many still agree.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findAll(string text, string word) {',
        '    int n = text.size(), m = word.size();',
        '    vector<int> lps(m, 0), answer;',
        '    int k = 0;',
        '    for (int i = 1; i < m; i++) {',
        '        while (k > 0 && word[i] != word[k]) k = lps[k - 1];',
        '        if (word[i] == word[k]) k++;',
        '        lps[i] = k;',
        '    }',
        '    k = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        while (k > 0 && text[i] != word[k]) k = lps[k - 1];',
        '        if (text[i] == word[k]) k++;',
        '        if (k == m) {',
        '            answer.push_back(i - m + 1);',
        '            k = lps[k - 1];',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A letter does not fit. What do you still know?',
          answer: 'The letters just before it, for they agreed with the word.',
          choices: [
            { text: 'All letters that agreed so far', why: 'They are the beginning of the word. So you know them without reading again.', right: true },
            { text: 'Nothing, you must start again', why: 'That wastes what you have read.' },
            { text: 'That the word is not in the text', why: 'It may still come.' }
          ],
          code: ['walk through the text once; if a letter does not fit, keep the part that still fits'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two walks are there?',
          answer: 'One over the word to build `lps`, one over the text to search.',
          choices: [
            { text: 'First over the word, then over the text', why: 'Each of them goes only forward.', right: true },
            { text: 'One over the text for each letter of the word', why: 'That is the slow way.' },
            { text: 'Only one over the text', why: 'Then you do not know how far to fall back.' }
          ],
          code: ['for each letter of word: find lps', 'for each letter of text: how many letters of word agree now?'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '$k$ letters agree, and the next one does not. Where do you go?',
          answer: 'To `lps[k - 1]`: so many letters still agree.',
          choices: [
            { text: '`k = lps[k - 1]`', why: 'The longest beginning of the word that is an ending of what you have read.', right: true },
            { text: '`k = 0`', why: 'You may lose a match that has begun already.' },
            { text: '`k = k - 1`', why: 'One letter less need not agree at all.' }
          ],
          code: ['for each letter of word: find lps', 'for each letter c of text:', '  while c does not fit and k > 0: k = lps[k - 1]', '  if c fits: k = k + 1'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does $k$ mean?',
          answer: 'How many letters of the word agree up to the current place. It is also the place of the next letter to compare.',
          choices: [
            { text: 'The number of letters that agree', why: 'As places start at $0$, `word[k]` is the next letter.', right: true },
            { text: 'The number of matches', why: 'They are in the answer.' },
            { text: 'The place in the text', why: 'That is $i$.' }
          ],
          code: [plan[0], '  build lps from word', plan[6], plan[7], plan[8], plan[9], '    if k = m: note the match', plan[12]],
          added: [0, 1, 2, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why is falling back a `while` and not an `if`?',
          answer: 'After the first fall the letter may still not fit.',
          choices: [
            { text: 'You may have to fall several times', why: 'Until the letter fits or nothing agrees any more.', right: true },
            { text: 'To be faster', why: 'It is needed to be right.' },
            { text: 'Because of the end of the text', why: 'This is checked by the outer loop.' }
          ],
          code: [plan[0], ...plan.slice(1, 6), plan[6], plan[7], plan[8], plan[9], '    if k = m: note the match', plan[12]],
          added: [1, 2, 3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'You have found a match. What is $k$ afterwards?',
          answer: '`lps[m - 1]`, for the next match may overlap.',
          choices: [
            { text: '`lps[m - 1]`', why: 'In `aaa` the word `aa` begins at $0$ and at $1$.', right: true },
            { text: '$0$', why: 'Then overlapping matches are lost.' },
            { text: '$m$', why: 'There is no letter `word[m]`.' }
          ],
          code: plan,
          added: [10, 11]
        }
      ],
      generateSteps({ text, word }) {
        const steps = [];
        const [n, m] = [text.length, word.length];
        const items = [...text].map((val, id) => ({ id, val }));
        const lps = Array(m).fill('·');
        lps[0] = 0;
        const answer = [];
        const push = (o) => steps.push({ items, trays: [tray('word', [...word], o.w ?? []), tray('lps', [...lps], o.l ?? []), tray('answer', [...answer])], ...o, w: undefined, l: undefined });
        let k = 0;
        push({ vars: { k }, l: [0], say: 'First the card for falling back. lps[0] is 0: a single letter has no shorter beginning.', pseudoLine: 1, cppLine: [6, 7] });
        let asks = 0;
        for (let i = 1; i < m; i++) {
          push({ vars: { i, k }, w: [i, k], say: `Compare word[${i}] = ${word[i]} with word[${k}] = ${word[k]}.`, pseudoLine: [2, 3, 4], cppLine: [8, 9, 10] });
          while (k > 0 && word[i] !== word[k]) {
            const old = k;
            k = lps[k - 1];
            push({ vars: { i, k }, w: [i, k], l: [old - 1], say: `They differ. Fall back: k = lps[${old - 1}] = ${k}. Now compare with ${word[k]}.`, pseudoLine: 3, cppLine: 9 });
          }
          const same = word[i] === word[k];
          if (same) k++;
          lps[i] = k;
          push({ vars: { i, k }, w: [i], l: [i], say: same ? `They agree. lps[${i}] = ${k}: "${word.slice(0, i + 1)}" begins and ends with "${word.slice(0, k)}".` : `They differ, and there is nothing to fall back to. lps[${i}] = 0.`, pseudoLine: same ? [4, 5] : [3, 5], cppLine: same ? [10, 11] : [9, 11] });
        }
        k = 0;
        push({ vars: { k }, say: 'The card is ready. Now walk through the text. So far no letter agrees.', pseudoLine: 6, cppLine: 13 });
        const range = (i) => (k ? { range: [i - k, i - 1] } : {});
        for (let i = 0; i < n; i++) {
          // How many letters will agree after this one?
          let will = k;
          while (will > 0 && text[i] !== word[will]) will = lps[will - 1];
          if (text[i] === word[will]) will++;
          const o = { vars: { i, k }, active: [i], ...range(i), w: [k], say: `${k} ${k === 1 ? 'letter agrees' : 'letters agree'}. Compare text[${i}] = ${text[i]} with word[${k}] = ${word[k]}.`, pseudoLine: [7, 8, 9], cppLine: [14, 15, 16] };
          if (asks < 3 && ((k > 0 && text[i] !== word[k] && asks < 2) || i === n - 1)) {
            asks++;
            o.ask = ask('How many letters agree after this one?', [will, text[i] === word[k] ? 'It fits, so one more.' : will ? `Fall back with lps, and then ${text[i]} fits.` : 'Even after falling back it does not fit.', true], [text[i] === word[k] ? k : k + 1, text[i] === word[k] ? 'The letter fits.' : 'The letter does not fit.'], [0, 'A part still fits.'], [will + 1, 'Follow the numbers of lps.'], [will + 2, 'Follow the numbers of lps.']);
          }
          push(o);
          while (k > 0 && text[i] !== word[k]) {
            const old = k;
            k = lps[k - 1];
            push({ vars: { i, k }, active: [i], ...range(i), w: [k], l: [old - 1], say: `It does not fit. Fall back: k = lps[${old - 1}] = ${k}. Compare ${text[i]} with ${word[k]}.`, pseudoLine: 8, cppLine: 15 });
          }
          if (text[i] !== word[k]) {
            push({ vars: { i, k }, active: [i], say: 'It does not fit, and no letter agrees. Go on in the text.', pseudoLine: [8, 9], cppLine: [15, 16] });
            continue;
          }
          k++;
          push({ vars: { i, k }, range: [i - k + 1, i], say: `It fits. Now ${k} ${k === 1 ? 'letter agrees' : 'letters agree'}.`, pseudoLine: 9, cppLine: 16 });
          if (k === m) {
            answer.push(i - m + 1);
            k = lps[k - 1];
            push({ vars: { i, k }, sorted: Array.from({ length: m }, (_, x) => i - m + 1 + x), l: [m - 1], say: `The whole word agrees. It begins at place ${i - m + 1}. Go on with k = lps[${m - 1}] = ${k}.`, pseudoLine: [10, 11], cppLine: [17, 18, 19] });
          }
        }
        push({ say: answer.length ? `The text is over. The word begins at ${answer.length === 1 ? 'place' : 'places'} ${answer.join(', ')}.` : 'The text is over. The word is not in it.', pseudoLine: 12, cppLine: 22, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Going back in the text after a letter that does not fit.',
    'Setting $k$ to $0$ instead of `lps[k - 1]`. For `aab` in `aaab` the match is then lost.',
    'Counting the whole piece as its own beginning. Then `lps[i]` would always be $i + 1$.'
  ],
  quiz: [
    {
      q: 'What is `lps` for `aaaa`?',
      choices: [
        { text: '$0, 1, 2, 3$', why: 'At each place all letters but one are a beginning and an ending.', right: true },
        { text: '$0, 0, 0, 0$', why: 'That would be right for `abcd`.' },
        { text: '$1, 2, 3, 4$', why: 'The whole piece does not count.' }
      ]
    },
    {
      q: 'Why can the inner `while` not make the method slow?',
      choices: [
        { text: '$k$ grows by at most one per letter, so it can fall only as often', why: 'All falls together are at most $n$.', right: true },
        { text: 'It runs at most twice', why: 'It can run more often at a single letter.' },
        { text: 'The word is always short', why: 'It may be as long as the text.' }
      ]
    },
    {
      q: 'The last number of `lps` for a word is $6$, and the word has $8$ letters. What do you know?',
      choices: [
        { text: 'The word repeats every $2$ letters', why: 'Moved by $8 - 6 = 2$ places, it agrees with itself, like `abababab`.', right: true },
        { text: 'It has $6$ different letters', why: 'The number is about agreeing parts.' },
        { text: 'It is a palindrome', why: '`abababab` is none.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$',
    timeExplain: 'One walk over the word, one over the text, and never a step back.',
    space: '$O(m)$',
    spaceExplain: 'The list `lps`, besides the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/kmp-algorithm-or-lps-array',
    blog: null
  }
};
