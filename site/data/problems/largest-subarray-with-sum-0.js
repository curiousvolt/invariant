export default {
  slug: 'largest-subarray-with-sum-0',
  topic: 'hashing',
  title: 'Largest Subarray with Sum 0',
  summary: 'Find the length of the longest unbroken stretch of a list whose numbers add up to $0$.',
  defaultInput: [4, 2, -3, 1, 3, -4, 5],
  extraInputs: [[], [0], [3], [0, 0, 0], [1, 2, 3]],
  breakIt: false,
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    if (Math.random() < 0.3) return Array.from({ length: n }, () => (Math.random() < 0.5 ? 1 : -1));
    return Array.from({ length: n }, () => Math.floor(Math.random() * 9) - 4);
  },
  expected(nums) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i, s = 0; j < nums.length; j++) {
        s += nums[j];
        if (s === 0) best = Math.max(best, j - i + 1);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int best = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) {',
    '      long long s = 0;',
    '      for (int j = i; j < n; ++j) { s += a[j]; if (s == 0) best = max(best, j - i + 1); }',
    '    }',
    '    return best;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {0}, {5}, {0, 0, 0}, {1, -1}, {1, 2, 3}, {2, -2, 3, -3}, {1000000000, 1000000000, 1000000000, -1000000000, -1000000000, -1000000000}};',
    '  for (auto& a : fixed) if (longestZero(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 11 - 5;',
    '    if (longestZero(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'If a running total returns to a value it had before, everything in between cancelled out.',
    uses: [
      { title: 'Equal ins and outs', detail: 'Write $+1$ for each person entering and $-1$ for each one leaving. A stretch with sum $0$ is a time in which as many left as came.' },
      { title: 'As many heads as tails', detail: 'Score heads as $+1$ and tails as $-1$. The longest stretch with sum $0$ is the longest balanced run of throws.' }
    ]
  },
  story: {
    title: 'Back at the same height',
    text: 'Think of a walk in the hills where each number is a climb or a drop. If you stand at the same height as an hour ago, all the climbs and drops of that hour cancelled. You do not need to know what they were. Seeing the same height twice is proof enough.'
  },
  guessFirst: {
    question: 'The running totals of a list are $4, 6, 3, 4, 7, 3, 8$ at positions $0$ to $6$. Without knowing the list, can you name a stretch that adds up to $0$?',
    choices: [
      'Positions $1$ to $3$, since the total is $4$ before and after them',
      'You cannot, because the numbers are not given',
      'Positions $0$ to $3$, since the total is $4$ at both ends'
    ],
    correctIndex: 0,
    explanation: 'The total is $4$ after position $0$ and again $4$ after position $3$. So positions $1$, $2$ and $3$ added nothing. Position $0$ itself is not part of it: it is what made the total $4$.'
  },
  onlyOneNote: 'Trying every stretch works here too, exactly as in "Longest subarray with sum K". This lesson is about the one new thing: for sum $0$ you look for the very same total again.',
  approaches: [
    {
      id: 'same-total-twice',
      name: 'Same total twice',
      wasteful: null,
      idea: 'Keep a running total and note the first position of each one. When a total comes back, the numbers since its first position add up to $0$.',
      hasCallStack: false,
      pseudo: [
        'first = empty map',
        'first[0] = -1',
        'total = 0',
        'best = 0',
        'for i from 0 to n - 1:',
        '  total = total + nums[i]',
        '  if total is in first:',
        '    best = max(best, i - first[total])',
        '  else:',
        '    first[total] = i',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <unordered_map>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestZero(const vector<int>& nums) {',
        '    unordered_map<long long, int> first;',
        '    first[0] = -1;',
        '    long long total = 0;',
        '    int best = 0;',
        '    int n = static_cast<int>(nums.size());',
        '    for (int i = 0; i < n; ++i) {',
        '        total += nums[i];',
        '        if (first.count(total)) {',
        '            best = max(best, i - first[total]);',
        '        } else {',
        '            first[total] = i;',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Your purse holds the same amount at noon and at six. What do you know about the coins that went in and out in between?',
          answer: 'Together they add up to $0$.',
          choices: [
            { text: 'They cancel out exactly', why: 'If they did not, the amount would have changed.', right: true },
            { text: 'Nothing went in or out', why: 'Five in and five out leaves the same amount.' },
            { text: 'Nothing can be said', why: 'The two equal amounts already tell you the sum of the changes.' }
          ],
          code: ['when a running total comes back, the numbers in between add up to 0'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do at each number of the list?',
          answer: 'Add it to the running total, then ask whether this total was there before.',
          choices: [
            { text: 'Add it to the total and look for that total', why: 'One question covers every stretch that ends here.', right: true },
            { text: 'Look for its negative in the list', why: 'A stretch with sum $0$ can have many numbers, not just two that cancel.' },
            { text: 'Start a new total', why: 'Then you could not compare with earlier totals.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total + nums[i]', '  was this total seen before?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The total is $3$ at position $5$, and it was first $3$ at position $2$. How long is the stretch with sum $0$?',
          answer: 'It is positions $3, 4, 5$: $5 - 2 = 3$ numbers.',
          choices: [
            { text: '$3$', why: 'The stretch starts just after position $2$.', right: true },
            { text: '$4$', why: 'Position $2$ is not part of it. Its number is already inside the earlier total.' },
            { text: '$2$', why: 'Position $5$ belongs to the stretch.' }
          ],
          code: ['for i from 0 to n - 1:', '  total = total + nums[i]', '  if total is in first:', '    best = max(best, i - first[total])'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store so that you can recognise a total later and measure from it?',
          answer: 'A map from each total to the first position where it appeared.',
          choices: [
            { text: 'Each total with its first position', why: 'The total is what you search for, and the position gives the length.', right: true },
            { text: 'Each number with its position', why: 'Numbers may repeat without anything cancelling.' },
            { text: 'A set of totals only', why: 'You would know that a stretch exists, but not how long it is.' }
          ],
          code: ['first = empty map', 'total = 0', 'best = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  if total is in first:', '    best = max(best, i - first[total])'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'A total comes back for the third time. Do you update its position in the map?',
          answer: 'No. Write a position only for a total that is new, so the first one stays.',
          choices: [
            { text: 'Keep the first position', why: 'It is the furthest back, so it gives the longest stretch.', right: true },
            { text: 'Move it to the current position', why: 'Later stretches would be measured from too close.' },
            { text: 'Add the two positions', why: 'That number would not be a position of anything.' }
          ],
          code: ['first = empty map', 'total = 0', 'best = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  if total is in first:', '    best = max(best, i - first[total])', '  else:', '    first[total] = i'],
          added: [7, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list is $[2, -2]$. The totals are $2, 0$. How does the code find the stretch of length $2$?',
          answer: 'The total was also $0$ before the list began. With `first[0] = -1`, the length is $1 - (-1) = 2$.',
          choices: [
            { text: 'By storing total $0$ at position $-1$ first', why: 'Before any number is added, the total is $0$.', right: true },
            { text: 'By adding the first number twice', why: 'That changes every total.' },
            { text: 'It cannot, since $0$ appears only once', why: 'It also appears before the start, if you store it.' }
          ],
          code: ['first = empty map', 'first[0] = -1', 'total = 0', 'best = 0', 'for i from 0 to n - 1:', '  total = total + nums[i]', '  if total is in first:', '    best = max(best, i - first[total])', '  else:', '    first[total] = i', 'return best'],
          added: [1, 10]
        }
      ],
      generateSteps(nums) {
        const items = nums.map((val, id) => ({ id, val }));
        const first = new Map([[0, -1]]);
        const steps = [];
        const push = ({ key, ...o }) => {
          const keys = [...first.keys()];
          steps.push({
            items: items.map((it) => ({ ...it })),
            trays: [{ label: 'first (total: position)', items: keys.map((t) => ({ id: `t${t}`, val: `${t}: ${first.get(t)}` })), active: key !== undefined && first.has(key) ? [keys.indexOf(key)] : [] }],
            ...o
          });
        };
        let total = 0;
        let best = 0;
        let asks = 0;
        push({ key: 0, say: 'Before the list begins the total is 0. Note it at position -1.', vars: { total, best }, pseudoLine: [0, 1, 2, 3], cppLine: [6, 7, 8, 9] });
        nums.forEach((x, i) => {
          const before = total;
          total += x;
          const hit = first.has(total);
          if (i > 0 && asks < 3 && (hit || asks === 0)) {
            asks++;
            const at = hit ? first.get(total) : null;
            push({
              say: `The total was ${before}. Position ${i} holds ${x}.`,
              ask: {
                q: `${before} + (${x}) = ${total}. Look at the map. What does this total tell you?`,
                choices: [
                  { text: hit ? `Positions ${at + 1} to ${i} add up to 0` : `Positions 0 to ${i} add up to 0`, why: hit ? `The total was ${total} at position ${at} too, so nothing was gained since.` : `They add up to ${total}.`, right: hit },
                  { text: 'It is new, so no stretch with sum 0 ends here', why: hit ? `${total} is already in the map.` : `${total} has not been seen before.`, right: !hit },
                  { text: `Only position ${i} matters`, why: 'The total covers everything from the start of the list.' }
                ]
              },
              vars: { i, best }, pseudoLine: 5, cppLine: 12, active: [i], pointers: { i }
            });
          }
          if (hit) {
            const at = first.get(total);
            const len = i - at;
            best = Math.max(best, len);
            push({ key: total, say: `The total is ${total} again, as at position ${at}. Positions ${at + 1} to ${i} add up to 0: length ${len}. The best is ${best}.`, vars: { i, total, best }, pseudoLine: [6, 7], cppLine: [13, 14], active: [i], found: Array.from({ length: len }, (_, t) => at + 1 + t), pointers: { i } });
          } else {
            first.set(total, i);
            push({ key: total, say: `The total is ${total}, which is new. Note position ${i} for it.`, vars: { i, total, best }, pseudoLine: [8, 9], cppLine: [15, 16], active: [i], pointers: { i } });
          }
        });
        push({ say: best ? `The longest stretch with sum 0 has ${best} number${best === 1 ? '' : 's'}.` : 'No total ever came back, so no stretch adds up to 0.', vars: { best }, pseudoLine: 10, cppLine: 19, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Leaving out `first[0] = -1`, so stretches from the very start are missed.',
    'Writing the position again each time a total comes back.',
    'Counting the position where the total was first seen as part of the stretch.'
  ],
  quiz: [
    {
      q: 'A string has only the letters A and B. You want the longest stretch with as many A as B. How do you use this lesson?',
      choices: [
        { text: 'Score A as $+1$ and B as $-1$, then look for sum $0$', why: 'Equal numbers of A and B cancel exactly.', right: true },
        { text: 'Score A as $1$ and B as $0$, then look for sum $0$', why: 'That finds stretches with no A at all.' },
        { text: 'Score A as $1$ and B as $2$, then look for equal numbers', why: 'The sums would not cancel when the counts are equal.' }
      ]
    },
    {
      q: 'All the numbers in a list are positive. What is the answer?',
      choices: [
        { text: '$0$', why: 'The total always grows, so it never comes back.', right: true },
        { text: '$1$', why: 'A single positive number is not 0.' },
        { text: 'The length of the list', why: 'The whole list adds up to something above 0.' }
      ]
    },
    {
      q: 'The totals of a list are $1, 3, 1, 3, 1$. How long is the longest stretch with sum $0$?',
      choices: [
        { text: '$4$', why: 'The total is 1 at position 0 and again at position 4.', right: true },
        { text: '$5$', why: 'Position 0 brought the total to 1, so it is not part of the stretch.' },
        { text: '$2$', why: 'That is what you get if the position of 1 is overwritten.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$ average',
    timeExplain: 'Each number needs one addition and one or two quick map operations.',
    space: '$O(n)$',
    spaceExplain: 'If no total ever repeats, all $n$ of them are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/largest-subarray-with-sum-0',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/largest-subarray-with-sum-0'
  }
};
