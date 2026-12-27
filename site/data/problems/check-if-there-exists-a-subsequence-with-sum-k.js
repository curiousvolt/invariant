// A question on a step: [text, why, true for the right one].
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]);
  return { q, choices: [right, ...all.filter((c) => c !== right)].map(([text, why], i) => ({ text, why, ...(i ? {} : { right: true }) })) };
};

const plan = [
  'procedure possible(nums, i, left):',
  '  if left == 0:',
  '    return true',
  '  if i == length of nums or left < 0:',
  '    return false',
  '  if possible(nums, i + 1, left - nums[i]):',
  '    return true',
  '  return possible(nums, i + 1, left)',
  'answer = possible(nums, 0, k)'
];

export default {
  slug: 'check-if-there-exists-a-subsequence-with-sum-k',
  topic: 'recursion',
  title: 'Check if There Exists a Subsequence with Sum K',
  summary: 'Can you choose some of the positive numbers of a list so that they add up to $k$? Each number may be used once, and at least one must be taken.',
  defaultInput: { nums: [5, 3, 6, 2], k: 8 },
  extraInputs: [{ nums: [4], k: 4 }, { nums: [2, 4, 6], k: 5 }, { nums: [1, 1, 1], k: 4 }],
  makeInput() {
    const nums = Array.from({ length: 3 + Math.floor(Math.random() * 2) }, () => 1 + Math.floor(Math.random() * 8));
    return { nums, k: 2 + Math.floor(Math.random() * 12) };
  },
  expected({ nums, k }) {
    for (let pick = 1; pick < 1 << nums.length; pick++) if (nums.reduce((s, x, i) => s + ((pick >> i) & 1 ? x : 0), 0) === k) return true;
    return false;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 1500; ++t) {',
    '    int n = 1 + rand() % 9, k = 1 + rand() % 30;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = 1 + rand() % 9;',
    '    bool want = false;',
    '    for (int m = 1; m < 1 << n; ++m) { int s = 0; for (int i = 0; i < n; ++i) if (m >> i & 1) s += a[i]; want = want || s == k; }',
    '    if (exists(a, k) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'You need not find all ways. As soon as one works, everything can stop.',
    uses: [
      { title: 'Paying exactly', detail: 'Can you pay a price with some of the notes in your pocket, without change?' },
      { title: 'Yes-or-no searches', detail: 'A search that passes a success up at once saves all the work that is still open.' }
    ]
  },
  story: {
    title: 'Take it or leave it',
    text: 'Go through the numbers one by one. For each, there are two ways: take it, and less is missing, or leave it, and just as much is missing. Follow the first way to its end. If nothing is missing any more, you have found a choice, and the good news goes up from call to call without trying anything else. If too much was taken or no number is left, go back and try the other way.'
  },
  guessFirst: {
    question: 'The list is `[5, 3, 6, 2]` and $k = 9$. Is there a choice with this sum?',
    choices: ['There is one: $6 + 3$', 'There is none', 'Only with a number used twice'],
    correctIndex: 0,
    explanation: 'The chosen numbers need not stand next to each other.'
  },
  onlyOneNote: 'With large lists and small sums, a table of reachable sums is faster. The lesson "Subset sum equals to target" shows it. Here the point is the early stop.',
  approaches: [
    {
      id: 'take-or-leave',
      name: 'Take or leave, stop at the first success',
      wasteful: null,
      idea: 'For each number, first try taking it. If that leads to success, pass it up at once. Otherwise try leaving it.',
      hasCallStack: true,
      pseudo: plan,
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'bool possible(const vector<int>& nums, int i, int left) {',
        '    if (left == 0) {',
        '        return true;',
        '    }',
        '    if (i == (int)nums.size() || left < 0) {',
        '        return false;',
        '    }',
        '    if (possible(nums, i + 1, left - nums[i])) {',
        '        return true;',
        '    }',
        '    return possible(nums, i + 1, left);',
        '}',
        '',
        'bool exists(const vector<int>& nums, int k) {',
        '    return possible(nums, 0, k);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What can happen to each number?',
          answer: 'It is taken or it is left out.',
          choices: [
            { text: 'Taken or left out', why: 'Every choice is made of such decisions.', right: true },
            { text: 'Taken, left out or taken twice', why: 'Each number may be used once.' },
            { text: 'Taken only if its neighbour is taken', why: 'The numbers need not stand together.' }
          ],
          code: ['for each number: take it or leave it, until the sum fits'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'After the first number is decided, what is left to do?',
          answer: 'The same question for the rest of the list and the sum still missing.',
          choices: [
            { text: 'The same question with a shorter list', why: 'So one call can ask the next one.', right: true },
            { text: 'A new list has to be sorted', why: 'The order does not matter for taking or leaving.' },
            { text: 'All sums must be added up', why: 'You only keep what is still missing.' }
          ],
          code: ['possible(i, left):', '  try with nums[i], then without it, each time from i + 1'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Taking the number led to success. What now?',
          answer: 'Return `true` at once.',
          choices: [
            { text: 'Pass the success up', why: 'One way is enough for the question.', right: true },
            { text: 'Also try leaving it', why: 'It could not change the answer any more.' },
            { text: 'Start again with the next number', why: 'The search is over.' }
          ],
          code: ['possible(i, left):', '  if taking nums[i] works: return true', '  return whether leaving it works'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What does a call need to know?',
          answer: 'Which number is next and how much is missing.',
          choices: [
            { text: '`i` and `left`', why: 'Which numbers were taken does not matter for the rest.', right: true },
            { text: 'All numbers taken so far', why: 'Only the missing sum counts.' },
            { text: 'The number of numbers taken', why: 'Any number of them is allowed.' }
          ],
          code: [plan[0], '  stop when the sum fits or cannot fit any more', ...plan.slice(5)],
          added: [0, 1, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'When does a call give up?',
          answer: 'When too much was taken or no number is left.',
          choices: [
            { text: 'When `left < 0` or the list has ended', why: 'All numbers are positive, so a sum that is too large stays too large.', right: true },
            { text: 'When a number is larger than the one before', why: 'Sizes of neighbours do not matter.' },
            { text: 'When `left` is smaller than the first number', why: 'A later number may be smaller.' }
          ],
          code: plan,
          added: [1, 2, 3, 4]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The last number has just made the sum fit, so the list has ended and `left` is $0$. What is returned?',
          answer: '`true`, because `left == 0` is tested first.',
          choices: [
            { text: '`true`', why: 'The success is tested before the end of the list.', right: true },
            { text: '`false`', why: 'That would happen if the end were tested first.' },
            { text: 'Nothing', why: 'Every call returns an answer.' }
          ],
          code: plan,
          added: [1, 3, 8]
        }
      ],
      generateSteps({ nums, k }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        const open = [];
        const taken = [];
        let asks = 0;
        const push = (o) => steps.push({ items, sorted: [...taken], callStack: [...open], ...o });
        push({ say: `Is there a choice with the sum ${k}? Decide number by number.`, vars: { left: k }, pseudoLine: 8, cppLine: 17 });
        const go = (i, left) => {
          open.push(`possible(i ${i}, left ${left})`);
          const v = { vars: { i, left } };
          const at = i < nums.length ? { active: [i], pointers: { i } } : {};
          let out;
          if (left === 0) {
            push({ say: `Nothing is missing. ${taken.map((t) => nums[t]).join(' + ')} = ${k}.`, ...v, found: [...taken], pseudoLine: [1, 2], cppLine: [4, 5] });
            out = true;
          } else if (i === nums.length || left < 0) {
            push({ say: left < 0 ? `${-left} too much. This way fails.` : `${left} is missing, but no number is left. This way fails.`, ...v, pseudoLine: [3, 4], cppLine: [7, 8] });
            out = false;
          } else {
            taken.push(i);
            push({ say: `Take ${nums[i]}. Then ${left - nums[i]} is missing.`, ...v, ...at, pseudoLine: 5, cppLine: 10 });
            const good = go(i + 1, left - nums[i]);
            const o = { say: good ? `Taking ${nums[i]} worked.` : `Taking ${nums[i]} did not work.`, ...v, ...at, pseudoLine: 5, cppLine: 10 };
            if (asks < 3) {
              asks++;
              o.ask = ask(`Taking ${nums[i]} ${good ? 'led to the sum' : 'failed'}. What does this call do now?`,
                ['Return true at once', good ? 'One way is enough.' : 'The other way has not been tried.', good],
                [`Try leaving ${nums[i]} out`, good ? 'The answer is known already.' : 'That is the second way.', !good],
                ['Return false', good ? 'It has just worked.' : 'Leaving the number out may still work.']);
            }
            push(o);
            if (good) {
              push({ say: 'Pass the success up.', ...v, ...at, pseudoLine: 6, cppLine: 11 });
              out = true;
            } else {
              taken.pop();
              push({ say: `Leave ${nums[i]} out. ${left} is still missing.`, ...v, ...at, pseudoLine: 7, cppLine: 13 });
              out = go(i + 1, left);
            }
          }
          open.pop();
          return out;
        };
        const answer = go(0, k);
        push({ say: answer ? `There is such a choice: ${taken.map((t) => nums[t]).join(' + ')} = ${k}.` : `All ways were tried. No choice has the sum ${k}.`, vars: { left: k }, found: answer ? [...taken] : [], pseudoLine: 8, cppLine: 17, result: answer });
        return steps;
      }
    }
  ],
  slips: [
    'Testing the end of the list before the success. A choice that uses the last number is then missed.',
    'Trying the second way although the first one worked.',
    'Stopping at `left < 0` in a list with negative numbers. There the sum could come back down.'
  ],
  quiz: [
    {
      q: 'The list is `[4, 4, 4]` and $k = 8$. How many numbers are looked at before `true` comes back?',
      choices: [
        { text: 'Two', why: 'Taking the first two already gives $8$.', right: true },
        { text: 'All three', why: 'After two numbers nothing is missing.' },
        { text: 'All $8$ choices are tried', why: 'The search stops at the first success.' }
      ]
    },
    {
      q: 'When is every way tried?',
      choices: [
        { text: 'When there is no choice with the sum $k$', why: 'Only then does no success cut the search short.', right: true },
        { text: 'Always', why: 'A success ends the search.' },
        { text: 'When all numbers are equal', why: 'Then a success may come very soon.' }
      ]
    },
    {
      q: 'The numbers could also be negative. Which line must go?',
      choices: [
        { text: 'The stop at `left < 0`', why: 'A later negative number could make up for it.', right: true },
        { text: 'The test `left == 0`', why: 'It still shows a success.' },
        { text: 'The end of the list', why: 'Without it, the calls would run past the last number.' }
      ]
    }
  ],
  cost: {
    time: '$O(2^n)$',
    timeExplain: 'At worst each number doubles the ways. A success stops earlier.',
    space: '$O(n)$',
    spaceExplain: 'At most one waiting call for each number.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/check-if-there-exists-a-subsequence-with-sum-k',
    blog: null
  }
};
