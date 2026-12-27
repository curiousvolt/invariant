// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Every call stands for one number: the left arrow takes it, the right arrow leaves it out.
const calls = (nums, i, left, id = 'c') => ({ i, left, id, kids: i === nums.length ? [] : [calls(nums, i + 1, left - nums[i], `${id}L`), calls(nums, i + 1, left, `${id}R`)] });
const flat = (t) => [t, ...t.kids.flatMap(flat)];

export default {
  slug: 'learn-all-patterns-of-subsequences',
  topic: 'recursion',
  title: 'Learn All Patterns of Subsequences (Theory)',
  summary: 'Take some numbers of a list and leave out the others, without changing the order. That is a subsequence. Count the subsequences whose sum is $k$, and learn the pattern behind all tasks of this kind.',
  defaultInput: { nums: [2, 1, 3], k: 3 },
  extraInputs: [{ nums: [4], k: 4 }, { nums: [1, 1, 1], k: 2 }, { nums: [5, 2], k: 4 }, { nums: [1, 2, 3], k: 0 }],
  makeInput() {
    const nums = Array.from({ length: 3 }, () => 1 + Math.floor(Math.random() * 4));
    return { nums, k: nums[Math.floor(Math.random() * 3)] + (Math.random() < 0.5 ? nums[0] : 0) };
  },
  expected({ nums, k }) {
    // go through all selections as numbers in binary
    let count = 0;
    for (let pick = 0; pick < 2 ** nums.length; pick++) if (nums.reduce((s, x, i) => s + ((pick >> i) & 1 ? x : 0), 0) === k) count++;
    return count;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& v, int k) {',
    '    int count = 0;',
    '    for (int pick = 0; pick < (1 << v.size()); ++pick) {',
    '      int sum = 0;',
    '      for (size_t i = 0; i < v.size(); ++i) if (pick >> i & 1) sum += v[i];',
    '      count += sum == k;',
    '    }',
    '    return count;',
    '  };',
    '  if (countSubsequences({4, 9, 2, 5, 1}, 10) != 2 || countSubsequences({1, 1, 1}, 2) != 3) return 1;',
    '  if (countSubsequences({5}, 5) != 1 || countSubsequences({5}, 4) != 0 || countSubsequences({}, 0) != 1 || countSubsequences({0, 0}, 0) != 4) return 1;',
    '  for (int t = 0; t < 300; ++t) {',
    '    vector<int> v(rand() % 10);',
    '    for (int& x : v) x = rand() % 9 - 2;',
    '    int k = rand() % 20 - 3;',
    '    if (countSubsequences(v, k) != ref(v, k)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'One question per number: take it or leave it? With this question alone you can solve a whole family of tasks.',
    uses: [
      { title: 'The way to dynamic programming', detail: 'Subset sum, knapsack, coin change and target sum all begin with exactly this recursion.' },
      { title: 'Trying all choices', detail: 'Which of 20 projects fit the budget exactly? A computer tries all million selections in no time.' }
    ]
  },
  story: {
    title: 'Packing with a yes or a no',
    text: 'Things lie in a row in front of your bag. You go along the row once. At each thing you say "take" or "leave", and then go on to the next. At the end of the row you look at what you have. If you go through all possible answers, you have seen every selection exactly once. With $3$ things there are $2 \\cdot 2 \\cdot 2 = 8$ of them.'
  },
  guessFirst: {
    question: 'How many subsequences does a list of $10$ numbers have, if you count the empty one too?',
    choices: ['$20$', '$1024$', '$100$'],
    correctIndex: 1,
    explanation: 'Each number doubles the count, because it can be taken or left: $2^{10} = 1024$.'
  },
  onlyOneNote: 'The skeleton stays the same for the other tasks, and only the end of the row changes. Collect all: note the selection. Find just one: return true or false, and stop as soon as a call says true. Count: add the two results, as here.',
  approaches: [
    {
      id: 'take-or-leave',
      name: 'Take it or leave it',
      wasteful: null,
      idea: 'A call looks after one place `i` and knows how much is still missing, `left`. It asks twice: once with the number taken, once with it left out. At the end of the list exactly the selections with nothing missing count.',
      hasCallStack: true,
      pseudo: [
        'procedure countFrom(i, left, nums):',
        '  if i == length of nums:',
        '    if left == 0:',
        '      return 1',
        '    return 0',
        '  taken = countFrom(i + 1, left - nums[i], nums)',
        '  skipped = countFrom(i + 1, left, nums)',
        '  return taken + skipped',
        'procedure countSubsequences(nums, k):',
        '  return countFrom(0, k, nums)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countFrom(int i, int left, const vector<int>& nums) {',
        '    if (i == static_cast<int>(nums.size())) {',
        '        if (left == 0) {',
        '            return 1;',
        '        }',
        '        return 0;',
        '    }',
        '    int taken = countFrom(i + 1, left - nums[i], nums);',
        '    int skipped = countFrom(i + 1, left, nums);',
        '    return taken + skipped;',
        '}',
        '',
        'int countSubsequences(vector<int> nums, int k) {',
        '    return countFrom(0, k, nums);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you decide at each number?',
          answer: 'Only one thing: is it taken or left out?',
          choices: [
            { text: 'Whether it is taken or left out', why: 'All answers together describe exactly one selection.', right: true },
            { text: 'At which place it is put', why: 'The order never changes in a subsequence.' },
            { text: 'How often it is taken', why: 'Each number exists once.' }
          ],
          code: ['for each number: try it with the number, and try it without'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'The first number has been decided. What is left to do?',
          answer: 'The same task for the rest of the list, with a new amount that is missing.',
          choices: [
            { text: 'The same task for the rest of the list', why: 'So the procedure can call itself, with the next place.', right: true },
            { text: 'The same task for the whole list', why: 'It would never end. The first number is settled.' },
            { text: 'Going back to the first number', why: 'It has been decided.' }
          ],
          code: ['countFrom(i, left, nums):', '  ask countFrom for the next place, with the number taken', '  ask countFrom for the next place, with the number left out'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'With the number there are $2$ selections, without it there are $3$. How many are there?',
          answer: '$5$. No selection is in both groups.',
          choices: [
            { text: '$5$', why: 'A selection has the number or it does not, so just add.', right: true },
            { text: '$6$', why: 'You multiply only if both have to happen.' },
            { text: '$3$', why: 'You want all of them, not the larger group.' }
          ],
          code: ['countFrom(i, left, nums):', '  taken = countFrom(i + 1, left - nums[i], nums)', '  skipped = countFrom(i + 1, left, nums)', '  return taken + skipped'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: '$7$ is missing, and you take a $2$. What does the next call get?',
          answer: '$5$. Only the missing amount matters, not what was taken.',
          choices: [
            { text: '$5$', why: '`left - nums[i]`.', right: true },
            { text: '$7$', why: 'That is for leaving the number out.' },
            { text: '$9$', why: 'Taking a number makes the missing amount smaller.' }
          ],
          code: ['procedure countFrom(i, left, nums):', '  taken = countFrom(i + 1, left - nums[i], nums)', '  skipped = countFrom(i + 1, left, nums)', '  return taken + skipped', 'procedure countSubsequences(nums, k):', '  return countFrom(0, k, nums)'],
          added: [0, 4, 5]
        },
        {
          label: '5. The decision (base case)',
          question: 'All numbers have been decided, and nothing is missing. What does the call return?',
          answer: '$1$: this one selection has the right sum.',
          choices: [
            { text: '$1$', why: 'If something is missing, it returns $0$.', right: true },
            { text: '$0$', why: 'Then every count would be $0$.' },
            { text: 'The sum of the selection', why: 'You count selections.' }
          ],
          code: ['procedure countFrom(i, left, nums):', '  if i == length of nums:', '    if left == 0:', '      return 1', '    return 0', '  taken = countFrom(i + 1, left - nums[i], nums)', '  skipped = countFrom(i + 1, left, nums)', '  return taken + skipped', 'procedure countSubsequences(nums, k):', '  return countFrom(0, k, nums)'],
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Nothing is missing any more, but numbers are left. May you return $1$ at once?',
          answer: 'Only if all numbers are positive. A $0$, or a $2$ and a $-2$, could follow and give more selections.',
          choices: [
            { text: 'Only if all numbers are positive', why: 'Going on to the end is always right.', right: true },
            { text: 'Always', why: 'With $[3, 0]$ and $k = 3$ there are two selections.' },
            { text: 'Never, not even with positive numbers', why: 'With positive numbers every further one would make the sum too large.' }
          ],
          code: ['procedure countFrom(i, left, nums):', '  if i == length of nums:', '    if left == 0:', '      return 1', '    return 0', '  taken = countFrom(i + 1, left - nums[i], nums)', '  skipped = countFrom(i + 1, left, nums)', '  return taken + skipped', 'procedure countSubsequences(nums, k):', '  return countFrom(0, k, nums)'],
          added: [1]
        }
      ],
      generateSteps({ nums, k }) {
        const root = calls(nums, 0, k);
        const all = flat(root);
        const tags = {};
        const steps = [];
        const open = [];
        let asks = 0;
        const push = (o, t) => steps.push({
          items: [],
          graph: {
            layout: 'tree', directed: false,
            nodes: all.map((x) => ({ id: x.id, val: x.left, ...(tags[x.id] === undefined ? {} : { tag: String(tags[x.id]) }) })),
            edges: all.filter((x) => x.id !== 'c').map((x) => ({ from: x.id.slice(0, -1), to: x.id, side: x.id.at(-1) })),
            active: [t.id], done: Object.keys(tags).filter((id) => id !== t.id)
          },
          callStack: open.map((x) => `countFrom(${x.i}, ${x.left})`),
          vars: { i: t.i, left: t.left },
          ...o
        });
        push({ say: `Each node shows how much is still missing. At the start that is ${k}. Go left to take a number, right to leave it.`, pseudoLine: [8, 9], cppLine: [15, 16] }, root);
        const visit = (t) => {
          open.push(t);
          let value;
          if (t.i === nums.length) {
            value = t.left === 0 ? 1 : 0;
            tags[t.id] = value;
            const took = nums.filter((_, j) => t.id[j + 1] === 'L');
            push({ say: `All decided: ${took.length ? took.join(' + ') : 'nothing'} taken. ${value ? 'Nothing is missing, so it counts: 1.' : `The rest is ${t.left} and not 0, so: 0.`}`, pseudoLine: value ? [1, 2, 3] : [1, 2, 4], cppLine: value ? [4, 5, 6] : [4, 5, 8] }, t);
          } else {
            push({ say: `Place ${t.i} holds ${nums[t.i]}. Missing: ${t.left}. Try taking it first.`, pseudoLine: 5, cppLine: 10 }, t);
            const a = visit(t.kids[0]);
            if (asks < 1 && t.i === 1) {
              asks++;
              push({
                say: `Taking the ${nums[t.i]} has been tried. Now leave it out.`,
                ask: { q: `${t.left} is missing at place ${t.i}, and the ${nums[t.i]} is left out. How much is missing for the next call?`, choices: [
                  { text: `${t.left}`, why: 'Nothing was taken, so nothing changes.', right: true },
                  ...others(t.left, [[t.left - nums[t.i], 'That was the call with the number taken.'], [t.left + nums[t.i], 'Leaving a number out does not make more missing.']])
                ] },
                pseudoLine: 5, cppLine: 10
              }, t);
            }
            const b = visit(t.kids[1]);
            value = a + b;
            if (t === root || (asks < 2 && t.i === 1)) {
              asks++;
              push({
                say: `Both ways at place ${t.i} are done.`,
                ask: { q: `With the ${nums[t.i]} there ${a === 1 ? 'is' : 'are'} ${a}, without it ${b}. What does this call return?`, choices: [
                  { text: `${value}`, why: `${a} + ${b}.`, right: true },
                  ...others(value, [[a * b, 'The two groups are added, not multiplied.'], [value + 1, 'The call itself is not a selection.'], [value + 2, 'Only the two results count.']])
                ] },
                pseudoLine: [5, 6], cppLine: [10, 11]
              }, t);
            }
            tags[t.id] = value;
            if (t !== root) push({ say: `${a} with the ${nums[t.i]}, ${b} without: ${value}.`, pseudoLine: 7, cppLine: 12 }, t);
          }
          open.pop();
          return value;
        };
        const answer = visit(root);
        push({ say: `${answer === 1 ? 'One subsequence has' : `${answer} subsequences have`} the sum ${k}. All ${2 ** nums.length} selections were tried.`, pseudoLine: [7, 9], cppLine: [12, 16], result: answer }, root);
        return steps;
      }
    }
  ],
  slips: [
    'Forgetting one of the two calls. Then most selections are never seen.',
    'Returning $1$ at the end of the list without checking the sum.',
    'When you collect the numbers in a list: not taking the last one out again before the second call.'
  ],
  quiz: [
    {
      q: 'You only want to know whether any subsequence has the sum $k$. What do you change?',
      choices: [
        { text: 'Return true or false, and skip the second call if the first says true', why: 'One hit is enough.', right: true },
        { text: 'Nothing can be saved, all selections must be tried', why: 'You can stop at the first hit.' },
        { text: 'Only call with the number taken', why: 'The hit may leave out some numbers.' }
      ]
    },
    {
      q: 'How many times is the end of the list reached with $5$ numbers?',
      choices: [
        { text: '$32$', why: 'Once for each selection: $2^5$.', right: true },
        { text: '$5$', why: 'Each number doubles the number of ways.' },
        { text: '$25$', why: 'It grows as $2^n$, not as $n^2$.' }
      ]
    },
    {
      q: 'The list has $40$ small positive numbers. What helps?',
      choices: [
        { text: 'Remember the result for each pair of place and missing amount', why: 'Many calls ask the same. That is dynamic programming.', right: true },
        { text: 'Sort the list', why: 'There are still about a trillion selections.' },
        { text: 'A faster computer', why: 'Each extra number doubles the time again.' }
      ]
    }
  ],
  cost: {
    time: '$O(2^n)$',
    timeExplain: 'Each of the $n$ numbers doubles the number of calls.',
    space: '$O(n)$',
    spaceExplain: 'At most $n + 1$ calls wait at the same time.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/learn-all-patterns-of-subsequences',
    blog: null
  }
};
