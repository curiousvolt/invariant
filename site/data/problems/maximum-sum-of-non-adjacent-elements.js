// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// the largest sum from the numbers up to place i
const bestUpTo = (nums, i) => {
  let [before, now] = [0, 0];
  for (const x of nums.slice(0, i + 1)) [before, now] = [now, Math.max(now, before + x)];
  return now;
};

export default {
  slug: 'maximum-sum-of-non-adjacent-elements',
  topic: 'dp',
  title: 'Maximum sum of non adjacent elements',
  summary: 'Pick numbers from a list so that no two of them are neighbours. What is the largest sum you can get? You may also pick nothing, which gives $0$.',
  defaultInput: { nums: [2, 7, 9, 3, 1, 8] },
  extraInputs: [{ nums: [5] }, { nums: [2, 3] }, { nums: [5, 1, 1, 5] }, { nums: [4, 4, 4, 4] }],
  makeInput() {
    return { nums: Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 12)) };
  },
  expected({ nums }) {
    // every selection as a pattern of bits; two neighbouring bits are not allowed
    let best = 0;
    for (let pick = 0; pick < 2 ** nums.length; pick++) {
      if (pick & (pick >> 1)) continue;
      best = Math.max(best, nums.reduce((sum, x, i) => sum + ((pick >> i) & 1 ? x : 0), 0));
    }
    return best;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    int best = 0, n = a.size();',
    '    for (int pick = 0; pick < (1 << n); ++pick) {',
    '      if (pick & (pick >> 1)) continue;',
    '      int sum = 0;',
    '      for (int i = 0; i < n; ++i) if (pick >> i & 1) sum += a[i];',
    '      if (sum > best) best = sum;',
    '    }',
    '    return best;',
    '  };',
    '  if (largestSum({1, 2, 4}) != 5 || largestSum({2, 1, 4, 9}) != 11) return 1;',
    '  vector<vector<int>> fixed = {{}, {5}, {2, 3}, {5, 1, 1, 5}, {0, 0, 0}, {-3, -1, -2}, {10, -5, 1}};',
    '  for (auto& a : fixed) if (largestSum(a) != ref(a)) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> a(rand() % 11);',
    '    for (int& x : a) x = rand() % 30 - 5;',
    '    if (largestSum(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Take it or leave it: the same question at each number. Half of all DP tasks are built like this.',
    uses: [
      { title: 'Adverts with pauses', detail: 'After each advert a pause is needed. Which slots do you sell so that the income is largest?' },
      { title: 'Training days', detail: 'After a hard day comes a day of rest. Which days do you choose so that the gain is largest?' }
    ]
  },
  story: {
    title: 'Take it or leave it',
    text: 'Stand at the last number and decide. If you take it, the one before it is forbidden, and you add the best result of everything before that. If you leave it, you have the best result of everything up to the one before. Whichever is larger wins. So every place needs two older results, exactly as in "Frog Jump".'
  },
  guessFirst: {
    question: 'The list is $[5, 1, 1, 5]$. Someone takes every second number, beginning with the first or with the second, and keeps the better sum. What goes wrong?',
    choices: ['Nothing, $6$ is the best sum', 'It gives $6$, but $10$ is possible', 'It gives $10$, but that is not allowed'],
    correctIndex: 1,
    explanation: 'Both patterns give $5 + 1 = 6$. Taking the two fives is allowed as well: the gap may be larger than one.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'take-or-leave',
      name: 'Try both choices at every number',
      wasteful: null,
      idea: 'Let `best(i)` be the largest sum from the numbers up to place $i$. Either take number $i$ and go on at $i - 2$, or leave it and go on at $i - 1$.',
      hasCallStack: true,
      pseudo: [
        'procedure best(nums, i):',
        '  if i < 0:',
        '    return 0',
        '  take = nums[i] + best(nums, i - 2)',
        '  leave = best(nums, i - 1)',
        '  return max(take, leave)',
        'procedure largestSum(nums):',
        '  return best(nums, length of nums - 1)'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int best(const vector<int>& nums, int i) {',
        '    if (i < 0) {',
        '        return 0;',
        '    }',
        '    int take = nums[i] + best(nums, i - 2);',
        '    int leave = best(nums, i - 1);',
        '    return max(take, leave);',
        '}',
        '',
        'int largestSum(vector<int> nums) {',
        '    return best(nums, static_cast<int>(nums.size()) - 1);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You look at one number. Which two possibilities are there?',
          answer: 'It is picked, or it is not.',
          choices: [
            { text: 'Pick it or leave it', why: 'Try both and keep the better result.', right: true },
            { text: 'Pick it if it is larger than its neighbours', why: 'In $[3, 4, 3]$ the two smaller ones together are better.' },
            { text: 'Pick it if it stands at an even place', why: 'The gaps can be of different sizes.' }
          ],
          code: ['at each number: pick it or leave it, whichever is better'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'You pick number $i$. Which numbers may still be used to its left?',
          answer: 'Those up to place $i - 2$. The direct neighbour is forbidden.',
          choices: [
            { text: 'Those up to place $i - 2$', why: 'The neighbour at $i - 1$ must stay out.', right: true },
            { text: 'Those up to place $i - 1$', why: 'Then the neighbour could be picked too.' },
            { text: 'Those up to place $i - 3$', why: 'The number at $i - 2$ is not a neighbour.' }
          ],
          code: ['best(i), the largest sum up to place i:', '  if number i is picked: go on at i - 2', '  if it is left: go on at i - 1'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Number $i$ is $4$. The best sum up to $i - 2$ is $6$, and up to $i - 1$ it is $9$. What is `best(i)`?',
          answer: '$10$: taking gives $4 + 6 = 10$, leaving gives $9$.',
          choices: [
            { text: '$10$', why: 'The larger one of $10$ and $9$.', right: true },
            { text: '$13$', why: '$4 + 9$ may use the neighbour at $i - 1$.' },
            { text: '$9$', why: 'Taking the $4$ is better by one.' }
          ],
          code: ['best(i), the largest sum up to place i:', '  take = nums[i] + best(i - 2)', '  leave = best(i - 1)', '  the larger one is the answer'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'You leave number $i$. Does that mean that number $i - 1$ must be picked?',
          answer: 'It need not be. `best(i - 1)` decides that by itself.',
          choices: [
            { text: 'It need not be picked', why: 'Two numbers in a row may be left out, as in $[5, 1, 1, 5]$.', right: true },
            { text: 'It must be picked', why: 'Then larger gaps would be impossible.' },
            { text: 'It must not be picked', why: 'It is forbidden only next to a picked number.' }
          ],
          code: ['procedure best(nums, i):', '  take = nums[i] + best(nums, i - 2)', '  leave = best(nums, i - 1)', '  return max(take, leave)', 'procedure largestSum(nums):', '  return best(nums, length of nums - 1)'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (base case)',
          question: 'From $i = 1$ the call for `take` goes to $-1$. What must it return?',
          answer: '$0$. There are no numbers left to pick from.',
          choices: [
            { text: '$0$', why: 'The sum of nothing is $0$.', right: true },
            { text: 'The first number', why: 'It is a neighbour of the picked one.' },
            { text: '$-1$', why: 'This would make the sum too small by one.' }
          ],
          code: ['procedure best(nums, i):', '  if i < 0:', '    return 0', '  take = nums[i] + best(nums, i - 2)', '  leave = best(nums, i - 1)', '  return max(take, leave)', 'procedure largestSum(nums):', '  return best(nums, length of nums - 1)'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'All numbers are negative. What comes out?',
          answer: '$0$. Leaving everything is allowed, and it is the best.',
          choices: [
            { text: '$0$', why: 'Each number is left, down to the empty list.', right: true },
            { text: 'The number closest to $0$', why: 'You do not have to pick any number.' },
            { text: 'The sum of every second number', why: 'That would be negative.' }
          ],
          code: ['procedure best(nums, i):', '  if i < 0:', '    return 0', '  take = nums[i] + best(nums, i - 2)', '  leave = best(nums, i - 1)', '  return max(take, leave)', 'procedure largestSum(nums):', '  return best(nums, length of nums - 1)'],
          added: [0]
        }
      ],
      generateSteps({ nums }) {
        const n = nums.length;
        const nodes = [];
        const tags = {};
        const steps = [];
        const open = [];
        let asks = 0;
        // the whole tree of calls is large, so only the last few numbers are drawn and the rest is given
        const cut = Math.max(-1, n - 5);
        const known = nums.map((_, i) => bestUpTo(nums, i));
        const small = (i) => i <= cut;
        const draw = (i, id) => {
          nodes.push({ i, id });
          if (i < 0 || small(i)) return;
          draw(i - 2, `${id}L`);
          draw(i - 1, `${id}R`);
        };
        draw(n - 1, 'c');
        const push = (o, id) => steps.push({
          items: nums.map((val, k) => ({ id: k, val })),
          graph: { layout: 'tree', directed: false, nodes: nodes.map((x) => ({ id: x.id, val: x.i, ...(tags[x.id] === undefined ? {} : { tag: String(tags[x.id]) }) })), edges: nodes.filter((x) => x.id !== 'c').map((x) => ({ from: x.id.slice(0, -1), to: x.id, side: x.id.at(-1) })), active: [id], done: Object.keys(tags).filter((x) => x !== id) },
          callStack: open.map((k) => `best(${k})`),
          ...o
        });
        const visit = (i, id) => {
          open.push(i);
          let value;
          if (i < 0) {
            value = 0;
            tags[id] = 0;
            if (id !== 'c') push({ say: 'No numbers are left here. The sum is 0.', vars: { i }, pseudoLine: [1, 2], cppLine: [5, 6] }, id);
          } else if (small(i)) {
            value = known[i];
            tags[id] = value;
            if (id !== 'c') push({ say: `The numbers up to place ${i} give ${value} at best. Those calls are not drawn here.`, vars: { i }, pseudoLine: 5, cppLine: 10, active: [i] }, id);
          } else {
            push({ say: `Place ${i} holds ${nums[i]}. Take it and go on at ${i - 2}, or leave it and go on at ${i - 1}.`, vars: { i }, pseudoLine: [3, 4], cppLine: [8, 9], active: [i] }, id);
            const a = visit(i - 2, `${id}L`);
            const b = visit(i - 1, `${id}R`);
            const take = nums[i] + a;
            value = Math.max(take, b);
            if (asks < 3 && i >= 1 && id !== 'c') {
              asks++;
              push({
                say: `Both answers are there: ${a} up to place ${i - 2}, and ${b} up to place ${i - 1}.`,
                ask: { q: `Place ${i} holds ${nums[i]}. The best sum up to place ${i - 2} is ${a}, up to place ${i - 1} it is ${b}. What is the best sum up to place ${i}?`, choices: [
                  { text: `${value}`, why: `Taking gives ${nums[i]} + ${a} = ${take}, leaving gives ${b}.`, right: true },
                  ...others(value, [[nums[i] + b, `This may use place ${i - 1}, a neighbour of place ${i}.`], [Math.min(take, b), 'That is the worse one of the two choices.'], [value + 1, 'Compare taking with leaving, nothing else.'], [value + 2, 'Compare taking with leaving, nothing else.']])
                ] },
                vars: { i }, pseudoLine: [3, 4], cppLine: [8, 9], active: [i]
              }, id);
            }
            tags[id] = value;
            if (id !== 'c') push({ say: `Take: ${take}. Leave: ${b}. The better one is ${value}.`, vars: { i, take, leave: b }, pseudoLine: [3, 4, 5], cppLine: [8, 9, 10], active: [i] }, id);
          }
          open.pop();
          return value;
        };
        const answer = visit(n - 1, 'c');
        push({ say: `The largest sum is ${answer}.`, vars: { n }, pseudoLine: 7, cppLine: 14, result: answer }, 'c');
        return steps;
      }
    },
    {
      id: 'two-numbers',
      name: 'Walk once with two sums',
      wasteful: 'Every call splits into two, and the same places are worked out many times. But each place needs only the results of the two places before it.',
      idea: 'Go from left to right. Keep `now`, the best sum up to the place before, and `before`, the best sum up to the one before that. The new best is `now` or `before + nums[i]`.',
      hasCallStack: false,
      pseudo: [
        'procedure largestSum(nums):',
        '  before = 0',
        '  now = 0',
        '  for each x in nums:',
        '    next = max(now, before + x)',
        '    before = now',
        '    now = next',
        '  return now'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'int largestSum(vector<int> nums) {',
        '    int before = 0;',
        '    int now = 0;',
        '    for (int x : nums) {',
        '        int next = max(now, before + x);',
        '        before = now;',
        '        now = next;',
        '    }',
        '    return now;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk along the list and always know the best sum so far. What else do you need for the next number?',
          answer: 'The best sum without the last number, in case you want to take the next one.',
          choices: [
            { text: 'The best sum one place earlier', why: 'Only that one is sure not to use the neighbour.', right: true },
            { text: 'The last number itself', why: 'It does not tell you what the best sum without it is.' },
            { text: 'The list of all numbers picked', why: 'The sums are enough for the result.' }
          ],
          code: ['walk once, with the last two best sums in hand'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What happens at every number?',
          answer: 'Take or leave, whichever is larger, and then move on by one place.',
          choices: [
            { text: 'Choose between take and leave, then move on', why: 'It is the rule from before, but each place gets just one turn.', right: true },
            { text: 'Take it if it is positive', why: 'Taking it can cost you a better neighbour.' },
            { text: 'Compare it with the largest number so far', why: 'Sums are compared, not single numbers.' }
          ],
          code: ['for each x in nums:', '  the new best: take x or leave it', '  move on by one place'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`before` is $7$, `now` is $11$ and $x$ is $3$. What is the new best sum?',
          answer: '$11$: taking gives $7 + 3 = 10$, so leave it.',
          choices: [
            { text: '$11$', why: '$\\max(11, 7 + 3)$.', right: true },
            { text: '$14$', why: '$11$ may contain the neighbour, so $3$ must not be added to it.' },
            { text: '$10$', why: 'Leaving is better by one.' }
          ],
          code: ['for each x in nums:', '  next = max(now, before + x)', '  before = now', '  now = next'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do `before` and `now` stand for before the first number?',
          answer: 'For empty lists. So both are $0$.',
          choices: [
            { text: 'Both for an empty list, so $0$', why: 'Nothing has been picked yet.', right: true },
            { text: 'For the first two numbers', why: 'Then short lists would need tests of their own.' },
            { text: 'For $-1$, as a sign that nothing is known', why: 'These values are added to, so they must be real sums.' }
          ],
          code: ['before = 0', 'now = 0', 'for each x in nums:', '  next = max(now, before + x)', '  before = now', '  now = next', 'return now'],
          added: [0, 1, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Where in the code is it made sure that no two neighbours are picked?',
          answer: 'In `before + x`: `before` knows nothing of the direct neighbour.',
          choices: [
            { text: 'In `before + x`', why: '`before` ends one place before the neighbour.', right: true },
            { text: 'In `max`', why: 'It only picks the larger sum.' },
            { text: 'In `before = now`', why: 'That line moves on to the next place.' }
          ],
          code: ['before = 0', 'now = 0', 'for each x in nums:', '  next = max(now, before + x)', '  before = now', '  now = next', 'return now'],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has a single number, $5$. Which values do you see?',
          answer: '`next` is $\\max(0, 0 + 5) = 5$, and $5$ is returned.',
          choices: [
            { text: 'It returns $5$ without a test of its own', why: 'The two zeros take the place of the missing neighbours.', right: true },
            { text: 'It returns $0$, since there is no neighbour', why: 'A number can be picked without any neighbour.' },
            { text: 'It reads outside the list', why: 'The loop looks only at the numbers that exist.' }
          ],
          code: ['procedure largestSum(nums):', '  before = 0', '  now = 0', '  for each x in nums:', '    next = max(now, before + x)', '    before = now', '    now = next', '  return now'],
          added: [0]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        let before = 0;
        let now = 0;
        let asks = 0;
        const push = (o) => steps.push({ items: nums.map((val, id) => ({ id, val })), ...o });
        push({ say: 'Nothing has been picked yet. Both sums are 0.', vars: { before, now }, pseudoLine: [1, 2], cppLine: [5, 6] });
        nums.forEach((x, i) => {
          const next = Math.max(now, before + x);
          if (i >= 1 && asks < 3) {
            asks++;
            push({
              say: `The next number is ${x}.`,
              ask: { q: `before is ${before}, now is ${now}, and the next number is ${x}. What is the best sum with this number in the list?`, choices: [
                { text: `${next}`, why: `Leaving gives ${now}, taking gives ${before} + ${x} = ${before + x}.`, right: true },
                ...others(next, [[now + x, `now may already contain the neighbour ${nums[i - 1]}.`], [Math.min(now, before + x), 'That is the worse one of the two choices.'], [next + 1, 'Compare now with before plus the number.'], [next + 2, 'Compare now with before plus the number.']])
              ] },
              vars: { x, before, now }, pseudoLine: 3, cppLine: 7, active: [i]
            });
          }
          const took = before + x > now;
          const old = before;
          before = now;
          now = next;
          push({ say: took ? `Taking ${x} gives ${old} + ${x} = ${next}, more than ${before}.` : `Taking ${x} gives ${old + x}, not more than ${before}. Leave it.`, vars: { x, before, now }, pseudoLine: [4, 5, 6], cppLine: [8, 9, 10], active: [i] });
        });
        push({ say: `The largest sum is ${now}.`, vars: { before, now }, pseudoLine: 7, cppLine: 12, result: now });
        return steps;
      }
    }
  ],
  slips: [
    'Only comparing "all even places" with "all odd places".',
    'Adding the number to `now`, which may contain its neighbour.',
    'Moving `now` before its old value has been saved in `before`.'
  ],
  quiz: [
    {
      q: 'What is the largest sum for $[3, 2, 7, 10]$?',
      choices: [
        { text: '$13$', why: '3 and 10.', right: true },
        { text: '$12$', why: '2 and 10 are allowed, but 3 is better than 2.' },
        { text: '$17$', why: '7 and 10 are neighbours.' }
      ]
    },
    {
      q: 'The list is a ring, so the first and the last number are neighbours too. How can you use this code?',
      choices: [
        { text: 'Run it without the first, then without the last number, and take the larger result', why: 'At most one of the two can be picked, so one of the runs covers the best choice.', right: true },
        { text: 'Run it once and subtract the smaller of the two ends', why: 'The best choice for the ring can look quite different.' },
        { text: 'It cannot be used', why: 'Two runs on shorter lists are enough.' }
      ]
    },
    {
      q: 'Now at least two numbers must lie between two picked ones. What do you change?',
      choices: [
        { text: 'Keep three sums and add $x$ to the oldest', why: 'The best sum three places back is the last one that is safe.', right: true },
        { text: 'Pick every third number', why: 'The gaps may be larger than two.' },
        { text: 'Add $x$ to `before` as before', why: '`before` may contain a number just two places back.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'One comparison for each of the $n$ numbers. Trying both choices everywhere takes about $1.6^n$ calls.',
    space: '$O(1)$',
    spaceExplain: 'Only two sums are kept.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/maximum-sum-of-non-adjacent-elements',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/maximum-sum-of-non-adjacent-elements'
  }
};
