// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'sliding-window-maximum',
  topic: 'stacks-queues',
  title: 'Sliding Window Maximum',
  summary: 'A window of $k$ numbers moves over the list `arr` from left to right, one place at a time. For each position of the window write down its largest number.',
  defaultInput: { arr: [5, 2, 4, 1, 3, 6, 2], k: 3 },
  extraInputs: [{ arr: [7], k: 1 }, { arr: [20, 25], k: 2 }, { arr: [1, 2, 3, 4], k: 2 }, { arr: [4, 3, 2, 1], k: 2 }],
  makeInput() {
    return { arr: Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)), k: 3 };
  },
  expected({ arr, k }) {
    if (k < 1 || k > arr.length) throw new Error('the window must fit into the list');
    return arr.slice(k - 1).map((_, i) => arr.slice(i, i + k).sort((a, b) => b - a)[0]);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  if (windowMax({4, 0, -1, 3, 5, 3, 6, 8}, 3) != vector<int>{4, 3, 5, 5, 6, 8} || windowMax({20, 25}, 2) != vector<int>{25} || windowMax({-7}, 1) != vector<int>{-7}) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = 1 + rand() % 25, k = 1 + rand() % n;',
    '    vector<int> a(n), want;',
    '    for (int& x : a) x = rand() % 21 - 10;',
    '    multiset<int> window;',
    '    for (int i = 0; i < n; ++i) {',
    '      window.insert(a[i]);',
    '      if (i >= k) window.erase(window.find(a[i - k]));',
    '      if (i >= k - 1) want.push_back(*window.rbegin());',
    '    }',
    '    if (windowMax(a, k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A sum over a window is easy to keep up to date. A maximum is not: when it leaves, who is next? This lesson keeps the right candidates waiting.',
    uses: [
      { title: 'Measurements', detail: 'Show the highest temperature of the last $24$ hours, at every hour.' },
      { title: 'Faster tables', detail: 'Some tasks in dynamic programming ask for the best of the last $k$ cells. The same line of candidates answers it.' }
    ]
  },
  story: {
    title: 'Who can still win?',
    text: 'Suppose a new number enters the window and is larger than some that came before it. Those older, smaller ones can never be the maximum again: they leave earlier than the new one, and they are smaller. So send them away. What remains is a line of candidates that gets smaller from front to back. The one at the front is the maximum. It goes when a larger one comes, or when the window has moved past it.'
  },
  guessFirst: {
    question: 'The window holds $5, 2, 4$. The next number is $3$, and the $5$ leaves. Which numbers can still become a maximum in later windows?',
    choices: ['$2, 4, 3$', 'Only $4$', '$4$ and $3$'],
    correctIndex: 2,
    explanation: 'The $2$ is hidden by the $4$, which stays longer. The $3$ is smaller than $4$, but it will still be there when the $4$ has left.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'look-at-all',
      name: 'Look through each window',
      wasteful: null,
      idea: 'For each position of the window go through its $k$ numbers and keep the largest.',
      hasCallStack: false,
      pseudo: [
        'procedure windowMax(arr, k):',
        '  n = length of arr',
        '  answer = empty list',
        '  for l from 0 to n - k:',
        '    best = arr[l]',
        '    for i from l + 1 to l + k - 1:',
        '      best = max(best, arr[i])',
        '    append best to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> windowMax(vector<int> arr, int k) {',
        '    int n = static_cast<int>(arr.size());',
        '    vector<int> answer;',
        '    for (int l = 0; l <= n - k; ++l) {',
        '        int best = arr[l];',
        '        for (int i = l + 1; i < l + k; ++i) {',
        '            best = max(best, arr[i]);',
        '        }',
        '        answer.push_back(best);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you do for one position of the window?',
          answer: 'Find the largest of its $k$ numbers.',
          choices: [
            { text: 'Find the largest of its $k$ numbers', why: 'That is one entry of the answer.', right: true },
            { text: 'Sort the whole list', why: 'Then you would no longer know which numbers stand in the window.' },
            { text: 'Take its last number', why: 'The largest can stand anywhere.' }
          ],
          code: ['for each window, find its largest number'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'A list has $7$ numbers, and the window holds $3$. How many positions are there?',
          answer: '$5$, with the left ends $0$ to $4$.',
          choices: [
            { text: '$5$', why: '$7 - 3 + 1$.', right: true },
            { text: '$4$', why: 'The first position counts too.' },
            { text: '$7$', why: 'Near the end the window would stick out.' }
          ],
          code: ['for l from 0 to n - k:', '  find the largest number from l to l + k - 1'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'How do you find the largest of the $k$ numbers?',
          answer: 'Go through them and keep the largest so far.',
          choices: [
            { text: 'Go through them and keep the largest so far', why: 'As in "Largest element".', right: true },
            { text: 'Compare only the first and the last', why: 'The largest can stand between them.' },
            { text: 'Take the largest of the window before', why: 'It may have just left.' }
          ],
          code: ['for l from 0 to n - k:', '  for i from l + 1 to l + k - 1:', '    keep the larger one of best and arr[i]', '  append best to answer'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With which value does `best` start?',
          answer: 'With the first number of the window.',
          choices: [
            { text: 'With `arr[l]`', why: 'It is a number of this window.', right: true },
            { text: 'With $0$', why: 'If all numbers are negative, $0$ would win wrongly.' },
            { text: 'With the best of the window before', why: 'That number may be gone.' }
          ],
          code: ['answer = empty list', 'for l from 0 to n - k:', '  best = arr[l]', '  for i from l + 1 to l + k - 1:', '    keep the larger one of best and arr[i]', '  append best to answer'],
          added: [0, 2]
        },
        {
          label: '5. The decision (condition)',
          question: 'What is the last place of the window that begins at $l$?',
          answer: '$l + k - 1$.',
          choices: [
            { text: '$l + k - 1$', why: 'From $l$ to there are exactly $k$ places.', right: true },
            { text: '$l + k$', why: 'That would be one number too many.' },
            { text: '$k - 1$', why: 'That holds only for the first window.' }
          ],
          code: ['answer = empty list', 'for l from 0 to n - k:', '  best = arr[l]', '  for i from l + 1 to l + k - 1:', '    best = max(best, arr[i])', '  append best to answer'],
          added: [3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What happens for $k = 1$?',
          answer: 'Each window holds one number, so the answer is the list itself.',
          choices: [
            { text: 'The answer is the list itself', why: 'The inner loop has nothing to do.', right: true },
            { text: 'The answer is one number', why: 'That happens if $k$ is as long as the list.' },
            { text: 'The loop runs too far', why: '$l$ ends at $n - 1$, the last place.' }
          ],
          code: ['procedure windowMax(arr, k):', '  n = length of arr', '  answer = empty list', '  for l from 0 to n - k:', '    best = arr[l]', '    for i from l + 1 to l + k - 1:', '      best = max(best, arr[i])', '    append best to answer', '  return answer'],
          added: [1, 8]
        }
      ],
      generateSteps({ arr, k }) {
        const n = arr.length;
        const answer = [];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: arr.map((val, id) => ({ id, val })), trays: [{ label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }], ...o });
        push({ say: `The window holds ${k} number${k === 1 ? '' : 's'}. The answer is still empty.`, vars: { n, k }, pseudoLine: [1, 2], cppLine: [5, 6] });
        for (let l = 0; l + k <= n; l++) {
          const part = arr.slice(l, l + k);
          const best = Math.max(...part);
          const at = l + part.indexOf(best);
          if (asks < 2 && l > 0 && k > 1) {
            asks++;
            const old = answer[l - 1];
            push({
              say: `The window moves on. ${arr[l - 1]} leaves, ${arr[l + k - 1]} comes in.`,
              ask: { q: `The window holds ${part.join(', ')}. What is its maximum?`, choices: [
                { text: `${best}`, why: 'It is the largest of these numbers.', right: true },
                ...others(best, [[old, 'That was the maximum before. It has left.'], [arr[l + k - 1], 'The newest number is not the largest.'], [Math.min(...part), 'That is the smallest one.'], [best + 1, 'This number does not stand in the window.'], [best + 2, 'This number does not stand in the window.']])
              ] },
              vars: { n, k, l }, pseudoLine: [3, 4], cppLine: [7, 8], range: [l, l + k - 1]
            });
          }
          answer.push(best);
          push({ say: k === 1 ? `The window holds only ${best}.` : `Go through ${part.join(', ')}. The largest is ${best}.`, vars: { n, k, l, best }, pseudoLine: k === 1 ? [3, 4, 7] : [3, 4, 5, 6, 7], cppLine: k === 1 ? [7, 8, 12] : [7, 8, 9, 10, 12], range: [l, l + k - 1], found: [at] });
        }
        push({ say: `The answer is ${answer.join(', ')}.`, vars: { n, k }, pseudoLine: 8, cppLine: 14, result: [...answer] });
        return steps;
      }
    },
    {
      id: 'candidates',
      name: 'A line of candidates',
      wasteful: 'Two windows next to each other share $k - 1$ numbers, yet each window is looked through from the start.',
      idea: 'Keep a line with the places of all numbers that can still become the maximum. A new number first removes the smaller ones at the back, then joins. If the front one has left the window, move the front on. After that, the front is the maximum.',
      hasCallStack: false,
      pseudo: [
        'procedure windowMax(arr, k):',
        '  answer = empty list',
        '  line = empty list',
        '  front = 0',
        '  for i from 0 to length of arr - 1:',
        '    while length of line > front and arr[line[length of line - 1]] <= arr[i]:',
        '      line.pop_back()',
        '    append i to line',
        '    if line[front] <= i - k:',
        '      front = front + 1',
        '    if i >= k - 1:',
        '      append arr[line[front]] to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> windowMax(vector<int> arr, int k) {',
        '    vector<int> answer;',
        '    vector<int> line;',
        '    int front = 0;',
        '    for (int i = 0; i < static_cast<int>(arr.size()); ++i) {',
        '        while (static_cast<int>(line.size()) > front && arr[line.back()] <= arr[i]) {',
        '            line.pop_back();',
        '        }',
        '        line.push_back(i);',
        '        if (line[front] <= i - k) {',
        '            front++;',
        '        }',
        '        if (i >= k - 1) {',
        '            answer.push_back(arr[line[front]]);',
        '        }',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A new number comes in. Which older ones can you forget?',
          answer: 'All that are smaller or equal: they leave earlier and never win again.',
          choices: [
            { text: 'All that are not larger than it', why: 'The new one stays longer and is at least as large.', right: true },
            { text: 'All that are larger', why: 'Those can still be the maximum.' },
            { text: 'None, they are all in the window', why: 'To be in the window is not enough. They must be able to win.' }
          ],
          code: ['keep only the numbers that can still become a maximum'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What is one round of the outer loop?',
          answer: 'One new number enters the window.',
          choices: [
            { text: 'One new number enters the window', why: 'The window moves on by one place.', right: true },
            { text: 'One whole window is looked through', why: 'That is what you want to avoid.' },
            { text: 'One candidate is removed', why: 'A new number can remove several or none.' }
          ],
          code: ['for each place i:', '  update the line of candidates', '  write down the maximum'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'In the line stand $7, 4, 2$, and $5$ comes. What does the line look like then?',
          answer: '$7, 5$. The $2$ and the $4$ are removed at the back.',
          choices: [
            { text: '$7, 5$', why: 'Everything smaller at the back goes, then the $5$ joins.', right: true },
            { text: '$7, 4, 2, 5$', why: 'The $4$ and the $2$ cannot win any more.' },
            { text: '$5$', why: 'The $7$ is larger and may still be in the window.' }
          ],
          code: ['for each place i:', '  remove smaller or equal numbers at the back', '  append i at the back', '  remove the front if it has left the window', '  the front is the maximum'],
          added: [1, 2, 3, 4]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store in the line, the numbers or their places?',
          answer: 'Their places. The number can be looked up, and the place tells when it leaves.',
          choices: [
            { text: 'The places', why: 'You need them to see whether the front is still in the window.', right: true },
            { text: 'The numbers', why: 'Then you could not tell when one leaves.' },
            { text: 'How often each number comes', why: 'That does not give you the maximum.' }
          ],
          code: ['line = empty list', 'front = 0', 'for each place i:', '  remove smaller or equal numbers at the back', '  append i to line', '  if the front has left the window: front = front + 1', '  the front is the maximum: arr[line[front]]'],
          added: [0, 1, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'The window ends at $i$. When has the place `line[front]` left it?',
          answer: 'When it is $i - k$ or smaller.',
          choices: [
            { text: '`line[front] <= i - k`', why: 'The window begins at $i - k + 1$.', right: true },
            { text: '`line[front] < i - k`', why: 'Then it would stay one round too long.' },
            { text: '`arr[line[front]] <= arr[i]`', why: 'That compares sizes and is for the back of the line.' }
          ],
          code: ['line = empty list', 'front = 0', 'for each place i:', '  while length of line > front and arr[last of line] <= arr[i]:', '    remove the last one', '  append i to line', '  if line[front] <= i - k:', '    front = front + 1', '  the front is the maximum: arr[line[front]]'],
          added: [3, 4, 6, 7]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'From which $i$ on do you write down a maximum?',
          answer: 'From $i = k - 1$, when the first window is full.',
          choices: [
            { text: 'From $i = k - 1$', why: 'The places $0$ to $k - 1$ are the first window.', right: true },
            { text: 'From $i = 0$', why: 'Then the window is not full yet.' },
            { text: 'From $i = k$', why: 'Then the first window would be missing.' }
          ],
          code: ['procedure windowMax(arr, k):', '  answer = empty list', '  line = empty list', '  front = 0', '  for i from 0 to length of arr - 1:', '    while length of line > front and arr[line[length of line - 1]] <= arr[i]:', '      line.pop_back()', '    append i to line', '    if line[front] <= i - k:', '      front = front + 1', '    if i >= k - 1:', '      append arr[line[front]] to answer', '  return answer'],
          added: [1, 10, 11, 12]
        }
      ],
      generateSteps({ arr, k }) {
        const n = arr.length;
        const answer = [];
        const steps = [];
        let line = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: arr.map((val, id) => ({ id, val })), trays: [{ label: 'candidates', items: line.map((i) => ({ id: `w${i}`, val: arr[i] })), active: hot }, { label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }], ...o });
        push({ say: 'No candidate yet. The line shows the numbers. The code stores their places.', vars: { k }, pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] });
        for (let i = 0; i < n; i++) {
          const from = Math.max(0, i - k + 1);
          const stay = line.filter((j) => arr[j] > arr[i]);
          const gone = line.filter((j) => arr[j] <= arr[i]);
          if (asks < 3 && line.length > 1) {
            asks++;
            const text = (list) => list.map((j) => arr[j]).join(', ');
            const right = text([...stay, i]);
            push({
              say: `${arr[i]} comes. In the line stand ${text(line)}.`,
              ask: { q: `In the line stand ${text(line)}, and ${arr[i]} comes. Which numbers stand in the line once ${arr[i]} has joined at the back?`, choices: [
                { text: right, why: gone.length ? `${gone.map((j) => arr[j]).join(' and ')} cannot win any more.` : `${arr[line[line.length - 1]]} is larger than ${arr[i]}, so nobody has to go.`, right: true },
                ...others(right, [[text([...line, i]), 'Numbers that are not larger than the new one must go.'], [`${arr[i]}`, `${stay.length ? arr[stay[0]] : arr[line[0]]} is larger and stays.`], [text(line), `${arr[i]} always joins the line.`], [text([...line.slice(1), i]), 'The numbers at the back are removed first, not those at the front.'], [text([i, ...stay]), 'The new number joins at the back.']])
              ] },
              vars: { i, k }, pseudoLine: [4, 5], cppLine: [7, 8], active: [i], range: [from, i]
            }, line.map((_, p) => p));
          }
          line = [...stay, i];
          push({ say: gone.length ? `${arr[i]} removes ${gone.map((j) => arr[j]).join(' and ')}, then joins the line.` : `${arr[i]} joins the line at the back.`, vars: { i, k }, pseudoLine: gone.length ? [4, 5, 6, 7] : [4, 5, 7], cppLine: gone.length ? [7, 8, 9, 11] : [7, 8, 11], active: [i], range: [from, i] }, [line.length - 1]);
          const old = line[0] <= i - k;
          if (old) {
            const j = line[0];
            line = line.slice(1);
            push({ say: `${arr[j]} at the front has left the window. Move the front on.`, vars: { i, k }, pseudoLine: [8, 9], cppLine: [12, 13], range: [from, i], special: [j] });
          }
          if (i >= k - 1) {
            answer.push(arr[line[0]]);
            push({ say: `The front of the line is the maximum of this window: ${arr[line[0]]}.`, vars: { i, k }, pseudoLine: old ? [10, 11] : [8, 10, 11], cppLine: old ? [15, 16] : [12, 15, 16], range: [from, i], found: [line[0]] }, [0]);
          }
        }
        push({ say: `The answer is ${answer.join(', ')}.`, vars: { k }, pseudoLine: 12, cppLine: 19, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Storing numbers instead of places. Then you cannot tell when the front leaves.',
    'Forgetting to remove a front that has left the window.',
    'Removing smaller numbers at the front instead of at the back.'
  ],
  quiz: [
    {
      q: 'There are two loops inside each other. Why is the second way still quick?',
      choices: [
        { text: 'Each number joins the line once and leaves it at most once', why: 'So the inner loop runs at most $n$ times in total.', right: true },
        { text: 'The window is always small', why: 'It can be as long as half the list.' },
        { text: 'The inner loop never runs', why: 'It runs whenever a larger number comes.' }
      ]
    },
    {
      q: 'You want the minimum of each window. What do you change?',
      choices: [
        { text: 'Remove the larger ones at the back instead of the smaller ones', why: 'Then the line grows from front to back, and the front is the minimum.', right: true },
        { text: 'Read the back of the line instead of the front', why: 'The back is always the newest number.' },
        { text: 'Sort the line', why: 'It is in order anyway.' }
      ]
    },
    {
      q: 'The numbers only ever go down, like $9, 7, 5, 3$. How long does the line of candidates get?',
      choices: [
        { text: 'As long as the window', why: 'A smaller number never removes a larger one, so only the window sends them away.', right: true },
        { text: 'Always $1$', why: 'That happens if the numbers go up.' },
        { text: 'It stays empty', why: 'Each number joins the line.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'With the line of candidates each number joins once and leaves at most once. The first way takes $O(n \\cdot k)$.',
    space: '$O(n)$',
    spaceExplain: 'The line. With a `deque`, which really removes the front, at most $k$ places are stored.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sliding-window-maximum',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/sliding-window-maximum'
  }
};
