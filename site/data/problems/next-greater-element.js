export default {
  slug: 'next-greater-element',
  topic: 'stacks-queues',
  title: 'Next Greater Element',
  summary: 'For each number of a list, find the first larger number to its right. If there is none, write $-1$.',
  defaultInput: { nums: [4, 2, 3, 1, 6, 5] },
  extraInputs: [{ nums: [7] }, { nums: [1, 2, 3] }, { nums: [3, 2, 1] }, { nums: [2, 2, 3] }],
  makeInput() {
    return { nums: Array.from({ length: 6 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ nums }) {
    return nums.map((x, i) => nums.slice(i + 1).find((y) => y > x) ?? -1);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> out;',
    '    for (size_t i = 0; i < a.size(); ++i) { size_t j = i + 1; while (j < a.size() && a[j] <= a[i]) ++j; out.push_back(j < a.size() ? a[j] : -1); }',
    '    return out;',
    '  };',
    '  if (nextGreater({1, 3, 2, 4}) != vector<int>{3, 4, 4, -1}) return 1;',
    '  vector<vector<int>> fixed = {{}, {5}, {6, 8, 0, 1, 3}, {5, 5, 5}, {1, 2, 3, 4}, {4, 3, 2, 1}};',
    '  for (auto& a : fixed) if (nextGreater(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 20;',
    '    if (nextGreater(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One number can be the answer for many at once. Serve them all when it comes, and one walk is enough.',
    uses: [
      { title: 'A warmer day', detail: 'For each day, how long must you wait until it gets warmer? Weather pages answer it for a whole month at once.' },
      { title: 'Share prices', detail: 'Traders ask when a price was next above today\'s. The same walk finds it for every day.' }
    ]
  },
  story: {
    title: 'People waiting in a row',
    text: 'Walk along the list. Each number asks "who is the first one larger than me?" and has to wait, because the answer lies ahead. When a new number comes, all smaller ones that are still waiting have found their answer. Among those waiting, the newest is always the smallest: a larger newcomer would have sent the smaller ones away. So check the newest first, and stop at the first one that is not smaller. A pile where only the top is touched is called a stack.'
  },
  guessFirst: {
    question: 'In $[5, 3, 1, 4]$, how many numbers get the $4$ as their answer?',
    choices: ['One', 'Two', 'Three'],
    correctIndex: 1,
    explanation: 'Both $3$ and $1$ were waiting for something larger. The $5$ goes on waiting, and in the end it gets $-1$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'look-right',
      name: 'Look to the right from each number',
      wasteful: null,
      idea: 'For each number, walk to the right until a larger one comes.',
      hasCallStack: false,
      pseudo: [
        'procedure nextGreater(nums):',
        '  n = length of nums',
        '  answer = array of size n filled with -1',
        '  for i from 0 to n - 1:',
        '    for j from i + 1 to n - 1:',
        '      if nums[j] > nums[i]:',
        '        answer[i] = nums[j]',
        '        break',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> nextGreater(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> answer(n, -1);',
        '    for (int i = 0; i < n; ++i) {',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (nums[j] > nums[i]) {',
        '                answer[i] = nums[j];',
        '                break;',
        '            }',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You stand in a row of people and look to the right. Whom do you want to find?',
          answer: 'The first person taller than you. Everyone shorter in between does not matter.',
          choices: [
            { text: 'The first one taller than me', why: 'Later ones may be even taller, but the first counts.', right: true },
            { text: 'The tallest of all to my right', why: 'That one may stand far behind the first taller one.' },
            { text: 'The person directly next to me', why: 'That person may be shorter.' }
          ],
          code: ['for each number: walk right until a larger one comes'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Which two things repeat?',
          answer: 'The question itself, for each number, and the walk to the right.',
          choices: [
            { text: 'The question for each number, and the walk to the right', why: 'That makes one loop inside another.', right: true },
            { text: 'Only the walk to the right', why: 'Every number needs its own walk.' },
            { text: 'Two walks, one to each side', why: 'Only what comes later counts.' }
          ],
          code: ['for i from 0 to n - 1:', '  for each j to the right of i:', '    is nums[j] larger?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You have found the first larger number. What now?',
          answer: 'Note it and stop this walk.',
          choices: [
            { text: 'Note it and stop', why: 'Further on there can only be later ones.', right: true },
            { text: 'Note it and go on, a larger one may come', why: 'You want the first one, not the largest.' },
            { text: 'Note its position and begin again', why: 'This number is settled.' }
          ],
          code: ['for i from 0 to n - 1:', '  for each j to the right of i:', '    if nums[j] is larger: note it and stop'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you put into the answer list at the start?',
          answer: '$-1$ everywhere. It stays where nothing larger comes.',
          choices: [
            { text: '$-1$ in every place', why: 'Then you do not need a special case for "none found".', right: true },
            { text: '$0$ in every place', why: 'You would have to replace the ones that remain.' },
            { text: 'The numbers themselves', why: 'A number is not larger than itself.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  for j from i + 1 to n - 1:', '    if nums[j] is larger: answer[i] = nums[j], and stop', 'return answer'],
          added: [0, 1, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'An equal number comes. Is it the answer?',
          answer: 'It is not larger, so walk on.',
          choices: [
            { text: 'It is not, walk on', why: 'The test is `>`, not `>=`.', right: true },
            { text: 'It is, equal is enough', why: 'The task asks for a larger one.' },
            { text: 'It ends the walk with $-1$', why: 'A larger one may still come after it.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'for i from 0 to n - 1:', '  for j from i + 1 to n - 1:', '    if nums[j] > nums[i]:', '      answer[i] = nums[j]', '      break', 'return answer'],
          added: [4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What does the last number get?',
          answer: '$-1$. Nothing is to its right, so its inner loop does not run.',
          choices: [
            { text: 'Always $-1$', why: '`j` would begin at $n$, which is past the end.', right: true },
            { text: 'The first number of the list', why: 'The walk does not go round to the front.' },
            { text: 'Itself', why: 'The walk begins one place further on.' }
          ],
          code: ['procedure nextGreater(nums):', '  n = length of nums', '  answer = array of size n filled with -1', '  for i from 0 to n - 1:', '    for j from i + 1 to n - 1:', '      if nums[j] > nums[i]:', '        answer[i] = nums[j]', '        break', '  return answer'],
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
          while (j < n && nums[j] <= nums[i]) j++;
          if (asks < 2 && i + 2 < n) {
            asks++;
            const right = j < n ? nums[j] : -1;
            const big = Math.max(...nums.slice(i + 1));
            const pool = [big, nums[i + 1], -1, big + 1, big + 2];
            const wrong = pool.filter((v, k) => v !== right && pool.indexOf(v) === k).slice(0, 2);
            push({
              say: `Now it is the turn of ${nums[i]}, at position ${i}.`,
              ask: { q: `To the right of ${nums[i]} come ${nums.slice(i + 1).join(', ')}. What is its answer?`, choices: [
                { text: `${right}`, why: j < n ? `It is the first one that is larger than ${nums[i]}.` : `None of them is larger than ${nums[i]}.`, right: true },
                ...wrong.map((v) => ({ text: `${v}`, why: v === -1 ? `There is a larger one: ${right}.` : v > big ? 'This number is not in the list.' : v > nums[i] ? `It is larger, but ${right} comes before it.` : `It is not larger than ${nums[i]}.` }))
              ] },
              vars: { n, i }, pseudoLine: [3, 4], cppLine: [6, 7], active: [i]
            });
          }
          if (j < n) answer[i] = nums[j];
          push({ say: j < n ? `The first number larger than ${nums[i]} is ${nums[j]}, after ${j - i} look${j - i === 1 ? '' : 's'}.` : i === n - 1 ? `Nothing is to the right of ${nums[i]}.` : `Nothing to the right of ${nums[i]} is larger.`, vars: { n, i, j }, pseudoLine: j < n ? [4, 5, 6, 7] : i === n - 1 ? 4 : [4, 5], cppLine: j < n ? [7, 8, 9, 10] : i === n - 1 ? 7 : [7, 8], active: [i], found: j < n ? [j] : [] });
        }
        push({ say: `The answer is ${answer.join(', ')}.`, vars: { n }, pseudoLine: 8, cppLine: 14, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'waiting-stack',
      name: 'A stack of waiting numbers',
      wasteful: 'In a list that falls, every number walks over all the smaller ones, again and again. Each of those was looked at by someone before.',
      idea: 'Walk once. Numbers without an answer wait on a stack, as positions. A new number answers all smaller ones from the top of the stack, takes them off, and then waits itself.',
      hasCallStack: false,
      pseudo: [
        'procedure nextGreater(nums):',
        '  n = length of nums',
        '  answer = array of size n filled with -1',
        '  stack = empty list',
        '  for i from 0 to n - 1:',
        '    while stack is not empty and nums[stack[length of stack - 1]] < nums[i]:',
        '      j = stack[length of stack - 1]',
        '      stack.pop_back()',
        '      answer[j] = nums[i]',
        '    append i to stack',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <stack>',
        'using namespace std;',
        '',
        'vector<int> nextGreater(vector<int> nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> answer(n, -1);',
        '    stack<int> waiting;',
        '    for (int i = 0; i < n; ++i) {',
        '        while (!waiting.empty() && nums[waiting.top()] < nums[i]) {',
        '            int j = waiting.top();',
        '            waiting.pop();',
        '            answer[j] = nums[i];',
        '        }',
        '        waiting.push(i);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A tall person joins the row. For which people before them does the search end?',
          answer: 'For all who are still searching and are shorter.',
          choices: [
            { text: 'For all who still search and are shorter', why: 'The newcomer is the first taller one they see.', right: true },
            { text: 'Only for the person directly before them', why: 'Several can be waiting for the same newcomer.' },
            { text: 'For everyone', why: 'Taller ones go on waiting, and some have their answer already.' }
          ],
          code: ['each new number answers all smaller ones that still wait'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'Walking along the list, what does each number do?',
          answer: 'It answers the smaller ones that wait. Then it begins to wait.',
          choices: [
            { text: 'Answer the smaller ones that wait, then wait itself', why: 'Its own answer lies further to the right.', right: true },
            { text: 'Wait first, then answer', why: 'It would then stand on top of those it should answer.' },
            { text: 'Search to the right', why: 'That is the slow way.' }
          ],
          code: ['for i from 0 to n - 1:', '  answer all smaller ones that wait', '  let i wait as well'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The values $9, 6, 2$ are waiting, in this order. Now $5$ comes. Whom do you check first?',
          answer: 'The newest one, $2$. It is answered. Then $6$ is not smaller than $5$, so stop: $9$ cannot be either.',
          choices: [
            { text: '$2$, the newest', why: 'Those who wait get smaller towards the top. When one is not smaller, none below is.', right: true },
            { text: '$9$, the oldest', why: 'It is the largest, so it tells nothing about the others.' },
            { text: 'All three, in any order', why: 'You can stop at $6$.' }
          ],
          code: ['for i from 0 to n - 1:', '  while the newest that waits is smaller than nums[i]:', '    its answer is nums[i], and it stops waiting', '  let i wait as well'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you put the values or the positions on the stack?',
          answer: 'The positions. The value can be looked up, and the position says where the answer belongs.',
          choices: [
            { text: 'The positions', why: 'With `nums[j]` you have the value too.', right: true },
            { text: 'The values', why: 'With two equal values you would not know which place is meant.' },
            { text: 'The answers', why: 'Those are not known while a number waits.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'stack = empty list', 'for i from 0 to n - 1:', '  while the top of the stack has a smaller number:', '    j = stack[length of stack - 1]', '    stack.pop_back()', '    answer[j] = nums[i]', '  append i to stack', 'return answer'],
          added: [0, 1, 2, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does the loop test first whether the stack is empty?',
          answer: 'With an empty stack there is no top to look at. That test must come first.',
          choices: [
            { text: 'An empty stack has no top', why: 'With `and`, the second part is skipped if the first is false.', right: true },
            { text: 'It is quicker', why: 'It is about being allowed to look at all.' },
            { text: 'An empty stack means that the walk is over', why: 'The walk goes on. Only nobody is waiting.' }
          ],
          code: ['n = length of nums', 'answer = array of size n filled with -1', 'stack = empty list', 'for i from 0 to n - 1:', '  while stack is not empty and nums[stack[length of stack - 1]] < nums[i]:', '    j = stack[length of stack - 1]', '    stack.pop_back()', '    answer[j] = nums[i]', '  append i to stack', 'return answer'],
          added: [4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The walk is over, and some positions are still on the stack. What about them?',
          answer: 'Nothing larger came for them. Their answer is $-1$, and that is already there.',
          choices: [
            { text: 'They keep their $-1$', why: 'The list was filled with $-1$ at the start.', right: true },
            { text: 'They get the last number', why: 'If it were larger, they would have been answered.' },
            { text: 'They need another walk', why: 'All numbers have passed by.' }
          ],
          code: ['procedure nextGreater(nums):', '  n = length of nums', '  answer = array of size n filled with -1', '  stack = empty list', '  for i from 0 to n - 1:', '    while stack is not empty and nums[stack[length of stack - 1]] < nums[i]:', '      j = stack[length of stack - 1]', '      stack.pop_back()', '      answer[j] = nums[i]', '    append i to stack', '  return answer'],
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
            { label: 'waiting, newest last', items: stack.map((i) => ({ id: `w${i}`, val: nums[i] })), active: stack.length ? [stack.length - 1] : [] },
            { label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }
          ],
          ...o
        });
        push({ say: 'Fill the answer with -1. Nobody is waiting yet.', vars: { n }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        for (let i = 0; i < n; i++) {
          const x = nums[i];
          const gone = stack.filter((j) => nums[j] < x).length;
          if (stack.length > 1 && asks < 3) {
            asks++;
            const k = stack.length;
            const wrong = [k, 0, 1, k - 1, k + 1].filter((v, p, all) => v !== gone && all.indexOf(v) === p).slice(0, 2);
            const text = (v) => (v === 0 ? 'None' : `${v}`);
            push({
              say: `${x} comes. Waiting are ${stack.map((j) => nums[j]).join(', ')}.`,
              ask: { q: `The values ${stack.map((j) => nums[j]).join(', ')} are waiting, and ${x} comes. How many of them get their answer?`, choices: [
                { text: text(gone), why: gone ? `${stack.slice(k - gone).reverse().map((j) => nums[j]).join(', ')} ${gone === 1 ? 'is' : 'are'} smaller than ${x}.` : `The newest, ${nums[stack[k - 1]]}, is not smaller than ${x}. So the others are not either.`, right: true },
                ...wrong.map((v) => ({ text: text(v), why: v > k ? `Only ${k} are waiting.` : `Compare each with ${x}, from the newest on, and stop at the first one that is not smaller.` }))
              ] },
              vars: { n, i }, pseudoLine: 5, cppLine: 9, active: [i]
            });
          }
          while (stack.length && nums[stack[stack.length - 1]] < x) {
            const j = stack.pop();
            answer[j] = x;
            push({ say: `${nums[j]} was waiting and is smaller. Its answer is ${x}.`, vars: { n, i, j }, pseudoLine: [5, 6, 7, 8], cppLine: [9, 10, 11, 12], active: [i], found: [j] });
          }
          stack.push(i);
          push({ say: `${x} waits for a larger number.`, vars: { n, i }, pseudoLine: 9, cppLine: 14, active: [i] });
        }
        push({ say: `${stack.length === 1 ? `${nums[stack[0]]} is still waiting and keeps` : `${stack.map((j) => nums[j]).join(', ')} are still waiting and keep`} -1.`, vars: { n }, pseudoLine: 10, cppLine: 16, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Putting values on the stack, and then not knowing where the answer belongs.',
    'Using `if` and not `while`. One number can answer several.',
    'Looking at the top before testing whether the stack is empty.'
  ],
  quiz: [
    {
      q: 'The code has a loop inside a loop. Why is it still quick?',
      choices: [
        { text: 'Each position is put on the stack once and taken off at most once', why: 'So the inner loop runs at most $n$ times in total.', right: true },
        { text: 'The inner loop runs at most once per number', why: 'It can run many times for one number.' },
        { text: 'The stack never holds more than two positions', why: 'In a falling list it holds all of them.' }
      ]
    },
    {
      q: 'The list is $[9, 7, 5, 3]$. What is on the stack at the end?',
      choices: [
        { text: 'All four positions', why: 'Nothing larger ever comes, so all go on waiting.', right: true },
        { text: 'Only the position of $3$', why: '3 does not answer anyone, so nobody leaves.' },
        { text: 'Nothing', why: 'Positions leave only when a larger number comes.' }
      ]
    },
    {
      q: 'You want to know how many places away the next larger number is. What do you change?',
      choices: [
        { text: 'Write `i - j` into the answer', why: 'Both positions are at hand when the answer is found.', right: true },
        { text: 'Put distances on the stack', why: 'They would change with every step.' },
        { text: 'It cannot be done with this walk', why: 'The stack holds positions, so the distance is one subtraction away.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Each of the $n$ positions goes onto the stack once and leaves it at most once. Looking to the right from each number takes up to $O(n^2)$.',
    space: '$O(n)$',
    spaceExplain: 'In a falling list all positions are waiting at the same time.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/next-greater-element',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/stacks-and-queues/next-greater-element'
  }
};
