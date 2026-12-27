export default {
  slug: 'max-consecutive-ones-iii',
  topic: 'sliding-window',
  title: 'Max Consecutive Ones III',
  summary: 'A list has only $0$s and $1$s. You may turn at most $k$ zeros into ones. Find the length of the longest unbroken run of ones you can get.',
  defaultInput: { nums: [1, 1, 0, 0, 1, 1, 0, 1], k: 1 },
  extraInputs: [{ nums: [0, 0, 0], k: 0 }, { nums: [0, 0, 0], k: 5 }, { nums: [1, 1, 1], k: 0 }],
  makeInput() {
    const n = 7 + Math.floor(Math.random() * 2);
    return { nums: Array.from({ length: n }, () => (Math.random() < 0.55 ? 1 : 0)), k: Math.floor(Math.random() * 3) };
  },
  expected({ nums, k }) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j <= nums.length; j++) {
        if (nums.slice(i, j).filter((x) => x === 0).length <= k) best = Math.max(best, j - i);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int best = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) { int z = 0; for (int j = i; j < n; ++j) { z += a[j] == 0; if (z <= k) best = max(best, j - i + 1); } }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 1}, {{0}, 0}, {{0}, 1}, {{1}, 0}, {{0, 0, 0}, 0}, {{0, 0, 0}, 9}, {{1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0}, 2}};',
    '  for (auto& f : fixed) if (longestOnes(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 35);',
    '    for (int& x : a) x = rand() % 2;',
    '    int k = rand() % 6;',
    '    if (longestOnes(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The task talks about flipping. Say it another way and nothing is flipped at all.',
    uses: [
      { title: 'Streaks with a joker', detail: 'What is your longest streak of practice days if one missed day is forgiven?' },
      { title: 'Lines with few faults', detail: 'Find the longest stretch of a production line with at most two bad parts.' }
    ]
  },
  story: {
    title: 'Change the question, keep the answer',
    text: 'Which zeros should be flipped? It sounds like a choice with many options. But a run of ones after flipping is simply a stretch that had at most $k$ zeros before. So you look for the longest stretch with at most $k$ zeros, and the flipping never has to happen.'
  },
  guessFirst: {
    question: 'The list is $[1, 0, 1, 1, 0, 1, 1, 1]$ and you may flip one zero. Which zero should you flip?',
    choices: [
      'The first one',
      'Either one, the result is the same',
      'The second one'
    ],
    correctIndex: 2,
    explanation: 'Flipping the second zero joins $2$ ones and $3$ ones into a run of $6$. Flipping the first joins only $1$ and $2$ into a run of $4$.'
  },
  onlyOneNote: 'Trying every start works too and is shown in "Sliding Window Theory". Here the new idea is how to turn a task about flipping into a window.',
  approaches: [
    {
      id: 'window',
      name: 'Window with at most k zeros',
      wasteful: null,
      idea: 'Grow the window to the right and count its zeros. While there are more than $k$, drop numbers on the left. Every valid window can be made all ones.',
      hasCallStack: false,
      pseudo: [
        'left = 0',
        'zeros = 0',
        'best = 0',
        'for right from 0 to n - 1:',
        '  if nums[right] == 0:',
        '    zeros = zeros + 1',
        '  while zeros > k:',
        '    if nums[left] == 0:',
        '      zeros = zeros - 1',
        '    left = left + 1',
        '  best = max(best, right - left + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestOnes(const vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    int left = 0;',
        '    int zeros = 0;',
        '    int best = 0;',
        '    for (int right = 0; right < n; ++right) {',
        '        if (nums[right] == 0) {',
        '            zeros++;',
        '        }',
        '        while (zeros > k) {',
        '            if (nums[left] == 0) {',
        '                zeros--;',
        '            }',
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
          question: 'You may flip up to $2$ zeros. Which stretches can become all ones?',
          answer: 'Exactly those with at most $2$ zeros in them.',
          choices: [
            { text: 'Stretches with at most $2$ zeros', why: 'Flip each of its zeros and only ones remain.', right: true },
            { text: 'Stretches with exactly $2$ zeros', why: 'You are allowed to flip fewer.' },
            { text: 'Stretches of length $2$', why: 'The limit is on the zeros, not on the length.' }
          ],
          code: ['find the longest stretch with at most k zeros'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens at each step of the `for` loop?',
          answer: 'One more number comes in on the right, and the left end follows if it must.',
          choices: [
            { text: 'The next number enters on the right', why: 'Each number is let in once.', right: true },
            { text: 'The next zero is flipped', why: 'Nothing is ever flipped. Zeros are only counted.' },
            { text: 'A new window starts', why: 'The old window goes on, only its ends move.' }
          ],
          code: ['for right from 0 to n - 1:', '  let nums[right] in', '  drop from the left while there are too many zeros'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'A $1$ comes in. What happens to `zeros`?',
          answer: 'Nothing. Only a $0$ changes the count.',
          choices: [
            { text: 'It stays the same', why: 'A 1 costs no flip.', right: true },
            { text: 'It goes back to $0$', why: 'The zeros in the window are still there.' },
            { text: 'It goes up by $1$', why: 'You count zeros, not numbers.' }
          ],
          code: ['for right from 0 to n - 1:', '  if nums[right] == 0:', '    zeros = zeros + 1', '  drop from the left while there are too many zeros'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What describes the window well enough?',
          answer: 'Its left end and the number of zeros inside.',
          choices: [
            { text: 'The left end and the number of zeros', why: 'The rule asks only how many zeros there are.', right: true },
            { text: 'The positions of all zeros', why: 'It can work, but a single count is enough.' },
            { text: 'The number of ones in the whole list', why: 'It says nothing about this stretch.' }
          ],
          code: ['left = 0', 'zeros = 0', 'best = 0', 'for right from 0 to n - 1:', '  if nums[right] == 0:', '    zeros = zeros + 1', '  drop from the left while there are too many zeros', '  best = max(best, right - left + 1)'],
          added: [0, 1, 2, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'There is one zero too many, and the number at the left end is a $1$. You drop it. Are you done?',
          answer: 'Not yet. Dropping a $1$ does not lower `zeros`, so keep going until a zero has left.',
          choices: [
            { text: 'Keep dropping until a zero leaves', why: 'Only a zero leaving brings the count down.', right: true },
            { text: 'Done, one number came in and one went out', why: 'The window still has too many zeros.' },
            { text: 'Lower `zeros` anyway', why: 'The count would no longer match the window.' }
          ],
          code: ['left = 0', 'zeros = 0', 'best = 0', 'for right from 0 to n - 1:', '  if nums[right] == 0:', '    zeros = zeros + 1', '  while zeros > k:', '    if nums[left] == 0:', '      zeros = zeros - 1', '    left = left + 1', '  best = max(best, right - left + 1)'],
          added: [6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: '$k = 0$ and the list is $[0, 1]$. What does the window do at the first number?',
          answer: 'The zero enters and is dropped at once. The window is empty, and its length is $0$.',
          choices: [
            { text: 'It lets the zero in and drops it again', why: '`left` becomes $1$ while `right` is $0$, so the length is $0$.', right: true },
            { text: 'It never lets the zero in', why: 'Every number enters. The `while` then repairs the window.' },
            { text: 'It keeps the zero, with length $1$', why: 'With $k = 0$ no zero is allowed.' }
          ],
          code: ['left = 0', 'zeros = 0', 'best = 0', 'for right from 0 to n - 1:', '  if nums[right] == 0:', '    zeros = zeros + 1', '  while zeros > k:', '    if nums[left] == 0:', '      zeros = zeros - 1', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [11]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        let left = 0;
        let zeros = 0;
        let best = 0;
        let asks = 0;
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), sorted: Array.from({ length: left }, (_, t) => t), ...o });
        push({ say: `Find the longest stretch with at most ${k} zero${k === 1 ? '' : 's'}.`, vars: { k, zeros, best }, pseudoLine: [0, 1, 2], cppLine: [6, 7, 8] });
        for (let right = 0; right < n; right++) {
          const zero = nums[right] === 0;
          if (zero) zeros++;
          push({ say: zero ? `A 0 comes in. The window has ${zeros} zero${zeros === 1 ? '' : 's'}.` : `A 1 comes in. The window still has ${zeros} zero${zeros === 1 ? '' : 's'}.`, vars: { left, right, zeros, best }, pseudoLine: zero ? [4, 5] : 4, cppLine: zero ? [10, 11] : 10, active: [right], range: [left, right], pointers: { left, right } });
          const over = zeros > k;
          if (asks < 3 && (over || (asks === 0 && right > 0))) {
            asks++;
            push({
              say: `The window covers positions ${left} to ${right}.`,
              ask: {
                q: `The window has ${zeros} zero${zeros === 1 ? '' : 's'}, and you may flip ${k}. What now?`,
                choices: [
                  { text: 'Measure this window', why: over ? 'Not all of its zeros can be flipped.' : 'All its zeros can be flipped, so it counts.', right: !over },
                  { text: 'Drop from the left until a zero has gone', why: over ? 'Only then is the number of zeros allowed again.' : 'Nothing has to leave yet.', right: over },
                  { text: 'Start a new window here', why: 'You would give up a part that is still good.' }
                ]
              },
              vars: { left, right, zeros, best }, pseudoLine: 6, cppLine: 13, active: [right], range: [left, right], pointers: { left, right }
            });
          }
          while (zeros > k) {
            const out = nums[left];
            if (out === 0) zeros--;
            left++;
            push({ say: out === 0 ? `Drop the 0 on the left. Now there ${zeros === 1 ? 'is 1 zero' : `are ${zeros} zeros`} inside.` : 'Drop the 1 on the left. That does not help yet.', vars: { left, right, zeros, best }, pseudoLine: out === 0 ? [6, 7, 8, 9] : [6, 7, 9], cppLine: out === 0 ? [13, 14, 15, 17] : [13, 14, 17], active: [right], ...(left <= right ? { range: [left, right] } : {}), pointers: left < n ? { left, right } : { right } });
          }
          const len = right - left + 1;
          best = Math.max(best, len);
          push({ say: len ? `This window can become all ones. Its length is ${len}, and the best is ${best}.` : `The window is empty. The best is ${best}.`, vars: { left, right, zeros, best }, pseudoLine: 10, cppLine: 19, active: len ? [right] : [], ...(len ? { range: [left, right] } : {}), pointers: left < n ? { left, right } : { right } });
        }
        push({ say: `The longest run you can get has ${best} one${best === 1 ? '' : 's'}.`, vars: { k, best }, pseudoLine: 11, cppLine: 21, result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Really flipping zeros in the list. Then you have to flip them back when the window moves on.',
    'Lowering `zeros` each time `left` moves, even when a $1$ leaves.',
    'Looking for exactly $k$ zeros. A list with fewer zeros would then give no answer.'
  ],
  quiz: [
    {
      q: 'The list is [1, 1, 1] and $k = 2$. What is the answer?',
      choices: [
        { text: '$3$', why: 'You may flip up to 2 zeros, but there are none and you need none.', right: true },
        { text: '$5$', why: 'Flipping does not make the list longer.' },
        { text: '$1$', why: 'All three ones already stand together.' }
      ]
    },
    {
      q: 'The list is [0, 1, 0, 1, 0] and $k = 2$. What is the answer?',
      choices: [
        { text: '$4$', why: 'The first four numbers hold two zeros. All five would hold three.', right: true },
        { text: '$5$', why: 'That needs three flips.' },
        { text: '$3$', why: 'Four neighbours with two zeros are possible.' }
      ]
    },
    {
      q: 'Can this window be used for "make the longest run of one same letter by changing at most $k$ letters"?',
      choices: [
        { text: 'It can, but the most common letter in the window has to be found', why: 'All letters except the most common one would have to change, so those are what you count.', right: true },
        { text: 'It cannot, letters are not numbers', why: 'The window only counts, so it does not care.' },
        { text: 'It can, without any change', why: 'There is no fixed "zero" to count any more.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each number enters the window once and leaves it at most once.',
    space: '$O(1)$',
    spaceExplain: 'A few counters, however long the list is.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/max-consecutive-ones-iii',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/max-consecutive-ones-iii'
  }
};
