// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure canSplit(s, words):',
  '  good[0] = true, everything else false',
  '  for i from 1 to length of s:',
  '    for each word w in words:',
  '      if the first i letters end with w and good[i - length of w]:',
  '        good[i] = true',
  '  return good[length of s]'
];

export default {
  slug: 'word-break',
  topic: 'dp',
  title: 'Word Break',
  summary: 'You get a text `s` without spaces and a list of words. Can you cut the text into pieces so that each piece is a word of the list? Words may be used more than once. Answer $1$ for yes and $0$ for no.',
  defaultInput: { s: 'catsandog', words: ['cat', 'cats', 'and', 'sand', 'dog'] },
  extraInputs: [{ s: 'catsand', words: ['cat', 'cats', 'sand'] }, { s: 'aaa', words: ['aa', 'aaa'] }, { s: 'cars', words: ['car', 'ca', 'rs'] }, { s: 'a', words: ['b'] }, { s: 'a', words: ['a'] }],
  makeInput() {
    const word = () => Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    const words = [...new Set(Array.from({ length: 3 }, word))];
    const s = Math.random() < 0.5
      ? Array.from({ length: 3 }, () => words[Math.floor(Math.random() * words.length)]).join('').slice(0, 7)
      : Array.from({ length: 5 }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    return { s, words };
  },
  expected({ s, words }) {
    const go = (rest) => rest === '' || words.some((w) => rest.startsWith(w) && go(rest.slice(w.length)));
    return go(s) ? 1 : 0;
  },
  cppTest: [
    '#include <cstdlib>',
    'bool slow(const string& rest, const vector<string>& words) {',
    '  if (rest.empty()) return true;',
    '  for (auto& w : words) if (rest.compare(0, w.size(), w) == 0 && slow(rest.substr(w.size()), words)) return true;',
    '  return false;',
    '}',
    'string some(int n) { string s; for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 2); return s; }',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    vector<string> words;',
    '    int k = 1 + rand() % 4;',
    '    for (int i = 0; i < k; ++i) words.push_back(some(1 + rand() % 4));',
    '    string s = some(1 + rand() % 10);',
    '    if (canSplit(s, words) != (slow(s, words) ? 1 : 0)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"catsand": is it cats and, or cat sand? The first word that fits is not always the right one.',
    uses: [
      { title: 'Text without spaces', detail: 'Some languages are written without spaces, and web addresses are too. A search must find the words in them.' },
      { title: 'Reachable places', detail: 'Which floors can you reach with jumps of given lengths? It is the same table.' }
    ]
  },
  story: {
    title: 'Stones in the river',
    text: 'The letters are gaps in a river, and between them lie stones. You stand on stone $0$. Each word of the list is a jump: it takes you as many stones further as it has letters, but only if exactly these letters lie below you. Go from stone to stone and ask: "Can I land here?" You can if there is a word that ends here, and if you can reach the stone where it starts. At the end you only look at the last stone.'
  },
  guessFirst: {
    question: 'The text is `cars`, the words are `car`, `ca`, `rs`. You take `car` first. What happens?',
    choices: ['You are left with `s`, which is no word', 'You have found the answer', 'You can never cut this text'],
    correctIndex: 0,
    explanation: 'With `ca` and `rs` it works. So you must not decide too early.'
  },
  onlyOneNote: 'For very many words, look into a set: go through all starts $j$ and ask whether the piece from $j$ to $i$ is in it.',
  approaches: [
    {
      id: 'reachable-places',
      name: 'Which beginnings can be cut?',
      wasteful: null,
      idea: 'For each length $i$, note whether the first $i$ letters can be cut into words. The last word decides: before it must be a beginning that can be cut.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int canSplit(string s, vector<string> words) {',
        '    int n = s.size();',
        '    vector<int> good(n + 1, 0);',
        '    good[0] = 1;',
        '    for (int i = 1; i <= n; i++) {',
        '        for (auto& w : words) {',
        '            int len = w.size();',
        '            if (len <= i && s.compare(i - len, len, w) == 0 && good[i - len]) {',
        '                good[i] = 1;',
        '                break;',
        '            }',
        '        }',
        '    }',
        '    return good[n];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'When can a text be cut into words?',
          answer: 'If it ends with a word, and the part before it can be cut as well.',
          choices: [
            { text: 'It ends with a word, and the rest before can be cut', why: 'The rest is shorter, so you know its answer already.', right: true },
            { text: 'It contains a word of the list', why: 'All letters must be used.' },
            { text: 'It starts with the longest word', why: 'The longest word may be the wrong choice.' }
          ],
          code: ['for each beginning of the text: can it be cut into words?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each length $i$, try each word as the last one.',
          choices: [
            { text: 'Lengths outside, words inside', why: 'Short beginnings come first, for the long ones need them.', right: true },
            { text: 'Only over the words', why: 'A word can be used at many places.' },
            { text: 'Over all ways to cut', why: 'Their number doubles with each letter.' }
          ],
          code: ['for i from 1 to length of s:', '  for each word w:', '    can w be the last word of the first i letters?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The first $7$ letters end with `sand`. What must you check?',
          answer: 'Whether the first $3$ letters can be cut.',
          choices: [
            { text: '`good[3]`', why: '$7 - 4 = 3$ letters come before the word.', right: true },
            { text: '`good[4]`', why: '$4$ is the length of the word, not where it starts.' },
            { text: '`good[6]`', why: 'The whole word goes away, not only one letter.' }
          ],
          code: ['for i from 1 to length of s:', '  for each word w:', '    if the first i letters end with w and good[i - length of w]:', '      good[i] = true'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you remember?',
          answer: 'For each length a yes or no.',
          choices: [
            { text: 'One yes or no for each beginning', why: 'How it was cut does not matter for the rest.', right: true },
            { text: 'All ways to cut each beginning', why: 'There can be very many.' },
            { text: 'Only the longest good beginning', why: 'In `cars` you need $2$, though $3$ is good, too.' }
          ],
          code: [plan[0], '  good: one yes or no for each length', ...plan.slice(2)],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'What if one word fails for a length $i$?',
          answer: 'Then try the next word. One that works is enough.',
          choices: [
            { text: 'Try the other words', why: 'Only if all fail does `good[i]` stay false.', right: true },
            { text: 'Set `good[i]` to false and stop', why: 'Another word may work.' },
            { text: 'Set `good[i]` to true', why: 'So far nothing has worked.' }
          ],
          code: [plan[0], '  good: one yes or no for each length', ...plan.slice(2)],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is `good[0]`?',
          answer: 'True: nothing can be cut into no words.',
          choices: [
            { text: 'True', why: 'Otherwise no first word could ever start.', right: true },
            { text: 'False', why: 'Then all fields stay false.' },
            { text: 'It depends on the words', why: 'The empty beginning needs no word at all.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ s, words }) {
        const steps = [];
        const n = s.length;
        const good = Array(n + 1).fill('·');
        good[0] = 1;
        const items = [...s].map((val, id) => ({ id, val }));
        const push = (o) => steps.push({ items, trays: [tray('good', good, o.on ?? []), tray('words', words, o.w === undefined ? [] : [o.w])], ...o, on: undefined, w: undefined });
        push({ on: [0], say: 'good[0] is 1: before the first letter there is nothing left to cut.', pseudoLine: 1, cppLine: [6, 7] });
        // Which places fit as a last word, to choose good moments for the questions.
        let asks = 0;
        for (let i = 1; i <= n; i++) {
          const front = s.slice(0, i);
          const ends = words.map((w, k) => k).filter((k) => front.endsWith(words[k]));
          const hit = ends.find((k) => good[i - words[k].length] === 1);
          const o = { range: [0, i - 1], pointers: { end: i - 1 }, on: [i], say: ends.length ? `The first ${i} ${i === 1 ? 'letter' : 'letters'}, "${front}", end with ${ends.map((k) => `"${words[k]}"`).join(' and ')}.` : `The first ${i} ${i === 1 ? 'letter' : 'letters'}, "${front}", end with no word of the list.`, pseudoLine: [2, 3, 4], cppLine: [8, 9, 10, 11] };
          const left = n - i;
          if (asks < 3 && ((ends.length && asks < 2) || left === 0)) {
            asks++;
            const reason = ends.length ? ends.map((k) => `Before "${words[k]}" there ${i - words[k].length === 1 ? 'is' : 'are'} ${i - words[k].length} ${i - words[k].length === 1 ? 'letter' : 'letters'}, and good[${i - words[k].length}] is ${good[i - words[k].length]}.`).join(' ') : 'Without a last word it cannot work.';
            o.ask = ask(`What is good[${i}]?`, [hit === undefined ? '0, it cannot be cut' : '1, it can be cut', reason, true], [hit === undefined ? '1, it can be cut' : '0, it cannot be cut', reason], ['It depends on the letters after them', 'Only the letters up to here count.']);
          }
          push(o);
          good[i] = hit === undefined ? 0 : 1;
          const at = hit === undefined ? 0 : i - words[hit].length;
          push(hit === undefined
            ? { range: [0, i - 1], on: [i], say: ends.length ? `But what comes before cannot be cut. good[${i}] stays 0.` : `good[${i}] stays 0.`, pseudoLine: 4, cppLine: 11 }
            : { range: [at, i - 1], on: [at, i], w: hit, say: `"${words[hit]}" is the last word, and good[${at}] is 1. So good[${i}] is 1.`, pseudoLine: 5, cppLine: 12 });
        }
        push({ on: [n], ...(good[n] ? { sorted: items.map((x) => x.id) } : {}), say: good[n] ? 'The whole text can be cut into words.' : 'The whole text cannot be cut into words.', pseudoLine: 6, cppLine: 17, result: good[n] });
        return steps;
      }
    }
  ],
  slips: [
    'Always taking the longest word that fits, or the shortest one.',
    'Checking only that the text ends with a word, and not that the part before can be cut.',
    'Trying all ways again and again without remembering which beginnings work.'
  ],
  quiz: [
    {
      q: 'The text is `aaa`, the words are `aa` and `aaaa`. What is `good[3]`?',
      choices: [
        { text: 'False', why: '`aa` leaves one letter before it, and `good[1]` is false.', right: true },
        { text: 'True', why: 'With pieces of two and four letters you never get three.' },
        { text: 'True, for `aa` is in the text', why: 'Every letter must be used, and used once.' }
      ]
    },
    {
      q: 'How would you count the number of ways to cut the text?',
      choices: [
        { text: 'Add up `good[i - length of w]` for all words that fit', why: 'Numbers instead of yes and no, and a sum instead of "or".', right: true },
        { text: 'Count the fields that are true', why: 'That is the number of beginnings, not of ways.' },
        { text: 'Multiply the lengths of the words', why: 'Lengths say nothing about the ways.' }
      ]
    },
    {
      q: 'May a word be used twice in this solution?',
      choices: [
        { text: 'It may', why: 'For each length all words are tried anew.', right: true },
        { text: 'It may not', why: 'Nothing in the program marks a word as used.' },
        { text: 'Only if it is in the list twice', why: 'The list is walked through again for each length.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot k \\cdot l)$',
    timeExplain: '$n$ lengths, $k$ words, and comparing a word takes at most $l$ steps, its length.',
    space: '$O(n)$',
    spaceExplain: 'One yes or no for each length.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/word-break',
    blog: null
  }
};
