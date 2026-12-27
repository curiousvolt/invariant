// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure walk(nums, i, sum, out):',
  '  if i == length of nums:',
  '    append sum to out',
  '    return',
  '  walk(nums, i + 1, sum + nums[i], out)',
  '  walk(nums, i + 1, sum, out)',
  'out = empty list',
  'walk(nums, 0, 0, out)',
  'sort out'
];

export default {
  slug: 'subsets-i',
  topic: 'recursion',
  title: 'Subsets I',
  summary: 'Work out the sum of every subset of a list, the empty one included. A list of $n$ numbers has $2^n$ subsets, so there are $2^n$ sums. Return them in rising order.',
  defaultInput: { nums: [5, 2, 1] },
  extraInputs: [{ nums: [4] }, { nums: [3, 3] }],
  makeInput() {
    return { nums: Array.from({ length: 2 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ nums }) {
    // the sums of a longer list are the old ones and the old ones plus the new number
    return nums.reduce((sums, x) => [...sums, ...sums.map((s) => s + x)], [0]).sort((a, b) => a - b);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    int n = rand() % 9;',
    '    vector<int> a(n), want;',
    '    for (int& x : a) x = rand() % 10;',
    '    for (int m = 0; m < 1 << n; ++m) { int s = 0; for (int i = 0; i < n; ++i) if (m >> i & 1) s += a[i]; want.push_back(s); }',
    '    sort(want.begin(), want.end());',
    '    if (subsetSums(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Only sums are asked, not the subsets. So you need not carry the subsets along at all.',
    uses: [
      { title: 'Which prices are possible?', detail: 'With these extras, what can the final price of a car be?' },
      { title: 'Halving hard problems', detail: 'All sums of the first half and all of the second half together solve larger puzzles.' }
    ]
  },
  story: {
    title: 'A path that forks at each number',
    text: 'Walk along the list with a sum in your hand, at first $0$. At each number the path forks: on one side the number is added, on the other the sum stays. At the end of the list you hold the sum of one subset. Each number doubles the paths, so with three numbers there are eight ends.'
  },
  guessFirst: {
    question: 'How many sums does a list of $5$ numbers have, equal ones counted separately?',
    choices: ['$10$', '$25$', '$32$'],
    correctIndex: 2,
    explanation: 'Five forks, each doubling the paths: $2^5 = 32$.'
  },
  onlyOneNote: 'You can also begin with the list $[0]$ and, for each number, add a copy in which it is added to each sum. The result is the same.',
  approaches: [
    {
      id: 'with-or-without',
      name: 'With or without',
      wasteful: null,
      idea: 'For each number, go on once with it added and once without. At the end of the list, write down the sum.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <algorithm>',
        '#include <vector>',
        'using namespace std;',
        '',
        'void walk(const vector<int>& nums, int i, int sum, vector<int>& out) {',
        '    if (i == (int)nums.size()) {',
        '        out.push_back(sum);',
        '        return;',
        '    }',
        '    walk(nums, i + 1, sum + nums[i], out);',
        '    walk(nums, i + 1, sum, out);',
        '}',
        '',
        'vector<int> subsetSums(const vector<int>& nums) {',
        '    vector<int> out;',
        '    walk(nums, 0, 0, out);',
        '    sort(out.begin(), out.end());',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'How does a subset come about?',
          answer: 'For each number you decide whether it is in or out.',
          choices: [
            { text: 'By one decision for each number', why: 'Every row of decisions gives one subset.', right: true },
            { text: 'By choosing a start and an end', why: 'That gives only pieces without gaps.' },
            { text: 'By ordering the numbers', why: 'A subset has no order.' }
          ],
          code: ['for each number: in or out; at the end write down the sum'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'The same fork at the next number.',
          choices: [
            { text: 'Two calls for the next number', why: 'One for in, one for out.', right: true },
            { text: 'One call for each number left', why: 'That is another way to build subsets, not a fork.' },
            { text: 'A loop over all pairs', why: 'Subsets can have any size.' }
          ],
          code: ['walk(i, sum):', '  go on from i + 1, once with nums[i] and once without'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What changes in the branch without the number?',
          answer: 'Only the place. The sum stays.',
          choices: [
            { text: '`i` grows, `sum` stays', why: 'The number has been decided, but not added.', right: true },
            { text: 'Nothing changes', why: 'Then the call would repeat for ever.' },
            { text: 'The number is taken off the sum', why: 'It was never added in this branch.' }
          ],
          code: ['walk(i, sum):', '  walk(i + 1, sum + nums[i])', '  walk(i + 1, sum)'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call carry along?',
          answer: 'The place and the sum so far.',
          choices: [
            { text: '`i` and `sum`', why: 'Which numbers were added is not asked.', right: true },
            { text: 'The whole subset', why: 'Its sum is enough.' },
            { text: 'All sums so far', why: 'They are written to the list and not read again.' }
          ],
          code: [plan[0], '  at the end of the list: write the sum down', ...plan.slice(4, 8)],
          added: [0, 1, 4]
        },
        {
          label: '5. The decision (condition)',
          question: 'When is a sum written down?',
          answer: 'Only when all numbers have been decided.',
          choices: [
            { text: 'At the end of the list', why: 'So each subset is written exactly once.', right: true },
            { text: 'After each number that is added', why: 'Then some subsets would be written several times.' },
            { text: 'When the sum is new', why: 'Equal sums of different subsets all count.' }
          ],
          code: plan.slice(0, 8),
          added: [1, 2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Which sum does the empty subset give?',
          answer: '$0$, from the path that never adds.',
          choices: [
            { text: '$0$', why: 'It belongs to the answer.', right: true },
            { text: 'None, it does not count', why: 'The empty subset is included.' },
            { text: 'The smallest number', why: 'That is a subset with one number.' }
          ],
          code: plan,
          added: [8]
        }
      ],
      generateSteps({ nums }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        const out = [];
        const open = [];
        const taken = [];
        let asks = 0;
        const push = (sum, o) => steps.push({ items, sorted: [...taken], trays: [{ label: 'out', items: out.map((val, id) => ({ id, val })), active: [] }], callStack: [...open], vars: { sum }, ...o });
        push(0, { say: 'Begin with the sum 0.', pseudoLine: [6, 7], cppLine: [14, 15] });
        const walk = (i, sum) => {
          open.push(`walk(i ${i}, sum ${sum})`);
          if (i === nums.length) {
            out.push(sum);
            push(sum, { say: `Every number is decided. Write down ${sum}${taken.length ? '' : ', the sum of the empty subset'}.`, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
            open.pop();
            return;
          }
          const at = { active: [i], pointers: { i } };
          taken.push(i);
          push(sum, { say: `With ${nums[i]}: the sum becomes ${sum + nums[i]}.`, ...at, pseudoLine: 4, cppLine: 9 });
          walk(i + 1, sum + nums[i]);
          taken.pop();
          const o = { say: `Now without ${nums[i]}: the sum stays ${sum}.`, ...at, pseudoLine: 5, cppLine: 10 };
          if (asks < 3) {
            asks++;
            push(sum, { say: `Back at ${nums[i]}. The branch with it is done.`, ...at, pseudoLine: 5, cppLine: 10,
              ask: ask(`This call holds the sum ${sum}. Which sum does the branch without ${nums[i]} carry on?`,
                [`${sum}`, 'Nothing is added in this branch.', true],
                [`${sum + nums[i]}`, `That is the branch with ${nums[i]}.`],
                [`${sum - nums[i]}`, 'The number was added only for the other branch.']) });
          }
          push(sum, o);
          walk(i + 1, sum);
          open.pop();
        };
        walk(0, 0);
        const result = [...out].sort((a, b) => a - b);
        push(0, { say: `All ${out.length} sums, sorted: ${result.join(', ')}.`, pseudoLine: 8, cppLine: [16, 17], result });
        return steps;
      }
    }
  ],
  slips: [
    'Writing down a sum at every call. Then many subsets are counted several times.',
    'Leaving out the empty subset.',
    'Changing the sum in place and not taking the number off for the second branch.'
  ],
  quiz: [
    {
      q: 'What are the sums for `[2, 3]`?',
      choices: [
        { text: '$0, 2, 3, 5$', why: 'Empty, $2$, $3$ and both.', right: true },
        { text: '$2, 3, 5$', why: 'The empty subset is missing.' },
        { text: '$0, 1, 2, 3, 4, 5$', why: '$1$ and $4$ cannot be made.' }
      ]
    },
    {
      q: 'The list grows by one number. What happens to the number of sums?',
      choices: [
        { text: 'It doubles', why: 'Each old subset comes once with and once without the new number.', right: true },
        { text: 'It grows by one', why: 'The new number can join each old subset.' },
        { text: 'It grows by $n$', why: 'There are far more than $n$ subsets.' }
      ]
    },
    {
      q: 'How deep do the calls go for $n$ numbers?',
      choices: [
        { text: '$n + 1$', why: 'One call for each number and one at the end of the list.', right: true },
        { text: '$2^n$', why: 'That is the number of ends, not the depth.' },
        { text: '$2n$', why: 'Only one of the two branches is open at a time.' }
      ]
    }
  ],
  cost: {
    time: '$O(2^n \\cdot n)$',
    timeExplain: 'There are $2^n$ sums. Sorting them takes $2^n \\cdot n$ steps.',
    space: '$O(n)$',
    spaceExplain: 'The waiting calls, besides the list of sums.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/subsets-i',
    blog: null
  }
};
