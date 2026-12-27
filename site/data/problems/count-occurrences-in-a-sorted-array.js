// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

export default {
  slug: 'count-occurrences-in-a-sorted-array',
  topic: 'binary-search',
  title: 'Count Occurrences in a Sorted Array',
  summary: 'You get a sorted list that may hold the same number several times, and a target. Count how often the target is in the list.',
  defaultInput: { nums: [1, 3, 3, 3, 3, 6, 8, 8], target: 3 },
  extraInputs: [{ nums: [2, 2, 2], target: 2 }, { nums: [1, 4], target: 3 }, { nums: [7], target: 9 }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    const nums = [];
    let v = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) nums.push((v += Math.random() < 0.55 ? 0 : 1 + Math.floor(Math.random() * 3)));
    return { nums, target: Math.random() < 0.8 ? nums[Math.floor(Math.random() * n)] : Math.floor(Math.random() * (v + 3)) };
  },
  expected({ nums, target }) {
    return nums.filter((x) => x === target).length;
  },
  cppTest: [
    '#include <cstdlib>',
    '#include <algorithm>',
    'int main() {',
    '  vector<pair<vector<int>, int>> fixed = {{{0, 0, 1, 1, 1, 2, 3}, 1}, {{5, 5, 5, 5}, 5}, {{5, 5, 5}, 4}, {{5, 5, 5}, 6}, {{1, 9}, 5}, {{}, 1}, {{7}, 7}};',
    '  for (auto& f : fixed) if (countTarget(f.first, f.second) != (int)count(f.first.begin(), f.first.end(), f.second)) return 1;',
    '  for (int t = 0; t < 500; ++t) {',
    '    vector<int> a(rand() % 20);',
    '    for (int& x : a) x = rand() % 8;',
    '    sort(a.begin(), a.end());',
    '    int target = rand() % 10 - 1;',
    '    if (countTarget(a, target) != (int)count(a.begin(), a.end(), target)) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'A million equal numbers in a row can be counted without touching most of them: find where they begin and where they end.',
    uses: [
      { title: 'How many on that day', detail: 'In a list of dates kept in order, the first and the last place of one day tell you how many entries it has.' },
      { title: 'How many words with these letters', detail: 'In a dictionary, all words that begin with "str" stand together. Two page searches give their number.' }
    ]
  },
  story: {
    title: 'Counting by subtracting',
    text: 'House numbers $12$ to $19$ belong to one block. How many houses is that? Nobody walks along and counts. You subtract: $19 - 12$, and add one because both ends belong to it. The same works for equal numbers in a sorted list, because they always stand together.'
  },
  guessFirst: {
    question: 'A number fills the positions $4$ to $9$ of a list. How many times is it there?',
    choices: ['$5$ times', '$6$ times', '$13$ times'],
    correctIndex: 1,
    explanation: 'The positions are $4, 5, 6, 7, 8, 9$, which is $9 - 4 + 1 = 6$. Subtracting alone forgets one end.'
  },
  onlyOneNote: null,
  approaches: [
    {
      id: 'walk',
      name: 'Count one by one',
      wasteful: null,
      idea: 'Go through the list and add one for every number that equals the target.',
      hasCallStack: false,
      pseudo: [
        'count = 0',
        'for each x in nums:',
        '  if x == target:',
        '    count = count + 1',
        'return count'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int countTarget(const vector<int>& nums, int target) {',
        '    int count = 0;',
        '    for (int x : nums) {',
        '        if (x == target) {',
        '            count++;',
        '        }',
        '    }',
        '    return count;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'What is the most direct way to count something?',
          answer: 'Look at every number and add one whenever it is the target.',
          choices: [
            { text: 'Look at each number and count the hits', why: 'It is simple and never wrong.', right: true },
            { text: 'Take the position of the first hit', why: 'The place says nothing about how many follow.' },
            { text: 'Take the length of the list', why: 'Other numbers would be counted too.' }
          ],
          code: ['go through the list and count the numbers equal to target'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'One comparison for each number.',
          choices: [
            { text: 'Comparing one number with the target', why: 'Every number gets one look.', right: true },
            { text: 'Counting the whole list again', why: 'One pass is enough.' },
            { text: 'Searching for the next larger number', why: 'Only equality matters here.' }
          ],
          code: ['for each x in nums:', '  compare x with target'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: '`x` equals the target. What do you do?',
          answer: 'Add one to the count and go on.',
          choices: [
            { text: 'Add one and go on', why: 'There may be more copies behind it.', right: true },
            { text: 'Return $1$', why: 'That is right only if it is the only copy.' },
            { text: 'Add `x` to the count', why: 'You count how many there are, not their sum.' }
          ],
          code: ['for each x in nums:', '  if x == target, add one'],
          added: [1]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What must be ready before the first number?',
          answer: 'A counter that starts at $0$.',
          choices: [
            { text: '`count = 0`', why: 'Nothing has been seen yet.', right: true },
            { text: '`count = 1`', why: 'The target may not be there at all.' },
            { text: 'The position of the target', why: 'You do not know it, and you do not need it.' }
          ],
          code: ['count = 0', 'for each x in nums:', '  if x == target, add one'],
          added: [0]
        },
        {
          label: '5. The decision (condition)',
          question: 'The list is sorted and `x` is now larger than the target. What could you do?',
          answer: 'You could stop, since no copy can follow. It is not needed for a right answer.',
          choices: [
            { text: 'Stop early, if you like', why: 'All later numbers are larger as well.', right: true },
            { text: 'Start again from the left', why: 'You have already counted everything there.' },
            { text: 'Take one off the count', why: 'A larger number does not undo a hit.' }
          ],
          code: ['count = 0', 'for each x in nums:', '  if x == target:', '    count = count + 1'],
          added: [2, 3]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The target is not in the list. What comes out?',
          answer: '$0$. The counter was never raised.',
          choices: [
            { text: '$0$', why: 'Nothing was added.', right: true },
            { text: '$-1$', why: '"How many" has a natural answer for none.' },
            { text: 'An error', why: 'The loop simply finds no hit.' }
          ],
          code: ['count = 0', 'for each x in nums:', '  if x == target:', '    count = count + 1', 'return count'],
          added: [4]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const steps = [];
        let count = 0;
        const hits = [];
        const push = (o) => steps.push({ items: items.map((it) => ({ ...it })), found: [...hits], vars: { target, count }, ...o });
        push({ say: `Count how often ${target} is in the list.`, pseudoLine: 0, cppLine: 4 });
        let asks = 0;
        nums.forEach((x, i) => {
          if (asks < 2 && (x === target ? hits.length < 1 : asks > 0 || i === 0)) {
            asks++;
            push({
              say: `The next number is ${x}.`, pseudoLine: 2, cppLine: 6, compare: [i],
              ask: ask(`The target is ${target}, the count is ${count}, and you see ${x}. What is the count now?`,
                [`${count + 1}`, x === target ? 'One more copy.' : `${x} is not ${target}, so nothing is added.`, x === target],
                [`${count}`, x === target ? `${x} is a copy and has to be counted.` : `${x} is not ${target}.`, x !== target],
                [`${count + x}`, 'You count copies. You do not add up their values.'],
                [`${count + 2}`, 'One number can add at most one.'])
            });
          }
          if (x === target) {
            count++;
            hits.push(i);
            push({ say: `${x} is the target. The count is now ${count}.`, pseudoLine: 3, cppLine: 7, active: [i] });
          } else push({ say: `${x} is not ${target}. Go on.`, pseudoLine: 1, cppLine: 5, active: [i] });
        });
        push({ say: `${target} is in the list ${count} ${count === 1 ? 'time' : 'times'}.`, pseudoLine: 4, cppLine: 10, result: count });
        return steps;
      }
    },
    {
      id: 'ends',
      name: 'Find both ends',
      wasteful: 'Equal numbers stand together in a sorted list, but they are still counted one by one.',
      idea: 'Search for the first position that is not below the target, and for the first position that is above it. Between them stand all copies.',
      hasCallStack: false,
      pseudo: [
        'procedure firstAtLeast(nums, value):',
        '  low = 0',
        '  high = length of nums',
        '  while low < high:',
        '    mid = low + (high - low) / 2',
        '    if nums[mid] >= value:',
        '      high = mid',
        '    else:',
        '      low = mid + 1',
        '  return low',
        'procedure countTarget(nums, target):',
        '  start = firstAtLeast(nums, target)',
        '  stop = firstAtLeast(nums, target + 1)',
        '  return stop - start'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int firstAtLeast(const vector<int>& nums, int value) {',
        '    int low = 0;',
        '    int high = nums.size();',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] >= value) {',
        '            high = mid;',
        '        } else {',
        '            low = mid + 1;',
        '        }',
        '    }',
        '    return low;',
        '}',
        '',
        'int countTarget(const vector<int>& nums, int target) {',
        '    int start = firstAtLeast(nums, target);',
        '    int stop = firstAtLeast(nums, target + 1);',
        '    return stop - start;',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The copies of the target stand together. Which two places are enough to know how many there are?',
          answer: 'The place where they begin and the place just after they end.',
          choices: [
            { text: 'Where they begin and where the next larger number begins', why: 'The difference of the two places is the number of copies.', right: true },
            { text: 'The place of any one copy', why: 'It does not tell you how many stand around it.' },
            { text: 'The first and the last place of the list', why: 'Other numbers stand there.' }
          ],
          code: ['find where the copies start and where they stop, and subtract'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'How do you find such a place quickly?',
          answer: 'By halving: keep asking the middle number, and drop half of what is left.',
          choices: [
            { text: 'By halving the places that are left', why: 'The list is sorted, so one look rules out half of it.', right: true },
            { text: 'By walking from the left', why: 'That can take as long as counting.' },
            { text: 'By starting at a copy and walking to both sides', why: 'If all numbers are equal, that is the whole list.' }
          ],
          code: ['while more than one place is possible:', '  look at the middle and drop half'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'You want the first place that holds at least `value`. The middle number does. What do you keep?',
          answer: 'The middle place and everything to its left: `high = mid`.',
          choices: [
            { text: 'The middle and everything to its left', why: 'It fits, but an earlier place may fit too.', right: true },
            { text: 'Only what is left of the middle', why: 'If nothing there fits, you have lost the answer.' },
            { text: 'Everything to its right', why: 'These fit too, but none of them is the first.' }
          ],
          code: ['while low < high:', '  mid = low + (high - low) / 2', '  if nums[mid] >= value: high = mid', '  else: low = mid + 1'],
          added: [0, 1, 2, 3]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'The search is needed twice. What differs between the two runs?',
          answer: 'Only the number it looks for. First the target, then the next larger whole number.',
          choices: [
            { text: 'Only the value: `target`, then `target + 1`', why: 'The first number that is at least `target + 1` is the first one after the copies.', right: true },
            { text: 'The direction', why: 'Both runs search in the same way.' },
            { text: 'The list', why: 'Both runs use the whole list.' }
          ],
          code: ['procedure firstAtLeast(nums, value):', '  low = 0', '  high = length of nums', '  while low < high:', '    mid = low + (high - low) / 2', '    if nums[mid] >= value:', '      high = mid', '    else:', '      low = mid + 1', '  return low'],
          added: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        },
        {
          label: '5. The decision (condition)',
          question: 'The copies start at position $1$ and the next larger number is at position $5$. How many copies are there?',
          answer: '$5 - 1 = 4$. They stand on $1, 2, 3, 4$.',
          choices: [
            { text: '$4$', why: 'Position $5$ is no longer one of them, so nothing has to be added.', right: true },
            { text: '$5$', why: 'That would be right if position $5$ held a copy.' },
            { text: '$3$', why: 'Both position $1$ and position $4$ count.' }
          ],
          code: ['procedure firstAtLeast(nums, value):', '  low = 0', '  high = length of nums', '  while low < high:', '    mid = low + (high - low) / 2', '    if nums[mid] >= value:', '      high = mid', '    else:', '      low = mid + 1', '  return low', 'procedure countTarget(nums, target):', '  start = firstAtLeast(nums, target)', '  stop = firstAtLeast(nums, target + 1)', '  return stop - start'],
          added: [10, 11, 12, 13]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'The target is not in the list. What do the two searches find?',
          answer: 'The same place, so the difference is $0$.',
          choices: [
            { text: 'The same place, so the count is $0$', why: 'The first number above the target is also the first one not below it.', right: true },
            { text: 'Two different places', why: 'Nothing stands between them, so they are equal.' },
            { text: '$-1$ and $-1$', why: 'This search always gives a place, even the one after the end.' }
          ],
          code: ['procedure firstAtLeast(nums, value):', '  low = 0', '  high = length of nums', '  while low < high:', '    mid = low + (high - low) / 2', '    if nums[mid] >= value:', '      high = mid', '    else:', '      low = mid + 1', '  return low', 'procedure countTarget(nums, target):', '  start = firstAtLeast(nums, target)', '  stop = firstAtLeast(nums, target + 1)', '  return stop - start'],
          added: [1, 2, 13]
        }
      ],
      generateSteps({ nums, target }) {
        const items = nums.map((val, id) => ({ id, val }));
        const n = nums.length;
        const steps = [];
        let start = null;
        let asks = 0;
        const find = (value, name) => {
          let low = 0;
          let high = n;
          const push = (o) => steps.push({
            items: items.map((it) => ({ ...it })),
            ...(low < high ? { range: [low, Math.min(high, n - 1)] } : {}),
            pointers: { ...(low < n ? (low === high ? { 'low, high': low } : { low }) : {}), ...(high < n && high !== low ? { high } : {}) },
            vars: { value, low, high, ...(start === null ? {} : { start }) }, ...o
          });
          push({ say: name === 'start' ? `First search: the first number that is at least ${value}. That is where the copies start.` : `Second search: the first number that is at least ${value}. That is where the copies have stopped.`, ...(name === 'start' ? { pseudoLine: 11, cppLine: 18 } : { pseudoLine: 12, cppLine: 19 }) });
          let turn = 0;
          while (low < high) {
            const mid = low + Math.floor((high - low) / 2);
            const yes = nums[mid] >= value;
            if (asks < 3 && mid > low && turn++ < 2) {
              asks++;
              push({
                say: `The middle place is ${mid}. It holds ${nums[mid]}.`, pseudoLine: 4, cppLine: 7, compare: [mid], special: { [mid]: 'mid' },
                ask: ask(`You want the first number that is at least ${value}. The middle place ${mid} holds ${nums[mid]}. Which places stay?`,
                  [`${low} to ${mid}`, yes ? `${nums[mid]} fits, so the first one is here or further left.` : `${nums[mid]} is too small, and so is everything before it.`, yes],
                  [`${mid + 1} to ${high}`, yes ? `${nums[mid]} fits already, so later places are not the first.` : `Place ${mid} and everything before it is too small.`, !yes],
                  [`Only ${mid}`, yes ? 'An earlier number may fit too.' : `${nums[mid]} does not fit.`])
              });
            }
            if (yes) high = mid;
            else low = mid + 1;
            push(yes ? { say: `${nums[mid]} is at least ${value}. Keep place ${mid} and what is before it.`, pseudoLine: [5, 6], cppLine: [8, 9], active: [mid] } : { say: `${nums[mid]} is smaller than ${value}. Drop it and what is before it.`, pseudoLine: [7, 8], cppLine: [10, 11], active: [mid] });
          }
          push({ say: `The search ends at place ${low}${low === n ? ', just after the last number' : ''}.`, pseudoLine: 9, cppLine: 14, active: low < n ? [low] : [] });
          return low;
        };
        start = find(target, 'start');
        const stop = find(target + 1, 'stop');
        steps.push({
          items: items.map((it) => ({ ...it })), found: items.map((_, i) => i).filter((i) => i >= start && i < stop), vars: { start, stop, count: stop - start },
          say: `${stop} - ${start} = ${stop - start}. ${target} is in the list ${stop - start} ${stop - start === 1 ? 'time' : 'times'}.`, pseudoLine: 13, cppLine: 20, result: stop - start
        });
        return steps;
      }
    }
  ],
  slips: [
    'Finding one copy and walking left and right from it. With many equal numbers, that is as slow as counting them all.',
    'Adding one after subtracting. That is only right if you use the place of the last copy, not the place after it.',
    'Forgetting the case where the target is missing. The count must be $0$.'
  ],
  quiz: [
    {
      q: 'The first copy is at position $3$ and the last copy is at position $8$. How many copies are there?',
      choices: [
        { text: '$6$', why: 'Both ends count: 8 - 3 + 1.', right: true },
        { text: '$5$', why: 'That leaves out one of the ends.' },
        { text: '$11$', why: 'Positions are subtracted here, not added.' }
      ]
    },
    {
      q: 'The list is [2, 2, 5, 5, 5, 9]. What does the search for the first number that is at least $6$ give?',
      choices: [
        { text: '$5$', why: 'Position 5 holds 9, the first number that is at least 6.', right: true },
        { text: '$2$', why: 'Position 2 holds a 5, which is less than 6.' },
        { text: '$6$', why: 'That would be the end of the list, but 9 fits.' }
      ]
    },
    {
      q: 'A list has a million numbers, all equal to the target. About how many numbers does the fast method look at?',
      choices: [
        { text: 'About $40$', why: 'Two searches with about 20 looks each.', right: true },
        { text: 'A million', why: 'That is what counting one by one needs.' },
        { text: 'Exactly $2$', why: 'Each search needs several looks at a middle number.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Two binary searches. Counting one by one takes $n$ steps.',
    space: '$O(1)$',
    spaceExplain: 'A few positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/count-occurrences-in-a-sorted-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/arrays/count-occurrences-in-a-sorted-array'
  }
};
