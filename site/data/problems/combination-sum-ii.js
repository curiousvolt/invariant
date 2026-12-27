const tiles = (list) => list.map((val, id) => ({ id, val }));

// One labelled row under the stage.
const tray = (label, list, active = []) => ({ label, items: list.map((val, id) => ({ id: `${label}${id}`, val })), active });

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'combination-sum-ii',
  topic: 'recursion',
  title: 'Combination Sum II',
  summary: 'Each number in the list may be used at most once. Find all different groups of numbers that add up to the target. The same number may stand in the list several times.',
  defaultInput: { nums: [2, 1, 2, 3], target: 5 },
  extraInputs: [{ nums: [4], target: 4 }, { nums: [2], target: 1 }, { nums: [1, 1, 1, 1], target: 2 }],
  makeInput() {
    const n = 3 + Math.floor(Math.random() * 2);
    const nums = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 4));
    return { nums, target: 3 + Math.floor(Math.random() * 4) };
  },
  expected({ nums, target }) {
    const a = [...nums].sort((x, y) => x - y);
    const seen = new Map();
    for (let m = 0; m < 1 << a.length; m++) {
      const g = a.filter((_, i) => (m >> i) & 1);
      if (g.reduce((s, x) => s + x, 0) === target) seen.set(g.join(), g);
    }
    return [...seen.values()].sort((x, y) => {
      for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
      return x.length - y.length;
    });
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <set>',
    'int main() {',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 10);',
    '    for (int& x : a) x = 1 + rand() % 7;',
    '    int target = 1 + rand() % 20;',
    '    vector<vector<int>> got = combinationSumOnce(a, target);',
    '    sort(a.begin(), a.end());',
    '    set<vector<int>> want;',
    '    for (int m = 1; m < (1 << a.size()); ++m) { vector<int> g; int s = 0; for (int i = 0; i < (int)a.size(); ++i) if (m >> i & 1) { g.push_back(a[i]); s += a[i]; } if (s == target) want.insert(g); }',
    '    if (got.size() != want.size()) return 1;',
    '    if (set<vector<int>>(got.begin(), got.end()) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Paying an exact sum with the coins in your pocket: each coin can be spent once, and two equal coins are not two different ways to pay.',
    uses: [
      { title: 'Exact change', detail: 'Which sets of coins in your hand make exactly the price?' },
      { title: 'Filling a shelf', detail: 'Boxes of given widths, each there only once. Which selections fill the shelf without a gap?' }
    ]
  },
  story: {
    title: 'Two savings from one sorting',
    text: 'Sorting looks like extra work, but it pays twice. Equal numbers stand together, so repeats are easy to skip. And as soon as one number is too large for what is missing, all later ones are too large as well, so the whole rest of the choice can be dropped.'
  },
  guessFirst: {
    question: 'The numbers are [1, 1, 1, 1] and the target is $2$. How many different groups are there?',
    choices: ['$1$', '$2$', '$6$'],
    correctIndex: 0,
    explanation: 'There are six ways to choose two of the four ones, but they all look the same: $1 + 1$.'
  },
  onlyOneNote: 'Trying all groups and throwing out repeats would work, but it builds every group first. The three rules here are what makes the search short.',
  approaches: [
    {
      id: 'choose-next',
      name: 'Choose the next number',
      wasteful: null,
      idea: 'Sort the list. Pick the next number from the places after the last one. Skip a number equal to the one just tried here, and stop as soon as a number is larger than what is missing.',
      hasCallStack: true,
      pseudo: [
        'procedure pick(start, left, group, nums, out):',
        '  if left == 0:',
        '    append list(group) to out',
        '    return',
        '  for i from start to length of nums - 1:',
        '    if nums[i] > left:',
        '      break',
        '    if i > start and nums[i] == nums[i - 1]:',
        '      continue',
        '    append nums[i] to group',
        '    pick(i + 1, left - nums[i], group, nums, out)',
        '    group.pop_back()',
        'procedure combinationSumOnce(nums, target):',
        '  sort nums',
        '  out = empty list',
        '  group = empty list',
        '  pick(0, target, group, nums, out)',
        '  return out'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'void pick(int start, int left, vector<int>& group, vector<int>& nums, vector<vector<int>>& out) {',
        '    if (left == 0) {',
        '        out.push_back(group);',
        '        return;',
        '    }',
        '    for (int i = start; i < (int)nums.size(); i++) {',
        '        if (nums[i] > left) {',
        '            break;',
        '        }',
        '        if (i > start && nums[i] == nums[i - 1]) {',
        '            continue;',
        '        }',
        '        group.push_back(nums[i]);',
        '        pick(i + 1, left - nums[i], group, nums, out);',
        '        group.pop_back();',
        '    }',
        '}',
        '',
        'vector<vector<int>> combinationSumOnce(vector<int> nums, int target) {',
        '    sort(nums.begin(), nums.end());',
        '    vector<vector<int>> out;',
        '    vector<int> group;',
        '    pick(0, target, group, nums, out);',
        '    return out;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The target is $5$ and you take a $2$. What is left to do?',
          answer: 'Find all groups with the sum $3$ from the numbers after that $2$. It is the same task, only smaller.',
          choices: [
            { text: 'Make $3$ from the numbers that come after', why: 'The same question with a smaller target and fewer numbers.', right: true },
            { text: 'Make $5$ from the other numbers', why: 'The $2$ has already paid a part.' },
            { text: 'Make $3$ from all numbers', why: 'The $2$ you took may not be used again.' }
          ],
          code: ['take a number, then make the rest of the target from the numbers after it'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats at each choice?',
          answer: 'Try each number after the last one as the next member of the group.',
          choices: [
            { text: 'Trying each later number as the next member', why: 'Going only forward keeps each group in one order.', right: true },
            { text: 'Trying all numbers from the start', why: 'Then [1, 2] and [2, 1] would both come up.' },
            { text: 'Taking the same number again and again', why: 'Each number may be used once.' }
          ],
          code: ['for each number after the last one taken:', '  try it as the next member'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are done with all groups that begin with this number. What must happen before the next one is tried?',
          answer: 'Take the number out of the group again.',
          choices: [
            { text: 'Remove it from the group', why: 'The next number takes its place.', right: true },
            { text: 'Remove it from the list', why: 'Other groups may still need it.' },
            { text: 'Clear the whole group', why: 'The numbers chosen earlier stay.' }
          ],
          code: ['for i from start on:', '  put nums[i] into the group', '  make the rest from the numbers after i', '  take nums[i] out again'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does each call need to know?',
          answer: 'Where to start in the list and how much of the target is missing.',
          choices: [
            { text: '`start` and `left`', why: 'The group itself is shared and always up to date.', right: true },
            { text: 'Only the target', why: 'The call would not know which numbers are free.' },
            { text: 'The sum of the whole list', why: 'It does not help with the choice.' }
          ],
          code: ['procedure pick(start, left, group, nums, out):', '  if left == 0:', '    append list(group) to out', '    return', '  for i from start to length of nums - 1:', '    append nums[i] to group', '    pick(i + 1, left - nums[i], group, nums, out)', '    group.pop_back()'],
          added: [0, 1, 2, 3, 4, 5, 6, 7]
        },
        {
          label: '5. The decision (condition)',
          question: '$3$ is missing and the next number is a $4$. The list is sorted. What do you do?',
          answer: 'Leave the loop. All later numbers are at least $4$ as well.',
          choices: [
            { text: 'Stop this choice altogether', why: 'Nothing further right can fit.', right: true },
            { text: 'Skip only this number', why: 'The later ones are not smaller, so looking at them is wasted.' },
            { text: 'Take it anyway', why: 'The sum would be too large, and no number is negative.' }
          ],
          code: ['procedure pick(start, left, group, nums, out):', '  if left == 0:', '    append list(group) to out', '    return', '  for i from start to length of nums - 1:', '    if nums[i] > left:', '      break', '    append nums[i] to group', '    pick(i + 1, left - nums[i], group, nums, out)', '    group.pop_back()'],
          added: [5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The candidates at one choice are $2, 2, 3$. Which of them do you try?',
          answer: 'The first $2$ and the $3$. The second $2$ would give the same groups again.',
          choices: [
            { text: 'The first $2$ and the $3$', why: 'Skip a number that equals the one just tried in this place.', right: true },
            { text: 'All three', why: 'Every group with one $2$ would appear twice.' },
            { text: 'Only the $3$', why: 'Groups with a $2$ would be missing.' }
          ],
          code: ['procedure pick(start, left, group, nums, out):', '  if left == 0:', '    append list(group) to out', '    return', '  for i from start to length of nums - 1:', '    if nums[i] > left:', '      break', '    if i > start and nums[i] == nums[i - 1]:', '      continue', '    append nums[i] to group', '    pick(i + 1, left - nums[i], group, nums, out)', '    group.pop_back()', 'procedure combinationSumOnce(nums, target):', '  sort nums', '  out = empty list', '  group = empty list', '  pick(0, target, group, nums, out)', '  return out'],
          added: [7, 8, 12, 13, 14, 15, 16, 17]
        }
      ],
      generateSteps({ nums: given, target }) {
        const nums = [...given].sort((a, b) => a - b);
        const steps = [];
        const group = [];
        const at = [];
        const out = [];
        const open = [];
        let asks = 0;
        let big = 0;
        const push = (left, o) => steps.push({ items: tiles(nums), sorted: [...at], trays: [tray('group', group), tray('found', out.map((g) => g.join('+')))], callStack: open.map(([s, l]) => `pick(start ${s}, left ${l})`), vars: { target, left }, ...o });
        push(target, { say: `Sort the list first: ${nums.join(', ')}. Then look for groups with the sum ${target}.`, pseudoLine: [13, 14, 15, 16], cppLine: [23, 24, 25, 26] });
        const pick = (start, left) => {
          open.push([start, left]);
          if (left === 0) {
            out.push([...group]);
            push(0, { say: `Nothing is missing. ${group.join(' + ')} = ${target}. Write it down.`, pseudoLine: [1, 2, 3], cppLine: [5, 6, 7], found: [...at] });
            open.pop();
            return;
          }
          if (start === nums.length) push(left, { say: `${left} is still missing, but no number is left. Go back.`, pseudoLine: 4, cppLine: 9 });
          for (let i = start; i < nums.length; i++) {
            const twin = i > start && nums[i] === nums[i - 1];
            const tooBig = nums[i] > left;
            if (asks < 4 && ((twin && asks < 3) || (tooBig && big++ < 1))) {
              asks++;
              push(left, {
                say: `The next candidate is ${nums[i]}, and ${left} is missing.`, active: [i], ...(tooBig ? { pseudoLine: [5, 6], cppLine: [10, 11] } : { pseudoLine: [7, 8], cppLine: [13, 14] }),
                ask: ask(`${left} is missing, and the next candidate is ${nums[i]}${twin ? `. The number before it, also ${nums[i]}, has just been tried in this place` : ''}. What now?`,
                  ['Leave this choice', tooBig ? `${nums[i]} is too large, and all later numbers are at least as large.` : 'A later number may still fit.', tooBig],
                  [`Skip only this ${nums[i]}`, tooBig ? 'The later numbers are at least as large, so they cannot fit either.' : 'It would lead to the same groups again.', !tooBig],
                  [`Take the ${nums[i]}`, tooBig ? `${nums[i]} is more than ${left}.` : 'Every group from here would be a repeat.'])
              });
            }
            if (tooBig) {
              push(left, { say: `${nums[i]} is larger than ${left}. Nothing further right can fit. Go back.`, active: [i], pseudoLine: [5, 6], cppLine: [10, 11] });
              break;
            }
            if (twin) {
              push(left, { say: `Skip this ${nums[i]}. Its twin has just been tried here.`, active: [i], pseudoLine: [7, 8], cppLine: [13, 14] });
              continue;
            }
            group.push(nums[i]);
            at.push(i);
            push(left, { say: `Take ${nums[i]}. Then ${left - nums[i]} is missing.`, active: [i], pseudoLine: [9, 10], cppLine: [16, 17] });
            pick(i + 1, left - nums[i]);
            group.pop();
            at.pop();
            push(left, { say: `Take the ${nums[i]} out again. ${left} is missing.`, active: [i], pseudoLine: 11, cppLine: 18 });
          }
          open.pop();
        };
        pick(0, target);
        push(target, { say: out.length ? `Done. ${out.length} ${out.length === 1 ? 'group has' : 'different groups have'} the sum ${target}.` : `Done. No group has the sum ${target}.`, pseudoLine: 17, cppLine: 27, result: out });
        return steps;
      }
    }
  ],
  slips: [
    'Going on with place $i$ instead of $i + 1$. Then one number is used several times.',
    'Skipping equal numbers everywhere. $2 + 2$ needs both twos.',
    'Using the stop rule on a list that is not sorted. A smaller number could still follow.'
  ],
  quiz: [
    {
      q: 'The list is [1, 2, 2, 2] and the target is $5$. Which groups are there?',
      choices: [
        { text: 'Only $1 + 2 + 2$', why: 'Which of the twos you take makes no difference.', right: true },
        { text: '$1 + 2 + 2$ three times', why: 'Equal groups count once.' },
        { text: 'None', why: '1 + 2 + 2 is 5.' }
      ]
    },
    {
      q: 'How does this task differ from the first "Combination Sum"?',
      choices: [
        { text: 'After taking a number, the search goes on behind it', why: 'There, the same number may be taken again.', right: true },
        { text: 'There, the same group may be written down twice', why: 'Both want each group once.' },
        { text: 'Here the target may be missed by one', why: 'The sum must be exact in both.' }
      ]
    },
    {
      q: 'The missing amount is $0$. What does the call do?',
      choices: [
        { text: 'Write down the group and return', why: 'All numbers are positive, so anything more would be too much.', right: true },
        { text: 'Go on adding numbers', why: 'Every number is at least 1.' },
        { text: 'Return without writing', why: 'This is exactly what you were looking for.' }
      ]
    }
  ],
  cost: {
    time: '$O(n \\cdot 2^n)$',
    timeExplain: 'In the worst case nearly every group is visited, and each find is copied. The two rules usually cut off most of it.',
    space: '$O(n)$',
    spaceExplain: 'The group and the open calls, besides the answer itself.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/combination-sum-ii',
    blog: null
  }
};
