// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure findAll(text, word):',
  '  if word is longer than text: return nothing',
  '  want = hash of word, have = hash of the first window of text',
  '  high = BASE to the power (length of word - 1), modulo M',
  '  for each start i from 0 to n - m:',
  '    if have = want and the letters are really equal:',
  '      add i to the answer',
  '    if there is a next window:',
  '      take the letter text[i] out:  have = have - value of text[i] * high',
  '      move up, take text[i + m] in: have = have * BASE + value of text[i + m]',
  '      keep only the rest modulo M',
  '  return the answer'
];
const BASE = 31;
const M = 101;
const value = (c) => c.charCodeAt(0) - 96;
const hash = (text) => [...text].reduce((h, c) => (h * BASE + value(c)) % M, 0);

export default {
  slug: 'rabin-karp-algorithm',
  topic: 'advanced-strings',
  title: 'Rabin Karp Algorithm',
  summary: 'Find all places in `text` where `word` begins. Places are counted from $0$, and the matches may overlap. Compare numbers instead of letters: each window of the text gets a hash, and the hash of the next window comes from the one before.',
  defaultInput: { text: 'cabcab', word: 'cab' },
  extraInputs: [{ text: 'aaaa', word: 'aa' }, { text: 'ab', word: 'abc' }, { text: 'abc', word: 'd' }, { text: 'a', word: 'a' }],
  makeInput() {
    const some = (n) => Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * (2 + Math.floor(Math.random() * 2)))]).join('');
    const text = some(5 + Math.floor(Math.random() * 3));
    const m = 2 + Math.floor(Math.random() * 2);
    const at = Math.floor(Math.random() * (text.length - m + 1));
    return { text, word: Math.random() < 0.8 ? text.slice(at, at + m) : some(m) };
  },
  expected({ text, word }) {
    const list = [];
    for (let i = 0; i + word.length <= text.length; i++) if (text.slice(i, i + word.length) === word) list.push(i);
    return list;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    string s, w;',
    '    int n = 1 + rand() % 40, m = 1 + rand() % 5, letters = 1 + rand() % 26;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % letters);',
    '    for (int i = 0; i < m; ++i) w += char(\'a\' + rand() % letters);',
    '    vector<int> want;',
    '    for (int i = 0; i + m <= n; ++i) if (s.substr(i, m) == w) want.push_back(i);',
    '    if (findAll(s, w) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You look for a word in a long book. Must you compare all its letters at each place? Only where a single number says it could fit.',
    uses: [
      { title: 'Finding copied text', detail: 'Programs that look for copied passages compare the hashes of many windows of two texts.' },
      { title: 'Several words at once', detail: 'If all words have the same length, put their hashes into a set. One walk over the text then looks for all of them.' }
    ]
  },
  story: {
    title: 'A frame over the text',
    text: 'You slide a frame over the text. It shows as many letters as the word has. Under the frame stands a number, the hash of the letters in it. If you slide by one place, you need not count anew: one letter leaves on the left, one comes in on the right, and the number changes with it. Is the number equal to that of your word? Then look closely and compare the letters, for two different texts can have the same number by chance. In all other places you just slide on.'
  },
  guessFirst: {
    question: 'The frame shows `cab` and slides on by one, over `cabd`. Which letters change?',
    choices: ['`c` goes out, `d` comes in', 'All three letters', 'Only `d` comes in'],
    correctIndex: 0,
    explanation: 'Everything in between stays. That is why the new hash takes only a few small steps.'
  },
  onlyOneNote: 'Here $M = 101$ is small so that you can follow the numbers. A real program takes a much larger $M$, so that false alarms are rare.',
  approaches: [
    {
      id: 'sliding-hash',
      name: 'A hash that slides along',
      wasteful: null,
      idea: 'Compare the hash of the word with the hash of each window. Get the next hash from the one before in a fixed number of steps.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> findAll(string text, string word) {',
        '    const int BASE = 31, M = 101;',
        '    int n = text.size(), m = word.size();',
        '    vector<int> answer;',
        '    if (m > n) return answer;',
        '    int want = 0, have = 0, high = 1;',
        '    for (int k = 0; k < m; k++) {',
        '        want = (want * BASE + (word[k] - \'a\' + 1)) % M;',
        '        have = (have * BASE + (text[k] - \'a\' + 1)) % M;',
        '        if (k > 0) high = high * BASE % M;',
        '    }',
        '    for (int i = 0; i <= n - m; i++) {',
        '        if (have == want && text.compare(i, m, word) == 0) {',
        '            answer.push_back(i);',
        '        }',
        '        if (i < n - m) {',
        '            have = (have - (text[i] - \'a\' + 1) * high) % M;',
        '            if (have < 0) have += M;',
        '            have = (have * BASE + (text[i + m] - \'a\' + 1)) % M;',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you compare at each place first?',
          answer: 'Two numbers: the hash of the word and the hash of the window.',
          choices: [
            { text: 'The two hashes', why: 'If they differ, the texts differ, and you can go on.', right: true },
            { text: 'All letters', why: 'That is the slow way.' },
            { text: 'Only the first letter', why: 'It may be right very often without a match.' }
          ],
          code: ['slide a window over the text and compare its hash with the hash of the word'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How many windows are there, if the text has $n$ letters and the word $m$?',
          answer: '$n - m + 1$, with starts from $0$ to $n - m$.',
          choices: [
            { text: '$n - m + 1$', why: 'The last window ends at the last letter.', right: true },
            { text: '$n$', why: 'A window that starts at the last letter would stick out.' },
            { text: '$n / m$', why: 'The windows overlap.' }
          ],
          code: ['hash of word, hash of the first window', 'for each start i from 0 to n - m:', '  compare', '  slide on by one'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How does the hash change when the window slides by one?',
          answer: 'Take off the first letter, move up by one place, add the new letter.',
          choices: [
            { text: 'First letter off, times $31$, new letter on', why: 'Like $472$ to $725$: take off $400$, times ten, plus $5$.', right: true },
            { text: 'Compute it anew from all letters', why: 'That costs $m$ steps for each window.' },
            { text: 'Add the new letter only', why: 'Then the old first letter is still in it.' }
          ],
          code: ['hash of word, hash of the first window', 'for each start i from 0 to n - m:', '  if the hashes are equal: compare the letters', '  take the first letter out', '  move up and take the next letter in'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `high`?',
          answer: 'What the first digit of a window is worth: $31^{m - 1}$.',
          choices: [
            { text: 'The worth of the first letter in a window', why: 'You need it to take this letter out.', right: true },
            { text: 'The largest hash', why: 'That is $M - 1$.' },
            { text: 'The number of letters', why: 'That is $m$.' }
          ],
          code: [plan[0], plan[2], plan[3], plan[4], '    if have = want: compare the letters, add i if they are equal', ...plan.slice(7)],
          added: [0, 1, 2, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The hashes are equal. Are you done?',
          answer: 'Not yet. Compare the letters, for it could be chance.',
          choices: [
            { text: 'Compare the letters once', why: 'Different texts can share a hash.', right: true },
            { text: 'It is a match for sure', why: 'With $M = 101$ there are only $101$ different numbers.' },
            { text: 'Go on, it is probably chance', why: 'It is often a real match.' }
          ],
          code: [plan[0], ...plan.slice(2)],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if the word is longer than the text?',
          answer: 'There is no window at all, so the answer is empty.',
          choices: [
            { text: 'The answer is empty', why: 'Without this check the first window would read behind the text.', right: true },
            { text: 'The answer is $0$', why: 'Place $0$ would mean that the word begins there.' },
            { text: 'Cut the word', why: 'Then you look for another word.' }
          ],
          code: plan,
          added: [1]
        }
      ],
      generateSteps({ text, word }) {
        const steps = [];
        const [n, m] = [text.length, word.length];
        const items = [...text].map((val, id) => ({ id, val }));
        const answer = [];
        const push = (o) => steps.push({ items, trays: [tray('word', [...word]), tray('answer', [...answer])], sorted: [...new Set(answer.flatMap((i) => Array.from({ length: m }, (_, k) => i + k)))], ...o });
        if (m > n) {
          push({ say: `The word has ${m} letters, the text only ${n}.`, pseudoLine: 1, cppLine: 8, ask: ask('What is the answer?', ['Nothing, no window fits', 'The word sticks out at every place.', true], ['Place 0', 'The word does not fit there.'], [`Place ${n}`, 'There the text is over already.']) });
          push({ say: 'So the word cannot be in it.', pseudoLine: 1, cppLine: 8, result: [] });
          return steps;
        }
        const want = hash(word);
        let have = hash(text.slice(0, m));
        let high = 1;
        for (let k = 1; k < m; k++) high = (high * BASE) % M;
        push({ vars: { want }, say: `The hash of "${word}" is ${want}. All hashes are taken modulo ${M}.`, pseudoLine: 2, cppLine: [9, 10, 11] });
        push({ vars: { want, have, high }, range: [0, m - 1], say: `The first window "${text.slice(0, m)}" has the hash ${have}. The first letter of a window is worth ${high} times its value.`, pseudoLine: [2, 3], cppLine: [10, 12, 13] });
        let asks = 0;
        for (let i = 0; i <= n - m; i++) {
          const piece = text.slice(i, i + m);
          const [same, real] = [have === want, piece === word];
          const o = { vars: { i, want, have, high }, range: [i, i + m - 1], pointers: { i }, say: `Window "${piece}" has the hash ${have}, the word has ${want}.`, pseudoLine: [4, 5], cppLine: [15, 16] };
          if (asks < 1 || (asks < 2 && !same) || i === n - m) {
            asks++;
            o.ask = ask('What do you do here?', [same ? 'Compare the letters' : 'Slide on at once', same ? 'Equal hashes mean: it could be a match.' : 'Different hashes mean different texts.', true], [same ? 'Slide on at once' : 'Compare the letters', same ? 'This could be a match.' : 'The hashes differ, so the texts do, too.'], ['Add this place without a look at the letters', same ? 'Equal hashes can be chance.' : 'The hashes differ.']);
          }
          push(o);
          if (same) {
            if (real) answer.push(i);
            push({ vars: { i, want, have, high }, range: [i, i + m - 1], pointers: { i }, say: real ? `The letters agree, too. The word begins at place ${i}.` : 'The letters differ. The equal hash was chance.', pseudoLine: real ? [5, 6] : 5, cppLine: real ? [16, 17] : 16 });
          }
          if (i < n - m) {
            const [out, into] = [text[i], text[i + m]];
            const less = (((have - value(out) * high) % M) + M) % M;
            push({ vars: { i, want, have: less, high }, compare: [i], range: [i, i + m - 1], say: `Take ${out} out: ${have} - ${value(out)} * ${high}, modulo ${M}, is ${less}.`, pseudoLine: [7, 8], cppLine: [19, 20, 21] });
            const next = (less * BASE + value(into)) % M;
            const o2 = { vars: { i, want, have: next, high }, active: [i + m], range: [i + 1, i + m], say: `Move up and take ${into} in: ${less} * ${BASE} + ${value(into)}, modulo ${M}, is ${next}.`, pseudoLine: [9, 10], cppLine: 22 };
            push(o2);
            have = next;
          }
        }
        push({ vars: { want }, say: answer.length ? `All windows are done. The word begins at ${answer.length === 1 ? 'place' : 'places'} ${answer.join(', ')}.` : 'All windows are done. The word is not in the text.', pseudoLine: 11, cppLine: 25, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Trusting equal hashes without comparing the letters.',
    'Forgetting to add $M$ when the hash gets negative.',
    'Jumping behind a match. In `aaaa` the word `aa` begins at three places.'
  ],
  quiz: [
    {
      q: 'What is a false alarm, and what does it cost?',
      choices: [
        { text: 'Equal hashes with different letters. It costs one comparison of $m$ letters', why: 'The answer stays right, it only takes a bit longer.', right: true },
        { text: 'A wrong place in the answer', why: 'The letters are checked before a place is added.' },
        { text: 'A match that is not found', why: 'Equal texts always have equal hashes, so none is missed.' }
      ]
    },
    {
      q: 'When does this method get slow?',
      choices: [
        { text: 'When very many windows have the hash of the word', why: 'Then the letters are compared at many places.', right: true },
        { text: 'When the text is long and has no match', why: 'Then each window costs only a few steps.' },
        { text: 'When the word is short', why: 'Then comparing letters is cheap.' }
      ]
    },
    {
      q: 'Why does the new hash need only a fixed number of steps?',
      choices: [
        { text: 'Only one letter leaves and one comes in', why: 'All letters in between just move up together.', right: true },
        { text: 'The window is always short', why: 'It has as many letters as the word, which may be long.' },
        { text: '$M$ is small', why: 'It works with a large $M$ just as well.' }
      ]
    }
  ],
  cost: {
    time: '$O(n + m)$ on average',
    timeExplain: 'A fixed number of steps for each window. In the worst case, with a match or false alarm everywhere, it is $O(n \\cdot m)$.',
    space: '$O(1)$',
    spaceExplain: 'A few numbers, besides the answer.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/rabin-karp-algorithm',
    blog: null
  }
};
