import { L, box, dot, travel, label, bars } from '../../js/art.js';

export default {
  slug: 'leaders-in-an-array',
  topic: 'arrays',
  title: 'Leaders in an Array',
  summary: 'A leader is a number bigger than every number to its right. List all leaders from left to right.',
  defaultNumbers: [16, 17, 4, 3, 5, 2],
  makeInput() {
    const n = 5 + Math.floor(Math.random() * 3);
    return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 35));
  },
  expected(input) {
    const out = [];
    let maxRight = -Infinity;
    for (let i = input.length - 1; i >= 0; i--) {
      if (input[i] > maxRight) {
        out.push(input[i]);
        maxRight = input[i];
      }
    }
    return out.reverse();
  },
  art: {
    // Shows: a skyline of bars looking right toward the ocean, with unblocked peaks highlighted in sage
    why:
      bars([54, 68, 22, 16, 36, 14], ['', 'sage', '', '', 'sage', 'sage'], { x0: 26, baseY: 102, w: 20, gap: 8 }) +
      L('M64 34H206M148 66H206M176 88H206', 'stroke-dasharray="3 3"') +
      label(110, 120, 'clear view to the right'),
    // Shows: a right-to-left scan arrow raising a running maxRight line over shorter buildings
    story:
      bars([54, 68, 22, 16, 36, 14], ['', 'sage', '', '', 'sage', 'sage'], { x0: 26, baseY: 100, w: 20, gap: 8 }) +
      L('M190 22H34') +
      L('M42 17L34 22L42 27') +
      travel('M190 22H34', 'clay', '3.2s') +
      label(110, 14, 'scan right to left') +
      label(110, 118, 'only beat maxRight'),
    // Shows: 6 bars with a single running maxRight value vs checking all bars to the right
    guess:
      bars([42, 64, 30, 52, 24, 18], ['', 'sage', '', 'sage', '', 'sage'], { x0: 26, baseY: 96, w: 20, gap: 8 }) +
      box(144, 14, 60, 24, 'sand') +
      label(174, 30, '1st..?') +
      dot(176, 78, 'clay') +
      label(110, 116, 'which item is always a leader?')
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    vector<int> out;',
    '    int n = static_cast<int>(a.size());',
    '    for (int i = 0; i < n; ++i) {',
    '      bool ok = true;',
    '      for (int j = i + 1; j < n; ++j) if (a[j] >= a[i]) { ok = false; break; }',
    '      if (ok) out.push_back(a[i]);',
    '    }',
    '    return out;',
    '  };',
    '  vector<vector<int>> fixed = {{}, {5}, {16, 17, 4, 3, 5, 2}, {5, 4, 3, 2, 1}, {1, 2, 3, 4}, {7, 7, 7}};',
    '  for (const auto& a : fixed) {',
    '    if (leaders(a) != ref(a)) return 1;',
    '  }',
    '  for (int t = 0; t < 200; ++t) {',
    '    vector<int> a(rand() % 30);',
    '    for (int& x : a) x = rand() % 40 - 10;',
    '    if (leaders(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Walking from the other end can turn "compare with everything after me" into a single pass.',
    uses: [
      { title: 'Views over a skyline', detail: 'Looking right from a row of buildings, a building has a clear view only if it is taller than every building after it.' },
      { title: 'Peaks that were never matched again', detail: 'In a record of prices or sensor readings, leaders are the values that nothing later reached or passed.' }
    ]
  },
  story: {
    title: 'Turn around',
    text: 'Reading left to right, you have to keep peeking ahead to see if something bigger is coming. Read right to left and everything "ahead" is already behind you. Then one number is enough: the biggest you have seen so far.'
  },
  guessFirst: {
    question: 'People of different heights stand in a queue, and everyone looks towards the back. A person is a "leader" if they are taller than everyone behind them. Who is a leader **for certain**, however short?',
    choices: [
      'The very last person, with nobody behind',
      'The very first person, at the front',
      'Nobody can be certain without measuring'
    ],
    correctIndex: 0,
    explanation: 'The last person has no one behind them, so nobody can block them. That is why a list with at least one number always has a leader.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'brute',
      name: 'Check every right neighbor',
      wasteful: null,
      idea: 'For each position `i`, look at every position to its right. If none of them holds a value as big as `nums[i]`, add it to the answer.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums, ans = []',
        'for i from 0 to n - 1:',
        '  isLeader = true',
        '  for j from i + 1 to n - 1:',
        '    if nums[j] >= nums[i]:',
        '      isLeader = false',
        '      break',
        '  if isLeader:',
        '    append nums[i] to ans',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'vector<int> leaders(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> ans;',
        '    for (int i = 0; i < n; ++i) {',
        '        bool isLeader = true;',
        '        for (int j = i + 1; j < n; ++j) {',
        '            if (nums[j] >= nums[i]) {',
        '                isLeader = false;',
        '                break;',
        '            }',
        '        }',
        '        if (isLeader) {',
        '            ans.push_back(nums[i]);',
        '        }',
        '    }',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You want to know if one person is taller than everyone behind them. What is a sure way to find out?',
          answer: 'Compare them with each person behind, one by one.',
          choices: [
            { text: 'Compare with the next person only', why: 'Someone taller may stand further back.' },
            { text: 'Compare with each person behind', why: 'Everyone behind gets checked.', right: true },
            { text: 'Compare with the person in front', why: 'People in front do not matter here.' }
          ],
          code: [
            'keep each element that is strictly greater than everything to its right'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'You finished checking one number. What do you do with the rest of the list?',
          answer: 'Repeat the same check for the next position `i`, from `0` to `n - 1`, where $n$ is the length.',
          choices: [
            { text: 'Run the same check at the next position', why: 'Every number gets its turn, left to right.', right: true },
            { text: 'Check only numbers bigger than the first', why: 'A small number near the end can still be a leader.' },
            { text: 'Stop after the first leader', why: 'There can be several leaders.' }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  check all elements to the right of i',
            '  if none blocks it, append nums[i] to ans'
          ],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You are testing the number at position `i`. Which positions `j` do you compare it with?',
          answer: 'Only those to the right: `j` from `i + 1` to `n - 1`.',
          choices: [
            { text: 'All positions, including $i$', why: 'The number equals itself, so it would always be blocked.' },
            { text: 'Positions $0$ to $i - 1$', why: 'Those are on the left, and they do not matter.' },
            { text: 'Positions $i + 1$ to the end', why: 'Only values on the right can block it.', right: true }
          ],
          code: [
            'for i from 0 to n - 1:',
            '  for j from i + 1 to n - 1:',
            '    check if nums[j] >= nums[i]',
            '  if none blocked it, append nums[i] to ans'
          ],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'While you check the numbers to the right, what do you need to note down?',
          answer: 'A flag `isLeader` that starts as `true` for each `i`, and one answer list `ans`.',
          choices: [
            { text: 'Every number seen on the right', why: 'You only care if any of them blocks it.' },
            { text: 'Whether it has been beaten yet', why: 'One true or false flag is enough, reset for each position.', right: true },
            { text: 'One flag kept for the whole list', why: 'Once one number fails, all later ones would fail too.' }
          ],
          code: [
            'n = length of nums, ans = []',
            'for i from 0 to n - 1:',
            '  isLeader = true',
            '  for j from i + 1 to n - 1:',
            '    check if nums[j] >= nums[i]',
            '  if isLeader:',
            '    append nums[i] to ans'
          ],
          added: [0, 2, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'You test the `5` and meet another `5` further right. What now?',
          answer: 'Set `isLeader = false` and stop checking. A tie also blocks it.',
          choices: [
            { text: 'Carry on, since a tie does not block', why: 'A leader must be bigger, and equal is not bigger.' },
            { text: 'Add it to the answer now', why: 'It has already failed the test.' },
            { text: 'It is not a leader, stop checking', why: 'It must be strictly bigger than everything to its right.', right: true }
          ],
          code: [
            'n = length of nums, ans = []',
            'for i from 0 to n - 1:',
            '  isLeader = true',
            '  for j from i + 1 to n - 1:',
            '    if nums[j] >= nums[i]:',
            '      isLeader = false',
            '      break',
            '  if isLeader:',
            '    append nums[i] to ans'
          ],
          added: [4, 5, 6]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'At the last position there is nothing to the right. Is that number a leader?',
          answer: 'It always is, because the inner loop runs zero times. An empty list gives an empty answer.',
          choices: [
            { text: 'It is a leader, nothing can block it', why: 'The flag stays true because no comparison happens.', right: true },
            { text: 'It is not, there is nothing to beat', why: 'Having nothing to beat means it cannot lose.' },
            { text: 'It depends on its value', why: 'Its value is never compared with anything.' }
          ],
          code: [
            'n = length of nums, ans = []',
            'for i from 0 to n - 1:',
            '  isLeader = true',
            '  for j from i + 1 to n - 1:',
            '    if nums[j] >= nums[i]:',
            '      isLeader = false',
            '      break',
            '  if isLeader:',
            '    append nums[i] to ans',
            'return ans'
          ],
          added: [9]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const ans = [];
        const leaderIdxs = [];
        const steps = [];
        const tray = (act) => [{ label: 'leaders', items: ans.map((it) => ({ ...it })), active: act === undefined ? [] : [act] }];
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), trays: tray(), active: [], compare: [], swapping: [], sorted: [...leaderIdxs], special: {}, ...o });
        let asks = 0;

        push({ say: `There are ${n} numbers. For each one, look to its right for anything as big or bigger.`, vars: { n }, pseudoLine: 0, cppLine: [4, 5] });

        for (let i = 0; i < n; i++) {
          let isLeader = true;
          for (let j = i + 1; j < n; j++) {
            const a = arr[i].val;
            const b = arr[j].val;
            const blocked = b >= a;
            const asked = asks < 3;
            const step = { say: `Testing ${a} at position ${i}. Position ${j} holds ${b}.`, vars: { n, i, j }, pseudoLine: !asked && blocked ? [4, 5, 6] : 4, cppLine: !asked && blocked ? [9, 10, 11] : 9, active: [i], compare: [i, j], pointers: { i, j } };
            if (!asked) step.say += blocked ? ` That blocks ${a}.` : ' No block here.';
            else {
              asks++;
              step.ask = {
                q: `You are testing ${a} and see ${b} to its right. What now?`,
                choices: [
                  { text: 'Keep looking further right', why: blocked ? `${b} already blocks ${a}.` : j < n - 1 ? `${b} is smaller, and there is more to check.` : 'There is nothing further right.', right: !blocked && j < n - 1 },
                  { text: `Drop ${a}, it is not a leader`, why: blocked ? `${b} is at least as big as ${a}.` : `${b} is smaller than ${a}, so it does not block.`, right: blocked },
                  { text: `Add ${a} to the leaders`, why: blocked ? `${b} is at least as big as ${a}.` : j === n - 1 ? 'That was the last number on the right, and none blocked it.' : 'There are still numbers you have not checked.', right: !blocked && j === n - 1 }
                ]
              };
            }
            push(step);
            if (blocked) { isLeader = false; break; }
          }
          if (isLeader) {
            leaderIdxs.push(i);
            ans.push({ id: `l-${i}`, val: arr[i].val });
            push({ trays: tray(ans.length - 1), say: `Nothing to the right blocks ${arr[i].val}, so it is a leader.`, vars: { n, i }, pseudoLine: [7, 8], cppLine: [14, 15], active: [i], found: [i], pointers: { i }, special: { [i]: 'lead' } });
          }
        }

        const result = ans.map((it) => it.val);
        push({ say: `Done. The leaders from left to right are [${result.join(', ')}].`, vars: { n, count: result.length }, pseudoLine: 9, cppLine: 18, result });
        return steps;
      }
    },
    {
      id: 'right-to-left',
      name: 'Scan from the right',
      wasteful: 'Looking at everything on the right again for each number repeats work, when the biggest value on the right tells you all you need.',
      idea: 'Walk from the last position back to the first and remember `maxRight`, the biggest value seen so far. A value bigger than `maxRight` is a leader. Reverse the answer at the end.',
      hasCallStack: false,
      pseudo: [
        'n = length of nums, ans = []',
        'maxRight = -infinity',
        'for i from n - 1 down to 0:',
        '  if nums[i] > maxRight:',
        '    append nums[i] to ans',
        '    maxRight = nums[i]',
        'reverse ans',
        'return ans'
      ],
      cpp: [
        '#include <vector>',
        '#include <climits>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'vector<int> leaders(const vector<int>& nums) {',
        '    int n = static_cast<int>(nums.size());',
        '    vector<int> ans;',
        '    int maxRight = INT_MIN;',
        '    for (int i = n - 1; i >= 0; --i) {',
        '        if (nums[i] > maxRight) {',
        '            ans.push_back(nums[i]);',
        '            maxRight = nums[i];',
        '        }',
        '    }',
        '    reverse(ans.begin(), ans.end());',
        '    return ans;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You walk along the queue from the back. What single thing should you remember to judge each new person?',
          answer: 'The height of the tallest person you have passed, called `maxRight`.',
          choices: [
            { text: 'The height of the last person passed', why: 'A taller person may be further back.' },
            { text: 'The heights of everyone passed', why: 'Only the tallest can decide the answer.' },
            { text: 'The tallest height passed so far', why: 'Beating the tallest one means beating them all.', right: true }
          ],
          code: [
            'scan right to left; keep any value greater than maxRight, then reverse'
          ],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'In which order should the loop visit the positions?',
          answer: 'From `n - 1` down to `0`, where $n$ is the length.',
          choices: [
            { text: 'From the last position to the first', why: 'Everything to the right has then been seen already.', right: true },
            { text: 'From the first position to the last', why: 'You would not yet know what lies to the right.' },
            { text: 'From the biggest value to the smallest', why: 'Positions matter, and sorting loses them.' }
          ],
          code: [
            'for i from n - 1 down to 0:',
            '  check if nums[i] is a new record'
          ],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You meet a value bigger than `maxRight`. What must you update?',
          answer: 'Add it to `ans` and set `maxRight` to it.',
          choices: [
            { text: 'Add it to the answer only', why: 'The next values would be judged against an old maximum.' },
            { text: 'Add it to the answer and raise `maxRight`', why: 'It is a leader, and it is now the biggest.', right: true },
            { text: 'Raise `maxRight` only', why: 'You would lose the leader you just found.' }
          ],
          code: [
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]'
          ],
          added: [1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'All the numbers are negative, such as `-5` and `-2`. What should `maxRight` start as?',
          answer: 'Lower than any number: minus infinity (`INT_MIN` in C++). The answer `ans` starts empty.',
          choices: [
            { text: 'Below every possible number', why: 'The last value then always counts as a leader.', right: true },
            { text: '$0$', why: 'A negative number would never beat it.' },
            { text: 'The first value of the list', why: 'That value is on the far left, not to the right of anything.' }
          ],
          code: [
            'n = length of nums, ans = []',
            'maxRight = -infinity',
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]'
          ],
          added: [0, 1]
        },
        {
          label: '5. The decision (condition)',
          question: 'Walking from the right, `maxRight` is `8` and you meet another `8`. What happens?',
          answer: 'Nothing. A tie is not strictly bigger, so it is not a leader.',
          choices: [
            { text: 'Add it as a leader too', why: 'A leader must be bigger than everything on its right.' },
            { text: 'Skip it', why: 'It has an equal value on its right.', right: true },
            { text: 'Remove the earlier $8$ and add this one', why: 'The earlier 8 is further right and stays a leader.' }
          ],
          code: [
            'n = length of nums, ans = []',
            'maxRight = -infinity',
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]'
          ],
          added: [3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'You collected the leaders while walking right to left. What is left to do?',
          answer: 'Reverse `ans` to get left to right order. An empty list gives an empty answer.',
          choices: [
            { text: 'Sort the list from small to large', why: 'Position order is wanted, not size order.' },
            { text: 'Nothing, the order is already right', why: 'The first one found is the rightmost one.' },
            { text: 'Reverse the list', why: 'They were found from the back, so the order is flipped.', right: true }
          ],
          code: [
            'n = length of nums, ans = []',
            'maxRight = -infinity',
            'for i from n - 1 down to 0:',
            '  if nums[i] > maxRight:',
            '    append nums[i] to ans',
            '    maxRight = nums[i]',
            'reverse ans',
            'return ans'
          ],
          added: [6, 7]
        }
      ],
      generateSteps(nums) {
        const arr = nums.map((val, idx) => ({ id: idx, val }));
        const n = arr.length;
        const ans = [];
        const leaderIdxs = [];
        const steps = [];
        const tray = (act) => [{ label: 'leaders', items: ans.map((it) => ({ ...it })), active: act === undefined ? [] : [act] }];
        const push = (o) => steps.push({ items: arr.map((it) => ({ ...it })), trays: tray(), active: [], compare: [], swapping: [], sorted: [...leaderIdxs], special: {}, ...o });
        let asks = 0;
        let maxRight = -Infinity;
        const shown = () => (maxRight === -Infinity ? '-inf' : maxRight);

        push({ say: 'Start with maxRight below every number, and walk from right to left.', vars: { n, maxRight: shown() }, pseudoLine: [0, 1], cppLine: [6, 7, 8] });

        for (let i = n - 1; i >= 0; i--) {
          const x = arr[i].val;
          const isLead = x > maxRight;
          if (asks < 3) {
            asks++;
            push({
              say: maxRight === -Infinity ? `Position ${i} holds ${x}. Nothing has been seen to its right.` : `Position ${i} holds ${x}. The biggest value to its right is ${maxRight}.`,
              ask: {
                q: maxRight === -Infinity ? `The first value from the right is ${x}. What now?` : `You see ${x}, and maxRight is ${maxRight}. What now?`,
                choices: [
                  { text: `Skip ${x} and keep walking`, why: isLead ? `${x} beats everything on its right.` : `${x} is not bigger than ${maxRight}.`, right: !isLead },
                  { text: `Record ${x} and set maxRight to it`, why: isLead ? `${x} is bigger than everything to its right.` : `${x} is not bigger than ${maxRight}.`, right: isLead },
                  { text: 'Stop walking here', why: 'A bigger value may still be further left.' }
                ]
              },
              vars: { n, i, maxRight: shown() }, pseudoLine: 3, cppLine: 10, active: [i], pointers: { i }
            });
          }
          if (isLead) {
            maxRight = x;
            leaderIdxs.push(i);
            ans.push({ id: `l-${i}`, val: x });
            push({ trays: tray(ans.length - 1), say: `${x} is a leader. Record it, and maxRight becomes ${x}.`, vars: { n, i, maxRight }, pseudoLine: [3, 4, 5], cppLine: [10, 11, 12], active: [i], compare: [i], found: [i], pointers: { i }, special: { [i]: 'lead' } });
          } else {
            push({ say: `${x} is not bigger than ${maxRight}, so it is not a leader.`, vars: { n, i, maxRight }, pseudoLine: 3, cppLine: 10, active: [i], compare: [i], pointers: { i } });
          }
        }

        ans.reverse();
        const result = ans.map((it) => it.val);
        push({ say: `Reverse the list to get left to right order: [${result.join(', ')}].`, vars: { n, count: result.length }, pseudoLine: [6, 7], cppLine: [15, 16], result });
        return steps;
      }
    }
  ],
  slips: [
    'Writing `>=` where you need `>`. A number equal to one on its right is not bigger than it.',
    'Forgetting to reverse `ans` after walking from the right, which gives the leaders backwards.',
    'Starting `maxRight` at `0`, which fails when all the numbers are negative.'
  ],
  quiz: [
    {
      q: 'What are the leaders of [7, 7, 7]?',
      choices: [
        { text: 'All three 7s', why: 'A leader must be strictly bigger than everything on its right.' },
        { text: 'None of them', why: 'The last number has nothing on its right, so it always counts.' },
        { text: 'Only the last $7$', why: 'Each earlier 7 has an equal 7 on its right, and equal is not bigger.', right: true }
      ]
    },
    {
      q: 'What are the leaders of [9, 3, 8, 3], from left to right?',
      choices: [
        { text: '$9, 8, 3$', why: 'Each of these is bigger than all that follows it.', right: true },
        { text: '$9, 8$', why: 'The final 3 has nothing after it, so it is a leader too.' },
        { text: '$3, 8, 9$', why: 'That is the order you find them from the right. The list must be reversed.' }
      ]
    },
    {
      q: 'A list has only values below $50$. You add $100$ at the right end. Which leaders are there now?',
      choices: [
        { text: 'The old leaders and also $100$', why: 'The old leaders are all smaller than the new last value.' },
        { text: 'Only $100$', why: 'Every earlier number now has something bigger on its right.', right: true },
        { text: 'The old leaders without the last one', why: 'None of the old values can beat 100.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'Walking from the right visits each of the $n$ numbers once, and reversing the answer is one more short pass. Checking every number against all on its right takes $O(n^2)$, which grows with the square of the length.',
    space: '$O(1)$ extra',
    spaceExplain: 'Apart from the answer list, you keep only `maxRight` and the position `i`.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/leaders-in-an-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/leaders-in-an-array'
  }
};
