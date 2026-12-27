// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure ways(nums, i, left):',
  '  if left == 0:',
  '    return 1',
  '  if i == length of nums or left < 0:',
  '    return 0',
  '  with = ways(nums, i + 1, left - nums[i])',
  '  without = ways(nums, i + 1, left)',
  '  return with + without',
  'answer = ways(nums, 0, k)'
];

export default {
  slug: 'count-all-subsequences-with-sum-k',
  topic: 'recursion',
  title: 'Count All Subsequences with Sum K',
  summary: 'In how many ways can you choose some of the positive numbers of a list so that they add up to $k$? Equal numbers at different places count as different.',
  defaultInput: { nums: [4, 2, 2, 6], k: 6 },
  extraInputs: [{ nums: [3], k: 5 }, { nums: [1, 1, 1], k: 2 }, { nums: [2, 3], k: 5 }],
  makeInput() {
    const nums = Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 6));
    return { nums, k: 3 + Math.floor(Math.random() * 7) };
  },
  expected({ nums, k }) {
    let count = 0;
    for (let pick = 1; pick < 1 << nums.length; pick++) if (nums.reduce((s, x, i) => s + ((pick >> i) & 1 ? x : 0), 0) === k) count++;
    return count;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1500; ++t) {',
    '    int n = 1 + rand() % 9, k = 1 + rand() % 25, want = 0;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = 1 + rand() % 9;',
    '    for (int m = 1; m < 1 << n; ++m) { int s = 0; for (int i = 0; i < n; ++i) if (m >> i & 1) s += a[i]; want += s == k; }',
    '    if (countWays(a, k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The search for "is there one?" becomes the search for "how many?" by changing just what is returned.',
    uses: [
      { title: 'How many ways to pay', detail: 'Each note is different, and you want to know how many handfuls give the price.' },
      { title: 'Three questions, one pattern', detail: 'Show all, find one, count all: the calls are the same, and only the answers differ.' }
    ]
  },
  story: {
    title: 'Two ways, two counts',
    text: 'At each number the way splits: with it or without it. Ask both branches how many ways they find. No choice can be in both, because one has the number and the other has not. So the counts simply add up. At the end of a branch the count is $1$ if the sum fits exactly and $0$ if not.'
  },
  guessFirst: {
    question: 'The list is `[1, 1, 1]` and $k = 2$. How many ways are there?',
    choices: ['$1$', '$2$', '$3$'],
    correctIndex: 2,
    explanation: 'You leave out one of the three numbers. Equal numbers at different places count as different.'
  },
  onlyOneNote: 'When the same rest and the same missing sum come up many times, a table saves the repeated work. The lesson "Count subsets with sum K" does that.',
  approaches: [
    {
      id: 'add-both-branches',
      name: 'Add up both branches',
      wasteful: null,
      idea: 'For each number, count the ways that take it and the ways that leave it. Return the sum.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int ways(const vector<int>& nums, int i, int left) {',
        '    if (left == 0) {',
        '        return 1;',
        '    }',
        '    if (i == (int)nums.size() || left < 0) {',
        '        return 0;',
        '    }',
        '    int with = ways(nums, i + 1, left - nums[i]);',
        '    int without = ways(nums, i + 1, left);',
        '    return with + without;',
        '}',
        '',
        'int countWays(const vector<int>& nums, int k) {',
        '    return ways(nums, 0, k);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'Into which two groups can all choices be split?',
          answer: 'Those with the first number and those without it.',
          choices: [
            { text: 'With the first number, without the first number', why: 'Every choice belongs to exactly one of them.', right: true },
            { text: 'Small sums, large sums', why: 'Only one sum is wanted.' },
            { text: 'Short choices, long choices', why: 'That does not lead to a smaller question.' }
          ],
          code: ['ways = ways with the first number + ways without it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same split for the next number.',
          choices: [
            { text: 'The question for the rest of the list', why: 'The list gets shorter by one each time.', right: true },
            { text: 'The whole list for each number', why: 'Then choices would be counted several times.' },
            { text: 'The question for a larger $k$', why: 'What is missing never grows.' }
          ],
          code: ['ways(i, left):', '  count with nums[i], count without it, add'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Both branches have answered. What do you do with the numbers?',
          answer: 'Add them.',
          choices: [
            { text: 'Add them', why: 'The two groups have no choice in common.', right: true },
            { text: 'Take the larger one', why: 'That would answer a different question.' },
            { text: 'Multiply them', why: 'You go one way or the other, not both together.' }
          ],
          code: ['ways(i, left):', '  with = ways(i + 1, left - nums[i])', '  without = ways(i + 1, left)', '  return with + without'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Do you need the numbers that were taken?',
          answer: 'Only the missing sum is needed.',
          choices: [
            { text: 'The missing sum is enough', why: 'The choices are counted, not shown.', right: true },
            { text: 'All of them are needed', why: 'Only for showing the choices.' },
            { text: 'The last one is needed', why: 'It has no influence on what follows.' }
          ],
          code: [plan[0], '  a branch that ends counts 1 or 0', ...plan.slice(5)],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'A branch ends with nothing missing. What does it return?',
          answer: '$1$, for it is one way.',
          choices: [
            { text: '$1$', why: 'All numbers are positive, so taking more would only spoil it.', right: true },
            { text: '$0$, nothing is missing', why: 'Missing nothing is the success.' },
            { text: 'The sum $k$', why: 'Ways are counted, not sums.' }
          ],
          code: plan,
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list may also hold $0$. What goes wrong with `left == 0`?',
          answer: 'It stops too early, for a later $0$ could be taken or left.',
          choices: [
            { text: 'Some ways are not counted', why: 'Each later $0$ would double the ways. Then you must go on to the end of the list.', right: true },
            { text: 'Some ways are counted twice', why: 'Stopping early can only miss ways.' },
            { text: 'Nothing', why: 'For `[2, 0]` and $k = 2$ there are two ways, but only one would be found.' }
          ],
          code: plan,
          added: [1, 2, 8]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        const open = [];
        const taken = [];
        let asks = 0;
        let found = 0;
        const push = (o) => steps.push({ items, sorted: [...taken], callStack: [...open], ...o });
        push({ say: `Count the choices with the sum ${k}.`, vars: { left: k }, pseudoLine: 8, cppLine: 16 });
        const go = (i, left) => {
          open.push(`ways(i ${i}, left ${left})`);
          const at = i < nums.length ? { active: [i], pointers: { i } } : {};
          let out;
          if (left === 0) {
            found++;
            push({ say: `${taken.map((t) => nums[t]).join(' + ')} = ${k}. That is way number ${found}.`, vars: { i, left }, found: [...taken], pseudoLine: [1, 2], cppLine: [4, 5] });
            out = 1;
          } else if (i === nums.length || left < 0) {
            push({ say: left < 0 ? `${-left} too much. This counts 0.` : `${left} is missing at the end. This counts 0.`, vars: { i, left }, pseudoLine: [3, 4], cppLine: [7, 8] });
            out = 0;
          } else {
            taken.push(i);
            push({ say: `Take ${nums[i]}. Then ${left - nums[i]} is missing.`, vars: { i, left }, ...at, pseudoLine: 5, cppLine: 10 });
            const a = go(i + 1, left - nums[i]);
            taken.pop();
            push({ say: `With ${nums[i]}: ${a}. Now leave it out.`, vars: { i, left, with: a }, ...at, pseudoLine: 6, cppLine: 11 });
            const b = go(i + 1, left);
            const o = { say: `With ${nums[i]}: ${a}. Without it: ${b}.`, vars: { i, left, with: a, without: b }, ...at, pseudoLine: 7, cppLine: 12 };
            if (asks < 3 && (a + b > 0 || asks < 1)) {
              asks++;
              o.ask = ask(`${a} with ${nums[i]} and ${b} without it. How many ways does this call return?`,
                [`${a + b}`, 'The two groups have nothing in common, so they add up.', true],
                [`${a + b + 1}`, 'The branches have counted every way already.'],
                [`${a + b + 2}`, 'Nothing is added for the split itself.']);
            }
            push(o);
            out = a + b;
          }
          open.pop();
          return out;
        };
        const answer = go(0, k);
        push({ say: `There ${answer === 1 ? 'is 1 way' : `are ${answer} ways`} to get ${k}.`, vars: { left: k }, pseudoLine: 8, cppLine: 16, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Returning $1$ or $0$ at the split instead of adding both counts.',
    'Stopping after the first success, as in the yes-or-no question.',
    'Treating equal numbers at different places as the same.'
  ],
  quiz: [
    {
      q: 'The list is `[2, 2, 4]` and $k = 4$. How many ways?',
      choices: [
        { text: '$2$', why: '$2 + 2$ and $4$ alone.', right: true },
        { text: '$3$', why: 'There are only these two.' },
        { text: '$1$', why: 'Both $2 + 2$ and $4$ fit.' }
      ]
    },
    {
      q: 'What must change to answer only "is there a way?"',
      choices: [
        { text: 'Return `true` as soon as one branch succeeds', why: 'Then the rest need not be searched.', right: true },
        { text: 'The two branches', why: 'They stay the same.' },
        { text: 'The list must be sorted', why: 'The order plays no role.' }
      ]
    },
    {
      q: 'Why is no choice counted twice?',
      choices: [
        { text: 'Two different paths differ in at least one take-or-leave', why: 'So they are different choices of places.', right: true },
        { text: 'Because all numbers are different', why: 'They need not be.' },
        { text: 'Because the counts are halved at the end', why: 'Nothing is halved.' }
      ]
    }
  ],
  cost: {
    time: '$O(2^n)$',
    timeExplain: 'Each number can double the number of branches.',
    space: '$O(n)$',
    spaceExplain: 'At most one waiting call for each number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-all-subsequences-with-sum-k',
    blog: null
  }
};
