const tiles = (list) => list.map((val, id) => ({ id, val }));

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'sum-of-subarray-ranges',
  topic: 'stacks-queues',
  title: 'Sum of Subarray Ranges',
  summary: 'The range of a piece of a list is its largest number minus its smallest. Add up the ranges of all pieces, numbers side by side.',
  defaultInput: { nums: [4, 2, 5, 3] },
  extraInputs: [{ nums: [7] }, { nums: [2, 2, 2] }, { nums: [1, 3, 3] }, { nums: [3, 1] }],
  makeInput() {
    const n = 4 + Math.floor(Math.random() * 2);
    return { nums: Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9)) };
  },
  expected({ nums }) {
    let total = 0;
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j <= nums.length; j++) total += Math.max(...nums.slice(i, j)) - Math.min(...nums.slice(i, j));
    return total;
  },
  cppTest: [
    '#include <cstdlib>',
    'int main() {',
    '  auto ref = [](const vector<int>& a) {',
    '    long long t = 0;',
    '    for (size_t i = 0; i < a.size(); ++i) { int lo = a[i], hi = a[i]; for (size_t j = i; j < a.size(); ++j) { if (a[j] < lo) lo = a[j]; if (a[j] > hi) hi = a[j]; t += hi - lo; } }',
    '    return t;',
    '  };',
    '  vector<vector<int>> fixed = {{1, 2, 3}, {1, 3, 3}, {4, -2, -3, 4, 1}, {5}, {2, 2, 2, 2}, {}};',
    '  for (auto& f : fixed) if (sumOfRanges(f) != ref(f)) return 1;',
    '  for (int t = 0; t < 400; ++t) {',
    '    vector<int> a(1 + rand() % 25);',
    '    for (int& x : a) x = rand() % 20 - 10;',
    '    if (sumOfRanges(a) != ref(a)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'Do not ask each piece for its largest number. Ask each number in how many pieces it is the largest.',
    uses: [
      { title: 'Ups and downs', detail: 'The range tells how far a temperature swings. Over all periods, the sum shows how restless the weather is.' },
      { title: 'Counting by turns', detail: 'Many sums become easy when you ask for the share of each single item instead of going through all groups.' }
    ]
  },
  story: {
    title: 'Two sums in one',
    text: 'The sum of "largest minus smallest" over all pieces is the sum of all largest numbers minus the sum of all smallest ones. So the task splits into two that are mirror images. If you have met "Sum of Subarray Minimums", you know one half already, and the other half is the same with the signs turned round.'
  },
  guessFirst: {
    question: 'What is the sum of the ranges of all pieces of [1, 2, 3]?',
    choices: ['$2$', '$4$', '$6$'],
    correctIndex: 1,
    explanation: 'Single numbers have the range $0$. `1 2` and `2 3` have $1$ each, and `1 2 3` has $2$. Together $4$.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'each-start',
      name: 'Every start, growing to the right',
      wasteful: null,
      idea: 'Fix a start and let the piece grow to the right. Keep its largest and smallest number up to date and add the difference each time.',
      hasCallStack: false,
      pseudo: [
        'total = 0',
        'for i from 0 to length of nums - 1:',
        '  low = nums[i]',
        '  high = nums[i]',
        '  for j from i to length of nums - 1:',
        '    low = min(low, nums[j])',
        '    high = max(high, nums[j])',
        '    total = total + high - low',
        'return total'
      ],
      cpp: [
        '#include <vector>',
        '#include <algorithm>',
        'using namespace std;',
        '',
        'long long sumOfRanges(const vector<int>& nums) {',
        '    long long total = 0;',
        '    for (int i = 0; i < (int)nums.size(); i++) {',
        '        int low = nums[i];',
        '        int high = nums[i];',
        '        for (int j = i; j < (int)nums.size(); j++) {',
        '            low = min(low, nums[j]);',
        '            high = max(high, nums[j]);',
        '            total += high - low;',
        '        }',
        '    }',
        '    return total;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'You know the largest and smallest number of a piece. One number is added on the right. What do you have to do?',
          answer: 'Compare only the new number with both.',
          choices: [
            { text: 'Compare the new number with the largest and the smallest', why: 'The others have been compared already.', right: true },
            { text: 'Go through the whole piece again', why: 'That repeats all earlier work.' },
            { text: 'Nothing', why: 'The new number may be larger or smaller than all others.' }
          ],
          code: ['go through all pieces and add largest minus smallest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you reach every piece exactly once?',
          answer: 'For each start, let the end run from there to the right.',
          choices: [
            { text: 'Each start with each end to its right', why: 'Every piece has one start and one end.', right: true },
            { text: 'Each length once', why: 'There are many pieces of the same length.' },
            { text: 'Each number once', why: 'That gives only the single numbers.' }
          ],
          code: ['for each start i:', '  for each end j from i on:', '    add the range of the piece from i to j'],
          added: [0, 1, 2]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'What happens at each end?',
          answer: 'Update both extremes and add their difference.',
          choices: [
            { text: 'Update, then add `high - low`', why: 'The new number belongs to the piece already.', right: true },
            { text: 'Add first, then update', why: 'Then the range would be the one of the shorter piece.' },
            { text: 'Add `nums[j] - nums[i]`', why: 'The extremes need not stand at the ends.' }
          ],
          code: ['for each start i:', '  for each end j from i on:', '    low = smaller of low and nums[j], high = larger of high and nums[j]', '    total = total + high - low'],
          added: [2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'With what do `low` and `high` begin for a new start?',
          answer: 'Both with the first number of the piece.',
          choices: [
            { text: 'Both with `nums[i]`', why: 'A piece of one number has this number as largest and smallest.', right: true },
            { text: 'Both with $0$', why: 'Then a piece like `5 7` would have the smallest number $0$.' },
            { text: 'With the values of the last start', why: 'They may come from numbers that are not in the new piece.' }
          ],
          code: ['total = 0', 'for i from 0 to length of nums - 1:', '  low = nums[i]', '  high = nums[i]', '  for j from i to length of nums - 1:', '    low = min(low, nums[j])', '    high = max(high, nums[j])', '    total = total + high - low'],
          added: [0, 1, 2, 3, 4, 5, 6]
        },
        {
          label: '5. The decision (condition)',
          question: 'Does a piece with a single number have to be left out?',
          answer: 'It may stay. Its range is $0$ and adds nothing.',
          choices: [
            { text: 'It adds $0$, so it does no harm', why: 'So there is no need for an extra condition.', right: true },
            { text: 'It must be left out', why: 'The sum does not change either way.' },
            { text: 'It adds the number itself', why: 'Largest minus smallest is $0$.' }
          ],
          code: ['total = 0', 'for i from 0 to length of nums - 1:', '  low = nums[i]', '  high = nums[i]', '  for j from i to length of nums - 1:', '    low = min(low, nums[j])', '    high = max(high, nums[j])', '    total = total + high - low', 'return total'],
          added: [8]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'How many pieces does a list of $n$ numbers have?',
          answer: '$n (n + 1) / 2$. So this method takes about that many steps.',
          choices: [
            { text: '$n(n+1)/2$', why: 'The first start has $n$ ends, the next one $n - 1$, and so on.', right: true },
            { text: '$n$', why: 'These are only the pieces with one number.' },
            { text: '$2^n$', why: 'That counts all groups, also those with gaps.' }
          ],
          code: ['total = 0', 'for i from 0 to length of nums - 1:', '  low = nums[i]', '  high = nums[i]', '  for j from i to length of nums - 1:', '    low = min(low, nums[j])', '    high = max(high, nums[j])', '    total = total + high - low', 'return total'],
          added: [1, 4]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const n = nums.length;
        let total = 0;
        let asks = 0;
        const push = (o) => steps.push({ items: tiles(nums), ...o });
        push({ say: 'Go through all pieces, start by start.', vars: { total }, pseudoLine: 0, cppLine: 5 });
        for (let i = 0; i < n; i++) {
          let low = nums[i];
          let high = nums[i];
          push({ say: `Pieces that start with the ${nums[i]} at position ${i}. Alone it has the range 0.`, vars: { total, low, high }, range: [i, i], pseudoLine: [2, 3], cppLine: [7, 8] });
          for (let j = i + 1; j < n; j++) {
            const was = [low, high];
            low = Math.min(low, nums[j]);
            high = Math.max(high, nums[j]);
            if (asks < 3 && j - i === 2) {
              asks++;
              push({
                say: `The piece grows by ${nums[j]}: ${nums.slice(i, j + 1).join(', ')}.`, vars: { total, low: was[0], high: was[1] }, range: [i, j], active: [j], pseudoLine: [5, 6, 7], cppLine: [10, 11, 12],
                ask: ask(`What is the range of ${nums.slice(i, j + 1).join(', ')}?`, [`${high - low}`, `${high} - ${low}.`, true], [`${Math.abs(nums[j] - nums[i])}`, 'That is last against first. Take the largest and the smallest.'], [`${high}`, 'The smallest number has to be taken off.'], [`${high - low + 1}`, `${high} - ${low} is one less.`], [`${high - low + 2}`, `${high} - ${low} is less than that.`])
              });
            }
            total += high - low;
            push({ say: `${nums.slice(i, j + 1).join(', ')}: ${high} - ${low} = ${high - low}. The total is ${total}.`, vars: { total, low, high }, range: [i, j], active: [j], pseudoLine: [5, 6, 7], cppLine: [10, 11, 12] });
          }
        }
        if (!asks) push({ say: 'All pieces have been seen.', vars: { total }, pseudoLine: [5, 6, 7], cppLine: [10, 11, 12], ask: ask('What is the range of a single number?', ['0', 'It is the largest and the smallest at once.', true], ['The number itself', 'Largest minus smallest is what counts.'], ['1', 'The length of the piece is 1, not its range.']) });
        push({ say: `All ranges together give ${total}.`, vars: { total }, pseudoLine: 8, cppLine: 15, result: total });
        return steps;
      }
    },
    {
      id: 'shares',
      name: 'The share of each number',
      wasteful: 'Every piece is visited, although most of them share the same largest and smallest number.',
      idea: 'For each number, count the pieces in which it is the largest, with a list of numbers that wait for something at least as large. Turn all signs round, and the same count takes care of the smallest numbers.',
      hasCallStack: false,
      pseudo: [
        'procedure sumOfLargest(nums):',
        '  n = length of nums',
        '  total = 0',
        '  kept = empty list',
        '  for right from 0 to n:',
        '    while kept is not empty and (right == n or nums[kept[length of kept - 1]] <= nums[right]):',
        '      i = kept[length of kept - 1]',
        '      kept.pop_back()',
        '      left = -1',
        '      if kept is not empty:',
        '        left = kept[length of kept - 1]',
        '      total = total + nums[i] * (i - left) * (right - i)',
        '    append right to kept',
        '  return total',
        'procedure sumOfRanges(nums):',
        '  flipped = empty list',
        '  for each x in nums:',
        '    append 0 - x to flipped',
        '  return sumOfLargest(nums) + sumOfLargest(flipped)'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'long long sumOfLargest(const vector<int>& nums) {',
        '    int n = nums.size();',
        '    long long total = 0;',
        '    vector<int> kept;',
        '    for (int right = 0; right <= n; right++) {',
        '        while (!kept.empty() && (right == n || nums[kept.back()] <= nums[right])) {',
        '            int i = kept.back();',
        '            kept.pop_back();',
        '            int left = -1;',
        '            if (!kept.empty()) {',
        '                left = kept.back();',
        '            }',
        '            total += (long long) nums[i] * (i - left) * (right - i);',
        '        }',
        '        kept.push_back(right);',
        '    }',
        '    return total;',
        '}',
        '',
        'long long sumOfRanges(const vector<int>& nums) {',
        '    vector<int> flipped;',
        '    for (int x : nums) {',
        '        flipped.push_back(-x);',
        '    }',
        '    return sumOfLargest(nums) + sumOfLargest(flipped);',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'A $5$ is the largest number in $6$ different pieces. How much does it add to the sum of all largest numbers?',
          answer: '$5 \\times 6 = 30$.',
          choices: [
            { text: '$30$', why: 'It is counted once for each piece in which it is the largest.', right: true },
            { text: '$5$', why: 'That is its share of a single piece.' },
            { text: '$11$', why: 'Value and number of pieces are multiplied.' }
          ],
          code: ['total = sum of (number times pieces in which it is the largest), minus the same for smallest'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How does the sum of all smallest numbers follow from the same procedure?',
          answer: 'Turn all signs round. The smallest number becomes the largest, and the sum comes out with a minus.',
          choices: [
            { text: 'Run it on the list with all signs turned round', why: 'The largest of the negatives is minus the smallest number, so you can simply add.', right: true },
            { text: 'Run it on the list from back to front', why: 'That gives the same largest numbers.' },
            { text: 'Run it on the sorted list', why: 'Sorting changes which numbers stand side by side.' }
          ],
          code: ['sumOfRanges = sumOfLargest(nums) + sumOfLargest(numbers with the sign turned round)', 'sumOfLargest: for each number, add number * pieces in which it is the largest'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'Going left from a number there are $2$ smaller ones before a larger one comes, going right there is $1$. In how many pieces is it the largest?',
          answer: '$3$ possible starts times $2$ possible ends: $6$.',
          choices: [
            { text: '$6$', why: 'The number itself counts as a start and as an end.', right: true },
            { text: '$2$', why: 'That is $2 \\times 1$ and forgets the number itself.' },
            { text: '$4$', why: 'Every start goes with every end, so multiply.' }
          ],
          code: ['for each number i:', '  left = nearest larger number on the left, right = nearest one on the right that is at least as large', '  total = total + nums[i] * (i - left) * (right - i)'],
          added: [0, 1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'How do you find both borders without searching?',
          answer: 'Let numbers wait on a list. When one at least as large comes, it is the right border, and the one below on the list is the left border.',
          choices: [
            { text: 'With a list of waiting positions', why: 'Whoever waits below is larger, because smaller ones were taken off.', right: true },
            { text: 'By sorting the list', why: 'Then the neighbours are lost.' },
            { text: 'By looking at both neighbours only', why: 'The borders can be further away.' }
          ],
          code: ['procedure sumOfLargest(nums):', '  n = length of nums', '  total = 0', '  kept = empty list', '  for right from 0 to n:', '    while the last waiting number is not larger than nums[right]:', '      take it off; its borders are the one below it and right; add its share', '    append right to kept', '  return total'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8]
        },
        {
          label: '5. The decision (condition)',
          question: 'Two equal numbers stand in one piece. Which of them counts as the largest?',
          answer: 'The later one only. The earlier one has its right border at the later one.',
          choices: [
            { text: 'Only the later one, so the piece is counted once', why: 'That is why the right border may be equal, while the left border must be larger.', right: true },
            { text: 'Both', why: 'Then the piece would be counted twice.' },
            { text: 'Neither', why: 'Then it would be missing.' }
          ],
          code: ['procedure sumOfLargest(nums):', '  n = length of nums', '  total = 0', '  kept = empty list', '  for right from 0 to n:', '    while kept is not empty and (right == n or nums[kept[length of kept - 1]] <= nums[right]):', '      i = kept[length of kept - 1]', '      kept.pop_back()', '      left = -1', '      if kept is not empty:', '        left = kept[length of kept - 1]', '      total = total + nums[i] * (i - left) * (right - i)', '    append right to kept', '  return total', 'procedure sumOfRanges(nums):', '  flipped = empty list', '  for each x in nums:', '    append 0 - x to flipped', '  return sumOfLargest(nums) + sumOfLargest(flipped)'],
          added: [5, 6, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The list has ended, and some numbers still wait. What do you do?',
          answer: 'Go one step further, to position $n$. It closes everyone who is left.',
          choices: [
            { text: 'Treat position $n$ as a border for all', why: 'Their pieces may reach to the end of the list.', right: true },
            { text: 'Leave them out', why: 'Their shares would be missing.' },
            { text: 'Start again from the left', why: 'The waiting list already has all you need.' }
          ],
          code: ['procedure sumOfLargest(nums):', '  n = length of nums', '  total = 0', '  kept = empty list', '  for right from 0 to n:', '    while kept is not empty and (right == n or nums[kept[length of kept - 1]] <= nums[right]):', '      i = kept[length of kept - 1]', '      kept.pop_back()', '      left = -1', '      if kept is not empty:', '        left = kept[length of kept - 1]', '      total = total + nums[i] * (i - left) * (right - i)', '    append right to kept', '  return total', 'procedure sumOfRanges(nums):', '  flipped = empty list', '  for each x in nums:', '    append 0 - x to flipped', '  return sumOfLargest(nums) + sumOfLargest(flipped)'],
          added: [4, 5]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        const n = nums.length;
        let asks = 0;
        let first = null;
        const run = (list, name) => {
          const kept = [];
          let total = 0;
          const push = (o) => steps.push({ items: list.map((val, id) => ({ id, val })), trays: [{ label: 'waiting (their numbers)', items: kept.map((j) => ({ id: `w${j}`, val: list[j] })), active: [] }], vars: { total, ...(first === null ? {} : { 'sum of largest': first }) }, ...o });
          push({ say: name === 'large' ? 'First part: for each number, count the pieces in which it is the largest.' : 'Second part: all signs are turned round. The largest is now the number that was smallest.', ...(name === 'large' ? { pseudoLine: [1, 2, 3], cppLine: [4, 5, 6] } : { pseudoLine: [15, 16, 17], cppLine: [23, 24, 25] }) });
          for (let right = 0; right <= n; right++) {
            while (kept.length && (right === n || list[kept[kept.length - 1]] <= list[right])) {
              const i = kept.pop();
              const left = kept.length ? kept[kept.length - 1] : -1;
              const count = (i - left) * (right - i);
              if (asks < 3 && (count > 1 || asks < 1)) {
                asks++;
                push({
                  say: `${list[i]} is closed by ${right === n ? 'the end of the list' : `the ${list[right]} at position ${right}`}.`, active: [i], range: [left + 1, right - 1], special: { ...(left >= 0 ? { [left]: 'left' } : {}), ...(right < n ? { [right]: 'right' } : {}) }, pseudoLine: [5, 6, 7, 8, 9, 10, 11], cppLine: [8, 9, 10, 11, 12, 13, 15],
                  ask: ask(`The ${list[i]} at position ${i} can start its pieces at ${i - left} ${i - left === 1 ? 'place' : 'places'} and end them at ${right - i}. In how many pieces is it the largest?`,
                    [`${count}`, `${i - left} times ${right - i}.`, true], [`${i - left + right - i}`, 'Every start goes with every end, so multiply.'], [`${count - 1}`, 'The number alone is a piece too.'], [`${count + 1}`, 'Multiply starts and ends.'], [`${count + 2}`, 'Multiply starts and ends.'])
                });
              }
              total += list[i] * count;
              push({ say: `${list[i]} is the largest in ${count} ${count === 1 ? 'piece' : 'pieces'} and adds ${list[i] * count}. The total is ${total}.`, active: [i], range: [left + 1, right - 1], pseudoLine: [5, 6, 7, 8, 9, 10, 11], cppLine: [8, 9, 10, 11, 12, 13, 15] });
            }
            if (right < n) {
              kept.push(right);
              push({ say: `${list[right]} waits for something at least as large.`, active: [right], pseudoLine: 12, cppLine: 17 });
            }
          }
          push({ say: name === 'large' ? `All largest numbers together give ${total}.` : `All smallest numbers together give ${-total}, here with the sign turned round: ${total}.`, pseudoLine: 13, cppLine: 19 });
          return total;
        };
        first = run(nums, 'large');
        const second = run(nums.map((x) => 0 - x), 'small');
        steps.push({ items: tiles(nums), vars: { 'sum of largest': first, 'sum of smallest': -second }, say: `${first} - ${-second} = ${first + second}. That is the sum of all ranges.`, pseudoLine: 18, cppLine: 27, result: first + second });
        return steps;
      }
    }
  ],
  slips: [
    'Counting a piece with two equal largest numbers twice. One border must allow equal numbers, the other must not.',
    'Forgetting the numbers that are still waiting at the end.',
    'Using an `int` for the total. The sum grows quickly with long lists.'
  ],
  quiz: [
    {
      q: 'All numbers in the list are equal. What is the sum?',
      choices: [
        { text: '$0$', why: 'Every piece has the same largest and smallest number.', right: true },
        { text: 'The number of pieces', why: 'Each range is 0, not 1.' },
        { text: 'The sum of the list', why: 'Largest minus smallest is 0 everywhere.' }
      ]
    },
    {
      q: 'The list is [1, 9]. What is the sum?',
      choices: [
        { text: '$8$', why: 'Only the piece 1 9 has a range, and it is 8.', right: true },
        { text: '$10$', why: 'That is the sum of the numbers.' },
        { text: '$16$', why: 'There is only one piece with two numbers.' }
      ]
    },
    {
      q: 'The list is [3, 1, 2]. In how many pieces is the $3$ the largest?',
      choices: [
        { text: '$3$', why: '3, 3 1, and 3 1 2.', right: true },
        { text: '$1$', why: 'Longer pieces that start with it count too.' },
        { text: '$6$', why: 'The pieces 1, 2 and 1 2 do not contain it.' }
      ]
    }
  ],
  cost: {
    time: '$O(n)$',
    timeExplain: 'With the shares, each of the $n$ numbers waits once and is closed once, in two runs. Growing every piece takes about $n^2 / 2$ steps.',
    space: '$O(n)$',
    spaceExplain: 'The waiting positions and the list with turned signs.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/sum-of-subarray-ranges',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/sliding-window-and-two-pointers/sum-of-subarray-ranges'
  }
};
