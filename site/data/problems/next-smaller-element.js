export default {
  slug: 'next-smaller-element',
  topic: 'stacks-queues',
  title: 'Next Smaller Element',
  summary: 'For each number of a list, find the first smaller number to its right. If there is none, write $-1$.',
  defaultInput: { nums: [4, 8, 5, 2, 10, 7] },
  extraInputs: [{ nums: [3] }, { nums: [1, 2, 3] }, { nums: [3, 2, 1] }, { nums: [2, 2, 1] }],
  makeInput() {
    return { nums: Array.from({ length: 6 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ nums }) {
    return nums.map((x, i) => nums.slice(i + 1).find((y) => y < x) ?? -1);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> out;',
    '    for (size_t i = 0; i < a.size(); ++i) { size_t j = i + 1; while (j < a.size() && a[j] >= a[i]) ++j; out.push_back(j < a.size() ? a[j] : -1); }',
    '    return out;',
    '  };',
    '  if (nextSmaller({4, 8, 5, 2, 25}) != vector<int>{2, 5, 2, -1, -1}) return 1;',
    '  vector<vector<int>> fixed = {{}, {5}, {10, 9, 8, 7}, {5, 5, 5}, {1, 2, 3, 4}, {3, 1, 2, 1}};',
    '  for (auto& a : fixed) if (nextSmaller(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 20;',
    '    if (nextSmaller(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You could turn round one sign in "Next Greater Element" and be done. Here you see the second way to think about the same stack, which many harder tasks need.',
    uses: [
      { title: 'Rectangles under a skyline', detail: 'How far to the right does a building of this height fit? Up to the next lower one.' },
      { title: 'A better price later', detail: 'For each day of the calendar, a shop shows the next day on which the item is cheaper.' }
    ]
  },
  story: {
    title: 'Who can still be an answer?',
    text: 'This time walk from the right end to the left. The numbers to the right of you are the possible answers. Many of them can be thrown away for good: if you are not larger than a number to your right, that one can never again be the first smaller one for anyone further left, because you stand before it and are at least as small. What is left is a short list of candidates, and the nearest is on top.'
  },
  guessFirst: {
    question: 'You walk from right to left. The candidates to your right are $6$ and, behind it, $3$. Now you come to a $4$. Which of them can still be an answer for numbers further left?',
    choices: ['Only $3$', 'Both', 'Only $6$'],
    correctIndex: 0,
    explanation: 'Whoever is larger than $6$ is also larger than $4$ and meets the $4$ first. So $6$ is out. The $3$ stays: it is smaller than $4$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'look-right',
      name: 'Look to the right from each number',
      wasteful: null,
      idea: 'For each number, walk to the right until a smaller one comes.',
      hasCallStack: false,
      pseudo: [
        'procedure nextSmaller(nums):',
        '  n = length of nums',
        '  answer = array of size n filled with -1',
        '  for i from 0 to n - 1:',
        '    j = i + 1',
        '    while j < n and nums[j] >= nums[i]:',
        '      j = j + 1',
        '    if j < n:',
        '      answer[i] = nums[j]',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> nextSmaller(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> answer(n, -1);',
        '    for (int i = 0; i < n; ++i) {',
        '        int j = i + 1;',
        '        while (j < n && nums[j] >= nums[i]) {',
        '            j++;',
        '        }',
        '        if (j < n) {',
        '            answer[i] = nums[j];',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What are you looking for, for a single number?',
          answer: 'The nearest number to its right that is smaller.',
          choices: [
            { text: 'The nearest smaller one to its right', why: 'Both words matter: nearest and smaller.', right: true },
            { text: 'The smallest one to its right', why: 'A nearer one that is smaller than the number comes first.' },
            { text: 'The nearest smaller one on either side', why: 'Only the right side counts.' }
          ],
          code: ['for each number: walk right until a smaller one comes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How long does the walk to the right go on?',
          answer: 'While the number there is not smaller, and the list has not ended.',
          choices: [
            { text: 'While the number there is not smaller and the list goes on', why: 'Either one can end the walk.', right: true },
            { text: 'Always to the end of the list', why: 'After the first smaller one nothing more is needed.' },
            { text: 'While the numbers are getting smaller', why: 'You compare with your own number, not with the neighbour.' }
          ],
          code: ['for i from 0 to n - 1:', '  walk right while the number there is not smaller', '  note the one where you stopped'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The walk has ended. How do you know if a smaller number was found?',
          answer: 'By the position: if `j` is still inside the list, it stands on the smaller number.',
          choices: [
            { text: '`j` is still inside the list', why: 'Otherwise the walk ran off the end.', right: true },
            { text: '`nums[j]` is not $0$', why: 'Past the end you must not look at `nums[j]` at all.' },
            { text: '`j` is not `i + 1`', why: 'The direct neighbour can be the answer.' }
          ],
          code: ['for i from 0 to n - 1:', '  j = the place after i', '  while there is a number at j and it is not smaller: go on', '  if there is a number at j: it is the answer for i'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a place in the answer hold if no smaller number comes?',
          answer: '$-1$, put there at the very start.',
          choices: [
            { text: '$-1$, from the start', why: 'It is overwritten only if something is found.', right: true },
            { text: 'The number itself', why: 'It is not smaller than itself.' },
            { text: 'The last number of the list', why: 'It is not smaller, or it would have been found.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  j = i + 1', '  while there is a number at j and it is not smaller: j = j + 1', '  if j < n:', '    answer[i] = nums[j]', 'return answer'],
          added: [0, 1, 3, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'An equal number stands at `j`. Do you walk on?',
          answer: 'Walk on. Equal is not smaller, so the test is `>=`.',
          choices: [
            { text: 'Walk on', why: 'Only a smaller one ends the walk.', right: true },
            { text: 'Stop, it is the answer', why: 'It is not smaller.' },
            { text: 'Stop with $-1$', why: 'A smaller one may still follow.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  j = i + 1', '  while j < n and nums[j] >= nums[i]:', '    j = j + 1', '  if j < n:', '    answer[i] = nums[j]', 'return answer'],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why does `j < n` come before `nums[j] >= nums[i]` in the test?',
          answer: 'Past the end there is no number to look at. If the first part is false, the second is skipped.',
          choices: [
            { text: 'So that nothing past the end is read', why: '`and` stops at the first part that is false.', right: true },
            { text: 'The order makes no difference', why: 'The other way round reads past the end of the list.' },
            { text: 'So that the loop runs at least once', why: 'A `while` loop may run zero times.' }
          ],
          code: ['procedure nextSmaller(nums):', '  n = length of nums', '  answer = array of size n filled with -1', '  for i from 0 to n - 1:', '    j = i + 1', '    while j < n and nums[j] >= nums[i]:', '      j = j + 1', '    if j < n:', '      answer[i] = nums[j]', '  return answer'],
          added: [0]
        }
      ],
      generateSteps({ nums }) {
        const arr = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const answer = Array(n).fill(-1);
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: arr.map((x) => ({ ...x })), trays: [{ label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }], ...o });
        push({ say: 'Fill the answer with -1.', vars: { n }, pseudoLine: [1, 2], cppLine: [4, 5] });
        for (let i = 0; i < n; i++) {
          let j = i + 1;
          while (j < n && nums[j] >= nums[i]) j++;
          if (asks < 2 && i + 2 < n) {
            asks++;
            const right = j < n ? nums[j] : -1;
            const low = Math.min(...nums.slice(i + 1));
            const top = Math.max(...nums);
            const pool = [low, nums[i + 1], -1, top + 1, top + 2];
            const wrong = pool.filter((v, k) => v !== right && pool.indexOf(v) === k).slice(0, 2);
            push({
              say: `Now it is the turn of ${nums[i]}, at position ${i}.`,
              ask: { q: `To the right of ${nums[i]} come ${nums.slice(i + 1).join(', ')}. What is its answer?`, choices: [
                { text: `${right}`, why: j < n ? `It is the first one that is smaller than ${nums[i]}.` : `None of them is smaller than ${nums[i]}.`, right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: v === -1 ? `There is a smaller one: ${right}.` : v > top ? 'This number is not in the list.' : v < nums[i] ? `It is smaller, but ${right} comes before it.` : `It is not smaller than ${nums[i]}.` }))
              ] },
              vars: { n, i }, pseudoLine: [3, 4], cppLine: [6, 7], active: [i]
            });
          }
          if (j < n) answer[i] = nums[j];
          push({ say: j < n ? `The first number smaller than ${nums[i]} is ${nums[j]}.` : i === n - 1 ? `Nothing is to the right of ${nums[i]}.` : `Nothing to the right of ${nums[i]} is smaller.`, vars: { n, i, j }, pseudoLine: j < n ? [5, 6, 7, 8] : [5, 6, 7], cppLine: j < n ? [8, 9, 11, 12] : [8, 9, 11], active: [i], found: j < n ? [j] : [] });
        }
        push({ say: `The answer is ${answer.join(', ')}.`, vars: { n }, pseudoLine: 9, cppLine: 15, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'candidates',
      name: 'From the right, with a stack of candidates',
      wasteful: 'Each walk to the right passes numbers that can no longer be an answer for anyone, because a smaller or equal one stands before them.',
      idea: 'Walk from right to left and keep the possible answers on a stack, the nearest on top. Take off all that are not smaller than the current number. What is on top then is its answer. Then put the number itself on the stack.',
      hasCallStack: false,
      pseudo: [
        'procedure nextSmaller(nums):',
        '  n = length of nums',
        '  answer = array of size n filled with -1',
        '  stack = empty list',
        '  for i from n - 1 down to 0:',
        '    while stack is not empty and stack[length of stack - 1] >= nums[i]:',
        '      stack.pop_back()',
        '    if stack is not empty:',
        '      answer[i] = stack[length of stack - 1]',
        '    append nums[i] to stack',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <stack>',
        'using namespace std;',
        '',
        'vector<int> nextSmaller(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> answer(n, -1);',
        '    stack<int> near;',
        '    for (int i = n - 1; i >= 0; --i) {',
        '        while (!near.empty() && near.top() >= nums[i]) {',
        '            near.pop();',
        '        }',
        '        if (!near.empty()) {',
        '            answer[i] = near.top();',
        '        }',
        '        near.push(nums[i]);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk from right to left. Why is that direction handy here?',
          answer: 'When you come to a number, everything to its right has been seen already.',
          choices: [
            { text: 'All possible answers have been seen already', why: 'The answers lie to the right, and you come from there.', right: true },
            { text: 'The numbers get smaller to the left', why: 'The list has no order.' },
            { text: 'The list is shorter that way', why: 'It has the same numbers in both directions.' }
          ],
          code: ['walk from the right and keep only numbers that can still be an answer'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which three things happen at each number?',
          answer: 'Throw out candidates that are of no use, read the answer, and become a candidate yourself.',
          choices: [
            { text: 'Throw out useless ones, read the answer, join the candidates', why: 'After the clean-up the top is the nearest smaller number.', right: true },
            { text: 'Join the candidates, throw out useless ones, read the answer', why: 'Then you would find yourself on top.' },
            { text: 'Read the answer, throw out useless ones, join the candidates', why: 'Before the clean-up the top may not be smaller.' }
          ],
          code: ['for i from n - 1 down to 0:', '  throw out candidates that are of no use', '  the nearest one left is the answer', '  nums[i] is a candidate from now on'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The top of the stack is $7$ and the current number is $5$. May you throw the $7$ away for good?',
          answer: 'You may. Everyone further left who is larger than $7$ meets the $5$ first.',
          choices: [
            { text: 'You may, the $5$ stands before it and is smaller', why: 'So $7$ is never again the first smaller number for anyone.', right: true },
            { text: 'You may not, a later number could need it', why: 'Whoever could use $7$ can use $5$ too, and $5$ is nearer.' },
            { text: 'Only if it is the last candidate', why: 'How many there are does not matter.' }
          ],
          code: ['for i from n - 1 down to 0:', '  while the top of the stack is not smaller than nums[i]: throw it out', '  if something is left: the top is the answer', '  append nums[i] to stack'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'This time the stack can hold the values themselves. Why?',
          answer: 'The current place `i` gets its answer. The candidates only supply values.',
          choices: [
            { text: 'The answer goes to `i`, and only a value is needed for it', why: 'In the version with waiting numbers, the ones on the stack got the answers.', right: true },
            { text: 'Values are smaller than positions', why: 'Their size makes no difference.' },
            { text: 'There can be no equal values', why: 'There can. Then the older one is thrown out.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'stack = empty list', 'for i from n - 1 down to 0:', '  while the top of the stack is not smaller than nums[i]:', '    stack.pop_back()', '  if something is left: answer[i] = the top', '  append nums[i] to stack', 'return answer'],
          added: [0, 1, 2, 5, 6, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'The top is equal to the current number. Does it stay?',
          answer: 'It goes. It is not smaller, so it is not the answer, and later on the nearer one serves as well.',
          choices: [
            { text: 'It goes', why: 'The test is `>=`, so equal ones are thrown out too.', right: true },
            { text: 'It stays and is the answer', why: 'An equal number is not smaller.' },
            { text: 'It stays, but is not the answer', why: 'Then it would hide the real answer below it.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'stack = empty list', 'for i from n - 1 down to 0:', '  while stack is not empty and stack[length of stack - 1] >= nums[i]:', '    stack.pop_back()', '  if stack is not empty:', '    answer[i] = stack[length of stack - 1]', '  append nums[i] to stack', 'return answer'],
          added: [4, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'After the clean-up the stack is empty. What does that say?',
          answer: 'Nothing to the right is smaller. The $-1$ stays.',
          choices: [
            { text: 'Nothing to the right is smaller', why: 'Every smaller number, or an even smaller one before it, would still be there.', right: true },
            { text: 'The list has ended', why: 'It can happen in the middle of the list.' },
            { text: 'Something was thrown out by mistake', why: 'Only numbers that are not smaller are thrown out.' }
          ],
          code: ['procedure nextSmaller(nums):', '  n = length of nums', '  answer = array of size n filled with -1', '  stack = empty list', '  for i from n - 1 down to 0:', '    while stack is not empty and stack[length of stack - 1] >= nums[i]:', '      stack.pop_back()', '    if stack is not empty:', '      answer[i] = stack[length of stack - 1]', '    append nums[i] to stack', '  return answer'],
          added: [0]
        }
      ],
      generateSteps({ nums }) {
        const arr = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const answer = Array(n).fill(-1);
        const stack = [];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({
          items: arr.map((x) => ({ ...x })),
          trays: [
            { label: 'candidates, nearest last', items: stack.map((i) => ({ id: `w${i}`, val: nums[i] })), active: stack.length ? [stack.length - 1] : [] },
            { label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }
          ],
          ...o
        });
        push({ say: 'Fill the answer with -1. There are no candidates yet.', vars: { n }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        for (let i = n - 1; i >= 0; i--) {
          const x = nums[i];
          const keep = stack.filter((j) => nums[j] < x);
          if (stack.length > 1 && asks < 3) {
            asks++;
            const right = keep.length ? nums[keep[keep.length - 1]] : -1;
            const top = Math.max(...nums);
            const pool = [nums[stack[stack.length - 1]], nums[stack[0]], -1, top + 1, top + 2];
            const wrong = pool.filter((v, k) => v !== right && pool.indexOf(v) === k).slice(0, 2);
            push({
              say: `Now ${x}. The candidates, nearest last, are ${stack.map((j) => nums[j]).join(', ')}.`,
              ask: { q: `The candidates from far to near are ${stack.map((j) => nums[j]).join(', ')}. What is the answer for ${x}?`, choices: [
                { text: `${right}`, why: right === -1 ? `None of them is smaller than ${x}.` : `It is the nearest one that is smaller than ${x}.`, right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: v === -1 ? `There is a smaller one: ${right}.` : v > top ? 'This number is not in the list.' : v < x ? `It is smaller, but ${right} is nearer.` : `It is not smaller than ${x}.` }))
              ] },
              vars: { n, i }, pseudoLine: 4, cppLine: 8, active: [i]
            });
          }
          const out = stack.slice(keep.length).reverse().map((j) => nums[j]);
          stack.length = keep.length;
          if (keep.length) answer[i] = nums[keep[keep.length - 1]];
          push({ say: `${out.length ? `Throw out ${out.join(', ')}: not smaller than ${x}. ` : ''}${keep.length ? `The nearest smaller one is ${answer[i]}.` : `No candidate is left, so ${x} keeps -1.`}`, vars: { n, i }, pseudoLine: [5, ...(out.length ? [6] : []), 7, ...(keep.length ? [8] : [])], cppLine: [9, ...(out.length ? [10] : []), 12, ...(keep.length ? [13] : [])], active: [i], found: keep.length ? [keep[keep.length - 1]] : [] });
          stack.push(i);
          push({ say: `${x} is the nearest candidate from now on.`, vars: { n, i }, pseudoLine: 9, cppLine: 15, active: [i] });
        }
        push({ say: `The answer is ${answer.join(', ')}.`, vars: { n }, pseudoLine: 10, cppLine: 17, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Keeping equal numbers on the stack and taking one of them as the answer.',
    'Putting the current number on the stack before reading its answer.',
    'Mixing the two ways: with waiting numbers you store positions, with candidates the value is enough.'
  ],
  quiz: [
    {
      q: 'You read the stack from bottom to top. What do you see at any moment?',
      choices: [
        { text: 'Numbers that get larger towards the top', why: 'Before a number is put on top, everything not smaller has been thrown out.', right: true },
        { text: 'Numbers that get smaller towards the top', why: 'That is the stack for the next greater one.' },
        { text: 'No order at all', why: 'The clean-up keeps an order.' }
      ]
    },
    {
      q: 'You want the nearest smaller number to the left. What do you change?',
      choices: [
        { text: 'Walk from left to right', why: 'Then the candidates are those to the left. The rest stays the same.', right: true },
        { text: 'Turn `>=` into `<=`', why: 'That gives the next greater number.' },
        { text: 'Sort the list first', why: 'Then the places are lost.' }
      ]
    },
    {
      q: 'The list is $[2, 4, 6, 8]$. How many numbers are thrown off the stack in the whole walk?',
      choices: [
        { text: '$3$', why: 'From the right: 6 throws out 8, 4 throws out 6, 2 throws out 4.', right: true },
        { text: '$0$', why: 'Each number is smaller than the one after it, so that one goes.' },
        { text: '$6$', why: 'Each number can be thrown out only once.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ numbers goes onto the stack once and is thrown out at most once. Looking to the right from each number takes up to $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'In a falling list nothing is thrown out, and all numbers are on the stack at the end.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/next-smaller-element',
    blog: null
  }
};
