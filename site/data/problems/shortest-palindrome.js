// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure shortest(s):',
  '  back = s turned around',
  '  t = s + "#" + back',
  '  lps = zeros, k = 0',
  '  for i from 1 to the end of t:',
  '    while k > 0 and t[i] != t[k]: k = lps[k - 1]',
  '    if t[i] = t[k]: k = k + 1',
  '    lps[i] = k',
  '  // k is now the length of the longest palindrome at the front of s',
  '  return the first (n - k) letters of back, then s'
];
const turn = (word) => [...word].reverse().join('');

export default {
  slug: 'shortest-palindrome',
  topic: 'advanced-strings',
  title: 'Shortest Palindrome',
  summary: 'Add letters in front of the text `s` until it is a palindrome, a word that reads the same backwards. You may add letters only at the front. What is the shortest palindrome you can get?',
  defaultInput: { s: 'abac' },
  extraInputs: [{ s: 'a' }, { s: 'aba' }, { s: 'abc' }, { s: 'aacec' }],
  makeInput() {
    return { s: Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => 'abc'[Math.floor(Math.random() * (2 + Math.floor(Math.random() * 2)))]).join('') };
  },
  expected({ s }) {
    for (let add = 0; ; add++) {
      const word = turn(s.slice(s.length - add)).slice(0, add) + s;
      if (word === turn(word)) return word;
    }
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 5000; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 14;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 3);',
    '    string want;',
    '    for (int add = 0; want.empty(); ++add) {',
    '      string tail = s.substr(n - add);',
    '      string word = string(tail.rbegin(), tail.rend()) + s;',
    '      if (word == string(word.rbegin(), word.rend())) want = word;',
    '    }',
    '    if (shortest(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Which part of the text need not be repeated? The one at the front that is a palindrome already. The longer it is, the fewer letters you add.',
    uses: [
      { title: 'Turning one task into another', detail: 'It is about palindromes, but the tool comes from searching words. Seeing such links is half the solution.' },
      { title: 'Mirrored data', detail: 'Some signals and codes are built so that they read the same from both sides.' }
    ]
  },
  story: {
    title: 'A mirror at the front',
    text: 'Put a mirror in front of the text `abac`. The part `aba` is its own mirror image, so it can stay in the middle. Only the `c` has no partner on the left, so you add a `c`: `cabac`. Hence you look for the longest palindrome at the front. Here is the trick: write the text, a separator, and then the text turned around: `abac#caba`. A part at the front that also stands at the very end is `aba`. And whatever stands at the front of the text and also at the end of its mirror image is a palindrome.'
  },
  guessFirst: {
    question: 'How many letters must you add to `abc`?',
    choices: ['$2$', '$3$', '$1$'],
    correctIndex: 0,
    explanation: 'Only `a` is a palindrome at the front. `c` and `b` need partners: `cbabc`.'
  },
  onlyOneNote: 'The plain way tries the beginnings from long to short and checks each one letter by letter. For long texts like `aaaa...ab` this takes $O(n^2)$.',
  approaches: [
    {
      id: 'lps-with-mirror',
      name: 'The text, a separator, and its mirror image',
      wasteful: null,
      idea: 'The longest palindrome at the front is the longest beginning of `s` that is also an ending of `s` turned around. The list `lps` finds it.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'string shortest(string s) {',
        '    string back(s.rbegin(), s.rend());',
        '    string t = s + "#" + back;',
        '    vector<int> lps(t.size(), 0);',
        '    int k = 0;',
        '    for (int i = 1; i < (int)t.size(); i++) {',
        '        while (k > 0 && t[i] != t[k]) k = lps[k - 1];',
        '        if (t[i] == t[k]) k++;',
        '        lps[i] = k;',
        '    }',
        '    return back.substr(0, s.size() - k) + s;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Which letters get no new partner in front?',
          answer: 'Those of the longest palindrome at the front of the text.',
          choices: [
            { text: 'The longest palindrome at the front', why: 'It stays in the middle. All letters behind it must be mirrored.', right: true },
            { text: 'The longest palindrome anywhere', why: 'What stands before it could not be mirrored, for you may add only at the front.' },
            { text: 'The first letter only', why: 'That is the worst case.' }
          ],
          code: ['find the longest palindrome at the front', 'put the rest, turned around, in front of the text'],
          added: [0, 1]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you find this palindrome with a walk over letters?',
          answer: 'Build the list `lps` for `s # back`.',
          choices: [
            { text: 'One walk over `s # back`, as in KMP', why: 'It finds beginnings that are also endings.', right: true },
            { text: 'One walk over `s` alone', why: 'Then you find beginnings that end in `s`, but not turned around.' },
            { text: 'One check for each beginning', why: 'This works, but costs $O(n^2)$.' }
          ],
          code: ['t = s + "#" + s turned around', 'for each place i of t: find lps[i]', 'the last number is the length of the palindrome at the front'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What do you do at each place $i$ of $t$?',
          answer: 'Fall back until the letter fits, and let the match grow.',
          choices: [
            { text: 'Compare `t[i]` with `t[k]`, fall back or grow', why: 'It is the loop you know from KMP.', right: true },
            { text: 'Compare `t[i]` with the last letter', why: 'The match is built from the front.' },
            { text: 'Start again at $k = 0$', why: 'Then shorter matches are lost.' }
          ],
          code: ['t = s + "#" + s turned around', 'for each place i of t:', '  while t[i] does not fit and k > 0: k = lps[k - 1]', '  if t[i] fits: k = k + 1', '  lps[i] = k', 'the last number is the length of the palindrome at the front'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does $k$ mean after the last letter?',
          answer: 'The length of the longest palindrome at the front of `s`.',
          choices: [
            { text: 'The length of the palindrome at the front', why: 'The first $k$ letters of `s` are the last $k$ letters of `back`.', right: true },
            { text: 'The number of letters to add', why: 'That is $n - k$.' },
            { text: 'The length of the answer', why: 'That is $n + (n - k)$.' }
          ],
          code: [...plan.slice(0, 9), '  return the missing letters, then s'],
          added: [0, 1, 3, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which letters are added?',
          answer: 'The last $n - k$ letters of `s`, turned around. These are the first $n - k$ of `back`.',
          choices: [
            { text: 'The first $n - k$ letters of `back`', why: '`back` begins with the last letter of `s`.', right: true },
            { text: 'The first $n - k$ letters of `s`', why: 'The letters at the end lack partners.' },
            { text: 'All of `back`', why: 'This gives a palindrome, but a longer one.' }
          ],
          code: plan,
          added: [9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the `#` good for?',
          answer: 'The match cannot run from `s` into `back`.',
          choices: [
            { text: 'It keeps the match from getting longer than `s`', why: 'For `aa`, the text `aaaa` would give $k = 3$.', right: true },
            { text: 'It marks the middle of the palindrome', why: 'It is never a part of the answer.' },
            { text: 'It could be left out', why: 'Try it with `aa`.' }
          ],
          code: plan,
          added: [2]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        const back = turn(s);
        const t = `${s}#${back}`;
        const items = [...t].map((val, id) => ({ id, val }));
        const lps = Array(t.length).fill('·');
        lps[0] = 0;
        let k = 0;
        const push = (o) => steps.push({ items, trays: [tray('lps', [...lps], o.l ?? [])], vars: { k }, ...o, l: undefined });
        push({ l: [0], say: `Write "${s}", then #, then "${back}", the text turned around. lps[0] is 0.`, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7, 8] });
        let asks = 0;
        for (let i = 1; i < t.length; i++) {
          let will = k;
          let falls = 0;
          while (will > 0 && t[i] !== t[will]) { will = lps[will - 1]; falls++; }
          const same = t[i] === t[will];
          if (same) will++;
          if (falls && asks < 1) {
            asks++;
            push({ active: [i], compare: [k], pointers: { i, k }, vars: { i, k }, say: `${k} ${k === 1 ? 'letter fits' : 'letters fit'} so far. Compare ${t[i]} at place ${i} with ${t[k]} at place ${k}.`, pseudoLine: [4, 5], cppLine: [9, 10], ask: ask('What do you do?', [`Fall back to k = ${lps[k - 1]}`, `The letters differ, and lps[${k - 1}] is ${lps[k - 1]}.`, true], [`Let k grow to ${k + 1}`, 'The letters differ.'], ['Stop here', 'All places of the text must be done.']) });
          }
          while (k > 0 && t[i] !== t[k]) {
            const old = k;
            k = lps[k - 1];
            push({ active: [i], compare: [k], pointers: { i, k }, vars: { i, k }, l: [old - 1], say: `${t[i]} at place ${i} differs from ${t[old]}. Fall back to k = lps[${old - 1}] = ${k}.`, pseudoLine: [4, 5], cppLine: [9, 10] });
          }
          const at = k;
          if (same) k++;
          lps[i] = k;
          push({ active: [i], compare: [at], pointers: { i }, vars: { i, k }, l: [i], say: same ? `${t[i]} at place ${i} equals ${t[at]} at place ${at}. lps[${i}] = ${k}.` : `${t[i]} at place ${i} differs from ${t[0]} at place 0. lps[${i}] = 0.`, pseudoLine: same ? [4, 6, 7] : [4, 5, 6, 7], cppLine: same ? [9, 11, 12] : [9, 10, 11, 12] });
        }
        const need = back.slice(0, n - k);
        const result = need + s;
        push({ range: [0, k - 1], l: [t.length - 1], say: `The last number is ${k}. So "${s.slice(0, k)}" is the longest palindrome at the front of "${s}".`, pseudoLine: 8, cppLine: 8, ask: ask('Which letters must be added in front?', [need ? `"${need}"` : 'none', need ? `"${s.slice(k)}" has no partners yet. Turn it around.` : 'The whole text is a palindrome already.', true], ...(need ? [[`"${back}"`, 'The palindrome at the front needs no new partners.']] : [[`"${back}"`, 'The text is a palindrome already.'], [`"${s[n - 1]}"`, 'The text is a palindrome already.']]), [`"${s.slice(k)}"`, 'The letters must be turned around.'], ['none', 'The text is no palindrome yet.'], [`"${need}${s[0]}"`, 'That is one letter too many.']) });
        push({ range: [0, k - 1], say: need ? `Put "${need}" in front: "${result}".` : `Nothing is missing. The answer is "${result}".`, pseudoLine: 9, cppLine: 14, result });
        return steps;
      }
    }
  ],
  slips: [
    'Adding letters at the end. Only the front is allowed.',
    'Looking for the longest palindrome anywhere in the text.',
    'Leaving out the separator. Then the match can get longer than the text itself.'
  ],
  quiz: [
    {
      q: 'What is the longest the answer can be for a text with $n$ letters?',
      choices: [
        { text: '$2n - 1$', why: 'The first letter alone is always a palindrome, so at most $n - 1$ letters are added.', right: true },
        { text: '$2n$', why: 'The first letter never needs a partner.' },
        { text: '$n + 1$', why: 'This is enough only in lucky cases.' }
      ]
    },
    {
      q: 'Why is a beginning of `s` that also ends `back` a palindrome?',
      choices: [
        { text: 'The end of `back` is the beginning of `s` turned around', why: 'If both are equal, the beginning reads the same in both directions.', right: true },
        { text: 'All beginnings are palindromes', why: 'Look at `ab`.' },
        { text: 'Because of the `#`', why: 'It only keeps the two parts from mixing.' }
      ]
    },
    {
      q: 'You may add letters only at the end instead. What changes?',
      choices: [
        { text: 'You need the longest palindrome at the end of the text', why: 'Use `back # s`, and add the rest behind the text.', right: true },
        { text: 'Nothing, the answer is the same', why: 'For `abac` you would get `abacaba`.' },
        { text: 'It cannot be done', why: 'It works in just the same way.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One walk over a text with $2n + 1$ letters.',
    space: '$O(n)$',
    spaceExplain: 'The longer text and one number for each of its places.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/shortest-palindrome',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/shortest-palindrome'
  }
};
