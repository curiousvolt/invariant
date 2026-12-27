const tiles = (list) => list.map((val, id) => ({ id, val }));

// A question on a step: each answer is [text, why, true for the right one]. Two different wrong ones are kept.
const ask = (q, ...all) => {
  const right = all.find((c) => c[2]) || all[0];
  const wrong = all.filter((c, i) => `${c[0]}` !== `${right[0]}` && all.findIndex((d) => `${d[0]}` === `${c[0]}`) === i).slice(0, 2);
  return { q, choices: [right, ...wrong].map(([text, why], i) => ({ text: `${text}`, why, ...(i ? {} : { right: true }) })) };
};

// One look at the row while halving: the part that is left, the two ends and the middle.
const half = (nums, low, high, mid, o) => ({
  items: tiles(nums),
  ...(low <= high && low < nums.length ? { range: [low, Math.min(high, nums.length - 1)] } : {}),
  pointers: { ...(low < nums.length && low >= 0 ? (low === high ? { 'low, high': low } : { low }) : {}), ...(high < nums.length && high >= 0 && high !== low ? { high } : {}) },
  ...(mid < 0 ? {} : { active: [mid], special: { [mid]: 'mid' } }),
  ...o
});

export default {
  slug: 'find-minimum-in-rotated-sorted-array',
  topic: 'binary-search',
  title: 'Find Minimum in Rotated Sorted Array',
  summary: 'A sorted list of different numbers was cut at some place, and the two parts were swapped. Find the smallest number.',
  defaultInput: { nums: [4, 5, 6, 7, 0, 1, 2] },
  extraInputs: [{ nums: [1] }, { nums: [2, 1] }, { nums: [1, 2, 3] }],
  makeInput() {
    const n = 6 + Math.floor(Math.random() * 3);
    let v = 0;
    const a = Array.from({ length: n }, () => (v += 1 + Math.floor(Math.random() * 4)));
    const c = Math.floor(Math.random() * n);
    return { nums: [...a.slice(c), ...a.slice(0, c)] };
  },
  expected({ nums }) {
    return Math.min(...nums);
  },
  cppTest: [
    '#include <algorithm>',
    '#include <cstdlib>',
    'int main() {',
    '  for (int t = 0; t < 2000; ++t) {',
    '    int n = 1 + rand() % 12, v = -10;',
    '    vector<int> a(n);',
    '    for (int& x : a) x = v += 1 + rand() % 4;',
    '    int want = a[0];',
    '    rotate(a.begin(), a.begin() + rand() % n, a.end());',
    '    if (smallest(a) != want) return 1;',
    '  }',
    '  return 0;',
    '}'
  ],
  whyCare: {
    hook: 'The smallest number stands right behind the break. Find the break without walking through the list.',
    uses: [
      { title: 'Finding the start', detail: 'In a ring of records, the oldest entry stands right behind the newest. Find it, and you can read in order.' },
      { title: 'Turning points', detail: 'The first value after a sudden fall is found the same way.' }
    ]
  },
  story: {
    title: 'Compare with the last number',
    text: 'Picture the list as two rising stairs, the second one lower than the first. The last number stands on the lower stairs. If the middle number is larger than the last one, it stands on the upper stairs, and the smallest is further right. If not, it stands on the lower stairs already, and the smallest is here or further left.'
  },
  guessFirst: {
    question: 'The list is `5 6 8 1 3`. The middle is $8$ and the last is $3$. Where is the smallest number?',
    choices: ['On the left of $8$', 'On the right of $8$', 'It is $8$'],
    correctIndex: 1,
    explanation: '$8$ is larger than $3$, so the numbers fall somewhere behind $8$.'
  },
  onlyOneNote: 'Walking through all numbers finds the smallest too, but halving uses the order. There is one comparison to understand, so one way is shown.',
  approaches: [
    {
      id: 'against-the-last',
      name: 'Compare the middle with the last',
      wasteful: null,
      idea: 'Halve the list. If the middle is larger than the last number of what is left, go right. Otherwise keep the left part with the middle.',
      hasCallStack: false,
      pseudo: [
        'procedure smallest(nums):',
        '  low = 0',
        '  high = length of nums - 1',
        '  while low < high:',
        '    mid = (low + high) // 2',
        '    if nums[mid] > nums[high]:',
        '      low = mid + 1',
        '    else:',
        '      high = mid',
        '  return nums[low]'
      ],
      cpp: [
        '#include <vector>',
        'using namespace std;',
        '',
        'int smallest(const vector<int>& nums) {',
        '    int low = 0;',
        '    int high = (int)nums.size() - 1;',
        '    while (low < high) {',
        '        int mid = low + (high - low) / 2;',
        '        if (nums[mid] > nums[high]) {',
        '            low = mid + 1;',
        '        } else {',
        '            high = mid;',
        '        }',
        '    }',
        '    return nums[low];',
        '}'
      ],
      ladder: [
        {
          label: '1. Say it in plain words',
          question: 'The middle number is larger than the last one. What does that tell you?',
          answer: 'The numbers fall somewhere behind the middle.',
          choices: [
            { text: 'The break lies to the right of the middle', why: 'Without a fall, the last number would be the larger one.', right: true },
            { text: 'The list is sorted', why: 'Then the last number would be larger.' },
            { text: 'The middle is the largest number', why: 'It is only on the upper part.' }
          ],
          code: ['middle > last: the smallest is to the right of the middle'],
          added: [0]
        },
        {
          label: '2. What repeats (loop)',
          question: 'What repeats?',
          answer: 'Look at the middle and keep the part that holds the smallest number.',
          choices: [
            { text: 'Halve until one number is left', why: 'That one is the smallest.', right: true },
            { text: 'Halve until the target is found', why: 'There is no target here.' },
            { text: 'Compare neighbours from left to right', why: 'That takes up to $n$ steps.' }
          ],
          code: ['while more than one number is left:', '  keep the part that holds the smallest number'],
          added: [0, 1]
        },
        {
          label: '3. What happens inside one repeat',
          question: 'The middle is not larger than the last number. What do you keep?',
          answer: 'The left part, and the middle with it.',
          choices: [
            { text: '`high = mid`', why: 'The middle number itself may be the smallest.', right: true },
            { text: '`high = mid - 1`', why: 'You could throw away the smallest number.' },
            { text: '`low = mid`', why: 'The smallest is not to the right of the middle.' }
          ],
          code: ['while more than one number is left:', '  middle > last: keep what is behind the middle', '  otherwise: keep the left part with the middle'],
          added: [1, 2]
        },
        {
          label: '4. What must be remembered (variables)',
          question: 'What do you store?',
          answer: 'Only the two ends of what is left.',
          choices: [
            { text: '`low` and `high`', why: 'When they meet, they stand on the answer.', right: true },
            { text: 'The smallest number so far', why: 'It works, but is not needed.' },
            { text: 'The number of cuts', why: 'It says nothing about the place.' }
          ],
          code: ['procedure smallest(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    nums[mid] > nums[high]: go right, otherwise go left and keep mid'],
          added: [0, 1, 2, 3, 4, 5]
        },
        {
          label: '5. The decision (condition)',
          question: 'Why compare with the last and not with the first number?',
          answer: 'The last number always stands on the part that holds the smallest.',
          choices: [
            { text: 'In a list without a break, the first number would mislead', why: 'In `1 2 3` the middle is larger than the first, but the smallest is on the left.', right: true },
            { text: 'The first number may be missing', why: 'It is always there.' },
            { text: 'It makes no difference', why: 'Comparing with the first needs an extra test for sorted lists.' }
          ],
          code: ['procedure smallest(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if nums[mid] > nums[high]:', '      low = mid + 1', '    else:', '      high = mid', '  return nums[low]'],
          added: [5, 6, 7, 8, 9]
        },
        {
          label: '6. The edges (start, stop, odd cases)',
          question: 'Why is the condition `low < high` and not `low <= high`?',
          answer: 'One number left means that you are done.',
          choices: [
            { text: 'With `low == high`, the answer is found', why: 'And `high = mid` would no longer change anything, so the loop would never end.', right: true },
            { text: 'Otherwise the last number is not looked at', why: 'It is the one that is left over.' },
            { text: 'Both work', why: 'With `<=` the loop never ends.' }
          ],
          code: ['procedure smallest(nums):', '  low = 0', '  high = length of nums - 1', '  while low < high:', '    mid = (low + high) // 2', '    if nums[mid] > nums[high]:', '      low = mid + 1', '    else:', '      high = mid', '  return nums[low]'],
          added: [3, 9]
        }
      ],
      generateSteps({ nums }) {
        const steps = [];
        let low = 0;
        let high = nums.length - 1;
        let asks = 0;
        const push = (mid, o) => steps.push(half(nums, low, high, mid, { vars: { low, high }, ...o }));
        push(-1, { say: 'The smallest number stands right behind the break.', pseudoLine: [1, 2], cppLine: [4, 5] });
        while (low < high) {
          const mid = Math.floor((low + high) / 2);
          const [v, last] = [nums[mid], nums[high]];
          const o = { say: `The middle number is ${v}, the last one is ${last}.`, pseudoLine: [3, 4], cppLine: [6, 7] };
          if (asks < 3) {
            asks++;
            o.ask = ask(`The middle number is ${v} and the last is ${last}. Where is the smallest number?`, [`To the right of ${v}`, v > last ? 'The numbers fall somewhere behind it.' : `From ${v} to ${last} the numbers only rise.`, v > last], [`It is ${v}, or it stands to the left of it`, v > last ? `${last} is smaller and stands on the right.` : `From ${v} to ${last} the numbers only rise.`, v < last], ['That cannot be known yet', 'The comparison with the last number tells you.']);
          }
          push(mid, o);
          if (v > last) low = mid + 1;
          else high = mid;
          push(-1, { say: v > last ? `${v} is larger than ${last}. Keep what stands behind it.` : `${v} is smaller than ${last}. Keep ${v} and what stands before it.`, ...(v > last ? { pseudoLine: [5, 6], cppLine: [8, 9] } : { pseudoLine: [7, 8], cppLine: [10, 11] }) });
        }
        push(-1, { say: `One number is left: ${nums[low]}.`, pseudoLine: 9, cppLine: 14, found: [low], result: nums[low] });
        return steps;
      }
    }
  ],
  slips: [
    'Setting `high = mid - 1`, which can throw the answer away.',
    'Comparing with the first number and forgetting lists without a break.',
    'Returning the position instead of the number.'
  ],
  quiz: [
    {
      q: 'The list is `3 4 5 1 2`. How do `low` and `high` move first?',
      choices: [
        { text: '`low` goes to position $3$', why: 'The middle $5$ is larger than the last number $2$.', right: true },
        { text: '`high` goes to position $2$', why: 'That would throw away the $1$.' },
        { text: 'Both stay', why: 'Each round moves one of them.' }
      ]
    },
    {
      q: 'What else do you know once you have the position of the smallest number?',
      choices: [
        { text: 'How far the list was turned', why: 'The position is just that number.', right: true },
        { text: 'The largest difference between neighbours', why: 'That has nothing to do with the break.' },
        { text: 'The position of every other number', why: 'Only the order of the parts is known.' }
      ]
    },
    {
      q: 'What if numbers may repeat, and the middle is equal to the last?',
      choices: [
        { text: 'Drop the last number only: `high = high - 1`', why: 'The middle has the same value, so nothing is lost.', right: true },
        { text: 'Go right', why: 'The smallest could be on the left.' },
        { text: 'Go left', why: 'The smallest could be on the right.' }
      ]
    }
  ],
  cost: {
    time: '$O(\\log n)$',
    timeExplain: 'Each comparison halves what is left.',
    space: '$O(1)$',
    spaceExplain: 'Two positions.'
  },
  links: {
    practice: 'https://takeuforward.org/practice/dsa/find-minimum-in-rotated-sorted-array',
    blog: 'https://takeuforward.org/blogs/data-structure-and-algorithm/binary-search/find-minimum-in-rotated-sorted-array'
  }
};
