export default {
  slug: 'longest-repeating-character-replacement',
  topic: 'sliding-window',
  title: 'Longest Repeating Character Replacement',
  summary: 'You may change at most $k$ letters of a text. Find the length of the longest unbroken piece that can be made of one single letter.',
  defaultInput: { s: ['A', 'A', 'B', 'A', 'B', 'B', 'A'], k: 1 },
  extraInputs: [{ s: ['A'], k: 0 }, { s: ['A', 'B', 'C', 'D'], k: 0 }, { s: ['A', 'B', 'A', 'B'], k: 2 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    return { s: Array.from({ length: n }, () => 'AABBC'[Math.floor(Math.random() * 5)]), k: Math.floor(Math.random() * 3) };
  },
  expected({ s, k }) {
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      for (let j = i + 1; j <= s.length; j++) {
        const part = s.slice(i, j);
        const most = Math.max(...[...new Set(part)].map((c) => part.filter((x) => x === c).length));
        if (part.length - most <= k) best = Math.max(best, part.length);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <map>',
    'int main() {',
    '  auto ref = [](const string& s, int k) {',
    '    int best = 0, n = s.size();',
    '    for (int i = 0; i < n; ++i) {',
    '      map<char, int> c; int most = 0;',
    '      for (int j = i; j < n; ++j) { most = max(most, ++c[s[j]]); if (j - i + 1 - most <= k) best = max(best, j - i + 1); }',
    '    }',
    '    return best;',
    '  };',
    '  vector<pair<string, int>> fixed = {{"", 2}, {"A", 0}, {"ABAB", 2}, {"AABABBA", 1}, {"ABCDE", 1}, {"AAAA", 0}, {"BAAAB", 2}};',
    '  for (auto& f : fixed) if (longestSame(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    "    string s(rand() % 30, 'A');",
    "    for (char& c : s) c = 'A' + rand() % (1 + t % 5);",
    '    int k = rand() % 6;',
    '    if (longestSame(s, k) != ref(s, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'To make a piece all one letter, keep the letter that is there most and change the rest. One subtraction gives the price.',
    uses: [
      { title: 'Repairing a pattern', detail: 'How long a strip of tiles can be one colour if you may replace only two of them?' },
      { title: 'Almost the same', detail: 'Find the longest stretch of readings that agree, when a few of them may be faulty.' }
    ]
  },
  story: {
    title: 'An old record does no harm',
    text: 'The code keeps the highest letter count it has ever seen in the window and never lowers it, even when letters leave. That looks wrong, but it is safe. A longer answer needs a higher count than ever before, so until one appears, the old record can only keep the window as long as the best answer already found.'
  },
  guessFirst: {
    question: 'A piece has $10$ letters: $6$ times A, $3$ times B and once C. How many changes does it take to make it one letter?',
    choices: ['$3$', '$6$', '$4$'],
    correctIndex: 2,
    explanation: 'Keep the A, which is there most often, and change the other $10 - 6 = 4$ letters. Choosing any other letter costs more.'
  },
  onlyOneNote: 'Trying every start with every end works as well, as shown in "Sliding Window Theory". The new ideas here are the price of a window and how to keep the highest count cheaply.',
  approaches: [
    {
      id: 'window',
      name: 'Window with a price',
      wasteful: null,
      idea: 'Count the letters in the window. Its price is its length minus the highest count. While the price is above $k$, drop letters on the left.',
      hasCallStack: false,
      pseudo: [
        'count = empty map',
        'most = 0',
        'left = 0',
        'best = 0',
        'for right from 0 to length of s - 1:',
        '  c = s[right]',
        '  count[c] = count[c] + 1',
        '  most = max(most, count[c])',
        '  while (right - left + 1) - most > k:',
        '    out = s[left]',
        '    count[out] = count[out] - 1',
        '    left = left + 1',
        '  best = max(best, right - left + 1)',
        'return best'
      ],
      cpp: [
        '#include <string>',
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestSame(const string& s, int k) {',
        '    unordered_map<char, int> count;',
        '    int n = static_cast<int>(s.size());',
        '    int most = 0;',
        '    int left = 0;',
        '    int best = 0;',
        '    for (int right = 0; right < n; ++right) {',
        '        char c = s[right];',
        '        count[c]++;',
        '        most = max(most, count[c]);',
        '        while ((right - left + 1) - most > k) {',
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
          question: 'You want to turn "AABA" into one letter with as few changes as possible. What do you change?',
          answer: 'The single B. You keep the most common letter.',
          choices: [
            { text: 'The B, because A is there most', why: 'The most common letter saves the most changes.', right: true },
            { text: 'The three A', why: 'That works too, but costs three changes and not one.' },
            { text: 'All four letters', why: 'The A can stay as they are.' }
          ],
          code: ['find the longest piece where (length - most common letter count) is at most k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens for each letter of the text?',
          answer: 'It enters the window, the window gets cheaper if needed, and its length is compared.',
          choices: [
            { text: 'Let it in, make the window affordable, measure', why: 'It is the same three moves as in every growing window.', right: true },
            { text: 'Change it to the most common letter', why: 'Nothing is really changed. You only work out the price.' },
            { text: 'Count that letter in the whole text', why: 'Only letters inside the window matter.' }
          ],
          code: ['for right from 0 to length of s - 1:', '  let s[right] in', '  drop from the left while the window is too expensive', '  measure the window'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A letter enters and its count rises to $4$. The highest count was $3$. What is it now?',
          answer: '$4$. Only the letter that came in can set a new record.',
          choices: [
            { text: '$4$', why: '`max(3, 4)` is $4$.', right: true },
            { text: '$3$', why: 'A higher count has just appeared.' },
            { text: '$7$', why: 'You take the larger of the two, not their sum.' }
          ],
          code: ['for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  most = max(most, count[c])', '  drop from the left while the window is too expensive', '  measure the window'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which facts give you the price of the window?',
          answer: 'Its two ends for the length, and the highest letter count.',
          choices: [
            { text: 'The length and the highest letter count', why: 'Price = length minus highest count.', right: true },
            { text: 'The length and the number of different letters', why: '"AAAB" and "AABB" both have two letters, but cost $1$ and $2$.' },
            { text: 'The first and the last letter', why: 'They say nothing about what is in between.' }
          ],
          code: ['count = empty map', 'most = 0', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  most = max(most, count[c])', '  drop from the left while the window is too expensive', '  best = max(best, right - left + 1)'],
          added: [0, 1, 2, 3, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The window has $6$ letters, `most` is $4$ and $k = 1$. What do you do?',
          answer: 'The price is $6 - 4 = 2$, which is more than $1$. Drop a letter on the left.',
          choices: [
            { text: 'Drop a letter on the left', why: 'Two changes are needed and only one is allowed.', right: true },
            { text: 'Measure the window', why: 'It costs $2$, which is too much.' },
            { text: 'Drop letters until only one kind is left', why: 'A price of $1$ is still allowed.' }
          ],
          code: ['count = empty map', 'most = 0', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  most = max(most, count[c])', '  while (right - left + 1) - most > k:', '    out = s[left]', '    count[out] = count[out] - 1', '    left = left + 1', '  best = max(best, right - left + 1)'],
          added: [8, 9, 10, 11]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A letter of the most common kind leaves, so the true highest count may drop. Must `most` be lowered?',
          answer: 'It need not be. The answer can only improve if some count beats the old record, and then `most` is updated anyway.',
          choices: [
            { text: 'It can stay, the answer is still right', why: 'With the old record the window is never longer than the best length already reached.', right: true },
            { text: 'It must be lowered, or the answer gets too large', why: 'A longer window needs a higher count, and that can only come from a real new record.' },
            { text: 'It must go back to $0$', why: 'Then almost every window would look too expensive.' }
          ],
          code: ['count = empty map', 'most = 0', 'left = 0', 'best = 0', 'for right from 0 to length of s - 1:', '  c = s[right]', '  count[c] = count[c] + 1', '  most = max(most, count[c])', '  while (right - left + 1) - most > k:', '    out = s[left]', '    count[out] = count[out] - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [13]
        }
      ],
      generateSteps({ s, k }) {
        const items = s.map((val, id) => ({ id, val }));
        const n = s.length;
        const steps = [];
        const count = new Map();
        let most = 0;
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
        push({ say: `The window is empty. You may change ${k} letter${k === 1 ? '' : 's'}.`, vars: { k, most, best }, pseudoLine: [0, 1, 2, 3], cppLine: [7, 9, 10, 11] });
        for (let right = 0; right < n; right++) {
          const c = s[right];
          count.set(c, (count.get(c) || 0) + 1);
          most = Math.max(most, count.get(c));
          push({ key: c, say: `Let ${c} in. The highest count seen so far is ${most}.`, vars: { left, right, most, best }, pseudoLine: [5, 6, 7], cppLine: [13, 14, 15], active: [right], range: [left, right], pointers: { left, right } });
          const len = right - left + 1;
          const over = len - most > k;
          if (asks < 3 && len > 1 && (over || asks === 0)) {
            asks++;
            push({
              key: c,
              say: `The window has ${len} letters, and the highest count seen so far is ${most}.`,
              ask: {
                q: `Length ${len}, highest count ${most}, and you may change ${k}. What now?`,
                choices: [
                  { text: 'Measure the window', why: over ? `${len} - ${most} = ${len - most}, which is more than ${k}.` : `${len} - ${most} = ${len - most}, which is within ${k}.`, right: !over },
                  { text: `Drop ${s[left]} on the left`, why: over ? `${len} - ${most} = ${len - most} changes, and only ${k} ${k === 1 ? 'is' : 'are'} allowed.` : 'The window is affordable, so nothing has to leave.', right: over },
                  { text: `Drop ${c} on the right`, why: 'The right end never goes back.' }
                ]
              },
              vars: { left, right, most, best }, pseudoLine: 8, cppLine: 16, active: [right], range: [left, right], pointers: { left, right }
            });
          }
          while (right - left + 1 - most > k) {
            const out = s[left];
            count.set(out, count.get(out) - 1);
            left++;
            push({ key: out, say: `Too expensive. Drop ${out} on the left. Now ${right - left + 1} letters remain.`, vars: { left, right, most, best }, pseudoLine: [8, 9, 10, 11], cppLine: [16, 17, 18, 19], active: [right], range: [left, right], pointers: { left, right } });
          }
          const now = right - left + 1;
          const grew = now > best;
          best = Math.max(best, now);
          push({ key: c, say: grew ? `The length ${now} is a new best.` : `The length is ${now}. The best stays ${best}.`, vars: { left, right, most, best }, pseudoLine: 12, cppLine: 21, active: [right], range: [left, right], pointers: { left, right } });
        }
        push({ say: `The longest piece of one letter you can get has ${best} letter${best === 1 ? '' : 's'}.`, vars: { k, best }, pseudoLine: 13, cppLine: 23, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Counting the different letters in the window. The price depends on the highest count, not on how many kinds there are.',
    'Forgetting to lower `count[out]` when a letter leaves.',
    'Using the highest count of the whole text and not of the window.'
  ],
  quiz: [
    {
      q: 'The text is "ABAB" and $k = 2$. What is the answer?',
      choices: [
        { text: '$4$', why: 'Change both B into A, or both A into B.', right: true },
        { text: '$3$', why: 'Two changes are enough for all four letters.' },
        { text: '$2$', why: 'That is the number of changes, not the length.' }
      ]
    },
    {
      q: 'The text is "ABCD" and $k = 0$. What is the answer?',
      choices: [
        { text: '$1$', why: 'Without changes, only single letters are all the same.', right: true },
        { text: '$0$', why: 'One letter alone is already a piece of one letter.' },
        { text: '$4$', why: 'That would take three changes.' }
      ]
    },
    {
      q: 'A window has $8$ letters and no letter appears more than $3$ times. How many changes does it need?',
      choices: [
        { text: 'At least $5$', why: '$8 - 3 = 5$, and more if the highest count is below 3.', right: true },
        { text: 'Exactly $3$', why: 'Three is what may stay, not what must change.' },
        { text: 'At most $3$', why: 'Everything except the most common letter has to change.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'Each letter enters once and leaves at most once, and the price is one subtraction.',
    space: '$O(m)$',
    spaceExplain: 'One count for each different letter, and $m$ is how many there are. For capital letters that is at most $26$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/longest-repeating-character-replacement',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/strings/longest-repeating-character-replacement'
  }
};
