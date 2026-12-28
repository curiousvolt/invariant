// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// two wrong choices from a list of [value, why], none equal to the right one
const others = (right, pool) => pool.filter(([v], i) => `${v}` !== `${right}` && pool.findIndex(([w]) => `${w}` === `${v}`) === i).slice(0, 2).map(([v, why]) => ({ text: `${v}`, why }));
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'target-sum',
  topic: 'dp',
  title: 'Target sum',
  summary: 'Put a plus or a minus in front of every number of a list. In how many ways does the whole expression give `target`? No number is negative. Return the number of ways modulo $10^9 + 7$, which means the rest after dividing by that number.',
  defaultInput: { nums: [1, 2, 3, 2], target: 4 },
  extraInputs: [{ nums: [1], target: 1 }, { nums: [1, 1, 1], target: 1 }, { nums: [2, 3], target: 2 }, { nums: [0, 1], target: -1 }],
  makeInput() {
    const nums = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 3));
    const total = nums.reduce((a, b) => a + b, 0);
    // the picks must make at most 8, so that the table stays narrow
    const goal = Math.min(8, total - 2 - Math.floor(Math.random() * 3));
    return { nums, target: 2 * goal - total + (Math.random() < 0.12 ? 1 : 0) };
  },
  expected({ nums, target }) {
    // all signs, one number after the other
    let sums = [0];
    for (const x of nums) sums = sums.flatMap((s) => [s + x, s - x]);
    return sums.filter((s) => s === target).length % 1000000007;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int target) {',
    '    int ways = 0;',
    '    for (int pick = 0; pick < (1 << a.size()); ++pick) {',
    '      int sum = 0;',
    '      for (size_t i = 0; i < a.size(); ++i) sum += pick >> i & 1 ? a[i] : -a[i];',
    '      if (sum == target) ++ways;',
    '    }',
    '    return ways;',
    '  };',
    '  if (countSigns({1, 2, 7, 1, 5}, 4) != 2 || countSigns({1}, 1) != 1 || countSigns({1, 1, 1, 1, 1}, 3) != 5) return 1;',
    '  if (countSigns({0, 0, 1}, 1) != 4 || countSigns({1}, 5) != 0 || countSigns({1}, -5) != 0 || countSigns({2, 1}, -1) != 1) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 9);',
    '    for (int& x : a) x = rand() % 7;',
    '    int target = rand() % 41 - 20;',
    '    if (countSigns(a, target) != ref(a, target)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Before you invent a new table, look for a way to turn the task into one that you know.',
    uses: [
      { title: 'Balancing scales', detail: 'Every weight goes on the left or the right pan. In how many ways do you get a given difference?' },
      { title: 'Profit and loss', detail: 'Each bet wins or loses its amount. In how many ways can the evening end with exactly $20$ more than before?' }
    ]
  },
  story: {
    title: 'Minus signs can be turned into a sum',
    text: 'Call the sum of all numbers with a plus $P$ and the sum of those with a minus $M$. Two things are known: $P + M$ is the total, and $P - M$ is the target. Add both lines, and $M$ disappears: $2P$ is total plus target. So $P$ is fixed! The question is now: in how many ways can you pick numbers with the sum $P$? That is subset sum again, counting this time.'
  },
  guessFirst: {
    question: 'The numbers are $1, 1$ and $1$, and the target is $1$. In how many ways can the signs be set?',
    choices: ['$1$', '$3$', '$2$'],
    correctIndex: 1,
    explanation: 'Exactly one of the three numbers must get the minus: $-1+1+1$, $+1-1+1$ or $+1+1-1$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'both-signs',
      name: 'Try both signs for every number',
      wasteful: null,
      idea: 'Go through the numbers and keep the sum so far. For each number add the ways with a plus and the ways with a minus. At the end, a sum equal to the target counts as one way.',
      hasCallStack: true,
      pseudo: [
        'procedure ways(nums, i, sum, target):',
        '  if i == length of nums:',
        '    if sum == target:',
        '      return 1',
        '    return 0',
        '  plus = ways(nums, i + 1, sum + nums[i], target)',
        '  minus = ways(nums, i + 1, sum - nums[i], target)',
        '  return (plus + minus) % 1000000007',
        'procedure countSigns(nums, target):',
        '  return ways(nums, 0, 0, target)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int ways(const vector<int>& nums, int i, int sum, int target) {',
        '    if (i == static_cast<int>(nums.size())) {',
        '        if (sum == target) {',
        '            return 1;',
        '        }',
        '        return 0;',
        '    }',
        '    int plus = ways(nums, i + 1, sum + nums[i], target);',
        '    int minus = ways(nums, i + 1, sum - nums[i], target);',
        '    return (plus + minus) % 1000000007;',
        '}',
        '',
        'int countSigns(vector<int> nums, int target) {',
        '    return ways(nums, 0, 0, target);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What do you decide at each number?',
          answer: 'Whether it gets a plus or a minus. There is no third choice.',
          choices: [
            { text: 'Plus or minus', why: 'Every number must be used.', right: true },
            { text: 'Plus, minus or leave it out', why: 'All numbers have to appear in the expression.' },
            { text: 'Its place in the expression', why: 'The order of the numbers is fixed.' }
          ],
          code: ['give each number a plus or a minus, and count the good results'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'You have set the sign of the first number. What remains?',
          answer: 'The same question for the other numbers, with a new sum so far.',
          choices: [
            { text: 'The same question for the rest, with a new sum', why: 'One number less each time.', right: true },
            { text: 'A question about the first number again', why: 'Its sign is set.' },
            { text: 'Nothing, the rest follows by itself', why: 'Each further number has two choices as well.' }
          ],
          code: ['ways(i, sum), in how many ways the numbers from i on lead to the target:', '  ask with a plus for number i, and with a minus'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'With a plus there are $2$ ways to reach the target, with a minus there are $3$. What do you return?',
          answer: '$5$. The two groups have nothing in common.',
          choices: [
            { text: '$5$', why: 'Every way has either a plus or a minus here.', right: true },
            { text: '$6$', why: 'You choose one sign, not both, so add.' },
            { text: '$3$', why: 'You are counting all ways, not looking for the larger number.' }
          ],
          code: ['ways(i, sum), in how many ways the numbers from i on lead to the target:', '  plus = ways(i + 1, sum + nums[i])', '  minus = ways(i + 1, sum - nums[i])', '  return plus + minus'],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does each call need to know about the signs set before it?',
          answer: 'Only the sum they lead to.',
          choices: [
            { text: 'Only their sum', why: 'Different signs with the same sum have the same future.', right: true },
            { text: 'All signs in order', why: 'They would matter only if you had to print them.' },
            { text: 'How many minus signs there were', why: 'That does not give the sum.' }
          ],
          code: ['procedure ways(nums, i, sum, target):', '  plus = ways(nums, i + 1, sum + nums[i], target)', '  minus = ways(nums, i + 1, sum - nums[i], target)', '  return (plus + minus) % 1000000007', 'procedure countSigns(nums, target):', '  return ways(nums, 0, 0, target)'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (base case)',
          question: 'All signs are set. What do you return?',
          answer: '$1$ if the sum is the target, otherwise $0$.',
          choices: [
            { text: '$1$ if the sum is the target, else $0$', why: 'This one expression is a way, or it is none.', right: true },
            { text: 'The sum', why: 'Ways are counted here, not sums.' },
            { text: 'Always $1$', why: 'Then every choice of signs would count.' }
          ],
          code: ['procedure ways(nums, i, sum, target):', '  if i == length of nums:', '    if sum == target:', '      return 1', '    return 0', '  plus = ways(nums, i + 1, sum + nums[i], target)', '  minus = ways(nums, i + 1, sum - nums[i], target)', '  return (plus + minus) % 1000000007', 'procedure countSigns(nums, target):', '  return ways(nums, 0, 0, target)'],
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The sum already equals the target, but numbers are left. May you stop?',
          answer: 'You may not. The other numbers still get signs and change the sum.',
          choices: [
            { text: 'You may not, the rest still changes the sum', why: 'Every number must be used.', right: true },
            { text: 'You may, the target is reached', why: 'It has to be reached at the end, not on the way.' },
            { text: 'You may if the rest is even', why: 'The number of ways for the rest still has to be counted.' }
          ],
          code: ['procedure ways(nums, i, sum, target):', '  if i == length of nums:', '    if sum == target:', '      return 1', '    return 0', '  plus = ways(nums, i + 1, sum + nums[i], target)', '  minus = ways(nums, i + 1, sum - nums[i], target)', '  return (plus + minus) % 1000000007', 'procedure countSigns(nums, target):', '  return ways(nums, 0, 0, target)'],
          added: [0]
        }
      ],
      generateSteps({ nums, target }) {
        const n = nums.length;
        const signs = [];
        const steps = [];
        const open = [];
        let good = 0;
        let asks = 0;
        const text = () => (signs.length ? signs.map((s, k) => `${s}${nums[k]}`).join(' ') : 'nothing yet');
        const push = (o) => steps.push({ items: nums.map((val, id) => ({ id, val: signs[id] ? `${signs[id]}${val}` : val })), callStack: open.map(([i, s]) => `ways(${i}, ${s})`), ...o });
        push({ say: `Which signs give ${target}?`, vars: { target }, pseudoLine: 9, cppLine: 16 });
        const go = (i, sum) => {
          open.push([i, sum]);
          let count;
          if (i === n) {
            count = sum === target ? 1 : 0;
            good += count;
            if (asks < 2) {
              asks++;
              push({
                say: `All signs are set: ${text()}.`,
                ask: { q: `${text()} = ${sum}, and the target is ${target}. What does this call return?`, choices: [
                  { text: '1', why: count ? 'This is one way.' : `${sum} is not ${target}.`, right: count === 1 },
                  { text: '0', why: count ? 'The target is reached, so it counts.' : 'This choice of signs does not count.', right: count === 0 },
                  { text: `The sum`, why: 'The calls return a number of ways, not a sum.' }
                ] },
                vars: { i, sum }, pseudoLine: 1, cppLine: 4
              });
            }
            push({ say: count ? `${text()} = ${target}. That is way number ${good}.` : `${text()} = ${sum}, not ${target}.`, vars: { i, sum }, pseudoLine: count ? [1, 2, 3] : [1, 2, 4], cppLine: count ? [4, 5, 6] : [4, 5, 8] });
          } else {
            signs.push('+');
            const plus = go(i + 1, sum + nums[i]);
            signs[i] = '-';
            const minus = go(i + 1, sum - nums[i]);
            signs.pop();
            count = plus + minus;
          }
          open.pop();
          return count;
        };
        const answer = go(0, 0);
        push({ say: `${answer} of the ${2 ** n} choices ${answer === 1 ? 'gives' : 'give'} ${target}.`, vars: { target }, pseudoLine: [7, 9], cppLine: [12, 16], result: answer });
        return steps;
      }
    },
    {
      id: 'count-picks',
      name: 'Count picks with a fixed sum',
      wasteful: 'Many choices of signs lead to the same sum at the same place, and all that follows is done again for each of them. Every further number doubles the work.',
      idea: 'The numbers with a plus must have the sum (total + target) / 2. Count in how many ways some of the numbers make this sum, with a row in which each number is added from large sums to small ones.',
      hasCallStack: false,
      pseudo: [
        'procedure countSigns(nums, target):',
        '  total = 0',
        '  for each x in nums:',
        '    total = total + x',
        '  if abs(target) > total or (total + target) % 2 == 1:',
        '    return 0',
        '  goal = (total + target) / 2',
        '  ways = array of size goal + 1 filled with 0',
        '  ways[0] = 1',
        '  for each x in nums:',
        '    for s from goal down to x:',
        '      ways[s] = (ways[s] + ways[s - x]) % 1000000007',
        '  return ways[goal]'
      ],
      cpp: [
        '#include <vector>',
        '#include <cstdlib>',
        'using namespace std;',
        '',
        'int countSigns(vector<int> nums, int target) {',
        '    int total = 0;',
        '    for (int x : nums) {',
        '        total += x;',
        '    }',
        '    if (abs(target) > total || (total + target) % 2 == 1) {',
        '        return 0;',
        '    }',
        '    int goal = (total + target) / 2;',
        '    vector<int> ways(goal + 1, 0);',
        '    ways[0] = 1;',
        '    for (int x : nums) {',
        '        for (int s = goal; s >= x; --s) {',
        '            ways[s] = (ways[s] + ways[s - x]) % 1000000007;',
        '        }',
        '    }',
        '    return ways[goal];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'All numbers make $10$ together. You want the result $4$. What must the numbers with a plus make?',
          answer: '$7$. Then the others make $3$, and $7 - 3 = 4$.',
          choices: [
            { text: '$7$', why: '$(10 + 4) / 2$.', right: true },
            { text: '$4$', why: 'Then the others make $6$, and $4 - 6 = -2$.' },
            { text: '$6$', why: 'Then the others make $4$, and $6 - 4 = 2$.' }
          ],
          code: ['the numbers with a plus must have a certain sum; count the picks that give it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What are you counting now?',
          answer: 'The ways to pick some of the numbers with exactly the sum `goal`. Those not picked get a minus.',
          choices: [
            { text: 'The picks with the sum `goal`', why: 'Each pick stands for one choice of signs.', right: true },
            { text: 'The picks with the sum `target`', why: 'The minus numbers pull the result down, so the plus side must be larger.' },
            { text: 'The numbers larger than `goal`', why: 'They are only of no use for the pick.' }
          ],
          code: ['goal = (total + target) / 2', 'for each x in nums:', '  add the picks that use x', 'how many picks have the sum goal?'],
          added: [0, 1, 2, 3]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'So far `ways[5]` is $2$ and `ways[3]` is $1$. Now comes the number $2$. What is `ways[5]` afterwards?',
          answer: '$3$: the two old picks, and the one with the sum $3$ plus the new $2$.',
          choices: [
            { text: '$3$', why: '$2 + 1$.', right: true },
            { text: '$2$', why: 'The pick with the sum $3$ can now be completed.' },
            { text: '$1$', why: 'The old picks still count.' }
          ],
          code: ['goal = (total + target) / 2', 'for each x in nums:', '  for each sum s up to goal:', '    ways[s] = ways[s] + ways[s - x]', 'how many picks have the sum goal?'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What is `ways[0]` at the start?',
          answer: '$1$: picking nothing is one way to get $0$.',
          choices: [
            { text: '$1$', why: 'All other counts grow out of this one.', right: true },
            { text: '$0$', why: 'Then nothing could ever be counted.' },
            { text: 'The length of the list', why: 'There is only one way to pick nothing.' }
          ],
          code: ['total = the sum of all numbers', 'goal = (total + target) / 2', 'ways = array of size goal + 1 filled with 0', 'ways[0] = 1', 'for each x in nums:', '  for s from goal down to x:', '    ways[s] = (ways[s] + ways[s - x]) % 1000000007', 'return ways[goal]'],
          added: [0, 1, 2, 3, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: 'The total is $10$ and the target is $3$. How many ways are there?',
          answer: 'None. $10 + 3$ is odd, so the plus side would need $6.5$.',
          choices: [
            { text: 'None, $13$ is odd', why: 'Changing a sign changes the result by an even number. From $10$ you only get even results.', right: true },
            { text: 'As many as for the target $4$', why: 'The targets are different, and so are the picks.' },
            { text: 'It depends on the numbers', why: 'Whatever they are, the result has the same parity as the total.' }
          ],
          code: ['total = the sum of all numbers', 'if abs(target) > total or (total + target) % 2 == 1:', '  return 0', 'goal = (total + target) / 2', 'ways = array of size goal + 1 filled with 0', 'ways[0] = 1', 'for each x in nums:', '  for s from goal down to x:', '    ways[s] = (ways[s] + ways[s - x]) % 1000000007', 'return ways[goal]'],
          added: [1, 2]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'One of the numbers is $0$. What happens to the counts?',
          answer: 'They all double, and that is right: $+0$ and $-0$ are two different choices.',
          choices: [
            { text: 'All counts double, as they should', why: 'For $x = 0$, `ways[s]` is added to itself.', right: true },
            { text: 'Nothing changes, $0$ has no effect', why: 'The sum stays the same, but there are twice as many ways to write it.' },
            { text: 'The loop never ends', why: 'It goes from `goal` down to $0$ and stops.' }
          ],
          code: ['procedure countSigns(nums, target):', '  total = 0', '  for each x in nums:', '    total = total + x', '  if abs(target) > total or (total + target) % 2 == 1:', '    return 0', '  goal = (total + target) / 2', '  ways = array of size goal + 1 filled with 0', '  ways[0] = 1', '  for each x in nums:', '    for s from goal down to x:', '      ways[s] = (ways[s] + ways[s - x]) % 1000000007', '  return ways[goal]'],
          added: [1, 2, 3]
        }
      ],
      generateSteps({ nums, target }) {
        const total = nums.reduce((a, b) => a + b, 0);
        const steps = [];
        const items = () => nums.map((val, id) => ({ id, val }));
        steps.push({ items: items(), say: `All numbers together make ${total}. The target is ${target}.`, vars: { total, target }, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7] });
        if (Math.abs(target) > total || (total + target) % 2 !== 0) {
          steps.push({ items: items(), say: Math.abs(target) > total ? `${target} is out of reach.` : `${total} + ${target} is odd, so no choice of signs gives ${target}.`, vars: { total, target }, pseudoLine: [4, 5], cppLine: [9, 10], result: 0 });
          return steps;
        }
        const goal = (total + target) / 2;
        let asks = 0;
        steps.push({
          items: items(),
          say: 'Now find out what the numbers with a plus have to make.',
          ask: { q: `The total is ${total} and the target is ${target}. What sum must the numbers with a plus have?`, choices: [
            { text: `${goal}`, why: `The others then make ${total - goal}, and ${goal} - ${total - goal} = ${target}.`, right: true },
            ...others(goal, [[target, `Then the others make ${total - target}, and the result is ${2 * target - total}.`], [total - goal, 'That is the sum of the numbers with a minus.'], [goal + 1, 'Take half of total plus target.'], [goal + 2, 'Take half of total plus target.']])
          ] },
          vars: { total, target }, pseudoLine: 4, cppLine: 9
        });
        const ways = Array(goal + 1).fill(0);
        ways[0] = 1;
        const push = (o, hot = [], from = []) => steps.push({ items: items(), grid: asTiles(table(ways, hot, from)), ...o });
        push({ say: `Count the picks with the sum ${goal}. The upper row shows the sums, the lower one the number of picks.`, vars: { total, target, goal }, pseudoLine: [6, 7, 8], cppLine: [12, 13, 14] }, [0]);
        nums.forEach((x, i) => {
          if (asks < 2 && i > 0 && x > 0 && x <= goal) {
            asks++;
            const add = ways[goal - x];
            const right = ways[goal] + add;
            push({
              say: `The next number is ${x}.`,
              ask: { q: `ways[${goal}] is ${ways[goal]} and ways[${goal - x}] is ${add}. What is ways[${goal}] after the number ${x}?`, choices: [
                { text: `${right}`, why: `${ways[goal]} without the ${x}, and ${add} with it.`, right: true },
                ...others(right, [[ways[goal] + 1, `Look at place ${goal - x}: it says how many picks the ${x} completes.`], [add, 'The old picks still count.'], [right + 1, 'Add the two numbers, nothing else.'], [right + 2, 'Add the two numbers, nothing else.']])
              ] },
              vars: { goal, x }, pseudoLine: [9, 10], cppLine: [15, 16], active: [i]
            }, [goal], [goal - x]);
          }
          const before = [...ways];
          for (let s = goal; s >= x; s--) ways[s] += ways[s - x];
          const better = ways.map((_, s) => s).filter((s) => ways[s] !== before[s]);
          push({ say: better.length ? `The number ${x} adds picks at ${better.join(', ')}.` : `The number ${x} is larger than ${goal}. It must get a minus.`, vars: { goal, x }, pseudoLine: better.length ? [10, 11] : 10, cppLine: better.length ? [16, 17] : 16, active: [i] }, better);
        });
        push({ say: `There ${ways[goal] === 1 ? 'is 1 way' : `are ${ways[goal]} ways`}.`, vars: { goal }, pseudoLine: 12, cppLine: 20, result: ways[goal] % 1000000007 }, [goal]);
        return steps;
      }
    }
  ],
  slips: [
    'Looking for picks with the sum `target` and not (total + target) / 2.',
    'Forgetting the test for an odd sum. The half is then cut off, and wrong ways are counted.',
    'Letting the inner loop end at $1$. Then zeros in the list are not counted twice.'
  ],
  quiz: [
    {
      q: 'The numbers are $2$ and $3$. Which targets are possible?',
      choices: [
        { text: '$5, 1, -1$ and $-5$', why: 'Two signs for each of the two numbers.', right: true },
        { text: '$5$ and $1$', why: 'The first number may get a minus too.' },
        { text: 'All numbers from $-5$ to $5$', why: 'Only odd ones can appear, and not all of those.' }
      ]
    },
    {
      q: 'You want the number of ways for the target $-4$ and know it for $4$. What do you do?',
      choices: [
        { text: 'Nothing, it is the same', why: 'Turn round every sign, and each way for 4 becomes one for -4.', right: true },
        { text: 'Take the negative of it', why: 'A number of ways is never negative.' },
        { text: 'Subtract it from all ways', why: 'The rest are ways for many different targets.' }
      ]
    },
    {
      q: 'Why does the inner loop go down?',
      choices: [
        { text: 'So that each number is picked at most once', why: 'It has one sign only.', right: true },
        { text: 'So that negative sums can be reached', why: 'After the change there are no negative sums.' },
        { text: 'So that the order of the numbers counts', why: 'A pick has no order.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot t)$',
    timeExplain: 'For each of the $n$ numbers, the sums up to the goal are visited, and that is at most the total $t$. Trying all signs takes $O(2^n)$.',
    space: '$O(t)$',
    spaceExplain: 'One entry for each sum up to the goal.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/target-sum',
    blog: null
  }
};
