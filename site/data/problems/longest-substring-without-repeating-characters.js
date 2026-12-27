export default {
  slug: 'longest-substring-without-repeating-characters',
  topic: 'sliding-window',
  title: 'Longest Substring Without Repeating Characters',
  summary: 'Find the length of the longest unbroken piece of a text in which no letter appears twice.',
  defaultInput: { s: ['a', 'b', 'c', 'a', 'b', 'd', 'd'] },
  extraInputs: [{ s: ['z'] }, { s: ['k', 'k', 'k'] }, { s: ['a', 'b', 'b', 'a'] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    return { s: Array.from({ length: n }, () => 'abcde'[Math.floor(Math.random() * 5)]) };
  },
  expected({ s }) {
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j <= s.length; j++) {
        const part = s.slice(i, j);
        if (new Set(part).size === part.length) best = Math.max(best, part.length);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  auto ref = [](const string& s) {',
    '    int best = 0, n = s.size();',
    '    for (int i = 0; i < n; ++i) { set<char> in; for (int j = i; j < n && in.insert(s[j]).second; ++j) best = max(best, j - i + 1); }',
    '    return best;',
    '  };',
    '  for (string s : {"", "a", "aa", "ab", "abba", "abcabcbb", "bbbbb", "pwwkew", "dvdf", "a b!a"}) if (longestUnique(s) != ref(s)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    "    string s(rand() % 40, 'a');",
    "    for (char& c : s) c = 'a' + rand() % (1 + t % 12);",
    '    if (longestUnique(s) != ref(s)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The rule changes from "the sum is small enough" to "every letter is different", and the window works just the same.',
    uses: [
      { title: 'No repeats in a row', detail: 'Find the longest stretch of a playlist in which no song comes twice.' },
      { title: 'Different visitors', detail: 'Find the longest stretch of a log in which every entry is from someone new.' }
    ]
  },
  story: {
    title: 'Only the newcomer can break the rule',
    text: 'Before a letter comes in, all letters in the window are different. After it comes in, the only possible trouble is a second copy of that same letter. So you never have to check the whole window. You check one letter, and drop letters on the left until its older copy is gone.'
  },
  guessFirst: {
    question: 'A text has $1{,}000$ letters, all of them small letters from a to z. How long can the answer be at most?',
    choices: ['$1{,}000$', '$26$', '$500$'],
    correctIndex: 1,
    explanation: 'There are only $26$ different letters. Any piece of $27$ letters must contain one of them twice.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'every-start',
      name: 'Try every start',
      wasteful: null,
      idea: 'From every start, walk on and collect letters in a set. Stop at the first letter that is already in the set.',
      hasCallStack: false,
      pseudo: [
        'best = 0',
        'for i from 0 to length of s - 1:',
        '  inside = empty set',
        '  for j from i to length of s - 1:',
        '    if s[j] is in inside:',
        '      break',
        '    add s[j] to inside',
        '    best = max(best, j - i + 1)',
        'return best'
      ],
      cpp: [
        '#include <string>',
        '#include <unordered_set>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestUnique(const string& s) {',
        '    int n = static_cast<int>(s.size());',
        '    int best = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        unordered_set<char> inside;',
        '        for (int j = i; j < n; ++j) {',
        '            if (inside.count(s[j])) {',
        '                break;',
        '            }',
        '            inside.insert(s[j]);',
        '            best = max(best, j - i + 1);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You read a text letter by letter from some starting point. When is the piece that starts there finished?',
          answer: 'At the first letter you have already read since that start.',
          choices: [
            { text: 'When a letter comes that is already in the piece', why: 'Any longer piece from this start would contain it twice too.', right: true },
            { text: 'When two neighbouring letters are equal', why: 'In "aba" the two a are not neighbours, but it is still a repeat.' },
            { text: 'At the end of the word', why: 'The text is just letters, and a repeat can come much earlier.' }
          ],
          code: ['from every start, read on until a letter repeats'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do the outer and the inner loop move?',
          answer: 'The outer loop moves the start $i$, the inner loop the end $j$.',
          choices: [
            { text: 'The start, and the end that walks away from it', why: 'Every piece is fixed by these two.', right: true },
            { text: 'Two letters that are compared', why: 'The set does the comparing.' },
            { text: 'The text and the alphabet', why: 'You never go through the alphabet.' }
          ],
          code: ['for i from 0 to length of s - 1:', '  for j from i to length of s - 1:', '    look at s[j]'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The next letter is new to the piece. What do you do with it?',
          answer: 'Add it to the set and compare the new length with the best.',
          choices: [
            { text: 'Add it to the set and measure the piece', why: 'The piece grew by one and is still free of repeats.', right: true },
            { text: 'Only measure the piece', why: 'If you do not note the letter, its next copy goes unnoticed.' },
            { text: 'Start a new piece at it', why: 'Nothing has gone wrong with the current one.' }
          ],
          code: ['for i from 0 to length of s - 1:', '  for j from i to length of s - 1:', '    add s[j] to inside', '    best = max(best, j - i + 1)'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where is the line `inside = empty set` placed?',
          answer: 'In the outer loop, so that every start has its own empty set.',
          choices: [
            { text: 'In the outer loop, before the inner one', why: 'A new piece begins with no letters.', right: true },
            { text: 'Before both loops', why: 'Letters from old pieces would then look like repeats.' },
            { text: 'In the inner loop', why: 'The set would be emptied at every letter and never find a repeat.' }
          ],
          code: ['best = 0', 'for i from 0 to length of s - 1:', '  inside = empty set', '  for j from i to length of s - 1:', '    add s[j] to inside', '    best = max(best, j - i + 1)'],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Do you check for a repeat before or after adding the letter to the set?',
          answer: 'Before. After adding it, the letter is always in the set.',
          choices: [
            { text: 'Before adding it', why: 'The question is whether it was there already.', right: true },
            { text: 'After adding it', why: 'Then every letter looks like a repeat.' },
            { text: 'The order makes no difference', why: 'It does: a set always contains what you have just added.' }
          ],
          code: ['best = 0', 'for i from 0 to length of s - 1:', '  inside = empty set', '  for j from i to length of s - 1:', '    if s[j] is in inside:', '      break', '    add s[j] to inside', '    best = max(best, j - i + 1)'],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The text is empty. What comes back?',
          answer: '$0$. The loops never run.',
          choices: [
            { text: '$0$', why: '`best` starts at 0 and nothing raises it.', right: true },
            { text: '$1$', why: 'There is not even one letter.' },
            { text: 'It crashes', why: 'The loops are skipped, so no letter is ever read.' }
          ],
          code: ['best = 0', 'for i from 0 to length of s - 1:', '  inside = empty set', '  for j from i to length of s - 1:', '    if s[j] is in inside:', '      break', '    add s[j] to inside', '    best = max(best, j - i + 1)', 'return best'],
          added: [8]
        }
      ],
      generateSteps({ s }) {
        const items = s.map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        let inside = [];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), trays: [{ label: 'inside', items: inside.map((c) => ({ id: c, val: c })), active: [] }], ...o });
        let best = 0;
        let asks = 0;
        push({ say: 'Find the longest piece with no repeated letter.', vars: { n, best }, pseudoLine: 0, cppLine: 7 });
        for (let i = 0; i < n; i++) {
          inside = [];
          for (let j = i; j < n; j++) {
            const rep = inside.includes(s[j]);
            if (asks < 3 && j > i && (rep || asks === 0)) {
              asks++;
              push({
                say: `The piece began at position ${i}. The next letter is "${s[j]}".`,
                ask: {
                  q: `The set holds ${inside.join(', ')} and the next letter is "${s[j]}". What do you do?`,
                  choices: [
                    { text: 'Add it and measure the piece', why: rep ? `"${s[j]}" is already in the set.` : `"${s[j]}" is not in the set, so the piece can grow.`, right: !rep },
                    { text: 'Stop here and go to the next start', why: rep ? `Any longer piece from position ${i} would hold "${s[j]}" twice.` : 'Nothing repeats yet.', right: rep },
                    { text: 'Leave this letter out and read on', why: 'The piece must be unbroken.' }
                  ]
                },
                vars: { i, j, best }, pseudoLine: 3, cppLine: 10, active: [j], range: [i, j], pointers: { i, j }
              });
            }
            if (rep) {
              push({ say: `"${s[j]}" is already in the piece. Leave this start.`, vars: { i, j, best }, pseudoLine: [4, 5], cppLine: [11, 12], active: [j], compare: [s.indexOf(s[j], i), j], range: [i, j], pointers: { i, j } });
              break;
            }
            inside.push(s[j]);
            best = Math.max(best, j - i + 1);
            push({ say: `"${s[j]}" is new. The piece "${s.slice(i, j + 1).join('')}" has ${j - i + 1} letter${j === i ? '' : 's'}. The best is ${best}.`, vars: { i, j, best }, pseudoLine: [4, 6, 7], cppLine: [11, 14, 15], active: [j], range: [i, j], pointers: { i, j } });
          }
        }
        push({ say: `The longest piece has ${best} letter${best === 1 ? '' : 's'}.`, vars: { best }, pseudoLine: 8, cppLine: 18, result: best });
        return steps;
      }
    },
    {
      id: 'window',
      name: 'Sliding window',
      wasteful: 'A new start throws the set away and reads letters again that were already known to be different.',
      idea: 'Keep a window and count its letters. Let the next letter in. While that letter is there twice, drop letters on the left.',
      hasCallStack: false,
      pseudo: [
        'count = empty map',
        'left = 0',
        'best = 0',
        'for right from 0 to length of s - 1:',
        '  c = s[right]',
        '  count[c] = count[c] + 1',
        '  while count[c] > 1:',
        '    out = s[left]',
        '    count[out] = count[out] - 1',
        '    left = left + 1',
        '  best = max(best, right - left + 1)',
        'return best'
      ],
      cpp: [
        '#include <string>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestUnique(const string& s) {',
        '    unordered_map<char, int> count;',
        '    int n = static_cast<int>(s.size());',
        '    int left = 0;',
        '    int best = 0;',
        '    for (int right = 0; right < n; ++right) {',
        '        char c = s[right];',
        '        count[c]++;',
        '        while (count[c] > 1) {',
        '            char out = s[left];',
        '            count[out]--;',
        '            left++;',
        '        }',
        '        best = max(best, right - left + 1);',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The window is "abc" and an "a" comes in. What is the least you must drop so that all letters differ again?',
          answer: 'Only the old "a" at the left end. "bca" is fine.',
          choices: [
            { text: 'The old "a"', why: 'After that every letter is there once.', right: true },
            { text: 'All of "abc"', why: '"b" and "c" cause no trouble, and dropping them loses length.' },
            { text: 'The new "a"', why: 'The window must include the letter it has just reached.' }
          ],
          code: ['let a letter in on the right; drop on the left until it is there only once'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What does the `for` loop do for each letter of the text?',
          answer: 'It lets the letter in, repairs the window if needed, and measures it.',
          choices: [
            { text: 'Let it in, repair, measure', why: 'After the repair the window is always valid, so it can be measured.', right: true },
            { text: 'Measure, let it in, repair', why: 'The new letter would be missing from the measurement.' },
            { text: 'Let it in, measure, repair', why: 'You could measure a window with a repeat in it.' }
          ],
          code: ['for right from 0 to length of s - 1:', '  let s[right] in', '  repair the window', '  measure the window'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A letter leaves on the left. What has to change?',
          answer: 'Its count goes down by one, and then `left` moves on.',
          choices: [
            { text: 'Its count goes down, then `left` moves', why: 'The counts must describe exactly the letters inside.', right: true },
            { text: 'Only `left` moves', why: 'The counts would still include a letter that has left.' },
            { text: 'All counts go back to $0$', why: 'The other letters are still inside.' }
          ],
          code: ['for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  repair the window:', '    out = s[left]', '    count[out] = count[out] - 1', '    left = left + 1', '  best = max(best, right - left + 1)'],
          added: [1, 2, 4, 5, 6, 7]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you keep so that a repeat is noticed at once?',
          answer: 'A count for each letter inside the window.',
          choices: [
            { text: 'How often each letter is in the window', why: 'A count of $2$ shows the repeat.', right: true },
            { text: 'How often each letter is in the whole text', why: 'Copies outside the window do no harm.' },
            { text: 'The previous letter only', why: 'The other copy may be further back.' }
          ],
          code: ['count = empty map', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  repair the window:', '    out = s[left]', '    count[out] = count[out] - 1', '    left = left + 1', '  best = max(best, right - left + 1)'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which count do you check in the `while`?',
          answer: 'Only the count of the letter that has just come in, `c`. All others were fine before and still are.',
          choices: [
            { text: 'The count of the new letter', why: 'Only the newcomer can be there twice.', right: true },
            { text: 'The count of the letter at the left end', why: 'It may be there once while the repeat sits further in.' },
            { text: 'The counts of all letters', why: 'It is right but needless work at every step.' }
          ],
          code: ['count = empty map', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  while count[c] > 1:', '    out = s[left]', '    count[out] = count[out] - 1', '    left = left + 1', '  best = max(best, right - left + 1)'],
          added: [6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The window is "ab" and another "b" comes in. How many letters are dropped?',
          answer: 'Two. Dropping "a" does not help yet, so the old "b" goes as well. The window is then just "b".',
          choices: [
            { text: 'Two, "a" and the old "b"', why: 'Letters can only leave from the left end, so "a" has to go first.', right: true },
            { text: 'One, the old "b"', why: 'It is not at the left end, so it cannot leave alone.' },
            { text: 'Three', why: 'The new "b" stays, since it is now there only once.' }
          ],
          code: ['count = empty map', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  while count[c] > 1:', '    out = s[left]', '    count[out] = count[out] - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [11]
        }
      ],
      generateSteps({ s }) {
        const items = s.map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        const count = new Map();
        let left = 0;
        let best = 0;
        let asks = 0;
        const push = ({ key, ...o }) => {
          const keys = [...count.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [{ label: 'count (letters in the window)', items: keys.map((c) => ({ id: c, val: `${c}: ${count.get(c)}` })), active: key === undefined ? [] : [keys.indexOf(key)] }],
            sorted: Array.from({ length: left }, (_, t) => t),
            ...o
          });
        };
        push({ say: 'The window is empty.', vars: { best }, pseudoLine: [0, 1, 2], cppLine: [6, 8, 9] });
        for (let right = 0; right < n; right++) {
          const c = s[right];
          count.set(c, (count.get(c) || 0) + 1);
          const rep = count.get(c) > 1;
          push({ key: c, say: `Let "${c}" in.`, vars: { left, right, best }, pseudoLine: [4, 5], cppLine: [11, 12], active: [right], range: [left, right], pointers: { left, right } });
          if (asks < 3 && (rep || (asks === 0 && right > 0))) {
            asks++;
            push({
              key: c,
              say: `The window is now "${s.slice(left, right + 1).join('')}".`,
              ask: {
                q: `The window is "${s.slice(left, right + 1).join('')}". What comes next?`,
                choices: [
                  { text: `Drop "${s[left]}" on the left`, why: rep ? `"${c}" is there twice, and letters can only leave on the left.` : 'Every letter is there once, so nobody has to leave.', right: rep },
                  { text: 'Measure the window', why: rep ? `"${c}" is there twice, so this window is not allowed.` : 'All its letters are different.', right: !rep },
                  { text: `Take the new "${c}" out`, why: 'The right end never goes back.' }
                ]
              },
              vars: { left, right, best }, pseudoLine: 6, cppLine: 13, active: [right], range: [left, right], pointers: { left, right }
            });
          }
          while (count.get(c) > 1) {
            const out = s[left];
            count.set(out, count.get(out) - 1);
            left++;
            push({ key: c, say: `"${c}" was there twice. Drop "${out}" on the left.${count.get(c) > 1 ? ` "${c}" is still there twice.` : ''}`, vars: { left, right, best }, pseudoLine: [6, 7, 8, 9], cppLine: [13, 14, 15, 16], active: [right], range: [left, right], pointers: { left, right } });
          }
          best = Math.max(best, right - left + 1);
          push({ key: c, say: `All letters of "${s.slice(left, right + 1).join('')}" are different. Its length is ${right - left + 1}, and the best is ${best}.`, vars: { left, right, best }, pseudoLine: 10, cppLine: 18, active: [right], range: [left, right], pointers: { left, right } });
        }
        push({ say: `The longest piece has ${best} letter${best === 1 ? '' : 's'}.`, vars: { best }, pseudoLine: 11, cppLine: 20, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Dropping one letter with `if` and not going on with `while` until the repeat is gone.',
    'Forgetting to lower the count of a letter that leaves.',
    'Measuring before the window is repaired.'
  ],
  quiz: [
    {
      q: 'What is the answer for the text "abba"?',
      choices: [
        { text: '$2$', why: '"ab" and "ba" have two letters, and every longer piece has a repeat.', right: true },
        { text: '$3$', why: '"abb" has two b and "bba" as well.' },
        { text: '$4$', why: 'The whole text has both letters twice.' }
      ]
    },
    {
      q: 'For the text "pwke", someone answers with the length of "pwe". What is wrong?',
      choices: [
        { text: 'It skips a letter, so it is not one unbroken piece', why: 'A substring has no holes. "pwke" itself has four different letters.', right: true },
        { text: 'It has a repeated letter', why: 'p, w and e are all different.' },
        { text: 'It is too long', why: 'The right answer, 4, is longer.' }
      ]
    },
    {
      q: 'You want the longest piece with at most two different letters. What do you change?',
      choices: [
        { text: 'The condition of the `while`: shrink while there are more than two different letters', why: 'Only the rule changes. The moves stay the same.', right: true },
        { text: 'The direction of the window', why: 'It still moves from left to right.' },
        { text: 'Nothing, it is the same question', why: '"aaaa" would now have length 4, not 1.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'Each letter enters the window once and leaves at most once. Trying every start can take $O(n^2)$.',
    space: '$O(m)$',
    spaceExplain: 'The map has one entry for each different letter, and $m$ is the number of different letters.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-substring-without-repeating-characters',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/longest-substring-without-repeating-characters'
  }
};
