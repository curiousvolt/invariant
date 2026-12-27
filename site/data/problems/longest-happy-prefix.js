// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure happyPrefix(s):',
  '  lps = n zeros, k = 0',
  '  for i from 1 to n - 1:',
  '    while k > 0 and s[i] != s[k]:',
  '      k = lps[k - 1]',
  '    if s[i] = s[k]:',
  '      k = k + 1',
  '    lps[i] = k',
  '  return the first lps[n - 1] letters of s'
];

export default {
  slug: 'longest-happy-prefix',
  topic: 'advanced-strings',
  title: 'Longest happy prefix',
  summary: 'A happy prefix is a beginning of the text `s` that is also its ending, but not the whole text. Beginning and ending may overlap. Find the longest one. If there is none, the answer is the empty text.',
  defaultInput: { s: 'aabaaab' },
  extraInputs: [{ s: 'a' }, { s: 'abc' }, { s: 'aaaa' }, { s: 'abab' }],
  makeInput() {
    const part = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    const more = Array.from({ length: 1 + Math.floor(Math.random() * 2) }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
    return { s: Math.random() < 0.7 ? part + more + part : part + more };
  },
  expected({ s }) {
    for (let k = s.length - 1; k > 0; k--) if (s.slice(0, k) === s.slice(s.length - k)) return s.slice(0, k);
    return '';
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 5000; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 25;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 2);',
    '    string want;',
    '    for (int k = 1; k < n; ++k) if (s.substr(0, k) == s.substr(n - k)) want = s.substr(0, k);',
    '    if (happyPrefix(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"onion" begins and ends with "on". How do you find the longest such part in a very long text?',
    uses: [
      { title: 'Joining pieces', detail: 'Two copies of a text can be laid over each other at this part. That gives the shortest text in which both occur.' },
      { title: 'Repeating patterns', detail: 'If the happy prefix is long, the text repeats itself. Its length tells how often.' }
    ]
  },
  story: {
    title: 'Growing the match',
    text: 'You read the text letter by letter and always know: "The last $k$ letters are the same as the first $k$ letters." Now a new letter comes. Is it the same as the next letter of the beginning? Then the match grows by one. If not, you look for a shorter match. You need not guess: the match itself begins and ends with something, and you wrote down how long that is. So you fall back to this length and try again. After the last letter, the match is the answer.'
  },
  guessFirst: {
    question: 'What is the longest happy prefix of `aaaa`?',
    choices: ['`aaa`', '`aaaa`', '`aa`'],
    correctIndex: 0,
    explanation: 'The whole text does not count, but beginning and ending may overlap.'
  },
  onlyOneNote: 'You can also compare the hashes of the beginning and the ending for each length. That takes $O(n)$ as well, but equal hashes can be chance.',
  approaches: [
    {
      id: 'last-lps',
      name: 'The last number of the lps list',
      wasteful: null,
      idea: 'For each place, find the longest beginning that also ends there. The number at the last place is the length of the answer.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'string happyPrefix(string s) {',
        '    int n = s.size();',
        '    vector<int> lps(n, 0);',
        '    int k = 0;',
        '    for (int i = 1; i < n; i++) {',
        '        while (k > 0 && s[i] != s[k]) {',
        '            k = lps[k - 1];',
        '        }',
        '        if (s[i] == s[k]) {',
        '            k++;',
        '        }',
        '        lps[i] = k;',
        '    }',
        '    return s.substr(0, lps[n - 1]);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you look for?',
          answer: 'The longest part that stands at the beginning and at the end.',
          choices: [
            { text: 'The longest beginning that is also an ending', why: 'Only the whole text itself is not allowed.', right: true },
            { text: 'The longest palindrome', why: 'The part need not read the same backwards.' },
            { text: 'The part that comes most often', why: 'It must stand at both ends.' }
          ],
          code: ['find the longest beginning that is also the ending'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which question do you answer for each place $i$?',
          answer: 'How long is the longest beginning that also ends at $i$?',
          choices: [
            { text: 'The same question for the text up to $i$', why: 'At the last place it is the question of the task.', right: true },
            { text: 'Whether $s[i]$ is the first letter', why: 'One letter alone is not enough.' },
            { text: 'How often $s[i]$ has come', why: 'Counts do not help here.' }
          ],
          code: ['for i from 1 to n - 1:', '  lps[i] = longest beginning that also ends at i', 'the answer has lps[n - 1] letters'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The match has $k$ letters. Which letter must the new one be equal to?',
          answer: 'To $s[k]$, the next letter of the beginning.',
          choices: [
            { text: '$s[k]$', why: 'The first $k$ letters are at places $0$ to $k - 1$.', right: true },
            { text: '$s[k - 1]$', why: 'This one belongs to the match already.' },
            { text: '$s[i - 1]$', why: 'That is its neighbour, which plays no role.' }
          ],
          code: ['for i from 1 to n - 1:', '  if s[i] = s[k]: k = k + 1', '  lps[i] = k', 'the answer has lps[n - 1] letters'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why do you keep all numbers and not only the last one?',
          answer: 'You need the old ones to fall back.',
          choices: [
            { text: 'To know where to fall back to', why: 'The match of $k$ letters has a shorter match in it: `lps[k - 1]`.', right: true },
            { text: 'To print them', why: 'Only one text is asked for.' },
            { text: 'To count the letters', why: 'The length of the text is known.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[5], plan[6], plan[7], plan[8]],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The new letter does not fit. What do you do?',
          answer: 'Fall back to the next shorter match and compare again.',
          choices: [
            { text: '`k = lps[k - 1]`, and compare again', why: 'This is the longest shorter match, so none is skipped.', right: true },
            { text: '`k = 0` at once', why: 'A shorter match could still go on.' },
            { text: '`k = k - 1`', why: 'One letter less need not be a match.' }
          ],
          code: plan,
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does the loop start at $1$?',
          answer: 'At place $0$ the only beginning is the whole piece, and that does not count.',
          choices: [
            { text: '`lps[0]` is always $0$', why: 'Otherwise the text would be compared with itself at the same place.', right: true },
            { text: 'The first letter is not important', why: 'It is compared with again and again.' },
            { text: 'To save one step', why: 'With a start at $0$ all numbers would be wrong.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        const items = [...s].map((val, id) => ({ id, val }));
        const lps = Array(n).fill('·');
        lps[0] = 0;
        let k = 0;
        const push = (o) => steps.push({ items, trays: [tray('lps', [...lps], o.l ?? [])], vars: { k }, ...o, l: undefined });
        const first = { l: [0], say: 'lps[0] is 0. The whole piece never counts.', pseudoLine: 1, cppLine: [5, 6, 7] };
        if (n === 1) first.ask = ask('The text has one letter. What is the answer?', ['The empty text', 'The only beginning is the whole text, and this does not count.', true], [`"${s}"`, 'The whole text does not count.'], [`"${s}${s}"`, 'The text has only one letter.']);
        push(first);
        let asks = 0;
        for (let i = 1; i < n; i++) {
          let will = k;
          while (will > 0 && s[i] !== s[will]) will = lps[will - 1];
          if (s[i] === s[will]) will++;
          const o = { active: [i], compare: [k], pointers: { i, k }, vars: { i, k }, say: `${k ? `"${s.slice(0, k)}" fits so far. ` : ''}Compare ${s[i]} at place ${i} with ${s[k]} at place ${k}.`, pseudoLine: [2, 3, 5], cppLine: [8, 9, 12] };
          if (asks < 3 && ((k > 0 && s[i] !== s[k] && asks < 2) || i === n - 1)) {
            asks++;
            o.ask = ask(`What will lps[${i}] be?`, [will, s[i] === s[k] ? 'The letters agree, so the match grows by one.' : will ? 'Fall back to a shorter match, and there the letter fits.' : 'Even after falling back it does not fit.', true], [s[i] === s[k] ? k : k + 1, s[i] === s[k] ? 'The letters agree.' : 'The letters differ, so the match cannot grow.'], [0, 'A shorter match is left.'], [will + 1, 'Compare the beginning with the ending at this place.'], [will + 2, 'Compare the beginning with the ending at this place.']);
          }
          push(o);
          while (k > 0 && s[i] !== s[k]) {
            const old = k;
            k = lps[k - 1];
            push({ active: [i], compare: [k], pointers: { i, k }, vars: { i, k }, l: [old - 1], say: `They differ. Fall back to k = lps[${old - 1}] = ${k}, and compare ${s[i]} with ${s[k]}.`, pseudoLine: [3, 4], cppLine: [9, 10] });
          }
          const same = s[i] === s[k];
          if (same) k++;
          lps[i] = k;
          push({ active: [i], pointers: { i }, vars: { i, k }, l: [i], say: same ? `They agree. "${s.slice(0, k)}" is a beginning and ends here. lps[${i}] = ${k}.` : `They differ. No beginning ends here. lps[${i}] = 0.`, pseudoLine: same ? [5, 6, 7] : [5, 7], cppLine: same ? [12, 13, 15] : [12, 15] });
        }
        const result = s.slice(0, lps[n - 1]);
        push({ l: [n - 1], found: items.slice(0, result.length).map((x) => x.id), say: result ? `The last number is ${result.length}. The longest happy prefix is "${result}".` : 'The last number is 0. The answer is the empty text.', pseudoLine: 8, cppLine: 17, result });
        return steps;
      }
    }
  ],
  slips: [
    'Allowing the whole text as an answer.',
    'Forbidding that beginning and ending overlap. In `aaaa` they do.',
    'Falling back to $0$ at once. In `aabaaab` the match at the last places would be missed.'
  ],
  quiz: [
    {
      q: 'What is the answer for `level`?',
      choices: [
        { text: '`l`', why: '`le` is not `el`, so only one letter fits.', right: true },
        { text: '`level`', why: 'The whole text does not count.' },
        { text: '`le`', why: 'The text ends with `el`.' }
      ]
    },
    {
      q: 'All happy prefixes of a text are asked for, not only the longest. How do you get them?',
      choices: [
        { text: 'Go from $k$ to `lps[k - 1]` until you reach $0$', why: 'Each shorter one is a happy prefix of the longer one.', right: true },
        { text: 'Take all numbers of `lps`', why: 'Most of them belong to other places in the text.' },
        { text: 'Take off one letter again and again', why: 'What is left need not be an ending.' }
      ]
    },
    {
      q: 'The plain way tries each length and compares letter by letter. What does it cost?',
      choices: [
        { text: '$O(n^2)$', why: 'Up to $n$ lengths with up to $n$ comparisons.', right: true },
        { text: '$O(n)$', why: 'This is what `lps` gives.' },
        { text: '$O(\\log n)$', why: 'You cannot find it without reading the text.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: '$k$ grows at most $n$ times, so it can fall at most $n$ times.',
    space: '$O(n)$',
    spaceExplain: 'One number for each place.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-happy-prefix',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/longest-happy-prefix'
  }
};
