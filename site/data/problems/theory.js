export default {
  slug: 'theory',
  topic: 'sliding-window',
  title: 'Sliding Window Theory',
  summary: 'Learn the sliding window on its simplest problem: in a list of positive numbers, find the length of the longest unbroken stretch whose sum is at most $k$.',
  defaultInput: { nums: [3, 1, 2, 5, 1, 1, 2], k: 6 },
  extraInputs: [{ nums: [9, 8, 9], k: 5 }, { nums: [1, 1, 1], k: 10 }, { nums: [4], k: 4 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 2);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6)), k: 5 + Math.floor(Math.random() * 8) };
  },
  expected({ nums, k }) {
    let best = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j <= nums.length; j++) {
        if (nums.slice(i, j).reduce((a, b) => a + b, 0) <= k) best = Math.max(best, j - i);
      }
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int k) {',
    '    int best = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) { long long s = 0; for (int j = i; j < n; ++j) { s += a[j]; if (s <= k) best = max(best, j - i + 1); } }',
    '    return best;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 5}, {{4}, 4}, {{4}, 3}, {{9, 9, 9}, 5}, {{1, 1, 1}, 100}, {{5, 1, 1, 1, 5}, 3}, {{2, 7, 1}, 0}};',
    '  for (auto& f : fixed) if (longestWithin(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = 1 + rand() % 12;',
    '    int k = rand() % 50;',
    '    if (longestWithin(a, k) != ref(a, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Two fingers that only ever move right can replace a loop inside a loop.',
    uses: [
      { title: 'Staying under a limit', detail: 'Find the longest run of days in which you spent no more than a fixed budget.' },
      { title: 'A pattern, not one problem', detail: 'Longest text without a repeated letter, shortest stretch with a given sum, longest run with few mistakes: the same moves solve them all.' }
    ]
  },
  story: {
    title: 'A caterpillar on a branch',
    text: 'A window moves like a caterpillar. The front reaches forward one step. If the body is stretched too far, the back pulls up until it is comfortable again. Neither end ever goes backwards, so on a branch of $n$ steps the front makes at most $n$ moves and so does the back.'
  },
  guessFirst: {
    question: 'A `while` loop sits inside a `for` loop over $1{,}000$ numbers. The `while` loop only moves a left end to the right, and that end never goes past the right end. How often can its body run in total?',
    choices: [
      'Up to $1{,}000$ times for each number, so a million',
      'Up to $1{,}000$ times altogether',
      'Exactly once for each number'
    ],
    correctIndex: 1,
    explanation: 'The left end starts at $0$ and can move at most $1{,}000$ places before the list ends. It never goes back, so that limit is for the whole run and not for each number.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'every-start',
      name: 'Try every start',
      wasteful: null,
      idea: 'From every start, extend while the sum is at most $k$. Stop as soon as it gets too big, because positive numbers can only make it bigger.',
      hasCallStack: false,
      pseudo: [
        'best = 0',
        'for i from 0 to n - 1:',
        '  sum = 0',
        '  for j from i to n - 1:',
        '    sum = sum + nums[j]',
        '    if sum > k:',
        '      break',
        '    best = max(best, j - i + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestWithin(const vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    int best = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        long long sum = 0;',
        '        for (int j = i; j < n; ++j) {',
        '            sum += nums[j];',
        '            if (sum > k) {',
        '                break;',
        '            }',
        '            best = max(best, j - i + 1);',
        '        }',
        '    }',
        '    return best;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You have a budget of $6$ and want to buy as many neighbouring items on a shelf as you can. What is a plan that cannot fail?',
          answer: 'Begin at each item in turn and take the next ones until the money runs out.',
          choices: [
            { text: 'Begin at each item and take what follows while it fits', why: 'The best row has to begin somewhere, and you try every place.', right: true },
            { text: 'Buy the cheapest items', why: 'They may not stand next to each other.' },
            { text: 'Begin at the first item only', why: 'The best row may begin further along.' }
          ],
          code: ['from every start, take numbers while the sum is at most k'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do the two loops stand for?',
          answer: 'The outer one is the start $i$ of the stretch, the inner one its end $j$.',
          choices: [
            { text: 'The start and the end of the stretch', why: 'Two ends fix a stretch.', right: true },
            { text: 'Two different numbers to add', why: 'A stretch can hold more than two numbers.' },
            { text: 'The position and the budget', why: 'The budget $k$ never changes.' }
          ],
          code: ['for i from 0 to n - 1:', '  for j from i to n - 1:', '    add nums[j] to the stretch'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The stretch has sum $4$ and the next number is $1$, with $k = 6$. What happens?',
          answer: 'The sum becomes $5$, which still fits. The stretch is one longer, so compare it with the best.',
          choices: [
            { text: 'Add it, then compare the new length with the best', why: '$5$ is at most $6$.', right: true },
            { text: 'Stop, because $5$ is not $6$', why: 'The sum may be anything up to $k$.' },
            { text: 'Drop the first number', why: 'Nothing is too big yet.' }
          ],
          code: ['for i from 0 to n - 1:', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    best = max(best, j - i + 1)'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is fresh for every start, and what lasts for the whole run?',
          answer: '`sum` is fresh for each start. `best` lasts.',
          choices: [
            { text: '`sum` is fresh, `best` lasts', why: 'A new stretch starts empty, and the record stands.', right: true },
            { text: '`best` is fresh, `sum` lasts', why: 'You would forget the record and mix the sums of different stretches.' },
            { text: 'Both last', why: 'Then the second stretch would start with the first one in its sum.' }
          ],
          code: ['best = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    best = max(best, j - i + 1)'],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The sum has gone above $k$. Is it worth adding more numbers to this stretch?',
          answer: 'It is not. All numbers are positive, so the sum can only grow. Leave the inner loop.',
          choices: [
            { text: 'Stop, the sum can only grow', why: 'With positive numbers a stretch that is too big stays too big.', right: true },
            { text: 'Go on, it may come down again', why: 'That needs a negative number, and there are none.' },
            { text: 'Go on, but do not count', why: 'It is not wrong, only wasted work.' }
          ],
          code: ['best = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    if sum > k:', '      break', '    best = max(best, j - i + 1)'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Every number is larger than $k$. What is the answer?',
          answer: '$0$. The inner loop breaks at once each time and `best` is never raised.',
          choices: [
            { text: '$0$', why: 'Not even one number fits.', right: true },
            { text: '$1$', why: 'One number alone is already above $k$.' },
            { text: '$-1$', why: 'The task asks for a length, and none fits, so it is $0$.' }
          ],
          code: ['best = 0', 'for i from 0 to n - 1:', '  sum = 0', '  for j from i to n - 1:', '    sum = sum + nums[j]', '    if sum > k:', '      break', '    best = max(best, j - i + 1)', 'return best'],
          added: [8]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), ...o });
        let best = 0;
        let asks = 0;
        push({ say: `Find the longest stretch with a sum of at most ${k}.`, vars: { n, k, best }, pseudoLine: 0, cppLine: 6 });
        for (let i = 0; i < n; i++) {
          let sum = 0;
          for (let j = i; j < n; j++) {
            const before = sum;
            sum += nums[j];
            const over = sum > k;
            if (asks < 3 && j > i && (over || asks === 0)) {
              asks++;
              push({
                say: `The stretch began at position ${i}. Its sum is ${before}, and the next number is ${nums[j]}.`,
                ask: {
                  q: `The sum is ${before}, the next number is ${nums[j]}, and the limit is ${k}. What happens?`,
                  choices: [
                    { text: 'It fits: the stretch grows', why: over ? `${before} + ${nums[j]} = ${sum}, which is above ${k}.` : `${before} + ${nums[j]} = ${sum}, which is at most ${k}.`, right: !over },
                    { text: 'It is too much: go to the next start', why: over ? `${before} + ${nums[j]} = ${sum}, and it can only grow from there.` : `${sum} is still within the limit.`, right: over },
                    { text: `Skip the ${nums[j]} and take the one after it`, why: 'A stretch may not have holes.' }
                  ]
                },
                vars: { i, j, sum: before, best }, pseudoLine: 3, cppLine: 9, active: [j], range: [i, j], pointers: { i, j }
              });
            }
            if (over) {
              push({ say: `The sum would be ${sum}, more than ${k}. Leave this start.`, vars: { i, j, sum, best }, pseudoLine: [4, 5, 6], cppLine: [10, 11, 12], active: [j], range: [i, j], pointers: { i, j } });
              break;
            }
            best = Math.max(best, j - i + 1);
            push({ say: `Positions ${i} to ${j} add up to ${sum}. The length is ${j - i + 1} and the best is ${best}.`, vars: { i, j, sum, best }, pseudoLine: [4, 5, 7], cppLine: [10, 11, 14], active: [j], range: [i, j], pointers: { i, j } });
          }
        }
        push({ say: best ? `The longest stretch within ${k} has ${best} number${best === 1 ? '' : 's'}.` : `Every number is above ${k}, so the answer is 0.`, vars: { k, best }, pseudoLine: 8, cppLine: 17, result: best });
        return steps;
      }
    },
    {
      id: 'window',
      name: 'Sliding window',
      wasteful: 'Each new start throws the sum away and adds up nearly the same numbers again.',
      idea: 'Keep one window from `left` to `right`. Let the next number in on the right. While the sum is above $k$, drop numbers on the left. After that the window is valid, so measure it.',
      hasCallStack: false,
      pseudo: [
        'left = 0',
        'sum = 0',
        'best = 0',
        'for right from 0 to n - 1:',
        '  sum = sum + nums[right]',
        '  while sum > k:',
        '    sum = sum - nums[left]',
        '    left = left + 1',
        '  best = max(best, right - left + 1)',
        'return best'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int longestWithin(const vector<int>& nums, int k) {',
        '    int n = static_cast<int>(nums.size());',
        '    int left = 0;',
        '    long long sum = 0;',
        '    int best = 0;',
        '    for (int right = 0; right < n; ++right) {',
        '        sum += nums[right];',
        '        while (sum > k) {',
        '            sum -= nums[left];',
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
          question: 'You carry a row of items worth $6$, your limit, and pick up the next one. It is too much now. What is the least you must do?',
          answer: 'Put items down from the back of the row until it fits again, and keep the rest.',
          choices: [
            { text: 'Put down items from the back until it fits', why: 'The rest of the row is still good, so nothing has to be added up again.', right: true },
            { text: 'Put everything down and begin at the new item', why: 'You may throw away a long row that would still fit.' },
            { text: 'Refuse the new item and stop', why: 'Longer rows may come later.' }
          ],
          code: ['let one number in on the right; drop numbers on the left while the sum is too big'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which end of the window does the `for` loop move?',
          answer: 'The right end. Every number is let in once. The left end only follows when it must.',
          choices: [
            { text: 'The right end', why: 'It lets each number in exactly once.', right: true },
            { text: 'The left end', why: 'It moves only when the window is too big.' },
            { text: 'Both ends by one each time', why: 'Then the window could never grow.' }
          ],
          code: ['for right from 0 to n - 1:', '  let nums[right] in', '  drop from the left while the sum is too big'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The left end moves one place to the right. What happens to `sum`?',
          answer: 'The number that leaves is taken off: `sum = sum - nums[left]`, and only then does `left` move.',
          choices: [
            { text: 'Subtract the number that leaves', why: 'The sum then matches the window again.', right: true },
            { text: 'Add up the window again', why: 'It is right, but it brings back the slow inner loop.' },
            { text: 'Subtract $1$', why: 'You subtract the value that leaves, not a position.' }
          ],
          code: ['for right from 0 to n - 1:', '  sum = sum + nums[right]', '  while the sum is too big:', '    sum = sum - nums[left]', '    left = left + 1'],
          added: [1, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you need to know about the window at any time?',
          answer: 'Its left end, its sum and the best length so far. The right end is the loop counter.',
          choices: [
            { text: 'The left end, the sum and the best length', why: 'The numbers themselves stay in the list.', right: true },
            { text: 'A copy of the numbers inside', why: 'The two ends already say which numbers are inside.' },
            { text: 'All the earlier windows', why: 'A finished window matters only through its length.' }
          ],
          code: ['left = 0', 'sum = 0', 'best = 0', 'for right from 0 to n - 1:', '  sum = sum + nums[right]', '  while the sum is too big:', '    sum = sum - nums[left]', '    left = left + 1'],
          added: [0, 1, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'The window $[1, 1, 1]$ is at the limit $3$ and a $3$ comes in. Is an `if` enough, or must it be a `while`?',
          answer: 'A `while`. All three $1$s have to go before the $3$ fits.',
          choices: [
            { text: 'A `while`, because several numbers may have to leave', why: 'One big number can push out many small ones.', right: true },
            { text: 'An `if`, because one number came in', why: 'After dropping one $1$ the sum is still $5$.' },
            { text: 'Neither, the $3$ is skipped', why: 'Every number has to be let in, or there would be a hole.' }
          ],
          code: ['left = 0', 'sum = 0', 'best = 0', 'for right from 0 to n - 1:', '  sum = sum + nums[right]', '  while sum > k:', '    sum = sum - nums[left]', '    left = left + 1', '  best = max(best, right - left + 1)'],
          added: [5, 8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One number alone is larger than $k$. What does the window do?',
          answer: 'It drops everything, even that number, and is empty: `left` is `right + 1`, so the length is $0$.',
          choices: [
            { text: 'It becomes empty, with length $0$', why: '$right - left + 1$ is $0$ when `left` has passed `right` by one.', right: true },
            { text: 'It keeps the number, with length $1$', why: 'The sum would still be above $k$, so the `while` goes on.' },
            { text: '`left` runs out of the list', why: 'Once the window is empty the sum is $0$, and the `while` stops.' }
          ],
          code: ['left = 0', 'sum = 0', 'best = 0', 'for right from 0 to n - 1:', '  sum = sum + nums[right]', '  while sum > k:', '    sum = sum - nums[left]', '    left = left + 1', '  best = max(best, right - left + 1)', 'return best'],
          added: [9]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), ...o });
        let left = 0;
        let sum = 0;
        let best = 0;
        let asks = 0;
        const gone = () => Array.from({ length: left }, (_, t) => t);
        push({ say: `The window is empty. The limit is ${k}.`, vars: { k, sum, best }, pseudoLine: [0, 1, 2], cppLine: [6, 7, 8] });
        for (let right = 0; right < n; right++) {
          sum += nums[right];
          push({ say: `Let ${nums[right]} in. The sum is ${sum}.`, vars: { left, right, sum, best }, pseudoLine: 4, cppLine: 10, active: [right], range: [left, right], sorted: gone(), pointers: { left, right } });
          if (asks < 4 && (sum > k ? true : asks === 0 && right > 0)) {
            asks++;
            const over = sum > k;
            push({
              say: `The window holds positions ${left} to ${right}, with sum ${sum}.`,
              ask: {
                q: `The sum is ${sum} and the limit is ${k}. What is the next move?`,
                choices: [
                  { text: `Drop ${nums[left]} on the left`, why: over ? 'The window is too big, and the left end is the only one that can give way.' : 'The window fits, so nothing has to leave.', right: over },
                  { text: 'Measure the window', why: over ? 'A window that is too big does not count.' : `${sum} is at most ${k}, so this window is valid.`, right: !over },
                  { text: `Take ${nums[right]} out again`, why: 'The right end never goes back.' }
                ]
              },
              vars: { left, right, sum, best }, pseudoLine: 5, cppLine: 11, active: [right], range: [left, right], sorted: gone(), pointers: { left, right }
            });
          }
          while (sum > k) {
            const out = nums[left];
            sum -= out;
            left++;
            push({ say: `${sum + out} is too much. Drop ${out}. The sum is now ${sum}.`, vars: { left, right, sum, best }, pseudoLine: [5, 6, 7], cppLine: [11, 12, 13], active: [right], ...(left <= right ? { range: [left, right] } : {}), sorted: gone(), pointers: left < n ? { left, right } : { right } });
          }
          const len = right - left + 1;
          best = Math.max(best, len);
          push({ say: len ? `The window fits. Its length is ${len}, and the best is ${best}.` : `Nothing is left in the window, so its length is 0. The best is ${best}.`, vars: { left, right, sum, best }, pseudoLine: 8, cppLine: 15, active: len ? [right] : [], ...(len ? { range: [left, right] } : {}), sorted: gone(), pointers: left < n ? { left, right } : { right } });
        }
        push({ say: best ? `The longest stretch within ${k} has ${best} number${best === 1 ? '' : 's'}.` : `Every number is above ${k}, so the answer is 0.`, vars: { k, best }, pseudoLine: 9, cppLine: 17, sorted: gone(), result: best });
        return steps;
      }
    }
  ],
  slips: [
    'Using `if` where `while` is needed. One new number can force several others out.',
    'Moving `left` first and then subtracting `nums[left]`, which takes off the wrong number.',
    'Using a window when numbers can be negative. The sum may then drop when the window grows, and the whole argument fails.'
  ],
  quiz: [
    {
      q: 'You now want the shortest stretch with a sum of at least $k$. Where do you measure the window?',
      choices: [
        { text: 'Inside the `while`, just before dropping a number', why: 'For the shortest, you shrink while the window is still good, so each good window is measured there.', right: true },
        { text: 'After the `while`, as before', why: 'By then the window has just stopped being good.' },
        { text: 'Before the loop starts', why: 'The window is still empty then.' }
      ]
    },
    {
      q: 'The list is [2, 2, 2, 2] and $k = 5$. How long is the longest stretch?',
      choices: [
        { text: '$2$', why: '$2 + 2 = 4$ fits, and a third 2 would make 6.', right: true },
        { text: '$3$', why: '$2 + 2 + 2 = 6$ is above 5.' },
        { text: '$5$', why: '$k$ is a limit on the sum, not on the length.' }
      ]
    },
    {
      q: 'Which question fits a sliding window badly?',
      choices: [
        { text: 'Pick any numbers, not only neighbours, with the largest sum up to $k$', why: 'A window is one unbroken stretch and cannot skip numbers.', right: true },
        { text: 'The longest text with at most two different letters', why: 'Growing can only break the rule and shrinking can only repair it, which is what a window needs.' },
        { text: 'The largest sum of three neighbours', why: 'A window of fixed width does this: one in, one out.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'The right end moves $n$ times. The left end moves at most $n$ times in the whole run. Trying every start can take $O(n^2)$.',
    space: '$O(1)$',
    spaceExplain: 'Two ends, one sum and the best length.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/theory',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/template-mental-model'
  }
};
