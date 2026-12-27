export default {
  slug: 'binary-subarrays-with-sum',
  topic: 'sliding-window',
  title: 'Binary Subarrays With Sum',
  summary: 'A list has only $0$s and $1$s. Count how many unbroken stretches add up to exactly `goal`.',
  defaultInput: { nums: [1, 0, 1, 0, 1], goal: 2 },
  extraInputs: [{ nums: [0, 0, 0], goal: 0 }, { nums: [1, 1, 1], goal: 5 }, { nums: [1], goal: 1 }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 3);
    return { nums: Array.from({ length: n }, () => (Math.random() < 0.5 ? 1 : 0)), goal: Math.floor(Math.random() * 4) };
  },
  expected({ nums, goal }) {
    let count = 0;
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j <= nums.length; j++) {
        if (nums.slice(i, j).reduce((a, b) => a + b, 0) === goal) count++;
      }
    }
    return count;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int g) {',
    '    int c = 0, n = a.size();',
    '    for (int i = 0; i < n; ++i) { int s = 0; for (int j = i; j < n; ++j) { s += a[j]; c += s == g; } }',
    '    return c;',
    '  };',
    '  vector<pair<vector<int>, int>> fixed = {{{}, 0}, {{0}, 0}, {{1}, 0}, {{1}, 1}, {{0, 0, 0, 0, 0}, 0}, {{1, 0, 1, 0, 1}, 2}, {{1, 1}, 9}};',
    '  for (auto& f : fixed) if (countExact(f.first, f.second) != ref(f.first, f.second)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 40);',
    '    for (int& x : a) x = rand() % 2;',
    '    int g = rand() % 8;',
    '    if (countExact(a, g) != ref(a, g)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A window is good at "at most" and bad at "exactly". One subtraction turns the first into the second.',
    uses: [
      { title: 'Exactly three faults', detail: 'Count the stretches of a checklist with exactly three failed checks: those with at most three, minus those with at most two.' },
      { title: 'Works for many rules', detail: 'The same subtraction counts stretches with exactly $k$ odd numbers or exactly $k$ different values.' }
    ]
  },
  story: {
    title: 'Counting people who are exactly 30',
    text: 'If you know how many people are at most $30$ years old and how many are at most $29$, you know how many are exactly $30$. You never have to look for them. When "exactly" is awkward and "at most" is easy, count twice and subtract.'
  },
  guessFirst: {
    question: 'A valid window covers positions $2$ to $6$. The rule is "at most $k$ ones". How many valid stretches end at position $6$?',
    choices: ['$5$', '$1$', '$15$'],
    correctIndex: 0,
    explanation: 'Start at $2$, $3$, $4$, $5$ or $6$. Making a stretch shorter cannot add ones, so all of these are valid too. That is as many as the window has numbers.'
  },
  onlyOneNote: 'The tally from "Count subarrays with given sum" solves this too, using a map that can grow with the list. Here the new idea is how to count with windows, which needs only a few variables.',
  approaches: [
    {
      id: 'at-most-twice',
      name: 'At most goal, minus at most goal - 1',
      wasteful: null,
      idea: 'Write a window that counts stretches with sum at most `limit`. Run it for `goal` and for `goal - 1`. The difference is the number of stretches with sum exactly `goal`.',
      hasCallStack: false,
      pseudo: [
        'procedure atMost(nums, limit):',
        '  if limit < 0:',
        '    return 0',
        '  left = 0',
        '  sum = 0',
        '  count = 0',
        '  for right from 0 to length of nums - 1:',
        '    sum = sum + nums[right]',
        '    while sum > limit:',
        '      sum = sum - nums[left]',
        '      left = left + 1',
        '    count = count + (right - left + 1)',
        '  return count',
        'procedure countExact(nums, goal):',
        '  return atMost(nums, goal) - atMost(nums, goal - 1)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int atMost(const vector<int>& nums, int limit) {',
        '    if (limit < 0) {',
        '        return 0;',
        '    }',
        '    int n = static_cast<int>(nums.size());',
        '    int left = 0;',
        '    int sum = 0;',
        '    int count = 0;',
        '    for (int right = 0; right < n; ++right) {',
        '        sum += nums[right];',
        '        while (sum > limit) {',
        '            sum -= nums[left];',
        '            left++;',
        '        }',
        '        count += right - left + 1;',
        '    }',
        '    return count;',
        '}',
        '',
        'int countExact(const vector<int>& nums, int goal) {',
        '    return atMost(nums, goal) - atMost(nums, goal - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'There are $12$ stretches with at most $2$ ones and $9$ with at most $1$ one. How many have exactly $2$?',
          answer: '$12 - 9 = 3$.',
          choices: [
            { text: '$3$', why: 'Take away those with fewer than $2$ ones, and exactly $2$ remain.', right: true },
            { text: '$12$', why: 'That also counts stretches with $0$ or $1$ ones.' },
            { text: '$21$', why: 'Adding counts the smaller ones twice.' }
          ],
          code: ['exactly goal = (at most goal) - (at most goal - 1)'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Inside `atMost`, which stretches are counted when the right end is at position `right`?',
          answer: 'All valid ones that end at `right`. Each stretch has one end, so none is counted twice.',
          choices: [
            { text: 'The valid ones that end at `right`', why: 'Going over all right ends covers each stretch once.', right: true },
            { text: 'The valid ones that start at `right`', why: 'Their numbers have not come in yet.' },
            { text: 'Only the longest valid one', why: 'This time you count all of them.' }
          ],
          code: ['procedure atMost(nums, limit):', '  for right from 0 to length of nums - 1:', '    let nums[right] in and repair the window', '    count the stretches that end at right'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'After the repair, the window covers positions $3$ to $5$. By how much does the count grow?',
          answer: 'By $5 - 3 + 1 = 3$: starts at $3$, $4$ and $5$.',
          choices: [
            { text: 'By $3$, the length of the window', why: 'Each start inside the window gives one valid stretch.', right: true },
            { text: 'By $1$, the window itself', why: 'Shorter stretches with the same end are valid as well.' },
            { text: 'By $6$, all stretches inside it', why: 'Those that end earlier were already counted.' }
          ],
          code: ['procedure atMost(nums, limit):', '  for right from 0 to length of nums - 1:', '    sum = sum + nums[right]', '    repair the window', '    count = count + (right - left + 1)'],
          added: [2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does `atMost` keep while it runs?',
          answer: 'The left end, the sum of the window and the count.',
          choices: [
            { text: 'The left end, the sum and the count', why: 'Three numbers, however long the list is.', right: true },
            { text: 'A map of running totals', why: 'That is the other method. The window does without it.' },
            { text: 'The best length', why: 'You are counting, not looking for the longest.' }
          ],
          code: ['procedure atMost(nums, limit):', '  left = 0', '  sum = 0', '  count = 0', '  for right from 0 to length of nums - 1:', '    sum = sum + nums[right]', '    repair the window', '    count = count + (right - left + 1)', '  return count'],
          added: [1, 2, 3, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why not use one window with the rule "sum is exactly `goal`"?',
          answer: 'Because of zeros. If the window is $[0, 0, 1]$ and `goal` is $1$, dropping a zero keeps it valid. You could not tell when to stop dropping.',
          choices: [
            { text: 'Zeros can leave without changing the sum', why: 'Several starts are valid for the same end, and a single left end shows only one of them.', right: true },
            { text: 'The sum can never be exactly `goal`', why: 'It can, for example $[1, 0, 1]$ for goal $2$.' },
            { text: 'It would need more memory', why: 'The trouble is counting them all, not memory.' }
          ],
          code: ['procedure atMost(nums, limit):', '  left = 0', '  sum = 0', '  count = 0', '  for right from 0 to length of nums - 1:', '    sum = sum + nums[right]', '    while sum > limit:', '      sum = sum - nums[left]', '      left = left + 1', '    count = count + (right - left + 1)', '  return count', 'procedure countExact(nums, goal):', '  return atMost(nums, goal) - atMost(nums, goal - 1)'],
          added: [6, 7, 8, 11, 12]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'With `goal = 0`, the second call is `atMost(nums, -1)`. What must it return, and why does it need a check?',
          answer: '$0$. No stretch has a sum below $0$. Without the check, the `while` would never be satisfied and `left` would run out of the list.',
          choices: [
            { text: '$0$, and the check keeps `left` inside the list', why: 'Even an empty window has sum $0$, which is above $-1$.', right: true },
            { text: '$0$, and the check only saves time', why: 'Without it the code reads outside the list.' },
            { text: 'The number of zeros', why: 'A zero has sum $0$, which is more than $-1$.' }
          ],
          code: ['procedure atMost(nums, limit):', '  if limit < 0:', '    return 0', '  left = 0', '  sum = 0', '  count = 0', '  for right from 0 to length of nums - 1:', '    sum = sum + nums[right]', '    while sum > limit:', '      sum = sum - nums[left]', '      left = left + 1', '    count = count + (right - left + 1)', '  return count', 'procedure countExact(nums, goal):', '  return atMost(nums, goal) - atMost(nums, goal - 1)'],
          added: [1, 2]
        }
      ],
      generateSteps({ nums, goal }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        const got = [];
        let asks = 0;
        const push = (o) => steps.push({
          items: items.map((it) => ({ ...it })),
          trays: [{ label: 'results of atMost', items: got.map((g, id) => ({ id: `g${id}`, val: `at most ${g.limit}: ${g.count}` })), active: [] }],
          ...o
        });
        const run = (limit) => {
          if (limit < 0) {
            got.push({ limit, count: 0 });
            push({ say: `Nothing has a sum below 0, so atMost(${limit}) is 0.`, vars: { limit }, pseudoLine: [1, 2], cppLine: [4, 5] });
            return 0;
          }
          let left = 0;
          let sum = 0;
          let count = 0;
          push({ say: `Count the stretches with a sum of at most ${limit}.`, vars: { limit, sum, count }, pseudoLine: [3, 4, 5], cppLine: [8, 9, 10] });
          for (let right = 0; right < n; right++) {
            sum += nums[right];
            push({ say: `Let ${nums[right]} in. The sum is ${sum}.`, vars: { limit, left, right, sum, count }, pseudoLine: 7, cppLine: 12, active: [right], range: [left, right], pointers: { left, right } });
            while (sum > limit) {
              const out = nums[left];
              sum -= out;
              left++;
              push({ say: `The sum was above ${limit}. Drop ${out} on the left. The sum is ${sum}.`, vars: { limit, left, right, sum, count }, pseudoLine: [8, 9, 10], cppLine: [13, 14, 15], active: [right], ...(left <= right ? { range: [left, right] } : {}), pointers: left < n ? { left, right } : { right } });
            }
            const len = right - left + 1;
            if (asks < 3 && len >= 2) {
              asks++;
              push({
                say: `The window covers positions ${left} to ${right}, and its sum ${sum} is allowed.`,
                ask: {
                  q: `The window covers positions ${left} to ${right}. How many allowed stretches end at position ${right}?`,
                  choices: [
                    { text: `${len}`, why: `They can start anywhere from ${left} to ${right}. A shorter stretch cannot have a larger sum.`, right: true },
                    { text: '1', why: 'The shorter ones that end here are allowed too.' },
                    { text: `${(len * (len + 1)) / 2}`, why: 'That counts every stretch inside the window, also those that end earlier.' }
                  ]
                },
                vars: { limit, left, right, sum, count }, pseudoLine: 8, cppLine: 13, active: [right], range: [left, right], pointers: { left, right }
              });
            }
            count += len;
            push({ say: len ? `${len} stretch${len === 1 ? ' ends' : 'es end'} here. The count is ${count}.` : `The window is empty, so nothing is added. The count is ${count}.`, vars: { limit, left, right, sum, count }, pseudoLine: 11, cppLine: 17, active: len ? [right] : [], ...(len ? { range: [left, right] } : {}), pointers: left < n ? { left, right } : { right } });
          }
          got.push({ limit, count });
          push({ say: `atMost(${limit}) is ${count}.`, vars: { limit, count }, pseudoLine: 12, cppLine: 19 });
          return count;
        };
        push({ say: `Count the stretches with sum exactly ${goal}. First those with at most ${goal}, then those with at most ${goal - 1}.`, vars: { goal }, pseudoLine: 14, cppLine: 23 });
        const a = run(goal);
        const b = run(goal - 1);
        push({ say: `${a} - ${b} = ${a - b}. That many stretches add up to exactly ${goal}.`, vars: { goal }, pseudoLine: 14, cppLine: 23, result: a - b });
        return steps;
      }
    }
  ],
  slips: [
    'Trying to count "exactly" with a single window, which misses stretches with zeros in front.',
    'Adding $1$ for a window and not its whole length.',
    'Calling the window with a limit of $-1$ and no check, for `goal = 0`.'
  ],
  quiz: [
    {
      q: 'The list is [0, 0] and `goal` is $0$. What is the answer?',
      choices: [
        { text: '$3$', why: 'Two stretches of one zero and one of two zeros.', right: true },
        { text: '$2$', why: 'The stretch with both zeros also adds up to 0.' },
        { text: '$1$', why: 'Each zero alone is a stretch as well.' }
      ]
    },
    {
      q: 'You want the stretches with a sum of at least $3$. You can only call `atMost`. What do you do?',
      choices: [
        { text: 'All stretches minus `atMost(2)`', why: 'With whole numbers, a sum is either at most 2 or at least 3.', right: true },
        { text: '`atMost(3)`', why: 'That counts the small sums, not the large ones.' },
        { text: '`atMost(3)` minus `atMost(2)`', why: 'That gives exactly 3.' }
      ]
    },
    {
      q: 'Would this work if the list could also hold $-1$?',
      choices: [
        { text: 'It would not, because a longer stretch could have a smaller sum', why: 'The window relies on shrinking never making the sum larger. Use the tally of totals there.', right: true },
        { text: 'It would, without any change', why: 'Dropping a $-1$ on the left makes the sum larger, so the repair can fail.' },
        { text: 'It would, but only for `goal` above $0$', why: 'The trouble is the negative numbers, not the goal.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Two runs of a window, each with at most $2n$ moves.',
    space: '$O(1)$',
    spaceExplain: 'Only a few numbers are kept. The tally with a map needs $O(n)$.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/binary-subarrays-with-sum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/binary-subarrays-with-sum'
  }
};
