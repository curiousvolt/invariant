// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure pieceHash(s, l, r):',
  '  front[0] = 0, power[0] = 1',
  '  for i from 0 to n - 1:',
  '    front[i + 1] = (front[i] * BASE + value of s[i]) mod M     // a = 1, b = 2, ...',
  '    power[i + 1] = (power[i] * BASE) mod M',
  '  h = front[r + 1] - front[l] * power[r - l + 1], modulo M',
  '  return h, made positive'
];
const BASE = 31;
const M = 1000003;
const value = (c) => c.charCodeAt(0) - 96;

export default {
  slug: 'hashing-in-strings-theory',
  topic: 'advanced-strings',
  title: 'Hashing In Strings | Theory',
  summary: 'A hash turns a text into one number, so that texts can be compared fast. Here `a` counts $1$, `b` counts $2$ and so on, and the text is read like a number in base $31$, modulo $M = 1\\,000\\,003$. Get everything ready so that the hash of any piece from place $l$ to place $r$ needs only one small calculation. What is the hash of this piece?',
  defaultInput: { s: 'cabab', l: 1, r: 2 },
  extraInputs: [{ s: 'a', l: 0, r: 0 }, { s: 'abc', l: 0, r: 2 }, { s: 'zzzzz', l: 2, r: 4 }],
  makeInput() {
    const s = Array.from({ length: 4 + Math.floor(Math.random() * 2) }, () => 'abcde'[Math.floor(Math.random() * 5)]).join('');
    const l = 1 + Math.floor(Math.random() * 2);
    return { s, l, r: l + Math.floor(Math.random() * (s.length - l)) };
  },
  expected({ s, l, r }) {
    return [...s.slice(l, r + 1)].reduce((h, c) => (h * BASE + value(c)) % M, 0);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 40;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 26);',
    '    int l = rand() % n, r = l + rand() % (n - l);',
    '    long long h = 0;',
    '    for (int i = l; i <= r; ++i) h = (h * 31 + s[i] - \'a\' + 1) % 1000003;',
    '    if (pieceHash(s, l, r) != h) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Are two long pieces of text equal? Comparing letter by letter takes time. Comparing two numbers takes one step.',
    uses: [
      { title: 'Finding a word in a long text', detail: 'Compare numbers first, and letters only if the numbers agree. The next lesson, Rabin Karp, does this.' },
      { title: 'Have two files changed?', detail: 'Programs keep a hash of each file. If the hash differs, the file has surely changed.' }
    ]
  },
  story: {
    title: 'Reading a word as a number',
    text: 'You read $472$ as $4 \\cdot 100 + 7 \\cdot 10 + 2$. A word can be read in the same way: each letter is a digit, only with $31$ instead of $10$. Now suppose you know the numbers of all beginnings: $4$, $47$, $472$. How do you get the piece $72$? Take $472$ and subtract $400$, that is the beginning $4$ moved by two places. It works like this for words, too: take the beginning up to the end of the piece and subtract the part before it, moved to the right place. As the numbers get huge, only the rest after a division by $M$ is kept.'
  },
  guessFirst: {
    question: 'Two pieces have different hashes. What do you know?',
    choices: ['They are surely different', 'They are probably different', 'Nothing at all'],
    correctIndex: 0,
    explanation: 'Equal texts always get the same number. The other way round, different texts can have the same hash by chance.'
  },
  onlyOneNote: 'Real programs use a larger $M$, or two hashes at once. Then two different texts very rarely get the same number.',
  approaches: [
    {
      id: 'hash-of-beginnings',
      name: 'Hashes of all beginnings',
      wasteful: null,
      idea: 'Compute the hash of each beginning once. The hash of any piece is then a difference of two of them.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'long long pieceHash(string s, int l, int r) {',
        '    const long long BASE = 31, M = 1000003;',
        '    int n = s.size();',
        '    vector<long long> front(n + 1, 0), power(n + 1, 1);',
        '    for (int i = 0; i < n; i++) {',
        '        front[i + 1] = (front[i] * BASE + (s[i] - \'a\' + 1)) % M;',
        '        power[i + 1] = power[i] * BASE % M;',
        '    }',
        '    long long h = (front[r + 1] - front[l] * power[r - l + 1]) % M;',
        '    if (h < 0) h += M;',
        '    return h;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does a word become a number?',
          answer: 'Read its letters as digits, in base $31$ instead of base $10$.',
          choices: [
            { text: 'As a number whose digits are the letters', why: 'So the order of the letters counts, too.', right: true },
            { text: 'By adding up the letters', why: 'Then `ab` and `ba` would get the same number.' },
            { text: 'By counting the letters', why: 'Then all words of one length would be equal.' }
          ],
          code: ['read the text as a number in base 31, and keep only the rest modulo M'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you prepare?',
          answer: 'The hash of each beginning of the text.',
          choices: [
            { text: 'One hash for each beginning', why: 'With them, each piece is one small calculation.', right: true },
            { text: 'One hash for each piece', why: 'There are about $n^2 / 2$ of them.' },
            { text: 'Only the hash of the whole text', why: 'You cannot get the pieces from it.' }
          ],
          code: ['for each place i:', '  hash of the beginning up to i, from the one before', 'hash of a piece = a difference of two beginnings'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A digit comes to the end of a number. What happens to the number?',
          answer: 'It is multiplied by the base, and the digit is added.',
          choices: [
            { text: 'Times $31$, plus the letter', why: 'As $47$ becomes $47 \\cdot 10 + 2 = 472$.', right: true },
            { text: 'Plus the letter', why: 'Then the old digits do not move up.' },
            { text: 'Plus $31$ times the letter', why: 'The new digit is the last one, so it is worth the least.' }
          ],
          code: ['for i from 0 to n - 1:', '  front[i + 1] = (front[i] * BASE + value of s[i]) mod M', 'hash of a piece = a difference of two beginnings'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you also keep the powers of $31$?',
          answer: 'To move the part before the piece to the right place.',
          choices: [
            { text: 'To move a beginning by some places', why: 'Just as you turn $4$ into $400$ before you subtract it from $472$.', right: true },
            { text: 'To keep the numbers small', why: 'The modulus does that.' },
            { text: 'To find the letters again', why: 'You cannot get them back from a hash.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], '  return a difference of two beginnings'],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'The piece goes from $l$ to $r$. By how many places must `front[l]` be moved?',
          answer: 'By the length of the piece, $r - l + 1$.',
          choices: [
            { text: 'By $r - l + 1$', why: 'So many letters come after it.', right: true },
            { text: 'By $l$', why: 'That is the length of the part that goes away.' },
            { text: 'By $r$', why: 'Only the letters of the piece come after it.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[3], plan[4], plan[5], '  return h'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The difference is negative. What do you do?',
          answer: 'Add $M$. This changes nothing about the rest.',
          choices: [
            { text: 'Add $M$ once', why: 'In C++ `%` of a negative number stays negative.', right: true },
            { text: 'Leave out the minus sign', why: 'That is another number.' },
            { text: 'It cannot be negative', why: 'It can, for only rests are subtracted.' }
          ],
          code: plan,
          added: [6]
        }
      ],
      generateSteps({ s, l, r }) {
        const steps = [];
        const n = s.length;
        const items = [...s].map((val, id) => ({ id, val }));
        const front = [0];
        const power = [1];
        const push = (o) => steps.push({ items, trays: [tray('front', Array.from({ length: n + 1 }, (_, i) => front[i] ?? '·'), o.f ?? []), tray('power', Array.from({ length: n + 1 }, (_, i) => power[i] ?? '·'), o.p ?? [])], ...o, f: undefined, p: undefined });
        push({ f: [0], p: [0], say: 'The empty beginning has the hash 0. The power 0 of 31 is 1.', pseudoLine: 1, cppLine: [5, 6, 7] });
        let asks = 0;
        [...s].forEach((c, i) => {
          const full = front[i] * BASE + value(c);
          const next = full % M;
          const o = { active: [i], f: [i], say: `${c} is digit ${value(c)}. The beginning before it has the hash ${front[i]}.`, pseudoLine: [2, 3], cppLine: [8, 9] };
          if (asks < 1 && (i === 1 || n === 1)) {
            asks++;
            o.ask = ask(`What is the hash of "${s.slice(0, i + 1)}"?`, [next, `${front[i]} * 31 + ${value(c)}.`, true], [front[i] + value(c), 'The old number must move up one place first.'], [(front[i] + value(c)) * BASE, 'Multiply first, then add the new digit.'], [next + 1, 'Multiply by 31, then add the digit.'], [next + 2, 'Multiply by 31, then add the digit.']);
          }
          push(o);
          front.push(next);
          power.push((power[i] * BASE) % M);
          push({ active: [i], range: [0, i], f: [i + 1], p: [i + 1], say: `"${s.slice(0, i + 1)}": ${front[i]} * 31 + ${value(c)} = ${full}${full >= M ? `, and the rest modulo ${M} is ${next}` : ''}.`, pseudoLine: [3, 4], cppLine: [9, 10] });
        });
        const len = r - l + 1;
        const o = { range: [l, r], f: [l, r + 1], say: `Now the piece "${s.slice(l, r + 1)}", from place ${l} to place ${r}. It is the beginning with ${r + 1} ${r ? 'letters' : 'letter'} without the first ${l}.`, pseudoLine: 5, cppLine: 12, ask: ask('By which power is front[l] multiplied?', [`power[${len}] = ${power[len]}`, `The piece has ${len} ${len === 1 ? 'letter' : 'letters'}, so the part before it moves by ${len}.`, true], [`power[${len - 1}] = ${power[len - 1]}`, 'Count the letters of the piece once more.'], ...(len + 1 <= n ? [[`power[${len + 1}] = ${power[len + 1]}`, 'Count the letters of the piece once more.']] : []), ['none, just subtract', 'The part before it must move up first.']) };
        push(o);
        const raw = front[r + 1] - ((front[l] * power[len]) % M);
        const h = ((raw % M) + M) % M;
        push({ range: [l, r], f: [l, r + 1], p: [len], say: `${front[r + 1]} - ${front[l]} * ${power[len]}, modulo ${M}: ${raw}.${raw < 0 ? ` It is negative, so add ${M}: ${h}.` : ''}`, pseudoLine: raw < 0 ? [5, 6] : 5, cppLine: raw < 0 ? [12, 13] : 12 });
        push({ range: [l, r], say: `The hash of "${s.slice(l, r + 1)}" is ${h}. It is the same wherever this piece stands in the text.`, pseudoLine: 6, cppLine: 14, result: h });
        return steps;
      }
    }
  ],
  slips: [
    'Letting `a` count $0$. Then `a`, `aa` and `aaa` all get the hash $0$.',
    'Forgetting that the difference can be negative.',
    'Believing that equal hashes prove equal texts. If it must be certain, compare the letters as well.'
  ],
  quiz: [
    {
      q: 'What is the hash of `ab`, with $a = 1$ and $b = 2$?',
      choices: [
        { text: '$33$', why: '$1 \\cdot 31 + 2$.', right: true },
        { text: '$3$', why: 'That is only the sum of the letters.' },
        { text: '$63$', why: '$2 \\cdot 31 + 1$ is the hash of `ba`.' }
      ]
    },
    {
      q: 'You want to compare many pairs of pieces of one text. How long does each comparison take after the preparation?',
      choices: [
        { text: 'A fixed number of steps', why: 'Two hashes, each from one small calculation.', right: true },
        { text: 'As many steps as the pieces have letters', why: 'That is the slow way.' },
        { text: '$O(n)$', why: 'This is needed only once, to prepare.' }
      ]
    },
    {
      q: 'Why must two different texts sometimes have the same hash?',
      choices: [
        { text: 'There are more texts than numbers below $M$', why: 'So some texts have to share a number.', right: true },
        { text: 'Because $31$ is a prime number', why: 'This helps to spread the numbers well.' },
        { text: 'Only by a mistake in the program', why: 'It happens in every program that maps texts to few numbers.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ to prepare, $O(1)$ per piece',
    timeExplain: 'One step per letter first. After that each piece is one subtraction and one product.',
    space: '$O(n)$',
    spaceExplain: 'The hashes of the beginnings and the powers.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/hashing-in-strings-theory',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/hashing/string-hashing-rolling-hash'
  }
};
