// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

const plan = [
  'procedure zValues(s):',
  '  z = n zeros, l = 0, r = 0     // s[l .. r - 1] equals the beginning of s',
  '  for i from 1 to n - 1:',
  '    if i < r:',
  '      z[i] = min(r - i, z[i - l])      // copy what is known',
  '    while i + z[i] < n and s[z[i]] = s[i + z[i]]:',
  '      z[i] = z[i] + 1                  // compare letters',
  '    if i + z[i] > r:',
  '      l = i, r = i + z[i]',
  '  return z'
];

export default {
  slug: 'z-function',
  topic: 'advanced-strings',
  title: 'Z function',
  summary: 'For each place $i$ of a text, `z[i]` tells how many letters from $i$ on agree with the beginning of the text. For `aabaab`, `z[3]` is $3$, for `aab` comes again there. Set `z[0]` to $0$. Find all these numbers without comparing the same letters again and again.',
  defaultInput: { s: 'aabaab' },
  extraInputs: [{ s: 'aaaa' }, { s: 'abc' }, { s: 'a' }, { s: 'ababa' }],
  makeInput() {
    const part = Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => 'ab'[Math.floor(Math.random() * 2)]).join('');
    const more = Array.from({ length: 2 }, () => 'abc'[Math.floor(Math.random() * 3)]).join('');
    return { s: (part + (Math.random() < 0.5 ? part : '') + more + part).slice(0, 8) };
  },
  expected({ s }) {
    return [...s].map((_, i) => {
      let k = 0;
      while (i && i + k < s.length && s[k] === s[i + k]) k++;
      return k;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 3000; ++t) {',
    '    string s;',
    '    int n = 1 + rand() % 30;',
    '    for (int i = 0; i < n; ++i) s += char(\'a\' + rand() % 2);',
    '    vector<int> want(n, 0);',
    '    for (int i = 1; i < n; ++i) while (i + want[i] < n && s[want[i]] == s[i + want[i]]) ++want[i];',
    '    if (zValues(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A text often repeats its own beginning. If you have seen a part before, why look at it letter by letter again?',
    uses: [
      { title: 'Finding a word', detail: 'Write the word, a sign that never occurs, and the text behind it. Wherever $z$ is as large as the word is long, there is a match.' },
      { title: 'Finding a pattern that repeats', detail: 'In `abcabcabc`, $z[3] = 6$ reaches the end of the text. So the text repeats every $3$ letters.' }
    ]
  },
  story: {
    title: 'The copy that knows the answers',
    text: 'You have found a stretch in the middle of the text that is a copy of its beginning. Now you come to a place inside this stretch. The same place exists at the beginning, and there you have noted already how far things agree. So copy that number. But be careful: you may trust the copy only up to its edge. What lies behind the edge you have never seen. If the number reaches the edge, go on comparing letter by letter from there. If not, it is right as it is.'
  },
  guessFirst: {
    question: 'What are the numbers for `aaaa`?',
    choices: ['$0, 3, 2, 1$', '$0, 1, 2, 3$', '$4, 4, 4, 4$'],
    correctIndex: 0,
    explanation: 'From place $1$ there are only $3$ letters left, and all agree. After that $2$, then $1$.'
  },
  onlyOneNote: 'The plain way compares anew at each place. For `aaaa...` this takes about $n^2 / 2$ steps, and here only about $2n$.',
  approaches: [
    {
      id: 'window-that-knows',
      name: 'Keep the copy that reaches furthest',
      wasteful: null,
      idea: 'Remember the stretch that equals the beginning and reaches furthest to the right. Inside it, copy old numbers. Compare letters only beyond its edge.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> zValues(string s) {',
        '    int n = s.size();',
        '    vector<int> z(n, 0);',
        '    int l = 0, r = 0;',
        '    for (int i = 1; i < n; i++) {',
        '        if (i < r) {',
        '            z[i] = min(r - i, z[i - l]);',
        '        }',
        '        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) {',
        '            z[i]++;',
        '        }',
        '        if (i + z[i] > r) {',
        '            l = i;',
        '            r = i + z[i];',
        '        }',
        '    }',
        '    return z;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What does `z[i]` compare?',
          answer: 'The text from place $i$ on with the text from its start.',
          choices: [
            { text: 'The text from $i$ on with its own beginning', why: 'Count the letters until the first difference.', right: true },
            { text: 'The letters before and after $i$', why: 'That would be about palindromes.' },
            { text: 'Letter $i$ with all others', why: 'It is about whole stretches.' }
          ],
          code: ['for each place: how long does the text agree with its beginning?'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Go through the places from $1$ to the end.',
          choices: [
            { text: 'One round for each place, starting at $1$', why: 'Place $0$ is the beginning itself.', right: true },
            { text: 'One round for each letter of the alphabet', why: 'It is about places.' },
            { text: 'One round for each length', why: 'The length comes out for each place.' }
          ],
          code: ['for i from 1 to n - 1:', '  find z[i]'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find `z[i]` if you know nothing yet?',
          answer: 'Compare letter by letter until two differ or the text is over.',
          choices: [
            { text: 'Compare `s[z[i]]` with `s[i + z[i]]` and count up', why: '`z[i]` is at the same time the number of letters that agree so far.', right: true },
            { text: 'Compare `s[i]` with `s[i + 1]`', why: 'These are neighbours, not the beginning.' },
            { text: 'Take `z[i - 1] - 1`', why: 'That is right in some texts only.' }
          ],
          code: ['for i from 1 to n - 1:', '  while the next letters agree: z[i] = z[i] + 1'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do $l$ and $r$ mark?',
          answer: 'The stretch that equals the beginning and reaches furthest to the right.',
          choices: [
            { text: 'The copy of the beginning that reaches furthest', why: 'Its letters are known already. $r$ is the first place behind it.', right: true },
            { text: 'The longest copy', why: 'What counts is how far it reaches, not how long it is.' },
            { text: 'The first and the last letter', why: 'They move with the walk.' }
          ],
          code: [plan[0], plan[1], plan[2], plan[5], plan[6], plan[7], plan[8], plan[9]],
          added: [0, 1, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why the smaller one of $r - i$ and `z[i - l]`?',
          answer: 'The copy is known only up to $r$.',
          choices: [
            { text: 'You know nothing about what comes from $r$ on', why: 'The number of the twin place may reach further than the edge.', right: true },
            { text: 'To keep the numbers small', why: 'They may be large. They must only be right.' },
            { text: 'So that the loop ends', why: 'It ends at the end of the text anyway.' }
          ],
          code: plan,
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What if `i + z[i]` reaches the end of the text?',
          answer: 'Then there is nothing more to compare. The loop must check this first.',
          choices: [
            { text: 'Stop there: check `i + z[i] < n` first', why: 'Otherwise you read behind the text.', right: true },
            { text: 'Start again at the front', why: 'The text is not a ring.' },
            { text: 'Set `z[i]` to $0$', why: 'All letters up to the end agree, and that counts.' }
          ],
          code: plan,
          added: [5]
        }
      ],
      generateSteps({ s }) {
        const steps = [];
        const n = s.length;
        const items = [...s].map((val, id) => ({ id, val }));
        const z = Array(n).fill(0);
        let [l, r] = [0, 0];
        let known = 0; // places whose number is final
        const push = (o) => steps.push({ items, trays: [tray('z', z.map((v, i) => (i <= known || i === o.i ? v : '·')), o.on ?? [])], vars: { l, r }, ...(r > l ? { range: [l, r - 1] } : {}), ...o, i: undefined, on: undefined });
        const first = { say: 'z[0] is 0. There is no copy of the beginning yet, so l and r are 0.', pseudoLine: 1, cppLine: [6, 7, 8] };
        if (n === 1) first.ask = ask('The text has one letter. What is the answer?', ['only z[0] = 0', 'There is no other place.', true], ['only z[0] = 1', 'z[0] is set to 0.'], ['nothing', 'Each place gets a number.']);
        push(first);
        let asks = 0;
        for (let i = 1; i < n; i++) {
          const inside = i < r;
          let k = inside ? Math.min(r - i, z[i - l]) : 0;
          const o = { i, active: [i], pointers: { i }, say: inside ? `Place ${i} lies in the copy. Its twin at the beginning is place ${i - l}, with z = ${z[i - l]}. The copy goes on for ${r - i} more.` : `Place ${i} lies in no copy. Compare from the start.`, pseudoLine: [2, 3], cppLine: [9, 10] };
          let real = 0;
          while (i + real < n && s[real] === s[i + real]) real++;
          if (inside && asks < 2) {
            asks++;
            o.ask = ask(`Which number may you copy to z[${i}]?`, [k, `The smaller one of ${z[i - l]} and ${r - i}.`, true], [Math.max(r - i, z[i - l]), 'The copy is known only up to its edge, and the twin tells how far it agrees.'], [k + 1, 'Take the smaller one of the two numbers.'], [k + 2, 'Take the smaller one of the two numbers.']);
          } else if ((asks < 1 && i === n - 1) || (asks === 2 && real > k)) {
            asks++;
            o.ask = ask(`What will z[${i}] be in the end?`, [real, `So many letters from place ${i} on agree with the beginning.`, true], [real + 1, 'Compare with the beginning, letter by letter.'], [n - i + 1, 'So many letters are not even left.'], [real + 2, 'Compare with the beginning, letter by letter.']);
          }
          push(o);
          z[i] = k;
          if (inside) push({ i, on: [i, i - l], active: [i], pointers: { i }, say: `Copy: z[${i}] = ${k}.`, pseudoLine: 4, cppLine: 11 });
          while (i + k < n && s[k] === s[i + k]) {
            z[i] = k + 1;
            push({ i, on: [i], active: [i + k], compare: [k], pointers: { i }, say: `${s[k]} at place ${k} equals ${s[i + k]} at place ${i + k}. z[${i}] is now ${k + 1}.`, pseudoLine: [5, 6], cppLine: [13, 14] });
            k++;
          }
          known = i;
          const why = i + k >= n ? 'The text is over.' : `${s[k]} at place ${k} differs from ${s[i + k]} at place ${i + k}.`;
          const wider = i + k > r;
          if (wider) [l, r] = [i, i + k];
          push({ on: [i], ...(i + k < n ? { compare: [k, i + k] } : {}), pointers: { i }, say: `${why} z[${i}] stays ${k}. ${wider ? 'This copy reaches further than the old one. Keep it.' : 'The copy that reaches furthest stays.'}`, pseudoLine: wider ? [5, 7, 8] : [5, 7], cppLine: wider ? [13, 16, 17, 18] : [13, 16] });
        }
        push({ range: undefined, say: `All places are done: ${z.join(', ')}.`, pseudoLine: 9, cppLine: 21, result: [...z] });
        return steps;
      }
    }
  ],
  slips: [
    'Copying the number of the twin without looking at the edge of the copy.',
    'Comparing from the start at each place. Then the method has no gain.',
    'Changing $l$ and $r$ when the new copy does not reach further.'
  ],
  quiz: [
    {
      q: 'You look for `ab` in `cabab` and build `ab#cabab`. What do you look for in $z$?',
      choices: [
        { text: 'The places with $z = 2$', why: 'There two letters agree with the beginning, and this is the word.', right: true },
        { text: 'The places with $z = 0$', why: 'There nothing agrees.' },
        { text: 'The largest number of all', why: 'All matches have the same number, the length of the word.' }
      ]
    },
    {
      q: 'What is the `#` in this text good for?',
      choices: [
        { text: 'No $z$ can get larger than the word is long', why: 'It occurs nowhere else, so each match stops there.', right: true },
        { text: 'It makes the text easier to read', why: 'It has a real job.' },
        { text: 'It marks the matches', why: 'The matches are found in the numbers.' }
      ]
    },
    {
      q: 'Why is the time $O(n)$, although there is a loop in a loop?',
      choices: [
        { text: 'Each comparison that succeeds moves $r$ to the right', why: '$r$ moves at most $n$ times, and each place has at most one comparison that fails.', right: true },
        { text: 'The inner loop runs at most twice', why: 'It can run long at some places.' },
        { text: 'The texts are short', why: 'It holds for texts of any length.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The right edge only moves forward, at most $n$ places in all.',
    space: '$O(n)$',
    spaceExplain: 'One number for each place.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/z-function',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/z-function'
  }
};
