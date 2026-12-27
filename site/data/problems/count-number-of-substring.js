// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const say = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const slow = [
  'procedure exactly(s, k):',
  '  total = 0',
  '  for i from 0 to n - 1:',
  '    seen = empty set',
  '    for j from i to n - 1:',
  '      add s[j] to seen',
  '      if size of seen == k:',
  '        total = total + 1',
  '      else if size of seen > k:',
  '        break',
  '  return total'
];

const fast = [
  'procedure atMost(s, k):',
  '  if k == 0:',
  '    return 0',
  '  total = 0, left = 0, kinds = 0',
  '  for right from 0 to n - 1:',
  '    count[s[right]] = count[s[right]] + 1',
  '    if count[s[right]] == 1:',
  '      kinds = kinds + 1',
  '    while kinds > k:',
  '      count[s[left]] = count[s[left]] - 1',
  '      if count[s[left]] == 0:',
  '        kinds = kinds - 1',
  '      left = left + 1',
  '    total = total + right - left + 1',
  '  return total',
  'procedure exactly(s, k):',
  '  return atMost(s, k) - atMost(s, k - 1)'
];

export default {
  slug: 'count-number-of-substring',
  topic: 'strings',
  title: 'Count Number of Substrings',
  summary: 'A piece of a text is a run of letters without gaps. How many pieces contain exactly $k$ different letters? Equal pieces at different places count separately.',
  defaultInput: { s: 'pqpqs', k: 2 },
  extraInputs: [{ s: 'aaa', k: 1 }, { s: 'abc', k: 3 }, { s: 'ab', k: 3 }],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 2);
    return { s: Array.from({ length: n }, () => 'abcd'[Math.floor(Math.random() * 4)]).join(''), k: 1 + Math.floor(Math.random() * 3) };
  },
  expected({ s, k }) {
    let total = 0;
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) if (new Set(s.slice(i, j)).size === k) total++;
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 1500; ++t) {',
    '    int n = rand() % 14, k = 1 + rand() % 5, want = 0;',
    '    string s;',
    "    for (int i = 0; i < n; ++i) s += char('a' + rand() % 5);",
    '    for (int i = 0; i < n; ++i) for (int j = i; j < n; ++j) want += set<char>(s.begin() + i, s.begin() + j + 1).size() == (size_t)k;',
    '    if (exactly(s, k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: '"Exactly two" is awkward to count. "At most two" is easy. And the first can be had from the second.',
    uses: [
      { title: 'Turn "exactly" into "at most"', detail: 'Whoever counts exactly $k$ of something can often take "at most $k$" minus "at most $k - 1$".' },
      { title: 'Variety', detail: 'In how many stretches of days did a shop sell exactly three kinds of goods?' }
    ]
  },
  story: {
    title: 'Two easy counts instead of one hard one',
    text: 'Count all pieces with at most $2$ different letters. Among them are those with only one letter, and you do not want them. So count the pieces with at most $1$ letter as well and take them away. What is left has exactly $2$. Counting "at most" is easy with a window: for each right end, push the left end on until the window is allowed. Then every start from there on gives an allowed piece.'
  },
  guessFirst: {
    question: '$12$ pieces have at most $3$ different letters, $9$ have at most $2$. How many have exactly $3$?',
    choices: ['$3$', '$12$', '$21$'],
    correctIndex: 0,
    explanation: 'Of the $12$ pieces, $9$ have fewer than $3$ letters. That leaves $3$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'try-every-start',
      name: 'Try every start',
      wasteful: null,
      idea: 'For each start, make the piece longer letter by letter and keep the set of its letters. Count when the set has $k$ letters, stop when it has more.',
      hasCallStack: false,
      pseudo: slow,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int exactly(const string& s, int k) {',
        '    int n = s.size();',
        '    int total = 0;',
        '    for (int i = 0; i < n; i++) {',
        '        vector<bool> seen(26, false);',
        '        int kinds = 0;',
        '        for (int j = i; j < n; j++) {',
        "            if (!seen[s[j] - 'a']) {",
        "                seen[s[j] - 'a'] = true;",
        '                kinds++;',
        '            }',
        '            if (kinds == k) {',
        '                total++;',
        '            } else if (kinds > k) {',
        '                break;',
        '            }',
        '        }',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What must you know about a piece?',
          answer: 'How many different letters it has.',
          choices: [
            { text: 'The number of different letters', why: 'It is compared with $k$.', right: true },
            { text: 'Its length', why: 'A long piece can have few different letters.' },
            { text: 'Its first and last letter', why: 'The letters between them count as well.' }
          ],
          code: ['count the pieces with exactly k different letters'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'For each start, try every end.',
          choices: [
            { text: 'Every start with every end behind it', why: 'A piece is fixed by its two ends.', right: true },
            { text: 'Every pair of letters of the alphabet', why: 'Pieces are places in the text, not sets of letters.' },
            { text: 'Every length once', why: 'Each length has many pieces.' }
          ],
          code: ['for each start i:', '  for each end j from i on: look at the piece'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The piece grows by one letter. What do you do?',
          answer: 'Add the letter to the set and look at its size.',
          choices: [
            { text: 'Put the letter into the set', why: 'The rest of the piece is already in it.', right: true },
            { text: 'Go through the whole piece again', why: 'Only one letter is new.' },
            { text: 'Empty the set', why: 'That is right only for a new start.' }
          ],
          code: ['for each start i:', '  seen = empty', '  for each end j from i on:', '    add s[j] to seen; count the piece if seen has k letters'],
          added: [1, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'The letters of the present piece and the total.',
          choices: [
            { text: '`seen` and `total`', why: 'The set belongs to one start, the total to all.', right: true },
            { text: 'All pieces that were counted', why: 'Only their number is asked.' },
            { text: 'How often each letter appears', why: 'For this question it is enough that it appears.' }
          ],
          code: [...slow.slice(0, 6), '      size k: count it; more: stop', '  return total'],
          added: [1, 3, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'The set has more than $k$ letters. What now?',
          answer: 'Stop with this start.',
          choices: [
            { text: 'Leave the inner loop', why: 'A longer piece never has fewer different letters.', right: true },
            { text: 'Go on, it may become fewer again', why: 'Letters are only added.' },
            { text: 'Stop altogether', why: 'Other starts can still give pieces.' }
          ],
          code: slow,
          added: [6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text has fewer than $k$ different letters. What is returned?',
          answer: '$0$. No set ever reaches size $k$.',
          choices: [
            { text: '$0$', why: 'Nothing is counted.', right: true },
            { text: '$1$, the whole text', why: 'It has too few letters.' },
            { text: '$-1$', why: 'A count of zero is a proper answer.' }
          ],
          code: slow,
          added: [1, 10]
        }
      ],
      generateSteps({ s, k }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        let total = 0;
        let asks = 0;
        let seen = [];
        const push = (o) => steps.push({ items, trays: [{ label: 'seen', items: seen.map((c) => ({ id: c, val: c })), active: [] }], vars: { k, total }, ...o });
        push({ say: `Count the pieces with exactly ${say(k, 'letter', 'different letters')}.`, pseudoLine: 1, cppLine: [5, 6] });
        for (let i = 0; i < n; i++) {
          seen = [];
          for (let j = i; j < n; j++) {
            if (!seen.includes(s[j])) seen.push(s[j]);
            const at = { range: [i, j], active: [j], pointers: i === j ? { i } : { i, j } };
            const d = seen.length;
            if (asks < 3 && (j > i || k === 1)) {
              asks++;
              push({ say: `The piece "${s.slice(i, j + 1)}" has ${say(d, 'letter', 'different letters')}.`, ...at, pseudoLine: [4, 5], cppLine: [10, 11, 12, 13],
                ask: ask(`The piece has ${say(d, 'letter', 'different letters')} and k is ${k}. What do you do?`,
                  ['Count it', d === k ? 'It has exactly as many as asked.' : 'The number does not fit.', d === k],
                  ['Do not count it, but make it longer', d < k ? 'A longer piece can have more letters.' : d > k ? 'A longer piece cannot have fewer.' : 'It fits already.', d < k],
                  ['Stop with this start', d > k ? 'Longer pieces have at least as many letters.' : 'Longer pieces can still fit.', d > k]) });
            }
            if (d === k) {
              total++;
              push({ say: `"${s.slice(i, j + 1)}" has exactly ${k}. That makes ${total}.`, ...at, pseudoLine: [6, 7], cppLine: [15, 16] });
            } else if (d > k) {
              push({ say: `"${s.slice(i, j + 1)}" has ${d}, too many. Go to the next start.`, ...at, pseudoLine: [8, 9], cppLine: [17, 18] });
              break;
            } else push({ say: `"${s.slice(i, j + 1)}" has only ${d}. Go on.`, ...at, pseudoLine: [4, 5], cppLine: [10, 11, 12, 13] });
          }
        }
        seen = [];
        push({ say: `${say(total, 'piece has', 'pieces have')} exactly ${k}.`, pseudoLine: 10, cppLine: 22, result: total });
        return steps;
      }
    },
    {
      id: 'at-most-minus-at-most',
      name: 'At most $k$ minus at most $k - 1$',
      wasteful: 'Every start reads the text behind it again, although neighbouring starts have nearly the same pieces.',
      idea: 'Count the pieces with at most $k$ letters and with at most $k - 1$ letters, each with one window. The difference is the answer.',
      hasCallStack: false,
      pseudo: fast,
      cpp: [
        '#include <string>',
        '#include <vector>',
        'using namespace std;',
        '',
        'int atMost(const string& s, int k) {',
        '    if (k == 0) {',
        '        return 0;',
        '    }',
        '    int n = s.size();',
        '    vector<int> count(26, 0);',
        '    int total = 0;',
        '    int left = 0;',
        '    int kinds = 0;',
        '    for (int right = 0; right < n; right++) {',
        "        count[s[right] - 'a']++;",
        "        if (count[s[right] - 'a'] == 1) {",
        '            kinds++;',
        '        }',
        '        while (kinds > k) {',
        "            count[s[left] - 'a']--;",
        "            if (count[s[left] - 'a'] == 0) {",
        '                kinds--;',
        '            }',
        '            left++;',
        '        }',
        '        total += right - left + 1;',
        '    }',
        '    return total;',
        '}',
        '',
        'int exactly(const string& s, int k) {',
        '    return atMost(s, k) - atMost(s, k - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you get "exactly $k$" from "at most"?',
          answer: 'Take away the pieces that have fewer than $k$.',
          choices: [
            { text: 'At most $k$ minus at most $k - 1$', why: 'What has at most $k$ but not at most $k - 1$ has exactly $k$.', right: true },
            { text: 'At most $k$ minus at most $1$', why: 'Pieces with $2$ to $k - 1$ letters would remain.' },
            { text: 'At most $k$ divided by $k$', why: 'The counts are not equal for each number.' }
          ],
          code: ['exactly k = at most k - at most (k - 1)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats when counting "at most"?',
          answer: 'Move the right end on by one letter.',
          choices: [
            { text: 'One round for each right end', why: 'All pieces with this end are counted at once.', right: true },
            { text: 'One round for each piece', why: 'There are far more pieces than ends.' },
            { text: 'One round for each letter of the alphabet', why: 'The window handles all letters together.' }
          ],
          code: ['for each right end:', '  make the window allowed and count the pieces that end here'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The window has too many different letters. What now?',
          answer: 'Take letters out on the left until it is allowed.',
          choices: [
            { text: 'Move `left` on', why: 'Only a shorter window can have fewer letters.', right: true },
            { text: 'Move `right` back', why: 'Then this right end would never be counted.' },
            { text: 'Start a new window behind `right`', why: 'Pieces that are still allowed would be lost.' }
          ],
          code: ['for each right end:', '  take the letter in', '  while too many kinds: take letters out on the left', '  count the pieces that end here'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why does a set of letters not do here?',
          answer: 'When a letter leaves, you must know whether another one of its kind stays.',
          choices: [
            { text: 'Letters leave the window, so you need their number', why: 'A kind is gone only when its count is $0$.', right: true },
            { text: 'A set takes too much memory', why: 'Both are small.' },
            { text: 'The order of letters matters', why: 'Only their number matters.' }
          ],
          code: [...fast.slice(0, 8), '    take out on the left while kinds > k, then count', '  return total', ...fast.slice(15)],
          added: [3, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The window from `left` to `right` is allowed. How many allowed pieces end at `right`?',
          answer: 'As many as the window has letters.',
          choices: [
            { text: '`right - left + 1`', why: 'Each start from `left` to `right` gives one, for a shorter piece never has more letters.', right: true },
            { text: '$1$', why: 'The shorter pieces with this end are allowed too.' },
            { text: '`right + 1`', why: 'Starts before `left` give too many letters.' }
          ],
          code: fast,
          added: [8, 9, 10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is `atMost(s, 0)`?',
          answer: '$0$. Every piece has at least one letter.',
          choices: [
            { text: '$0$', why: 'It is needed for $k = 1$.', right: true },
            { text: '$1$, the empty piece', why: 'Empty pieces are not counted.' },
            { text: 'It never comes up', why: 'For $k = 1$ it does.' }
          ],
          code: fast,
          added: [1, 2, 14, 15, 16]
        }
      ],
      generateSteps({ s, k }) {
        const items = [...s].map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        let asks = 0;
        const run = (most) => {
          const count = new Map();
          let [total, left] = [0, 0];
          const push = (o) => steps.push({ items, trays: [{ label: 'count', items: [...count].map(([c, v]) => ({ id: c, val: `${c}: ${v}` })), active: [] }], vars: { 'at most': most, kinds: count.size, total }, ...o });
          if (most === 0) {
            push({ say: 'Pieces with at most 0 letters: there are none.', pseudoLine: [1, 2], cppLine: [5, 6] });
            return 0;
          }
          push({ say: `Count the pieces with at most ${say(most, 'letter', 'different letters')}.`, pseudoLine: 3, cppLine: [9, 10, 11, 12] });
          for (let right = 0; right < n; right++) {
            const c = s[right];
            count.set(c, (count.get(c) ?? 0) + 1);
            const at = () => ({ active: [right], range: [left, right], pointers: left === right ? { right } : { left, right } });
            push({ say: `Take in "${c}". The window has ${say(count.size, 'kind', 'kinds')} of letters.`, ...at(), pseudoLine: count.get(c) === 1 ? [5, 6, 7] : [5, 6], cppLine: count.get(c) === 1 ? [14, 15, 16] : [14, 15] });
            while (count.size > most) {
              const out = s[left];
              count.set(out, count.get(out) - 1);
              const gone = count.get(out) === 0;
              if (gone) count.delete(out);
              left++;
              push({ say: `Too many kinds. Take out "${out}" on the left.${gone ? ' This kind is gone now.' : ' Another one is still inside.'}`, ...at(), pseudoLine: gone ? [8, 9, 10, 11, 12] : [8, 9, 10, 12], cppLine: gone ? [18, 19, 20, 21, 23] : [18, 19, 20, 23] });
            }
            const len = right - left + 1;
            const o = { say: `The window "${s.slice(left, right + 1)}" is allowed.`, ...at(), pseudoLine: 8, cppLine: 18 };
            if (asks < 3 && len > 1 && right > 1) {
              asks++;
              push({ ...o, ask: ask(`The window "${s.slice(left, right + 1)}" is allowed. How many allowed pieces end at its last letter?`,
                [`${len}`, 'Each start inside the window gives one.', true], ['1', 'Shorter pieces with the same end are allowed too.'], [`${len + 1}`, 'The window has only as many starts as letters.']) });
            }
            total += len;
            push({ say: `${say(len, 'piece ends', 'pieces end')} here. That makes ${total}.`, ...at(), pseudoLine: 13, cppLine: 25 });
          }
          push({ say: `At most ${most}: ${say(total, 'piece', 'pieces')}.`, pseudoLine: 14, cppLine: 27 });
          return total;
        };
        const a = run(k);
        const b = run(k - 1);
        steps.push({ items, vars: { [`at most ${k}`]: a, [`at most ${k - 1}`]: b }, say: `${a} - ${b} = ${a - b}. So many pieces have exactly ${k}.`, pseudoLine: 16, cppLine: 31, result: a - b });
        return steps;
      }
    }
  ],
  slips: [
    'Counting only the longest allowed piece for each right end.',
    'Using a window for "exactly $k$" directly. Making it shorter can lose pieces that also fit.',
    'Forgetting `atMost(s, 0)`.'
  ],
  quiz: [
    {
      q: 'How many pieces of `aba` have exactly $2$ different letters?',
      choices: [
        { text: '$3$', why: '`ab`, `ba` and `aba`.', right: true },
        { text: '$2$', why: 'The whole text counts too.' },
        { text: '$6$', why: 'That is the number of all pieces.' }
      ]
    },
    {
      q: 'Why can the left end never move back?',
      choices: [
        { text: 'A window that is not allowed stays so when it grows', why: 'So starts that were given up are out for all later ends.', right: true },
        { text: 'Because letters are deleted from the text', why: 'The text stays as it is.' },
        { text: 'Because each letter appears only once', why: 'Letters may appear many times.' }
      ]
    },
    {
      q: 'The text has $1000$ letters. How many steps does the window way take, about?',
      choices: [
        { text: 'A few thousand', why: 'In each of the two walks, both ends move at most $1000$ times.', right: true },
        { text: 'About half a million', why: 'That is the number of all pieces.' },
        { text: '$1000$ times $k$', why: 'The steps do not grow with $k$.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two walks, and in each both ends of the window only move forward.',
    space: '$O(1)$',
    spaceExplain: 'One count for each letter of the alphabet.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-number-of-substring',
    blog: null
  }
};
