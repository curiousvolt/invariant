export default {
  slug: 'sum-of-subarray-minimums',
  topic: 'stacks-queues',
  title: 'Sum of Subarray Minimums',
  summary: 'A subarray is a run of neighbouring numbers. Take the smallest number of every subarray and add them all up. The sum can be huge, so return it modulo $10^9 + 7$, which means the rest after dividing by that number.',
  defaultInput: { nums: [3, 1, 2, 5, 4] },
  extraInputs: [{ nums: [4] }, { nums: [2, 2, 2] }, { nums: [1, 2, 3] }, { nums: [3, 2, 1] }],
  makeInput() {
    return { nums: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ nums }) {
    // write out every subarray
    let total = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j <= nums.length; j++) total += Math.min(...nums.slice(i, j));
    return total % 1000000007;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long total = 0;',
    '    for (size_t i = 0; i < a.size(); ++i) { int low = a[i]; for (size_t j = i; j < a.size(); ++j) { if (a[j] < low) low = a[j]; total = (total + low) % 1000000007; } }',
    '    return static_cast<int>(total);',
    '  };',
    '  if (sumOfMinimums({3, 1, 2, 4}) != 17 || sumOfMinimums({3, 1, 2, 5}) != 18) return 1;',
    '  if (sumOfMinimums({11, 81, 94, 43, 3}) != 444) return 1;',
    '  vector<vector<int>> fixed = {{7}, {2, 2, 2, 2}, {1, 2, 3, 4, 5}, {5, 4, 3, 2, 1}, {1000000000, 1000000000, 1000000000}, vector<int>(1500, 1000000000), vector<int>(1500, 30000)};',
    '  for (auto& a : fixed) if (sumOfMinimums(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 30);',
    '    for (int& x : a) x = 1 + rand() % 12;',
    '    if (sumOfMinimums(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not ask each group for its smallest number. Ask each number in how many groups it is the smallest.',
    uses: [
      { title: 'Weakest links', detail: 'A chain is as strong as its weakest link. Added over all pieces of a chain, this sum says how strong the pieces are on the whole.' },
      { title: 'Turning a sum round', detail: 'Counting for each item how much it adds is one of the most useful ideas for sums over many groups.' }
    ]
  },
  story: {
    title: 'How far does a number rule?',
    text: 'Take one number and stretch out from it to both sides. It stays the smallest until something smaller stands in the way. Say it can be stretched so that there are $2$ possible beginnings and $3$ possible ends. Then it is the smallest in $2 \\cdot 3 = 6$ subarrays, and it adds $6$ times its value. So all you need is the border on each side: the nearest smaller number to the left and to the right. The stack of "Next Smaller Element" finds both in one walk.'
  },
  guessFirst: {
    question: 'In $[5, 3, 4]$, in how many subarrays is $3$ the smallest number?',
    choices: ['In $3$', 'In $4$', 'In $6$'],
    correctIndex: 1,
    explanation: 'The subarray has to contain the $3$. It can begin at $5$ or at $3$, and end at $3$ or at $4$: $2 \\cdot 2 = 4$. All $6$ subarrays would include those without the $3$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'every-subarray',
      name: 'Go through every subarray',
      wasteful: null,
      idea: 'Fix the beginning and move the end to the right. Keep the smallest number so far, and add it for each end.',
      hasCallStack: false,
      pseudo: [
        'procedure sumOfMinimums(nums):',
        '  n = length of nums',
        '  total = 0',
        '  for i from 0 to n - 1:',
        '    low = nums[i]',
        '    for j from i to n - 1:',
        '      low = min(low, nums[j])',
        '      total = (total + low) % 1000000007',
        '  return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int sumOfMinimums(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    long long total = 0;',
        '    for (int i = 0; i < n; ++i) {',
        '        int low = nums[i];',
        '        for (int j = i; j < n; ++j) {',
        '            low = min(low, nums[j]);',
        '            total = (total + low) % 1000000007;',
        '        }',
        '    }',
        '    return static_cast<int>(total);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How do you make sure that no subarray is forgotten?',
          answer: 'Take every beginning, and for each one every end.',
          choices: [
            { text: 'Every beginning with every end after it', why: 'A subarray is fixed by where it begins and ends.', right: true },
            { text: 'Every pair of numbers', why: 'What lies between them belongs to it, and one number alone is a subarray too.' },
            { text: 'Every choice of numbers', why: 'They have to be neighbours.' }
          ],
          code: ['for each beginning and each end: add the smallest number'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'The beginning stays, and the end moves one to the right. Do you have to search for the smallest number again?',
          answer: 'One comparison is enough: the old smallest against the new number.',
          choices: [
            { text: 'One comparison is enough', why: 'Only one number has been added.', right: true },
            { text: 'Search the whole subarray', why: 'That repeats work and needs a third loop.' },
            { text: 'The smallest never changes', why: 'The new number may be smaller.' }
          ],
          code: ['for each beginning i:', '  for each end j from i on:', '    update the smallest number and add it'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The smallest so far is $3$, and a $5$ joins. What is added?',
          answer: '$3$ again. It is the smallest of this longer subarray as well.',
          choices: [
            { text: '$3$', why: 'Each subarray adds its own smallest number, also if it is the same as before.', right: true },
            { text: '$5$', why: 'It is not the smallest.' },
            { text: 'Nothing, the $3$ was added before', why: 'That was for a different subarray.' }
          ],
          code: ['for each beginning i:', '  for each end j from i on:', '    low = min(low, nums[j])', '    add low to total'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which value must `low` have when a new beginning is chosen?',
          answer: 'The number at the beginning itself. Nothing of the last round may remain.',
          choices: [
            { text: 'The number at the new beginning', why: 'It is the only one in the shortest subarray.', right: true },
            { text: 'The value from the round before', why: 'It may come from a number that is no longer in the subarray.' },
            { text: '$0$', why: 'Then it would always stay $0$.' }
          ],
          code: ['n = length of nums', 'total = 0', 'for i from 0 to n - 1:', '  low = nums[i]', '  for j from i to n - 1:', '    low = min(low, nums[j])', '    add low to total', 'return total'],
          added: [0, 1, 2, 3, 4, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'When do you take the rest modulo $10^9 + 7$?',
          answer: 'After each addition. The result is the same, and the number stays small.',
          choices: [
            { text: 'After each addition', why: 'The rest of a sum depends only on the rests of its parts.', right: true },
            { text: 'Only at the very end', why: 'With large inputs, the sum could grow too large for the variable before that.' },
            { text: 'On each number of the list before the start', why: 'The sum of many small numbers can still become too large.' }
          ],
          code: ['n = length of nums', 'total = 0', 'for i from 0 to n - 1:', '  low = nums[i]', '  for j from i to n - 1:', '    low = min(low, nums[j])', '    total = (total + low) % 1000000007', 'return total'],
          added: [6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does `j` begin at `i` and not at `i + 1`?',
          answer: 'A single number is a subarray too.',
          choices: [
            { text: 'So that single numbers count too', why: 'For $j = i$ the subarray holds just one number.', right: true },
            { text: 'So that `low` gets its first value', why: 'It got that one line above.' },
            { text: 'It makes no difference', why: 'Without it, $n$ subarrays would be missing.' }
          ],
          code: ['procedure sumOfMinimums(nums):', '  n = length of nums', '  total = 0', '  for i from 0 to n - 1:', '    low = nums[i]', '    for j from i to n - 1:', '      low = min(low, nums[j])', '      total = (total + low) % 1000000007', '  return total'],
          added: [0]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let total = 0;
        let asks = 0;
        const push = (o) => steps.push({ items: items.map((x) => ({ ...x })), ...o });
        push({ say: 'Nothing has been added yet.', vars: { n, total }, pseudoLine: [1, 2], cppLine: [5, 6] });
        for (let i = 0; i < n; i++) {
          let low = nums[i];
          const lows = nums.slice(i).map((x) => (low = Math.min(low, x)));
          const sum = lows.reduce((a, b) => a + b, 0);
          if (asks < 2 && n - i >= 3) {
            asks++;
            const plain = nums.slice(i).reduce((a, b) => a + b, 0);
            const wrong = [plain, Math.min(...lows) * lows.length, sum + 1, sum + 2].filter((v, k, all) => v !== sum && all.indexOf(v) === k).slice(0, 2);
            push({
              say: `Now all subarrays that begin with ${nums[i]}, at position ${i}.`,
              ask: { q: `From position ${i} on, the numbers are ${nums.slice(i).join(', ')}. How much do the subarrays that begin at position ${i} add together?`, choices: [
                { text: `${sum}`, why: `Their smallest numbers are ${lows.join(', ')}.`, right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: v === plain ? 'That adds the numbers themselves, not the smallest of each subarray.' : `The smallest numbers, from the shortest to the longest one, are ${lows.join(', ')}.` }))
              ] },
              vars: { n, i, total }, pseudoLine: [3, 4], cppLine: [7, 8], active: [i], range: [i, n - 1]
            });
          }
          total += sum;
          push({ say: `Beginning at position ${i}, the smallest numbers are ${lows.join(', ')}. Add ${sum}.`, vars: { n, i, low, total }, pseudoLine: [5, 6, 7], cppLine: [9, 10, 11], active: [i], range: [i, n - 1] });
        }
        push({ say: `The sum is ${total}.`, vars: { n, total }, pseudoLine: 8, cppLine: 14, result: total % 1000000007 });
        return steps;
      }
    },
    {
      id: 'each-number',
      name: 'Count for each number how often it is the smallest',
      wasteful: 'The same number is found to be the smallest again and again, once for each subarray in which it rules. You could work out that count in one go.',
      idea: 'Keep positions on a stack, with values that grow towards the top. When a number that is not larger comes, the top has found its right border. Its left border is what lies below it on the stack. Beginnings times ends says how often it counts.',
      hasCallStack: false,
      pseudo: [
        'procedure sumOfMinimums(nums):',
        '  n = length of nums',
        '  total = 0',
        '  stack = empty list',
        '  for i from 0 to n:',
        '    while stack is not empty and (i == n or nums[stack[length of stack - 1]] >= nums[i]):',
        '      j = stack[length of stack - 1]',
        '      stack.pop_back()',
        '      left = -1',
        '      if stack is not empty:',
        '        left = stack[length of stack - 1]',
        '      count = (j - left) * (i - j)',
        '      total = (total + nums[j] * count) % 1000000007',
        '    append i to stack',
        '  return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <stack>',
        'using namespace std;',
        '',
        'int sumOfMinimums(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    long long total = 0;',
        '    stack<int> open;',
        '    for (int i = 0; i <= n; ++i) {',
        '        while (!open.empty() && (i == n || nums[open.top()] >= nums[i])) {',
        '            int j = open.top();',
        '            open.pop();',
        '            int left = -1;',
        '            if (!open.empty()) {',
        '                left = open.top();',
        '            }',
        '            long long count = static_cast<long long>(j - left) * (i - j) % 1000000007;',
        '            total = (total + nums[j] * count) % 1000000007;',
        '        }',
        '        open.push(i);',
        '    }',
        '    return static_cast<int>(total);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Turn the question round: what do you want to know about each number?',
          answer: 'In how many subarrays it is the smallest.',
          choices: [
            { text: 'In how many subarrays it is the smallest', why: 'Value times that count is what it adds to the sum.', right: true },
            { text: 'In how many subarrays it occurs', why: 'In some of them another number is smaller.' },
            { text: 'How many numbers are larger', why: 'It matters where they stand, not only how many there are.' }
          ],
          code: ['for each number: value times the number of subarrays in which it is the smallest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Walking from left to right, when do you know how far a number rules to the right?',
          answer: 'When the first number comes that is not larger.',
          choices: [
            { text: 'When a number comes that is not larger', why: 'There its rule ends. So settle it at that moment.', right: true },
            { text: 'As soon as you see the number', why: 'What follows is still unknown.' },
            { text: 'Always only at the end of the list', why: 'Only for those whose rule was never ended.' }
          ],
          code: ['for each position i:', '  settle all open numbers that are not smaller than nums[i]', '  i is open from now on'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Number $j$ has its left border at `left` and its right border at `i`. In how many subarrays does it rule?',
          answer: 'There are `j - left` beginnings and `i - j` ends, so multiply them.',
          choices: [
            { text: '`(j - left) * (i - j)`', why: 'Each beginning goes with each end.', right: true },
            { text: '`(j - left) + (i - j)`', why: 'Beginnings and ends are combined freely, so multiply.' },
            { text: '`i - left - 1`', why: 'That is the length of the stretch, not the number of subarrays with `j` in it.' }
          ],
          code: ['for each position i:', '  while the newest open number is not smaller than nums[i]:', '    take it off as j', '    left = the open position below it', '    add nums[j] * (j - left) * (i - j)', '  i is open from now on'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Why is the position below `j` on the stack its left border?',
          answer: 'Everything between them was larger or equal and has been taken off. The one below is smaller.',
          choices: [
            { text: 'All between them was not smaller and is gone', why: 'So the one below is the nearest smaller number to the left.', right: true },
            { text: 'It is the direct neighbour in the list', why: 'There can be numbers between them that were settled before.' },
            { text: 'It is the smallest number of all', why: 'Only the lowest one on the stack is the smallest so far.' }
          ],
          code: ['n = length of nums', 'total = 0', 'stack = empty list', 'for each position i:', '  while the top of the stack is not smaller than nums[i]:', '    j = stack[length of stack - 1]', '    stack.pop_back()', '    left = -1', '    if stack is not empty:', '      left = stack[length of stack - 1]', '    count = (j - left) * (i - j)', '    total = (total + nums[j] * count) % 1000000007', '  append i to stack', 'return total'],
          added: [0, 1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13]
        },
        {
          label: '5. The decision (condition)',
          question: 'The list is $[2, 2]$. The subarray with both has two smallest numbers. How do you avoid counting it twice?',
          answer: 'An equal number ends the rule to the right, but not to the left. So only the second $2$ counts it.',
          choices: [
            { text: 'Equal numbers end the rule on one side only', why: 'With `>=` they end it on the right. Then each subarray belongs to its last smallest number.', right: true },
            { text: 'Equal numbers end the rule on both sides', why: 'Then nobody would count the subarray with both.' },
            { text: 'Remove equal numbers first', why: 'That changes the list and so the sum.' }
          ],
          code: ['n = length of nums', 'total = 0', 'stack = empty list', 'for i from 0 to n:', '  while stack is not empty and (i == n or nums[stack[length of stack - 1]] >= nums[i]):', '    j = stack[length of stack - 1]', '    stack.pop_back()', '    left = -1', '    if stack is not empty:', '      left = stack[length of stack - 1]', '    count = (j - left) * (i - j)', '    total = (total + nums[j] * count) % 1000000007', '  append i to stack', 'return total'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does `i` run up to $n$, one place past the end?',
          answer: 'To settle all that are still open. For them the end of the list is the right border.',
          choices: [
            { text: 'To settle all numbers that are still open', why: 'At $i = n$ the loop takes everything off the stack.', right: true },
            { text: 'To look at one more number', why: 'There is none. `i == n` is tested first, so that nothing is read there.' },
            { text: 'By mistake, it should be $n - 1$', why: 'Then the open numbers would never be added.' }
          ],
          code: ['procedure sumOfMinimums(nums):', '  n = length of nums', '  total = 0', '  stack = empty list', '  for i from 0 to n:', '    while stack is not empty and (i == n or nums[stack[length of stack - 1]] >= nums[i]):', '      j = stack[length of stack - 1]', '      stack.pop_back()', '      left = -1', '      if stack is not empty:', '        left = stack[length of stack - 1]', '      count = (j - left) * (i - j)', '      total = (total + nums[j] * count) % 1000000007', '    append i to stack', '  return total'],
          added: [0]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const items = nums.map((val, id) => ({ id, val }));
        const stack = [];
        const steps = [];
        let total = 0;
        let asks = 0;
        const push = (o) => steps.push({ items: items.map((x) => ({ ...x })), trays: [{ label: 'open, newest last', items: stack.map((i) => ({ id: `o${i}`, val: nums[i] })), active: stack.length ? [stack.length - 1] : [] }], ...o });
        push({ say: 'No number is open yet.', vars: { n, total }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        for (let i = 0; i <= n; i++) {
          while (stack.length && (i === n || nums[stack[stack.length - 1]] >= nums[i])) {
            const j = stack.pop();
            const left = stack.length ? stack[stack.length - 1] : -1;
            const a = j - left;
            const b = i - j;
            const here = i < n ? [i] : [];
            if (asks < 3 && (a > 1 || b > 1)) {
              asks++;
              const wrong = [a + b, i - left - 1, a * b + 1, a * b + 2].filter((v, k, all) => v !== a * b && all.indexOf(v) === k).slice(0, 2);
              push({
                say: `${i < n ? `${nums[i]} is not larger than ${nums[j]}` : 'The list is over'}, so the rule of ${nums[j]} ends here. Its stretch is lit up.`,
                ask: { q: `${nums[j]} is at position ${j}. Its borders are ${left < 0 ? 'the start of the list' : `position ${left}`} (left = ${left}) and ${i < n ? `position ${i}` : 'the end of the list'} (i = ${i}). In how many subarrays does it rule?`, choices: [
                  { text: `${a * b}`, why: `${a} beginning${a === 1 ? '' : 's'} times ${b} end${b === 1 ? '' : 's'}.`, right: true },
                  ...wrong.map((v) => ({ text: `${v}`, why: v === a + b ? 'Each beginning goes with each end, so multiply and do not add.' : v === i - left - 1 ? 'That is the length of the stretch.' : `Count the beginnings from ${left + 1} to ${j} and the ends from ${j} to ${i - 1}.` }))
                ] },
                vars: { i, j, left, total }, pseudoLine: [5, 6, 7, 8, 9, 10], cppLine: [9, 10, 11, 12, 13, 14], active: here, range: [left + 1, i - 1]
              });
            }
            total += nums[j] * a * b;
            push({ say: `${nums[j]} is the smallest in ${a} · ${b} = ${a * b} subarray${a * b === 1 ? '' : 's'}. Add ${nums[j]} · ${a * b} = ${nums[j] * a * b}.`, vars: { i, j, left, total }, pseudoLine: left < 0 ? [5, 6, 7, 8, 9, 11, 12] : [5, 6, 7, 8, 9, 10, 11, 12], cppLine: left < 0 ? [9, 10, 11, 12, 13, 16, 17] : [9, 10, 11, 12, 13, 14, 16, 17], active: here, found: [j], range: [left + 1, i - 1] });
          }
          if (i < n) {
            stack.push(i);
            push({ say: `${nums[i]} is open from now on.`, vars: { i, total }, pseudoLine: 13, cppLine: 19, active: [i] });
          }
        }
        push({ say: `The sum is ${total}.`, vars: { n, total }, pseudoLine: 14, cppLine: 21, result: total % 1000000007 });
        return steps;
      }
    }
  ],
  slips: [
    'Counting subarrays twice when equal numbers occur.',
    'Adding beginnings and ends. They have to be multiplied.',
    'Forgetting the numbers that are still open at the end.'
  ],
  quiz: [
    {
      q: 'What is the sum for $[1, 2]$?',
      choices: [
        { text: '$4$', why: 'The subarrays [1], [2] and [1, 2] add 1, 2 and 1.', right: true },
        { text: '$3$', why: 'The subarray with both numbers is missing.' },
        { text: '$5$', why: 'For [1, 2] the smallest number is 1, not 2.' }
      ]
    },
    {
      q: 'The numbers rise all the way, as in $[1, 2, 3, 4]$. How many subarrays does the $2$ rule?',
      choices: [
        { text: '$3$', why: 'It can only begin at itself, and end at 2, 3 or 4.', right: true },
        { text: '$6$', why: 'It cannot begin at 1, since 1 is smaller.' },
        { text: '$1$', why: 'Larger numbers to its right do not end its rule.' }
      ]
    },
    {
      q: 'You want the sum of the largest numbers of all subarrays. What do you change?',
      choices: [
        { text: 'Turn the comparison round, `>=` into `<=`', why: 'Then a number rules until something at least as large comes.', right: true },
        { text: 'Walk from right to left', why: 'The direction does not decide between smallest and largest.' },
        { text: 'Subtract the result from the sum of all numbers', why: 'There is no such simple relation between the two sums.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ positions goes onto the stack once and is settled once. Going through every subarray takes $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'If the numbers rise, all of them are open at the same time.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sum-of-subarray-minimums',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/sum-of-subarray-minimums'
  }
};
