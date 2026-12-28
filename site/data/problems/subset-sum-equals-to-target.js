// A table with one row: the places on top, their values below.
const table = (values, hot = [], from = []) => ({ rows: [values.map((_, i) => i), values.map((v) => (v === true ? 'yes' : v === false ? '·' : v))], active: hot.map((i) => [1, i]), done: from.map((i) => [1, i]) });
// Each cell of a grid is a tile with an id of its own.
const asTiles = (grid) => ({ ...grid, rows: grid.rows.map((row, r) => row.map((val, c) => ({ id: `${r}-${c}`, val }))) });

export default {
  slug: 'subset-sum-equals-to-target',
  topic: 'dp',
  title: 'Subset sum equals to target',
  summary: 'Can you pick some of the numbers so that they add up to exactly `target`? All numbers are positive, and each may be used once.',
  defaultInput: { nums: [3, 4, 6, 2], target: 8 },
  extraInputs: [{ nums: [2, 4], target: 5 }, { nums: [5], target: 5 }, { nums: [1, 1, 1], target: 3 }, { nums: [6, 7], target: 3 }],
  makeInput() {
    return { nums: Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 6)), target: 5 + Math.floor(Math.random() * 4) };
  },
  expected({ nums, target }) {
    // collect the sums of all selections
    let sums = [0];
    for (const x of nums) sums = sums.concat(sums.map((s) => s + x));
    return sums.includes(target);
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a, int target) {',
    '    for (int pick = 0; pick < (1 << a.size()); ++pick) {',
    '      int sum = 0;',
    '      for (size_t i = 0; i < a.size(); ++i) if (pick >> i & 1) sum += a[i];',
    '      if (sum == target) return true;',
    '    }',
    '    return false;',
    '  };',
    '  if (!canReach({1, 2, 7, 3}, 6) || canReach({2, 3, 5}, 6)) return 1;',
    '  if (!canReach({4}, 0) || canReach({4}, 8) || canReach({}, 1) || !canReach({}, 0)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(rand() % 10);',
    '    for (int& x : a) x = 1 + rand() % 12;',
    '    int target = rand() % 40;',
    '    if (canReach(a, target) != ref(a, target)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'There are $2^n$ ways to pick, but far fewer different sums. Ask which sums can be reached, not which picks there are.',
    uses: [
      { title: 'Paying exactly', detail: 'You have a handful of vouchers. Can you pay the bill with some of them to the cent?' },
      { title: 'Filling a disc', detail: 'Which files fill the remaining space without a gap?' }
    ]
  },
  story: {
    title: 'Many picks, few sums',
    text: 'With $40$ numbers there are about a trillion ways to pick. But if the target is $1{,}000$, only the sums from $0$ to $1{,}000$ matter. So keep a table that says for each sum: can it be reached with the numbers seen so far? A new number $x$ makes the sum $s$ possible if $s - x$ was possible before. That is the whole step.'
  },
  guessFirst: {
    question: 'With the numbers $3$ and $4$ you can reach $0, 3, 4$ and $7$. Now a $5$ is added. How many different sums can you reach?',
    choices: ['$5$', '$8$', '$7$'],
    correctIndex: 1,
    explanation: 'The four old sums remain, and each of them plus $5$ is new: $5, 8, 9, 12$. Here none of them was there before.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'take-or-leave',
      name: 'Take or leave each number',
      wasteful: null,
      idea: 'Go through the numbers. For each one there are two ways: take it, and less is missing, or leave it. If nothing is missing any more, you are done.',
      hasCallStack: true,
      pseudo: [
        'procedure reach(nums, i, missing):',
        '  if missing == 0:',
        '    return true',
        '  if i == length of nums or missing < 0:',
        '    return false',
        '  return reach(nums, i + 1, missing - nums[i]) or reach(nums, i + 1, missing)',
        'procedure canReach(nums, target):',
        '  return reach(nums, 0, target)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool reach(const vector<int>& nums, int i, int missing) {',
        '    if (missing == 0) {',
        '        return true;',
        '    }',
        '    if (i == static_cast<int>(nums.size()) || missing < 0) {',
        '        return false;',
        '    }',
        '    return reach(nums, i + 1, missing - nums[i]) || reach(nums, i + 1, missing);',
        '}',
        '',
        'bool canReach(vector<int> nums, int target) {',
        '    return reach(nums, 0, target);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You must pay exactly $9$ with some of the coins in your hand. You look at a coin of $4$. What are the possibilities?',
          answer: 'Pay with it, and $5$ is missing. Or keep it, and $9$ is still missing.',
          choices: [
            { text: 'Use it and $5$ is missing, or keep it and $9$ is missing', why: 'Both can lead to the goal, so both have to be tried.', right: true },
            { text: 'Use it, since it is smaller than $9$', why: 'The rest may then be impossible, though it works without this coin.' },
            { text: 'Use it as often as needed', why: 'You have the coin only once.' }
          ],
          code: ['for each number: take it or leave it, until nothing is missing'],
          added: [0]
        },
        {
          label: '2. What repeats (recursive calls)',
          question: 'What is the smaller question after you have decided about number $i$?',
          answer: 'Can the later numbers reach what is still missing?',
          choices: [
            { text: 'Can the later numbers reach what is missing?', why: 'One number less, and maybe a smaller goal.', right: true },
            { text: 'Can all numbers reach what is missing?', why: 'Number $i$ is decided. It must not be used again.' },
            { text: 'Can the later numbers reach the old target?', why: 'If you took number $i$, less is missing now.' }
          ],
          code: ['reach(i, missing), can the numbers from i on make this sum:', '  ask with number i taken, and with number i left'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'One of the two calls says true, the other false. What do you return?',
          answer: 'True. One way is enough.',
          choices: [
            { text: 'True', why: 'You are asked whether it is possible at all.', right: true },
            { text: 'False', why: 'It would be so if both had to work.' },
            { text: 'Whatever the last call says', why: 'The first one may have found the way.' }
          ],
          code: ['reach(i, missing), can the numbers from i on make this sum:', '  return reach(i + 1, missing - nums[i]) or reach(i + 1, missing)'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call need to know?',
          answer: 'Which number is next, and how much is missing.',
          choices: [
            { text: 'The next place and what is missing', why: 'What was picked before does not matter any more.', right: true },
            { text: 'All numbers picked so far', why: 'Only their sum counts, and it is contained in `missing`.' },
            { text: 'How many numbers were picked', why: 'The task sets no limit on that.' }
          ],
          code: ['procedure reach(nums, i, missing):', '  return reach(nums, i + 1, missing - nums[i]) or reach(nums, i + 1, missing)', 'procedure canReach(nums, target):', '  return reach(nums, 0, target)'],
          added: [0, 1, 2, 3]
        },
        {
          label: '5. The decision (base case)',
          question: 'When may you stop with "no"?',
          answer: 'If no number is left and something is still missing, or if you have taken too much.',
          choices: [
            { text: 'If no number is left, or too much was taken', why: 'All numbers are positive, so a sum that is too large never comes down again.', right: true },
            { text: 'As soon as one number does not fit', why: 'Later numbers may fit.' },
            { text: 'If the missing sum is not in the list', why: 'Several numbers together may make it.' }
          ],
          code: ['procedure reach(nums, i, missing):', '  if missing == 0:', '    return true', '  if i == length of nums or missing < 0:', '    return false', '  return reach(nums, i + 1, missing - nums[i]) or reach(nums, i + 1, missing)', 'procedure canReach(nums, target):', '  return reach(nums, 0, target)'],
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is `missing == 0` tested before `i == length of nums`?',
          answer: 'The goal can be reached with the very last number. Then both are true, and the answer must be yes.',
          choices: [
            { text: 'The last number may be the one that reaches the goal', why: 'With the other order, that success would be reported as a failure.', right: true },
            { text: 'It is faster', why: 'It is about the right answer, not about speed.' },
            { text: 'The order makes no difference', why: 'It does when both tests are true at once.' }
          ],
          code: ['procedure reach(nums, i, missing):', '  if missing == 0:', '    return true', '  if i == length of nums or missing < 0:', '    return false', '  return reach(nums, i + 1, missing - nums[i]) or reach(nums, i + 1, missing)', 'procedure canReach(nums, target):', '  return reach(nums, 0, target)'],
          added: [0]
        }
      ],
      generateSteps({ nums, target }) {
        const n = nums.length;
        const steps = [];
        const open = [];
        const taken = [];
        let asks = 0;
        const push = (o) => steps.push({ items: nums.map((val, id) => ({ id, val })), callStack: open.map(([i, m]) => `reach(${i}, ${m})`), found: [...taken], ...o });
        push({ say: `Can some of these numbers make ${target}?`, vars: { target }, pseudoLine: 7, cppLine: 14 });
        const reach = (i, missing) => {
          open.push([i, missing]);
          let answer;
          if (missing === 0) {
            push({ say: `Nothing is missing any more: ${taken.length ? taken.map((k) => nums[k]).join(' + ') : 'no number'} ${taken.length ? `= ${target}` : 'is needed'}.`, vars: { i, missing }, pseudoLine: [1, 2], cppLine: [4, 5] });
            answer = true;
          } else if (i === n || missing < 0) {
            push({ say: missing < 0 ? `That is ${-missing} too much. Go back.` : `No number is left, but ${missing} is missing. Go back.`, vars: { i, missing }, pseudoLine: [3, 4], cppLine: [7, 8] });
            answer = false;
          } else {
            if (asks < 2) {
              asks++;
              const left = missing - nums[i];
              push({
                say: `The next number is ${nums[i]}, and ${missing} is missing. First try to take it.`,
                ask: { q: `${missing} is missing, and you take the ${nums[i]}. What is missing then?`, choices: [
                  { text: `${left}`, why: left < 0 ? `${missing} - ${nums[i]}. Below zero means too much.` : `${missing} - ${nums[i]}.`, right: true },
                  { text: `${missing}`, why: `That is so if you leave the ${nums[i]}.` },
                  { text: `${missing + nums[i]}`, why: 'Taking a number brings you nearer to the goal, so less is missing.' }
                ] },
                vars: { i, missing }, pseudoLine: 0, cppLine: 3, active: [i]
              });
            }
            taken.push(i);
            push({ say: `Take ${nums[i]}.`, vars: { i, missing }, pseudoLine: 5, cppLine: 10, active: [i] });
            answer = reach(i + 1, missing - nums[i]);
            taken.pop();
            if (!answer) {
              push({ say: `Now without ${nums[i]}: ${missing} is still missing.`, vars: { i, missing }, pseudoLine: 5, cppLine: 10, active: [i] });
              answer = reach(i + 1, missing);
            }
          }
          open.pop();
          return answer;
        };
        const answer = reach(0, target);
        push({ say: answer ? 'It is possible.' : 'All ways have been tried. It is not possible.', vars: { target }, pseudoLine: 7, cppLine: 14, result: answer });
        return steps;
      }
    },
    {
      id: 'reachable-sums',
      name: 'A table of the sums you can reach',
      wasteful: 'Different picks often leave the same amount missing at the same place, and all the work after that is done again. With $40$ numbers there can be a trillion calls.',
      idea: '`can[s]` says whether the sum $s$ can be reached with the numbers so far. A new number $x$ makes $s$ possible if $s - x$ was possible. Go from large sums to small ones, so that each number is used only once.',
      hasCallStack: false,
      pseudo: [
        'procedure canReach(nums, target):',
        '  can = array of size target + 1 filled with false',
        '  can[0] = true',
        '  for each x in nums:',
        '    for s from target down to x:',
        '      if can[s - x]:',
        '        can[s] = true',
        '  return can[target]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool canReach(vector<int> nums, int target) {',
        '    vector<bool> can(target + 1, false);',
        '    can[0] = true;',
        '    for (int x : nums) {',
        '        for (int s = target; s >= x; --s) {',
        '            if (can[s - x]) {',
        '                can[s] = true;',
        '            }',
        '        }',
        '    }',
        '    return can[target];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You can reach the sums $0, 3, 4$ and $7$. Now you get a $5$. What do you do with your list of sums?',
          answer: 'Keep it, and add $5$ to each of them as new sums.',
          choices: [
            { text: 'Keep them and add each one plus $5$', why: 'The $5$ may be used or not.', right: true },
            { text: 'Add $5$ to each of them', why: 'The old sums are still possible: just leave the $5$ out.' },
            { text: 'Add only the $5$ itself', why: 'It can be combined with the other sums as well.' }
          ],
          code: ['keep all sums that can be reached; each number adds new ones'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What do you do for each number $x$?',
          answer: 'Go through all sums $s$ and check whether $x$ makes $s$ possible.',
          choices: [
            { text: 'Go through all sums and check whether $x$ helps', why: 'One loop over the numbers, and one over the sums inside it.', right: true },
            { text: 'Go through all other numbers', why: 'What they can do is contained in the table already.' },
            { text: 'Check only the target', why: 'Smaller sums are needed as steps on the way.' }
          ],
          code: ['for each x in nums:', '  for each sum s up to target:', '    does x make s possible?'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'When can you reach $9$ with the help of a $5$?',
          answer: 'If you could reach $4$ before.',
          choices: [
            { text: 'If $4$ could be reached before', why: '$9 - 5 = 4$. So look at `can[s - x]`.', right: true },
            { text: 'If $14$ could be reached before', why: 'Numbers are only added, so you never come down.' },
            { text: 'Always, since $5$ is smaller than $9$', why: 'The other $4$ must come from somewhere.' }
          ],
          code: ['for each x in nums:', '  for each sum s up to target:', '    if can[s - x]: can[s] = true'],
          added: [2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'Which sum can be reached before any number has been looked at?',
          answer: 'Only $0$, by picking nothing. Without this entry nothing could ever begin.',
          choices: [
            { text: 'Only $0$', why: 'It is the first step for every other sum.', right: true },
            { text: 'None', why: 'Picking nothing gives $0$. If that were false, all entries would stay false.' },
            { text: 'All of them', why: 'Then everything would seem possible from the start.' }
          ],
          code: ['can = array of size target + 1 filled with false', 'can[0] = true', 'for each x in nums:', '  for each sum s up to target:', '    if can[s - x]: can[s] = true', 'return can[target]'],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why does the inner loop go from large sums to small ones?',
          answer: 'Going up, a sum just made with $x$ would be used again with the same $x$. The number would count twice.',
          choices: [
            { text: 'So that $x$ is not used twice', why: 'Going down, `can[s - x]` still shows the state before $x$.', right: true },
            { text: 'So that the target is found sooner', why: 'It has the same number of turns.' },
            { text: 'The direction makes no difference', why: 'With only a $5$, going up would also give $10$ and $15$.' }
          ],
          code: ['can = array of size target + 1 filled with false', 'can[0] = true', 'for each x in nums:', '  for s from target down to x:', '    if can[s - x]:', '      can[s] = true', 'return can[target]'],
          added: [3, 4, 5]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'A number is larger than the target. What does the inner loop do?',
          answer: 'Nothing. It would go down from `target` to $x$, which is larger, so it does not run.',
          choices: [
            { text: 'It does not run', why: 'Such a number can never be part of the sum.', right: true },
            { text: 'It reads places below $0$', why: 'The loop ends at $x$, so $s - x$ is never negative.' },
            { text: 'It makes the target possible', why: 'All numbers are positive, so it is too large.' }
          ],
          code: ['procedure canReach(nums, target):', '  can = array of size target + 1 filled with false', '  can[0] = true', '  for each x in nums:', '    for s from target down to x:', '      if can[s - x]:', '        can[s] = true', '  return can[target]'],
          added: [0]
        }
      ],
      generateSteps({ nums, target }) {
        const can = Array(target + 1).fill(false);
        can[0] = true;
        const steps = [];
        let asks = 0;
        const push = (o, hot = []) => steps.push({ items: nums.map((val, id) => ({ id, val })), grid: asTiles(table(can, hot)), ...o });
        push({ say: 'The upper row shows the sums, the lower one what can be reached. At the start that is only 0.', vars: { target }, pseudoLine: [1, 2], cppLine: [4, 5] }, [0]);
        nums.forEach((x, i) => {
          const fresh = [];
          for (let s = target; s >= x; s--) if (can[s - x] && !can[s]) fresh.push(s);
          if (asks < 3 && x < target) {
            asks++;
            const s = fresh[0] ?? target;
            const ok = can[s - x];
            push({
              say: `The next number is ${x}.`,
              ask: { q: `Can ${s} be made with the ${x} and some of the numbers before it?`, choices: [
                { text: `It can, since ${s - x} can be reached`, why: ok ? `${s - x} + ${x} = ${s}.` : `Look at the table: ${s - x} cannot be reached.`, right: ok },
                { text: `It cannot, since ${s - x} cannot be reached`, why: ok ? `Look at the table: ${s - x} can be reached.` : `${s} - ${x} = ${s - x}, and that sum is missing.`, right: !ok },
                { text: `It can, because ${x} is not larger than ${s}`, why: `The other ${s - x} must come from the numbers before.` }
              ] },
              vars: { x, target }, pseudoLine: [3, 4], cppLine: [6, 7], active: [i]
            });
          }
          fresh.forEach((s) => { can[s] = true; });
          push({ say: fresh.length ? `With ${x}, these sums are new: ${[...fresh].reverse().join(', ')}.` : x > target ? `${x} is larger than ${target}, so it is of no use.` : `${x} adds no new sum up to ${target}.`, vars: { x, target }, pseudoLine: fresh.length ? [4, 5, 6] : x > target ? 4 : [4, 5], cppLine: fresh.length ? [7, 8, 9] : x > target ? 7 : [7, 8], active: [i] }, fresh);
        });
        push({ say: can[target] ? `${target} can be reached.` : `${target} cannot be reached.`, vars: { target }, pseudoLine: 7, cppLine: 13, result: can[target] }, [target]);
        return steps;
      }
    }
  ],
  slips: [
    'Walking the inner loop upwards, so that a number is used several times.',
    'Forgetting `can[0] = true`.',
    'Making the table `target` places long. The place `target` itself is needed too.'
  ],
  quiz: [
    {
      q: 'The numbers are $2, 6, 7$. Which target can be reached?',
      choices: [
        { text: '$9$', why: '2 + 7.', right: true },
        { text: '$10$', why: '2 + 6 = 8 and 2 + 7 = 9, but nothing gives 10.' },
        { text: '$4$', why: 'The 2 may be used only once.' }
      ]
    },
    {
      q: 'There are $100$ numbers and the target is $10{,}000$. How many steps does the table need, about?',
      choices: [
        { text: 'A million', why: '100 numbers times 10,000 sums.', right: true },
        { text: '$2^{100}$', why: 'That is the number of picks. The table does not go through them.' },
        { text: '$10{,}100$', why: 'For every number all sums are checked.' }
      ]
    },
    {
      q: 'When is the table a bad idea?',
      choices: [
        { text: 'When the target is huge and there are few numbers', why: 'With 20 numbers there are only a million picks, but the table could need billions of places.', right: true },
        { text: 'When there are many equal numbers', why: 'That does no harm.' },
        { text: 'When the answer is no', why: 'The table takes the same time in both cases.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot t)$',
    timeExplain: 'For each of the $n$ numbers, up to $t$ sums are checked, where $t$ is the target. Trying all picks takes up to $O(2^n)$.',
    space: '$O(t)$',
    spaceExplain: 'One entry for each sum up to the target.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/subset-sum-equals-to-target',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/dynamic-programming/subset-sum-equal-to-target'
  }
};
