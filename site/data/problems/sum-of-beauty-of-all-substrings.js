// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure beautySum(s):',
  '  total = 0',
  '  for i from 0 to n - 1:',
  '    count = no letters',
  '    for j from i to n - 1:',
  '      count[s[j]] = count[s[j]] + 1',
  '      most = largest number in count',
  '      least = smallest number in count, zeros left out',
  '      total = total + most - least',
  '  return total'
];

export default {
  slug: 'sum-of-beauty-of-all-substrings',
  topic: 'strings',
  title: 'Sum of Beauty of All Substrings',
  summary: 'The beauty of a piece of text is the count of its most frequent letter minus the count of its least frequent letter. Letters that are not in the piece do not count. Add up the beauty of all pieces.',
  defaultInput: { s: 'aabca' },
  extraInputs: [{ s: 'a' }, { s: 'aaa' }, { s: 'abab' }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 2);
    return { s: Array.from({ length: n }, () => 'abc'[Math.floor(Math.random() * 3)]).join('') };
  },
  expected({ s }) {
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j <= s.length; j++) {
        const counts = [...new Set(s.slice(i, j))].map((c) => s.slice(i, j).split(c).length - 1);
        total += Math.max(...counts) - Math.min(...counts);
      }
    }
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  for (int t = 0; t < 800; ++t) {',
    '    string s;',
    "    for (int i = rand() % 14; i > 0; --i) s += char('a' + rand() % 5);",
    '    int n = s.size(), want = 0;',
    '    for (int i = 0; i < n; ++i) for (int j = i; j < n; ++j) {',
    '      map<char, int> c;',
    '      for (int k = i; k <= j; ++k) c[s[k]]++;',
    '      int hi = 0, lo = 99;',
    '      for (auto& p : c) { hi = max(hi, p.second); lo = min(lo, p.second); }',
    '      want += hi - lo;',
    '    }',
    '    if (beautySum(s) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Counting letters from scratch for each piece is slow. The piece before differs by only one letter.',
    uses: [
      { title: 'Carry the count along', detail: 'When something grows by one part, update the count instead of starting over.' },
      { title: 'Text statistics', detail: 'How evenly letters are spread helps to tell languages and codes apart.' }
    ]
  },
  story: {
    title: 'A growing pile of letters',
    text: 'Fix the first letter of the piece. Put it on a pile of its kind. Then take the next letter and put it on its pile, and so on. After each letter you have the piles of one more piece. Its beauty is the height of the tallest pile minus the height of the lowest one that exists. With $26$ kinds of letters, looking at all piles is quick.'
  },
  guessFirst: {
    question: 'What is the beauty of `abaac`?',
    choices: ['$3$', '$2$', '$1$'],
    correctIndex: 1,
    explanation: 'The letter `a` appears $3$ times, `b` and `c` once each: $3 - 1 = 2$.'
  },
  onlyOneNote: 'Counting anew for each piece gives the same sum but reads the letters inside again and again. Here the count grows with the piece.',
  approaches: [
    {
      id: 'grow-the-count',
      name: 'Grow the piece and its count',
      wasteful: null,
      idea: 'For each start, make the piece longer letter by letter. Update the count of one letter and look for the largest and smallest count.',
      hasCallStack: false,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int beautySum(const string& s) {',
        '    int n = s.size();',
        '    int total = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        vector<int> count(26, 0);',
        '        for (int j = i; j < n; j++) {',
        "            count[s[j] - 'a']++;",
        '            int most = 0;',
        '            int least = n;',
        '            for (int x : count) {',
        '                if (x > 0) {',
        '                    most = max(most, x);',
        '                    least = min(least, x);',
        '                }',
        '            }',
        '            total += most - least;',
        '        }',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you need to know about a piece?',
          answer: 'How often each of its letters appears.',
          choices: [
            { text: 'The count of each letter in it', why: 'The largest and smallest of these counts give the beauty.', right: true },
            { text: 'How many different letters it has', why: 'Their numbers are asked, not their variety.' },
            { text: 'The order of its letters', why: 'Mixing the letters does not change the beauty.' }
          ],
          code: ['add up largest count - smallest count over all pieces'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each start, let the piece grow to the end of the text.',
          choices: [
            { text: 'Each start, then each end', why: 'So each piece is met once.', right: true },
            { text: 'Each letter of the alphabet', why: 'That happens only inside, for one piece.' },
            { text: 'Each length once', why: 'There are many pieces of one length.' }
          ],
          code: ['for each start i:', '  for each end j from i on: add the beauty of the piece'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The piece grows by one letter. What do you update?',
          answer: 'Only the count of this letter.',
          choices: [
            { text: 'One count', why: 'All other counts stay the same.', right: true },
            { text: 'All counts, from the start of the piece', why: 'That would read old letters again.' },
            { text: 'Nothing, the beauty stays', why: 'The new letter can change it.' }
          ],
          code: ['for each start i:', '  empty the counts', '  for each end j from i on:', '    count s[j]', '    add largest count - smallest count'],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'When do the counts begin at zero again?',
          answer: 'With each new start.',
          choices: [
            { text: 'For each new `i`', why: 'A new row of pieces begins.', right: true },
            { text: 'For each new `j`', why: 'Then the earlier letters of the piece would be lost.' },
            { text: 'Never', why: 'Letters before the start would be counted too.' }
          ],
          code: [...plan.slice(0, 6), '      add the largest minus the smallest count', '  return total'],
          added: [1, 3, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which counts must be left out for the smallest one?',
          answer: 'Those that are $0$.',
          choices: [
            { text: 'Counts of $0$', why: 'These letters are not in the piece.', right: true },
            { text: 'Counts of $1$', why: 'A letter that appears once is in the piece.' },
            { text: 'None', why: 'Then the smallest would nearly always be $0$.' }
          ],
          code: plan,
          added: [6, 7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the beauty of a piece with only one kind of letter?',
          answer: '$0$. Its count is the largest and the smallest at once.',
          choices: [
            { text: '$0$', why: 'Both numbers are the same.', right: true },
            { text: 'The length of the piece', why: 'The smallest count is not $0$, it is the same as the largest.' },
            { text: '$1$', why: 'Nothing is left after subtracting.' }
          ],
          code: plan,
          added: [1, 9]
        }
      ],
      generateSteps({ s }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        let count = new Map();
        let [total, asks] = [0, 0];
        const push = (key, o) => steps.push({ items, trays: [{ label: 'count', items: [...count].map(([c, v]) => ({ id: c, val: `${c}: ${v}` })), active: key ? [[...count.keys()].indexOf(key)] : [] }], vars: { total }, ...o });
        push('', { say: 'The sum begins at 0.', pseudoLine: 1, cppLine: [6, 7] });
        for (let i = 0; i < n; i++) {
          count = new Map();
          for (let j = i; j < n; j++) {
            count.set(s[j], (count.get(s[j]) ?? 0) + 1);
            const at = { active: [j], range: [i, j], pointers: i === j ? { i } : { i, j } };
            const [most, least] = [Math.max(...count.values()), Math.min(...count.values())];
            const o = { say: `Add "${s[j]}". The piece is "${s.slice(i, j + 1)}".`, ...at, pseudoLine: i === j ? [3, 4, 5] : [4, 5], cppLine: i === j ? [9, 10, 11] : [10, 11] };
            if (asks < 3 && (j > i + 1 || n < 3)) {
              asks++;
              o.ask = ask(`In "${s.slice(i, j + 1)}", what are the largest and the smallest count?`,
                [`${most} and ${least}`, 'Only letters of the piece count.', true],
                [`${most} and 0`, 'Letters that are missing in the piece do not count.'],
                [`${most + 1} and ${least}`, `The largest count is only ${most}.`]);
            }
            push(s[j], o);
            total += most - least;
            push(s[j], { say: `${most} - ${least} = ${most - least}. The sum is ${total}.`, ...at, pseudoLine: [6, 7, 8], cppLine: [12, 13, 14, 15, 16, 17, 20] });
          }
        }
        push('', { say: `All pieces together have the beauty ${total}.`, pseudoLine: 9, cppLine: 23, result: total });
        return steps;
      }
    }
  ],
  slips: [
    'Letting counts of $0$ be the smallest.',
    'Not emptying the counts when a new start begins.',
    'Counting the letters of each piece from scratch.'
  ],
  quiz: [
    {
      q: 'What is the beauty of `abcabc`?',
      choices: [
        { text: '$0$', why: 'Each letter appears twice.', right: true },
        { text: '$2$', why: 'The smallest count is also $2$.' },
        { text: '$6$', why: 'That is its length.' }
      ]
    },
    {
      q: 'What is the shortest piece whose beauty is more than $0$?',
      choices: [
        { text: 'Three letters', why: 'One letter twice and another one once, like `aab`.', right: true },
        { text: 'Two letters', why: '`ab` gives $1 - 1$ and `aa` gives $2 - 2$.' },
        { text: 'One letter', why: 'One count minus itself is $0$.' }
      ]
    },
    {
      q: 'The text has $n$ letters. How many pieces are looked at?',
      choices: [
        { text: '$n(n + 1) / 2$', why: 'The first start has $n$ pieces, the next $n - 1$, and so on.', right: true },
        { text: '$n$', why: 'That is only the number of starts.' },
        { text: '$26n$', why: '$26$ is the work for one piece.' }
      ]
    }
  ],
  cost: {
    time: '$O(26 \\cdot n^2)$',
    timeExplain: 'About $n^2 / 2$ pieces, and for each one a look at $26$ counts.',
    space: '$O(26)$',
    spaceExplain: 'One count for each letter of the alphabet.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sum-of-beauty-of-all-substrings',
    blog: null
  }
};
