// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
export default {
  slug: 'number-of-greater-elements-to-the-right',
  topic: 'stacks-queues',
  title: 'Number of Greater Elements to the Right',
  summary: 'You get a list `arr` and a list `indices` of places in it. For each of these places count how many numbers further right are strictly larger than the number at that place.',
  defaultInput: { arr: [4, 1, 6, 3, 7, 5], indices: [0, 3, 1] },
  extraInputs: [{ arr: [5], indices: [0] }, { arr: [3, 4, 2, 7, 5, 8, 10, 6], indices: [0, 5] }, { arr: [2, 2, 2], indices: [0, 2] }],
  makeInput() {
    const arr = Array.from({ length: 6 }, () => 1 + Math.floor(Math.random() * 9));
    return { arr, indices: Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => Math.floor(Math.random() * 5)) };
  },
  expected({ arr, indices }) {
    if (indices.some((i) => i < 0 || i >= arr.length)) throw new Error('no such place');
    return indices.map((i) => arr.slice(i + 1).filter((x) => x > arr[i]).length);
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  if (countGreater({3, 4, 2, 7, 5, 8, 10, 6}, {0, 5}) != vector<int>{6, 1}) return 1;',
    '  if (countGreater({1, 2, 3, 4, 1}, {0, 3}) != vector<int>{3, 0}) return 1;',
    '  if (countGreater({5}, {0}) != vector<int>{0} || !countGreater({5}, {}).empty() || countGreater({2, 2}, {0, 0}) != vector<int>{0, 0}) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    int n = 1 + rand() % 15;',
    '    vector<int> a(n), q(rand() % 6), want;',
    '    for (int& x : a) x = rand() % 12 - 3;',
    '    for (int& i : q) i = rand() % n;',
    '    for (int i : q) {',
    '      vector<int> rest(a.begin() + i + 1, a.end());',
    '      sort(rest.begin(), rest.end());',
    '      want.push_back(rest.end() - upper_bound(rest.begin(), rest.end(), a[i]));',
    '    }',
    '    if (countGreater(a, q) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The name sounds like "Next greater element", and many people reach for a stack. Look twice: here a plain loop is what is needed.',
    uses: [
      { title: 'Reading the limits', detail: 'With few questions and a list of moderate length, the simple way is quick enough. Finding that out first saves a lot of time.' },
      { title: 'Rankings', detail: 'How many later runners were faster than this one?' }
    ]
  },
  story: {
    title: 'Counting is not finding',
    text: 'In "Next greater element" you want only the first larger number to the right. A stack is perfect for that, since it can forget small numbers that stand behind larger ones. But here you want to count all of them, and then nothing may be forgotten. So for each asked place simply walk to the right and count. Only the asked places need this work, not all of them.'
  },
  guessFirst: {
    question: 'The list has $10\\,000$ numbers, and you are asked about $100$ places. How many comparisons does the simple way need at most?',
    choices: ['About $1$ million', 'About $100$ million', 'About $10\\,000$'],
    correctIndex: 0,
    explanation: 'Each of the $100$ places looks at up to $10\\,000$ numbers. A computer does a million comparisons in far less than a second.'
  },
  onlyOneNote: 'If you were asked about every place of a long list, you would need something better. "Count inversions" shows it: merge sort can count, for all places together, how many larger or smaller numbers lie on the other side.',
  approaches: [
    {
      id: 'count',
      name: 'Walk to the right and count',
      wasteful: null,
      idea: 'For each asked place start with the count $0$. Go through all places to its right and add one for each larger number. Then append the count to the answer.',
      hasCallStack: false,
      pseudo: [
        'procedure countGreater(arr, indices):',
        '  answer = empty list',
        '  for each i in indices:',
        '    count = 0',
        '    for j from i + 1 to length of arr - 1:',
        '      if arr[j] > arr[i]:',
        '        count = count + 1',
        '    append count to answer',
        '  return answer'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> countGreater(vector<int> arr, vector<int> indices) {',
        '    int n = static_cast<int>(arr.size());',
        '    vector<int> answer;',
        '    for (int i : indices) {',
        '        int count = 0;',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (arr[j] > arr[i]) {',
        '                count++;',
        '            }',
        '        }',
        '        answer.push_back(count);',
        '    }',
        '    return answer;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you do for one asked place?',
          answer: 'Look at all numbers to its right, and count the larger ones.',
          choices: [
            { text: 'Count the larger numbers to its right', why: 'That is exactly what is asked.', right: true },
            { text: 'Find the first larger number to its right', why: 'That is another task, "Next greater element".' },
            { text: 'Count the larger numbers in the whole list', why: 'Those on the left do not count.' }
          ],
          code: ['for each asked place, count the larger numbers to its right'],
          added: [0]
        },
        {
          label: '2. What repeats (outer loop)',
          question: 'Over what does the outer loop go?',
          answer: 'Over the asked places.',
          choices: [
            { text: 'Over the list `indices`', why: 'Only these places need an answer, in this order.', right: true },
            { text: 'Over all places of `arr`', why: 'Most of that work would be for nothing.' },
            { text: 'Over the sorted `indices`', why: 'The answers must come in the order of the questions.' }
          ],
          code: ['for each i in indices:', '  count the larger numbers to the right of i'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Where does the inner loop start?',
          answer: 'At $i + 1$, one place to the right.',
          choices: [
            { text: 'At $i + 1$', why: 'Everything from there on lies to the right.', right: true },
            { text: 'At $0$', why: 'The numbers on the left do not count.' },
            { text: 'At `arr[i]`', why: 'That is a value and not a place.' }
          ],
          code: ['for each i in indices:', '  for j from i + 1 to length of arr - 1:', '    is arr[j] larger? then count it'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Where must `count = 0` stand?',
          answer: 'Inside the outer loop, before the inner one.',
          choices: [
            { text: 'Inside the outer loop, before the inner one', why: 'Each question starts to count anew.', right: true },
            { text: 'Before the outer loop', why: 'Then the counts of all questions would add up.' },
            { text: 'Inside the inner loop', why: 'Then the count would be lost at each step.' }
          ],
          code: ['answer = empty list', 'for each i in indices:', '  count = 0', '  for j from i + 1 to length of arr - 1:', '    is arr[j] larger? then count = count + 1', '  append count to answer'],
          added: [0, 2, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Which numbers are counted?',
          answer: 'Those with `arr[j] > arr[i]`. Equal ones are not.',
          choices: [
            { text: '`arr[j] > arr[i]`', why: 'The task says strictly larger.', right: true },
            { text: '`arr[j] >= arr[i]`', why: 'Then equal numbers would count too.' },
            { text: '`j > i`', why: 'That holds for every number to the right.' }
          ],
          code: ['answer = empty list', 'for each i in indices:', '  count = 0', '  for j from i + 1 to length of arr - 1:', '    if arr[j] > arr[i]:', '      count = count + 1', '  append count to answer'],
          added: [4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'What is the answer for the last place of the list?',
          answer: '$0$, since nothing lies to its right.',
          choices: [
            { text: '$0$', why: 'The inner loop has nothing to do.', right: true },
            { text: '$-1$', why: 'A count is never negative.' },
            { text: 'It needs an extra check', why: 'A loop that begins behind the end simply does not run.' }
          ],
          code: ['procedure countGreater(arr, indices):', '  answer = empty list', '  for each i in indices:', '    count = 0', '    for j from i + 1 to length of arr - 1:', '      if arr[j] > arr[i]:', '        count = count + 1', '    append count to answer', '  return answer'],
          added: [0, 8]
        }
      ],
      generateSteps({ arr, indices }) {
        const answer = [];
        const steps = [];
        let asks = 0;
        const push = (o) => steps.push({ items: arr.map((val, id) => ({ id, val })), trays: [{ label: 'indices', items: indices.map((v, i) => ({ id: `q${i}`, val: v })), active: answer.length < indices.length ? [answer.length] : [] }, { label: 'answer', items: answer.map((v, i) => ({ id: `a${i}`, val: v })), active: [] }], ...o });
        push({ say: indices.length ? `There are ${indices.length} questions. Answer them one after the other.` : 'There is no question.', vars: {}, pseudoLine: [0, 1], cppLine: [3, 5] });
        for (const i of indices) {
          let count = 0;
          push({ say: `Place ${i} holds ${arr[i]}. Count what is larger to its right.`, vars: { i, count }, pseudoLine: [2, 3], cppLine: [6, 7], special: [i] });
          const rest = arr.slice(i + 1);
          const total = rest.filter((x) => x > arr[i]).length;
          if (asks < 3 && rest.length > 1) {
            asks++;
            const equal = rest.filter((x) => x === arr[i]).length;
            const all = arr.filter((x) => x > arr[i]).length;
            push({
              say: `To the right of ${arr[i]} stand ${rest.join(', ')}.`,
              ask: { q: `How many of ${rest.join(', ')} are strictly larger than ${arr[i]}?`, choices: [
                { text: `${total}`, why: total ? `These: ${rest.filter((x) => x > arr[i]).join(', ')}.` : `The largest of them is ${Math.max(...rest)}.`, right: true },
                ...others(total, [[total + equal, 'Equal numbers do not count.'], [all, 'The numbers on the left do not count.'], [rest.length - total, 'That is the number of those that are not larger.'], [total + 1, 'Go through them once more, one by one.'], [total + 2, 'Go through them once more, one by one.']])
              ] },
              vars: { i, count }, pseudoLine: 4, cppLine: 8, special: [i], range: [i + 1, arr.length - 1]
            });
          }
          for (let j = i + 1; j < arr.length; j++) {
            const larger = arr[j] > arr[i];
            if (larger) count++;
            push({ say: larger ? `${arr[j]} is larger than ${arr[i]}. The count is ${count}.` : `${arr[j]} is not larger than ${arr[i]}.`, vars: { i, j, count }, pseudoLine: larger ? [4, 5, 6] : [4, 5], cppLine: larger ? [8, 9, 10] : [8, 9], special: [i], active: [j] });
          }
          answer.push(count);
          push({ say: `The answer for place ${i} is ${count}.`, vars: { i, count }, pseudoLine: 7, cppLine: 13, special: [i] });
        }
        push({ say: indices.length ? `All questions are answered: ${answer.join(', ')}.` : 'So the answer is empty.', vars: {}, pseudoLine: 8, cppLine: 15, result: [...answer] });
        return steps;
      }
    }
  ],
  slips: [
    'Mixing up places and values. `indices` holds places, so the number to compare with is `arr[i]`.',
    'Not setting the count back to $0$ for the next question.',
    'Counting equal numbers too.'
  ],
  quiz: [
    {
      q: 'The list is $[2, 5, 1, 5, 3]$. What is the answer for place $0$?',
      choices: [
        { text: '$3$', why: 'The numbers $5$, $5$ and $3$ are larger than $2$.', right: true },
        { text: '$2$', why: 'Each of the two fives counts, and so does the $3$.' },
        { text: '$1$', why: 'That would be the place of the first larger number.' }
      ]
    },
    {
      q: 'Why does the stack from "Next greater element" not help here?',
      choices: [
        { text: 'It throws numbers away that still have to be counted', why: 'It keeps only what can be a next larger number.', right: true },
        { text: 'A stack is too slow', why: 'It is very quick, but it answers another question.' },
        { text: 'The list is not sorted', why: 'The stack does not need a sorted list either.' }
      ]
    },
    {
      q: 'Now the list has $100\\,000$ numbers, and every place is asked. How many comparisons does the simple way need?',
      choices: [
        { text: 'About $5$ billion', why: 'Half of $100\\,000^2$. That is too slow, and merge sort helps.', right: true },
        { text: 'About $100\\,000$', why: 'Each place needs a walk of its own.' },
        { text: 'About $1.7$ million', why: 'That would be the merge sort way.' }
      ]
    }
  ],
  cost: {
    time: '$O(q \\cdot n)$',
    timeExplain: 'Each of the $q$ questions walks over at most $n$ numbers.',
    space: '$O(1)$',
    spaceExplain: 'Apart from the answer there is only one count.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/number-of-greater-elements-to-the-right',
    blog: null
  }
};
